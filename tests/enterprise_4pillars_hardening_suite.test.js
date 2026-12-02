/**
 * TRÍ AI – ENTERPRISE 4-PILLAR HARDENING & VERIFICATION SUITE
 *
 * Verifies all 4 enterprise pillars end-to-end against SQLite + Express HTTP server:
 * 1. Hội đồng chuyên gia AI (Verified Multi-Specialist Deliberation + DB Audit + API)
 * 2. Tự học và tiến hóa (Real DB Telemetry Self-Assessment + Healing + G8 Evidence API)
 * 3. Bảo mật doanh nghiệp (HTTP Headers, RBAC 401/403, Rate Limit 429, Payload Guard, Zero Hardcoded Secret)
 * 4. Tự hành động (Persistent Tier 1-3 Queue, Idempotent Execute, Rollback, Tier-3 Block)
 */

process.env.NODE_ENV = 'test';

import assert from 'assert';
import http from 'http';
import fs from 'fs';
import db, { initDatabase } from '../server/db.js';
import AuthService from '../server/services/authService.js';
import ExpertCouncilManager from '../server/services/intelligence/expertCouncilManager.js';
import { SelfAssessmentEngine } from '../server/services/evolution/selfAssessmentEngine.js';
import { AutoGeneticHealingEngine } from '../server/services/intelligence/autoGeneticHealingEngine.js';
import { AutonomyApprovalEngine } from '../server/services/intelligence/autonomyApprovalEngine.js';
import { CentralBrainService } from '../server/services/centralBrainService.js';
import { createRateLimiter, resetRateLimitBuckets } from '../server/middleware/securityMiddleware.js';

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
console.log('TRÍ AI – ENTERPRISE 4-PILLAR HARDENING & VERIFICATION SUITE');
console.log('=================================================================');

await initDatabase();

const server = http.createServer(app);
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const { port } = server.address();
const baseUrl = `http://127.0.0.1:${port}`;

const adminToken = await AuthService.generateToken({
  id: 'usr_admin_test',
  username: 'admin',
  role: 'admin',
  orgId: 'org_default'
});
const staffToken = await AuthService.generateToken({
  id: 'usr_staff_test',
  username: 'staff',
  role: 'customer',
  orgId: 'org_default'
});

try {
  await runTest('1. Expert Council: Verified multi-specialist deliberation + SQLite audit + API', async () => {
    const res = await fetch(`${baseUrl}/api/central-brain/council/convene`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`
      },
      body: JSON.stringify({
        topic: 'Thẩm định gói máy đếm tiền cho hệ thống ngân hàng',
        query: 'Tư vấn máy đếm tiền kiểm giả cao cấp cho 5 chi nhánh ngân hàng có xuất VAT và bảo hành chính hãng',
        quantity: 5,
        budget: 45000000,
        useLlmSynthesis: false
      })
    });
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert.strictEqual(data.qaVerified, true);
    assert(data.activeSpecialistsCount >= 4, 'Expected technical, financial, architecture/business, legal, CS & QA specialists');

    const histRes = await fetch(`${baseUrl}/api/central-brain/council/history`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    const histData = await histRes.json();
    assert.strictEqual(histData.success, true);
    assert(histData.history.some((h) => h.councilId === data.councilId), 'Council deliberation must persist in ai_council_deliberations');
  });

  await runTest('2. CentralBrainService auto-runs Expert Council QA verification on high-stakes queries', async () => {
    const chatRes = await CentralBrainService.processChat({
      conversationId: `conv_council_live_${Date.now()}`,
      message: 'Ngân hàng chúng tôi cần tư vấn máy đếm tiền cho 5 chi nhánh doanh nghiệp, mức chiết khấu và bảo hành thế nào?',
      orgId: 'org_default'
    });
    assert.strictEqual(chatRes.success, true);
    assert(chatRes.toolsUsed.includes('expert_council_verified'), `Expected expert_council_verified in toolsUsed: ${chatRes.toolsUsed}`);
  });

  await runTest('3. Evolution & Learning Evidence: Real DB telemetry + Post-Mortem + G8 Evidence API', async () => {
    const res = await fetch(`${baseUrl}/api/g8/evidence/run`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`
      },
      body: '{}'
    });
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert(data.evidenceCycle?.evidenceId);
    assert(data.evidenceCycle?.assessment?.liveTelemetry?.councilDeliberationsCount >= 1);

    const getRes = await fetch(`${baseUrl}/api/g8/evidence`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    const evData = await getRes.json();
    assert.strictEqual(evData.success, true);
    assert(evData.totalEvidenceRecords >= 1);
    assert(evData.liveTelemetry.productsCount >= 0);

    const healing = await AutoGeneticHealingEngine.runPostMortemAnalysis({ limit: 5 });
    assert.strictEqual(healing.success, true);
  });

  await runTest('4. Enterprise Security: Headers, Zero Hardcoded Secret, Payload Guard, Rate Limiter, RBAC 401/403', async () => {
    // Verify no hardcoded fallback literal remains in authService.js
    const authSrc = fs.readFileSync('server/services/authService.js', 'utf8');
    assert(!authSrc.includes('triai_master_secure_admin_jwt_secret_quangnhuttri'), 'Hardcoded secret literal must be removed');

    // Verify HTTP security headers
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.strictEqual(healthRes.headers.get('x-content-type-options'), 'nosniff');
    assert.strictEqual(healthRes.headers.get('x-frame-options'), 'DENY');
    assert(healthRes.headers.get('content-security-policy')?.includes("frame-ancestors 'none'"));
    assert.strictEqual(healthRes.headers.get('x-powered-by'), null);

    // Verify RBAC 401 without token & 403 with non-admin token on protected routes
    for (const protectedPath of ['/api/g8/dashboard', '/api/g8/evidence', '/api/autonomy/actions', '/api/system/security-posture']) {
      const unauth = await fetch(`${baseUrl}${protectedPath}`);
      assert.strictEqual(unauth.status, 401, `${protectedPath} must return 401 without token`);
      const forbidden = await fetch(`${baseUrl}${protectedPath}`, {
        headers: { Authorization: `Bearer ${staffToken}` }
      });
      assert.strictEqual(forbidden.status, 403, `${protectedPath} must return 403 for non-admin`);
    }

    // Verify admin gets security posture
    const postureRes = await fetch(`${baseUrl}/api/system/security-posture`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    assert.strictEqual(postureRes.status, 200);
    const posture = await postureRes.json();
    assert.strictEqual(posture.posture.hardened, true);

    // Verify prototype pollution / null-byte guard
    const badRes = await fetch(`${baseUrl}/api/chat/message`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{"message":"hello","nested":{"__proto__":{"polluted":true}}}'
    });
    assert.strictEqual(badRes.status, 400);

    // Verify sliding-window rate limiter 429 behavior
    resetRateLimitBuckets();
    const limiter = createRateLimiter({ windowMs: 10000, maxRequests: 2, keyPrefix: 'test_lim' });
    let lastStatus = 200;
    const mockReq = { headers: {}, ip: '10.0.0.99' };
    const makeRes = () => ({
      headers: {},
      setHeader(k, v) { this.headers[k] = v; },
      status(code) { lastStatus = code; return { json: () => {} }; }
    });
    limiter(mockReq, makeRes(), () => { lastStatus = 200; });
    limiter(mockReq, makeRes(), () => { lastStatus = 200; });
    limiter(mockReq, makeRes(), () => { lastStatus = 200; });
    assert.strictEqual(lastStatus, 429);
  });

  await runTest('5. Persistent Autonomy Engine: Queue survives cache clear, executes, rolls back & blocks Tier 3', async () => {
    // Create a Tier-2 action
    const createRes = await fetch(`${baseUrl}/api/autonomy/actions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`
      },
      body: JSON.stringify({
        sessionId: `sess_auto_test_${Date.now()}`,
        actionType: 'SCHEDULE_REMINDER',
        tier: 2,
        description: 'Gọi lại anh Minh ngân hàng tư vấn MODUL 6688MD',
        payload: { title: 'Gọi lại anh Minh MODUL 6688MD' }
      })
    });
    assert.strictEqual(createRes.status, 200);
    const created = await createRes.json();
    const actionId = created.action.actionId;

    // Clear in-memory Map to prove SQLite persistence
    AutonomyApprovalEngine.pendingActionStore.clear();

    // Approve & execute from SQLite
    const execRes = await fetch(`${baseUrl}/api/autonomy/actions/${actionId}/approve`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    assert.strictEqual(execRes.status, 200);
    const execData = await execRes.json();
    assert.strictEqual(execData.success, true);
    assert.strictEqual(execData.action.status, 'EXECUTED');

    // Rollback executed action cleanly
    const rbRes = await fetch(`${baseUrl}/api/autonomy/actions/${actionId}/rollback`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`
      },
      body: JSON.stringify({ reason: 'Test rollback audit' })
    });
    assert.strictEqual(rbRes.status, 200);
    const rbData = await rbRes.json();
    assert.strictEqual(rbData.action.status, 'ROLLED_BACK');

    // Tier-3 financial action MUST return 403 blocked
    const tier3Res = await fetch(`${baseUrl}/api/autonomy/actions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`
      },
      body: JSON.stringify({
        actionType: 'EXECUTE_PAYMENT',
        description: 'Chuyển khoản 50 triệu tự động',
        payload: { amount: 50000000 }
      })
    });
    assert.strictEqual(tier3Res.status, 403);
    const tier3Data = await tier3Res.json();
    assert.strictEqual(tier3Data.blocked, true);
  });

  await runTest('6. Audit Patch Verification: BOLA /api/chat/conversations/:id locked (401) & /api/settings excludes secrets', async () => {
    const convUnauth = await fetch(`${baseUrl}/api/chat/conversations/hotline_0982441446`);
    assert.strictEqual(convUnauth.status, 401, 'Conversations endpoint must require Admin auth');
    const convAdmin = await fetch(`${baseUrl}/api/chat/conversations/hotline_0982441446`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    assert.strictEqual(convAdmin.status, 200);

    await db.run("INSERT OR REPLACE INTO bot_settings (key, value, updated_at) VALUES ('zalo_oa_secret_key', 'secret_leak_check', datetime('now'))");
    await db.run("INSERT OR REPLACE INTO bot_settings (key, value, updated_at) VALUES ('zalo_oa_access_token', 'token_leak_check', datetime('now'))");
    const setRes = await fetch(`${baseUrl}/api/settings`);
    const setData = await setRes.json();
    assert.strictEqual(setData.settings.zalo_oa_secret_key, undefined, 'Public /api/settings must never leak Zalo secret');
    assert.strictEqual(setData.settings.zalo_oa_access_token, undefined, 'Public /api/settings must never leak Zalo access token');
    assert.strictEqual(setData.settings.admin_username, undefined, 'Public /api/settings must never leak admin_username');
  });
} finally {
  server.close();
}

console.log('-----------------------------------------------------------------');
console.log(`ENTERPRISE 4-PILLAR HARDENING RESULTS: ${passed}/${total} PASS (${((passed / total) * 100).toFixed(1)}%)`);
console.log('=================================================================');

if (passed !== total) {
  process.exit(1);
}
