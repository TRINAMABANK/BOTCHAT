/**
 * TRÍ AI TRANSCENDENT THINKING CORE – TEST SUITE (HỆ TƯ DUY SIÊU VIỆT V3.0)
 * 
 * Sáng lập & Chủ dự án: Anh Quang Nhựt Trí (1982 | Hotline: 0982441446 | quangnhuttri.com)
 * Triết lý: THINK → VERIFY → CONTROL → DECIDE → RESPOND
 * 
 * Kiểm thử 4 Trụ Cột Tư Duy Nhận Thức Siêu Việt:
 *  1. System 2 Internal Monologue (Độc thoại nội tâm, tự vấn trước khi phát ngôn)
 *  2. Proactive Strategic Foresight (Tư duy cờ tướng – đón đầu 3 bước đi của khách hàng)
 *  3. Autonomous Cognitive Daemon (Bộ não tự duy ngầm khi nhàn rỗi, tham mưu cho Anh Trí)
 *  4. End-to-end Integration & Invariant Architecture Preservation
 */

import { CentralBrainService } from '../server/services/centralBrainService.js';
import { InternalMonologueEngine } from '../server/services/intelligence/internalMonologueEngine.js';
import { ProactiveForesightEngine } from '../server/services/intelligence/proactiveForesightEngine.js';
import { AutonomousCognitiveDaemon } from '../server/services/intelligence/autonomousCognitiveDaemon.js';
import db from '../server/db.js';

let passedTests = 0;
let totalTests = 0;

function assert(condition, message) {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`  ✅ [PASS] ${message}`);
  } else {
    console.error(`  ❌ [FAIL] ${message}`);
  }
}

async function runTranscendentCognitionSuite() {
  console.log('================================================================');
  console.log('🧠 BẮT ĐẦU MASTER TEST SUITE: TRÍ AI TRANSCENDENT THINKING (V3.0)');
  console.log('   Sáng lập & Chủ dự án: Anh Quang Nhựt Trí (1982 | quangnhuttri.com)');
  console.log('   Mục tiêu: BỘ NÃO BIẾT TỰ SUY NGHĨ (AUTONOMOUS THINKING)');
  console.log('================================================================\n');

  // ---------------------------------------------------------------------------
  // PHẦN 1: SYSTEM 2 INTERNAL MONOLOGUE (ĐỘC THOẠI NỘI TÂM)
  // ---------------------------------------------------------------------------
  console.log('--- PHẦN 1: SYSTEM 2 INTERNAL MONOLOGUE (ĐỘC THOẠI NỘI TÂM) ---');
  
  // 1A. Fast path bypass
  const fastPathCheck = InternalMonologueEngine.requiresDeepContemplation('Chào bạn nhé', {});
  assert(fastPathCheck === false, 'Câu chào đơn giản đi qua Fast Path, không tốn tài nguyên suy ngẫm');

  // 1B. Deep contemplation activation
  const deepQuery = 'Giá máy in này hơi đắt quá, có giảm giá hay bớt chút đỉnh không shop?';
  const requiresDeep = InternalMonologueEngine.requiresDeepContemplation(deepQuery, {
    activeProductContext: { name: 'Máy in Brother HL-L2321D', field: 'Máy in' }
  });
  assert(requiresDeep === true, 'Phát hiện sự phản đối về giá -> Kích hoạt System 2 Deliberation');

  // 1C. Deliberation execution
  const deliberation = InternalMonologueEngine.deliberate(deepQuery, {
    activeProductContext: { name: 'Máy in Brother HL-L2321D', field: 'Máy in' }
  });
  assert(deliberation.activeSystem2 === true, 'Kích hoạt vòng lặp độc thoại nội tâm System 2');
  assert(deliberation.thoughtStream.length === 4, 'Tạo đầy đủ 4 luồng suy tư (Nhu cầu ngầm, Giá trị, Rủi ro, Bước tiếp)');
  assert(deliberation.strategicGuidance.underlyingMotivation.includes('lo sợ "bị mua hớ"'), 'Thấu hiểu nỗi đau thật sự của khách hàng');
  assert(deliberation.strategicGuidance.valueStrategy.includes('biên lợi nhuận của Anh Trí'), 'Bảo vệ giá trị & biên lợi nhuận của Anh Trí');

  // ---------------------------------------------------------------------------
  // PHẦN 2: PROACTIVE STRATEGIC FORESIGHT (TƯ DUY ĐÓN ĐẦU 3 BƯỚC)
  // ---------------------------------------------------------------------------
  console.log('\n--- PHẦN 2: PROACTIVE STRATEGIC FORESIGHT (TƯ DUY ĐÓN ĐẦU 3 BƯỚC) ---');
  
  // 2A. Printer consumables foresight
  const printerForesight = ProactiveForesightEngine.generateForesightInsight({
    message: 'Tư vấn giúp tôi máy in văn phòng',
    recommendedProduct: { name: 'Máy in laser Brother HL-L2366DW', field: 'Máy in văn phòng' }
  });
  assert(printerForesight !== null, 'Tạo thành công góc nhìn cố vấn đón đầu cho máy in');
  assert(printerForesight.foresightSnippet.includes('hộp mực dự phòng tiêu chuẩn'), 'Dự báo trước nhu cầu vật tư mực in');
  assert(printerForesight.foresightSnippet.includes('IP tĩnh'), 'Dự báo cấu hình mạng nội bộ cho văn phòng');

  // 2B. Cash counter maintenance foresight
  const counterForesight = ProactiveForesightEngine.generateForesightInsight({
    message: 'Tư vấn máy đếm tiền ngân hàng',
    recommendedProduct: { name: 'Máy đếm tiền XINDA Super BC-35', field: 'Máy đếm tiền' }
  });
  assert(counterForesight !== null, 'Tạo thành công góc nhìn cố vấn đón đầu cho máy đếm tiền');
  assert(counterForesight.foresightSnippet.includes('cập nhật ROM bắt tiền giả mới nhất'), 'Dự báo cập nhật phần mềm bắt tiền giả mới');

  // 2C. Neutral bypass on casual chat
  const casualForesight = ProactiveForesightEngine.generateForesightInsight({
    message: 'Hôm nay trời đẹp nhỉ',
    stage: 'CONVERSATIONAL_CHAT'
  });
  assert(casualForesight === null, 'Giao tiếp xã hội tự nhiên, không chèn mẹo tư vấn thừa thãi');

  // ---------------------------------------------------------------------------
  // PHẦN 3: AUTONOMOUS COGNITIVE DAEMON (TƯ DUY CHẠY NGẦM)
  // ---------------------------------------------------------------------------
  console.log('\n--- PHẦN 3: AUTONOMOUS COGNITIVE DAEMON (TƯ DUY CHẠY NGẦM) ---');
  
  const daemonResult = await AutonomousCognitiveDaemon.contemplateBusinessOpportunities();
  assert(daemonResult.success === true, 'Kích hoạt thành công chu kỳ tư duy ngầm của Bộ Não');
  assert(daemonResult.daemonStatus === 'ACTIVE_HEALTHY', 'Daemon vận hành khỏe mạnh');
  assert(typeof daemonResult.totalLeadsScanned === 'number', 'Rà soát dữ liệu Lead CRM tự động');
  assert(daemonResult.executiveBriefing.includes('Quang Nhựt Trí'), 'Soạn sẵn bản tham mưu chiến lược gửi riêng Anh Trí');
  assert(daemonResult.insights.length > 0, 'Sản sinh các phát hiện kinh doanh (Insights) có giá trị');

  // ---------------------------------------------------------------------------
  // PHẦN 4: END-TO-END CENTRAL BRAIN CONVERSATION INTEGRATION
  // ---------------------------------------------------------------------------
  console.log('\n--- PHẦN 4: TÍCH HỢP TOÀN DIỆN VÀO CENTRAL BRAIN CHAT ---');

  const chatResponse = await CentralBrainService.processChat({
    message: 'Tôi cần mua máy in văn phòng công suất lớn cho công ty luật 30 người, nhưng giá có cao quá không?',
    conversationId: 'test_transcendent_conv_01',
    orgId: 'org_default'
  });

  assert(chatResponse.success === true, 'Hệ thống phản hồi trọn vẹn');
  assert(chatResponse.internalMonologue !== undefined, 'Gắn vết tư duy độc thoại nội tâm System 2');
  assert(chatResponse.internalMonologue?.activeSystem2 === true, 'Trạng thái System 2 được kích hoạt');
  assert(chatResponse.foresightInsight !== null, 'Tích hợp góc nhìn cố vấn đón đầu vào phản hồi');
  assert(chatResponse.reply.includes('Góc nhìn cố vấn từ TRÍ AI'), 'Câu trả lời chứa gợi ý cố vấn chuyên gia sâu sắc');
  assert(chatResponse.revealCatalog !== undefined, 'Kiểm soát trạng thái Cột 2 có chủ đích (Không cướp quyền)');
  assert(chatResponse.verificationMetadata?.governanceChecked === true, 'Đi qua cổng Verify & Control tuyệt đối an toàn');

  // ---------------------------------------------------------------------------
  // TỔNG KẾT
  // ---------------------------------------------------------------------------
  console.log('\n================================================================');
  console.log(`📊 TỔNG KẾT TRANSCENDENT THINKING: ${passedTests}/${totalTests} TESTS PASS (${Math.round(passedTests/totalTests*100)}%)`);
  console.log('================================================================\n');

  if (passedTests === totalTests) {
    console.log('🎉 TOÀN BỘ CÁC NĂNG LỰC TƯ DUY SIÊU VIỆT V3.0 ĐẠT CHUẨN XUẤT SẮC 100%!');
  } else {
    console.warn(`⚠️ Có ${totalTests - passedTests} bài kiểm thử chưa đạt.`);
  }

  process.exit(passedTests === totalTests ? 0 : 1);
}

runTranscendentCognitionSuite().catch(err => {
  console.error('[TRANSCENDENT TEST CRASH]', err);
  process.exit(1);
});
