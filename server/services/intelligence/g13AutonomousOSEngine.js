/**
 * TRÍ AI G13 – AUTONOMOUS BUSINESS OPERATING SYSTEM & PROACTIVE REVENUE DAEMON
 *
 * Real Capabilities:
 * 1. Scans SQLite CRM/Quotations/Products/Learning Gaps to catch missed leads & stalled draft quotes.
 * 2. Queues safe Tier-1/Tier-2 proactive actions into `ai_autonomy_actions` (never bypasses Tier-3 financial lock).
 * 3. Generates real persisted CEO Executive Briefings in `g13_executive_briefings`.
 * 4. Prepares & signs HMAC-SHA256 ERP/Accounting/Shipping webhook payloads in `g13_erp_outbox` with SSRF check.
 */

import crypto, { randomUUID } from 'crypto';
import db from '../../db.js';
import { AutonomyApprovalEngine } from './autonomyApprovalEngine.js';
import ConversionAnalyticsService from '../conversionAnalyticsService.js';
import { SelfAssessmentEngine } from '../evolution/selfAssessmentEngine.js';
import { isSafePublicUrl } from '../../utils/ssrfProtection.js';

export const G13_OPERATING_GUARDRAILS = {
  MAX_PROACTIVE_DRAFTS_PER_CYCLE: 5,
  MIN_MARGIN_FLOOR_PERCENT: 15,
  BLOCK_TIER3_FINANCIAL_AUTONOMY: true,
  REQUIRE_FOUNDER_FOR_RELEASE: true
};

export class G13AutonomousOSEngine {
  /**
   * Run a full G13 Autonomous Executive Scan & Proactive Action Cycle.
   */
  static async runExecutiveCycle({ orgId = 'org_default', actor = 'G13_CEO_DAEMON' } = {}) {
    const briefingId = `g13_brief_${Date.now()}_${randomUUID().slice(0, 6)}`;
    const nowIso = new Date().toISOString();

    const [waitingLeads, draftQuotes, funnel, liveTelemetry, existingPendingActions] = await Promise.all([
      db.all("SELECT id, customer_name, phone, product_name, created_time FROM leads WHERE lead_status IN ('new', 'waiting_call', 'pending') ORDER BY created_time DESC LIMIT 20").catch(() => []),
      db.all("SELECT quote_code, customer_name, customer_phone, final_amount, created_at FROM quotations WHERE status = 'DRAFT' ORDER BY created_at DESC LIMIT 20").catch(() => []),
      ConversionAnalyticsService.getFunnelStats({ orgId, days: 30 }).catch(() => ({ funnel: {}, revenue: {} })),
      SelfAssessmentEngine.collectLiveTelemetry().catch(() => ({})),
      AutonomyApprovalEngine.listActions({ orgId, status: 'PENDING_CONFIRMATION', limit: 100 })
    ]);

    const existingSessions = new Set((existingPendingActions || []).map((a) => a.sessionId));
    let actionsQueued = 0;
    const queuedItems = [];

    // 1. Proactively queue follow-up reminders for waiting leads (up to guardrail cap, avoiding duplicates)
    for (const lead of (waitingLeads || [])) {
      if (actionsQueued >= G13_OPERATING_GUARDRAILS.MAX_PROACTIVE_DRAFTS_PER_CYCLE) break;
      const sessKey = `g13_lead_${lead.id}`;
      if (existingSessions.has(sessKey)) continue;

      const act = AutonomyApprovalEngine.registerPendingAction(sessKey, {
        orgId,
        actionType: 'SCHEDULE_REMINDER',
        tier: 1,
        description: `[G13 Chủ Động] Nhắc gọi chăm sóc khách ${lead.customer_name || 'Khách hàng'} (${lead.phone || 'N/A'}) quan tâm ${lead.product_name || 'sản phẩm'}`,
        payload: {
          leadId: lead.id,
          customerName: lead.customer_name,
          customerPhone: lead.phone,
          title: `G13 Follow-up Lead #${lead.id}: ${lead.customer_name || ''} (${lead.phone || ''})`
        }
      });
      if (act) {
        actionsQueued++;
        queuedItems.push({ type: 'LEAD_FOLLOWUP_REMINDER', actionId: act.actionId, tier: act.tier, leadId: lead.id });
      }
    }

    // 2. Proactively queue reactivation approval for stalled draft quotations
    for (const q of (draftQuotes || [])) {
      if (actionsQueued >= G13_OPERATING_GUARDRAILS.MAX_PROACTIVE_DRAFTS_PER_CYCLE) break;
      const sessKey = `g13_quote_${q.quote_code}`;
      if (existingSessions.has(sessKey)) continue;

      const act = AutonomyApprovalEngine.registerPendingAction(sessKey, {
        orgId,
        actionType: 'SEND_FORMAL_QUOTATION',
        tier: 2,
        description: `[G13 Chủ Động] Xin duyệt gửi nhắc lại báo giá ${q.quote_code} (${Number(q.final_amount || 0).toLocaleString('vi-VN')} ₫) cho ${q.customer_name || 'Khách hàng'}`,
        payload: {
          quoteCode: q.quote_code,
          customerName: q.customer_name,
          customerPhone: q.customer_phone,
          finalAmount: q.final_amount
        }
      });
      if (act) {
        actionsQueued++;
        queuedItems.push({ type: 'STALLED_QUOTE_REACTIVATION', actionId: act.actionId, tier: act.tier, quoteCode: q.quote_code });
      }
    }

    const risks = [];
    if ((waitingLeads || []).length > 0) risks.push(`${waitingLeads.length} khách hàng đang chờ liên hệ.`);
    if ((draftQuotes || []).length > 0) risks.push(`${draftQuotes.length} báo giá nháp chưa chốt thành doanh thu.`);
    if ((funnel?.funnel?.zaloMessages || 0) === 0) risks.push('Kênh Zalo OA chưa có lưu lượng khách thật (cần dán Token công ty để kích hoạt 24/7).');

    const summaryMarkdown = [
      `### Báo Cáo Điều Hành Tự Trị G13 (${nowIso.slice(0, 16).replace('T', ' ')})`,
      `- **Tồn kho & Tri thức:** ${liveTelemetry.productsCount || 0} sản phẩm | ${liveTelemetry.memoriesCount || 0} ký ức | ${liveTelemetry.vectorsCount || 0} vector | ${liveTelemetry.kgEntitiesCount || 0} thực thể KG.`,
      `- **Doanh thu 30 ngày:** Đã chốt **${Number(funnel?.revenue?.confirmedRevenueVnd || 0).toLocaleString('vi-VN')} ₫** (${funnel?.funnel?.quotationsConfirmed || 0} đơn) | Pipeline nháp **${Number(funnel?.revenue?.quotedPipelineVnd || 0).toLocaleString('vi-VN')} ₫** (${(draftQuotes || []).length} bản nháp chờ xử lý).`,
      `- **Hành động G13 vừa khởi tạo:** Đã đưa **${actionsQueued}** đề xuất an toàn vào hàng đợi phê duyệt (giới hạn an toàn tối đa ${G13_OPERATING_GUARDRAILS.MAX_PROACTIVE_DRAFTS_PER_CYCLE}/chu kỳ).`,
      risks.length > 0 ? `- **Điểm nghẽn cần chú ý:** ${risks.join(' ')}` : '- **Trạng thái vận hành:** Ổn định, không phát hiện điểm nghẽn khẩn cấp.'
    ].join('\n');

    await db.run(
      `INSERT INTO g13_executive_briefings (briefing_id, org_id, cycle_type, summary_markdown, metrics_json, actions_queued, risks_json, created_at)
       VALUES (?, ?, 'AUTONOMOUS_CEO_CYCLE', ?, ?, ?, ?, ?)`,
      [
        briefingId,
        orgId,
        summaryMarkdown,
        JSON.stringify({ waitingLeadsCount: waitingLeads.length, draftQuotesCount: draftQuotes.length, funnel, liveTelemetry }),
        actionsQueued,
        JSON.stringify(risks),
        nowIso
      ]
    ).catch(() => {});

    return {
      success: true,
      briefingId,
      guardrails: G13_OPERATING_GUARDRAILS,
      actionsQueued,
      queuedItems,
      risks,
      summaryMarkdown,
      createdAt: nowIso
    };
  }

  /**
   * Enqueue a signed external ERP / Accounting / Shipping webhook event into g13_erp_outbox.
   */
  static async enqueueErpOutboxEvent({
    orgId = 'org_default',
    eventType = 'ORDER_CONFIRMED',
    targetUrl = null,
    payload = {}
  } = {}) {
    const outboxId = `erp_${Date.now()}_${randomUUID().slice(0, 6)}`;
    const nowIso = new Date().toISOString();
    const resolvedTarget = targetUrl || (await db.get("SELECT value FROM bot_settings WHERE key = 'g13_erp_webhook_url'").catch(() => null))?.value || '';
    const dbJwt = (await db.get("SELECT value FROM bot_settings WHERE key = 'auth_jwt_secret'").catch(() => null))?.value;
    const secret = process.env.JWT_SECRET || dbJwt || randomUUID();
    const payloadStr = JSON.stringify(payload || {});
    const signatureHmac = crypto.createHmac('sha256', secret).update(payloadStr).digest('hex');

    await db.run(
      `INSERT INTO g13_erp_outbox (outbox_id, org_id, event_type, target_url, payload_json, signature_hmac, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, 'PENDING_DISPATCH', ?)`,
      [outboxId, orgId, eventType, resolvedTarget, payloadStr, signatureHmac, nowIso]
    ).catch(() => {});

    return { success: true, outboxId, eventType, targetUrl: resolvedTarget, signatureHmac, status: 'PENDING_DISPATCH' };
  }

  /**
   * Dispatch a pending ERP Outbox event with mandatory SSRF private-IP protection.
   */
  static async dispatchOutboxEvent(outboxId, overrideTargetUrl = null) {
    const row = await db.get('SELECT * FROM g13_erp_outbox WHERE outbox_id = ?', [outboxId]).catch(() => null);
    if (!row) return { success: false, error: 'Không tìm thấy sự kiện ERP Outbox.' };

    const target = overrideTargetUrl || row.target_url;
    if (!target) {
      return { success: false, error: 'Chưa cấu hình URL ERP/Kế toán/Giao vận đích.' };
    }

    const safety = await isSafePublicUrl(target);
    if (!safety?.safe) {
      await db.run("UPDATE g13_erp_outbox SET status = 'BLOCKED_SSRF' WHERE outbox_id = ?", [outboxId]).catch(() => {});
      return { success: false, blocked: true, error: `URL đích bị chặn bởi SSRF Guard: ${safety?.reason || 'Không an toàn'}` };
    }

    const nowIso = new Date().toISOString();
    try {
      const resp = await fetch(target, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-TriAI-Event': row.event_type,
          'X-TriAI-Signature': row.signature_hmac
        },
        body: row.payload_json,
        signal: AbortSignal.timeout(8000)
      });
      const status = resp.ok ? 'DISPATCHED' : 'DELIVERY_FAILED';
      await db.run(
        'UPDATE g13_erp_outbox SET status = ?, http_status = ?, dispatched_at = ? WHERE outbox_id = ?',
        [status, resp.status, nowIso, outboxId]
      ).catch(() => {});
      return { success: resp.ok, outboxId, status, httpStatus: resp.status };
    } catch (err) {
      await db.run("UPDATE g13_erp_outbox SET status = 'DELIVERY_FAILED' WHERE outbox_id = ?", [outboxId]).catch(() => {});
      return { success: false, outboxId, error: err.message };
    }
  }

  static async getBriefingsAndOutbox({ orgId = 'org_default', limit = 15 } = {}) {
    try {
      const [briefings, outbox] = await Promise.all([
        db.all('SELECT * FROM g13_executive_briefings WHERE org_id = ? ORDER BY created_at DESC LIMIT ?', [orgId, limit]),
        db.all('SELECT * FROM g13_erp_outbox WHERE org_id = ? ORDER BY created_at DESC LIMIT ?', [orgId, limit])
      ]);
      return {
        success: true,
        guardrails: G13_OPERATING_GUARDRAILS,
        briefings: (briefings || []).map((b) => ({
          ...b,
          metrics: JSON.parse(b.metrics_json || '{}'),
          risks: JSON.parse(b.risks_json || '[]')
        })),
        outbox: (outbox || []).map((o) => ({
          ...o,
          payload: JSON.parse(o.payload_json || '{}')
        }))
      };
    } catch {
      return { success: true, guardrails: G13_OPERATING_GUARDRAILS, briefings: [], outbox: [] };
    }
  }
}

export default G13AutonomousOSEngine;
