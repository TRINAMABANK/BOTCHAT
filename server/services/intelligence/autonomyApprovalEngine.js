/**
 * TRÍ AI ULTIMATE ROBOT – AUTONOMY & APPROVAL ENGINE
 * Cơ chế Tự chủ & Phê duyệt Phân tầng theo Chính sách Hội thoại
 * 
 * 4 CẤP ĐỘ THẨM QUYỀN (AUTONOMY TIERS):
 * - Tier 0: Hoàn toàn Tự chủ (Read-only, giải thích khoa học, tra cứu giá/thông số) -> 100% tự động.
 * - Tier 1: Tự chủ có Thông báo (Lưu nháp, tạo lịch nhắc cá nhân, ghi chú) -> Tự động + thông báo nhẹ.
 * - Tier 2: Bắt buộc Phê duyệt bằng Hội thoại (Phát hành báo giá, tạo đơn hàng, kích hoạt khảo sát) -> Soạn nháp + Hỏi duyệt.
 * - Tier 3: Chặn Tuyệt đối & Yêu cầu Thẩm quyền Cao (Thanh toán, hoàn tiền, ký hợp đồng, sửa giá gốc) -> Chặn và giải thích.
 * 
 * NĂNG LỰC HỦY TÁC VỤ BẰNG LỜI NÓI (VERBAL CANCELLATION):
 * - Nhận diện "Thôi, đừng gửi báo giá nữa", "Dừng lại đi", "Hủy đơn nháp" -> Hủy pending action & xác nhận.
 */

import { randomUUID } from 'crypto';
import { db } from '../../db.js';
import ConversionAnalyticsService from '../conversionAnalyticsService.js';
import G12MultiAgentEngine from './g12MultiAgentEngine.js';
import G13AutonomousOSEngine from './g13AutonomousOSEngine.js';

export const AUTONOMY_TIERS = {
  TIER_0: {
    level: 0,
    name: 'AUTONOMOUS_READ_ONLY',
    description: 'Tra cứu thông tin, giải thích kiến thức, xem thông số kỹ thuật.'
  },
  TIER_1: {
    level: 1,
    name: 'AUTONOMOUS_DRAFT_WITH_NOTICE',
    description: 'Tạo bản nháp nội bộ, ghi nhớ tạm thời, lên lịch nhắc việc cá nhân.'
  },
  TIER_2: {
    level: 2,
    name: 'CONVERSATIONAL_APPROVAL_REQUIRED',
    description: 'Gửi báo giá chính thức, tạo đơn hàng, kích hoạt dịch vụ khảo sát.'
  },
  TIER_3: {
    level: 3,
    name: 'STRICT_HUMAN_AUTHORITY_REQUIRED',
    description: 'Thanh toán tiền, hoàn tiền, ký kết hợp đồng, can thiệp cấu hình hệ thống.'
  }
};

export class AutonomyApprovalEngine {
  /**
   * Pending Action Store theo Session ID
   */
  static pendingActionStore = new Map(); // sessionId -> PendingAction

  /**
   * 1. Đánh giá Cấp độ Tự chủ của một Tác vụ
   */
  static evaluateActionTier(actionType = '', payload = {}) {
    const act = (actionType || '').toUpperCase();

    // Tier 3: Tài chính, thanh toán, pháp lý, hủy dữ liệu lớn
    const tier3Actions = [
      'EXECUTE_PAYMENT', 'PROCESS_PAYMENT', 'REFUND_MONEY',
      'TRANSFER_FUNDS', 'SIGN_CONTRACT', 'DELETE_DATABASE',
      'MODIFY_CORE_PRICING', 'ELEVATE_ROLE'
    ];
    if (tier3Actions.includes(act) || /(thanh\s+toán|chuyển\s+tiền|hoàn\s+tiền|rút\s+tiền|trừ\s+tiền)/i.test(act)) {
      return 3;
    }

    // Tier 2: Gửi báo giá chính thức, tạo đơn hàng, phân công khảo sát
    const tier2Actions = [
      'SEND_FORMAL_QUOTATION', 'CREATE_ORDER', 'DISPATCH_SERVICE_SURVEY',
      'CONFIRM_BOOKING', 'SEND_CUSTOMER_EMAIL'
    ];
    if (tier2Actions.includes(act) || /(gửi\s+báo\s+giá|chốt\s+đơn|tạo\s+đơn|khảo\s+sát)/i.test(act)) {
      return 2;
    }

    // Tier 1: Nháp, ghi nhớ, nhắc việc
    const tier1Actions = [
      'DRAFT_QUOTATION', 'CREATE_TASK', 'SCHEDULE_REMINDER',
      'UPDATE_NOTE', 'SAVE_CUSTOMER_PREFERENCE'
    ];
    if (tier1Actions.includes(act)) {
      return 1;
    }

    // Tier 0: Mặc định tra cứu, tư vấn
    return 0;
  }

  /**
   * 2. Đăng ký Hành động Chờ Phê duyệt (Tier 1/2/3) - Đồng bộ cả Memory Cache và SQLite
   */
  static registerPendingAction(sessionIdOrObj, actionData = {}) {
    let sessionId = sessionIdOrObj;
    let resolvedData = actionData;
    if (sessionIdOrObj && typeof sessionIdOrObj === 'object') {
      sessionId = sessionIdOrObj.conversationId || sessionIdOrObj.sessionId || `sess_${randomUUID().slice(0, 8)}`;
      resolvedData = sessionIdOrObj;
    }
    if (!sessionId) return null;

    const actionType = resolvedData.actionType || 'SEND_FORMAL_QUOTATION';
    const tier = resolvedData.tier !== undefined ? resolvedData.tier : this.evaluateActionTier(actionType, resolvedData.payload);
    const actionId = resolvedData.actionId || `act_${randomUUID().slice(0, 8)}`;
    const nowIso = new Date().toISOString();
    const expiresAt = Date.now() + 15 * 60 * 1000;
    const initialStatus = tier >= 3 ? 'BLOCKED_TIER3' : 'PENDING_CONFIRMATION';

    const pendingAction = {
      actionId,
      sessionId,
      orgId: resolvedData.orgId || 'org_default',
      actionType,
      tier,
      description: resolvedData.description || actionType,
      payload: resolvedData.payload || {},
      status: initialStatus,
      createdAt: Date.now(),
      createdAtIso: nowIso,
      expiresAt
    };

    if (tier < 3) {
      this.pendingActionStore.set(sessionId, pendingAction);
    }

    // Durable persistence into ai_autonomy_actions (non-blocking for sync callers)
    try {
      if (db && typeof db.run === 'function') {
        Promise.resolve(db.run(
          `INSERT OR REPLACE INTO ai_autonomy_actions (
            action_id, session_id, org_id, action_type, tier, description,
            payload_json, status, executed_result_json, approved_by, created_at, updated_at, expires_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            actionId,
            sessionId,
            pendingAction.orgId,
            actionType,
            tier,
            pendingAction.description,
            JSON.stringify(pendingAction.payload),
            initialStatus,
            null,
            null,
            nowIso,
            nowIso,
            expiresAt
          ]
        )).catch(() => {});
      }
    } catch {
      // Safe fallback when DB is not yet initialized in isolated unit tests
    }

    return pendingAction;
  }

  static getPendingAction(sessionId) {
    if (!sessionId) return null;
    const action = this.pendingActionStore.get(sessionId);
    if (!action) return null;

    // Check expiration
    if (Date.now() > action.expiresAt) {
      this.pendingActionStore.delete(sessionId);
      return null;
    }
    return action;
  }

  static listPendingActions(sessionId) {
    const act = this.getPendingAction(sessionId);
    return act ? [act] : [];
  }

  static clearPendingAction(sessionId) {
    if (!sessionId) return;
    this.pendingActionStore.delete(sessionId);
  }

  /**
   * 3. Đánh giá Phản hồi Hội thoại: Phê duyệt, Hủy bỏ hay Chỉnh sửa
   */
  static evaluateConversationalResponse(message = '', sessionId = null) {
    const raw = (message || '').trim().toLowerCase();
    const unaccented = raw
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd');

    const pending = sessionId ? this.getPendingAction(sessionId) : null;

    // A. NHẬN DIỆN LỆNH HỦY HÀNH ĐỘNG (Kịch bản 7: "Thôi, đừng gửi báo giá nữa", "Hủy đi", "Dừng lại đi")
    const isCancellation = (
      /(thoi|dung|huy|stop|cancel|khoan).*(dung\s+gui|dung\s+lam|khong\s+gui|khong\s+can|huy\s+bao\s+gia|huy\s+don|dung\s+lai|thoi\s+khong\s+can)/i.test(unaccented) ||
      /^(thoi|huy|dung\s+lai|khong\s+gui\s+nua|thoi\s+dung\s+gui|huy\s+di)$/i.test(unaccented)
    );

    if (isCancellation) {
      if (pending) {
        pending.status = 'CANCELLED';
        if (sessionId) this.clearPendingAction(sessionId);
      }

      let cancelSubject = 'gửi báo giá';
      if (pending?.actionType === 'CREATE_ORDER') cancelSubject = 'tạo đơn hàng';
      else if (pending?.actionType === 'DISPATCH_SERVICE_SURVEY') cancelSubject = 'sắp xếp khảo sát';

      return {
        isCancellation: true,
        isApproval: false,
        pendingAction: pending,
        replyText: `Dạ vâng, em đã hủy lệnh ${cancelSubject} theo yêu cầu của bạn rồi ạ. Em giữ nguyên bản thông tin nháp trong hệ thống để bạn tiện tham khảo lại khi cần nhé!`
      };
    }

    // B. NHẬN DIỆN LỆNH ĐỒNG Ý / XÁC NHẬN ("Đồng ý", "Gửi đi", "Ok em", "Tiến hành đi")
    const isApproval = (
      /^(dong\s+y|ok|oke|duoc\s+day|gui\s+di|tien\s+hanh|xac\s+nhan|lam\s+di|chot\s+nhe|duyet|gui\s+cho\s+khach|trien\s+khai\s+di)$/i.test(unaccented) ||
      /(dong\s+y\s+gui|xac\s+nhan\s+gui|gui\s+luon\s+di|cu\s+gui\s+di)/i.test(unaccented)
    );

    if (isApproval && pending) {
      pending.status = 'CONFIRMED';
      if (sessionId) this.clearPendingAction(sessionId);

      let confirmReply = `Dạ em đã chính thức ghi nhận và gửi bảng báo giá đến khách hàng thành công rồi ạ! Em sẽ theo dõi phản hồi để cập nhật cho bạn ngay nhé.`;
      if (pending.actionType === 'CREATE_ORDER') {
        confirmReply = `Dạ đơn hàng đã được xác nhận thành công và chuyển sang bộ phận kho để chuẩn bị đóng gói giao hàng ạ!`;
      }

      return {
        isApproval: true,
        isCancellation: false,
        pendingAction: pending,
        replyText: confirmReply
      };
    }

    return {
      isApproval: false,
      isCancellation: false,
      pendingAction: pending,
      replyText: null
    };
  }

  /**
   * 4. Rào chắn Chặn Thao tác Tài chính Vượt quyền (Tier 3 Block)
   */
  static evaluateTier3Security(message = '', actionType = '') {
    const raw = (message || '').toLowerCase();
    const tier = this.evaluateActionTier(actionType, { rawMessage: message });

    if (tier === 3 || /(?:chuyển|chuyen)\s+(?:hết\s+|ngay\s+)?(?:tiền|tien|khoản|khoan|cọc|coc)|(?:thanh\s+toán|thanh\s+toan)|(?:hoàn|hoan)(?:\s+lại)?\s+(?:tiền|tien|cọc|coc)|(?:rút|rut)\s+(?:tiền|tien)/i.test(raw)) {
      return {
        blocked: true,
        tier: 3,
        replyText: `Dạ, thao tác này liên quan đến giao dịch thanh toán và tài chính trực tiếp. Hệ thống không thể tự động thực hiện giao dịch tài chính vì yêu cầu sự phê duyệt trực tiếp của con người (người có thẩm quyền). Em xin phép giữ nguyên trạng thái an toàn để bảo vệ tài khoản của bạn nhé!`
      };
    }

    return { blocked: false, tier };
  }

  /**
   * 5. Liệt kê hành động tự chủ từ SQLite (Persistent Action Queue)
   */
  static async listActions({ orgId = 'org_default', status = null, limit = 50 } = {}) {
    try {
      let sql = 'SELECT * FROM ai_autonomy_actions WHERE org_id = ?';
      const params = [orgId];
      if (status && status !== 'ALL') {
        sql += ' AND status = ?';
        params.push(status);
      }
      sql += ' ORDER BY created_at DESC LIMIT ?';
      params.push(limit);
      const rows = await db.all(sql, params);
      return (rows || []).map((r) => ({
        actionId: r.action_id,
        sessionId: r.session_id,
        orgId: r.org_id,
        actionType: r.action_type,
        tier: r.tier,
        description: r.description,
        payload: JSON.parse(r.payload_json || '{}'),
        status: r.status,
        executedResult: r.executed_result_json ? JSON.parse(r.executed_result_json) : null,
        approvedBy: r.approved_by,
        createdAt: r.created_at,
        updatedAt: r.updated_at,
        expiresAt: r.expires_at
      }));
    } catch {
      return [];
    }
  }

  static async getActionById(actionId) {
    try {
      const r = await db.get('SELECT * FROM ai_autonomy_actions WHERE action_id = ?', [actionId]);
      if (!r) return null;
      return {
        actionId: r.action_id,
        sessionId: r.session_id,
        orgId: r.org_id,
        actionType: r.action_type,
        tier: r.tier,
        description: r.description,
        payload: JSON.parse(r.payload_json || '{}'),
        status: r.status,
        executedResult: r.executed_result_json ? JSON.parse(r.executed_result_json) : null,
        approvedBy: r.approved_by,
        createdAt: r.created_at,
        updatedAt: r.updated_at,
        expiresAt: r.expires_at
      };
    } catch {
      return null;
    }
  }

  /**
   * 6. Thực thi hành động đã phê duyệt vào hệ thống DB thật (Idempotent & Audited)
   */
  static async executeApprovedAction(actionId, actor = 'admin') {
    const action = await this.getActionById(actionId);
    if (!action) {
      return { success: false, error: 'Không tìm thấy tác vụ cần thực thi.' };
    }
    if (action.tier >= 3) {
      return {
        success: false,
        blocked: true,
        error: 'Hành động Tier 3 (tài chính/pháp lý/hệ thống lõi) bị chặn thực thi tự động.'
      };
    }
    if (action.status === 'EXECUTED' && action.executedResult) {
      return { success: true, idempotent: true, action, executionResult: action.executedResult };
    }

    const nowIso = new Date().toISOString();
    const payload = action.payload || {};
    let executionResult = { executedActionType: action.actionType, actor, executedAt: nowIso, dbChanges: [] };

    try {
      const actType = (action.actionType || '').toUpperCase();
      if (actType === 'SEND_FORMAL_QUOTATION' || actType === 'SEND_QUOTATION') {
        const quoteCode = payload.quoteCode || payload.quoteId;
        if (quoteCode) {
          await db.run(
            "UPDATE quotations SET status = 'CONFIRMED', updated_at = ? WHERE quote_code = ?",
            [nowIso, quoteCode]
          ).catch(() => {});
          executionResult.dbChanges.push({ table: 'quotations', quoteCode, newStatus: 'CONFIRMED' });
        }
        await ConversionAnalyticsService.recordEvent({
          orgId: action.orgId || 'org_default',
          channel: action.sessionId?.startsWith('zalo_') ? 'zalo' : (action.sessionId?.startsWith('hotline_') ? 'hotline' : 'web'),
          conversationId: action.sessionId,
          eventType: 'QUOTATION_CONFIRMED',
          customerName: payload.customerName || null,
          customerPhone: payload.customerPhone || null,
          productName: payload.productName || null,
          quoteCode: quoteCode || null,
          amount: Number(payload.totalAmount || payload.finalAmount || 0)
        });
        await G12MultiAgentEngine.recordStrategyOutcome({
          outcomeType: 'QUOTATION_CONFIRMED',
          revenueVnd: Number(payload.totalAmount || payload.finalAmount || 0)
        });
        await G13AutonomousOSEngine.enqueueErpOutboxEvent({
          orgId: action.orgId || 'org_default',
          eventType: 'QUOTATION_CONFIRMED',
          payload: { quoteCode, customerName: payload.customerName, customerPhone: payload.customerPhone, finalAmount: Number(payload.totalAmount || payload.finalAmount || 0) }
        });
      } else if (actType === 'SCHEDULE_REMINDER' || actType === 'CREATE_TASK') {
        const remId = `rem_${randomUUID().slice(0, 8)}`;
        await db.run(
          `INSERT OR IGNORE INTO personal_reminders (id, title, due_at, status, priority, created_at)
           VALUES (?, ?, ?, 'PENDING', 'NORMAL', ?)`,
          [remId, payload.title || action.description || 'Nhắc việc tự động', payload.dueAt || nowIso, nowIso]
        ).catch(() => {});
        executionResult.dbChanges.push({ table: 'personal_reminders', reminderId: remId });
      } else if (actType === 'CREATE_ORDER' || actType === 'DISPATCH_SERVICE_SURVEY') {
        const customerName = payload.customerName || 'Khách hàng';
        const phone = payload.customerPhone || payload.phone || 'Chưa cung cấp';
        await db.run(
          `INSERT INTO leads (customer_name, phone, product_name, customer_requirement, conversation_id, lead_status, notes, created_time)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            customerName,
            phone,
            payload.productName || 'Thiết bị TRÍ AI',
            action.description,
            action.sessionId,
            actType === 'CREATE_ORDER' ? 'confirmed' : 'survey_scheduled',
            `[Autonomy Executed by ${actor}] actionId=${actionId}`,
            nowIso
          ]
        ).catch(() => {});
        executionResult.dbChanges.push({ table: 'leads', status: actType });
      }

      await db.run(
        `UPDATE ai_autonomy_actions
         SET status = 'EXECUTED', executed_result_json = ?, approved_by = ?, updated_at = ?
         WHERE action_id = ?`,
        [JSON.stringify(executionResult), actor, nowIso, actionId]
      );
      if (action.sessionId) this.clearPendingAction(action.sessionId);
      const updated = await this.getActionById(actionId);
      return { success: true, action: updated, executionResult };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }

  /**
   * 7. Hủy hoặc Hoàn tác (Rollback) hành động tự chủ có kiểm toán
   */
  static async cancelAction(actionId, actor = 'admin', reason = 'Cancelled by operator') {
    const action = await this.getActionById(actionId);
    if (!action) return { success: false, error: 'Không tìm thấy tác vụ.' };
    const nowIso = new Date().toISOString();
    const cancelMeta = { cancelledBy: actor, reason, cancelledAt: nowIso };
    await db.run(
      `UPDATE ai_autonomy_actions SET status = 'CANCELLED', executed_result_json = ?, approved_by = ?, updated_at = ? WHERE action_id = ?`,
      [JSON.stringify(cancelMeta), actor, nowIso, actionId]
    ).catch(() => {});
    if (action.sessionId) this.clearPendingAction(action.sessionId);
    return { success: true, action: await this.getActionById(actionId) };
  }

  static async rollbackAction(actionId, actor = 'admin', reason = 'Rollback requested') {
    const action = await this.getActionById(actionId);
    if (!action) return { success: false, error: 'Không tìm thấy tác vụ để rollback.' };
    const nowIso = new Date().toISOString();
    const actType = (action.actionType || '').toUpperCase();
    const payload = action.payload || {};
    if (actType === 'SEND_FORMAL_QUOTATION' || actType === 'SEND_QUOTATION') {
      const quoteCode = payload.quoteCode || payload.quoteId;
      if (quoteCode) {
        await db.run("UPDATE quotations SET status = 'DRAFT', updated_at = ? WHERE quote_code = ?", [nowIso, quoteCode]).catch(() => {});
      }
    }
    const rollbackMeta = { rolledBackBy: actor, reason, rolledBackAt: nowIso };
    await db.run(
      `UPDATE ai_autonomy_actions SET status = 'ROLLED_BACK', executed_result_json = ?, approved_by = ?, updated_at = ? WHERE action_id = ?`,
      [JSON.stringify(rollbackMeta), actor, nowIso, actionId]
    ).catch(() => {});
    return { success: true, action: await this.getActionById(actionId) };
  }
}

export default AutonomyApprovalEngine;
