/**
 * TRÍ AI – G16 PRE-RESPONSE COLLECTIVE, G44 TWO-SPEED & G26 PDF/VIDEO MULTIMODAL SUITE
 */

process.env.NODE_ENV = 'test';

import assert from 'assert';
import fs from 'fs';
import path from 'path';
import { initDatabase } from '../server/db.js';
import G16CollectiveEngine from '../server/services/intelligence/g16CollectiveEngine.js';
import G15SensoryEngine from '../server/services/multimodal/g15SensoryEngine.js';
import CentralBrainService from '../server/services/centralBrainService.js';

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

// 1. G44 Two-Speed Classifier
await runTest('1. G44 Two-Speed Classifier isolates SYSTEM1_FAST from SYSTEM2_DEEP queries', async () => {
  assert.strictEqual(G16CollectiveEngine.classifyCognitiveTier('chào em', { reply: 'Dạ chào anh', stage: 'GENERAL' }), 'SYSTEM1_FAST');
  assert.strictEqual(G16CollectiveEngine.classifyCognitiveTier('lập báo giá', { reply: 'link /api/quotations/BG-1/pdf?sig=abc', stage: 'CONSULTING' }), 'SYSTEM1_FAST');
  assert.strictEqual(G16CollectiveEngine.classifyCognitiveTier('Máy đếm tiền Xinda sao giá cao hơn bên khác nhiều vậy em?', { reply: 'Giá niêm yết 8 triệu', stage: 'CONSULTING' }), 'SYSTEM2_DEEP');
});

// 2. G16 Pre-Response Collective Refiner runs BEFORE reply persistence in CentralBrainService
await runTest('2. CentralBrainService runs Pre-Response G16 Collective Refinement on high-stakes objection', async () => {
  const res = await CentralBrainService.processChat({
    conversationId: 'conv_g16_pre_response_test',
    message: 'Máy đếm tiền MODUL giá cao hơn đối thủ nhiều quá, bớt giá cho anh đi em',
    deepSystem2Llm: false
  });
  assert.strictEqual(res.success, true);
  assert.strictEqual(res.cognitiveTier, 'SYSTEM2_DEEP');
  assert.ok(res.g16Collective && res.g16Collective.perspectivesCount === 3, 'G16 must synthesize 3 expert perspectives');
  assert.strictEqual(res.g16Collective.conflictResolved, 'RESOLVED_PROTECT_MARGIN_WITH_TCO_VALUE');
  assert.ok(res.toolsUsed.includes('g16_collective_synthesis'));
});

// 3. G26 PDF Document & Video Clip Multimodal Inspection end-to-end
await runTest('3. G26 PDF Document & Short Video attachment processing via CentralBrainService', async () => {
  const minimalPdfBase64 = Buffer.from('%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF').toString('base64');
  const pdfChat = await CentralBrainService.processChat({
    conversationId: 'conv_g26_pdf_test',
    message: 'Đối chiếu giúp anh file báo giá đối thủ này',
    attachment: {
      type: 'pdf',
      fileName: 'bao_gia_doi_thu.pdf',
      dataUrl: `data:application/pdf;base64,${minimalPdfBase64}`
    }
  });
  assert.strictEqual(pdfChat.success, true);
  assert.strictEqual(pdfChat.stage, 'G15_DOCUMENT_VIDEO_INSPECTED');
  assert.strictEqual(pdfChat.sensoryEvent.modality, 'PDF_DOC');
  if (pdfChat.sensoryEvent?.mediaUrl) {
    try { fs.unlinkSync(path.resolve(process.cwd(), 'public', pdfChat.sensoryEvent.mediaUrl.replace(/^\//, ''))); } catch {}
  }

  const fakeMp4Base64 = Buffer.from('00000018667479706d703432', 'hex').toString('base64');
  const vidRes = await G15SensoryEngine.inspectDocumentOrVideoWithGemini({
    conversationId: 'conv_g26_vid_test',
    fileName: 'may_keu_lach_cach.mp4',
    dataUrl: `data:video/mp4;base64,${fakeMp4Base64}`,
    userPrompt: 'Máy kêu lạch cạch ở khay đếm'
  });
  assert.strictEqual(vidRes.success, true);
  assert.strictEqual(vidRes.modality, 'VIDEO');
  if (vidRes?.mediaUrl) {
    try { fs.unlinkSync(path.resolve(process.cwd(), 'public', vidRes.mediaUrl.replace(/^\//, ''))); } catch {}
  }
});

console.log(`\nG16/G26/G44 Peak Intelligence Suite Result: ${passed}/${total} PASS`);
process.exit(passed === total ? 0 : 1);
