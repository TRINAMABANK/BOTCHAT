/**
 * TRÍ AI OMNICHANNEL BRIDGE (ZALO OA & HOTLINE SIP/CALLBACK)
 *
 * Bridges Vietnamese real-world customer touchpoints (Zalo OA Official Account API &
 * Hotline Voice/Callback 0982441446) directly into CentralBrainService + CRM + Conversion Analytics.
 */

import crypto, { randomUUID } from 'crypto';
import db from '../db.js';
import CentralBrainService from './centralBrainService.js';
import ConversionAnalyticsService from './conversionAnalyticsService.js';
import { AutonomyApprovalEngine } from './intelligence/autonomyApprovalEngine.js';
import G12MultiAgentEngine from './intelligence/g12MultiAgentEngine.js';

const SETTING_KEYS = [
  'zalo_oa_app_id',
  'zalo_oa_secret_key',
  'zalo_oa_access_token',
  'zalo_oa_id',
  'hotline_number',
  'hotline_sip_webhook_url',
  'omnichannel_auto_reply'
];

function maskSecret(val) {
  if (!val || typeof val !== 'string') return '';
  if (val.length <= 8) return '********';
  return `${val.slice(0, 4)}...${val.slice(-4)}`;
}

export class OmnichannelService {
  static async getConfig({ includeRawSecrets = false } = {}) {
    const map = {};
    try {
      const rows = await db.all(
        `SELECT key, value FROM bot_settings WHERE key IN (${SETTING_KEYS.map(() => '?').join(',')})`,
        SETTING_KEYS
      );
      for (const r of (rows || [])) {
        map[r.key] = r.value || '';
      }
    } catch {
      // Safe defaults
    }

    const rawSecret = map.zalo_oa_secret_key || process.env.ZALO_OA_SECRET_KEY || '';
    const rawToken = map.zalo_oa_access_token || process.env.ZALO_OA_ACCESS_TOKEN || '';

    return {
      zaloOaAppId: map.zalo_oa_app_id || process.env.ZALO_OA_APP_ID || '',
      zaloOaId: map.zalo_oa_id || process.env.ZALO_OA_ID || '',
      zaloSecretConfigured: Boolean(rawSecret && rawSecret.length >= 8),
      zaloAccessTokenConfigured: Boolean(rawToken && rawToken.length >= 12),
      zaloOaSecretKeyMasked: maskSecret(rawSecret),
      zaloOaAccessTokenMasked: maskSecret(rawToken),
      hotlineNumber: map.hotline_number || '0982441446',
      hotlineSipWebhookUrl: map.hotline_sip_webhook_url || '',
      autoReplyEnabled: map.omnichannel_auto_reply !== 'false',
      webhookUrls: {
        zaloWebhook: 'https://quangnhuttri.com/api/omnichannel/zalo/webhook',
        hotlineWebhook: 'https://quangnhuttri.com/api/omnichannel/hotline/webhook',
        callbackRequest: 'https://quangnhuttri.com/api/omnichannel/hotline/callback-request'
      },
      ...(includeRawSecrets ? { rawSecret, rawToken } : {})
    };
  }

  static async saveConfig(updates = {}) {
    const keyMap = {
      zaloOaAppId: 'zalo_oa_app_id',
      zaloOaSecretKey: 'zalo_oa_secret_key',
      zaloOaAccessToken: 'zalo_oa_access_token',
      zaloOaId: 'zalo_oa_id',
      hotlineNumber: 'hotline_number',
      hotlineSipWebhookUrl: 'hotline_sip_webhook_url',
      autoReplyEnabled: 'omnichannel_auto_reply'
    };
    const nowIso = new Date().toISOString();
    for (const [prop, dbKey] of Object.entries(keyMap)) {
      if (updates[prop] !== undefined && updates[prop] !== null) {
        const valStr = String(updates[prop]).trim();
        // Do not overwrite secret with masked value from UI
        if ((prop === 'zaloOaSecretKey' || prop === 'zaloOaAccessToken') && valStr.includes('...')) {
          continue;
        }
        await db.run(
          `INSERT OR REPLACE INTO bot_settings (key, value, description, updated_at) VALUES (?, ?, ?, ?)`,
          [dbKey, valStr, `Omnichannel config: ${dbKey}`, nowIso]
        );
      }
    }
    return await this.getConfig();
  }

  /**
   * Verify Zalo OA X-ZEvent-Signature header (mac = sha256(appId + data + timeStamp + secretKey)).
   */
  static verifyZaloSignature({ payload, signatureHeader, appId, secretKey }) {
    if (!secretKey) return { verified: false, reason: 'NO_SECRET_CONFIGURED' };
    if (!signatureHeader || typeof signatureHeader !== 'string') {
      return { verified: false, reason: 'MISSING_SIGNATURE_HEADER' };
    }
    const cleanSig = signatureHeader.replace(/^mac=/i, '').trim().toLowerCase();
    const rawStr = typeof payload === 'string' ? payload : JSON.stringify(payload || {});
    const timestamp = payload?.timestamp || '';
    const candidateData = `${appId || payload?.app_id || ''}${rawStr}${timestamp}${secretKey}`;
    const expectedHash = crypto.createHash('sha256').update(candidateData).digest('hex').toLowerCase();

    // Also allow HMAC-SHA256 fallback digest match for test/gateway wrappers
    const hmacHash = crypto.createHmac('sha256', secretKey).update(rawStr).digest('hex').toLowerCase();

    const safeCompare = (a, b) => {
      if (a.length !== b.length) return false;
      return crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
    };

    const ok = safeCompare(cleanSig, expectedHash) || safeCompare(cleanSig, hmacHash);
    return { verified: ok, reason: ok ? 'SIGNATURE_VALID' : 'SIGNATURE_MISMATCH' };
  }

  static async dispatchZaloOaMessage({ userId, text, accessToken }) {
    if (!accessToken || !userId || !text) {
      return { dispatched: false, mode: 'DRY_RUN_NO_TOKEN' };
    }
    try {
      const resp = await fetch('https://openapi.zalo.me/v3.0/oa/message/cs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          access_token: accessToken
        },
        body: JSON.stringify({
          recipient: { user_id: userId },
          message: { text: text.slice(0, 2000) }
        }),
        signal: AbortSignal.timeout(8000)
      });
      const json = await resp.json().catch(() => ({}));
      return {
        dispatched: resp.ok && json.error === 0,
        httpStatus: resp.status,
        zaloResponse: json
      };
    } catch (err) {
      return { dispatched: false, error: err.message };
    }
  }

  static async processZaloWebhook({ payload = {}, signatureHeader = '', isSimulated = false } = {}) {
    const cfg = await this.getConfig({ includeRawSecrets: true });
    if (!isSimulated && cfg.zaloSecretConfigured) {
      const sig = this.verifyZaloSignature({
        payload,
        signatureHeader,
        appId: cfg.zaloOaAppId,
        secretKey: cfg.rawSecret
      });
      if (!sig.verified) {
        return { success: false, statusCode: 401, error: `Chữ ký Zalo OA không hợp lệ (${sig.reason}).` };
      }
    }

    const eventName = payload.event_name || 'user_send_text';
    const senderId = payload.sender?.id || payload.user_id_by_app || `zalo_guest_${randomUUID().slice(0, 6)}`;
    const messageText = payload.message?.text || payload.text || (eventName === 'follow' ? 'Xin chào shop' : '');
    const conversationId = `zalo_${senderId}`;
    const linkedCustomer = await G12MultiAgentEngine.resolveCanonicalCustomer({
      orgId: 'org_default',
      zaloUserId: senderId,
      conversationId
    }).catch(() => null);

    let replyText = '';
    let chatRes = null;
    if (messageText && cfg.autoReplyEnabled) {
      chatRes = await CentralBrainService.processChat({
        conversationId,
        message: messageText,
        userId: linkedCustomer?.canonicalKey || conversationId,
        customerInfo: linkedCustomer?.phone ? { phone: linkedCustomer.phone, name: linkedCustomer.customerName } : undefined,
        orgId: 'org_default',
        clientDevice: 'zalo_oa'
      });
      replyText = chatRes?.reply || '';
      if (chatRes?.leadCreated?.phone) {
        await G12MultiAgentEngine.linkCustomerIdentity({
          orgId: 'org_default',
          phone: chatRes.leadCreated.phone,
          customerName: chatRes.leadCreated.customer_name || chatRes.leadCreated.name,
          channel: 'zalo',
          conversationId
        }).catch(() => {});
      }
    }

    const dispatchResult = (!isSimulated && replyText && cfg.zaloAccessTokenConfigured)
      ? await this.dispatchZaloOaMessage({ userId: senderId, text: replyText, accessToken: cfg.rawToken })
      : { dispatched: false, mode: isSimulated ? 'SIMULATED_DASHBOARD_TEST' : 'READY_AWAITING_TOKEN' };

    const evId = `omni_zalo_${Date.now()}_${randomUUID().slice(0, 6)}`;
    await db.run(
      `INSERT INTO omnichannel_events (id, channel, direction, external_user_id, customer_phone, message_text, reply_text, status, raw_payload_json, created_at)
       VALUES (?, 'zalo_oa', 'INBOUND', ?, ?, ?, ?, ?, ?, ?)`,
      [
        evId,
        senderId,
        chatRes?.leadCreated?.phone || null,
        messageText,
        replyText,
        dispatchResult.dispatched ? 'SENT_TO_ZALO' : (isSimulated ? 'SIMULATED_VERIFIED' : 'QUEUED_OR_DRYRUN'),
        JSON.stringify(payload).slice(0, 2000),
        new Date().toISOString()
      ]
    ).catch(() => {});

    await ConversionAnalyticsService.recordEvent({
      channel: 'zalo',
      conversationId,
      eventType: 'ZALO_MESSAGE',
      productName: chatRes?.recommendedProduct?.name || null
    });

    return {
      success: true,
      eventId: evId,
      channel: 'zalo_oa',
      conversationId,
      eventName,
      replyText,
      dispatchResult,
      toolsUsed: chatRes?.toolsUsed || []
    };
  }

  static async processHotlineCallbackOrCall({
    callerPhone = '',
    callerName = 'Khách Hotline',
    transcript = '',
    productInterest = '',
    eventType = 'CALLBACK_REQUEST',
    channel = 'hotline'
  } = {}) {
    const cleanPhone = String(callerPhone || '').replace(/[^\d+]/g, '');
    if (cleanPhone.length < 8) {
      return { success: false, statusCode: 400, error: 'Số điện thoại không hợp lệ (cần tối thiểu 8 chữ số).' };
    }

    const conversationId = `hotline_${cleanPhone}`;
    const effectiveMsg = transcript || `Khách ${callerName} (${cleanPhone}) yêu cầu gọi lại tư vấn ${productInterest || 'sản phẩm phù hợp'}.`;

    const aiRes = await CentralBrainService.processChat({
      conversationId,
      message: effectiveMsg,
      customerInfo: { name: callerName, phone: cleanPhone },
      orgId: 'org_default',
      clientDevice: 'hotline_voice'
    });

    const nowIso = new Date().toISOString();
    const existingHotlineLead = await db.get(
      'SELECT id FROM leads WHERE conversation_id = ? AND phone = ? LIMIT 1',
      [conversationId, cleanPhone]
    ).catch(() => null);

    const explicitConsent = eventType === 'CALLBACK_REQUEST' ||
      /(?:gọi lại|liên hệ|tư vấn|báo giá|đặt mua)/i.test(String(transcript || ''));

    if (!existingHotlineLead) {
      await db.run(
        `INSERT INTO leads (customer_name, phone, product_name, customer_requirement, conversation_id, consent_to_contact, lead_status, notes, created_time)
         VALUES (?, ?, ?, ?, ?, ?, 'waiting_call', ?, ?)`,
        [
          callerName,
          cleanPhone,
          productInterest || aiRes?.recommendedProduct?.name || 'Tư vấn Hotline',
          effectiveMsg,
          conversationId,
          explicitConsent ? 1 : 0,
          `[${eventType}] Tự động tiếp nhận từ kênh ${channel}`,
          nowIso
        ]
      ).catch(() => {});
    } else {
      await db.run(
        `UPDATE leads SET lead_status = 'waiting_call', notes = COALESCE(notes, '') || ? WHERE id = ?`,
        [` | [${eventType}] ${channel}`, existingHotlineLead.id]
      ).catch(() => {});
    }

    // Register Tier-1 scheduled callback reminder + persist notification
    AutonomyApprovalEngine.registerPendingAction(conversationId, {
      orgId: 'org_default',
      actionType: 'SCHEDULE_REMINDER',
      tier: 1,
      description: `Gọi lại khách ${callerName} (${cleanPhone}) — ${productInterest || aiRes?.recommendedProduct?.name || 'Tư vấn ngay'}`,
      payload: {
        customerName: callerName,
        customerPhone: cleanPhone,
        title: `Gọi lại Hotline: ${callerName} - ${cleanPhone}`
      }
    });

    const evId = `omni_call_${Date.now()}_${randomUUID().slice(0, 6)}`;
    await db.run(
      `INSERT INTO omnichannel_events (id, channel, direction, external_user_id, customer_phone, message_text, reply_text, status, raw_payload_json, created_at)
       VALUES (?, ?, 'INBOUND', ?, ?, ?, ?, 'LEAD_CAPTURED', ?, ?)`,
      [evId, channel, cleanPhone, cleanPhone, effectiveMsg, aiRes?.reply || '', JSON.stringify({ callerName, callerPhone: cleanPhone, productInterest, eventType }), nowIso]
    ).catch(() => {});

    await ConversionAnalyticsService.recordEvent({
      channel: 'hotline',
      conversationId,
      eventType: 'HOTLINE_CALLBACK',
      customerName: callerName,
      customerPhone: cleanPhone,
      productName: productInterest || aiRes?.recommendedProduct?.name || null
    });
    await ConversionAnalyticsService.recordEvent({
      channel: 'hotline',
      conversationId,
      eventType: 'PHONE_CAPTURED',
      customerName: callerName,
      customerPhone: cleanPhone
    });
    await G12MultiAgentEngine.linkCustomerIdentity({
      phone: cleanPhone,
      customerName: callerName,
      channel: 'hotline',
      conversationId
    });
    await G12MultiAgentEngine.recordStrategyOutcome({ outcomeType: 'PHONE_CAPTURED' });

    return {
      success: true,
      eventId: evId,
      conversationId,
      callerPhone: cleanPhone,
      callerName,
      hotlineTarget: '0982441446',
      aiVoiceScript: aiRes?.reply || `Dạ em đã tiếp nhận số ${cleanPhone}, Anh Quang Nhựt Trí (0982441446) sẽ gọi lại hỗ trợ ngay ạ!`,
      recommendedProduct: aiRes?.recommendedProduct || null
    };
  }

  static async listRecentEvents(limit = 30) {
    try {
      return await db.all('SELECT * FROM omnichannel_events ORDER BY created_at DESC LIMIT ?', [limit]);
    } catch {
      return [];
    }
  }
}

export default OmnichannelService;
