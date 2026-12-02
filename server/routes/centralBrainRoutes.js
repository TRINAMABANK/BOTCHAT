/**
 * CENTRAL BRAIN MANAGEMENT ROUTES (TRÍ AI SMART INTELLIGENCE 2.0 - PHASE 6)
 * 
 * APIs:
 * - GET  /api/central-brain/status     - System health, intelligence level, latency & success stats
 * - GET  /api/central-brain/tools      - List registered tools & operational status
 * - POST /api/central-brain/tools/toggle - Toggle tool enablement
 * - GET  /api/central-brain/memory     - Inspect customer memories with tenant isolation
 * - DELETE /api/central-brain/memory/:id - Delete a customer memory entry
 * - GET  /api/central-brain/telemetry  - View real-time tool latency and cost telemetry
 * - POST /api/central-brain/playground - Test bench for intent, reasoning & execution breakdown
 */

import express from 'express';
import db from '../db.js';
import { IntentEngine } from '../services/intelligence/intentEngine.js';
import { ReasoningEngine } from '../services/intelligence/reasoningEngine.js';
import { CentralBrainService } from '../services/centralBrainService.js';
import { requireAdmin } from '../middleware/authMiddleware.js';
import { QuantumTelemetryService } from '../services/quantum/quantumTelemetryService.js';
import { QuantumEngineAdapter } from '../services/adapters/quantumEngineAdapter.js';
import ExpertCouncilManager from '../services/intelligence/expertCouncilManager.js';
import MetacognitionEngine from '../services/intelligence/metacognitionEngine.js';
import { PlanningEngine } from '../services/intelligence/planningEngine.js';
import G12MultiAgentEngine from '../services/intelligence/g12MultiAgentEngine.js';
import G13AutonomousOSEngine from '../services/intelligence/g13AutonomousOSEngine.js';
import G14BioCognitiveEngine from '../services/intelligence/g14BioCognitiveEngine.js';
import G15SensoryEngine from '../services/multimodal/g15SensoryEngine.js';
import { InternalMonologueEngine } from '../services/intelligence/internalMonologueEngine.js';
import SeoEngine from '../services/seoEngine.js';
import G17G29FinancialCausalEngine from '../services/intelligence/g17G29FinancialCausalEngine.js';

const router = express.Router();

// Enforce Admin Authentication on all Central Brain Management endpoints
router.use(requireAdmin);

// 1. Central Brain Status & Telemetry Summary
router.get('/status', async (req, res) => {
  try {
    const levelSetting = await db.get("SELECT value FROM bot_settings WHERE key = 'brain_intelligence_level'");
    const intelligenceLevel = levelSetting?.value || '2.0-SMART';

    const memoryCount = await db.get('SELECT COUNT(*) as total FROM ai_customer_memory');
    const telemetryStats = await db.get(`
      SELECT 
        COUNT(*) as total_calls,
        AVG(execution_time_ms) as avg_latency_ms,
        SUM(CASE WHEN status = 'SUCCESS' THEN 1 ELSE 0 END) as success_calls,
        SUM(cost_usd) as total_cost_usd
      FROM ai_tool_telemetry
    `);

    const openAiApiKey = process.env.OPENAI_API_KEY;
    const hasOpenAi = Boolean(openAiApiKey && openAiApiKey.length > 10 && !openAiApiKey.includes('your_'));
    const geminiKey = process.env.GEMINI_API_KEY;
    const hasGemini = Boolean(geminiKey && geminiKey.length > 10 && !geminiKey.includes('your_'));

    res.json({
      success: true,
      data: {
        intelligenceLevel,
        engines: {
          intentEngine: 'ACTIVE',
          reasoningEngine: 'ACTIVE',
          toolOrchestrator: 'ACTIVE',
          verificationEngine: 'ACTIVE',
          memoryEngine: 'ACTIVE',
          responseEngine: 'ACTIVE'
        },
        providers: {
          openAi: hasOpenAi ? 'CONNECTED' : 'STANDBY',
          gemini: hasGemini ? 'CONNECTED' : 'DISCONNECTED'
        },
        memory: {
          totalEntries: memoryCount?.total || 0
        },
        telemetry: {
          totalCalls: telemetryStats?.total_calls || 0,
          avgLatencyMs: Math.round(telemetryStats?.avg_latency_ms || 0),
          successRate: telemetryStats?.total_calls 
            ? Math.round((telemetryStats.success_calls / telemetryStats.total_calls) * 100) 
            : 100,
          totalCostUsd: Number(telemetryStats?.total_cost_usd || 0).toFixed(4)
        }
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 2. List Registered Tools
router.get('/tools', async (req, res) => {
  try {
    const tools = [
      {
        id: 'consult_sales_engine',
        name: 'Sales Engine Core',
        category: 'Sales',
        description: 'Tư vấn sản phẩm, tồn kho, lọc danh mục và chốt đơn mua hàng',
        enabled: true
      },
      {
        id: 'generate_formal_quotation',
        name: 'Formal Quotation Engine',
        category: 'Sales',
        description: 'Thiết lập bảng báo giá sản phẩm chính thức kèm mã báo giá và VAT 10%',
        enabled: true
      },
      {
        id: 'live_website_retrieval',
        name: 'Live Website Retrieval',
        category: 'Web',
        description: 'Truy xuất trực tiếp trang sản phẩm từ website nhà cung cấp theo thời gian thực',
        enabled: true
      },
      {
        id: 'lookup_supplier_products',
        name: 'Supplier Catalog Search',
        category: 'Catalog',
        description: 'Tra cứu thông số kỹ thuật và đơn giá từ kho sản phẩm nhà cung cấp đã duyệt',
        enabled: true
      },
      {
        id: 'search_knowledge_base',
        name: 'Internal Document RAG',
        category: 'Knowledge',
        description: 'Tra cứu kho tài liệu quy chuẩn, sổ tay quy trình và chính sách nội bộ (cô lập khỏi bán hàng)',
        enabled: true
      },
      {
        id: 'query_excel_data',
        name: 'Structured Excel Engine',
        category: 'Analytics',
        description: 'Tính toán tổng SUM, trung bình AVG và truy vấn bảng tính Excel/CSV',
        enabled: true
      },
      {
        id: 'search_web_internet',
        name: 'External Web Search',
        category: 'Internet',
        description: 'Tra cứu tin tức thời sự trên Internet (tự động loại bỏ DuckDuckGo)',
        enabled: true
      },
      {
        id: 'memory_engine',
        name: 'Customer Memory Engine',
        category: 'Memory',
        description: 'Ghi nhớ hồ sơ và sở thích khách hàng có kiểm soát, hỗ trợ quyền xóa quên',
        enabled: true
      }
    ];

    res.json({ success: true, data: tools });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 3. Customer Memory List
router.get('/memory', async (req, res) => {
  try {
    const { orgId = 'org_default', userId, limit = 50 } = req.query;
    let query = 'SELECT * FROM ai_customer_memory WHERE 1=1';
    const params = [];

    if (orgId) {
      query += ' AND org_id = ?';
      params.push(orgId);
    }
    if (userId) {
      query += ' AND user_id = ?';
      params.push(userId);
    }

    query += ' ORDER BY updated_at DESC LIMIT ?';
    params.push(parseInt(limit));

    const rows = await db.all(query, params);
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 4. Delete Customer Memory Entry
router.delete('/memory/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await db.run('DELETE FROM ai_customer_memory WHERE id = ?', [id]);
    res.json({ success: true, message: 'Deleted memory successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 5. Tool Telemetry History
router.get('/telemetry', async (req, res) => {
  try {
    const { limit = 50 } = req.query;
    const rows = await db.all(`
      SELECT * FROM ai_tool_telemetry 
      ORDER BY created_at DESC 
      LIMIT ?
    `, [parseInt(limit)]);
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 6. Central Brain Testing Playground
router.post('/playground', async (req, res) => {
  try {
    const { message = '', orgId = 'org_default', userId = 'usr_admin_test' } = req.body;
    if (!message.trim()) {
      return res.status(400).json({ success: false, error: 'Message is required' });
    }

    // Step 1: Intent Analysis
    const intentResult = IntentEngine.analyzeIntent(message, { orgId });

    // Step 2: Reasoning & Planning
    const plan = ReasoningEngine.planExecution(intentResult, { orgId });

    // Step 3: Central Brain Execution
    const executionResult = await CentralBrainService.processChat({
      message,
      orgId,
      customerInfo: { phone: userId }
    });

    res.json({
      success: true,
      data: {
        inputMessage: message,
        intentResult,
        plan: {
          complexity: plan.complexity,
          dataSufficient: plan.dataSufficient,
          clarificationQuestion: plan.clarificationQuestion,
          steps: plan.steps,
          targetSources: plan.targetSources
          // Note: internalReasoningLog can be shown in admin playground
        },
        executionResult
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 7. Quantum Engine Telemetry & Analysis History (TRÍ AI QUANTUM ENGINE V1)
router.get('/quantum/status', async (req, res) => {
  try {
    const orgId = req.orgId || req.query.orgId || 'org_default';
    const isEnabled = QuantumEngineAdapter.isEnabled();
    const telemetry = await QuantumTelemetryService.getTelemetryStats(orgId);

    res.json({
      success: true,
      data: {
        isEnabled,
        capabilities: {
          Q1: { code: 'Q1', name: 'Multi-Hypothesis Engine', status: isEnabled ? 'READY' : 'STANDBY' },
          Q2: { code: 'Q2', name: 'Deep Reasoning Engine', status: isEnabled ? 'READY' : 'STANDBY' },
          Q3: { code: 'Q3', name: 'Adversarial Review Engine', status: isEnabled ? 'READY' : 'STANDBY' },
          Q4: { code: 'Q4', name: 'Evidence Verification Engine', status: isEnabled ? 'READY' : 'STANDBY' },
          Q5: { code: 'Q5', name: 'Decision Optimization Engine', status: isEnabled ? 'READY' : 'STANDBY' }
        },
        telemetry: telemetry.summary,
        recentLogs: telemetry.recentLogs
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/quantum/toggle', async (req, res) => {
  try {
    const { enabled } = req.body;
    process.env.ENABLE_QUANTUM_ENGINE = enabled ? 'true' : 'false';
    res.json({
      success: true,
      isEnabled: QuantumEngineAdapter.isEnabled()
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 8. Verified Multi-Specialist Expert Council Endpoints
router.post('/council/convene', async (req, res) => {
  try {
    const { topic, query, conversationId, quantity, budget, useLlmSynthesis } = req.body || {};
    if (!query && !topic) {
      return res.status(400).json({ success: false, error: 'Thiếu nội dung query hoặc topic cần Hội đồng thẩm định.' });
    }
    const products = await db.all('SELECT id, name, field, price, description FROM products WHERE is_active = 1 LIMIT 20');
    const qLower = String(query || topic || '').toLowerCase();
    const matchedProducts = products.filter((p) => qLower.includes((p.name || '').toLowerCase()) || (qLower.includes('đếm tiền') && (p.name || '').toLowerCase().includes('đếm tiền')));

    const result = await ExpertCouncilManager.conductVerifiedCouncilDeliberation({
      topic: topic || 'Thẩm định Hội đồng Chuyên gia AI',
      query: query || topic,
      matchedProducts,
      conversationId: conversationId || null,
      orgId: req.orgId || 'org_default',
      quantity: quantity || 1,
      budget: budget || null,
      useLlmSynthesis: useLlmSynthesis !== false
    });
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.get('/council/history', async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit || '20', 10) || 20, 100);
    const history = await ExpertCouncilManager.getDeliberationHistory(req.orgId || 'org_default', limit);
    res.json({ success: true, total: history.length, history });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 9. G9 Real Meta-Cognition Endpoints
router.post('/g9/reflect', async (req, res) => {
  try {
    const { query, draftReply, evidenceSources, memoryFacts, toolUsed, conversationId, useLlm } = req.body || {};
    if (!query) {
      return res.status(400).json({ success: false, error: 'Thiếu query để G9 tự phản biện.' });
    }
    const trace = await MetacognitionEngine.reflectAndVerify({
      query,
      draftReply: draftReply || '',
      evidenceSources: Array.isArray(evidenceSources) ? evidenceSources : [],
      memoryFacts: Array.isArray(memoryFacts) ? memoryFacts : [],
      toolUsed: toolUsed || 'manual_reflect',
      conversationId: conversationId || null,
      orgId: req.orgId || 'org_default',
      useLlm: useLlm !== false
    });
    res.json(trace);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.get('/g9/traces', async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit || '20', 10) || 20, 100);
    const traces = await MetacognitionEngine.getRecentTraces(req.orgId || 'org_default', limit);
    res.json({ success: true, total: traces.length, traces });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 10. G10 Real Autonomous Agent Multi-Step Endpoints
router.post('/g10/agent/run', async (req, res) => {
  try {
    const { goal, conversationId, requireHumanApproval, useLlm } = req.body || {};
    if (!goal) {
      return res.status(400).json({ success: false, error: 'Thiếu goal cho G10 Autonomous Agent.' });
    }
    const result = await PlanningEngine.planAndExecuteGoal({
      goal,
      conversationId: conversationId || null,
      orgId: req.orgId || 'org_default',
      requireHumanApproval: requireHumanApproval !== false,
      useLlm: useLlm !== false,
      actor: req.user?.username || 'admin'
    });
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/g10/agent/:planId/approve-and-resume', async (req, res) => {
  try {
    const result = await PlanningEngine.resumeApprovedPlan(req.params.planId, req.user?.username || 'admin');
    if (!result.success) return res.status(404).json(result);
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.get('/g10/agent/plans', async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit || '20', 10) || 20, 100);
    const plans = await PlanningEngine.listAgentPlans(req.orgId || 'org_default', limit);
    res.json({ success: true, total: plans.length, plans });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 11. G12 Multi-Agent Collaborative Orchestration & Empirical Strategy Bandit
router.post('/g12/collaborate', async (req, res) => {
  try {
    const { query, conversationId, useLlm } = req.body || {};
    const result = await G12MultiAgentEngine.runMultiAgentCollaboration({
      query: query || 'Tư vấn gói thiết bị tối ưu biên lợi nhuận',
      conversationId: conversationId || null,
      orgId: req.orgId || 'org_default',
      useLlm: useLlm !== false
    });
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/g12/resolve-identity', async (req, res) => {
  try {
    const identity = await G12MultiAgentEngine.linkCustomerIdentity({
      orgId: req.orgId || 'org_default',
      ...(req.body || {})
    });
    if (!identity) return res.status(400).json({ success: false, error: 'Số điện thoại không hợp lệ để liên kết đa kênh.' });
    res.json({ success: true, identity });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.get('/g12/status', async (req, res) => {
  try {
    const status = await G12MultiAgentEngine.getStatus({ orgId: req.orgId || 'org_default', limit: 20 });
    res.json(status);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 12. G13 Autonomous Business Operating System & ERP Outbox
router.post('/g13/run-cycle', async (req, res) => {
  try {
    const result = await G13AutonomousOSEngine.runExecutiveCycle({
      orgId: req.orgId || 'org_default',
      actor: req.user?.username || 'admin'
    });
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.get('/g13/status', async (req, res) => {
  try {
    const data = await G13AutonomousOSEngine.getBriefingsAndOutbox({ orgId: req.orgId || 'org_default', limit: 15 });
    res.json(data);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/g13/outbox/dispatch', async (req, res) => {
  try {
    const { outboxId, targetUrl } = req.body || {};
    if (!outboxId) return res.status(400).json({ success: false, error: 'Thiếu outboxId.' });
    const result = await G13AutonomousOSEngine.dispatchOutboxEvent(outboxId, targetUrl || null);
    if (result.blocked) return res.status(403).json(result);
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 13. G14 Bio-Cognitive Living Brain (Dopamine/Pain, Sleep Cycle, Multi-Branch System 2)
router.get('/g14/status', async (req, res) => {
  try {
    const status = await G14BioCognitiveEngine.getBioStatus({ orgId: req.orgId || 'org_default', limit: 20 });
    res.json(status);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/g14/feedback', async (req, res) => {
  try {
    const result = await G14BioCognitiveEngine.recordBioFeedback({
      orgId: req.orgId || 'org_default',
      ...(req.body || {})
    });
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/g14/sleep-cycle', async (req, res) => {
  try {
    const result = await G14BioCognitiveEngine.runSleepCycle({
      orgId: req.orgId || 'org_default',
      actor: req.user?.username || 'admin'
    });
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/g14/deliberate', async (req, res) => {
  try {
    const { message, useLlm = true } = req.body || {};
    if (!message) return res.status(400).json({ success: false, error: 'Thiếu nội dung câu hỏi để suy luận System 2.' });
    const result = await InternalMonologueEngine.deliberateAsync(message, { forceSystem2: true }, { useLlm });
    res.json({ success: true, ...result });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 14. G15 Multimodal Sensory Core (Gemini Vision + Voice/Audio)
router.get('/g15/status', async (req, res) => {
  try {
    const status = await G15SensoryEngine.getSensoryStatus({ orgId: req.orgId || 'org_default', limit: 20 });
    res.json(status);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/g15/vision-inspect', async (req, res) => {
  try {
    const result = await G15SensoryEngine.inspectImageWithGemini({
      orgId: req.orgId || 'org_default',
      ...(req.body || {})
    });
    if (result.blocked) return res.status(403).json(result);
    if (!result.success) return res.status(400).json(result);
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/g15/audio-inspect', async (req, res) => {
  try {
    const result = await G15SensoryEngine.inspectAudioWithGemini({
      orgId: req.orgId || 'org_default',
      ...(req.body || {})
    });
    if (!result.success) return res.status(400).json(result);
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 15. Dynamic SEO & AI Search (GEO) Knowledge Publishing
router.get('/seo/status', async (req, res) => {
  try {
    const data = await SeoEngine.getPublicCatalogData();
    res.json({
      success: true,
      productsIndexed: data.products.length,
      categoriesCount: data.categories.length,
      articlesCount: data.articles.length,
      articles: data.articles,
      endpoints: {
        sitemap: '/sitemap.xml',
        robots: '/robots.txt',
        llms: '/llms.txt',
        llmsFull: '/llms-full.txt',
        catalog: '/san-pham',
        knowledge: '/kien-thuc'
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/seo/articles', async (req, res) => {
  try {
    const result = await SeoEngine.publishArticle(req.body || {});
    if (!result.success) return res.status(400).json(result);
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 16. G17 Causal Intelligence & G29 Financial Net-Profit (Admin Only)
router.get('/g17-g29/insights', async (req, res) => {
  try {
    const result = await G17G29FinancialCausalEngine.getExecutiveInsights({ orgId: req.orgId || 'org_default' });
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/g17-g29/simulate', async (req, res) => {
  try {
    const result = G17G29FinancialCausalEngine.simulateCounterfactual(req.body || {});
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
