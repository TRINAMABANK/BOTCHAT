/**
 * RESPONSE ENGINE – BỘ MÁY TẠO PHẢN HỒI (TRÍ AI SMART INTELLIGENCE 2.0)
 * 
 * Capabilities:
 * - Tạo câu trả lời đúng trọng tâm, không lặp ý, không liệt kê hỗn loạn.
 * - Linh hoạt theo độ phức tạp: Câu hỏi đơn giản trả lời ngắn gọn, câu hỏi phức tạp phân tích theo phần.
 * - Khi thiếu dữ liệu: Hỏi đúng duy nhất 1 câu cốt lõi nhất.
 * - Đồng bộ hóa hoàn hảo với UI Cột 2 (Product Selector Card, Báo giá, Lead CRM).
 */

import { VerificationEngine } from './verificationEngine.js';
import { NaturalHumanConversationEngine } from './naturalHumanConversationEngine.js';
import { VerifyAndControlEngine } from './verifyAndControlEngine.js';
import { InternalMonologueEngine } from './internalMonologueEngine.js';
import { ProactiveForesightEngine } from './proactiveForesightEngine.js';

export class ResponseEngine {
  /**
   * Format a concise, structured response
   * 
   * @param {Object} params - Response components
   * @returns {Object} Structured final payload matching API contract
   */
  static formatResponse(params = {}) {
    const {
      replyText = '',
      revealCatalog = false,
      recommendedField = null,
      recommendedProduct = null,
      stage = 'IDLE',
      requiresInput = null,
      suggestedActions = [],
      orderInfo = null,
      leadCaptured = false,
      citations = [],
      toolsUsed = [],
      confidenceTag = null
    } = params;

    // 1. Sanitize text with VerificationEngine
    let cleanedReply = VerificationEngine.sanitizeAndVerifyResponse(replyText);

    // 1B. Guard against off-topic leaks in non-sales conversations
    if (params.intentResult) {
      cleanedReply = VerificationEngine.guardOffTopic({
        replyText: cleanedReply,
        intentResult: params.intentResult,
        userMessage: params.message
      });
    }

    // 1C. NATURAL HUMAN CONVERSATION: Strip robotic boilerplate and unsolicited sales pushes
    const hasSalesIntent = Boolean(
      params.intentResult?.flags?.isSales ||
      params.recommendedProduct ||
      params.revealCatalog ||
      params.stage === 'PRICE_QUOTED' ||
      params.stage === 'FORMAL_QUOTATION_GENERATED'
    );
    cleanedReply = NaturalHumanConversationEngine.sanitizeResponse(cleanedReply, {
      hasExplicitSalesIntent: hasSalesIntent,
      isSalesContext: Boolean(params.recommendedProduct)
    });

    // 2. Append confidence and time badge if live web was extracted
    if (confidenceTag && !cleanedReply.includes('Lưu ý về nguồn giá')) {
      if (confidenceTag === 'LIVE_WEBSITE_EXTRACTED') {
        cleanedReply += `\n\n*(Thông tin và giá được đối chiếu trực tiếp từ website nhà cung cấp tại thời điểm kiểm tra).*`;
      }
    }

    // 2B. PROACTIVE STRATEGIC FORESIGHT (Tư duy đón đầu 3 bước - TRÍ AI Transcendent V3.0)
    const foresightInsight = ProactiveForesightEngine.generateForesightInsight({
      message: params.message,
      recommendedProduct,
      activeProduct: params.activeProduct || params.activeProductContext,
      stage
    });
    if (foresightInsight && foresightInsight.foresightSnippet && !cleanedReply.includes('Góc nhìn cố vấn từ TRÍ AI')) {
      cleanedReply += foresightInsight.foresightSnippet;
    }

    // 2C. SYSTEM 2 INTERNAL MONOLOGUE (Độc thoại nội tâm & Tự phản biện trước khi phát ngôn)
    const monologue = InternalMonologueEngine.deliberate(params.message, params);

    const formattedPayload = {
      success: true,
      reply: cleanedReply,
      revealCatalog: Boolean(revealCatalog),
      recommendedField,
      recommendedProduct,
      stage,
      actionType: params.actionType || null,
      isResetPrompt: Boolean(params.isResetPrompt),
      requiresInput,
      suggestedActions,
      orderInfo,
      orderFlow: params.orderFlow || null,
      leadCreated: params.leadCreated || null,
      leadCaptured: Boolean(leadCaptured),
      products: params.products || [],
      citations,
      toolsUsed,
      confidenceTag: confidenceTag || null,
      internalMonologue: monologue,
      foresightInsight: foresightInsight || null
    };

    // 3. V7: VERIFY OUTPUT & CONTROL MECHANISMS (TRÍ AI Verify & Control Core)
    return VerifyAndControlEngine.verifyAndControlOutput(formattedPayload, params);
  }

  /**
   * Helper for single-question clarification when crucial data is missing
   */
  static formatClarification(questionText = '', suggestedActions = []) {
    const clarPayload = {
      success: true,
      reply: questionText,
      revealCatalog: false,
      recommendedField: null,
      recommendedProduct: null,
      stage: 'CLARIFYING',
      requiresInput: 'TEXT_PROMPT',
      suggestedActions,
      citations: [],
      toolsUsed: ['reasoning_engine', 'verify_and_control_engine']
    };
    return VerifyAndControlEngine.verifyAndControlOutput(clarPayload, { message: questionText });
  }
}

export default ResponseEngine;
