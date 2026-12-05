/**
 * TRÍ AI VOICE ASSISTANT 1.0 – ADMIN-ONLY VERIFICATION SUITE
 *
 * Verifies:
 * 1. Strict RBAC: Unauthenticated & non-admin requests to /api/voice-assistant/* are blocked (401/403).
 * 2. Authenticated Admin accesses GET /api/voice-assistant/status -> 200 OK.
 * 3. Spoken Vietnamese TTS formatter strips Markdown, links, emojis cleanly while preserving facts.
 * 4. POST /api/voice-assistant/turn bridges Admin voice input through CentralBrainService.
 */

import assert from 'assert';
import express from 'express';
import AuthService from '../server/services/authService.js';
import voiceAssistantRoutes, { formatReplyForSpeech } from '../server/routes/voiceAssistantRoutes.js';

let passed = 0;
let total = 0;

async function test(name, fn) {
  total++;
  try {
    await fn();
    console.log(`[PASS] ${total}. ${name}`);
    passed++;
  } catch (err) {
    console.error(`[FAIL] ${total}. ${name}`);
    console.error(err);
  }
}

console.log('=================================================================');
console.log('TRÍ AI VOICE ASSISTANT 1.0 – ADMIN-ONLY VERIFICATION SUITE');
console.log('=================================================================');

const app = express();
app.use(express.json());
app.use('/api/voice-assistant', voiceAssistantRoutes);

const server = app.listen(0);
await new Promise((resolve) => server.once('listening', resolve));
const { port } = server.address();
const baseUrl = `http://127.0.0.1:${port}`;

try {
  await test('1. Unauthenticated access to /api/voice-assistant/status returns 401', async () => {
    const res = await fetch(`${baseUrl}/api/voice-assistant/status`);
    assert.strictEqual(res.status, 401);
  });

  await test('2. Unauthenticated access to /api/voice-assistant/turn returns 401', async () => {
    const res = await fetch(`${baseUrl}/api/voice-assistant/turn`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ transcript: 'Xin chào' })
    });
    assert.strictEqual(res.status, 401);
  });

  await test('3. Customer (non-admin) token is forbidden (403) on /api/voice-assistant/status', async () => {
    const custToken = await AuthService.generateToken({ username: 'KhachHang', role: 'customer', orgId: 'org_default' });
    const res = await fetch(`${baseUrl}/api/voice-assistant/status`, {
      headers: { Authorization: `Bearer ${custToken}` }
    });
    assert.strictEqual(res.status, 403);
  });

  await test('4. Admin token succeeds on GET /api/voice-assistant/status', async () => {
    const adminToken = await AuthService.generateToken({ username: 'Admin', role: 'admin', orgId: 'org_default' });
    const res = await fetch(`${baseUrl}/api/voice-assistant/status`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert.strictEqual(data.version, 'Voice Assistant 1.0');
    assert.strictEqual(data.adminOnly, true);
  });

  await test('5. formatReplyForSpeech strips Markdown/URLs/emojis into clean spoken Vietnamese', () => {
    const raw = '### 🚀 **Báo giá nhanh**\n- **Máy đếm tiền X**: **7.890.000 VNĐ** (đã gồm VAT 10%)\n- Xem PDF: [Tải PDF](/api/quotations/BG-123/pdf?sig=abc)';
    const spoken = formatReplyForSpeech(raw);
    assert(!spoken.includes('**'));
    assert(!spoken.includes('###'));
    assert(!spoken.includes('/api/quotations/'));
    assert(spoken.includes('7.890.000 đồng'));
    assert(spoken.includes('10 phần trăm'));
  });

  await test('6. Admin token executes live turn on POST /api/voice-assistant/turn', async () => {
    const adminToken = await AuthService.generateToken({ username: 'Admin', role: 'admin', orgId: 'org_default' });
    const res = await fetch(`${baseUrl}/api/voice-assistant/turn`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`
      },
      body: JSON.stringify({
        conversationId: `conv_va_test_${Date.now()}`,
        transcript: 'Chào em, anh Trí đây'
      })
    });
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert.strictEqual(data.version, 'Voice Assistant 1.0');
    assert(data.reply && data.reply.length > 10);
    assert(data.spokenReply && data.spokenReply.length > 10);
    assert(!data.spokenReply.includes('**'));
  });
} finally {
  server.close();
}

console.log('-----------------------------------------------------------------');
console.log(`VOICE ASSISTANT 1.0 SUITE: ${passed}/${total} PASS (${((passed / total) * 100).toFixed(1)}%)`);
console.log('=================================================================');

process.exit(passed === total ? 0 : 1);
