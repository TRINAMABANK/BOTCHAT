/**
 * TRÍ AI CONVERSION & REVENUE TELEMETRY SERVICE
 *
 * Tracks genuine end-to-end customer acquisition, phone capture, quotation drafting,
 * order confirmation, and omnichannel traffic so G11 optimizes on REAL business metrics.
 */

import { randomUUID } from 'crypto';
import db from '../db.js';

export class ConversionAnalyticsService {
  static async recordEvent({
    orgId = 'org_default',
    channel = 'web',
    conversationId = null,
    eventType = 'CHAT_TURN',
    customerName = null,
    customerPhone = null,
    productName = null,
    quoteCode = null,
    amount = 0,
    meta = {}
  } = {}) {
    const eventId = `conv_ev_${Date.now()}_${randomUUID().slice(0, 6)}`;
    const nowIso = new Date().toISOString();
    try {
      await db.run(
        `INSERT INTO ai_conversion_events (
          event_id, org_id, channel, conversation_id, event_type,
          customer_name, customer_phone, product_name, quote_code, amount, meta_json, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          eventId,
          orgId,
          channel,
          conversationId,
          eventType,
          customerName,
          customerPhone,
          productName,
          quoteCode,
          Number(amount || 0),
          JSON.stringify(meta || {}),
          nowIso
        ]
      );
      return { success: true, eventId, createdAt: nowIso };
    } catch {
      return { success: false, eventId: null };
    }
  }

  static async getFunnelStats({ orgId = 'org_default', days = 30 } = {}) {
    const since = new Date(Date.now() - days * 86400_000).toISOString();
    const safeQuery = async (sql, params = []) => {
      try {
        return await db.all(sql, params);
      } catch {
        return [];
      }
    };

    const eventRows = await safeQuery(
      `SELECT event_type, channel, COUNT(*) as count, COALESCE(SUM(amount), 0) as total_amount
       FROM ai_conversion_events
       WHERE org_id = ? AND created_at >= ?
       GROUP BY event_type, channel`,
      [orgId, since]
    );

    const leadRow = await safeQuery(
      `SELECT COUNT(*) as total,
              SUM(CASE WHEN phone IS NOT NULL AND length(phone) >= 8 THEN 1 ELSE 0 END) as with_phone
       FROM leads`,
      []
    );

    const quoteRows = await safeQuery(
      `SELECT status, COUNT(*) as count, COALESCE(SUM(final_amount), 0) as sum_amount
       FROM quotations
       GROUP BY status`,
      []
    );

    const totals = {
      chatTurns: 0,
      productConsulted: 0,
      phonesCaptured: 0,
      quotationsCreated: 0,
      quotationsConfirmed: 0,
      hotlineCallbacks: 0,
      zaloMessages: 0,
      confirmedRevenueVnd: 0,
      quotedPipelineVnd: 0
    };

    const byChannel = { web: 0, zalo: 0, hotline: 0 };

    for (const r of eventRows) {
      const ch = r.channel || 'web';
      byChannel[ch] = (byChannel[ch] || 0) + (r.count || 0);
      if (r.event_type === 'CHAT_TURN') totals.chatTurns += r.count || 0;
      if (r.event_type === 'PRODUCT_CONSULTED') totals.productConsulted += r.count || 0;
      if (r.event_type === 'PHONE_CAPTURED') totals.phonesCaptured += r.count || 0;
      if (r.event_type === 'QUOTATION_CREATED') {
        totals.quotationsCreated += r.count || 0;
        totals.quotedPipelineVnd += r.total_amount || 0;
      }
      if (r.event_type === 'QUOTATION_CONFIRMED') {
        totals.quotationsConfirmed += r.count || 0;
        totals.confirmedRevenueVnd += r.total_amount || 0;
      }
      if (r.event_type === 'HOTLINE_CALLBACK') totals.hotlineCallbacks += r.count || 0;
      if (r.event_type === 'ZALO_MESSAGE') totals.zaloMessages += r.count || 0;
    }

    let dbQuotesTotal = 0;
    let dbQuotesConfirmed = 0;
    let dbQuotesPipeline = 0;
    let dbConfirmedRev = 0;
    for (const q of quoteRows) {
      dbQuotesTotal += q.count || 0;
      dbQuotesPipeline += q.sum_amount || 0;
      if (String(q.status).toUpperCase() === 'CONFIRMED') {
        dbQuotesConfirmed += q.count || 0;
        dbConfirmedRev += q.sum_amount || 0;
      }
    }

    const dbLeadsTotal = leadRow[0]?.with_phone || leadRow[0]?.total || 0;
    const effectivePhones = Math.max(totals.phonesCaptured, dbLeadsTotal);
    const effectiveQuotes = Math.max(totals.quotationsCreated, dbQuotesTotal);
    const effectiveConfirmed = Math.max(totals.quotationsConfirmed, dbQuotesConfirmed);
    const denominator = Math.max(totals.chatTurns + totals.zaloMessages + totals.hotlineCallbacks, effectivePhones, 1);

    return {
      success: true,
      periodDays: days,
      funnel: {
        chatTurns: totals.chatTurns,
        productConsulted: totals.productConsulted,
        phonesCaptured: effectivePhones,
        quotationsCreated: effectiveQuotes,
        quotationsConfirmed: effectiveConfirmed,
        hotlineCallbacks: totals.hotlineCallbacks,
        zaloMessages: totals.zaloMessages
      },
      revenue: {
        quotedPipelineVnd: Math.max(totals.quotedPipelineVnd, dbQuotesPipeline),
        confirmedRevenueVnd: Math.max(totals.confirmedRevenueVnd, dbConfirmedRev)
      },
      rates: {
        phoneCaptureRatePercent: Number(Math.min(100, (effectivePhones / denominator) * 100).toFixed(2)),
        quoteConversionRatePercent: Number(Math.min(100, (effectiveConfirmed / Math.max(effectiveQuotes, 1)) * 100).toFixed(2))
      },
      byChannel
    };
  }
}

export default ConversionAnalyticsService;
