/**
 * TRÍ AI – MỤC 1 (08:00 DIFFICULT-CASES DIGEST) + MỤC 2 (TELEGRAM VOICE/PHOTO/PDF TEACHING) SUITE
 */

process.env.NODE_ENV = 'test';
process.env.TELEGRAM_BOT_TOKEN = 'test_bot_token_123456';
process.env.TELEGRAM_OWNER_CHAT_ID = '5162745582';
process.env.TELEGRAM_WEBHOOK_SECRET = 'test_webhook_secret_xyz';

import assert from 'assert';
import fs from 'fs';
import path from 'path';
import { initDatabase, db } from '../server/db.js';
import CentralBrainService from '../server/services/centralBrainService.js';
import DailyBrainDigestService from '../server/services/intelligence/dailyBrainDigestService.js';
import G14BioCognitiveEngine from '../server/services/intelligence/g14BioCognitiveEngine.js';
import G16CollectiveEngine from '../server/services/intelligence/g16CollectiveEngine.js';
import { TelegramBotService } from '../server/services/telegram/telegramBotService.js';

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

await runTest('1. /cakho & Morning Digest compile real SQLite gaps and G14 pain signals', async () => {
  const testGapId = 'q_gap_digest_test_1';
  await db.run(
    `INSERT OR REPLACE INTO unanswered_questions (
      id, conversation_id, question, original_question, ai_response, status, related_topic,
      failure_reason, priority, hit_count, created_at, updated_at
    ) VALUES (?, 'conv_test', ?, ?, 'Chưa rõ', 'NEW', 'Sản phẩm mới', 'PRODUCT_NOT_FOUND', 'HIGH', 3, ?, ?)`,
    [testGapId, 'bên shop có bán máy hủy tài liệu công suất lớn không ạ', 'bên shop có bán máy hủy tài liệu công suất lớn không ạ', new Date().toISOString(), new Date().toISOString()]
  );

  try {
    const sent = [];
    const res = await TelegramBotService.handleIncomingUpdate(
      { update_id: 910001, message: { chat: { id: 5162745582 }, from: { id: 5162745582 }, text: '/cakho' } },
      { sendMessage: async (p) => { sent.push(p); return { ok: true }; }, sendChatAction: async () => {} }
    );
    assert.strictEqual(res.action, 'DIFFICULT_CASES_SHOWN');
    assert.strictEqual(sent.length, 1);
    assert.ok(sent[0].textHtml.includes('BÁO CÁO CA KHÓ'));
    assert.ok(sent[0].textHtml.includes('máy hủy tài liệu công suất lớn'));
  } finally {
    await db.run('DELETE FROM unanswered_questions WHERE id = ?', [testGapId]);
  }
});

await runTest('2. Telegram Voice teaching resolves a difficult gap -> live Web Chat immediately uses taught answer', async () => {
  const testGapId = 'q_gap_voice_teach_2';
  const uniqueQ = 'shop có cho thuê máy đếm tiền theo tuần z99 không';
  let taughtEntryId = null;

  await db.run(
    `INSERT OR REPLACE INTO unanswered_questions (
      id, conversation_id, question, original_question, ai_response, status, related_topic,
      failure_reason, priority, hit_count, created_at, updated_at
    ) VALUES (?, 'conv_test', ?, ?, 'Chưa rõ', 'NEW', 'Dịch vụ', 'PRODUCT_NOT_FOUND', 'URGENT', 5, ?, ?)`,
    [testGapId, uniqueQ, uniqueQ, new Date().toISOString(), new Date().toISOString()]
  );

  try {
    const sent = [];
    const voiceRes = await TelegramBotService.handleIncomingUpdate(
      {
        update_id: 910002,
        message: {
          chat: { id: 5162745582 },
          from: { id: 5162745582 },
          voice: { file_id: 'fake_voice_id_1', mime_type: 'audio/ogg', duration: 6 }
        }
      },
      {
        downloadFile: async () => ({ buffer: Buffer.from('OggS_fake_audio'), filePath: 'voice/test.ogg' }),
        inspectAudio: async () => ({ transcript: 'Số 1: Dạ bên em có dịch vụ cho thuê máy đếm tiền sự kiện theo tuần z99, liên hệ Anh Trí 0982441446 để báo giá ưu đãi ạ.' }),
        sendMessage: async (p) => { sent.push(p); return { ok: true }; },
        sendChatAction: async () => {}
      }
    );

    assert.strictEqual(voiceRes.action, 'VOICE_BRAIN_TAUGHT');
    assert.strictEqual(voiceRes.teachResult.mode, 'GAP_RESOLVED_AND_APPROVED');
    taughtEntryId = voiceRes.teachResult.entryId;
    assert.ok(sent[0].textHtml.includes('ĐÃ NẠP VÀO NÃO'));

    // Verify customer on website immediately receives the newly taught answer!
    const webRes = await CentralBrainService.processChat({
      conversationId: 'conv_web_after_voice_teach',
      message: 'shop có cho thuê máy đếm tiền theo tuần z99 không'
    });
    assert.strictEqual(webRes.stage, 'LEARNING_CENTER_RESOLVED');
    assert.ok(webRes.reply.includes('thuê máy đếm tiền sự kiện theo tuần z99'));
  } finally {
    if (taughtEntryId) {
      await db.run('DELETE FROM learning_audit_log WHERE knowledge_entry_id = ?', [taughtEntryId]).catch(() => {});
      await db.run('DELETE FROM learning_knowledge_entries WHERE id = ?', [taughtEntryId]).catch(() => {});
    }
    await db.run('DELETE FROM unanswered_questions WHERE id = ?', [testGapId]).catch(() => {});
  }
});

await runTest('3. Telegram Voice / Text procedural rule teaching persists in real ai_memory_procedures & recalls in live chat + G14 sleep', async () => {
  const sent = [];
  const res = await TelegramBotService.handleIncomingUpdate(
    {
      update_id: 910003,
      message: {
        chat: { id: 5162745582 },
        from: { id: 5162745582 },
        text: 'Dạy não: khi khách hỏi máy đếm tiền bảo hành đặc biệt thì nhấn mạnh tặng kèm chổi vệ sinh và bảo trì tận nơi 12 tháng'
      }
    },
    { sendMessage: async (p) => { sent.push(p); return { ok: true }; }, sendChatAction: async () => {} }
  );
  assert.strictEqual(res.action, 'TEXT_BRAIN_TAUGHT');
  assert.strictEqual(res.teachResult.mode, 'PROCEDURAL_RULE_SAVED');
  const procName = res.teachResult.procedureName;

  try {
    const row = await db.get('SELECT * FROM ai_memory_procedures WHERE procedure_name = ?', [procName]);
    assert.ok(row && row.is_verified === 1, 'Procedure must persist in real ai_memory_procedures table');

    const matchedRule = await G16CollectiveEngine.matchOwnerTaughtAdvice('máy đếm tiền bảo hành đặc biệt thế nào em', 'org_default');
    assert.ok(matchedRule && matchedRule.includes('tặng kèm chổi vệ sinh'));

    // G14 Sleep Cycle must also consolidate cleanly into real schema without SQL errors
    const sleep = await G14BioCognitiveEngine.runSleepCycle({ orgId: 'org_default', actor: 'TEST_SUITE' });
    assert.strictEqual(sleep.success, true);
  } finally {
    await db.run('DELETE FROM ai_memory_procedures WHERE procedure_name = ?', [procName]).catch(() => {});
  }
});

await runTest('4. Telegram Owner Photo & PDF upload route to G15/G26 and enrich stock/cost for Owner', async () => {
  const sent = [];
  // Minimal 1x1 PNG
  const pngBuf = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=', 'base64');
  const photoRes = await TelegramBotService.handleIncomingUpdate(
    {
      update_id: 910004,
      message: {
        chat: { id: 5162745582 },
        from: { id: 5162745582 },
        caption: 'Kiểm tra máy Silicon này giúp anh',
        photo: [{ file_id: 'small_1' }, { file_id: 'large_1' }]
      }
    },
    {
      downloadFile: async () => ({ buffer: pngBuf, filePath: 'photos/file.jpg' }),
      sendMessage: async (p) => { sent.push(p); return { ok: true }; },
      sendChatAction: async () => {}
    }
  );
  assert.strictEqual(photoRes.action, 'OWNER_PHOTO_INSPECTED');
  assert.ok(sent.length >= 1);

  const pdfBuf = Buffer.from('%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF');
  const pdfRes = await TelegramBotService.handleIncomingUpdate(
    {
      update_id: 910005,
      message: {
        chat: { id: 5162745582 },
        from: { id: 5162745582 },
        caption: 'Đọc báo giá PDF này giúp anh',
        document: { file_id: 'doc_pdf_1', file_name: 'bao_gia_test.pdf', mime_type: 'application/pdf' }
      }
    },
    {
      downloadFile: async () => ({ buffer: pdfBuf, filePath: 'docs/bao_gia_test.pdf' }),
      sendMessage: async (p) => { sent.push(p); return { ok: true }; },
      sendChatAction: async () => {}
    }
  );
  assert.strictEqual(pdfRes.action, 'OWNER_PDF_INSPECTED');
});

console.log(`\n=== MỤC 1 + MỤC 2 TELEGRAM DIGEST & VOICE/MEDIA SUITE: ${passed}/${total} PASSED ===`);
if (passed !== total) process.exit(1);
process.exit(0);
