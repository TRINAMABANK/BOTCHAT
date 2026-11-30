/**
 * TRÍ AI V5.0 & V6.0 – AUTONOMOUS ENTERPRISE & NEURAL TELEPHONY TEST SUITE
 * 
 * Verifies all 4 Pillars of V5.0 & V6.0:
 * 1. Autonomous Micro-Treasury & Invoice Engine (V5.1)
 * 2. Autonomous B2B Procurement & Inventory Replenishment (V5.2)
 * 3. Neural Voice Telephony Engine (V6.1)
 * 4. Autonomous Outbound Campaign Dispatcher (V6.2)
 * 5. Full Central Brain Orchestration & Integration
 */

import assert from 'assert';
import { AutonomousMicroTreasuryEngine } from '../server/services/intelligence/autonomousMicroTreasuryEngine.js';
import { AutonomousB2BProcurementEngine } from '../server/services/intelligence/autonomousB2BProcurementEngine.js';
import { NeuralVoiceTelephonyEngine } from '../server/services/intelligence/neuralVoiceTelephonyEngine.js';
import { AutonomousOutboundCampaignDispatcher } from '../server/services/intelligence/autonomousOutboundCampaignDispatcher.js';
import { CentralBrainService } from '../server/services/centralBrainService.js';

let passed = 0;
let total = 0;

function runTest(name, fn) {
  total++;
  try {
    fn();
    console.log(`  [PASS] Test ${total}: ${name}`);
    passed++;
  } catch (err) {
    console.error(`  [FAIL] Test ${total}: ${name}`);
    console.error(err);
  }
}

async function runAsyncTest(name, fn) {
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
console.log('TRÍ AI V5.0 & V6.0 – AUTONOMOUS ENTERPRISE & TELEPHONY TEST SUITE');
console.log('=================================================================');

// -----------------------------------------------------------------------------
// V5.0 PILLAR 5.1: AUTONOMOUS MICRO-TREASURY & INVOICE
// -----------------------------------------------------------------------------
runTest('Pillar 5.1.1: Generates Legal Electronic VAT Invoice with CQT Code & Hash', () => {
  const inv = AutonomousMicroTreasuryEngine.generateElectronicVatInvoice({
    customer: { name: 'Ngân hàng TMCP Chi nhánh Quận 1', taxCode: '0301234567' },
    items: [
      { name: 'Máy đếm tiền phát hiện siêu giả XINDA', quantity: 2, unitPrice: 8500000 }
    ],
    vatRate: 0.1
  });

  assert.strictEqual(inv.success, true);
  assert(inv.invoiceSummary.cqtAuthorityCode.startsWith('CQT-'));
  assert.strictEqual(inv.invoiceSummary.invoiceSeries, '1C26TTR');
  assert.strictEqual(inv.financials.subtotal, 17000000);
  assert.strictEqual(inv.financials.vatAmount, 1700000);
  assert.strictEqual(inv.financials.grandTotal, 18700000);
  assert(inv.cryptographicProof.digitalSignatureHash);
  assert(inv.seller.representative.includes('Anh Quang Nhựt Trí'));
});

runTest('Pillar 5.1.2: Manages Debt Aging & Early Payment Cash Discounts', () => {
  // Early window
  const early = AutonomousMicroTreasuryEngine.manageReceivablesAndAging({
    totalAmount: 50000000,
    daysElapsed: 3
  });
  assert.strictEqual(early.agingBucket, 'EARLY_DISCOUNT_WINDOW');
  assert(early.recommendedAction.includes('2%'));

  // Overdue 30+
  const overdue = AutonomousMicroTreasuryEngine.manageReceivablesAndAging({
    totalAmount: 50000000,
    daysElapsed: 35
  });
  assert.strictEqual(overdue.agingBucket, 'OVERDUE_30_PLUS');
  assert.strictEqual(overdue.riskLevel, 'HIGH');
});

runTest('Pillar 5.1.3: Allocates Cash Flow (COGS, OpEx, Tax, Founder Net Profit)', () => {
  const flow = AutonomousMicroTreasuryEngine.allocateCashFlow({
    grossRevenue: 200000000
  });

  assert.strictEqual(flow.success, true);
  assert.strictEqual(flow.breakdown.cogs.amount, 120000000); // 60%
  assert.strictEqual(flow.breakdown.opex.amount, 30000000);  // 15%
  assert.strictEqual(flow.breakdown.taxReserve.amount, 10000000); // 5%
  assert.strictEqual(flow.breakdown.netFounderProfit.amount, 40000000); // 20%
  assert(flow.breakdown.netFounderProfit.recipient.includes('Anh Quang Nhựt Trí'));
});

// -----------------------------------------------------------------------------
// V5.0 PILLAR 5.2: AUTONOMOUS B2B PROCUREMENT & REPLENISHMENT
// -----------------------------------------------------------------------------
runTest('Pillar 5.2.1: Detects Depleted Inventory below Safety Threshold', () => {
  const stock = AutonomousB2BProcurementEngine.checkStockAndReplenish();
  assert.strictEqual(stock.success, true);
  assert(stock.depletedCount > 0);
  assert.strictEqual(stock.procurementNeeded, true);

  const wheel = stock.depletedItems.find(i => i.sku.includes('RUBBER_WHEEL'));
  assert(wheel);
  assert(wheel.deficit > 0);
});

runTest('Pillar 5.2.2: Generates RFQ and Evaluates Optimal Vendor', () => {
  const rfq = AutonomousB2BProcurementEngine.generateRfqAndEvaluateSuppliers({
    itemSku: 'PART_RUBBER_WHEEL_01',
    quantity: 30
  });

  assert.strictEqual(rfq.success, true);
  assert.strictEqual(rfq.quotationsReceived.length, 3);
  assert(rfq.selectedOptimalVendor);
  assert(rfq.selectedOptimalVendor.compositeScore > 80);
});

runTest('Pillar 5.2.3: Synthesizes B2B Purchase Order (PO) bound to G8 Gate', () => {
  const po = AutonomousB2BProcurementEngine.createPurchaseOrderDraft({
    items: [{ name: 'Bánh xe cao su cuốn tiền', quantity: 20, unitPrice: 120000 }]
  });

  assert.strictEqual(po.success, true);
  assert(po.poNumber.startsWith('PO_'));
  assert.strictEqual(po.totalAmount, 2400000);
  assert.strictEqual(po.approvalStatus, 'PENDING_FOUNDER_G8_GATE');
  assert(po.approver.includes('Anh Quang Nhựt Trí'));
});

// -----------------------------------------------------------------------------
// V6.0 PILLAR 6.1: NEURAL VOICE TELEPHONY ENGINE
// -----------------------------------------------------------------------------
runTest('Pillar 6.1.1: Initiates Sub-200ms Full-Duplex Voice Session', () => {
  const session = NeuralVoiceTelephonyEngine.initiateCallSession({
    customerPhone: '0982441446',
    customerName: 'Giám đốc Chi nhánh'
  });

  assert.strictEqual(session.success, true);
  assert(session.targetLatencyMs < 200);
  assert.strictEqual(session.audioConfig.codec, 'OPUS_24KHZ');
  assert.strictEqual(session.bargeInEnabled, true);
  assert(session.voicePersona.founderHotline.includes('0982441446'));
});

runTest('Pillar 6.1.2: Handles Instant Barge-In Interruption (< 50ms)', () => {
  const frame = NeuralVoiceTelephonyEngine.processAudioStreamFrame({
    sessionId: 'call_test_1',
    textTranscript: 'Khoan đã, cho tôi hỏi về giá trước',
    isUserSpeaking: true,
    aiCurrentlySpeaking: true
  });

  assert.strictEqual(frame.bargeInTriggered, true);
  assert.strictEqual(frame.aiAction, 'IMMEDIATE_YIELD_AND_LISTEN');
  assert(frame.interruptionLatencyMs <= 50);
});

runTest('Pillar 6.1.3: Classifies Acoustic Emotion & Modulates Voice Persona', () => {
  const framePrice = NeuralVoiceTelephonyEngine.processAudioStreamFrame({
    sessionId: 'call_test_2',
    textTranscript: 'Sao giá bên anh đắt thế',
    acousticFeatures: { pitchHz: 260, volumeDb: -18, speechRateWpm: 150 },
    isUserSpeaking: false
  });

  assert.strictEqual(framePrice.detectedEmotion, 'HESITANT_PRICE_CONCERN');
  assert(framePrice.voiceModulation.speechRateModifier < 1.0); // slower
  assert(framePrice.voiceModulation.suggestedVoiceScript.includes('Anh Quang Nhựt Trí'));

  const frameBusy = NeuralVoiceTelephonyEngine.processAudioStreamFrame({
    sessionId: 'call_test_3',
    textTranscript: 'Tôi đang bận họp nhé',
    acousticFeatures: { pitchHz: 210, volumeDb: -20, speechRateWpm: 190 },
    isUserSpeaking: false
  });
  assert.strictEqual(frameBusy.detectedEmotion, 'URGENT_BUSY');
  assert(frameBusy.voiceModulation.speechRateModifier > 1.0); // faster
});

// -----------------------------------------------------------------------------
// V6.0 PILLAR 6.2: AUTONOMOUS OUTBOUND CAMPAIGN DISPATCHER
// -----------------------------------------------------------------------------
await runAsyncTest('Pillar 6.2.1: Dispatches Autonomous Outbound Call Queue', async () => {
  const camp = await AutonomousOutboundCampaignDispatcher.launchCampaign();
  assert.strictEqual(camp.success, true);
  assert(camp.totalQueuedCalls >= 1);
  assert(camp.dispatchedCalls[0].callId.startsWith('CALL_'));
  assert(camp.founderHotline.includes('0982441446'));
});

await runAsyncTest('Pillar 6.2.2: Records Call Outcome and Synchronizes CRM Lead', async () => {
  const outcome = await AutonomousOutboundCampaignDispatcher.handleCallOutcome({
    callId: 'CALL_TEST_99',
    leadId: 1,
    durationSeconds: 95,
    outcome: 'CUSTOMER_INTERESTED_AGREED_QUOTE',
    transcripts: 'Khách hàng đồng ý mua 5 máy đếm tiền phát hiện siêu giả từ Anh Trí'
  });

  assert.strictEqual(outcome.success, true);
  assert.strictEqual(outcome.nextAction, 'TRIGGER_CRM_DEAL_ESCALATION');
  assert(outcome.alertToFounder.recipient.includes('Anh Quang Nhựt Trí'));
});

// -----------------------------------------------------------------------------
// CENTRAL BRAIN ORCHESTRATION & INTEGRATION TESTS
// -----------------------------------------------------------------------------
await runAsyncTest('Integration 5.1: CentralBrainService exposes V5 & V6 APIs', async () => {
  assert.strictEqual(typeof CentralBrainService.generateVatInvoice, 'function');
  assert.strictEqual(typeof CentralBrainService.checkProcurementStock, 'function');
  assert.strictEqual(typeof CentralBrainService.initiateVoiceSession, 'function');
  assert.strictEqual(typeof CentralBrainService.launchOutboundVoiceCampaign, 'function');

  const inv = CentralBrainService.generateVatInvoice();
  assert.strictEqual(inv.success, true);

  const stock = CentralBrainService.checkProcurementStock();
  assert.strictEqual(stock.success, true);

  const voice = CentralBrainService.initiateVoiceSession();
  assert.strictEqual(voice.success, true);

  const camp = await CentralBrainService.launchOutboundVoiceCampaign();
  assert.strictEqual(camp.success, true);
});

await runAsyncTest('Integration 5.2: Chat query triggers Autonomous Micro-Treasury Invoicing', async () => {
  const res = await CentralBrainService.processChat({
    message: 'Xuất hóa đơn điện tử VAT cho gói thiết bị máy đếm tiền này',
    conversationId: `conv_v5_inv_${Date.now()}`
  });

  assert.strictEqual(res.success, true);
  assert(res.reply.includes('HÓA ĐƠN ĐIỆN TỬ VAT TỰ TRỊ') || res.reply.includes('MICRO-TREASURY'));
  assert(res.reply.includes('CQT'));
  assert(res.reply.includes('0982441446'));
  assert.strictEqual(res.stage, 'MICRO_TREASURY_RESOLVED');
});

await runAsyncTest('Integration 5.3: Chat query triggers Autonomous B2B Procurement', async () => {
  const res = await CentralBrainService.processChat({
    message: 'Báo cáo nhập hàng tự động tồn kho an toàn và đơn mua hàng po',
    conversationId: `conv_v5_proc_${Date.now()}`
  });

  assert.strictEqual(res.success, true);
  assert(res.reply.includes('MUA HÀNG B2B TỰ TRỊ') || res.reply.includes('TỒN KHO AN TOÀN'));
  assert(res.reply.includes('PO_'));
  assert(res.reply.includes('G8 FOUNDER CONTROL GATE'));
  assert.strictEqual(res.stage, 'B2B_PROCUREMENT_RESOLVED');
});

await runAsyncTest('Integration 5.4: Chat query triggers Neural Voice Telephony Session', async () => {
  const res = await CentralBrainService.processChat({
    message: 'Khởi tạo đàm thoại giọng nói thời gian thực và ngắt lời tự nhiên barge-in',
    conversationId: `conv_v6_voice_${Date.now()}`
  });

  assert.strictEqual(res.success, true);
  assert(res.reply.includes('ĐÀM THOẠI GIỌNG NÓI SIÊU THỜI GIAN THỰC') || res.reply.includes('Barge-in'));
  assert(res.reply.includes('0982441446'));
  assert.strictEqual(res.stage, 'VOICE_TELEPHONY_RESOLVED');
});

await runAsyncTest('Integration 5.5: Chat query triggers Autonomous Outbound Voice Campaign', async () => {
  const res = await CentralBrainService.processChat({
    message: 'Khởi động chiến dịch gọi điện tự động outbound campaign chăm sóc khách vip',
    conversationId: `conv_v6_camp_${Date.now()}`
  });

  assert.strictEqual(res.success, true);
  assert(res.reply.includes('TỔNG ĐÀI ĐIỀU PHỐI CHIẾN DỊCH GỌI ĐIỆN TỰ ĐỘNG') || res.reply.includes('OUTBOUND DISPATCHER'));
  assert(res.reply.includes('0982441446'));
  assert.strictEqual(res.stage, 'OUTBOUND_CAMPAIGN_RESOLVED');
});

console.log('=================================================================');
console.log(`TEST SUITE RESULTS: ${passed}/${total} PASS (${((passed / total) * 100).toFixed(1)}%)`);
console.log('=================================================================');

if (passed === total) {
  process.exit(0);
} else {
  process.exit(1);
}
