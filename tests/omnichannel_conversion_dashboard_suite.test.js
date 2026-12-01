/**
 * TRÍ AI – OMNICHANNEL (ZALO OA + HOTLINE), CONVERSION FUNNEL & COMMAND CENTER SUITE
 */

process.env.NODE_ENV = 'test';

import assert from 'assert';
import crypto from 'crypto';
import http from 'http';
import { initDatabase } from '../server/db.js';
import AuthService from '../server/services/authService.js';
import OmnichannelService from '../server/services/omnichannelService.js';
import { ContinuousOptimizer } from '../server/services/evolution/continuousOptimizer.js';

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
console.log('TRÍ AI – OMNICHANNEL, CONVERSION FUNNEL & DASHBOARD API SUITE');
console.log('=================================================================');

await initDatabase();

const server = http.createServer(app);
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const { port } = server.address();
const baseUrl = `http://127.0.0.1:${port}`;

const adminToken = await AuthService.generateToken({
  id: 'usr_admin_omni',
  username: 'admin',
  role: 'admin',
  orgId: 'org_default'
});

try {
  await runTest('1. Zalo OA Webhook verification challenge & signature enforcement', async () => {
    const chRes = await fetch(`${baseUrl}/api/omnichannel/zalo/webhook?challenge=verify_zalo_triai`);
    assert.strictEqual(chRes.status, 200);
    assert.strictEqual(await chRes.text(), 'verify_zalo_triai');

    const sigCheck = OmnichannelService.verifyZaloSignature({
      payload: { event_name: 'user_send_text', app_id: 'app123', timestamp: '1700000', message: { text: 'Hi' } },
      signatureHeader: 'wrong_sig',
      appId: 'app123',
      secretKey: 'super_secret_key_test'
    });
    assert.strictEqual(sigCheck.verified, false);

    const payload = { event_name: 'user_send_text', app_id: 'app123', timestamp: '1700000', message: { text: 'Hi' } };
    const expected = crypto.createHash('sha256').update(`app123${JSON.stringify(payload)}1700000super_secret_key_test`).digest('hex');
    const validCheck = OmnichannelService.verifyZaloSignature({
      payload,
      signatureHeader: expected,
      appId: 'app123',
      secretKey: 'super_secret_key_test'
    });
    assert.strictEqual(validCheck.verified, true);
  });

  await runTest('2. Admin Omnichannel simulate routes Zalo OA message through CentralBrainService', async () => {
    const res = await fetch(`${baseUrl}/api/omnichannel/simulate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`
      },
      body: JSON.stringify({
        channel: 'zalo_oa',
        message: 'Mình làm ở ngân hàng cần tư vấn máy đếm tiền MODUL tầm 10 triệu'
      })
    });
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert(data.conversationId.startsWith('zalo_'));
    assert(data.replyText && data.replyText.length > 20);
  });

  await runTest('3. Hotline callback captures Lead, Tier-1 Autonomy reminder & Conversion events', async () => {
    const res = await fetch(`${baseUrl}/api/omnichannel/hotline/callback-request`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        phone: '0909123456',
        name: 'Anh Minh Ngân Hàng',
        productInterest: 'Máy đếm tiền MODUL 6688MD',
        note: 'Gọi lại báo giá 3 máy'
      })
    });
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert.strictEqual(data.hotlineTarget, '0982441446');
    assert(data.aiVoiceScript && data.aiVoiceScript.length > 10);
  });

  await runTest('4. Conversion Funnel Stats & G11 ContinuousOptimizer reflect live channel events', async () => {
    const statsRes = await fetch(`${baseUrl}/api/omnichannel/conversion-stats`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    assert.strictEqual(statsRes.status, 200);
    const statsData = await statsRes.json();
    assert.strictEqual(statsData.success, true);
    assert(statsData.funnel.zaloMessages >= 1, 'Expected >=1 Zalo message event');
    assert(statsData.funnel.hotlineCallbacks >= 1, 'Expected >=1 Hotline callback event');
    assert(statsData.funnel.phonesCaptured >= 1, 'Expected >=1 Phone captured');

    const g11Tel = await ContinuousOptimizer.computeDailyTelemetry();
    assert(g11Tel.conversionFunnel && g11Tel.conversionFunnel.funnel.phonesCaptured >= 1);
  });

  await runTest('5. Admin Omnichannel config endpoint masks secrets safely', async () => {
    await OmnichannelService.saveConfig({
      zaloOaAppId: 'test_app_id',
      zaloOaSecretKey: 'very_secret_zalo_key_9999',
      hotlineNumber: '0982441446'
    });
    const cfgRes = await fetch(`${baseUrl}/api/omnichannel/config`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    const cfgData = await cfgRes.json();
    assert.strictEqual(cfgData.success, true);
    assert.strictEqual(cfgData.config.zaloSecretConfigured, true);
    assert(!cfgData.config.zaloOaSecretKeyMasked.includes('9999') || cfgData.config.zaloOaSecretKeyMasked.includes('...'));
    // Clean up test secret
    await OmnichannelService.saveConfig({ zaloOaAppId: '', zaloOaSecretKey: '' });
  });
} finally {
  server.close();
}

console.log('-----------------------------------------------------------------');
console.log(`OMNICHANNEL & CONVERSION RESULTS: ${passed}/${total} PASS (${((passed / total) * 100).toFixed(1)}%)`);
console.log('=================================================================');

if (passed !== total) {
  process.exit(1);
}
