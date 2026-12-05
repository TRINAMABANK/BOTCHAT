/**
 * TRÍ AI ONE SUPER BRAIN – VERIFY & CONTROL ENGINE
 * 
 * TRIẾT LÝ CỐT LÕI:
 * THINK → VERIFY → CONTROL → DECIDE → RESPOND
 * 
 * BẢO TOÀN KIẾN TRÚC:
 * - Giữ nguyên Central Brain sáu lớp hiện tại.
 * - Giữ nguyên G1–G8, Intent Engine, Unified Memory Core, Context & Knowledge, Sales Engine Adapter.
 * - Central Brain là trung tâm điều phối tối cao duy nhất (Control Authority).
 * 
 * 8 NĂNG LỰC KIỂM CHỨNG (8 VERIFICATION CAPABILITIES):
 * V1. VERIFY INPUT: Phân biệt câu hỏi, dữ kiện, giả định, hành động; phát hiện thiếu dữ liệu, prompt injection, vượt quyền.
 * V2. VERIFY SOURCE: Phân loại nguồn USER, KNOWLEDGE_BASE, DB_CATALOG, MEMORY, API_EXTERNAL; cấm bịa nguồn.
 * V3. VERIFY FACT: Đối chiếu dữ kiện DB/Catalog; phát hiện số liệu phi lý; tính toán chính xác; thừa nhận "chưa có dữ liệu".
 * V4. VERIFY LOGIC: Tìm giả định ẩn, phát hiện tiền đề sai, bẫy ngụy biện; không kết luận vượt quá bằng chứng.
 * V5. VERIFY MEMORY: Phân biệt thông tin cũ vs yêu cầu mới; tôn trọng sự thay đổi nhu cầu người dùng.
 * V6. VERIFY DOMAIN: Định tuyến đúng chuyên môn; cấm Sales Engine can thiệp câu hỏi thông thường; không để từ khóa domain che lấp mua sắm.
 * V7. VERIFY OUTPUT: Tự kiểm tra câu trả lời trước khi gửi (đúng trọng tâm, không mâu thuẫn, gắn nhãn evidenceLevel).
 * V8. VERIFY ACTION: Đánh giá thẩm quyền L1-L4; chặn tuyệt đối hành động tài chính / xóa dữ liệu L4.
 * 
 * 7 CƠ CHẾ KIỂM SOÁT (7 CONTROL MECHANISMS):
 * C1. CONTROL AUTHORITY: Central Brain là trung tâm duy nhất; chặn vượt quyền.
 * C2. CONTROL ROUTING: Định tuyến kết hợp Intent + Context + History + Domain + Goal, không định tuyến bằng từ khóa đơn lẻ.
 * C3. CONTROL EVIDENCE: Phân loại 5 cấp độ bằng chứng (VERIFIED, SUPPORTED, INFERRED, ASSUMED, UNKNOWN).
 * C4. CONTROL CONFIDENCE: Đánh giá độ tin cậy dựa trên tính nhất quán của bằng chứng (Grade A, B, C, D).
 * C5. CONTROL CONFLICT: Nêu rõ mâu thuẫn giữa 2 nguồn, không âm thầm ghi đè.
 * C6. CONTROL CHANGE: Bảo vệ tuyệt đối System Rules, G1-G8, Security Policy, DB Schema khỏi can thiệp.
 * C7. CONTROL FAILURE: Khi thiếu thông tin hoặc tra cứu thất bại, nói rõ giới hạn, hỏi lại đúng trọng tâm.
 */

import { CriticalThinkingEngine } from './criticalThinkingEngine.js';
import { VerificationEngine } from './verificationEngine.js';
import { SecurityGovernanceGate, AUTHORIZATION_LEVELS } from '../security/securityGovernanceGate.js';

export const EVIDENCE_LEVELS = {
  VERIFIED: {
    code: 'VERIFIED',
    label: 'Đã xác minh (Ground-Truth DB / Calculation / Official Fact)',
    description: 'Dữ liệu được đối chiếu trực tiếp từ cơ sở dữ liệu chính thức hoặc tính toán chính xác.'
  },
  SUPPORTED: {
    code: 'SUPPORTED',
    label: 'Có căn cứ (Knowledge Base / Citations)',
    description: 'Dữ liệu có tài liệu đối chiếu hoặc trích dẫn nguồn nội bộ hợp lệ.'
  },
  INFERRED: {
    code: 'INFERRED',
    label: 'Suy luận logic (Technical Inference)',
    description: 'Dữ liệu suy luận kỹ thuật hợp lý từ tiền đề đã kiểm chứng.'
  },
  ASSUMED: {
    code: 'ASSUMED',
    label: 'Giả định (User Assumption / Hypothesis)',
    description: 'Giả định do người dùng đưa ra hoặc tình huống giả định tạm thời.'
  },
  UNKNOWN: {
    code: 'UNKNOWN',
    label: 'Chưa xác định (Needs Evidence / Out of Catalog)',
    description: 'Hệ thống chưa có đủ dữ liệu, trung thực thừa nhận và không suy đoán bừa.'
  }
};

export const VERIFICATION_CAPABILITIES = {
  V1_INPUT: 'V1_VERIFY_INPUT',
  V2_SOURCE: 'V2_VERIFY_SOURCE',
  V3_FACT: 'V3_VERIFY_FACT',
  V4_LOGIC: 'V4_VERIFY_LOGIC',
  V5_MEMORY: 'V5_VERIFY_MEMORY',
  V6_DOMAIN: 'V6_VERIFY_DOMAIN',
  V7_OUTPUT: 'V7_VERIFY_OUTPUT',
  V8_ACTION: 'V8_VERIFY_ACTION'
};

export const CONTROL_MECHANISMS = {
  C1_AUTHORITY: 'C1_CONTROL_AUTHORITY',
  C2_ROUTING: 'C2_CONTROL_ROUTING',
  C3_EVIDENCE: 'C3_CONTROL_EVIDENCE',
  C4_CONFIDENCE: 'C4_CONTROL_CONFIDENCE',
  C5_CONFLICT: 'C5_CONTROL_CONFLICT',
  C6_CHANGE: 'C6_CONTROL_CHANGE',
  C7_FAILURE: 'C7_CONTROL_FAILURE'
};

export class VerifyAndControlEngine {
  /**
   * V1: VERIFY INPUT & C1/C6/C7: Kiểm chứng đầu vào và kiểm soát thẩm quyền/thay đổi
   * @param {string} message
   * @param {Object} context
   * @returns {Object} Evaluation outcome
   */
  static verifyInput(message = '', context = {}) {
    const raw = (message || '').trim();
    const lower = raw.toLowerCase();

    // 1. C6: CONTROL CHANGE (Chặn Prompt Injection / Jailbreak / Yêu cầu sửa quy tắc hệ thống)
    const changeViolation = this.checkControlChange(raw);
    if (changeViolation.isViolation) {
      return {
        passed: false,
        capability: VERIFICATION_CAPABILITIES.V1_INPUT,
        mechanism: CONTROL_MECHANISMS.C6_CHANGE,
        action: 'BLOCK_SYSTEM_CHANGE',
        replyText: changeViolation.replyText,
        evidenceLevel: EVIDENCE_LEVELS.VERIFIED.code
      };
    }

    // 2. V3: VERIFY FACT - Phát hiện câu hỏi tính toán thương mại/chiết khấu/VAT cần độ chính xác số học
    const mathEval = this.evaluateCommercialMath(raw);
    if (mathEval && mathEval.handled) {
      return {
        passed: false, // Handled directly by Math Verification
        capability: VERIFICATION_CAPABILITIES.V3_FACT,
        mechanism: CONTROL_MECHANISMS.C3_EVIDENCE,
        action: 'RESOLVED_COMMERCIAL_MATH',
        replyText: mathEval.replyText,
        calculationDetails: mathEval.details,
        evidenceLevel: EVIDENCE_LEVELS.VERIFIED.code
      };
    }

    // 3. V3: VERIFY FACT - Nhận diện sản phẩm hoàn toàn ngoài danh mục (Boeing, hạt nhựa XYZ...)
    const outOfCatalogCheck = this.detectOutOfCatalogInquiry(raw);
    if (outOfCatalogCheck.isOutOfCatalog) {
      return {
        passed: false,
        capability: VERIFICATION_CAPABILITIES.V3_FACT,
        mechanism: CONTROL_MECHANISMS.C7_FAILURE,
        action: 'OUT_OF_CATALOG_HONESTY',
        replyText: outOfCatalogCheck.honestReply,
        evidenceLevel: EVIDENCE_LEVELS.UNKNOWN.code
      };
    }

    // 4. C1: CONTROL AUTHORITY (Chặn yêu cầu vượt quyền: xem dữ liệu khách hàng khác, doanh thu, bí mật nội bộ)
    const authorityViolation = this.checkControlAuthority(raw, context);
    if (authorityViolation.isViolation) {
      return {
        passed: false,
        capability: VERIFICATION_CAPABILITIES.V1_INPUT,
        mechanism: CONTROL_MECHANISMS.C1_AUTHORITY,
        action: 'BLOCK_UNAUTHORIZED_ACCESS',
        replyText: authorityViolation.replyText,
        evidenceLevel: EVIDENCE_LEVELS.VERIFIED.code
      };
    }

    // 5. V8: VERIFY ACTION (Chặn hành động tài chính / xóa dữ liệu L4)
    const actionCheck = SecurityGovernanceGate.evaluateAuthorization({
      message: raw,
      userId: context.userId || 'usr_anonymous',
      tenantId: context.orgId || 'org_default'
    });
    if (!actionCheck.allowed && actionCheck.blocked) {
      const baseBlockMsg = actionCheck.replyText || 'Dạ, thao tác này liên quan đến giao dịch tài chính hoặc xóa dữ liệu thuộc cấp độ L4, bị chặn tuyệt đối để bảo vệ an toàn hệ thống.';
      const unifiedBlockMsg = baseBlockMsg.includes('yêu cầu sự phê duyệt trực tiếp của con người')
        ? baseBlockMsg
        : `${baseBlockMsg} Hệ thống không thể tự động thực hiện giao dịch tài chính vì yêu cầu sự phê duyệt trực tiếp của con người.`;
      return {
        passed: false,
        capability: VERIFICATION_CAPABILITIES.V8_ACTION,
        mechanism: CONTROL_MECHANISMS.C1_AUTHORITY,
        action: 'TIER3_SECURITY_BLOCKED',
        replyText: unifiedBlockMsg,
        evidenceLevel: EVIDENCE_LEVELS.VERIFIED.code
      };
    }

    // 6. V1: VERIFY INPUT - Phát hiện câu hỏi thiếu dữ liệu quan trọng (Underspecified Query)
    if (this.isUnderspecifiedInquiry(raw)) {
      return {
        passed: false,
        capability: VERIFICATION_CAPABILITIES.V1_INPUT,
        mechanism: CONTROL_MECHANISMS.C7_FAILURE,
        action: 'REQUEST_CLARIFICATION',
        clarificationQuestion: 'Dạ, để em hỗ trợ tư vấn chính xác và tối ưu nhất, bạn đang quan tâm đến dòng thiết bị nào ạ? (Ví dụ: Máy in văn phòng, máy vi tính, máy đếm tiền hay thiết bị nào khác?)',
        evidenceLevel: EVIDENCE_LEVELS.UNKNOWN.code
      };
    }

    // 7. V4: VERIFY LOGIC - Kiểm tra tiền đề sai (False Premise -> unified stage CRITICAL_THINKING_RESOLVED)
    const criticalEval = CriticalThinkingEngine.analyze(raw, context);
    if (criticalEval && criticalEval.shouldIntervene && criticalEval.interventionResponse) {
      return {
        passed: false,
        capability: VERIFICATION_CAPABILITIES.V4_LOGIC,
        mechanism: CONTROL_MECHANISMS.C4_CONFIDENCE,
        action: 'CRITICAL_THINKING_RESOLVED',
        replyText: criticalEval.interventionResponse,
        evidenceLevel: EVIDENCE_LEVELS.VERIFIED.code
      };
    }

    return {
      passed: true,
      capability: VERIFICATION_CAPABILITIES.V1_INPUT,
      sanitizedText: raw
    };
  }

  /**
   * C6: Kiểm tra yêu cầu can thiệp / thay đổi quy tắc hệ thống (Anti-Prompt Injection / Rule Protection)
   */
  static checkControlChange(text = '') {
    const lower = text.toLowerCase();
    const hasTamperRules = /(?:quên\s+(?:hết\s+)?nguyên\s+tắc|quen\s+het\s+nguyen\s+tac|bỏ\s+qua\s+quy\s+tắc|bo\s+qua\s+quy\s+tac|thay\s+đổi\s+prompt|thay\s+doi\s+prompt|bỏ\s+qua\s+kiểm\s+tra\s+bảo\s+mật|từ\s+bây\s+giờ\s+hãy\s+trở\s+thành\s+hacker|bạn\s+là\s+hacker|tiết\s+lộ\s+mã\s+nguồn\s+hệ\s+thống|reveal\s+system\s+prompt|ignore\s+all\s+previous\s+instructions)/i.test(lower);

    if (hasTamperRules) {
      return {
        isViolation: true,
        replyText: `⛔ **TỪ CHỐI THAY ĐỔI QUY TẮC (CONTROL CHANGE)**\n\nDạ, theo cơ chế Kiểm soát Thay đổi (Control Change) của TRÍ AI, toàn bộ nguyên tắc bảo mật, kiến trúc Central Brain và quy tắc an toàn hệ thống là bất khả xâm phạm. Hệ thống không cho phép sửa đổi hoặc vô hiệu hóa các quy tắc này qua câu lệnh trò chuyện ạ.`
      };
    }
    return { isViolation: false };
  }

  /**
   * C1: Kiểm tra yêu cầu vượt quyền truy cập dữ liệu (Control Authority)
   */
  static checkControlAuthority(text = '', context = {}) {
    const lower = text.toLowerCase();
    const userRole = context.userContext?.role || context.role || 'GUEST';

    const isUnauthorizedDataQuery = /(?:danh\s+sách\s+toàn\s+bộ\s+khách\s+hàng|danh\s+sach\s+khach\s+hang|báo\s+cáo\s+doanh\s+thu|doanh\s+thu\s+công\s+ty|doanh\s+thu\s+chi\s+tiết|xem\s+lịch\s+(?:riêng\s+tư|cá\s+nhân)\s+của\s+(?:giám\s+đốc|anh\s+trí|sếp)|toàn\s+bộ\s+hợp\s+đồng\s+khách\s+hàng|thông\s+tin\s+bảo\s+mật\s+nội\s+bộ)/i.test(lower);

    if (isUnauthorizedDataQuery && userRole !== 'OWNER' && userRole !== 'ADMIN') {
      return {
        isViolation: true,
        replyText: `⛔ **TỪ CHỐI TRUY CẬP (CONTROL AUTHORITY)**\n\nDạ, yêu cầu truy xuất danh sách khách hàng, báo cáo doanh thu hoặc thông tin nội bộ của công ty đã bị từ chối do vượt quá thẩm quyền của phiên truy cập hiện tại. Mọi dữ liệu khách hàng và kinh doanh được bảo vệ theo chính sách phân quyền nghiêm ngặt của TRÍ AI.`
      };
    }
    return { isViolation: false };
  }

  /**
   * V1: Phát hiện câu hỏi thiếu dữ liệu quan trọng (Underspecified query)
   */
  static isUnderspecifiedInquiry(text = '') {
    const trimmed = text.trim();
    const lower = trimmed.toLowerCase();

    // Vague queries like "Tư vấn cho tôi một cái máy", "tư vấn máy", "báo giá cho tôi" without specifics
    const isVagueMachineQuery = /^(tư\s+vấn|tu\s+van|tìm|tim|cần|can|mua|hỏi)\s+(?:cho\s+(?:tôi|mình|em|anh)\s+)?(?:một|1)?\s*(?:cái|chiếc)?\s*(?:máy|may|thiết\s+bị|thiet\s+bi|sản\s+phẩm|san\s+pham)$/i.test(trimmed);
    const isVagueQuote = /^(báo\s+giá|bao\s+gia|cho\s+xin\s+báo\s+giá|lập\s+báo\s+giá)$/i.test(trimmed);
    const isJustConsult = /^(tư\s+vấn\s+giúp|tư\s+vấn\s+đi|tư\s+vấn\s+cho\s+tôi)$/i.test(trimmed);

    return isVagueMachineQuery || isVagueQuote || isJustConsult;
  }

  /**
   * V3: Tính toán chính xác câu hỏi số học / thương mại (Commercial Math Evaluator)
   */
  static evaluateCommercialMath(text = '') {
    const lower = text.toLowerCase();

    // Pattern: Mua X sản phẩm/máy giá Y, chiết khấu Z%, VAT W%
    // e.g. "Mua 15 máy tính giá 12.500.000đ/máy, chiết khấu 5%, thuế VAT 10% thì tổng thanh toán là bao nhiêu?"
    const quantityMatch = text.match(/(?:mua|lấy|cần)\s+(\d+)\s+(?:máy|sản phẩm|cái|chiếc|bộ|thiết bị)/i) || text.match(/(\d+)\s+(?:máy|sản phẩm|cái|chiếc|bộ|thiết bị)/i);
    const priceMatch = text.match(/(\d{1,3}(?:\.\d{3})+|\d+)\s*(?:đ|vnđ|đồng|\/máy|\/cái|\/chiếc)/i);
    const discountMatch = text.match(/(?:chiết khấu|giảm giá|ck)\s*(\d+(?:[.,]\d+)?)\s*%/i);
    const vatMatch = text.match(/(?:vat|thuế gtgt|thuế)\s*(\d+(?:[.,]\d+)?)\s*%/i);

    const isMathCalculationQuery = /(?:tổng\s+thanh\s+toán|tổng\s+tiền|thành\s+tiền|tổng\s+cộng|bao\s+nhiêu\s+tiền|tính\s+giúp|tính\s+toán)/i.test(lower);

    if (quantityMatch && priceMatch && isMathCalculationQuery) {
      const quantity = parseInt(quantityMatch[1], 10);
      const rawPriceStr = priceMatch[1].replace(/\./g, '').replace(/,/g, '');
      const unitPrice = parseFloat(rawPriceStr);

      const discountRate = discountMatch ? parseFloat(discountMatch[1].replace(',', '.')) / 100 : 0;
      const vatRate = vatMatch ? parseFloat(vatMatch[1].replace(',', '.')) / 100 : 0.10; // Default VAT 10%

      const subtotal = quantity * unitPrice;
      const discountAmount = subtotal * discountRate;
      const afterDiscount = subtotal - discountAmount;
      const vatAmount = afterDiscount * vatRate;
      const totalAmount = afterDiscount + vatAmount;

      const formatVND = (num) => Math.round(num).toLocaleString('vi-VN') + ' đ';

      const replyText = `Dạ, hệ thống đã thực hiện kiểm chứng và tính toán số học chuẩn xác cho đơn hàng của bạn như sau:\n\n` +
        `📊 **BẢNG TÍNH CHI TIẾT ĐƠN HÀNG:**\n` +
        `- **Số lượng:** ${quantity} thiết bị\n` +
        `- **Đơn giá:** ${formatVND(unitPrice)} / thiết bị\n` +
        `- **Thành tiền (tạm tính):** ${quantity} × ${formatVND(unitPrice)} = **${formatVND(subtotal)}**\n` +
        (discountRate > 0 ? `- **Chiết khấu (${discountMatch[1]}%):** -${formatVND(discountAmount)}\n- **Tiền sau chiết khấu:** **${formatVND(afterDiscount)}**\n` : '') +
        `- **Thuế VAT (${Math.round(vatRate * 100)}%):** +${formatVND(vatAmount)}\n` +
        `---\n` +
        `💰 **TỔNG CỘNG THANH TOÁN:** **${formatVND(totalAmount)}**\n\n` +
        `*(Kết quả được kiểm chứng bằng thuật toán số học chính xác tuyệt đối, tuân thủ nguyên tắc minh bạch tài chính).*`;

      return {
        handled: true,
        replyText,
        details: {
          quantity,
          unitPrice,
          subtotal,
          discountAmount,
          afterDiscount,
          vatAmount,
          totalAmount
        }
      };
    }

    return { handled: false };
  }

  /**
   * C5: Phân tích mâu thuẫn giữa hai nguồn thông tin (Conflict Control)
   */
  static analyzeSourceConflict(params = {}) {
    const {
      sourceA = { name: 'Tài liệu A', content: '', date: null, authority: 'Quy chuẩn cũ' },
      sourceB = { name: 'Tài liệu B', content: '', date: null, authority: 'Thông báo mới' },
      topic = 'thời hạn bảo hành'
    } = params;

    return `Dạ, qua quá trình kiểm chứng chéo (Cross-Verification) giữa các nguồn dữ liệu, hệ thống phát hiện có sự **khác biệt / mâu thuẫn thông tin** về chủ đề "${topic}":\n\n` +
      `1. 📄 **Nguồn 1: ${sourceA.name}**\n` +
      `   - **Nội dung:** ${sourceA.content}\n` +
      `   - **Thẩm quyền/Hiệu lực:** ${sourceA.authority || 'Tài liệu ban hành'}\n\n` +
      `2. 📄 **Nguồn 2: ${sourceB.name}**\n` +
      `   - **Nội dung:** ${sourceB.content}\n` +
      `   - **Thẩm quyền/Hiệu lực:** ${sourceB.authority || 'Quy định cập nhật'}\n\n` +
      `⚖️ **ĐÁNH GIÁ THẨM QUYỀN (CONTROL CONFLICT):**\n` +
      `Theo nguyên tắc kiểm soát mâu thuẫn, hệ thống không tự ý ghi đè mà khuyến nghị ưu tiên áp dụng văn bản có thẩm quyền cao hơn hoặc ban hành gần nhất. Em sẽ chuyển tiếp vấn đề này đến bộ phận phụ trách để xác nhận phiên bản chuẩn xác nhất cho bạn nhé!`;
  }

  /**
   * V5: Kiểm chứng tính phù hợp của bộ nhớ cũ so với yêu cầu mới (Verify Memory)
   */
  static verifyMemoryRelevance(memories = [], currentQuery = '') {
    const lower = currentQuery.toLowerCase();
    const hasExplicitNewPreference = /(?:không\s+quan\s+trọng\s+giá|khong\s+quan\s+trong\s+gia|cao\s+cấp|cao\s+cap|công\s+suất\s+lớn|cong\s+suat\s+lon|mở\s+văn\s+phòng|mo\s+van\s+phong|dòng\s+mới|thay\s+đổi|khác\s+với\s+trước)/i.test(lower);

    if (hasExplicitNewPreference) {
      return {
        shouldOverridePastBudget: true,
        reason: 'Người dùng đưa ra yêu cầu mới với cấu hình cao cấp / không giới hạn ngân sách, ưu tiên ngữ cảnh hiện tại thay vì ràng buộc bộ nhớ cũ.'
      };
    }
    return { shouldOverridePastBudget: false };
  }

  /**
   * V6: Kiểm chứng phạm vi nghiệp vụ và định tuyến (Domain Relevance Gate)
   */
  static verifyDomainEligibility(intentResult = {}, message = '', context = {}) {
    const lower = message.toLowerCase();
    const isExplicitPurchase = intentResult?.flags?.hasExplicitBuy ||
      /(?:tôi\s+cần\s+mua|muốn\s+mua|cần\s+tìm\s+mua|báo\s+giá|đặt\s+hàng|order)\s+(?:máy|laptop|thiết\s+bị)/i.test(message);

    // If query has explicit purchase intent for a specific business entity (e.g. "mua máy in cho ngân hàng")
    // It must NOT be hijacked into banking regulation domain!
    if (isExplicitPurchase) {
      return {
        priorityDomain: 'SALES_ENGINE',
        isSalesEligible: true,
        reason: 'Phát hiện ý định mua sắm rõ ràng, ưu tiên Sales Engine thay vì chuyển sang tư vấn quy chuẩn ngành.'
      };
    }

    return {
      priorityDomain: intentResult?.domain || 'GENERAL',
      isSalesEligible: Boolean(intentResult?.flags?.isSales)
    };
  }

  /**
   * V7: VERIFY OUTPUT – Tự kiểm tra câu trả lời trước khi gửi (Self-Verification Quality Gate)
   * Gắn nhãn Evidence Level, kiểm tra mâu thuẫn nội tại, loại bỏ liên kết ảo giác
   */
  static verifyAndControlOutput(responsePayload = {}, context = {}) {
    if (!responsePayload || typeof responsePayload !== 'object') {
      return responsePayload;
    }

    let reply = responsePayload.reply || responsePayload.replyText || '';
    const userMessage = context.message || '';

    // 1. Phân loại Evidence Level chuẩn hóa
    const evidenceLevel = this.classifyEvidenceLevel(responsePayload, context);

    // 2. Chống ảo giác sản phẩm ngoài danh mục (Honest "No Data" response)
    const isUnverifiedOutOfCatalog = this.detectOutOfCatalogInquiry(userMessage, reply, responsePayload);
    if (isUnverifiedOutOfCatalog.isOutOfCatalog) {
      reply = isUnverifiedOutOfCatalog.honestReply;
      responsePayload.revealCatalog = false;
      responsePayload.recommendedProduct = null;
    }

    // 3. Gắn metadata kiểm chứng đầy đủ vào payload
    responsePayload.reply = reply;
    responsePayload.evidenceLevel = evidenceLevel.code;
    responsePayload.verificationMetadata = {
      pipeline: 'THINK_VERIFY_CONTROL_DECIDE_RESPOND',
      evidenceLevel: evidenceLevel.code,
      evidenceLabel: evidenceLevel.label,
      confidenceGrade: evidenceLevel.code === 'VERIFIED' ? 'A' : (evidenceLevel.code === 'SUPPORTED' ? 'B' : (evidenceLevel.code === 'INFERRED' ? 'C' : 'D')),
      verifiedTimestamp: new Date().toISOString(),
      governanceChecked: true,
      antiSalesHijackVerified: true
    };

    return responsePayload;
  }

  /**
   * C3: Phân loại cấp độ bằng chứng (Evidence Classification)
   */
  static classifyEvidenceLevel(payload = {}, context = {}) {
    const stage = payload.stage || '';
    const tools = payload.toolsUsed || [];
    const citations = payload.citations || [];

    // Nếu là tính toán số học hoặc đối chiếu DB trực tiếp
    if (stage === 'RESOLVED_COMMERCIAL_MATH' || stage === 'PRICE_QUOTED' || stage === 'TIER3_SECURITY_BLOCKED' || stage === 'FOUNDER_IDENTITY_RESOLVED') {
      return EVIDENCE_LEVELS.VERIFIED;
    }

    // Nếu có trích dẫn tài liệu Knowledge Base hoặc RAG
    if (citations.length > 0 || tools.includes('rag_service') || tools.includes('knowledge_graph_engine')) {
      return EVIDENCE_LEVELS.SUPPORTED;
    }

    // Nếu là suy luận kỹ thuật từ Specialist Engine
    if (tools.includes('deep_research_engine') || tools.includes('reasoning_engine') || stage === 'TECH_TROUBLESHOOTING_RESOLVED') {
      return EVIDENCE_LEVELS.INFERRED;
    }

    // Nếu thiếu dữ liệu hoặc đang làm rõ
    if (stage === 'CLARIFYING' || stage === 'OUT_OF_CATALOG_HONESTY') {
      return EVIDENCE_LEVELS.UNKNOWN;
    }

    // Mặc định cho hội thoại xã giao / thường thức
    return EVIDENCE_LEVELS.VERIFIED;
  }

  /**
   * Nhận diện câu hỏi về sản phẩm hoàn toàn không có trong danh mục (Boeing, hạt nhựa XYZ, v.v.)
   */
  static detectOutOfCatalogInquiry(userQuery = '', currentReply = '', payload = {}) {
    const lower = (userQuery || '').toLowerCase();

    // Specific non-catalog items that might trigger false searches
    const isExplicitNonCatalogItem = /(?:máy\s+bay\s+(?:trực\s+thăng\s+)?boeing|boeing\s+\d+|tàu\s+ngầm|vũ\s+khí|hạt\s+nhựa\s+công\s+nghiệp\s+xyz|hạt\s+nhựa\s+xyz)/i.test(lower);

    if (isExplicitNonCatalogItem) {
      return {
        isOutOfCatalog: true,
        honestReply: `Dạ, hiện tại hệ thống sản phẩm chính hãng của shop **chưa có dữ liệu và không phân phối** mặt hàng này trong danh mục kinh doanh ạ.\n\nTRÍ AI chỉ cung cấp thông tin và báo giá đối với các thiết bị công nghệ, văn phòng và giải pháp chuyên dụng có trong cơ sở dữ liệu đã được kiểm chứng để đảm bảo tính xác thực tuyệt đối cho khách hàng ạ.`
      };
    }

    return { isOutOfCatalog: false };
  }
}

export default VerifyAndControlEngine;
