/**
 * TRÍ AI – G14 & G15 BIO-COGNITIVE & MULTIMODAL SENSORY SUITE
 */

process.env.NODE_ENV = 'test';

import assert from 'assert';
import fs from 'fs';
import path from 'path';
import http from 'http';
import db, { initDatabase } from '../server/db.js';
import AuthService from '../server/services/authService.js';
import { InternalMonologueEngine } from '../server/services/intelligence/internalMonologueEngine.js';
import { SelfVerificationQualityGate } from '../server/services/intelligence/selfVerificationQualityGate.js';
import G14BioCognitiveEngine from '../server/services/intelligence/g14BioCognitiveEngine.js';
import G15SensoryEngine from '../server/services/multimodal/g15SensoryEngine.js';
import CentralBrainService from '../server/services/centralBrainService.js';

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

await initDatabase();

// Tiny valid 1x1 PNG base64
const TINY_PNG_DATA_URL = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

// 1. G14 Multi-Branch System 2 Deliberation + Prefrontal Brake
await runTest('G14 Multi-Branch System 2 Deliberation & Prefrontal Brake', async () => {
  const sys2 = await InternalMonologueEngine.deliberateAsync(
    'Máy đếm tiền Xinda sao giá cao hơn chỗ khác vậy em?',
    { forceSystem2: true, customerProfile: { style_preference: 'DIRECT_NET' } },
    { useLlm: false }
  );
  assert.strictEqual(sys2.activeSystem2, true);
  assert.ok(Array.isArray(sys2.branches) && sys2.branches.length === 3, 'Must evaluate 3 candidate branches');
  assert.ok(sys2.selectedBranch?.id, 'Must pick optimal winning branch');

  const brakeCheck = await SelfVerificationQualityGate.verifyResponse({
    draftReply: 'Dạ hiện tại sản phẩm hang chưa tìm thấy trong dữ liệu của shop ạ.',
    context: { message: 'hôm nay nhiều người hỏi mua hàng không em' }
  });
  assert.ok(brakeCheck.issues.some((i) => i.includes('Prefrontal brake')), 'Prefrontal brake must catch false missing SKU');
});

// 2. G14 Bio Feedback Loop + Customer Style Profile + Nightly Sleep Cycle
await runTest('G14 Dopamine/Pain Loop, Customer Profiling & Nightly Sleep Consolidation', async () => {
  const custKey = `0988777${Date.now().toString().slice(-3)}`;
  const prof = await G14BioCognitiveEngine.inferAndUpdateCustomerProfile({
    orgId: 'org_default',
    customerKey: custKey,
    message: 'Cho anh thông số cảm biến UV IR MG của máy đếm tiền Xinda'
  });
  assert.strictEqual(prof.style_preference, 'TECHNICAL_DEEP');

  const reward = await G14BioCognitiveEngine.recordBioFeedback({
    orgId: 'org_default',
    customerKey: custKey,
    signalType: 'DOPAMINE_REWARD',
    weight: 2.5,
    targetProcedure: 'TEST_G14_PROC',
    contextSummary: 'Khách ngân hàng đồng ý hẹn xem máy'
  });
  assert.strictEqual(reward.signalType, 'DOPAMINE_REWARD');

  const pain = await G14BioCognitiveEngine.recordBioFeedback({
    orgId: 'org_default',
    customerKey: custKey,
    signalType: 'PAIN_CORRECTION',
    weight: 1.5,
    contextSummary: 'Trả lời sai ý định khách'
  });
  assert.strictEqual(pain.signalType, 'PAIN_CORRECTION');

  const sleep = await G14BioCognitiveEngine.runSleepCycle({ orgId: 'org_default', actor: 'TEST_SUITE' });
  assert.strictEqual(sleep.success, true);
  assert.ok(sleep.briefingMarkdown.includes('Chu Kỳ Ngủ & Tái Tạo Synap G14'));

  const status = await G14BioCognitiveEngine.getBioStatus({ orgId: 'org_default', limit: 10 });
  assert.ok(status.summary.dopamineTotal >= 2.5);
  assert.ok(status.summary.sleepCyclesCount >= 1);
});

// 3. G15 Multimodal Vision Inspection, Saved Media Path & SSRF Guard
await runTest('G15 Multimodal Vision Inspection, Catalog Matching & SSRF Block', async () => {
  const ssrfBlocked = await G15SensoryEngine.inspectImageWithGemini({
    imageUrl: 'http://127.0.0.1:8080/internal-secret.png',
    userPrompt: 'test'
  });
  assert.strictEqual(ssrfBlocked.blocked, true, 'Private IP imageUrl must be blocked by SSRF Guard');

  const vis = await G15SensoryEngine.inspectImageWithGemini({
    orgId: 'org_default',
    conversationId: 'conv_g15_test',
    dataUrl: TINY_PNG_DATA_URL,
    fileName: 'may_dem_tien_xinda.png',
    userPrompt: 'Kiểm tra giúp máy đếm tiền Xinda bị lỗi E-02'
  });
  assert.strictEqual(vis.success, true);
  assert.ok(vis.mediaUrl && vis.mediaUrl.startsWith('/uploads/sensory/'), 'Media must be saved under /uploads/sensory/');
  const diskFile = path.resolve(process.cwd(), 'public', vis.mediaUrl.replace(/^\//, ''));
  assert.ok(fs.existsSync(diskFile), 'Saved sensory media file must exist on disk');

  const aud = await G15SensoryEngine.inspectAudioWithGemini({
    orgId: 'org_default',
    conversationId: 'conv_g15_test',
    transcript: 'Em ơi máy đang kẹt tiền gấp lắm hỗ trợ anh ngay'
  });
  assert.strictEqual(aud.success, true);
  assert.strictEqual(aud.emotionTone, 'URGENT');

  // Cleanup test media file
  try { fs.unlinkSync(diskFile); } catch {}
});

// 4. End-to-end CentralBrainService Image Chat & HTTP G14/G15 Admin APIs
await runTest('End-to-End Image Chat + Protected G14/G15 Admin Endpoints', async () => {
  const chatRes = await CentralBrainService.processChat({
    conversationId: 'conv_g15_e2e',
    message: 'Xem giúp máy Xinda này',
    attachment: { type: 'image', dataUrl: TINY_PNG_DATA_URL, fileName: 'xinda_check.png' }
  });
  assert.strictEqual(chatRes.success, true);
  assert.strictEqual(chatRes.stage, 'G15_VISION_INSPECTED');
  assert.ok(chatRes.sensoryEvent?.mediaUrl);
  try {
    const diskFile = path.resolve(process.cwd(), 'public', chatRes.sensoryEvent.mediaUrl.replace(/^\//, ''));
    if (fs.existsSync(diskFile)) fs.unlinkSync(diskFile);
  } catch {}

  const server = app.listen(0);
  const port = server.address().port;
  const adminToken = await AuthService.generateToken({ id: 'usr_admin', username: 'admin', role: 'owner', orgId: 'org_default' });

  const reqJson = (method, urlPath, bodyObj = null, token = null) =>
    new Promise((resolve, reject) => {
      const payload = bodyObj ? JSON.stringify(bodyObj) : null;
      const req = http.request({
        hostname: '127.0.0.1',
        port,
        path: urlPath,
        method,
        headers: {
          ...(payload ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload) } : {}),
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        }
      }, (res) => {
        let data = '';
        res.on('data', (c) => { data += c; });
        res.on('end', () => {
          try { resolve({ status: res.statusCode, body: JSON.parse(data || '{}') }); }
          catch { resolve({ status: res.statusCode, body: data }); }
        });
      });
      req.on('error', reject);
      if (payload) req.write(payload);
      req.end();
    });

  try {
    const unauth = await reqJson('GET', '/api/central-brain/g14/status');
    assert.strictEqual(unauth.status, 401);

    const g14Delib = await reqJson('POST', '/api/central-brain/g14/deliberate', {
      message: 'Khách ngân hàng hỏi mua 5 máy đếm tiền chê đắt quá',
      useLlm: false
    }, adminToken);
    assert.strictEqual(g14Delib.status, 200);
    assert.strictEqual(g14Delib.body.activeSystem2, true);
    assert.ok(g14Delib.body.branches?.length === 3);

    const g15Status = await reqJson('GET', '/api/central-brain/g15/status', null, adminToken);
    assert.strictEqual(g15Status.status, 200);
    assert.ok(g15Status.body.visionCount >= 1);
  } finally {
    server.close();
  }
});

console.log(`\nG14 & G15 Bio-Sensory Suite Result: ${passed}/${total} PASS`);
process.exit(passed === total ? 0 : 1);
