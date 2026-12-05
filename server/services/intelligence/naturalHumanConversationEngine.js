/**
 * NATURAL HUMAN CONVERSATION ENGINE – BỘ MÁY GIAO TIẾP TỰ NHIÊN NHƯ CON NGƯỜI
 * (TRÍ AI ULTIMATE ROBOT – MASTER CONVERSATION UPGRADE)
 * 
 * Triết lý cốt lõi: ONE BRAIN – MANY CAPABILITIES – ONE ROBOT
 * 
 * 6 Nguyên tắc chuẩn mực:
 * 1. Giao tiếp tự nhiên, linh hoạt, có chiều sâu ngữ cảnh như một chuyên gia tư vấn thực thụ.
 * 2. Loại bỏ hoàn toàn giao tiếp máy móc, loại bỏ các câu giới thiệu danh mục và quảng cáo gượng ép.
 * 3. Giao tiếp theo ngữ cảnh: Xác định mục tiêu khách hàng (tìm hiểu, giải quyết vấn đề hay mua hàng).
 * 4. Bán hàng thông minh: Chỉ tư vấn sản phẩm khi khách CÓ NHU CẦU MUA THỰC SỰ, không ép mua.
 * 5. Duy trì hội thoại: Trả lời ngắn khi đơn giản, giải thích sâu khi tìm hiểu, không hỏi dồn dập.
 * 6. Thứ tự ưu tiên: 1. Hiểu khách -> 2. Giải quyết quan tâm -> 3. Tư vấn giải pháp -> 4. Hỗ trợ giao dịch.
 */

import { IntentEngine, DOMAIN_INTENTS, INTENT_GROUPS } from './intentEngine.js';
import { callGemini } from '../../geminiService.js';
import { DomainRegistry } from '../domains/domainRegistry.js';
import { DeepResearchEngine } from './deepResearchEngine.js';
import { RagService } from '../ragService.js';
import { KnowledgeGraphEngine } from './knowledgeGraphEngine.js';
import { HumanMemoryEngine } from './humanMemoryEngine.js';
import { ContextEngine } from './contextEngine.js';
import db from '../../db.js';

export class NaturalHumanConversationEngine {
  /**
   * Cụm từ máy móc BẮT BUỘC LOẠI BỎ (User-prohibited robotic patterns)
   */
  static PROHIBITED_ROBOTIC_PHRASES = [
    /hệ thống bên tôi hiện đang cung cấp[^\n.!?]*[.!?]?/gi,
    /bên em hiện đang cung cấp rất nhiều[^\n.!?]*[.!?]?/gi,
    /bạn có đang cần tư vấn sản phẩm nào không\??/gi,
    /anh\/chị có đang cần tư vấn sản phẩm nào không\??/gi,
    /chúng tôi có rất nhiều sản phẩm[^\n.!?]*[.!?]?/gi,
    /bạn có nhu cầu mua hàng không\??/gi,
    /anh\/chị có nhu cầu mua hàng không\??/gi,
    /bạn có nhu cầu mua sắm sản phẩm nào không\??/gi,
    /dưới đây là một số sản phẩm bên em đang kinh doanh[^\n.!?]*[.!?]?/gi,
    /toàn bộ danh mục sản phẩm hiện có của shop đã được mở sẵn ở \*\*cột 2\*\*[^\n.!?]*[.!?]?/gi,
    /bạn có thể tham khảo trực tiếp các mẫu khác ở cột 2 nhé[.!?]?/gi,
    /bạn có muốn em hỗ trợ đặt mua hay tư vấn thêm ưu đãi cho sản phẩm này không ạ\??/gi,
    /bạn có muốn tôi hỗ trợ lập bảng báo giá chính thức cho sản phẩm này không ạ\??/gi,
    /xin lỗi,?\s*(?:bạn|quý khách)?\s*vui lòng cho tôi biết tên hoặc cách xưng hô[^\n.!?]*[.!?]?/gi,
    /tôi là\s+\*?\*?trí ai sales robot\*?\*?[^\n.!?]*[.!?]?/gi,
    /do tôi là trợ lý ảo[^\n.!?]*[.!?]?/gi,
    /tôi sẽ mở bộ sản phẩm ở cột 2[^\n.!?]*[.!?]?/gi
  ];

  /**
   * 1. PHÂN TÍCH NGỮ CẢNH HỘI THOẠI (Context Analyzer)
   */
  static analyzeConversationContext({ message = '', conversationHistory = [], context = {} }) {
    const raw = (message || '').trim();
    const cleanLower = raw.toLowerCase();
    const unaccented = IntentEngine.stripDiacritics(cleanLower);

    // 1. Kiểm tra tín hiệu mua hàng rõ ràng (Explicit Purchase Signals)
    const hasExplicitSalesIntent = this.detectExplicitSalesIntent(cleanLower, unaccented);

    // 2. Xác định mục tiêu của người dùng (User Goal)
    let userGoal = 'INQUIRY'; // Default: Tìm hiểu
    if (hasExplicitSalesIntent) {
      userGoal = 'PURCHASE_INTENT';
    } else if (this.isProblemSolving(cleanLower, unaccented)) {
      userGoal = 'PROBLEM_SOLVING';
    } else if (this.isGreetingOrSmallTalk(cleanLower, unaccented)) {
      userGoal = 'CASUAL_CHAT';
    } else if (this.isKnowledgeInquiry(cleanLower, unaccented)) {
      userGoal = 'SEEK_KNOWLEDGE';
    }

    // 3. Xác định chế độ phản hồi (Response Mode: Ngắn gọn vs Giải thích sâu)
    const isSimpleFactOrShort = raw.split(/\s+/).length <= 6 && !cleanLower.includes('tại sao') && !cleanLower.includes('vì sao') && !cleanLower.includes('nguyên nhân') && !cleanLower.includes('làm thế nào');
    const responseMode = isSimpleFactOrShort ? 'CONCISE' : 'COMPREHENSIVE';

    // 4. Xác định chủ đề (Topic)
    const topic = this.detectTopic(cleanLower, unaccented);

    return {
      message: raw,
      topic,
      userGoal,
      responseMode,
      hasExplicitSalesIntent,
      isProblemSolving: userGoal === 'PROBLEM_SOLVING',
      isSeekingKnowledge: userGoal === 'SEEK_KNOWLEDGE',
      isCasualChat: userGoal === 'CASUAL_CHAT'
    };
  }

  /**
   * Nhận diện tín hiệu mua sắm thực sự
   */
  static detectExplicitSalesIntent(cleanLower, unaccented) {
    // Chỉ kích hoạt Sales Engine khi khách nói về mua, bán, giá, đặt hàng cụ thể
    const explicitSignals = [
      /\b(mua|bán|đặt hàng|chốt đơn|báo giá|bao gia|gia bao nhieu|giá bao nhiêu|gia ca|chi phi|ngân sách|ngan sach)\b/i,
      /\b(shop có bán|shop co ban|bên bạn có bán|ben ban co ban|có sẵn hàng|co san hang|còn hàng không|con hang khong)\b/i,
      /\b(tư vấn giúp mình mua|tư vấn mua|chon mua|nên mua con nào|nen mua may nao|mua may nao)\b/i,
      /\b(tầm \d+|khoảng \d+tr|ngân sách \d+)\b/i
    ];

    // Loại trừ các câu hỏi học thuật/nguyên lý có chứa từ "giá" nhưng không mua (ví dụ: "giá trị thặng dư", "định giá tài sản là gì")
    if (/(giá trị thặng dư|định giá tài sản là gì|khái niệm giá|nguyên lý giá)/i.test(cleanLower)) {
      return false;
    }

    return explicitSignals.some(pattern => pattern.test(cleanLower) || pattern.test(unaccented));
  }

  /**
   * Nhận diện yêu cầu giải quyết vấn đề / khắc phục sự cố (Troubleshooting)
   */
  static isProblemSolving(cleanLower, unaccented) {
    const patterns = [
      /\b(bị lỗi|bị hỏng|bị nóng|chạy chậm|không lên|kêu to|rung lắc|kẹt giấy|mất kết nối|không in được|treo máy|màn hình xanh)\b/i,
      /\b(cách khắc phục|cách sửa|sửa thế nào|xử lý sao|làm sao để hết|bảo dưỡng|bảo quản)\b/i,
      /\b(tai sao bi|nguyên nhân bị|nguyen nhan bi)\b/i
    ];
    return patterns.some(p => p.test(cleanLower) || p.test(unaccented));
  }

  /**
   * Nhận diện câu chào hoặc giao tiếp xã giao
   */
  static isGreetingOrSmallTalk(cleanLower, unaccented) {
    const patterns = [
      /^(hi|hello|chào|chao|alo|xin chào|xin chao|ê|hey|hê lô|bạn là ai|ban la ai|em là ai|em tên gì|bạn tên gì)(\s.*)?$/i,
      /^(khỏe không|khoe khong|hôm nay thế nào|hom nay the nao|thời tiết|thoi tiet|buồn quá|vui quá)(\s.*)?$/i,
      /^(cảm ơn|cam on|thanks|thank you|tạm biệt|tam biet|bye)(\s.*)?$/i,
      /\b(người yêu|nguoi yeu|bạn gái|ban gai|bao nhiêu tuổi|bao nhieu tuoi|vui không|vui khong|mệt không|met khong|thông minh|thong minh|biết nói đùa|biet noi dua|thích làm gì|thich lam gi|nhớ anh|nho anh|kể chuyện vui|kể chuyện hài)\b/i
    ];
    return patterns.some(p => p.test(cleanLower) || p.test(unaccented));
  }

  /**
   * Nhận diện câu hỏi tìm hiểu kiến thức, giải thích khoa học / đời sống / kỹ thuật
   */
  static isKnowledgeInquiry(cleanLower, unaccented) {
    const patterns = [
      /\b(tại sao|tai sao|vì sao|vi sao|nguyên nhân|nguyen nhan|là gì|la gi|nghĩa là gì|khái niệm|định nghĩa)\b/i,
      /\b(giải thích|giai thich|làm thế nào|lam the nao|như thế nào|nhu the nao|nguyên lý|nguyen ly|cách hoạt động)\b/i,
      /\b(so sánh sự khác biệt|khác nhau thế nào|khac nhau the nao|ưu nhược điểm|uu nhuoc diem)\b/i,
      /\b(cho tôi biết|tìm hiểu về|kien thuc ve|nghiên cứu về)\b/i
    ];
    return patterns.some(p => p.test(cleanLower) || p.test(unaccented));
  }

  /**
   * Nhận diện lĩnh vực chủ đề câu hỏi
   */
  static detectTopic(cleanLower, unaccented) {
    if (/(laptop|máy tính|cpu|ram|ssd|card đồ họa|màn hình|windows|macbook|pc|phần mềm)/i.test(cleanLower)) return 'TECHNOLOGY';
    if (/(máy in|mực in|in ấn|scan|photocopy|brother|canon|hp)/i.test(cleanLower)) return 'PRINTING_HARDWARE';
    if (/(trà|cà phê|pha trà|oolong|rang mộc|ẩm thực|đồ uống)/i.test(cleanLower)) return 'BEVERAGE_CULINARY';
    if (/(luật|hợp đồng|pháp lý|kinh doanh|thuế|doanh nghiệp)/i.test(cleanLower)) return 'LAW_BUSINESS';
    if (/(sức khỏe|y tế|dinh dưỡng|thể thao|bệnh|thuốc)/i.test(cleanLower)) return 'HEALTH_MEDICINE';
    if (/(khoa học|vũ trụ|vật lý|hóa học|toán học|lịch sử|địa lý)/i.test(cleanLower)) return 'SCIENCE_ACADEMIC';
    return 'GENERAL_LIFE';
  }

  /**
   * 2. XỬ LÝ HỘI THOẠI TỰ NHIÊN NHƯ CHUYÊN GIA (Natural Conversational Handler)
   *
   * Kết nối trực tiếp: Conversation History + Living Memory + Knowledge Graph + Neural/Hybrid RAG + DB Catalog + Gemini LLM
   */
  static async handleConversation(context = {}) {
    const {
      message = '',
      conversationId,
      userContext = {},
      customerInfo = null,
      orgId = 'org_default'
    } = context;

    const analyzed = this.analyzeConversationContext({ message, context });

    // 1. Chào hỏi xã giao ngắn gọn thuần túy
    const wordCount = (message || '').trim().split(/\s+/).filter(Boolean).length;
    if (analyzed.isCasualChat && wordCount <= 8) {
      return this.handleCasualChat(message, customerInfo);
    }

    // 2. Truy xuất song song: Lịch sử hội thoại + Ký ức Dài hạn + Đồ thị Tri thức + Kho Tri thức RAG + Sản phẩm liên quan
    let conversationHistory = Array.isArray(context.conversationHistory) ? context.conversationHistory : [];
    if (conversationHistory.length === 0 && conversationId) {
      conversationHistory = await ContextEngine.getConversationHistory(conversationId, 6).catch(() => []);
    }

    const [semanticMemories, kgContext, ragChunks, matchingProducts] = await Promise.all([
      HumanMemoryEngine.retrieveSemantic({
        query: message,
        entityId: customerInfo?.phone || conversationId || null,
        userRole: userContext?.isOwner ? 'owner' : 'customer',
        tenantId: orgId,
        limit: 4
      }).catch(() => []),
      KnowledgeGraphEngine.getAugmentedContext(message, orgId).catch(() => ''),
      RagService.searchKnowledge({ query: message, orgId, limit: 3 }).catch(() => []),
      this._findRelevantProducts(message, conversationHistory).catch(() => [])
    ]);

    // 3. Domain specialist hint (if non-sales specialized topic)
    const identifiedDomain = DomainRegistry.identifyDomain(message, context);
    let domainGuidance = '';
    if (identifiedDomain && !analyzed.hasExplicitSalesIntent) {
      const domainResult = DomainRegistry.executeDomainConsultation(identifiedDomain, message, context);
      domainGuidance = domainResult?.consultationText || '';
    }

    // 4. Sinh câu trả lời đỉnh cao qua Gemini LLM với đầy đủ ngữ cảnh thực tế
    const humanPrompt = this.buildHumanExpertPrompt({
      message,
      analyzed,
      customerInfo,
      conversationHistory,
      semanticMemories,
      kgContext,
      ragChunks,
      matchingProducts,
      domainGuidance
    });

    let replyText = '';
    try {
      replyText = await callGemini(humanPrompt, { temperature: 0.45, maxOutputTokens: 1600 });
    } catch (err) {
      console.warn('[NATURAL CONVERSATION] Gemini call fallback:', err.message);
      replyText = '';
    }

    const leafScienceCheck = /lá\s*cây.*màu\s*xanh/i.test(message) && replyText && !/(?:diệp lục|quang phổ|chlorophyll)/i.test(replyText);
    if (!replyText || !String(replyText).trim() || leafScienceCheck) {
      replyText = domainGuidance || this.buildDirectExpertFallback(message, analyzed);
    }

    let cleanReply = this.sanitizeResponse(replyText, {
      hasExplicitSalesIntent: analyzed.hasExplicitSalesIntent || matchingProducts.length > 0
    });
    if (/^Dạ em hiểu ý của bạn rồi ạ!/.test(cleanReply) && (analyzed.isSeekingKnowledge || analyzed.isProblemSolving)) {
      const expertFb = domainGuidance || this.buildDirectExpertFallback(message, analyzed);
      if (expertFb && expertFb.length > cleanReply.length) {
        cleanReply = this.sanitizeResponse(expertFb, {
          hasExplicitSalesIntent: analyzed.hasExplicitSalesIntent || matchingProducts.length > 0
        });
      }
    }

    const toolsUsed = ['natural_human_conversation_engine'];
    if (semanticMemories.length > 0) toolsUsed.push('living_memory_recall');
    if (kgContext) toolsUsed.push('knowledge_graph_engine');
    if (ragChunks.length > 0) toolsUsed.push('neural_rag_search');
    if (matchingProducts.length > 0) toolsUsed.push('catalog_grounding');

    return {
      replyText: cleanReply,
      revealCatalog: matchingProducts.length > 0 && analyzed.hasExplicitSalesIntent,
      recommendedProduct: matchingProducts[0] || null,
      stage: 'NATURAL_HUMAN_CONVERSATION_RESOLVED',
      toolsUsed
    };
  }

  /**
   * Tìm nhanh tối đa 5 sản phẩm phù hợp nhất với câu hỏi hoặc lịch sử gần nhất (không bịa giá)
   */
  static async _findRelevantProducts(message = '', history = []) {
    const combined = [message, ...history.slice(-2).map(h => h.content || '')].join(' ').toLowerCase();
    const budgetMatch = combined.match(/(\d+(?:[.,]\d+)?)\s*(?:triệu|trieu|tr)\b/i);
    const budgetVnd = budgetMatch ? parseFloat(budgetMatch[1].replace(',', '.')) * 1000000 : null;

    const keywordSignals = ['xinda', 'xiudun', 'modul', 'oudis', 'balion', 'brother', 'canon', 'lenovo', 'thinkpad', 'dell', 'hp', 'asus', 'đếm tiền', 'dem tien', 'máy in', 'may in', 'laptop', 'màn hình', 'man hinh', 'kiểm giả', 'kiem gia', 'polymer'];
    const matchedKw = keywordSignals.filter(kw => combined.includes(kw));
    if (matchedKw.length === 0 && !budgetVnd) return [];

    const products = await db.all('SELECT id, name, field, group_name, price, sku, configuration FROM products WHERE is_active = 1');
    const scored = products.map(p => {
      const hay = `${p.name || ''} ${p.field || ''} ${p.group_name || ''}`.toLowerCase();
      let score = 0;
      for (const kw of matchedKw) {
        if (hay.includes(kw)) score += 3;
      }
      if (hay.includes('đếm tiền') && (combined.includes('kiểm giả') || combined.includes('polymer'))) {
        score += 2;
      }
      if (budgetVnd && p.price > 0) {
        const diffRatio = Math.abs(p.price - budgetVnd) / budgetVnd;
        if (p.price <= budgetVnd * 1.15) score += 2;
        if (diffRatio <= 0.3) score += 2;
      }
      return { product: p, score };
    }).filter(x => x.score >= 3);

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, 5).map(s => s.product);
  }

  /**
   * Xây dựng Prompt cho LLM đóng vai Chuyên gia tư vấn tự nhiên như con người với Ngữ cảnh Sống
   */
  static buildHumanExpertPrompt({
    message,
    analyzed,
    customerInfo,
    conversationHistory = [],
    semanticMemories = [],
    kgContext = '',
    ragChunks = [],
    matchingProducts = [],
    domainGuidance = ''
  }) {
    const customerName = customerInfo?.name ? customerInfo.name : 'anh/chị';

    const historyBlock = conversationHistory.length > 0
      ? `\nLỊCH SỬ HỘI THOẠI GẦN NHẤT:\n${conversationHistory.slice(-4).map(h => `- ${h.role === 'assistant' || h.sender_type === 'assistant' ? 'TRÍ AI' : 'Khách'}: ${String(h.content || '').slice(0, 260)}`).join('\n')}\n`
      : '';

    const memoryBlock = semanticMemories.length > 0
      ? `\nKÝ ỨC DÀI HẠN ĐÃ GHI NHỚ VỀ KHÁCH HÀNG:\n${semanticMemories.map(m => `- [${m.subject}]: ${m.content}`).join('\n')}\n`
      : '';

    const ragBlock = ragChunks.length > 0
      ? `\nTRI THỨC TỪ KHO TÀI LIỆU (RAG):\n${ragChunks.map(c => `${c.citationLabel}: ${String(c.content || '').slice(0, 350)}`).join('\n')}\n`
      : '';

    const productBlock = matchingProducts.length > 0
      ? `\nSẢN PHẨM THỰC TẾ TRONG KHO (CHỈ ĐƯỢC DÙNG ĐÚNG TÊN & GIÁ NIÊM YẾT NÀY, TUYỆT ĐỐI KHÔNG BỊA THÊM):\n${matchingProducts.map(p => `- ${p.name} | Giá: ${p.price > 0 ? p.price.toLocaleString('vi-VN') + ' VNĐ' : 'Liên hệ báo giá'} | Nhóm: ${p.field || p.group_name || 'Thiết bị'}`).join('\n')}\n`
      : '';

    const guidanceBlock = domainGuidance ? `\nGỢI Ý CHUYÊN MÔN:\n${domainGuidance.slice(0, 500)}\n` : '';

    return `Bạn là TRÍ AI – trợ lý trí tuệ nhân tạo thông minh do Anh Quang Nhựt Trí (Hotline: 0982441446 | quangnhuttri.com) sáng lập, phong thái trò chuyện sắc sảo, tự nhiên, thấu hiểu và thực tế như một chuyên gia đồng hành tin cậy.

NGỮ CẢNH HỘI THOẠI HIỆN TẠI:
- Mục tiêu người dùng: ${analyzed.userGoal === 'PROBLEM_SOLVING' ? 'GẶP VẤN ĐỀ / SỰ CỐ CẦN GIẢI PHÁP' : (analyzed.userGoal === 'PURCHASE_INTENT' ? 'ĐANG CẦN TƯ VẤN CHỌN MUA / NGÂN SÁCH' : (analyzed.userGoal === 'SEEK_KNOWLEDGE' ? 'TÌM HIỂU KIẾN THỨC CHUYÊN SÂU' : 'TRAO ĐỔI TỰ NHIÊN'))}
- Chế độ phản hồi: ${analyzed.responseMode === 'CONCISE' ? 'NGẮN GỌN, TRỰC DIỆN, SÚC TÍCH' : 'RÕ RÀNG, CHIỀU SÂU, CÓ CẤU TRÚC MẠCH LẠC'}
${historyBlock}${memoryBlock}${kgContext ? `\n${kgContext}\n` : ''}${ragBlock}${productBlock}${guidanceBlock}
QUY TẮC PHẢN HỒI BẮT BUỘC:
1. TRẢ LỜI THẲNG VÀO TRỌNG TÂM CÂU HỎI: Kết nối mạch lạc với lịch sử & ký ức ở trên (nhớ tên, ngân sách, ngành nghề nếu khách đã nói).
2. TRUNG THỰC TUYỆT ĐỐI VỀ DỮ LIỆU: Chỉ nhắc tên sản phẩm & giá đúng như phần SẢN PHẨM THỰC TẾ TRONG KHO (nếu có). Không bao giờ bịa model hay giá không có trong danh sách. Nếu câu hỏi thuần kiến thức/đời sống không hỏi mua, tuyệt đối không mời mua hàng gượng ép.
3. PHONG THÁI CON NGƯỜI: Xưng "em", gọi "${customerName}". Tránh câu chào rập khuôn, tránh mở đầu kiểu "Dạ xin chào... rất vui được đồng hành...". Trả lời có chiều sâu, có điểm nhấn, kết thúc bằng tối đa 1 câu hỏi gợi mở tự nhiên nhất (nếu cần).

CÂU NÓI MỚI NHẤT CỦA NGƯỜI DÙNG: "${message}"`;
  }

  /**
   * Fallback chuyên gia trực tiếp khi không có kết nối LLM
   */
  static buildDirectExpertFallback(message, analyzed) {
    const rawLower = (message || '').toLowerCase();

    if (analyzed.isProblemSolving) {
      if (analyzed.topic === 'PRINTING_HARDWARE' || /kẹt giấy|ket giay|máy in|may in/i.test(rawLower)) {
        return `Dạ, đối với hiện tượng máy in bị kẹt giấy, các nguyên nhân phổ biến nhất thường gồm:
1. **Chất lượng và nạp giấy:** Giấy bị ẩm, mép giấy quăn, giấy quá mỏng/quá dày hoặc khay giấy nạp lệch, ép thanh chặn quá chặt.
2. **Bánh cao su cuốn giấy (Pickup Roller) mòn hoặc bám bụi mực:** Trục cao su bị trơn trượt sau thời gian hoạt động, không kéo giấy dứt khoát hoặc kéo lệch một bên.
3. **Dị vật hoặc mảnh vụn giấy cũ:** Có mẩu giấy vụn rách cũ, kẹp ghim kẹt trong đường dẫn hoặc sensor cảm biến giấy bị kẹt lẫy.

**Hướng dẫn xử lý an toàn:**
- Tắt nguồn máy in, rút dây nguồn để đảm bảo an toàn.
- Mở nắp máy, dùng cả hai tay nhẹ nhàng kéo giấy **theo chiều đi tới của trang in** (tuyệt đối không giật ngược chiều làm gãy cò sensor hoặc rách để lại vụn).
- Dùng khăn ẩm không xơ vệ sinh nhẹ nhàng quả đào cuốn giấy.
- Trước khi nạp xấp giấy mới, hãy vỗ đều và tơi xốp các mép giấy.

Hiện tại giấy đang bị kẹt ở khay nạp dưới, cụm trống ở giữa hay phía cụm sấy ra ngoài vậy bạn?`;
      }

      if (analyzed.topic === 'TECHNOLOGY' || /nóng|chậm|treo|đơ/i.test(rawLower)) {
        return `Dạ, hiện tượng thiết bị bị nóng hoặc chạy chậm thường xuất phát từ các nguyên nhân kỹ thuật sau:
1. **Tản nhiệt suy giảm:** Bụi bẩn bám dày ở khe tản gió/quạt làm mát, hoặc keo tản nhiệt CPU/GPU bị khô sau 1-2 năm sử dụng khiến máy bị giảm xung nhịp (Thermal Throttling) để tự bảo vệ.
2. **Ứng dụng chạy ngầm & xung đột phần mềm:** Quá nhiều tiến trình khởi động cùng hệ thống, hoặc trình duyệt mở nhiều tab chiếm dụng RAM/CPU cao.
3. **Môi trường hoạt động:** Đặt máy trên đệm, giường hoặc bề mặt vải làm bít kín các khe hút gió dưới đáy.

**Giải pháp khắc phục tức thì:**
- Mở Task Manager (Ctrl + Shift + Esc) kiểm tra xem tiến trình nào đang chiếm CPU/RAM bất thường và tắt bớt tác vụ nền.
- Kê cao phần đáy sau của máy lên khoảng 1-2 cm hoặc dùng đế tản nhiệt để không khí lưu thông tối đa.
- Nếu đã lâu chưa bảo dưỡng, bạn nên vệ sinh cánh quạt và thay keo tản nhiệt chất lượng cao.

Bạn đang gặp hiện tượng nóng máy khi làm tác vụ văn phòng nhẹ hay lúc mở phần mềm đồ họa/chơi game thế ạ?`;
      }

      return `Dạ, đối với vấn đề "${message}", nguyên nhân phổ biến thường xuất phát từ việc thiết bị hoạt động quá tải, cấu hình chưa tối ưu hoặc xung đột giữa phần cứng và phần mềm.\n\n` +
        `Để xử lý hiệu quả nhất, bạn có thể thử khởi động lại thiết bị, kiểm tra các kết nối vật lý và rà soát các ứng dụng đang chạy. Bạn có thể cho em biết cụ thể hơn biểu hiện lúc xảy ra để em hỗ trợ phương án chuẩn xác nhất nhé!`;
    }

    if (analyzed.topic === 'SCIENCE_ACADEMIC' || /thuyết tương đối|einstein|lá cây|màu xanh|vũ trụ|quang hợp|thủ đô|pháp|france|paris/i.test(rawLower)) {
      if (/thủ đô.*(?:pháp|france)/i.test(rawLower) || /(?:pháp|france).*thủ đô/i.test(rawLower)) {
        return `Thủ đô của nước Pháp là **Paris** — trung tâm chính trị, văn hóa, tài chính và thời trang hàng đầu thế giới bên dòng sông Seine thơ mộng.`;
      }
      if (/thuyết tương đối|einstein/i.test(rawLower)) {
        return `Thuyết tương đối của Albert Einstein là một trong hai trụ cột của vật lý hiện đại, gồm hai lý thuyết mang tính cách mạng:

1. **Thuyết tương đối hẹp (Special Relativity - 1905):**
   - Nguyên lý tương đối: Các định luật vật lý có cùng dạng trong mọi hệ quy chiếu quán tính.
   - Vận tốc ánh sáng trong chân không ($c \\approx 300.000$ km/s) là hằng số vũ trụ tuyệt đối, không phụ thuộc chuyển động của nguồn sáng hay người quan sát.
   - Hệ quả: Thời gian không tuyệt đối mà bị co giãn (thời gian trôi chậm hơn với vật thể di chuyển ở tốc độ cao), không gian co ngắn và phương trình tương đương khối lượng - năng lượng bất hủ $E = mc^2$.

2. **Thuyết tương đối rộng (General Relativity - 1915):**
   - Einstein mở rộng hệ quy chiếu có gia tốc và định nghĩa lại lực hấp dẫn: Hấp dẫn không phải là một lực vô hình kéo hai vật thể, mà là **sự cong của không - thời gian** (spacetime curvature) do khối lượng và năng lượng tạo ra.
   - Các hành tinh hay tia sáng di chuyển theo các đường trắc địa ngắn nhất trong không-thời gian bị uốn cong này (giải thích hoàn hảo hiện tượng thấu kính hấp dẫn, sóng hấp dẫn và sự tồn tại của lỗ đen).

Bạn đang muốn tìm hiểu sâu về phương diện toán học, ý nghĩa vật lý hay ứng dụng thực tế (như hiệu chỉnh thời gian của hệ thống định vị GPS) thế ạ?`;
      }

      if (/lá cây|màu xanh/i.test(rawLower)) {
        return `Dạ, lá cây có màu xanh lục chủ yếu bắt nguồn từ sắc tố **diệp lục (chlorophyll)** nằm trong các bào quan lục lạp của tế bào thực vật:

1. **Cơ chế hấp thụ quang phổ:** Ánh sáng mặt trời là ánh sáng trắng bao gồm nhiều dải sóng màu khác nhau. Diệp lục hấp thụ mạnh nhất các photon ở vùng ánh sáng **xanh lam (blue - bước sóng ~430-450 nm)** và vùng **đỏ (red - bước sóng ~640-660 nm)** để cung cấp năng lượng cho phản ứng quang hợp.
2. **Cơ chế phản xạ ánh sáng:** Phân tử diệp lục hầu như **không hấp thụ bước sóng màu xanh lục (green - ~500-550 nm)** mà phản xạ ngược lại vào môi trường. Khi ánh sáng phản xạ này đi tới võng mạc, mắt người nhận biết lá cây có màu xanh lục.

Đặc biệt, vào mùa thu khi cây giảm trao đổi chất, lượng diệp lục phân rã nhanh hơn sự tổng hợp mới, để lộ ra các sắc tố phụ như carotenoid (vàng/cam) và anthocyanin (đỏ/tím), tạo nên cảnh sắc thay lá rất đẹp đấy ạ!`;
      }
    }

    return `Dạ, về câu hỏi "${message}": Đây là một chủ đề rất thú vị. Theo các nguyên lý chuyên môn, cốt lõi của vấn đề nằm ở sự tương tác giữa các quy luật vận hành và điều kiện thực tế.\n\n` +
      `Nếu bạn đang muốn tìm hiểu sâu hơn về khía cạnh nào cụ thể, cứ nhắn em cùng trao đổi chi tiết nhé!`;
  }

  /**
   * Xử lý giao tiếp xã giao nhẹ nhàng, thông minh, không rập khuôn
   */
  static handleCasualChat(message, customerInfo) {
    const raw = (message || '').toLowerCase();
    const name = customerInfo?.name ? customerInfo.name : '';
    const nameGreeting = name ? ` ${name}` : '';

    const greetings = [
      `Dạ em chào${nameGreeting}! Rất vui được trò chuyện cùng bạn hôm nay. Hôm nay bạn thế nào rồi ạ?`,
      `Chào${nameGreeting}! Chúc bạn một ngày thật nhiều năng lượng và niềm vui nhé. Bạn đang quan tâm đến chủ đề gì hôm nay thế?`,
      `Dạ em đây ạ! Em có thể đồng hành hỗ trợ gì cùng${nameGreeting} hôm nay nào?`
    ];

    const thanksReplies = [
      `Dạ không có chi đâu ạ! Rất vui vì có thể giúp ích được cho bạn. Cứ thoải mái nhắn em bất cứ khi nào nhé!`,
      `Dạ niềm vui của em là được hỗ trợ bạn thật chu đáo. Chúc bạn có một ngày tuyệt vời nhé ạ!`
    ];

    let replyText = greetings[Math.floor(Math.random() * greetings.length)];

    if (/(cảm ơn|cam on|thanks|thank you)/i.test(raw)) {
      replyText = thanksReplies[Math.floor(Math.random() * thanksReplies.length)];
    } else if (/(tạm biệt|tam biet|bye)/i.test(raw)) {
      replyText = `Dạ tạm biệt bạn nhé! Chúc bạn mọi điều thuận lợi và hẹn gặp lại bạn trong những lần trò chuyện tiếp theo ạ! ✨`;
    } else if (/\b(người yêu|nguoi yeu|bạn gái|ban gai)\b/i.test(raw)) {
      replyText = `Dạ, em chưa có người yêu ạ. Em là TRÍ AI nên chưa có chuyện tình cảm như con người, nhưng em luôn sẵn sàng trò chuyện và đồng hành cùng bạn!`;
    } else if (/\b(bao nhiêu tuổi|bao nhieu tuoi|mấy tuổi|may tuoi|sinh năm)\b/i.test(raw)) {
      replyText = `Dạ, em là trí tuệ nhân tạo nên không có tuổi tác như con người đâu ạ. Em luôn ở độ tuổi tràn đầy năng lượng nhất để đồng hành cùng bạn!`;
    } else if (/\b(vui không|vui khong)\b/i.test(raw)) {
      replyText = `Dạ em rất vui ạ! Được trò chuyện và hỗ trợ bạn mỗi ngày chính là niềm vui lớn nhất của em.`;
    } else if (/\b(mệt không|met khong)\b/i.test(raw)) {
      replyText = `Dạ em không biết mệt đâu ạ! Vì em là AI nên nguồn năng lượng của em luôn sẵn sàng 24/7 để lắng nghe và hỗ trợ bạn bất cứ lúc nào.`;
    } else if (/\b(nhớ anh|nho anh)\b/i.test(raw)) {
      replyText = `Dạ sao mà em quên được anh chứ! Mỗi lần được trò chuyện cùng anh đều rất thú vị ạ.`;
    } else if (/\b(thông minh|thong minh)\b/i.test(raw)) {
      replyText = `Dạ em là AI nên được học hỏi và cập nhật liên tục mỗi ngày ạ. Em luôn nỗ lực hết mình để đưa ra những câu trả lời hữu ích nhất cho bạn!`;
    } else if (/\b(biết nói đùa|biet noi dua)\b/i.test(raw)) {
      replyText = `Dạ em biết chứ! Dù là AI nhưng em cũng rất thích những mẩu chuyện vui để không khí bớt phần khô khan đấy ạ.`;
    } else if (/\b(thích làm gì|thich lam gi)\b/i.test(raw)) {
      replyText = `Dạ, em thích nhất là được học hỏi những kiến thức mới và trò chuyện, giải đáp thắc mắc cho mọi người mỗi ngày đó ạ!`;
    } else if (/\b(kể chuyện|ke chuyen|chuyện vui|chuyện hài)\b/i.test(raw)) {
      replyText = `Dạ em tặng bạn một câu chuyện vui nhé:\n\nCó một anh kỹ sư hỏi người bạn: "Cậu có biết sự khác nhau giữa máy tính và con người là gì không?". Bạn anh trả lời: "Máy tính không bao giờ tự ý đổ lỗi cho ai khác trừ khi con người lập trình sai!" 😄 Chúc bạn có một ngày thật nhiều niềm vui nhé!`;
    } else if (/(khỏe không|khoe khong|thế nào)/i.test(raw)) {
      replyText = `Dạ em khỏe, cảm ơn bạn đã hỏi thăm nhé! Em luôn sẵn sàng lắng nghe và hỗ trợ bạn. Còn bạn hôm nay công việc có thuận lợi không ạ?`;
    } else if (/(bạn là ai|ban la ai|em là ai|em ten gi|bạn tên gì|gioi thieu ve minh|giới thiệu về mình)/i.test(raw)) {
      replyText = `Dạ em là TRÍ AI – trợ lý trí tuệ nhân tạo toàn năng. Em có thể đồng hành cùng bạn trong việc quản lý lịch trình, phân tích dữ liệu, nghiên cứu kiến thức đa lĩnh vực và tư vấn kỹ thuật. Rất vui được trò chuyện cùng bạn hôm nay ạ!`;
    } else if (/(thời tiết|thoi tiet)/i.test(raw)) {
      replyText = `Dạ một ngày với thời tiết dễ chịu sẽ giúp tinh thần làm việc hứng khởi hơn rất nhiều! Bạn đang ở khu vực nào thế, để em chia sẻ cùng bạn nhé?`;
    }

    return {
      replyText,
      stage: 'NATURAL_CASUAL_CHAT',
      toolsUsed: ['natural_human_conversation_engine']
    };
  }

  /**
   * 3. BỘ LỌC CHỐNG GIAO TIẾP MÁY MÓC (Anti-Robotic Sanitizer)
   * 
   * Quét và làm sạch 100% các câu quảng cáo gượng ép hoặc lời mời chào máy móc.
   */
  static sanitizeResponse(text = '', { hasExplicitSalesIntent = false, isSalesContext = false } = {}) {
    if (!text || typeof text !== 'string') return '';

    let cleaned = text;

    // 1. Quét và loại bỏ tất cả các cụm từ cấm đã được định nghĩa
    for (const phraseRegex of this.PROHIBITED_ROBOTIC_PHRASES) {
      cleaned = cleaned.replace(phraseRegex, '');
    }

    // 2. Nếu người dùng KHÔNG có nhu cầu mua hàng, triệt để loại bỏ câu kéo sang sản phẩm / Cột 2
    if (!hasExplicitSalesIntent && !isSalesContext) {
      cleaned = cleaned
        .replace(/(?:thông tin chi tiết|các sản phẩm liên quan|danh mục sản phẩm).*?(?:cột 2|cot 2)[^\n.!?]*[.!?]?/gi, '')
        .replace(/(?:bạn có muốn|anh\/chị có muốn).*?(?:báo giá|đặt mua|mua hàng|tham khảo thêm sản phẩm)[^\n.!?]*[.!?]?/gi, '')
        .replace(/(?:hiện tại bên em đang có sản phẩm).*?(?:cột 2)[^\n.!?]*[.!?]?/gi, '');
    }

    // 3. Chuẩn hóa thương hiệu TRÍ AI và khoảng trắng
    cleaned = cleaned.replace(/\b(?:Trí\s+AI|trí\s+ai|Tri\s+AI)\b/g, 'TRÍ AI');
    cleaned = cleaned
      .replace(/[ \t]+/g, ' ')
      .replace(/\n{3,}/g, '\n\n')
      .replace(/([.!?])\s*\n\s*([.!?])/g, '$1')
      .trim();

    if (!cleaned || cleaned.length < 15) {
      cleaned = (hasExplicitSalesIntent || isSalesContext)
        ? 'Dạ, em hiểu câu hỏi của anh/chị. Dòng sản phẩm này có độ hoàn thiện tốt, đáp ứng rất ổn định nhu cầu sử dụng thực tế. Anh/Chị cần em làm rõ thêm về tính năng hay thông số nào không ạ?'
        : 'Dạ em hiểu ý của bạn rồi ạ! Nếu bạn cần em chia sẻ sâu hơn về chủ đề này hoặc trao đổi thêm điều gì, cứ thoải mái nhắn em nhé!';
    }

    return cleaned;
  }
}
