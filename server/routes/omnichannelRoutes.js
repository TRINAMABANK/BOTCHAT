/**
 * TRÍ AI OMNICHANNEL & CONVERSION ROUTES (ZALO OA + HOTLINE + CONVERSION FUNNEL)
 */

import express from 'express';
import { requireAdmin } from '../middleware/authMiddleware.js';
import OmnichannelService from '../services/omnichannelService.js';
import ConversionAnalyticsService from '../services/conversionAnalyticsService.js';

const router = express.Router();

// 1. ZALO OA WEBHOOK VERIFICATION CHALLENGE (PUBLIC)
router.get('/zalo/webhook', async (req, res) => {
  const challenge = req.query?.challenge || req.query?.hub_challenge || '';
  if (challenge) {
    return res.status(200).send(String(challenge));
  }
  const cfg = await OmnichannelService.getConfig();
  return res.json({
    success: true,
    channel: 'zalo_oa',
    status: 'WEBHOOK_READY',
    zaloSecretConfigured: cfg.zaloSecretConfigured,
    zaloAccessTokenConfigured: cfg.zaloAccessTokenConfigured
  });
});

// 2. ZALO OA INBOUND WEBHOOK (PUBLIC WITH SIGNATURE CHECK)
router.post('/zalo/webhook', async (req, res) => {
  try {
    const signatureHeader = req.headers['x-zevent-signature'] || req.headers['mac'] || '';
    const result = await OmnichannelService.processZaloWebhook({
      payload: req.body || {},
      signatureHeader: String(signatureHeader),
      isSimulated: false
    });
    if (!result.success) {
      return res.status(result.statusCode || 401).json(result);
    }
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 3. HOTLINE / SIP TELEPHONY INBOUND WEBHOOK & PUBLIC CALLBACK REQUEST
router.post('/hotline/webhook', async (req, res) => {
  try {
    const { callerPhone, callerName, transcript, productInterest, eventType } = req.body || {};
    const result = await OmnichannelService.processHotlineCallbackOrCall({
      callerPhone,
      callerName,
      transcript,
      productInterest,
      eventType: eventType || 'INBOUND_SIP_CALL',
      channel: 'hotline'
    });
    if (!result.success) return res.status(result.statusCode || 400).json(result);
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/hotline/callback-request', async (req, res) => {
  try {
    const { phone, callerPhone, name, callerName, note, productInterest } = req.body || {};
    const result = await OmnichannelService.processHotlineCallbackOrCall({
      callerPhone: phone || callerPhone,
      callerName: name || callerName || 'Khách Web',
      transcript: note || '',
      productInterest: productInterest || '',
      eventType: 'WEB_HOTLINE_CALLBACK',
      channel: 'hotline'
    });
    if (!result.success) return res.status(result.statusCode || 400).json(result);
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 4. ADMIN OMNICHANNEL CONFIG, SIMULATOR, EVENTS & REAL CONVERSION ANALYTICS
router.get('/config', requireAdmin, async (req, res) => {
  try {
    const config = await OmnichannelService.getConfig();
    res.json({ success: true, config });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/config', requireAdmin, async (req, res) => {
  try {
    const config = await OmnichannelService.saveConfig(req.body || {});
    res.json({ success: true, config });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.get('/events', requireAdmin, async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit || '30', 10) || 30, 100);
    const events = await OmnichannelService.listRecentEvents(limit);
    res.json({ success: true, total: events.length, events });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/simulate', requireAdmin, async (req, res) => {
  try {
    const { channel = 'zalo_oa', message = 'Tư vấn máy đếm tiền MODUL cho ngân hàng', phone = '0982441446', name = 'Khách Demo' } = req.body || {};
    if (channel === 'hotline') {
      const callRes = await OmnichannelService.processHotlineCallbackOrCall({
        callerPhone: phone,
        callerName: name,
        transcript: message,
        eventType: 'ADMIN_HOTLINE_SIMULATION',
        channel: 'hotline'
      });
      return res.json(callRes);
    }
    const zaloRes = await OmnichannelService.processZaloWebhook({
      payload: {
        event_name: 'user_send_text',
        sender: { id: `demo_${Date.now()}` },
        message: { text: message }
      },
      isSimulated: true
    });
    res.json(zaloRes);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.get('/conversion-stats', requireAdmin, async (req, res) => {
  try {
    const days = Math.min(parseInt(req.query.days || '30', 10) || 30, 365);
    const stats = await ConversionAnalyticsService.getFunnelStats({
      orgId: req.orgId || 'org_default',
      days
    });
    res.json(stats);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
