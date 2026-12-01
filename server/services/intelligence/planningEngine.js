/**
 * TRÍ AI HUMAN BRAIN – PLANNING ENGINE (HỆ THỐNG LẬP KẾ HOẠCH & QUẢN LÝ MỤC TIÊU)
 * DOCTOR-LEVEL DYNAMIC DAG & ADAPTIVE REPLANNING – STAGE 4
 * 
 * Capabilities:
 * 1. Goal Decomposition: Phân rã mục tiêu lớn thành chuỗi các nhiệm vụ cụ thể có thứ tự ưu tiên.
 * 2. Step Tracking: Theo dõi tiến độ từng bước (PENDING, IN_PROGRESS, COMPLETED, FAILED, HEALED).
 * 3. Dynamic DAG Planning: Tạo đồ thị có hướng không chu trình (DAG) với quan hệ phụ thuộc (dependsOn).
 * 4. Self-Healing & Adaptive Replanning: Tự động phát hiện lỗi bước hoặc thiếu dữ liệu để rẽ sang đường đi dự phòng.
 * 5. Deadline & Schedule Recognition: Tích hợp Prospective Memory và owner_tasks.
 */

import { randomUUID } from 'crypto';
import db from '../../db.js';
import { HumanMemoryEngine } from './humanMemoryEngine.js';
import { callGemini } from '../../geminiService.js';
import KnowledgeGraphEngine from './knowledgeGraphEngine.js';
import ExpertCouncilManager from './expertCouncilManager.js';
import { AutonomyApprovalEngine } from './autonomyApprovalEngine.js';
import QuotationService from '../quotationService.js';

export class PlanningEngine {
  /**
   * Decompose a complex goal into an actionable multi-step plan
   */
  static decomposeGoal(goalTitle = '', goalDescription = '', userId = 'owner_tri') {
    const planId = `plan_${randomUUID().slice(0, 8)}`;
    const now = new Date().toISOString();

    const titleLower = goalTitle.toLowerCase();
    const steps = [];

    if (titleLower.includes('mua sắm') || titleLower.includes('thiết bị') || titleLower.includes('văn phòng')) {
      steps.push(
        { id: `step_1_${planId}`, title: 'Khảo sát nhu cầu & lập danh sách thiết bị cần mua', priority: 'HIGH', status: 'COMPLETED', timeSpec: 'Hôm nay' },
        { id: `step_2_${planId}`, title: 'Tìm kiếm nguồn hàng & so sánh báo giá từ các nhà cung cấp', priority: 'HIGH', status: 'IN_PROGRESS', timeSpec: 'Trong tuần' },
        { id: `step_3_${planId}`, title: 'Lập bảng dự toán ngân sách & trình duyệt phương án tối ưu', priority: 'NORMAL', status: 'PENDING', timeSpec: 'Cuối tuần' },
        { id: `step_4_${planId}`, title: 'Tiến hành đặt hàng, kiểm tra hợp đồng & theo dõi giao hàng', priority: 'NORMAL', status: 'PENDING', timeSpec: 'Tuần tới' }
      );
    } else if (titleLower.includes('khách hàng') || titleLower.includes('chăm sóc') || titleLower.includes('tư vấn')) {
      steps.push(
        { id: `step_1_${planId}`, title: 'Lọc danh sách khách hàng tiềm năng cần liên hệ từ CRM', priority: 'HIGH', status: 'COMPLETED', timeSpec: 'Buổi sáng' },
        { id: `step_2_${planId}`, title: 'Chuẩn bị thông tin sản phẩm và chính sách giá ưu đãi', priority: 'HIGH', status: 'IN_PROGRESS', timeSpec: 'Buổi sáng' },
        { id: `step_3_${planId}`, title: 'Thực hiện cuộc gọi tư vấn & gửi báo giá chi tiết qua Zalo/Email', priority: 'HIGH', status: 'PENDING', timeSpec: 'Buổi chiều' },
        { id: `step_4_${planId}`, title: 'Ghi nhận phản hồi vào CRM & đặt lịch nhắc việc chăm sóc tiếp theo', priority: 'NORMAL', status: 'PENDING', timeSpec: 'Cuối ngày' }
      );
    } else {
      // General 3-step actionable breakdown
      steps.push(
        { id: `step_1_${planId}`, title: `Thu thập dữ liệu và chuẩn bị cho: ${goalTitle}`, priority: 'HIGH', status: 'IN_PROGRESS', timeSpec: 'Ngay bây giờ' },
        { id: `step_2_${planId}`, title: `Triển khai thực hiện các hạng mục cốt lõi`, priority: 'NORMAL', status: 'PENDING', timeSpec: 'Giai đoạn 1' },
        { id: `step_3_${planId}`, title: `Kiểm tra kết quả, nghiệm thu và lưu vào báo cáo`, priority: 'NORMAL', status: 'PENDING', timeSpec: 'Giai đoạn 2' }
      );
    }

    return {
      planId,
      title: goalTitle,
      description: goalDescription,
      userId,
      createdAt: now,
      steps,
      totalSteps: steps.length,
      completedSteps: steps.filter(s => s.status === 'COMPLETED').length
    };
  }

  /**
   * Create an actionable plan and persist steps to owner_tasks and Prospective Memory
   */
  static async createAndPersistPlan(goalTitle, goalDescription = '', userId = 'owner_tri') {
    const plan = this.decomposeGoal(goalTitle, goalDescription, userId);
    const now = new Date().toISOString();

    for (const step of plan.steps) {
      const taskId = `task_${randomUUID().slice(0, 8)}`;
      // 1. Save to owner_tasks
      await db.run(`
        INSERT INTO owner_tasks (id, user_id, title, description, time_spec, priority, status, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        taskId,
        userId,
        step.title,
        `Thuộc kế hoạch: "${goalTitle}". ${goalDescription}`.trim(),
        step.timeSpec,
        step.priority,
        step.status,
        now,
        now
      ]);

      // 2. Link to Prospective Memory
      await HumanMemoryEngine.remember({
        memoryType: 'PROSPECTIVE',
        content: `Nhiệm vụ: ${step.title} (${step.timeSpec}) - Kế hoạch: ${goalTitle}`,
        subject: 'PLANNING_TASK',
        entityId: userId,
        source: 'PLANNING_ENGINE',
        confidence: 1.0,
        ownerId: userId,
        extraData: {
          taskTitle: step.title,
          targetUserId: userId,
          triggerTime: now,
          priority: step.priority
        }
      });
    }

    return plan;
  }

  /**
   * Get all active planning goals and pending tasks for Owner
   */
  static async getActivePlans(userId = 'owner_tri') {
    try {
      const tasks = await db.all(
        'SELECT * FROM owner_tasks WHERE user_id = ? ORDER BY created_at DESC LIMIT 50',
        [userId]
      );
      const prospective = await db.all(
        "SELECT * FROM ai_memory_prospective WHERE target_user_id = ? AND status = 'PENDING' ORDER BY trigger_time ASC LIMIT 50",
        [userId]
      );

      return {
        tasks,
        prospectiveTasks: prospective,
        pendingCount: tasks.filter(t => t.status === 'PENDING').length,
        inProgressCount: tasks.filter(t => t.status === 'IN_PROGRESS').length,
        completedCount: tasks.filter(t => t.status === 'COMPLETED').length
      };
    } catch (err) {
      console.error('[PLANNING ENGINE] Error fetching active plans:', err);
      return { tasks: [], prospectiveTasks: [], pendingCount: 0, inProgressCount: 0, completedCount: 0 };
    }
  }

  /**
   * 4. Create Dynamic DAG Execution Plan (Stage 4)
   * Builds an execution graph with explicit dependencies and fallback contingency paths
   */
  static createDynamicDagPlan(goalTitle = '', options = {}) {
    const {
      domain = 'RESEARCH',
      userId = 'owner_tri',
      primaryTool = 'EXTERNAL_API',
      fallbackTool = 'INTERNAL_KNOWLEDGE'
    } = options;

    const dagId = `dag_${randomUUID().slice(0, 8)}`;
    const nodes = [
      {
        id: 'node_1_analyze',
        name: 'Phân tích yêu cầu & Khởi tạo cây giả thuyết',
        tool: 'deep_research_engine',
        dependsOn: [],
        status: 'COMPLETED',
        canFallback: false
      },
      {
        id: 'node_2_gather',
        name: `Thu thập dữ liệu chuyên sâu (${primaryTool})`,
        tool: primaryTool,
        dependsOn: ['node_1_analyze'],
        status: 'PENDING',
        canFallback: true,
        fallbackNodeId: 'node_2_fallback'
      },
      {
        id: 'node_2_fallback',
        name: `Dự phòng: Tra cứu tri thức nội bộ & Đồ thị tri thức (${fallbackTool})`,
        tool: fallbackTool,
        dependsOn: ['node_1_analyze'],
        status: 'STANDBY',
        isFallback: true
      },
      {
        id: 'node_3_synthesize',
        name: 'Tổng hợp biện chứng luận đề - phản đề & Hiệu chuẩn siêu nhận thức',
        tool: 'metacognition_engine',
        dependsOn: ['node_2_gather'], // or node_2_fallback if replanned
        status: 'PENDING',
        canFallback: false
      },
      {
        id: 'node_4_verify',
        name: 'Kiểm định chất lượng học thuật & Lập báo cáo kết luận',
        tool: 'response_engine',
        dependsOn: ['node_3_synthesize'],
        status: 'PENDING',
        canFallback: false
      }
    ];

    return {
      dagId,
      goalTitle,
      domain,
      userId,
      nodes,
      executionHistory: [],
      isHealed: false,
      status: 'INITIALIZED'
    };
  }

  /**
   * 5. Adaptive Replanning upon step failure or data starvation
   * Reroutes the DAG to the alternative path seamlessly without breaking the pipeline
   */
  static replanOnFailure(dagPlan, failedNodeId, errorReason = 'Tool returned empty data or error') {
    if (!dagPlan || !Array.isArray(dagPlan.nodes)) return dagPlan;

    const failedNode = dagPlan.nodes.find(n => n.id === failedNodeId);
    if (!failedNode || !failedNode.canFallback || !failedNode.fallbackNodeId) {
      return {
        ...dagPlan,
        status: 'FAILED',
        error: `Node ${failedNodeId} failed and has no viable contingency fallback.`
      };
    }

    const fallbackNode = dagPlan.nodes.find(n => n.id === failedNode.fallbackNodeId);
    if (!fallbackNode) return dagPlan;

    // Mark failed node as FAILED
    failedNode.status = 'FAILED';
    failedNode.errorReason = errorReason;

    // Activate fallback node
    fallbackNode.status = 'IN_PROGRESS';

    // Reroute downstream nodes that depended on failedNodeId
    dagPlan.nodes.forEach(n => {
      if (Array.isArray(n.dependsOn)) {
        const depIdx = n.dependsOn.indexOf(failedNodeId);
        if (depIdx !== -1) {
          n.dependsOn[depIdx] = fallbackNode.id;
        }
      }
    });

    dagPlan.isHealed = true;
    dagPlan.status = 'HEALED_AND_REROUTED';
    dagPlan.executionHistory.push({
      timestamp: new Date().toISOString(),
      event: 'ADAPTIVE_REPLAN',
      failedNodeId,
      repairedWithNodeId: fallbackNode.id,
      reason: errorReason
    });

    return dagPlan;
  }

  /**
   * 6. G10 Real Autonomous Multi-Step Agent:
   * - Dynamically decomposes goal into executable capability steps (LLM + smart fallback)
   * - Executes real DB/KG/Council/Quotation tools sequentially with fallback error recovery
   * - Pauses at REQUEST_HUMAN_APPROVAL (Tier-2 gate) until operator approves & resumes
   * - Persists full plan & execution log in g10_agent_plans
   */
  static async planAndExecuteGoal({
    goal = '',
    conversationId = null,
    orgId = 'org_default',
    requireHumanApproval = true,
    useLlm = true,
    actor = 'admin'
  } = {}) {
    const planId = `g10_${Date.now()}_${randomUUID().slice(0, 6)}`;
    const nowIso = new Date().toISOString();
    const cleanGoal = String(goal || '').trim();
    if (!cleanGoal) {
      return { success: false, error: 'Thiếu mục tiêu (goal) cho Tác nhân G10.' };
    }

    const allowedTools = [
      'SEARCH_CATALOG',
      'QUERY_KNOWLEDGE_GRAPH',
      'CONVENE_EXPERT_COUNCIL',
      'CREATE_QUOTATION_DRAFT',
      'REQUEST_HUMAN_APPROVAL',
      'SCHEDULE_FOLLOWUP',
      'COMPILE_EXECUTIVE_REPORT'
    ];

    let steps = null;
    if (useLlm && process.env.GEMINI_API_KEY && !process.env.GEMINI_API_KEY.includes('your_')) {
      try {
        const prompt = `Bạn là G10 Autonomous Agent Planner. Hãy chia mục tiêu sau thành 3 đến 6 bước thực thi tuần tự dưới dạng JSON thuần.
Mục tiêu: "${cleanGoal}"
Chỉ được dùng tool trong danh sách: ${allowedTools.join(', ')}.
${requireHumanApproval ? 'Nếu có bước gửi báo giá/chốt đơn/chăm sóc chính thức, bắt buộc thêm 1 bước tool REQUEST_HUMAN_APPROVAL ngay trước COMPILE_EXECUTIVE_REPORT.' : ''}
Trả về JSON: { "steps": [{ "id": "s1", "title": "Mô tả bước", "tool": "TEN_TOOL" }] }`;
        const raw = await callGemini(prompt, { jsonMode: true, temperature: 0.2, maxOutputTokens: 450 });
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed.steps) && parsed.steps.length >= 2) {
            steps = parsed.steps
              .filter((s) => allowedTools.includes(s.tool))
              .slice(0, 6)
              .map((s, idx) => ({
                id: s.id || `s${idx + 1}`,
                title: s.title || s.tool,
                tool: s.tool,
                status: 'PENDING',
                output: null
              }));
          }
        }
      } catch {
        steps = null;
      }
    }

    if (!steps || steps.length === 0) {
      const gLower = cleanGoal.toLowerCase();
      steps = [
        { id: 's1', title: 'Tra cứu sản phẩm thực tế từ kho SQLite', tool: 'SEARCH_CATALOG', status: 'PENDING', output: null },
        { id: 's2', title: 'Truy xuất ngữ cảnh đồ thị tri thức (Knowledge Graph)', tool: 'QUERY_KNOWLEDGE_GRAPH', status: 'PENDING', output: null },
        { id: 's3', title: 'Hội đồng chuyên gia AI thẩm định kỹ thuật & tài chính', tool: 'CONVENE_EXPERT_COUNCIL', status: 'PENDING', output: null }
      ];
      if (/báo giá|đơn hàng|triệu|mua|tư vấn|ngân hàng|chi nhánh/i.test(gLower)) {
        steps.push({ id: 's4', title: 'Lập bảng báo giá nháp có VAT 10%', tool: 'CREATE_QUOTATION_DRAFT', status: 'PENDING', output: null });
      }
      if (requireHumanApproval) {
        steps.push({ id: `s${steps.length + 1}`, title: 'Xin phê duyệt chủ nhân trước hành động chính thức (Tier 2)', tool: 'REQUEST_HUMAN_APPROVAL', status: 'PENDING', output: null });
      }
      steps.push({ id: `s${steps.length + 1}`, title: 'Tổng hợp báo cáo kết quả thực thi', tool: 'COMPILE_EXECUTIVE_REPORT', status: 'PENDING', output: null });
    }

    await db.run(
      `INSERT INTO g10_agent_plans (plan_id, org_id, conversation_id, goal_text, steps_json, execution_log_json, status, approval_action_id, progress_percent, error_message, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, 'RUNNING', NULL, 0, NULL, ?, ?)`,
      [planId, orgId, conversationId, cleanGoal, JSON.stringify(steps), '[]', nowIso, nowIso]
    ).catch(() => {});

    return await this._executeAgentSteps({ planId, goal: cleanGoal, steps, executionLog: [], conversationId, orgId, actor });
  }

  static async _executeAgentSteps({ planId, goal, steps, executionLog = [], conversationId = null, orgId = 'org_default', actor = 'admin', sharedState = {} }) {
    let approvalActionId = null;
    let finalStatus = 'COMPLETED';
    let lastError = null;
    const state = { matchedProducts: [], kgContext: '', councilResult: null, quotation: null, ...sharedState };

    // Restore state from previously completed steps if resuming
    for (const s of steps) {
      if (s.status === 'COMPLETED' && s.output) {
        if (s.tool === 'SEARCH_CATALOG' && Array.isArray(s.output.products)) state.matchedProducts = s.output.products;
        if (s.tool === 'CREATE_QUOTATION_DRAFT' && s.output.quoteCode) state.quotation = s.output;
      }
    }

    for (let i = 0; i < steps.length; i++) {
      const step = steps[i];
      if (step.status === 'COMPLETED') continue;

      step.status = 'IN_PROGRESS';
      const stepStart = Date.now();
      try {
        if (step.tool === 'SEARCH_CATALOG') {
          const tokens = goal.toLowerCase().split(/\s+/).filter((w) => w.length >= 3);
          const allProds = await db.all('SELECT id, name, field, price, description FROM products WHERE is_active = 1 LIMIT 80');
          let matched = (allProds || []).filter((p) => {
            const hay = `${p.name || ''} ${p.field || ''}`.toLowerCase();
            return tokens.some((t) => hay.includes(t));
          });
          let usedFallback = false;
          if (matched.length === 0 && allProds.length > 0) {
            matched = allProds.slice(0, 3);
            usedFallback = true;
          }
          state.matchedProducts = matched.slice(0, 5);
          step.output = { count: state.matchedProducts.length, usedFallback, products: state.matchedProducts.map((p) => ({ id: p.id, name: p.name, price: p.price })) };
        } else if (step.tool === 'QUERY_KNOWLEDGE_GRAPH') {
          const kg = await KnowledgeGraphEngine.getAugmentedContext(goal, orgId).catch(() => '');
          state.kgContext = kg || '';
          step.output = { hasContext: Boolean(kg), length: String(kg || '').length, preview: String(kg || '').slice(0, 180) };
        } else if (step.tool === 'CONVENE_EXPERT_COUNCIL') {
          const council = await ExpertCouncilManager.conductVerifiedCouncilDeliberation({
            topic: `G10 Agent Review: ${goal.slice(0, 80)}`,
            query: goal,
            matchedProducts: state.matchedProducts,
            conversationId,
            orgId,
            useLlmSynthesis: false
          });
          state.councilResult = council;
          step.output = { councilId: council.councilId, qaVerified: council.qaVerified, specialists: council.activeSpecialistsCount };
        } else if (step.tool === 'CREATE_QUOTATION_DRAFT') {
          const top = state.matchedProducts[0] || (await db.get('SELECT id, name, price FROM products WHERE is_active = 1 LIMIT 1'));
          if (top) {
            const q = await QuotationService.createQuotation({
              customerName: 'Khách hàng G10 Agent',
              conversationId: conversationId || planId,
              items: [{ productId: top.id, productName: top.name, quantity: 1, unit: 'cái', unitPrice: top.price || 0, priceType: 'REFERENCE_ONLY' }],
              vatPercent: 10
            });
            state.quotation = { quoteCode: q.quoteCode, productName: top.name, finalAmount: q.finalAmount };
            step.output = state.quotation;
          } else {
            step.output = { skipped: true, reason: 'Không có sản phẩm trong catalog' };
          }
        } else if (step.tool === 'SCHEDULE_FOLLOWUP') {
          const remId = `rem_g10_${randomUUID().slice(0, 6)}`;
          await db.run(
            `INSERT OR IGNORE INTO personal_reminders (id, title, due_at, status, priority, created_at) VALUES (?, ?, ?, 'PENDING', 'HIGH', ?)`,
            [remId, `Follow-up kế hoạch ${planId}: ${goal.slice(0, 80)}`, new Date(Date.now() + 3600_000).toISOString(), new Date().toISOString()]
          ).catch(() => {});
          step.output = { reminderId: remId };
        } else if (step.tool === 'REQUEST_HUMAN_APPROVAL') {
          const act = AutonomyApprovalEngine.registerPendingAction(conversationId || planId, {
            orgId,
            actionType: state.quotation ? 'SEND_FORMAL_QUOTATION' : 'SCHEDULE_REMINDER',
            tier: 2,
            description: `G10 Agent xin duyệt thực thi kế hoạch "${goal.slice(0, 80)}"`,
            payload: state.quotation || { planId, goal, title: `G10 Follow-up: ${goal.slice(0, 60)}` }
          });
          approvalActionId = act.actionId;
          step.status = 'AWAITING_APPROVAL';
          step.output = { approvalActionId, tier: act.tier };
          finalStatus = 'AWAITING_APPROVAL';
          executionLog.push({ stepId: step.id, tool: step.tool, status: 'AWAITING_APPROVAL', approvalActionId, durationMs: Date.now() - stepStart, at: new Date().toISOString() });
          break;
        } else if (step.tool === 'COMPILE_EXECUTIVE_REPORT') {
          step.output = {
            goal,
            matchedCount: state.matchedProducts.length,
            councilId: state.councilResult?.councilId || null,
            quoteCode: state.quotation?.quoteCode || null,
            completedAt: new Date().toISOString()
          };
        }

        step.status = 'COMPLETED';
        executionLog.push({ stepId: step.id, tool: step.tool, status: 'COMPLETED', durationMs: Date.now() - stepStart, output: step.output, at: new Date().toISOString() });
      } catch (err) {
        step.status = 'FAILED';
        step.output = { error: err.message };
        lastError = err.message;
        executionLog.push({ stepId: step.id, tool: step.tool, status: 'FAILED', error: err.message, durationMs: Date.now() - stepStart, at: new Date().toISOString() });
        finalStatus = 'FAILED';
        break;
      }
    }

    const completedCount = steps.filter((s) => s.status === 'COMPLETED').length;
    const progressPercent = Math.round((completedCount / Math.max(steps.length, 1)) * 100);
    const nowIso = new Date().toISOString();

    await db.run(
      `UPDATE g10_agent_plans SET steps_json = ?, execution_log_json = ?, status = ?, approval_action_id = ?, progress_percent = ?, error_message = ?, updated_at = ? WHERE plan_id = ?`,
      [JSON.stringify(steps), JSON.stringify(executionLog), finalStatus, approvalActionId, progressPercent, lastError, nowIso, planId]
    ).catch(() => {});

    return {
      success: finalStatus !== 'FAILED',
      planId,
      goal,
      status: finalStatus,
      approvalActionId,
      progressPercent,
      steps,
      executionLog
    };
  }

  static async resumeApprovedPlan(planId, actor = 'admin') {
    const row = await db.get('SELECT * FROM g10_agent_plans WHERE plan_id = ?', [planId]);
    if (!row) return { success: false, error: 'Không tìm thấy kế hoạch G10.' };

    const steps = JSON.parse(row.steps_json || '[]');
    const executionLog = JSON.parse(row.execution_log_json || '[]');

    if (row.approval_action_id) {
      const execRes = await AutonomyApprovalEngine.executeApprovedAction(row.approval_action_id, actor);
      if (!execRes.success) {
        return { success: false, error: execRes.error || 'Không thể thực thi hành động phê duyệt.' };
      }
    }

    const awaitingStep = steps.find((s) => s.status === 'AWAITING_APPROVAL');
    if (awaitingStep) {
      awaitingStep.status = 'COMPLETED';
      awaitingStep.output = { ...(awaitingStep.output || {}), approvedBy: actor, approvedAt: new Date().toISOString() };
      executionLog.push({ stepId: awaitingStep.id, tool: awaitingStep.tool, status: 'APPROVED_AND_EXECUTED', approvedBy: actor, at: new Date().toISOString() });
    }

    return await this._executeAgentSteps({
      planId,
      goal: row.goal_text,
      steps,
      executionLog,
      conversationId: row.conversation_id,
      orgId: row.org_id,
      actor
    });
  }

  static async listAgentPlans(orgId = 'org_default', limit = 20) {
    try {
      const rows = await db.all('SELECT * FROM g10_agent_plans WHERE org_id = ? ORDER BY created_at DESC LIMIT ?', [orgId, limit]);
      return (rows || []).map((r) => ({
        planId: r.plan_id,
        goal: r.goal_text,
        status: r.status,
        approvalActionId: r.approval_action_id,
        progressPercent: r.progress_percent,
        steps: JSON.parse(r.steps_json || '[]'),
        executionLog: JSON.parse(r.execution_log_json || '[]'),
        createdAt: r.created_at,
        updatedAt: r.updated_at
      }));
    } catch {
      return [];
    }
  }
}

export default PlanningEngine;
