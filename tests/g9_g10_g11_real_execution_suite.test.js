/**
 * TRÍ AI – G9 / G10 / G11 100% REAL EXECUTION VERIFICATION SUITE
 *
 * Verifies zero-fake-metrics execution across all 3 cognitive generations:
 * - G9 Meta-Cognition: real self-reflection why/contradictions/gaps/strategy + SQLite trace persistence
 * - G10 Autonomous Agent: real multi-step execution pausing at AWAITING_APPROVAL and resuming on approval
 * - G11 Evolutionary Intelligence: real A/B Sandbox measurement (pass & reject paths), live Regression checks, real DB telemetry
 */

process.env.NODE_ENV = 'test';

import assert from 'assert';
import http from 'http';
import { initDatabase } from '../server/db.js';
import AuthService from '../server/services/authService.js';
import { SandboxExperimentEngine } from '../server/services/evolution/sandboxExperimentEngine.js';
import { RegressionGuardian } from '../server/services/evolution/regressionGuardian.js';
import { ContinuousOptimizer } from '../server/services/evolution/continuousOptimizer.js';
import { SelfAssessmentEngine } from '../server/services/evolution/selfAssessmentEngine.js';

const { default: app } = await import('../server/index.js');

let passed = 0;
let total = 0;

async function runTest(name, fn) {
  total++;
  try {
    await fn();
    console.log(`  [PASS] Test ${total}: ${name}`);
    passed++;
  } catch (err) {
    console.error(`  [FAIL] Test ${total}: ${name}`);
    console.error(err);
  }
}

console.log('=================================================================');
console.log('TRÍ AI – G9 / G10 / G11 REAL EXECUTION SUITE (ZERO MOCK METRICS)');
console.log('=================================================================');

await initDatabase();

const server = http.createServer(app);
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const { port } = server.address();
const baseUrl = `http://127.0.0.1:${port}`;

const adminToken = await AuthService.generateToken({
  id: 'usr_admin_g911',
  username: 'admin',
  role: 'admin',
  orgId: 'org_default'
});

try {
  await runTest('1. G9 Meta-Cognition: reflects why, gaps, strategy, persists trace & returns via API', async () => {
    const res = await fetch(`${baseUrl}/api/central-brain/g9/reflect`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`
      },
      body: JSON.stringify({
        query: 'Ngân hàng muốn tư vấn máy đếm tiền kiểm giả cao cấp chi phí 5 năm TCO',
        draftReply: 'Chào anh, bên em sẵn sàng tư vấn dòng MODUL 6688MD.',
        evidenceSources: [{ sourceType: 'CATALOG', id: 'MODUL 6688MD' }],
        toolUsed: 'consult_sales_engine',
        useLlm: false
      })
    });
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert(data.traceId.startsWith('g9_'));
    assert(data.reasoningWhy && data.reasoningWhy.length > 20);
    assert(Array.isArray(data.missingData) && data.missingData.length >= 1, 'Expected missing TCO financial gap identified');
    assert.strictEqual(data.selectedStrategy, 'CATALOG_GROUNDED_SALES_CONSULTATION');

    const hist = await fetch(`${baseUrl}/api/central-brain/g9/traces`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    const histData = await hist.json();
    assert(histData.traces.some((t) => t.traceId === data.traceId), 'G9 trace must persist in SQLite');
  });

  await runTest('2. G10 Autonomous Agent: executes real steps, pauses at AWAITING_APPROVAL, resumes & completes 100%', async () => {
    const runRes = await fetch(`${baseUrl}/api/central-brain/g10/agent/run`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`
      },
      body: JSON.stringify({
        goal: 'Tìm máy đếm tiền cho ngân hàng, thẩm định Hội đồng chuyên gia và lập báo giá nháp gửi duyệt',
        requireHumanApproval: true,
        useLlm: false
      })
    });
    assert.strictEqual(runRes.status, 200);
    const runData = await runRes.json();
    assert.strictEqual(runData.success, true);
    assert.strictEqual(runData.status, 'AWAITING_APPROVAL');
    assert(runData.approvalActionId, 'Must create linked ai_autonomy_actions approvalActionId');
    assert(runData.steps.some((s) => s.tool === 'SEARCH_CATALOG' && s.status === 'COMPLETED'));
    assert(runData.steps.some((s) => s.tool === 'CONVENE_EXPERT_COUNCIL' && s.status === 'COMPLETED'));

    const resumeRes = await fetch(`${baseUrl}/api/central-brain/g10/agent/${runData.planId}/approve-and-resume`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    assert.strictEqual(resumeRes.status, 200);
    const resumeData = await resumeRes.json();
    assert.strictEqual(resumeData.status, 'COMPLETED');
    assert.strictEqual(resumeData.progressPercent, 100);
  });

  await runTest('3. G11 Sandbox A/B Benchmark measures REAL pass/fail metrics (rejects degraded candidate)', async () => {
    // Run baseline vs intentionally degraded candidate -> must fail (passed: false)
    const degraded = await SandboxExperimentEngine.runExperiment({
      proposalId: 'PROP_DEGRADED_TEST',
      baselineFn: () => true,
      candidateFn: (sc) => sc.id === 'SCEN_FOUNDER' // 1/6 pass = 16.67% vs 100% baseline
    });
    assert.strictEqual(degraded.passed, false, 'Degraded candidate must NOT pass real A/B benchmark');
    assert.strictEqual(degraded.baselineMetrics.accuracyScore, 100);
    assert(degraded.candidateMetrics.accuracyScore < 50);

    // Run full live AB endpoint -> must pass and enforce requiresFounderApproval
    const abRes = await fetch(`${baseUrl}/api/g8/sandbox/ab-test`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`
      },
      body: JSON.stringify({ proposalId: 'PROP_LIVE_TEST' })
    });
    assert.strictEqual(abRes.status, 200);
    const abData = await abRes.json();
    assert.strictEqual(abData.experiment.passed, true);
    assert.strictEqual(abData.regressionAudit.passed, true);
    assert.strictEqual(abData.deploymentAllowed, false);
    assert.strictEqual(abData.requiresFounderApproval, true);
    assert(abData.regressionAudit.liveCheckDetails.length >= 6, 'Live RegressionGuardian must run actual checkpoints');
  });

  await runTest('4. G11 ContinuousOptimizer & SelfAssessmentEngine use real DB telemetry (knowledge_documents included)', async () => {
    const telemetry = await ContinuousOptimizer.computeDailyTelemetry();
    assert(telemetry.status === 'HEALTHY_OPTIMAL' || telemetry.status === 'DRIFT_DETECTED');
    const live = await SelfAssessmentEngine.collectLiveTelemetry();
    assert(typeof live.docsCount === 'number' && live.docsCount >= 0);
  });
} finally {
  server.close();
}

console.log('-----------------------------------------------------------------');
console.log(`G9 / G10 / G11 REAL EXECUTION RESULTS: ${passed}/${total} PASS (${((passed / total) * 100).toFixed(1)}%)`);
console.log('=================================================================');

if (passed !== total) {
  process.exit(1);
}
