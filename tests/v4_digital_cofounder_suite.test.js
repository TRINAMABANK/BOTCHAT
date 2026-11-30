/**
 * TRÍ AI V4.0 – DIGITAL CO-FOUNDER SUPER-INTELLIGENCE AUTOMATED TEST SUITE
 * 
 * Verifies all 4 Pillars of V4.0 Autonomous Digital Co-Founder:
 * 1. Digital Co-Founder Council (5-Agent Swarm: CFO, CLO, CTO, CMO, Co-Founder Chair)
 * 2. 24/7 Market Radar & Competitor Intelligence (Xiudun, Modul, State Bank Alerts)
 * 3. Hardware Vision Intuition (Multi-modal mechanical, sensor, circuit, print quality diagnostic)
 * 4. Auto-Genetic Healing Engine (Post-mortem lost lead recovery & G8 registration)
 * 5. Full Central Brain Orchestration & Integration
 */

import assert from 'assert';
import { DigitalCoFounderCouncil } from '../server/services/intelligence/digitalCoFounderCouncil.js';
import { MarketRadarEngine } from '../server/services/intelligence/marketRadarEngine.js';
import { HardwareVisionIntuition } from '../server/services/intelligence/hardwareVisionIntuition.js';
import { AutoGeneticHealingEngine } from '../server/services/intelligence/autoGeneticHealingEngine.js';
import { CentralBrainService } from '../server/services/centralBrainService.js';

let passed = 0;
let total = 0;

function runTest(name, fn) {
  total++;
  try {
    fn();
    console.log(`[PASS] Test ${total}: ${name}`);
    passed++;
  } catch (err) {
    console.error(`[FAIL] Test ${total}: ${name}`);
    console.error(err);
  }
}

async function runAsyncTest(name, fn) {
  total++;
  try {
    await fn();
    console.log(`[PASS] Test ${total}: ${name}`);
    passed++;
  } catch (err) {
    console.error(`[FAIL] Test ${total}: ${name}`);
    console.error(err);
  }
}

console.log('=================================================================');
console.log('TRÍ AI V4.0 – DIGITAL CO-FOUNDER SUPER-INTELLIGENCE TEST SUITE');
console.log('=================================================================');

// -----------------------------------------------------------------------------
// PILLAR 1: DIGITAL CO-FOUNDER COUNCIL
// -----------------------------------------------------------------------------
runTest('Pillar 1.1: Convenes 5-Agent Council for Enterprise Deal', () => {
  const council = DigitalCoFounderCouncil.conveneCouncil({
    topic: 'Đấu thầu hợp đồng máy đếm tiền cho chi nhánh ngân hàng',
    message: 'Tôi là đại diện ngân hàng cần trang bị 10 máy đếm tiền phát hiện siêu giả, xin báo giá và chiết khấu',
    quantity: 10,
    activeProduct: { name: 'XINDA Super BC-35', price: 8500000 }
  });

  assert.strictEqual(council.success, true);
  assert.strictEqual(council.councilMembers.length, 4); // CFO, CLO, CTO, CMO
  assert(council.consensusDecree);
  assert(council.consensusDecree.verdict.includes('TRÍ AI'));
  
  const cfo = council.councilMembers.find(m => m.role.includes('CFO'));
  assert(cfo);
  assert(cfo.maxDiscountPercent > 0);
  assert(cfo.assessment.includes('Đơn hàng quy mô lớn'));

  const clo = council.councilMembers.find(m => m.role.includes('CLO'));
  assert(clo);
  assert(clo.assessment.includes('Hợp đồng kinh tế'));

  const cto = council.councilMembers.find(m => m.role.includes('CTO'));
  assert(cto);
  assert(cto.assessment.includes('vận hành công nghiệp'));

  const cmo = council.councilMembers.find(m => m.role.includes('CMO'));
  assert(cmo);
  assert(cmo.conversionTactic.includes('Anh Quang Nhựt Trí'));
});

runTest('Pillar 1.2: Convenes Council with Retail Price Objection & Margin Defense', () => {
  const council = DigitalCoFounderCouncil.conveneCouncil({
    topic: 'Khách hàng chê giá cao ở đơn hàng bán lẻ',
    message: 'Bên kia bán rẻ hơn nhiều, sao giá của bên bạn đắt thế',
    quantity: 1,
    activeProduct: { name: 'Xiudun 5118', price: 4200000 }
  });

  assert.strictEqual(council.success, true);
  const cfo = council.councilMembers.find(m => m.role.includes('CFO'));
  assert(cfo.assessment.includes('Đơn hàng bán lẻ tiêu chuẩn'));
  assert(cfo.maxDiscountPercent <= 5);

  const cmo = council.councilMembers.find(m => m.role.includes('CMO'));
  assert(cmo.assessment.includes('so sánh giá'));
});

// -----------------------------------------------------------------------------
// PILLAR 2: 24/7 MARKET RADAR & COMPETITOR INTELLIGENCE
// -----------------------------------------------------------------------------
runTest('Pillar 2.1: Scans Cash Counter Competitors (Xiudun, Modul, Jingrui, Oudis)', () => {
  const radar = MarketRadarEngine.scanMarket({ category: 'cash_counters' });
  assert.strictEqual(radar.success, true);
  assert(radar.competitorsScannedCount >= 4);

  const brands = radar.competitors.map(c => c.brand);
  assert(brands.includes('Xiudun'));
  assert(brands.includes('Modul'));
  assert(brands.includes('Jingrui'));
  assert(brands.includes('Oudis'));

  const xiudun = radar.competitors.find(c => c.brand === 'Xiudun');
  assert(xiudun.weaknesses.includes('tiền cũ'));
  assert(xiudun.recommendedCounterTactic.includes('Anh Trí'));
});

runTest('Pillar 2.2: Scans Printer Competitors (Canon, Epson)', () => {
  const radar = MarketRadarEngine.scanMarket({ category: 'printers' });
  assert.strictEqual(radar.success, true);
  const brands = radar.competitors.map(c => c.brand);
  assert(brands.includes('Canon'));
  assert(brands.includes('Epson'));
});

runTest('Pillar 2.3: Validates State Bank Polymer Counterfeit Alerts', () => {
  const radar = MarketRadarEngine.scanMarket({ includeStateBankAlerts: true });
  assert(radar.stateBankCurrencyAlerts.length >= 2);
  
  const alert500k = radar.stateBankCurrencyAlerts.find(a => a.denomination.includes('500.000'));
  assert(alert500k);
  assert(alert500k.detectedCharacteristics.includes('OVI'));
  assert(alert500k.countermeasure.includes('IR'));
});

runTest('Pillar 2.4: Generates Strategic Counter-Campaign for Founder', () => {
  const radar = MarketRadarEngine.scanMarket({ category: 'cash_counters' });
  assert(radar.strategicCampaign);
  assert(radar.strategicCampaign.founderHotline.includes('0982441446'));
  assert(radar.strategicCampaign.website.includes('quangnhuttri.com'));
  assert(radar.recommendationForFounder.includes('Anh Trí'));
});

// -----------------------------------------------------------------------------
// PILLAR 3: HARDWARE VISION INTUITION
// -----------------------------------------------------------------------------
runTest('Pillar 3.1: Diagnoses Mechanical Banknote/Paper Jam', () => {
  const diag = HardwareVisionIntuition.diagnoseHardware({
    symptom: 'Máy bị kẹt tiền nhăn nhúm ở khay nạp không chạy tiếp được',
    deviceType: 'cash_counter'
  });

  assert.strictEqual(diag.success, true);
  assert.strictEqual(diag.failureCategory, 'MECHANICAL_JAM');
  assert(diag.rootCause.includes('Bánh xe cao su'));
  assert(diag.technicalSolution.some(s => s.includes('Rút phích cắm điện 220V')));
  assert(diag.consultantHotline.includes('0982441446'));
});

runTest('Pillar 3.2: Diagnoses Optical Sensor Contamination', () => {
  const diag = HardwareVisionIntuition.diagnoseHardware({
    symptom: 'Mắt đọc tia UV bị dơ, máy liên tục báo giả nhầm tiền polymer thật',
    deviceType: 'cash_counter'
  });

  assert.strictEqual(diag.success, true);
  assert.strictEqual(diag.failureCategory, 'SENSOR_CONTAMINATION');
  assert(diag.technicalSolution.some(s => s.includes('cồn Isopropyl')));
});

runTest('Pillar 3.3: Diagnoses Print Quality Defect (Drum Scratch vs Roller)', () => {
  const diag = HardwareVisionIntuition.diagnoseHardware({
    symptom: 'Bản in bị sọc đen chạy dọc và chấm đen lặp lại đều nhau',
    deviceType: 'printer'
  });

  assert.strictEqual(diag.success, true);
  assert.strictEqual(diag.failureCategory, 'PRINT_QUALITY_DEFECT');
  assert(diag.rootCause.includes('Trống từ') || diag.rootCause.includes('Drum'));
  assert(diag.visualFindings.some(f => f.includes('7.5 cm')));
});

runTest('Pillar 3.4: Decodes Hardware System Error Code E-01', () => {
  const diag = HardwareVisionIntuition.diagnoseHardware({
    errorCode: 'E-01',
    symptom: 'Máy báo lỗi E-01 và nhấp nháy đèn đỏ',
    deviceType: 'cash_counter'
  });

  assert.strictEqual(diag.success, true);
  assert.strictEqual(diag.failureCategory, 'ERROR_CODE_ALERT');
  assert(diag.rootCause.includes('khay nạp') || diag.rootCause.includes('Sensor Hopper'));
});

runTest('Pillar 3.5: Diagnoses Electrical Circuit / MCU Burn Fault with Safety Isolation', () => {
  const diag = HardwareVisionIntuition.diagnoseHardware({
    symptom: 'Bo mạch nguồn có mùi khét, không lên điện nguồn 220v',
    deviceType: 'cash_counter'
  });

  assert.strictEqual(diag.success, true);
  assert.strictEqual(diag.failureCategory, 'ELECTRICAL_CIRCUIT_FAULT');
  assert(diag.safetyNotice.includes('NGUY HIỂM'));
  assert(diag.technicalSolution.some(s => s.includes('Hotline Kỹ thuật Anh Trí 0982441446')));
});

// -----------------------------------------------------------------------------
// PILLAR 4: AUTO-GENETIC HEALING ENGINE
// -----------------------------------------------------------------------------
await runAsyncTest('Pillar 4.1: Executes Post-Mortem Analysis on Stalled/Lost Leads', async () => {
  const healing = await AutoGeneticHealingEngine.runPostMortemAnalysis({ limit: 10 });

  assert.strictEqual(healing.success, true);
  assert(healing.totalLeadsAnalyzed >= 1);
  assert(healing.frictionSummary);
  assert(healing.evolutionProposal);
  assert.strictEqual(healing.evolutionProposal.registeredWithG8, true);
  assert.strictEqual(healing.evolutionProposal.founderApprovalRequired, true);

  const sampleCase = healing.postMortemCases[0];
  assert(sampleCase.reEngagementPlaybook);
  assert(sampleCase.reEngagementPlaybook.suggestedMessage.includes('Anh Quang Nhựt Trí') || sampleCase.reEngagementPlaybook.suggestedMessage.includes('TRÍ AI'));
});

// -----------------------------------------------------------------------------
// CENTRAL BRAIN ORCHESTRATION & INTEGRATION TESTS
// -----------------------------------------------------------------------------
await runAsyncTest('Integration 5.1: CentralBrainService exposes V4.0 Co-Founder Static API', async () => {
  assert.strictEqual(typeof CentralBrainService.conveneCoFounderCouncil, 'function');
  assert.strictEqual(typeof CentralBrainService.scanMarketRadar, 'function');
  assert.strictEqual(typeof CentralBrainService.diagnoseHardwareVision, 'function');
  assert.strictEqual(typeof CentralBrainService.runAutoGeneticHealing, 'function');

  const council = CentralBrainService.conveneCoFounderCouncil();
  assert.strictEqual(council.success, true);

  const radar = CentralBrainService.scanMarketRadar();
  assert.strictEqual(radar.success, true);

  const vision = CentralBrainService.diagnoseHardwareVision({ symptom: 'kẹt tiền' });
  assert.strictEqual(vision.success, true);

  const heal = await CentralBrainService.runAutoGeneticHealing();
  assert.strictEqual(heal.success, true);
});

await runAsyncTest('Integration 5.2: Chat query triggers Digital Co-Founder Council pipeline', async () => {
  const res = await CentralBrainService.processChat({
    message: 'Xin ý kiến hội đồng chuyên gia đồng sáng lập về gói thiết bị này',
    conversationId: `conv_v4_test_${Date.now()}`
  });

  assert.strictEqual(res.success, true);
  assert(res.reply.includes('HỘI ĐỒNG ĐỒNG SÁNG LẬP') || res.reply.includes('NGHỊ QUYẾT ĐỒNG SÁNG LẬP'));
  assert(res.reply.includes('Digital CFO') || res.reply.includes('CFO'));
  assert(res.reply.includes('0982441446'));
  assert.strictEqual(res.stage, 'COFOUNDER_COUNCIL_RESOLVED');
});

await runAsyncTest('Integration 5.3: Chat query triggers Market Radar & Competitor Intelligence', async () => {
  const res = await CentralBrainService.processChat({
    message: 'Báo cáo radar thị trường và tình hình đối thủ xiudun hiện nay',
    conversationId: `conv_v4_radar_${Date.now()}`
  });

  assert.strictEqual(res.success, true);
  assert(res.reply.includes('MARKET RADAR') || res.reply.includes('TÌNH BÁO THỊ TRƯỜNG'));
  assert(res.reply.includes('Xiudun'));
  assert(res.reply.includes('0982441446'));
  assert.strictEqual(res.stage, 'MARKET_RADAR_RESOLVED');
});

await runAsyncTest('Integration 5.4: Chat query triggers Hardware Vision Diagnostic Inspection', async () => {
  const res = await CentralBrainService.processChat({
    message: 'Chẩn đoán thị giác phần cứng máy bị kẹt tiền khay nạp và báo mã lỗi E-01',
    conversationId: `conv_v4_vision_${Date.now()}`
  });

  assert.strictEqual(res.success, true);
  assert(res.reply.includes('GIÁM ĐỊNH THỊ GIÁC') || res.reply.includes('Quy trình xử lý kỹ thuật'));
  assert(res.reply.includes('0982441446'));
  assert.strictEqual(res.stage, 'HARDWARE_VISION_RESOLVED');
});

await runAsyncTest('Integration 5.5: Chat query triggers Auto-Genetic Healing Lead Analysis', async () => {
  const res = await CentralBrainService.processChat({
    message: 'Chạy hậu kiểm lost lead và tạo kịch bản tái kích hoạt khách hàng',
    conversationId: `conv_v4_healing_${Date.now()}`
  });

  assert.strictEqual(res.success, true);
  assert(res.reply.includes('AUTO-GENETIC HEALING') || res.reply.includes('Playbook'));
  assert(res.reply.includes('G8 FOUNDER CONTROL GATE'));
  assert.strictEqual(res.stage, 'AUTO_GENETIC_HEALING_RESOLVED');
});

console.log('=================================================================');
console.log(`TEST SUITE RESULTS: ${passed}/${total} PASS (${((passed / total) * 100).toFixed(1)}%)`);
console.log('=================================================================');

if (passed === total) {
  process.exit(0);
} else {
  process.exit(1);
}
