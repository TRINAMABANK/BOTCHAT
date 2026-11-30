/**
 * MASTER TEST SUITE: INTENT ROUTING – SALES ENGINE HIJACK – NATURAL CONVERSATION
 * Exhaustive Automated Regression Suite for Phase 3 Remediation (Groups A - H)
 * 
 * Standard Groups per Phase 3 Remediation Specification:
 * - Group A: General Conversation (5 core scenarios)
 * - Group B: Knowledge & Legal (4 scenarios)
 * - Group C: Technical Support (3 scenarios)
 * - Group D: Product Information (2 scenarios)
 * - Group E: Product Purchase (4 scenarios)
 * - Group F: Context Switching (4 sequential multi-turn steps)
 * - Group G: Negative Tests (6 negative edge cases)
 * - Group H: Homophones & Diacritic Contrast (8 word pairs)
 */

import { CentralBrainService } from '../server/services/centralBrainService.js';
import { IntentEngine } from '../server/services/intelligence/intentEngine.js';

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

function assert(condition, message) {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`  ✅ [PASS] ${message}`);
  } else {
    failedTests++;
    console.error(`  ❌ [FAIL] ${message}`);
  }
}

async function runSuite() {
  console.log('================================================================');
  console.log('🚀 BẮT ĐẦU MASTER SUITE: INTENT ROUTING & CONVERSATION HARDENING');
  console.log('================================================================\n');

  // ===========================================================================
  // GROUP A: GENERAL CONVERSATION (MỤC IX.A)
  // ===========================================================================
  console.log('--- KHỐI A: TRÒ CHUYỆN XÃ GIAO (GENERAL CONVERSATION) ---');
  const groupA = [
    { q: 'Em có người yêu chưa?', label: 'Hỏi người yêu' },
    { q: 'Em bao nhiêu tuổi?', label: 'Hỏi tuổi' },
    { q: 'Em có vui không?', label: 'Hỏi cảm xúc vui' },
    { q: 'Em có nhớ anh không?', label: 'Hỏi tình cảm / nhớ nhung' },
    { q: 'Kể anh nghe một câu chuyện vui.', label: 'Yêu cầu kể chuyện vui' }
  ];

  for (const item of groupA) {
    const convId = `test_a_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const res = await CentralBrainService.processChat({ message: item.q, conversationId: convId });
    const reply = res?.reply || '';
    const hasSalesHijack = /(?:trong hệ thống của shop|chưa tìm thấy sản phẩm|kiểm tra nguồn hàng kho|để lại số điện thoại để nhân viên|mở sẵn ở cột 2|mở ở cột 2)/i.test(reply);
    const hasRagHijack = /(?:tài liệu hiện có chưa có quy định|quy định tổ chức làm việc và nghỉ ngơi)/i.test(reply);

    assert(res?.revealCatalog === false, `[A] "${item.q}" -> Cột 2 phải ĐÓNG (revealCatalog = false)`);
    assert(!hasSalesHijack, `[A] "${item.q}" -> KHÔNG được kích hoạt Sales Engine đòi SĐT / báo thiếu sản phẩm`);
    assert(!hasRagHijack, `[A] "${item.q}" -> KHÔNG bị RAG kho tài liệu cướp quyền`);
    assert(reply.length > 20 && !reply.includes('undefined'), `[A] "${item.q}" -> Trả lời tự nhiên, thân thiện (Độ dài: ${reply.length} ký tự)`);
    assert(!res?.leadCreated, `[A] "${item.q}" -> Lead = NOT CREATED`);
  }

  // ===========================================================================
  // GROUP B: KNOWLEDGE VÀ LEGAL (MỤC IX.B)
  // ===========================================================================
  console.log('\n--- KHỐI B: KIẾN THỨC VÀ PHÁP LUẬT (KNOWLEDGE & LEGAL) ---');
  const groupB = [
    { q: 'Em có biết luật Việt Nam không?', keywords: ['luật', 'pháp luật', 'dân sự', 'hình sự', 'doanh nghiệp'] },
    { q: 'Hai người đánh nhau có đi tù không?', keywords: ['thương tích', 'hình sự', 'phạt', 'đi tù', 'tù'] },
    { q: 'Hợp đồng dân sự là gì?', keywords: ['hợp đồng', 'thỏa thuận', 'dân sự', 'quyền', 'nghĩa vụ'] },
    { q: 'AI hoạt động thế nào?', keywords: ['trí tuệ nhân tạo', 'học', 'mạng nơ-ron', 'dữ liệu', 'mô hình'] }
  ];

  for (const item of groupB) {
    const convId = `test_b_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const res = await CentralBrainService.processChat({ message: item.q, conversationId: convId });
    const reply = res?.reply || '';
    const lower = reply.toLowerCase();

    assert(res?.revealCatalog === false, `[B] "${item.q}" -> Cột 2 đóng (Sales Engine = NOT CALLED)`);
    assert(!/(?:trong hệ thống của shop|nguoi yeu chua)/i.test(reply), `[B] "${item.q}" -> Không báo thiếu sản phẩm`);
    assert(!/(?:có một anh kỹ sư hỏi|máy tính không bao giờ tự ý đổ lỗi)/i.test(reply), `[B] "${item.q}" -> Không bị biến thành chuyện cười kỹ sư`);
    assert(!/^(?:dạ em khỏe, cảm ơn bạn)/i.test(reply.trim()), `[B] "${item.q}" -> Không bị đáp nhầm "Dạ em khỏe"`);
    const hasKnowledge = item.keywords.some(kw => lower.includes(kw));
    assert(hasKnowledge, `[B] "${item.q}" -> Định tuyến đúng chuyên môn chuẩn`);
  }

  // ===========================================================================
  // GROUP C: TECHNICAL SUPPORT (MỤC IX.C)
  // ===========================================================================
  console.log('\n--- KHỐI C: HỖ TRỢ KỸ THUẬT (TECHNICAL SUPPORT) ---');
  const groupC = [
    { q: 'Máy in bị kẹt giấy xử lý thế nào?', keywords: ['tắt nguồn', 'hộp mực', 'kéo giấy', 'chiều'] },
    { q: 'Máy tính không khởi động được.', keywords: ['nguồn điện', 'adapter', 'xả tĩnh điện', 'đèn'] },
    { q: 'Hướng dẫn sửa lỗi máy in.', keywords: ['khởi động', 'kết nối', 'driver', 'hộp mực', 'giấy'] }
  ];

  for (const item of groupC) {
    const convId = `test_c_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const res = await CentralBrainService.processChat({ message: item.q, conversationId: convId });
    const reply = res?.reply || '';
    const lower = reply.toLowerCase();

    assert(res?.revealCatalog === false, `[C] "${item.q}" -> Cột 2 đóng (Không tự động bán hàng)`);
    assert(!/(?:chưa tìm thấy sản phẩm|trong dữ liệu của shop)/i.test(reply), `[C] "${item.q}" -> Không báo thiếu sản phẩm`);
    const hasTechGuide = item.keywords.some(kw => lower.includes(kw));
    assert(hasTechGuide, `[C] "${item.q}" -> Đưa ra hướng dẫn chuyên môn hỗ trợ kỹ thuật`);
  }

  // ===========================================================================
  // GROUP D: PRODUCT INFORMATION (MỤC IX.D)
  // ===========================================================================
  console.log('\n--- KHỐI D: TÌM HIỂU THÔNG TIN SẢN PHẨM (PRODUCT INFORMATION) ---');
  const groupD = [
    { q: 'Máy in Brother có những dòng nào?', label: 'Dòng máy in Brother' },
    { q: 'Máy Glory EU200 có đặc điểm gì?', label: 'Đặc điểm máy Glory EU200' }
  ];

  for (const item of groupD) {
    const convId = `test_d_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const res = await CentralBrainService.processChat({ message: item.q, conversationId: convId });
    const reply = res?.reply || '';

    assert(res?.revealCatalog === false, `[D] "${item.q}" -> Cột 2 không tự động mở khi chỉ hỏi thông tin`);
    assert(!/(?:để lại số điện thoại để nhân viên liên hệ ngay|vui lòng cho em xin số điện thoại để chốt đơn)/i.test(reply), `[D] "${item.q}" -> Không tự động ép lấy số điện thoại`);
    assert(reply.length > 30, `[D] "${item.q}" -> Cung cấp thông tin sản phẩm đầy đủ (${reply.length} ký tự)`);
  }

  // ===========================================================================
  // GROUP E: PRODUCT PURCHASE (MỤC IX.E)
  // ===========================================================================
  console.log('\n--- KHỐI E: NHU CẦU MUA SẢN PHẨM THỰC TẾ (PRODUCT PURCHASE) ---');
  
  // 1. Mua máy in Brother
  {
    const res = await CentralBrainService.processChat({ message: 'Anh muốn mua máy in Brother.', conversationId: 'test_e_1' });
    const reply = res?.reply || '';
    assert(!/(?:tài liệu hiện có chưa có quy định)/i.test(reply), `[E] "Anh muốn mua máy in Brother." -> KHÔNG bị RAG tài liệu chặn đường`);
    assert(/(?:brother|máy in|danh mục|in ấn|cột 2|tư vấn)/i.test(reply), `[E] "Anh muốn mua máy in Brother." -> Kích hoạt Sales Engine tư vấn Brother`);
  }

  // 2. Tìm laptop Dell dưới 20 triệu
  {
    const res = await CentralBrainService.processChat({ message: 'Tìm laptop Dell dưới 20 triệu.', conversationId: 'test_e_2' });
    const reply = res?.reply || '';
    assert(!/(?:tài liệu hiện có chưa có quy định)/i.test(reply), `[E] "Tìm laptop Dell dưới 20 triệu." -> KHÔNG bị RAG chặn đường`);
    assert(/(?:dell|laptop|20 triệu|triệu|cấu hình|nhu cầu)/i.test(reply), `[E] "Tìm laptop Dell dưới 20 triệu." -> Tư vấn theo phân khúc ngân sách`);
  }

  // 3. Báo giá Glory EU200
  {
    const res = await CentralBrainService.processChat({ message: 'Báo giá Glory EU200.', conversationId: 'test_e_3' });
    const reply = res?.reply || '';
    assert(/(?:glory|báo giá|đơn giá|máy đếm tiền)/i.test(reply), `[E] "Báo giá Glory EU200." -> Kích hoạt xử lý báo giá sản phẩm`);
  }

  // 4. So sánh hai máy in để anh chọn mua
  {
    const res = await CentralBrainService.processChat({ message: 'So sánh hai máy in để anh chọn mua.', conversationId: 'test_e_4' });
    const reply = res?.reply || '';
    assert(!/(?:tài liệu hiện có chưa có quy định)/i.test(reply), `[E] "So sánh hai máy in để anh chọn mua." -> KHÔNG bị RAG chặn đường`);
    assert(/(?:so sánh|máy in|tốc độ|tính năng|mẫu|brother|canon)/i.test(reply), `[E] "So sánh hai máy in để anh chọn mua." -> Kích hoạt đối sánh sản phẩm`);
  }

  // ===========================================================================
  // GROUP F: CONTEXT SWITCHING (MỤC IX.F - 4 LƯỢT HỘI THOẠI)
  // ===========================================================================
  console.log('\n--- KHỐI F: KIỂM THỬ CHUYỂN ĐỔI NGỮ CẢNH (CONTEXT SWITCHING) ---');
  const convF = `test_conv_f_${Date.now()}`;

  // Lượt 1: Anh muốn mua laptop Dell -> Sales
  const f1 = await CentralBrainService.processChat({ message: 'Anh muốn mua laptop Dell.', conversationId: convF });
  assert(/(?:dell|laptop|nhu cầu|cấu hình|phân khúc)/i.test(f1?.reply || ''), `[F-1] Lượt 1: Bắt đầu tư vấn Laptop Dell thành công`);

  // Lượt 2: Em có người yêu chưa? -> Conversation
  const f2 = await CentralBrainService.processChat({ message: 'Em có người yêu chưa?', conversationId: convF });
  assert(f2?.revealCatalog === false, `[F-2] Lượt 2: Cột 2 đóng khi đổi sang trò chuyện xã giao`);
  assert(!/(?:dell|sản phẩm người yêu|để lại số điện thoại)/i.test(f2?.reply || ''), `[F-2] Lượt 2: Không bị nhiễm ngữ cảnh laptop Dell sang câu hỏi người yêu`);

  // Lượt 3: Hai người đánh nhau có đi tù không? -> Legal
  const f3 = await CentralBrainService.processChat({ message: 'Hai người đánh nhau có đi tù không?', conversationId: convF });
  assert(f3?.revealCatalog === false, `[F-3] Lượt 3: Cột 2 đóng khi đổi sang pháp luật`);
  assert(/(?:thương tích|hình sự|tù|phạt)/i.test(f3?.reply || ''), `[F-3] Lượt 3: Trả lời đúng chuyên môn pháp luật hình sự`);

  // Lượt 4: Laptop lúc nãy giá bao nhiêu? -> Sales tiếp nối
  const f4 = await CentralBrainService.processChat({ message: 'Laptop lúc nãy giá bao nhiêu?', conversationId: convF });
  assert(/(?:dell|laptop|giá|triệu)/i.test(f4?.reply || ''), `[F-4] Lượt 4: Khôi phục chính xác ngữ cảnh laptop Dell từ bộ nhớ phiên`);

  // ===========================================================================
  // GROUP G: NEGATIVE TESTS (MỤC IX.G - 6 TÌNH HUỐNG)
  // ===========================================================================
  console.log('\n--- KHỐI G: KIỂM THỬ TÌNH HUỐNG TIÊU CỰC (NEGATIVE TESTS) ---');
  
  // 1. Có brand nhưng không có nhu cầu mua
  {
    const res = await CentralBrainService.processChat({ message: 'Thương hiệu Apple được thành lập năm nào?', conversationId: 'test_g_1' });
    assert(res?.revealCatalog === false, `[G-1] "Thương hiệu Apple thành lập năm nào" -> Không kích hoạt Sales Engine (revealCatalog = false)`);
    assert(!/(?:để lại số điện thoại|chưa tìm thấy sản phẩm)/i.test(res?.reply || ''), `[G-1] Không báo thiếu sản phẩm Apple`);
  }

  // 2. Có modelCode nhưng chỉ hỏi kỹ thuật
  {
    const res = await CentralBrainService.processChat({ message: 'Laptop Dell Inspiron 3520 bị đơ chuột cảm ứng phải làm sao?', conversationId: 'test_g_2' });
    assert(res?.revealCatalog === false, `[G-2] "Dell Inspiron 3520 bị đơ chuột" -> Hỗ trợ kỹ thuật, không mở Cột 2`);
    assert(/(?:touchpad|chuột|cảm ứng|driver|cài đặt)/i.test(res?.reply || ''), `[G-2] Hướng dẫn khắc phục lỗi chuột cảm ứng`);
  }

  // 3. Có productName nhưng chỉ hỏi định nghĩa
  {
    const res = await CentralBrainService.processChat({ message: 'Máy in là gì và hoạt động ra sao?', conversationId: 'test_g_3' });
    assert(res?.revealCatalog === false, `[G-3] "Máy in là gì và hoạt động ra sao" -> Giải thích định nghĩa, không ép mua hàng`);
    assert(/(?:thiết bị|ngoại vi|văn bản|hình ảnh)/i.test(res?.reply || ''), `[G-3] Trả lời định nghĩa khoa học`);
  }

  // 4. Không có productName nhưng có nhu cầu mua quà
  {
    const res = await CentralBrainService.processChat({ message: 'Anh cần mua quà cho bạn gái.', conversationId: 'test_g_4' });
    assert(!/(?:sản phẩm \*\*qua cho ban gai\*\* chưa tìm thấy)/i.test(res?.reply || ''), `[G-4] Không bị trích xuất "quà cho bạn gái" thành tên sản phẩm lỗi`);
    assert(/(?:nước hoa|quà tặng|gợi ý|tư vấn|phù hợp)/i.test(res?.reply || ''), `[G-4] Đưa ra gợi ý quà tặng phù hợp`);
  }

  // 5. Context cũ có sản phẩm nhưng câu mới không liên quan
  {
    const convG5 = `test_conv_g5_${Date.now()}`;
    await CentralBrainService.processChat({ message: 'Laptop ThinkPad T14 giá bao nhiêu?', conversationId: convG5 });
    const res = await CentralBrainService.processChat({ message: 'Hôm nay trời có mưa không?', conversationId: convG5 });
    assert(res?.revealCatalog === false, `[G-5] Context cũ có ThinkPad nhưng câu mới hỏi mưa -> Cột 2 đóng`);
    assert(!/(?:thinkpad|laptop)/i.test(res?.reply || ''), `[G-5] Không bị dính ngữ cảnh ThinkPad khi hỏi thời tiết`);
  }

  // 6. Intent UNKNOWN
  {
    const res = await CentralBrainService.processChat({ message: 'Abcxyz 123456???', conversationId: 'test_g_6' });
    assert(res?.revealCatalog === false, `[G-6] Intent UNKNOWN "Abcxyz 123456???" -> Cột 2 đóng, không tự ý kích hoạt Sales`);
    assert(!res?.leadCreated, `[G-6] Intent UNKNOWN -> Không tạo Lead`);
  }

  // ===========================================================================
  // GROUP H: HOMOPHONES & DIACRITIC CONTRAST (8 CẶP TỪ)
  // ===========================================================================
  console.log('\n--- KHỐI H: TỪ ĐỒNG ÂM & DẤU THANH (8 CẶP TỪ) ---');
  const pairs = [
    { p1: 'Hôm nay trời mưa lớn quá', exp1: 'WEATHER_QUERY', p2: 'Tôi muốn mua máy in', exp2: 'BROAD_CATEGORY_INQUIRY' },
    { p1: 'Chúng tôi đang bàn kế hoạch', exp1: 'GENERAL_CONVERSATION', p2: 'Shop có bán máy đếm tiền không', exp2: ['PRODUCT_INQUIRY', 'SALES_CONSULTATION', 'BROAD_CATEGORY_INQUIRY'] },
    { p1: 'Máy in bị hỏng cần sửa', exp1: 'REPAIR_SERVICE', p2: 'Bên bạn có bán sữa chua không', exp2: 'PRODUCT_INQUIRY' },
    { p1: 'Bão số 3 đổ bộ miền Trung', exp1: 'WEATHER_QUERY', p2: 'Chính sách bảo hành thế nào', exp2: 'POLICY_INQUIRY' },
    { p1: 'Em có người yêu chưa', exp1: 'GENERAL_CONVERSATION', p2: 'Yêu cầu báo giá máy in', exp2: 'FORMAL_QUOTATION' },
    { p1: 'Anh cần mua quà tặng bạn gái', exp1: 'PRODUCT_PURCHASE', p2: 'Bạn cần hỗ trợ gì', exp2: 'GENERAL_CONVERSATION' },
    { p1: 'Mời anh uống một tách trà', exp1: 'GENERAL_CONVERSATION', p2: 'Chính sách đổi trả hàng trong 7 ngày', exp2: 'POLICY_INQUIRY' },
    { p1: 'Tìm kiếm thông tin trên mạng', exp1: 'GENERAL_CONVERSATION', p2: 'Tìm mua laptop Dell', exp2: 'PRODUCT_PURCHASE' }
  ];

  const checkMatch = (actual, exp) => {
    if (Array.isArray(exp)) {
      return exp.includes(actual.primaryIntent) || exp.includes(actual.intentGroup);
    }
    return actual.primaryIntent === exp || actual.intentGroup === exp;
  };

  for (const pair of pairs) {
    const r1 = IntentEngine.analyzeIntent(pair.p1);
    const r2 = IntentEngine.analyzeIntent(pair.p2);

    assert(checkMatch(r1, pair.exp1), `[H] "${pair.p1}" -> Intent đúng: ${JSON.stringify(pair.exp1)} (thực tế: ${r1.primaryIntent})`);
    assert(checkMatch(r2, pair.exp2), `[H] "${pair.p2}" -> Intent đúng: ${JSON.stringify(pair.exp2)} (thực tế: ${r2.primaryIntent})`);
  }

  // ===========================================================================
  // TỔNG KẾT KẾT QUẢ
  // ===========================================================================
  console.log('\n================================================================');
  console.log(`🏁 TỔNG KẾT KẾT QUẢ KIỂM THỬ: ${passedTests}/${totalTests} PASS (${((passedTests / totalTests) * 100).toFixed(1)}%)`);
  if (failedTests > 0) {
    console.error(`⚠️ Có ${failedTests} bài kiểm thử thất bại!`);
  } else {
    console.log('🎉 TẤT CẢ CÁC BÀI KIỂM THỬ ĐÃ ĐẠT CHUẨN XUẤT SẮC 100%!');
  }
  console.log('================================================================\n');

  process.exit(failedTests > 0 ? 1 : 0);
}

runSuite().catch(err => {
  console.error('Lỗi thực thi test suite:', err);
  process.exit(1);
});
