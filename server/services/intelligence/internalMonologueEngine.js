/**
 * TRÍ AI TRANSCENDENT THINKING CORE – INTERNAL MONOLOGUE ENGINE (SYSTEM 2 THINKING)
 * 
 * Chủ dự án & Nhà sáng lập: Anh Quang Nhựt Trí (1982 | Hotline: 0982441446 | quangnhuttri.com)
 * Triết lý: THINK → VERIFY → CONTROL → DECIDE → RESPOND
 * 
 * Capabilities:
 * 1. System 2 Deliberative Thinking (Tư duy Chậm & Tự vấn sâu trước khi phát ngôn).
 * 2. Underlying Motivation Identification (Bóc tách nhu cầu và nỗi đau thật sự dưới câu chữ).
 * 3. Win-Win Value Optimization (Tối đa hóa giá trị cho khách hàng & bảo vệ lợi ích cho Anh Trí).
 * 4. Adversarial Self-Challenge (Tự vấn rủi ro, dự đoán các tình huống phản đối của khách).
 * 5. Thought Reflection Telemetry (Ghi nhận vết tư duy nhận thức phục vụ kiểm toán nội bộ).
 */

export class InternalMonologueEngine {
  /**
   * Evaluates if a query requires System 2 deliberative contemplation
   * @param {string} message 
   * @param {Object} context 
   * @returns {boolean}
   */
  static requiresDeepContemplation(message = '', context = {}) {
    const raw = (message || '').trim().toLowerCase();
    
    // Fast path: Simple greetings, single word confirmations, basic weather queries bypass heavy monologue
    if (/^(hi|hello|chào|chao|alo|ok|oke|okie|cảm ơn|cam on|tạm biệt|bye)$/i.test(raw)) {
      return false;
    }

    // Heavy System 2 triggers: High value sales, objections, strategic questions, complex technical problems, business consulting
    const isHighStakesInquiry = /(giá cao|đắt quá|chê đắt|bớt đi|giảm giá|tư vấn.*(cho|mua|bán)|chi phí|ngân sách|văn phòng.*(người|máy)|giải pháp|tối ưu|so sánh|nguyên nhân|tại sao|chiến lược|lập kế hoạch|hợp đồng|đầu tư)/i.test(raw);
    const isMultiStepGoal = raw.split(/\s+/).length >= 6;
    const hasActiveProduct = Boolean(context.activeProductContext || context.selectedProduct);

    return isHighStakesInquiry || (isMultiStepGoal && hasActiveProduct);
  }

  /**
   * Runs the 4-step System 2 Deliberation Loop
   * @param {string} message 
   * @param {Object} context 
   * @returns {Object} Thought Profile with synthesized guidance
   */
  static deliberate(message = '', context = {}) {
    const raw = (message || '').trim();
    const lower = raw.toLowerCase();

    if (!this.requiresDeepContemplation(raw, context)) {
      return {
        activeSystem2: false,
        thoughtStream: null,
        strategicGuidance: null
      };
    }

    const activeProd = context.activeProductContext || context.selectedProduct;
    const prodName = activeProd ? (activeProd.name || activeProd.product_name || 'Thiết bị') : 'Giải pháp';

    // 1. Step A: Bóc tách động cơ thật sự (Identify Underlying Motivation)
    let underlyingMotivation = 'Khách hàng đang tìm kiếm giải pháp tối ưu, an toàn và đáng tin cậy về mặt công năng sử dụng.';
    if (/(đắt|giá cao|bớt|giảm giá|chát)/i.test(lower)) {
      underlyingMotivation = 'Khách hàng không nhất thiết thiếu tiền, mà họ đang lo sợ "bị mua hớ" hoặc chưa nhìn thấy giá trị tương xứng với số tiền bỏ ra.';
    } else if (/(văn phòng|công ty|doanh nghiệp|\d+\s*(?:người|nhân sự|nhân viên))/i.test(lower)) {
      underlyingMotivation = 'Khách hàng đang đại diện cho tổ chức, họ quan tâm đến tính ổn định lâu dài, không bị gián đoạn công việc và dễ bảo trì.';
    } else if (/(lỗi|hỏng|sửa|kẹt|chậm|nóng)/i.test(lower)) {
      underlyingMotivation = 'Khách hàng đang trong trạng thái sốt ruột và ức chế do công việc bị ngưng trệ; họ cần sự đồng cảm và giải pháp khắc phục dứt điểm tức thì.';
    }

    // 2. Step B: Tối ưu hóa giá trị đôi bên (Win-Win Value & Margin Protection)
    let valueStrategy = 'Đưa ra đề xuất toàn diện, tập trung vào độ bền, dịch vụ hậu mãi và sự an tâm tuyệt đối.';
    if (/(đắt|giá cao|bớt|giảm giá)/i.test(lower)) {
      valueStrategy = 'Tuyệt đối không giảm giá thô thiển làm mất vị thế và biên lợi nhuận của Anh Trí; thay vào đó giải thích bài toán tổng chi phí sở hữu (TCO) và giá trị của chế độ bảo hành 1 đổi 1.';
    } else if (/(văn phòng|công ty)/i.test(lower)) {
      valueStrategy = 'Tư vấn cấu hình có dư tải 20-30% để đáp ứng tăng trưởng nhân sự của khách hàng trong 2 năm tới, đồng thời giới thiệu vật tư chính hãng tiêu chuẩn.';
    }

    // 3. Step C: Tự phản biện rủi ro (Adversarial Pre-Mortem / Risk Assessment)
    let riskPreMortem = 'Rủi ro khách hàng so sánh với các đơn vị bán hàng trôi nổi giá rẻ trên thị trường.';
    if (lower.includes('bảo hành') || lower.includes('đổi trả')) {
      riskPreMortem = 'Rủi ro khách hàng lo ngại về thủ tục bảo hành phức tạp; cần khẳng định cam kết tiếp nhận bảo hành nhanh chóng của shop.';
    }

    // 4. Step D: Tổng hợp định hướng chiến lược phản hồi (Strategic Synthesis)
    const strategicGuidance = {
      underlyingMotivation,
      valueStrategy,
      riskPreMortem,
      recommendedTone: 'Chuyên gia cố vấn cấp cao (Senior Advisor) – thấu hiểu, tự tin, đĩnh đạc và mang lại sự an tâm tuyệt đối',
      anticipatedNextNeed: this.predictNextNeed(lower, activeProd)
    };

    const thoughtStream = [
      `[TƯ DUY TỰ VẤN 1 - Nhu cầu ngầm]: ${underlyingMotivation}`,
      `[TƯ DUY TỰ VẤN 2 - Chiến lược giá trị]: ${valueStrategy}`,
      `[TƯ DUY TỰ VẤN 3 - Quản trị rủi ro]: ${riskPreMortem}`,
      `[TƯ DUY TỰ VẤN 4 - Bước đi tiếp theo]: Khách có khả năng cao sẽ cần đến: ${strategicGuidance.anticipatedNextNeed}`
    ];

    return {
      activeSystem2: true,
      timestamp: new Date().toISOString(),
      thoughtStream,
      strategicGuidance
    };
  }

  /**
   * Helper: Predict the user's next logical requirement
   */
  static predictNextNeed(query = '', activeProd = null) {
    if (query.includes('máy in')) {
      return 'Vật tư mực in dự phòng, giải pháp kết nối mạng LAN/Wifi cho nhiều người dùng và chi phí bảo trì trang in.';
    }
    if (query.includes('máy đếm tiền')) {
      return 'Chính sách cập nhật phần mềm bắt tiền giả mới, linh kiện bánh xe cao su thay thế và bảo dưỡng định kỳ.';
    }
    if (query.includes('laptop') || query.includes('máy tính')) {
      return 'Gói nâng cấp RAM/SSD, bản quyền phần mềm văn phòng và chính sách hỗ trợ kỹ thuật tận nơi.';
    }
    return 'Quy trình giao hàng, hóa đơn VAT hợp lệ và điều khoản bảo hành hỗ trợ kỹ thuật.';
  }
}

export default InternalMonologueEngine;
