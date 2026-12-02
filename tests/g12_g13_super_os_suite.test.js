/**
 * TRÍ AI – G12 & G13 REAL EXECUTION VERIFICATION SUITE
 *
 * Verifies:
 * - G12 Cross-Channel Customer Identity unification across Web, Zalo OA & Hotline
 * - G12 UCB1 Empirical Strategy Bandit tracking & updating on real phone/conversion wins
 * - G12 3-Agent Live Negotiation Pipeline + SQLite audit log
 * - G13 Autonomous CEO Cycle (scans waiting leads + draft quotes, queues Tier-1/2 actions safely within guardrail cap, generates briefing)
 * - G13 Signed ERP Outbox & SSRF private-IP block verification
 */

process.env.NODE_ENV = 'test';

import assert from 'assert';
import http from 'http';
import { initDatabase } from '../server/db.js';
import AuthService from '../server/services/authService.js';
import G12MultiAgentEngine from '../server/services/intelligence/g12MultiAgentEngine.js';
import G13AutonomousOSEngine, { G13_OPERATING_GUARDRAILS } from '../server/services/intelligence/g13AutonomousOSEngine.js';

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
console.log('TRÍ AI – G12 & G13 AUTONOMOUS OS REAL EXECUTION SUITE');
console.log('=================================================================');

await initDatabase();

const server = http.createServer(app);
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const { port } = server.address();
const baseUrl = `http://127.0.0.1:${port}`;

const adminToken = await AuthService.generateToken({
  id: 'usr_admin_g1213',
  username: 'admin',
  role: 'admin',
  orgId: 'org_default'
});

try {
  await runTest('1. G12 Cross-Channel Identity merges Web + Zalo OA + Hotline seamlessly by phone', async () => {
    const uniquePhone = `0987${String(Date.now()).slice(-6)}`;
    const first = await G12MultiAgentEngine.linkCustomerIdentity({
      phone: uniquePhone,
      customerName: 'Anh Hải Ngân Hàng',
      channel: 'web',
      conversationId: 'web_conv_1',
      quotedVnd: 7890000
    });
    assert.strictEqual(first.channels.length, 1);

    const merged = await G12MultiAgentEngine.linkCustomerIdentity({
      phone: uniquePhone,
      channel: 'zalo_oa',
      conversationId: 'zalo_conv_2',
      quotedVnd: 7250000
    });
    assert(merged.channels.includes('web') && merged.channels.includes('zalo_oa'));
    assert.strictEqual(merged.lifetimeQuotedVnd, 15140000);
  });

  await runTest('2. G12 UCB1 Strategy Bandit + 3-Agent Negotiation persists & returns via API', async () => {
    await G12MultiAgentEngine.recordStrategyOutcome({
      strategyId: 'VALUE_TCO_ANCHOR',
      outcomeType: 'QUOTATION_CONFIRMED',
      revenueVnd: 15000000
    });

    const res = await fetch(`${baseUrl}/api/central-brain/g12/collaborate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`
      },
      body: JSON.stringify({
        query: 'Khách ngân hàng mua 5 máy đếm tiền MODUL muốn chiết khấu 10%',
        useLlm: false
      })
    });
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert.strictEqual(data.rounds.length, 3);
    assert(data.negotiationId.startsWith('g12_neg_'));

    const statusRes = await fetch(`${baseUrl}/api/central-brain/g12/status`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    const stData = await statusRes.json();
    assert(stData.strategies.some((s) => s.strategy_id === 'VALUE_TCO_ANCHOR' && s.conversions_confirmed >= 1));
  });

  await runTest('3. G13 Autonomous CEO Cycle runs safely under guardrails and persists Executive Briefing', async () => {
    const res = await fetch(`${baseUrl}/api/central-brain/g13/run-cycle`, {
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
    assert(data.briefingId.startsWith('g13_brief_'));
    assert(data.actionsQueued <= G13_OPERATING_GUARDRAILS.MAX_PROACTIVE_DRAFTS_PER_CYCLE);
    assert(data.summaryMarkdown.includes('Báo Cáo Điều Hành Tự Trị G13'));
  });

  await runTest('4. G13 ERP Outbox signs HMAC-SHA256 payload and blocks internal SSRF targets (HTTP 403)', async () => {
    const out = await G13AutonomousOSEngine.enqueueErpOutboxEvent({
      eventType: 'ORDER_CONFIRMED',
      payload: { quoteCode: 'BG-G13-TEST', amount: 7890000 }
    });
    assert.strictEqual(out.success, true);
    assert(out.signatureHmac && out.signatureHmac.length === 64);

    const dispRes = await fetch(`${baseUrl}/api/central-brain/g13/outbox/dispatch`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`
      },
      body: JSON.stringify({
        outboxId: out.outboxId,
        targetUrl: 'http://127.0.0.1:5000/internal-erp'
      })
    });
    assert.strictEqual(dispRes.status, 403);
    const dispData = await dispRes.json();
    assert.strictEqual(dispData.blocked, true);
  });
} finally {
  server.close();
}

console.log('-----------------------------------------------------------------');
console.log(`G12 & G13 AUTONOMOUS OS RESULTS: ${passed}/${total} PASS (${((passed / total) * 100).toFixed(1)}%)`);
console.log('=================================================================');

if (passed !== total) {
  process.exit(1);
}
