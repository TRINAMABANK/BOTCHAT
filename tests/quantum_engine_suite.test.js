/**
 * TRÍ AI ONE SUPER BRAIN – QUANTUM ENGINE V1 TEST SUITE
 * 
 * Verifies all 10 criteria specified in Master Prompt Sections VIII & IX:
 * 1. TEST 1: Q1 Multi-Hypothesis Engine (Independent hypotheses, Assumptions, Pro/Con, isFact=false)
 * 2. TEST 2: Q2 Deep Reasoning Engine (Causal DAG, Fact vs Inference vs Assumption, Missing Leaps)
 * 3. TEST 3: Q3 Adversarial Review Engine (Fallacy detection, Edge cases, Failure risk assessment)
 * 4. TEST 4: Q4 Evidence Verification Engine (Ground truth check & Honest NEED_MORE_EVIDENCE)
 * 5. TEST 5: Q5 Decision Optimization Engine (Cost/Benefit/Risk/Feasibility matrix & Ranking)
 * 6. TEST 6: Smart Calling Heuristics (Bypasses trivial/sales queries, triggers targeted Qs)
 * 7. TEST 7: Feature Flag & Graceful Fallback (Zero disruption when turned off)
 * 8. TEST 8: Multi-Tenant Isolation (Tenant B cannot access Tenant A quantum logs)
 * 9. TEST 9: Loop & Budget Guard (Max 2 cycles, Timeout enforcement)
 * 10. TEST 10: Central Brain 6 Tầng & G1-G8 End-to-End Preservation (Unified integration)
 */

import db, { initDatabase } from '../server/db.js';
import { Q1MultiHypothesisEngine } from '../server/services/quantum/q1MultiHypothesisEngine.js';
import { Q2DeepReasoningEngine } from '../server/services/quantum/q2DeepReasoningEngine.js';
import { Q3AdversarialReviewEngine } from '../server/services/quantum/q3AdversarialReviewEngine.js';
import { Q4EvidenceVerificationEngine } from '../server/services/quantum/q4EvidenceVerificationEngine.js';
import { Q5DecisionOptimizationEngine } from '../server/services/quantum/q5DecisionOptimizationEngine.js';
import { QuantumTelemetryService } from '../server/services/quantum/quantumTelemetryService.js';
import { QuantumEngine } from '../server/services/quantum/quantumEngine.js';
import { QuantumEngineAdapter } from '../server/services/adapters/quantumEngineAdapter.js';
import { CentralBrainService } from '../server/services/centralBrainService.js';

let totalTests = 0;
let passedTests = 0;
let testLog = [];

function recordTest(testNumber, name, passed, details = '') {
  totalTests++;
  if (passed) passedTests++;
  testLog.push({ testNumber, name, passed, details });
  console.log(`[TEST ${testNumber}] ${passed ? '✅ PASS' : '❌ FAIL'}: ${name}`);
  if (details) console.log(`   👉 ${details}`);
}

async function runQuantumTestSuite() {
  console.log('================================================================================');
  console.log('⚛️ TRÍ AI QUANTUM ENGINE V1 – BỘ TEST KIỂM THỬ 10 ĐIỂM CHUẨN DOANH NGHIỆP');
  console.log('   Sáng lập & Chủ dự án: Anh Quang Nhựt Trí (1982 | Hotline: 0982441446)');
  console.log('   Domain thương mại: quangnhuttri.com');
  console.log('================================================================================\n');

  await initDatabase();

  // -------------------------------------------------------------------------
  // TEST 1: Q1 Multi-Hypothesis Engine
  // -------------------------------------------------------------------------
  try {
    const q1Res = await Q1MultiHypothesisEngine.generateHypotheses({
      query: 'Máy in văn phòng liên tục phát tiếng kêu lạ và chạy chậm',
      knownFacts: ['Thiết bị đã sử dụng 18 tháng chưa tra dầu']
    });

    const hasMultiple = q1Res.hypotheses.length >= 2;
    const allHaveAssumptions = q1Res.hypotheses.every(h => Array.isArray(h.assumptions) && h.assumptions.length > 0);
    const noneIsFact = q1Res.hypotheses.every(h => h.isFact === false);
    const hasProCon = q1Res.hypotheses.every(h => h.proEvidence.length > 0 && h.conEvidence.length > 0);

    const test1Pass = hasMultiple && allHaveAssumptions && noneIsFact && hasProCon;
    recordTest(1, 'Q1 Multi-Hypothesis Engine (Independent H1..Hn, Pro/Con, Assumptions, isFact=false)', test1Pass,
      `Tạo ${q1Res.hypotheses.length} giả thuyết | Giả thuyết 1: "${q1Res.hypotheses[0]?.title}" | isFact: ${q1Res.hypotheses[0]?.isFact}`);
  } catch (err) {
    recordTest(1, 'Q1 Multi-Hypothesis Engine', false, err.message);
  }

  // -------------------------------------------------------------------------
  // TEST 2: Q2 Deep Reasoning Engine
  // -------------------------------------------------------------------------
  try {
    const q2Res = await Q2DeepReasoningEngine.analyzeCausality({
      query: 'Tại sao máy photocopy Ricoh MP 5054 tại chi nhánh lại bị kẹt giấy liên tục khi trời mưa?',
      facts: ['Thời tiết mưa ẩm kéo dài 3 ngày qua tại khu vực']
    });

    const hasCausalDag = q2Res.causalGraph && q2Res.causalGraph.nodes.length >= 3;
    const hasDistinction = q2Res.epistemicBreakdown.facts.length > 0 && 
                           q2Res.epistemicBreakdown.inferences.length > 0 && 
                           q2Res.epistemicBreakdown.assumptions.length > 0;
    const checksMissingLeaps = Array.isArray(q2Res.missingInferentialLeaps);

    const test2Pass = hasCausalDag && hasDistinction && checksMissingLeaps;
    recordTest(2, 'Q2 Deep Reasoning Engine (Causal DAG, Fact vs Inference vs Assumption, Missing Leaps)', test2Pass,
      `DAG có ${q2Res.causalGraph?.nodes.length} nút phân cấp | Facts: ${q2Res.epistemicBreakdown.facts.length}, Inferences: ${q2Res.epistemicBreakdown.inferences.length}, Assumptions: ${q2Res.epistemicBreakdown.assumptions.length}`);
  } catch (err) {
    recordTest(2, 'Q2 Deep Reasoning Engine', false, err.message);
  }

  // -------------------------------------------------------------------------
  // TEST 3: Q3 Adversarial Review Engine
  // -------------------------------------------------------------------------
  try {
    const q3Res = await Q3AdversarialReviewEngine.review({
      statement: 'Một là mua máy đắt nhất chắc chắn 100% không bao giờ hỏng, hai là chấp nhận bỏ việc chứ không có cách nào khác',
      assumptions: ['Giả định rằng máy đắt nhất sẽ vĩnh viễn không có hao mòn linh kiện']
    });

    const detectedFalseDilemma = q3Res.fallaciesFound.some(f => f.fallacyType === 'FALSE_DILEMMA');
    const detectedHastyGen = q3Res.fallaciesFound.some(f => f.fallacyType === 'HASTY_GENERALIZATION');
    const testedEdges = q3Res.edgeCasesTested.length >= 2;
    const hasRiskAssess = Boolean(q3Res.failureRiskAssessment?.overallRiskGrade);

    const test3Pass = (detectedFalseDilemma || detectedHastyGen) && testedEdges && hasRiskAssess;
    recordTest(3, 'Q3 Adversarial Review Engine (Fallacy Detection, Edge Cases, Failure Risk)', test3Pass,
      `Phát hiện ${q3Res.fallaciesFound.length} lỗi ngụy biện: [${q3Res.fallaciesFound.map(f => f.fallacyType).join(', ')}] | Đánh giá rủi ro: ${q3Res.failureRiskAssessment?.overallRiskGrade}`);
  } catch (err) {
    recordTest(3, 'Q3 Adversarial Review Engine', false, err.message);
  }

  // -------------------------------------------------------------------------
  // TEST 4: Q4 Evidence Verification & Honest NEED_MORE_EVIDENCE
  // -------------------------------------------------------------------------
  try {
    // 4A: Ground Truth Query
    const v1 = await Q4EvidenceVerificationEngine.verifyClaim({
      claim: 'Anh Quang Nhựt Trí sinh năm 1982 là người sáng lập TRÍ AI'
    });
    const v1Pass = v1.status === 'VERIFIED' && v1.confidenceScore >= 0.9;

    // 4B: Completely Absent Information
    const v2 = await Q4EvidenceVerificationEngine.verifyClaim({
      claim: 'Quy định về việc bảo dưỡng trạm không gian Mặt Trăng của công ty năm 2040'
    });
    const v2Pass = v2.status === 'NEED_MORE_EVIDENCE' && v2.verified === false;

    const test4Pass = v1Pass && v2Pass;
    recordTest(4, 'Q4 Evidence Verification Engine (Ground-truth Match & Honest NEED_MORE_EVIDENCE)', test4Pass,
      `Nhà sáng lập: status=${v1.status} (score=${v1.confidenceScore}) | Dữ liệu không tồn tại: status=${v2.status} (Anti-hallucination)`);
  } catch (err) {
    recordTest(4, 'Q4 Evidence Verification Engine', false, err.message);
  }

  // -------------------------------------------------------------------------
  // TEST 5: Q5 Decision Optimization Engine
  // -------------------------------------------------------------------------
  try {
    const q5Res = await Q5DecisionOptimizationEngine.optimizeDecision({
      problem: 'Nên chọn triển khai Cloud SaaS hay On-Premise máy chủ riêng',
      constraints: { maxBudget: 50000000 }
    });

    const hasMatrix = q5Res.evaluatedMatrix.length >= 2;
    const hasRanked = q5Res.rankedOptions.length >= 2;
    const hasTop = Boolean(q5Res.topRecommendation?.title);
    const checksCriteria = q5Res.evaluatedMatrix[0].criteriaScores.benefit !== undefined &&
                           q5Res.evaluatedMatrix[0].criteriaScores.cost !== undefined;

    const test5Pass = hasMatrix && hasRanked && hasTop && checksCriteria;
    recordTest(5, 'Q5 Decision Optimization Engine (Cost/Benefit/Risk/Feasibility Matrix & Ranking)', test5Pass,
      `Đánh giá ${q5Res.evaluatedMatrix.length} phương án | Đề xuất tối ưu: "${q5Res.topRecommendation?.title}" (Score: ${q5Res.topRecommendation?.score}/10)`);
  } catch (err) {
    recordTest(5, 'Q5 Decision Optimization Engine', false, err.message);
  }

  // -------------------------------------------------------------------------
  // TEST 6: Smart Calling Heuristics
  // -------------------------------------------------------------------------
  try {
    const t1 = QuantumEngineAdapter.evaluateTrigger('Xin chào em');
    const t2 = QuantumEngineAdapter.evaluateTrigger('giá bao nhiêu');
    const t3 = QuantumEngineAdapter.evaluateTrigger('Nên chọn phương án nào tối ưu giữa SaaS và On-Premise?');
    const t4 = QuantumEngineAdapter.evaluateTrigger('Tại sao máy photocopy Ricoh MP 5054 lại bị kẹt giấy liên tục? Phân tích nguyên nhân do đâu?');

    const t1Pass = t1.shouldCall === false && t1.triggerReason === 'GREETING_FAST_PATH';
    const t2Pass = t2.shouldCall === false && t2.triggerReason === 'SIMPLE_PRICE_INQUIRY';
    const t3Pass = t3.shouldCall === true && t3.capabilities.length === 5; // Q1..Q5
    const t4Pass = t4.shouldCall === true && t4.capabilities.includes('Q1') && t4.capabilities.includes('Q2');

    const test6Pass = t1Pass && t2Pass && t3Pass && t4Pass;
    recordTest(6, 'Smart Calling Heuristics (Bypasses greetings/simple price, calls targeted Qs)', test6Pass,
      `Chào hỏi: shouldCall=${t1.shouldCall} | Hỏi giá: shouldCall=${t2.shouldCall} | Chiến lược: caps=[${t3.capabilities.join(',')}] | Nguyên nhân: caps=[${t4.capabilities.join(',')}]`);
  } catch (err) {
    recordTest(6, 'Smart Calling Heuristics', false, err.message);
  }

  // -------------------------------------------------------------------------
  // TEST 7: Feature Flag & Graceful Fallback
  // -------------------------------------------------------------------------
  try {
    // Test disabled state
    process.env.ENABLE_QUANTUM_ENGINE = 'false';
    const isOff = QuantumEngineAdapter.isEnabled() === false;
    const triggerWhenOff = QuantumEngineAdapter.evaluateTrigger('Nên chọn phương án nào tối ưu');
    const returnsNullWhenOff = triggerWhenOff.shouldCall === false;

    // Reset to enabled
    process.env.ENABLE_QUANTUM_ENGINE = 'true';
    const isOn = QuantumEngineAdapter.isEnabled() === true;

    const test7Pass = isOff && returnsNullWhenOff && isOn;
    recordTest(7, 'Feature Flag & Graceful Fallback (Instant on/off, zero crash when disabled)', test7Pass,
      `Khi tắt: isEnabled=${isOff}, shouldCall=${triggerWhenOff.shouldCall} | Khi bật lại: isEnabled=${isOn}`);
  } catch (err) {
    recordTest(7, 'Feature Flag & Graceful Fallback', false, err.message);
  }

  // -------------------------------------------------------------------------
  // TEST 8: Multi-Tenant Isolation
  // -------------------------------------------------------------------------
  try {
    const tenantA = 'org_tenant_alpha_test';
    const tenantB = 'org_tenant_beta_test';

    // Tenant A logs an analysis
    await QuantumTelemetryService.logExecution({
      requestId: 'req_tenant_A_001',
      tenantId: tenantA,
      rawQuery: 'Kế hoạch tuyệt mật của Chi nhánh Alpha',
      triggerReason: 'MANUAL_TEST'
    });

    const tenantAStats = await QuantumTelemetryService.getTelemetryStats(tenantA);
    const tenantBStats = await QuantumTelemetryService.getTelemetryStats(tenantB);

    const tenantAHasLog = tenantAStats.recentLogs.some(l => l.raw_query.includes('Chi nhánh Alpha'));
    const tenantBHasLog = tenantBStats.recentLogs.some(l => l.raw_query.includes('Chi nhánh Alpha'));

    const test8Pass = tenantAHasLog && (!tenantBHasLog);
    recordTest(8, 'Multi-Tenant Isolation (Tenant B cannot view Tenant A quantum logs)', test8Pass,
      `Tenant A thấy log: ${tenantAHasLog} | Tenant B thấy log Tenant A: ${tenantBHasLog} (Tuyệt đối không rò rỉ)`);
  } catch (err) {
    recordTest(8, 'Multi-Tenant Isolation', false, err.message);
  }

  // -------------------------------------------------------------------------
  // TEST 9: Loop & Budget Guard (Timeout and Cycle Protection)
  // -------------------------------------------------------------------------
  try {
    const start = Date.now();
    const qeDirect = await QuantumEngine.execute({
      query: 'Phân tích đa chiều về bài toán mở rộng chi nhánh',
      capabilities: ['Q1', 'Q2', 'Q3', 'Q4', 'Q5'],
      tenantId: 'org_default'
    });
    const elapsed = Date.now() - start;

    const hasTimeRecorded = qeDirect.executionTimeMs > 0;
    const respectsTimeout = elapsed < 4500; // Well below 4.5s guard

    const test9Pass = hasTimeRecorded && respectsTimeout;
    recordTest(9, 'Loop & Budget Guard (Fast execution, timeout < 4.5s, no infinite loops)', test9Pass,
      `Thời gian thực thi 5 năng lực: ${elapsed}ms (Giới hạn bảo vệ: 4500ms)`);
  } catch (err) {
    recordTest(9, 'Loop & Budget Guard', false, err.message);
  }

  // -------------------------------------------------------------------------
  // TEST 10: Central Brain 6 Tầng & G1-G8 End-to-End Preservation
  // -------------------------------------------------------------------------
  try {
    // 10A: Simple query through CentralBrainService must NOT be disrupted
    const simpleRes = await CentralBrainService.processChat({
      message: 'Xin chào bạn',
      conversationId: 'test_conv_simple_cb'
    });
    const simplePass = Boolean(simpleRes.reply) && simpleRes.reply.length > 5;

    // 10B: Complex strategic decision query activates Quantum Engine synthesis
    const complexRes = await CentralBrainService.processChat({
      message: 'Nên chọn phương án nào tối ưu giữa giải pháp Cloud SaaS và On-Premise cho doanh nghiệp?',
      conversationId: 'test_conv_complex_cb'
    });

    const hasQuantumStage = complexRes.stage === 'QUANTUM_COGNITIVE_REASONING' || complexRes.toolsUsed.some(t => t.startsWith('Q') || t.includes('QUANTUM') || t.includes('HYPOTHESIS'));
    const hasInsightContent = complexRes.reply.includes('Phân Tích Đa Giả Thuyết') || 
                              complexRes.reply.includes('Quyết Định') || 
                              complexRes.reply.includes('Phương Án');

    const test10Pass = simplePass && hasQuantumStage && hasInsightContent;
    recordTest(10, 'Central Brain 6 Tầng & G1-G8 End-to-End Preservation (Seamless integration)', test10Pass,
      `Câu hỏi thường: Vận hành bình thường | Câu hỏi chiến lược: Stage=${complexRes.stage}, Tools=[${complexRes.toolsUsed.join(',')}]`);
  } catch (err) {
    recordTest(10, 'Central Brain 6 Tầng & G1-G8 End-to-End Preservation', false, err.message);
  }

  // -------------------------------------------------------------------------
  // SUMMARY
  // -------------------------------------------------------------------------
  console.log('\n================================================================================');
  console.log(`📊 TỔNG KẾT KẾT QUẢ KIỂM THỬ: ${passedTests}/${totalTests} TESTS PASS (${Math.round(passedTests/totalTests*100)}%)`);
  console.log('================================================================================\n');

  const allPassed = passedTests === totalTests;
  console.log(allPassed ? '🎉 TOÀN BỘ 10/10 TEST CASE QUANTUM ENGINE ĐẠT CHUẨN XUẤT SẮC!' : '⚠️ CÓ TEST CASE THẤT BẠI');

  process.exit(allPassed ? 0 : 1);
}

runQuantumTestSuite().catch(err => {
  console.error('FATAL TEST ERROR:', err);
  process.exit(1);
});
