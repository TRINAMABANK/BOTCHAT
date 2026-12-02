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

import { callGemini } from '../../geminiService.js';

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
   * G14 Multi-Branch System 2 Deliberation (Tree-of-Thought via LLM with deterministic branch scoring fallback)
   */
  static async deliberateAsync(message = '', context = {}, { useLlm = true } = {}) {
    const base = this.deliberate(message, context);
    const raw = (message || '').trim();
    if (!raw || (!base.activeSystem2 && !context.forceSystem2)) {
      return {
        ...base,
        mode: 'FAST_SYSTEM1',
        branches: [],
        selectedBranch: null
      };
    }

    const activeProd = context.activeProductContext || context.selectedProduct || null;
    const customerProfile = context.customerProfile || null;

    // Deterministic 3-branch candidates (used both standalone offline and as prior for LLM synthesis)
    const fallbackBranches = [
      {
        id: 'BRANCH_VALUE_TCO',
        angle: 'Bảo vệ giá trị & TCO (chống tiền giả / độ bền / bảo hành)',
        draftApproach: `${base.strategicGuidance?.valueStrategy || ''} Nhấn mạnh bảo hành 24 tháng và hậu mãi tận nơi.`,
        conversionScore: /(đắt|giá cao|bớt|giảm giá)/i.test(raw) ? 0.91 : 0.78,
        hallucinationRisk: 0.05
      },
      {
        id: 'BRANCH_DIRECT_EXECUTIVE',
        angle: 'Đi thẳng thông số, giá thật SQLite & chốt lịch/SĐT',
        draftApproach: 'Trả lời gọn, minh bạch giá catalog + VAT 10%, gợi ý bước tiếp theo rõ ràng.',
        conversionScore: customerProfile?.style_preference === 'DIRECT_NET' || customerProfile?.style_preference === 'CONCISE_EXECUTIVE' ? 0.93 : 0.76,
        hallucinationRisk: 0.03
      },
      {
        id: 'BRANCH_TECHNICAL_EMPATHY',
        angle: 'Chẩn đoán kỹ thuật & đồng cảm nỗi đau khách hàng',
        draftApproach: 'Khoanh vùng vấn đề thực tế trước khi bán, không chèo kéo thô thiển.',
        conversionScore: /(lỗi|hỏng|sửa|kẹt|chậm|nóng|so sánh|ngân hàng)/i.test(raw) ? 0.92 : 0.72,
        hallucinationRisk: 0.04
      }
    ];

    if (useLlm) {
      try {
        const prompt = `Bạn là lõi Tư duy Chậm System 2 (G14 Tree-of-Thought) của TRÍ AI (Sáng lập: Anh Quang Nhựt Trí).
Câu hỏi khách hàng: "${raw}"
Sản phẩm đang xét: ${activeProd ? `${activeProd.name} (${activeProd.price ? activeProd.price.toLocaleString('vi-VN') + 'đ' : 'Liên hệ'})` : 'Chưa chỉ định cụ thể'}
Hồ sơ phong cách khách: ${customerProfile?.style_preference || 'WARM_CONSULTATIVE'}

Hãy sinh 3 nhánh tư duy (branches) khác nhau, tự chấm điểm xác suất chốt đơn (0-1) và rủi ro bịa thông tin (0-1), rồi chọn nhánh thắng cuộc.
Trả về JSON duy nhất:
{
  "underlyingMotivation": "...",
  "selectedBranchId": "BRANCH_1",
  "recommendedTone": "...",
  "branches": [
    { "id": "BRANCH_1", "angle": "...", "draftApproach": "...", "conversionScore": 0.9, "hallucinationRisk": 0.05 },
    { "id": "BRANCH_2", "angle": "...", "draftApproach": "...", "conversionScore": 0.8, "hallucinationRisk": 0.08 },
    { "id": "BRANCH_3", "angle": "...", "draftApproach": "...", "conversionScore": 0.75, "hallucinationRisk": 0.04 }
  ]
}`;
        const rawJson = await callGemini(prompt, {
          apiKey: process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY,
          temperature: 0.25,
          maxOutputTokens: 700,
          jsonMode: true
        });
        if (rawJson) {
          const clean = rawJson.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
          const parsed = JSON.parse(clean);
          const branches = Array.isArray(parsed.branches) && parsed.branches.length > 0 ? parsed.branches : fallbackBranches;
          const winner = branches.find((b) => b.id === parsed.selectedBranchId)
            || [...branches].sort((a, b) => (b.conversionScore - b.hallucinationRisk) - (a.conversionScore - a.hallucinationRisk))[0];
          return {
            ...base,
            activeSystem2: true,
            mode: 'LLM_TREE_OF_THOUGHT',
            branches,
            selectedBranch: winner,
            strategicGuidance: {
              ...base.strategicGuidance,
              underlyingMotivation: parsed.underlyingMotivation || base.strategicGuidance?.underlyingMotivation,
              recommendedTone: parsed.recommendedTone || base.strategicGuidance?.recommendedTone,
              selectedApproach: winner?.draftApproach || ''
            }
          };
        }
      } catch {
        // Safe fallback to deterministic multi-branch scoring below
      }
    }

    const sorted = [...fallbackBranches].sort(
      (a, b) => (b.conversionScore - b.hallucinationRisk) - (a.conversionScore - a.hallucinationRisk)
    );
    return {
      ...base,
      activeSystem2: true,
      mode: 'HEURISTIC_MULTI_BRANCH',
      branches: sorted,
      selectedBranch: sorted[0],
      strategicGuidance: {
        ...base.strategicGuidance,
        selectedApproach: sorted[0]?.draftApproach || ''
      }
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
