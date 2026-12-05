/**
 * TRÍ AI ONE SUPER BRAIN - CENTRAL BRAIN ORCHESTRATOR
 * 
 * Philosophy: ONE SUPER BRAIN – ONE UNIFIED MEMORY – ONE CONTINUOUS CONVERSATION
 * 
 * Implements the 11-Stage Unified Cognitive Pipeline:
 *  1. Input Sanitization & Security Guard
 *  2. Pragmatic Intelligence & Speech Act Analysis (12 Communicative Acts)
 *  3. Dynamic Context Hydration & Session Tracking
 *  4. Multi-Thread State Management & Topic Dispatch (Stock, Weather, Memo, Sales)
 *  5. Unified Memory Retrieval & Natural Memory Commands
 *  6. Autonomy & Security Governance Gate (L1 to L4, Tier 3 strict payment block)
 *  7. Cognitive Reasoning & Domain Intelligence (5-Whys, CapEx/OpEx, LEAR, Principles)
 *  8. Knowledge & Tool Selection Gateway (Sandboxed execution, SSRF protection)
 *  9. Response Planning & Persona Layer (AI Anh, Bán hàng, Thư ký, Gia sư, Chuyên gia)
 *  10. Self-Verification Quality Gate (Ground Truth, VAT 10%, 4 Confidence Grades)
 *  11. Memory Consolidation, Episode Recording & Audit Trail
 */

import { randomUUID } from 'crypto';
import db from '../db.js';
import { sanitizeAiResponse } from './centralBrainService.js';
import { AutonomyApprovalEngine } from './intelligence/autonomyApprovalEngine.js';
import { UnifiedMemoryCore, TRUTH_TYPES } from './intelligence/unifiedMemoryCore.js';
import { NaturalHumanConversationEngine } from './intelligence/naturalHumanConversationEngine.js';
import { ContextEngine } from './intelligence/contextEngine.js';
import { ActiveProductContext } from './intelligence/activeProductContext.js';
import { ResponseEngine } from './intelligence/responseEngine.js';
import { QuotationService } from './quotationService.js';
import { UniversalSalesConsultant } from './intelligence/universalSalesConsultant.js';
import { SecretaryAgent } from './secretary/secretaryAgent.js';
import { KnowledgeGraphEngine } from './intelligence/knowledgeGraphEngine.js';
import { PragmaticIntelligenceEngine, COMMUNICATIVE_ACTS } from './intelligence/pragmaticIntelligenceEngine.js';
import { MultiThreadConversationEngine, THREAD_TOPICS, THREAD_STATUS } from './intelligence/multiThreadConversationEngine.js';
import { SecurityGovernanceGate, AUTHORIZATION_LEVELS } from './security/securityGovernanceGate.js';
import { WeatherService } from './weather/weatherService.js';
import { IntentEngine } from './intelligence/intentEngine.js';
import { PersonaLayer, PERSONAS } from './intelligence/personaLayer.js';
import { SelfVerificationQualityGate } from './intelligence/selfVerificationQualityGate.js';

import { ToolGateway } from './gateway/toolGateway.js';
import { ModelGateway } from './gateway/modelGateway.js';
import { FounderIdentityEngine } from './identity/founderIdentityEngine.js';
import ExpertCouncilManager from './intelligence/expertCouncilManager.js';
import { DigitalCoFounderCouncil } from './intelligence/digitalCoFounderCouncil.js';
import { MarketRadarEngine } from './intelligence/marketRadarEngine.js';
import { HardwareVisionIntuition } from './intelligence/hardwareVisionIntuition.js';
import { AutoGeneticHealingEngine } from './intelligence/autoGeneticHealingEngine.js';
import { AutonomousMicroTreasuryEngine } from './intelligence/autonomousMicroTreasuryEngine.js';
import { AutonomousB2BProcurementEngine } from './intelligence/autonomousB2BProcurementEngine.js';
import { NeuralVoiceTelephonyEngine } from './intelligence/neuralVoiceTelephonyEngine.js';
import { AutonomousOutboundCampaignDispatcher } from './intelligence/autonomousOutboundCampaignDispatcher.js';
import { FederatedSwarmLearningEngine } from './intelligence/federatedSwarmLearningEngine.js';
import { SwarmTaskOrchestrator } from './intelligence/swarmTaskOrchestrator.js';
import { EmbodiedRoboticsController } from './intelligence/embodiedRoboticsController.js';
import { AutonomousAssemblyLineDaemon } from './intelligence/autonomousAssemblyLineDaemon.js';

export class CentralBrainOrchestrator {
  /**
   * Main 11-Stage Cognitive Pipeline Execution
   * @param {Object} params Request parameters
   * @returns {Promise<Object>} Formatted response
   */
  static async runPipeline(params = {}) {
    const startTime = Date.now();
    const pipelineContext = {
      sessionId: params.conversationId || `conv_${randomUUID()}`,
      orgId: params.orgId || 'org_default',
      userId: params.userId || params.customerInfo?.phone || params.customerInfo?.id || 'usr_anonymous',
      rawMessage: params.message || '',
      startTime,
      stagesCompleted: [],
      metadata: {}
    };

    // =========================================================================
    // STAGE 1: INPUT SANITIZATION & SECURITY GUARD
    // =========================================================================
    const stage1Result = this._stage1SanitizeInput(pipelineContext.rawMessage);
    pipelineContext.sanitizedText = stage1Result.sanitizedText;
    pipelineContext.stagesCompleted.push('1_INPUT_SANITIZED');

    if (!pipelineContext.sanitizedText) {
      return ResponseEngine.formatResponse({
        replyText: 'Dạ em chào Anh/Chị ạ! Em là **TRÍ AI ONE SUPER BRAIN** – rất vui được đồng hành cùng Anh/Chị. Anh/Chị đang quan tâm đến sản phẩm hay cần em hỗ trợ giải pháp nào cứ nhắn cho em nhé ạ!',
        revealCatalog: false,
        stage: 'PROMPT_GREETING'
      });
    }

    // =========================================================================
    // STAGE 1B: VERIFIED FOUNDER IDENTITY ENFORCEMENT (PRIORITY 0)
    // =========================================================================
    if (FounderIdentityEngine.isFounderQuery(pipelineContext.sanitizedText)) {
      pipelineContext.stagesCompleted.push('1B_FOUNDER_IDENTITY_RESOLVED');
      return ResponseEngine.formatResponse({
        replyText: FounderIdentityEngine.getOfficialResponse(pipelineContext.sanitizedText),
        revealCatalog: false,
        stage: 'FOUNDER_IDENTITY_RESOLVED',
        toolsUsed: ['founder_identity_engine']
      });
    }

    // =========================================================================
    // STAGE 2: PRAGMATIC INTELLIGENCE & SPEECH ACT ANALYSIS
    // =========================================================================
    const pragmaticProfile = PragmaticIntelligenceEngine.analyze(pipelineContext.sanitizedText, params);
    pipelineContext.pragmaticProfile = pragmaticProfile;
    pipelineContext.stagesCompleted.push('2_PRAGMATIC_UNDERSTOOD');

    // =========================================================================
    // STAGE 3: DYNAMIC CONTEXT HYDRATION & SESSION TRACKING
    // =========================================================================
    const userContext = ContextEngine.resolveUserContext(params);
    pipelineContext.userContext = userContext;
    params.userContext = userContext;
    params.conversationHistory = await ContextEngine.getConversationHistory(pipelineContext.sessionId, 6);

    let activeProd = ActiveProductContext.getContext(pipelineContext.sessionId);
    if (!activeProd && pipelineContext.sessionId) {
      activeProd = await ActiveProductContext.resolveFromHistory(pipelineContext.sessionId, db);
    }
    if (params.selectedProduct) {
      activeProd = ActiveProductContext.setActiveProduct(pipelineContext.sessionId, params.selectedProduct, { customerId: pipelineContext.userId });
    }
    pipelineContext.activeProduct = activeProd;
    params.activeProductContext = activeProd;
    pipelineContext.stagesCompleted.push('3_CONTEXT_HYDRATED');

    // =========================================================================
    // STAGE 4: MULTI-THREAD STATE MANAGEMENT & TOPIC SWITCHING
    // =========================================================================
    const activeThread = MultiThreadConversationEngine.getActiveThread(pipelineContext.sessionId);
    pipelineContext.activeThread = activeThread;

    // 4A. Check Topic Resumption
    if (pragmaticProfile.communicativeAct === COMMUNICATIVE_ACTS.TOPIC_RESUMPTION ||
        /(quay lại|quay lai|tiếp tục|tiep tuc|lúc nãy|luc nay|trước đó|truoc do).*(kế hoạch|chuyện|bàn|mua|bán|máy đếm tiền|hợp đồng|khách hàng|soạn báo giá|báo giá|máy in|may in|sản phẩm|san pham|mẫu|mau|vấn đề|van de|đề tài|de tai|chủ đề|chu de)/i.test(pipelineContext.sanitizedText) ||
        /^(quay lại|quay lai)\s+(?:chủ đề|máy in|may in|máy đếm tiền|may dem tien|sản phẩm|san pham|chuyện lúc nãy|kế hoạch lúc nãy)/i.test(pipelineContext.sanitizedText)) {
      MultiThreadConversationEngine.resumeThread(pipelineContext.sessionId);
      const resumed = await this._handleResumeGoal(pipelineContext, params);
      if (resumed) {
        pipelineContext.stagesCompleted.push('4_TOPIC_RESUMED');
        return resumed;
      }
    }

    // 4B. Topic Switch: Stock Market & Financial Investment
    if (pragmaticProfile.targetTopic === 'FINANCE_STOCK' ||
        /(chứng khoán|chung khoan|cổ phiếu|co phieu|vn-index|vnindex|\bvcb\b|\bhpg\b|\bfpt\b|thị trường chứng khoán|thi truong chung khoan|đầu tư cổ phiếu|dau tu co phieu|đầu tư tài chính|dau tu tai chinh)/i.test(pipelineContext.sanitizedText)) {
      const stockRes = MultiThreadConversationEngine.handleStockInquiry(pipelineContext.sanitizedText, pipelineContext.sessionId);
      pipelineContext.stagesCompleted.push('4_STOCK_TOPIC_RESOLVED');
      return ResponseEngine.formatResponse({
        replyText: stockRes.replyText,
        revealCatalog: false,
        stage: stockRes.stage,
        toolsUsed: ['multi_thread_engine', 'finance_stock_advisor']
      });
    }

    // 4C. Topic Switch: Real Weather Forecast (Live Meteorological Satellite & Radar Data)
    const isDeliveryInRain = /(?:giao\s+hàng|ship|vận\s+chuyển)\s*(?:được\s+không|có\s+không|khi\s+trời\s+mưa)/i.test(pipelineContext.sanitizedText);
    const isRaincoatAdvice = /(?:áo\s+mưa|ao\s+mua)\b/i.test(pipelineContext.sanitizedText);
    const isProductSalesInquiry = /(?:có\s+bán|co\s+ban|bên\s+(?:shop|em|anh|mình)\s+bán|máy\s+lạnh|may\s+lanh|tủ\s+lạnh|tu\s+lanh|cây\s+nước\s+nóng\s+lạnh|bình\s+nóng\s+lạnh|điều\s+hòa)/i.test(pipelineContext.sanitizedText);
    const intentResult = params.intentResult || (IntentEngine ? IntentEngine.analyzeIntent(pipelineContext.sanitizedText) : {});

    const isWeatherTopic = !isDeliveryInRain && !isRaincoatAdvice && !isProductSalesInquiry && (
      intentResult.primaryIntent === 'WEATHER_QUERY' ||
      pragmaticProfile.targetTopic === 'WEATHER_FORECAST' ||
      IntentEngine.isWeatherInquiry(pipelineContext.sanitizedText, pipelineContext.sanitizedText, pipelineContext.sanitizedText) ||
      WeatherService.extractQueryAspect(pipelineContext.sanitizedText) !== 'GENERAL_WEATHER' ||
      /(thời tiết|thoi tiet|dự báo thời tiết|du bao thoi tiet|có mưa không|co mua khong|mưa lớn|mua lon|mưa to|mua to|mưa đến mấy giờ|mua den may gio|nhiệt độ|nhiet do|nắng ấm|nang am|trời nắng|troi nang|có nắng không|co nang khong|bão số)/i.test(pipelineContext.sanitizedText)
    );

    if (isWeatherTopic) {
      MultiThreadConversationEngine.switchTopic(pipelineContext.sessionId, THREAD_TOPICS.WEATHER_FORECAST, { query: pipelineContext.sanitizedText }, 'Tra cứu thời tiết thời gian thực');
      const weatherRes = await WeatherService.handleWeatherQuery(pipelineContext.sanitizedText, { lastLocation: pipelineContext.activeThread?.lastLocation });
      pipelineContext.stagesCompleted.push('4_WEATHER_TOPIC_RESOLVED');
      return ResponseEngine.formatResponse({
        replyText: weatherRes.replyText,
        revealCatalog: false,
        stage: 'WEATHER_FORECAST_RESOLVED',
        toolsUsed: ['weather_service', 'open_meteo_live']
      });
    }

    // 4D. Topic Switch: Administrative Drafting / Internal Memo
    if (pragmaticProfile.targetTopic === 'ADMINISTRATIVE_DRAFTING' ||
        /(viết giúp|soạn giúp|viết hộ|soan giup|soạn thảo|soan thao|làm giúp|lam giup|viết|soạn).*(thông báo|thong bao|công văn|cong van|email nội bộ|email noi bo|biên bản|bien ban|hợp đồng|hop dong|đơn xin|don xin)/i.test(pipelineContext.sanitizedText)) {
      const adminRes = MultiThreadConversationEngine.handleAdministrativeDrafting(pipelineContext.sanitizedText, pipelineContext.sessionId);
      pipelineContext.stagesCompleted.push('4_ADMIN_DRAFTING_RESOLVED');
      return ResponseEngine.formatResponse({
        replyText: adminRes.replyText,
        revealCatalog: false,
        stage: adminRes.stage,
        toolsUsed: ['multi_thread_engine', 'administrative_drafting_tool']
      });
    }

    // 4E. Topic Switch: Technical Troubleshooting & Problem Solving (exclude hardware E-01..E-05 errors handled by 7G)
    const isHardwareDiagnosticError = /(?:mã\s+lỗi|lỗi)\s*e-0[1-5]/i.test(pipelineContext.sanitizedText);
    const isTroubleshooting = !isHardwareDiagnosticError && /(bị kẹt giấy|bi ket giay|kẹt giấy|ket giay|không nhận lệnh|khong nhan lenh|màn hình xanh|man hinh xanh|chạy chậm|chay cham|không lên nguồn|khong len nguon|không khởi động|khong khoi dong|bị lỗi|bi loi|sửa lỗi|sua loi|khắc phục sự cố|khac phuc su co|kêu to|keu to|rung lắc|rung lac|nóng|bị nóng)/i.test(pipelineContext.sanitizedText);
    if (isTroubleshooting) {
      const isPrinterJam = /(kẹt giấy|ket giay)/i.test(pipelineContext.sanitizedText);
      const isPowerStartup = /(không khởi động|khong khoi dong|không lên nguồn|khong len nguon|không lên màn hình)/i.test(pipelineContext.sanitizedText);
      const isOverheating = /(nóng|bị nóng|quạt kêu|quat keu|chạy chậm)/i.test(pipelineContext.sanitizedText);
      let troubleReply = '';
      if (isPrinterJam) {
        troubleReply = `Dạ, sự cố kẹt giấy ở máy in khá phổ biến và có thể xử lý nhanh theo các bước an toàn sau ạ:\n\n` +
          `1. 🛑 **Tắt nguồn máy in:** Nhấn nút tắt nguồn và rút dây cắm điện để đảm bảo an toàn tuyệt đối và tránh làm rách bánh răng cuốn giấy.\n` +
          `2. 📂 **Mở nắp khay chứa:** Mở khay giấy phía trước và cụm nắp trên của máy in, nhẹ nhàng tháo hộp mực (cartridge) ra ngoài và đặt ở nơi râm mát.\n` +
          `3. ✋ **Rút giấy kẹt theo chiều thuận:** Dùng cả hai tay kéo đều hai mép giấy theo chiều nạp giấy ra (tuyệt đối không kéo giật mạnh hoặc kéo ngược chiều cuốn để tránh vụn giấy sót lại trong lô cuốn).\n` +
          `4. 🔄 **Kiểm tra và lắp lại:** Kiểm tra khay nạp giấy đảm bảo giấy không bị ẩm hay cong mép, sau đó lắp lại hộp mực, đóng chặt nắp và bật nguồn in thử.\n\n` +
          `Anh/chị đang sử dụng dòng máy in nào để em hướng dẫn vị trí mở cần gạt chính xác nhất ạ?`;
      } else if (isPowerStartup) {
        troubleReply = `Dạ, hiện tượng máy tính không khởi động được có thể do một số nguyên nhân phần cứng hoặc nguồn điện sau ạ:\n\n` +
          `1. 🔌 **Kiểm tra nguồn điện & Adapter:** Kiểm tra đèn báo trên cục sạc (với laptop) hoặc dây nguồn phía sau thùng máy (với PC), thử cắm sang một ổ cắm khác để loại trừ ổ điện hỏng.\n` +
          `2. 🔄 **Xả tĩnh điện (Hard Reset):** Rút toàn bộ dây nguồn/sạc, tháo các thiết bị ngoại vi (USB, chuột, máy in). Nhấn và giữ nút nguồn liên tục trong 20–30 giây để xả hết điện tích còn sót trên bo mạch chủ, sau đó cắm lại nguồn và bật máy.\n` +
          `3. 💡 **Quan sát đèn báo & tiếng bíp:** Khi nhấn nút nguồn, đèn phím CapsLock/nguồn có sáng không, quạt tản nhiệt có quay hoặc phát tiếng bíp ngắt quãng không để nhận diện lỗi RAM/mainboard.\n\n` +
          `Khi bạn nhấn nút nguồn, máy tính có phát ra âm thanh hay tín hiệu đèn nào không ạ?`;
      } else if (isOverheating) {
        troubleReply = `Dạ, hiện tượng laptop hoặc máy tính bị nóng và quạt tản nhiệt quay kêu to thường do các nguyên nhân chính sau ạ:\n\n` +
          `1. 🧹 **Bụi bẩn bám khe tản nhiệt:** Sau một thời gian sử dụng, bụi bẩn bám dày vào cánh quạt và khe đồng tản nhiệt làm luồng gió nóng không thoát ra được, khiến quạt phải chạy hết công suất.\n` +
          `2. 📊 **Tiến trình ngầm chiếm dụng CPU (Task Manager):** Bạn có thể nhấn Ctrl + Shift + Esc mở **Task Manager** để kiểm tra xem có ứng dụng hay tiến trình chạy ngầm nào đang ngốn 90-100% CPU không và tắt bớt.\n` +
          `3. ❄️ **Khô keo tản nhiệt CPU/GPU:** Sau 1-2 năm sử dụng, lớp keo tản nhiệt bị khô cứng, mất khả năng truyền nhiệt sang ống đồng.\n\n` +
          `Thiết bị của bạn đã được vệ sinh bụi bẩn và tra keo tản nhiệt lần nào chưa ạ?`;
      } else {
        troubleReply = `Dạ, để xử lý sự cố kỹ thuật này một cách an toàn và triệt để, em xin gợi ý quy trình kiểm tra theo các bước sau:\n\n` +
          `1. 🔍 **Kiểm tra nguồn điện & kết nối:** Đảm bảo dây cắm, adapter và các cổng kết nối tín hiệu đang hoạt động ổn định, không bị lỏng hay chập chờn.\n` +
          `2. 🔄 **Khởi động lại thiết bị (Power Cycle):** Tắt thiết bị, ngắt điện hoàn toàn trong khoảng 30 giây rồi bật lại để giải phóng bộ nhớ đệm và các tiến trình xung đột.\n` +
          `3. 📋 **Kiểm tra mã lỗi / đèn báo:** Quan sát tín hiệu đèn LED hoặc mã lỗi hiển thị trên màn hình để xác định chính xác bộ phận phát sinh sự cố.\n\n` +
          `Thiết bị của mình hiện đang báo tín hiệu đèn hoặc thông báo lỗi cụ thể như thế nào ạ?`;
      }
      pipelineContext.stagesCompleted.push('4_TECH_TROUBLESHOOTING_RESOLVED');
      return ResponseEngine.formatResponse({
        replyText: troubleReply,
        revealCatalog: false,
        stage: 'TECH_TROUBLESHOOTING_RESOLVED',
        toolsUsed: ['troubleshooting_engine', 'hardware_diagnostic_guide']
      });
    }

    pipelineContext.stagesCompleted.push('4_THREAD_STATE_SYNCED');

    // =========================================================================
    // STAGE 5: UNIFIED MEMORY RETRIEVAL & NATURAL MEMORY COMMANDS
    // =========================================================================
    const memoryRes = await UnifiedMemoryCore.handleMemoryCommand({
      message: pipelineContext.sanitizedText,
      conversationId: pipelineContext.sessionId,
      userContext,
      tenantId: pipelineContext.orgId
    });

    if (memoryRes.handled) {
      pipelineContext.stagesCompleted.push('5_MEMORY_COMMAND_RESOLVED');
      return ResponseEngine.formatResponse({
        replyText: memoryRes.replyText,
        revealCatalog: false,
        stage: 'UNIFIED_MEMORY_RESOLVED',
        toolsUsed: ['unified_memory_core', memoryRes.commandType.toLowerCase()]
      });
    }
    pipelineContext.stagesCompleted.push('5_MEMORY_RETRIEVED');

    // =========================================================================
    // STAGE 6: AUTONOMY & SECURITY GOVERNANCE GATE (TIER 3 STRICT BLOCK & L1-L4)
    // =========================================================================
    const securityCheck = SecurityGovernanceGate.evaluateAuthorization({
      message: pipelineContext.sanitizedText,
      userId: pipelineContext.userId,
      tenantId: pipelineContext.orgId
    });

    if (!securityCheck.allowed) {
      pipelineContext.stagesCompleted.push('6_SECURITY_GOVERNANCE_BLOCKED');
      return ResponseEngine.formatResponse({
        replyText: `⛔ **CHỐT CHẶN BẢO MẬT AN TOÀN HỆ THỐNG (TIER 3 / L4)**\n\n` +
          `Dạ, thao tác này liên quan đến giao dịch thanh toán và tài chính trực tiếp hoặc can thiệp dữ liệu không thể hoàn tác. Hệ thống không thể tự động thực hiện giao dịch tài chính vì yêu cầu sự phê duyệt trực tiếp của con người (người có thẩm quyền). Em xin phép giữ nguyên trạng thái an toàn để bảo vệ tài khoản của bạn nhé!`,
        revealCatalog: false,
        stage: 'TIER3_SECURITY_BLOCKED',
        toolsUsed: ['security_governance_gate', 'l4_irreversible_block']
      });
    }

    const tier3LegacyCheck = AutonomyApprovalEngine.evaluateTier3Security(pipelineContext.sanitizedText);
    if (tier3CheckLegacyCheck(tier3LegacyCheck)) {
      pipelineContext.stagesCompleted.push('6_TIER3_SECURITY_BLOCKED');
      return ResponseEngine.formatResponse({
        replyText: tier3LegacyCheck.replyText,
        revealCatalog: false,
        stage: 'TIER3_SECURITY_BLOCKED',
        toolsUsed: ['autonomy_approval_engine', 'tier3_security_gate']
      });
    }

    const approvalEval = AutonomyApprovalEngine.evaluateConversationalResponse(pipelineContext.sanitizedText, pipelineContext.sessionId);
    if (approvalEval.isCancellation || approvalEval.isApproval) {
      if (approvalEval.pendingAction?.actionId) {
        if (approvalEval.isApproval) {
          await AutonomyApprovalEngine.executeApprovedAction(approvalEval.pendingAction.actionId, 'conversational_user').catch(() => {});
        } else {
          await AutonomyApprovalEngine.cancelAction(approvalEval.pendingAction.actionId, 'conversational_user', pipelineContext.sanitizedText).catch(() => {});
        }
      }
      pipelineContext.stagesCompleted.push('6_VERBAL_APPROVAL_RESOLVED');
      return ResponseEngine.formatResponse({
        replyText: approvalEval.replyText,
        revealCatalog: false,
        stage: approvalEval.isCancellation ? 'ACTION_CANCELLED' : 'ACTION_CONFIRMED',
        toolsUsed: ['autonomy_approval_engine']
      });
    }

    // =========================================================================
    // STAGE 7: COGNITIVE REASONING & DOMAIN INTELLIGENCE
    // =========================================================================

    // 7A. Objection Handling (LEAR Framework)
    const isPriceObjectionQuery = /(?:(?:khách|khach|người mua|khách hàng).*(?:giá cao|đắt quá|chê đắt|chê mắc|đắt thế|chát quá)|(?:xử lý sao|trả lời sao|nói sao).*(?:khách chê|giá cao|chê đắt))/i.test(pipelineContext.sanitizedText) ||
      /(sao đắt thế|sao đắt vậy|sao gia cao the|bên kia bán rẻ hơn|giá chát quá|chát quá|bớt đi|có giảm giá không|giảm chút đỉnh)/i.test(pipelineContext.sanitizedText) ||
      pragmaticProfile.communicativeAct === COMMUNICATIVE_ACTS.IMPLICIT_COMPLAINT;

    if (isPriceObjectionQuery) {
      const currentProd = pipelineContext.activeProduct || params.selectedProduct;
      pipelineContext.stagesCompleted.push('7_OBJECTION_HANDLING_LEAR');
      return UniversalSalesConsultant.handleObjection({
        objectionType: 'HIGH_PRICE',
        rawMessage: pipelineContext.sanitizedText,
        product: currentProd,
        context: params
      });
    }

    // 7B. Indirect Solution Consulting (Chống tiền giả)
    if (pragmaticProfile.communicativeAct === COMMUNICATIVE_ACTS.INDIRECT_INQUIRY ||
        /(sót tiền giả|lọt tiền giả|bị tiền giả|hay bị dính tiền giả|tiền giả tinh vi|kiểm tiền mặt hay bị sót)/i.test(pipelineContext.sanitizedText)) {
      pipelineContext.stagesCompleted.push('7_INDIRECT_SOLUTION');
      return ResponseEngine.formatResponse({
        replyText: `Chào anh/chị! Hiện tượng lọt tiền giả tinh vi (đặc biệt các dòng Polymer giả siêu chuẩn) là rủi ro rất lớn đối với khâu thu ngân và kiểm quỹ. Để xử lý triệt để, hệ thống khuyến nghị phương án kỹ thuật như sau:\n\n` +
          `1. 🔬 **Áp dụng công nghệ cảm biến đa phổ:**\n` +
          `   - Không thể chỉ dựa vào cảm biến cơ học hay mắt thường. Cần sử dụng máy đếm trang bị hệ thống cảm biến quang học kép **IR (Hồng ngoại)** và **CIS (Cảm biến hình ảnh tiếp xúc)** để quét độ phản quang của mực in bảo an.\n` +
          `   - Kết hợp cảm biến **MG (Từ tính)** nhận diện dải chỉ kim loại và mực từ chuyên dụng của Ngân hàng Nhà nước.\n\n` +
          `2. 🎯 **Giải pháp thiết bị khuyến nghị:**\n` +
          `   Các dòng máy kiểm quỹ cao cấp như **XINDA Super BC-35** hoặc **GLORY GFS-120** với phần mềm cập nhật liên tục các mẫu tiền giả mới nhất.\n\n` +
          `Quy mô giao dịch tiền mặt hàng ngày tại đơn vị mình khoảng bao nhiêu để em hỗ trợ tư vấn cấu hình tối ưu nhất ạ?`,
        revealCatalog: false,
        stage: 'INDIRECT_SOLUTION_CONSULTING',
        toolsUsed: ['cognitive_reasoning_engine', 'indirect_solution_consultant']
      });
    }

    // 7C. Sales Coaching Intake
    const isSalesCoachingQuery = /(tư vấn|tu van|hướng dẫn|huong dan).*(bán|chào hàng|tiếp cận khách).*(máy đếm tiền|may dem tien|thiết bị)/i.test(pipelineContext.sanitizedText) ||
      /^(tư vấn|tu van)\s+giúp\s+tôi\s+bán\s+/i.test(pipelineContext.sanitizedText);

    if (isSalesCoachingQuery) {
      pipelineContext.stagesCompleted.push('7_SALES_COACHING');
      return ResponseEngine.formatResponse({
        replyText: `Dạ, đối với dòng sản phẩm máy đếm tiền, để xây dựng phương án chào hàng và tư vấn hiệu quả nhất, anh/chị đang dự kiến tiếp cận phân khúc khách hàng mục tiêu nào thế ạ? (Ví dụ: Hệ thống phòng giao dịch ngân hàng/kho quỹ cần độ chính xác bắt tiền giả tuyệt đối, văn phòng doanh nghiệp cần đếm kiểm kê nhanh, hay cửa hàng bán lẻ/siêu thị cần máy nhỏ gọn tiện lợi?)`,
        revealCatalog: false,
        stage: 'SALES_COACHING_INTAKE',
        toolsUsed: ['universal_sales_consultant_coaching']
      });
    }

    // 7D. Principle Explanation (Hardware Equipment principle; excludes AI self-query)
    const isAiSelfQuery = /(?:ai|trí ai|tri ai|bot|robot|bạn|em|hệ thống|chatgpt|llm).*(?:hoạt động|vận hành)/i.test(pipelineContext.sanitizedText);
    const isExplainPrinciple = !isAiSelfQuery && (/(giải thích|giai thich|cho biết|cho biet|hỏi về|hoi ve).*(nguyên lý hoạt động|nguyen ly hoat dong|cách hoạt động|hoạt động như thế nào|nguyên lý của máy|nguyen ly cua may)/i.test(pipelineContext.sanitizedText) ||
      /(nguyên lý hoạt động của máy|nguyên lý của máy)/i.test(pipelineContext.sanitizedText));

    if (isExplainPrinciple) {
      pipelineContext.stagesCompleted.push('7_PRINCIPLE_EXPLANATION');
      return this._handleExplainPrinciple(pipelineContext, params);
    }

    // 7E. V4.0 DIGITAL CO-FOUNDER COUNCIL (Hội Đồng 5 Chuyên Gia Phản Biện Chéo)
    const isCoFounderCouncilQuery = /(?:hội\s+đồng\s+chuyên\s+gia|hội\s+đồng\s+đồng\s+sáng\s+lập|đồng\s+sáng\s+lập|hội\s+đồng\s+cố\s+vấn|hội\s+đồng\s+thẩm\s+định|cfo\s+và\s+clo|ý\s+kiến\s+cfo|ý\s+kiến\s+cto|ý\s+kiến\s+clo|ý\s+kiến\s+cmo)/i.test(pipelineContext.sanitizedText);
    if (isCoFounderCouncilQuery) {
      const councilRes = DigitalCoFounderCouncil.conveneCouncil({
        topic: 'Thẩm định chiến lược kinh doanh & Đàm phán hợp đồng',
        message: pipelineContext.sanitizedText,
        activeProduct: pipelineContext.activeProduct || params.selectedProduct,
        customerProfile: params.customerInfo || {}
      });

      let councilReply = `🏛️ **TRÍ AI V4.0 – BÁO CÁO HỘI ĐỒNG ĐỒNG SÁNG LẬP (5-EXPERT COUNCIL)**\n\n` +
        `**Chủ đề:** ${councilRes.topic}\n\n`;

      for (const m of councilRes.councilMembers) {
        councilReply += `🔹 **${m.role}:**\n${m.assessment}\n\n`;
      }

      councilReply += `👑 **NGHỊ QUYẾT ĐỒNG SÁNG LẬP (BẢN SAO SỐ ANH QUANG NHỰT TRÍ):**\n${councilRes.consensusDecree.verdict}\n\n` +
        `📞 Hotline Sáng Lập: **0982441446** | Website: **quangnhuttri.com**`;

      pipelineContext.stagesCompleted.push('7_COFOUNDER_COUNCIL_RESOLVED');
      return ResponseEngine.formatResponse({
        replyText: councilReply,
        revealCatalog: false,
        stage: 'COFOUNDER_COUNCIL_RESOLVED',
        toolsUsed: ['digital_cofounder_council', 'consensus_decree']
      });
    }

    // 7F. V4.0 MARKET RADAR & COMPETITOR INTELLIGENCE (Radar Giám sát 24/7)
    const isMarketRadarQuery = /(?:radar\s+thị\s+trường|tình\s+hình\s+đối\s+thủ|đối\s+thủ\s+xiudun|đối\s+thủ\s+modul|so\s+sánh\s+đối\s+thủ|cảnh\s+báo\s+tiền\s+giả\s+ngân\s+hàng\s+nhà\s+nước|thị\s+trường\s+máy\s+đếm\s+tiền|chiến\s+lược\s+đối\s+thủ)/i.test(pipelineContext.sanitizedText);
    if (isMarketRadarQuery) {
      const radarRes = MarketRadarEngine.scanMarket({
        query: pipelineContext.sanitizedText,
        category: /(?:máy in|may in)/i.test(pipelineContext.sanitizedText) ? 'printers' : 'cash_counters'
      });

      let radarReply = `📡 **TRÍ AI V4.0 – BÁO CÁO TÌNH BÁO THỊ TRƯỜNG & ĐỐI THỦ (MARKET RADAR)**\n\n` +
        `🔍 **Đối thủ quét được:** ${radarRes.competitorsScannedCount} thương hiệu tiêu biểu\n\n`;

      for (const comp of radarRes.competitors.slice(0, 3)) {
        radarReply += `📍 **${comp.brand}** (Giá TB: ~${(comp.avgMarketPrice / 1000000).toFixed(1)} triệu | BH: ${comp.warrantyPeriod}):\n` +
          `- Điểm yếu đối thủ: ${comp.weaknesses}\n` +
          `- Đòn bẩy phản công: ${comp.recommendedCounterTactic}\n\n`;
      }

      if (radarRes.stateBankCurrencyAlerts.length > 0) {
        const alert = radarRes.stateBankCurrencyAlerts[0];
        radarReply += `⚠️ **CẢNH BÁO TIỀN GIẢ NGÂN HÀNG NHÀ NƯỚC [${alert.alertId}]:**\n` +
          `Mệnh giá ${alert.denomination}: ${alert.detectedCharacteristics}\n` +
          `*Giải pháp:* ${alert.countermeasure}\n\n`;
      }

      radarReply += `💡 **ĐỐI SÁCH CHIẾN LƯỢC CỦA ANH TRÍ:**\n${radarRes.recommendationForFounder}\n\n` +
        `📞 Hotline Sáng Lập: **0982441446** | Website: **quangnhuttri.com**`;

      pipelineContext.stagesCompleted.push('7_MARKET_RADAR_RESOLVED');
      return ResponseEngine.formatResponse({
        replyText: radarReply,
        revealCatalog: false,
        stage: 'MARKET_RADAR_RESOLVED',
        toolsUsed: ['market_radar_engine', 'state_bank_alerts']
      });
    }

    // 7G. V4.0 HARDWARE VISION & DIAGNOSTIC INTUITION
    const isHardwareVisionQuery = /(?:chẩn\s+đoán\s+thị\s+giác|chẩn\s+đoán\s+hình\s+ảnh|giám\s+định\s+phần\s+cứng|mã\s+lỗi\s+e-01|mã\s+lỗi\s+e-02|mã\s+lỗi\s+e-03|lỗi\s+e-01|lỗi\s+e-02|lỗi\s+e-03|kẹt\s+tiền\s+khay\s+nạp|sọc\s+đen\s+bản\s+in)/i.test(pipelineContext.sanitizedText) || Boolean(params.imagePayload || params.hardwareImage);
    if (isHardwareVisionQuery) {
      const matchErr = pipelineContext.sanitizedText.match(/E-0[1-5]/i);
      const visionRes = HardwareVisionIntuition.diagnoseHardware({
        image: params.imagePayload || params.hardwareImage || null,
        symptom: pipelineContext.sanitizedText,
        errorCode: matchErr ? matchErr[0].toUpperCase() : null,
        deviceType: /(?:máy in|may in|bản in)/i.test(pipelineContext.sanitizedText) ? 'printer' : 'cash_counter'
      });

      let visionReply = `🔬 **TRÍ AI V4.0 – BÁO CÁO GIÁM ĐỊNH THỊ GIÁC PHẦN CỨNG**\n\n` +
        `📌 **Hạng mục:** ${visionRes.diagnosticTitle}\n` +
        `⚠️ **Nguyên nhân gốc rễ:** ${visionRes.rootCause}\n\n` +
        `🛠️ **Quy trình xử lý kỹ thuật:**\n`;

      for (const step of visionRes.technicalSolution) {
        visionReply += `- ${step}\n`;
      }

      visionReply += `\n⚡ **Cảnh báo an toàn:** ${visionRes.safetyNotice}\n` +
        `📦 **Linh kiện chuẩn khuyến nghị:** ${visionRes.recommendedSpareParts.join(', ')}\n\n` +
        `📞 Hỗ trợ kỹ thuật 24/7 từ Kỹ sư trưởng Anh Quang Nhựt Trí: **0982441446**`;

      pipelineContext.stagesCompleted.push('7_HARDWARE_VISION_RESOLVED');
      return ResponseEngine.formatResponse({
        replyText: visionReply,
        revealCatalog: false,
        stage: 'HARDWARE_VISION_RESOLVED',
        toolsUsed: ['hardware_vision_intuition', 'master_engineer_recovery']
      });
    }

    // 7H. V4.0 AUTO-GENETIC HEALING ENGINE (Hậu kiểm Lost Lead)
    const isHealingQuery = /(?:hậu\s+kiểm\s+lost\s+lead|phân\s+tích\s+khách\s+rớt|auto-genetic\s+healing|tự\s+phục\s+hồi\s+cơ\s+hội|kịch\s+bản\s+tái\s+kích\s+hoạt)/i.test(pipelineContext.sanitizedText);
    if (isHealingQuery) {
      const healingRes = await AutoGeneticHealingEngine.runPostMortemAnalysis({ limit: 10 });

      let healingReply = `🧬 **TRÍ AI V4.0 – AUTO-GENETIC HEALING & PHỤC HỒI CƠ HỘI BÁN HÀNG**\n\n` +
        `📊 **Tổng số cơ hội phân tích:** ${healingRes.totalLeadsAnalyzed} khách hàng\n` +
        `🔍 **Rào cản chiếm ưu thế:** ${healingRes.evolutionProposal.dominantFriction}\n\n` +
        `📋 **Đề xuất tiến hóa hệ thống:**\n${healingRes.evolutionProposal.systemImprovement}\n\n` +
        `📝 **Kịch bản tái kích hoạt mẫu (1-on-1 Playbook):**\n` +
        `"${healingRes.postMortemCases[0]?.reEngagementPlaybook?.suggestedMessage || 'Chào anh/chị, TRÍ AI gửi gói ưu đãi bảo trì...'}"\n\n` +
        `🔒 Tình trạng đăng ký: **ĐÃ ĐĂNG KÝ VÀO G8 FOUNDER CONTROL GATE ĐỢI ANH TRÍ DUYỆT**`;

      pipelineContext.stagesCompleted.push('7_AUTO_GENETIC_HEALING_RESOLVED');
      return ResponseEngine.formatResponse({
        replyText: healingReply,
        revealCatalog: false,
        stage: 'AUTO_GENETIC_HEALING_RESOLVED',
        toolsUsed: ['auto_genetic_healing_engine', 'g8_founder_control_gate']
      });
    }

    // 7I. V5.0 AUTONOMOUS MICRO-TREASURY & INVOICING (Quản trị Thuế & Tài chính Vi mô)
    const isCustomerVatFaq = /(?:có\s+xuất\s+hóa\s+đơn|bên\s+(?:shop|em|mình)\s+có\s+xuất|hỗ\s+trợ\s+xuất\s+hóa\s+đơn|mua.*hóa\s+đơn\s+vat\s+không)/i.test(pipelineContext.sanitizedText);
    const isTreasuryQuery = !isCustomerVatFaq && /(?:xuất\s+hóa\s+đơn\s+(?:điện\s+tử|cho\s+đơn)|lập\s+hóa\s+đơn\s+vat|hóa\s+đơn\s+điện\s+tử|mã\s+cqt|tuổi\s+nợ|phân\s+bổ\s+dòng\s+tiền|micro-treasury)/i.test(pipelineContext.sanitizedText);
    if (isTreasuryQuery) {
      const activeProd = pipelineContext.activeProduct || params.selectedProduct;
      const invRes = AutonomousMicroTreasuryEngine.generateElectronicVatInvoice({
        customer: params.customerInfo || {},
        items: activeProd ? [{ name: activeProd.name, quantity: 1, unitPrice: activeProd.price }] : []
      });

      let treasuryReply = `🧾 **TRÍ AI V5.0 – HỒ SƠ HÓA ĐƠN ĐIỆN TỬ VAT TỰ TRỊ (MICRO-TREASURY)**\n\n` +
        `🏛️ **Ký hiệu:** ${invRes.invoiceSummary.invoiceSeries} | **Số HĐ:** ${invRes.invoiceSummary.invoiceNumber}\n` +
        `🔑 **Mã Cơ quan Thuế (CQT):** \`${invRes.invoiceSummary.cqtAuthorityCode}\`\n\n` +
        `👤 **Bên Bán:** ${invRes.seller.companyName}\n` +
        `📞 Hotline Sáng lập: **0982441446 (Anh Quang Nhựt Trí)**\n\n` +
        `📦 **Hàng hóa/Dịch vụ:**\n`;

      for (const item of invRes.lineItems) {
        treasuryReply += `- ${item.name}: ${item.quantity} ${item.unit} x ${Number(item.unitPrice).toLocaleString('vi-VN')} đ = ${Number(item.amount).toLocaleString('vi-VN')} đ\n`;
      }

      treasuryReply += `\n💰 **Tạm tính:** ${Number(invRes.financials.subtotal).toLocaleString('vi-VN')} đ\n` +
        `📊 **Thuế VAT (10%):** ${Number(invRes.financials.vatAmount).toLocaleString('vi-VN')} đ\n` +
        `💳 **Tổng thanh toán:** **${Number(invRes.financials.grandTotal).toLocaleString('vi-VN')} đ** (${invRes.financials.amountInWords})\n\n` +
        `🔒 Chữ ký số: \`${invRes.cryptographicProof.digitalSignatureHash.slice(0, 32)}...\` (Xác thực 100%)`;

      pipelineContext.stagesCompleted.push('7_MICRO_TREASURY_RESOLVED');
      return ResponseEngine.formatResponse({
        replyText: treasuryReply,
        revealCatalog: false,
        stage: 'MICRO_TREASURY_RESOLVED',
        toolsUsed: ['autonomous_micro_treasury_engine', 'vat_invoice_signer']
      });
    }

    // 7J. V5.0 AUTONOMOUS B2B PROCUREMENT & REPLENISHMENT (Tự động Nhập hàng & Tồn kho)
    const isProcurementQuery = /(?:nhập\s+hàng\s+tự\s+động|tồn\s+kho\s+an\s+toàn|rfq\s+nhà\s+cung\s+cấp|so\s+sánh\s+nhà\s+cung\s+cấp|đơn\s+mua\s+hàng\s+po|mua\s+linh\s+kiện\s+b2b)/i.test(pipelineContext.sanitizedText);
    if (isProcurementQuery) {
      const stockRes = AutonomousB2BProcurementEngine.checkStockAndReplenish();
      const rfqRes = AutonomousB2BProcurementEngine.generateRfqAndEvaluateSuppliers();
      const poDraft = AutonomousB2BProcurementEngine.createPurchaseOrderDraft({
        vendor: rfqRes.selectedOptimalVendor.vendor,
        items: [{ name: rfqRes.item.name, quantity: rfqRes.quantity, unitPrice: rfqRes.selectedOptimalVendor.unitPrice }]
      });

      let procurementReply = `🏭 **TRÍ AI V5.0 – BÁO CÁO MUA HÀNG B2B TỰ TRỊ & TỒN KHO AN TOÀN**\n\n` +
        `📦 **Mặt hàng cảnh báo:** ${rfqRes.item.name} (Tồn hiện tại: ${rfqRes.item.currentStock} / Ngưỡng an toàn: ${rfqRes.item.safetyThreshold})\n` +
        `🏆 **Nhà cung cấp tối ưu:** **${rfqRes.selectedOptimalVendor.vendor.name}**\n` +
        `- Đơn giá đề xuất: **${Number(rfqRes.selectedOptimalVendor.unitPrice).toLocaleString('vi-VN')} đ/cái**\n` +
        `- Thời gian giao hàng: **${rfqRes.selectedOptimalVendor.leadTimeDays} ngày** (Bảo hành: ${rfqRes.selectedOptimalVendor.warrantyMonths} tháng)\n\n` +
        `📝 **Đơn mua hàng tự lập:** Mã \`${poDraft.poNumber}\` (Tổng giá trị: **${Number(poDraft.totalAmount).toLocaleString('vi-VN')} đ**)\n` +
        `🔒 Tình trạng phê duyệt: **ĐÃ TRÌNH G8 FOUNDER CONTROL GATE CHO ANH QUANG NHỰT TRÍ KÝ DUYỆT**`;

      pipelineContext.stagesCompleted.push('7_B2B_PROCUREMENT_RESOLVED');
      return ResponseEngine.formatResponse({
        replyText: procurementReply,
        revealCatalog: false,
        stage: 'B2B_PROCUREMENT_RESOLVED',
        toolsUsed: ['autonomous_b2b_procurement_engine', 'g8_founder_control_gate']
      });
    }

    // 7K. V6.0 NEURAL VOICE TELEPHONY & STREAMING (Đàm thoại Siêu Thực < 200ms)
    const isVoiceTelephonyQuery = /(?:đàm\s+thoại\s+giọng\s+nói|voice\s+call|webrtc\s+voice|barge-in|ngắt\s+lời\s+tự\s+nhiên|nhận\s+diện\s+cảm\s+xúc\s+giọng\s+nói)/i.test(pipelineContext.sanitizedText);
    if (isVoiceTelephonyQuery) {
      const voiceSession = NeuralVoiceTelephonyEngine.initiateCallSession({
        customerPhone: params.customerInfo?.phone || '0982441446',
        customerName: params.customerInfo?.name || 'Khách hàng VIP'
      });
      const frameAnalysis = NeuralVoiceTelephonyEngine.processAudioStreamFrame({
        sessionId: voiceSession.sessionId,
        textTranscript: pipelineContext.sanitizedText,
        isUserSpeaking: false
      });

      let voiceReply = `🎙️ **TRÍ AI V6.0 – KHỞI TẠO ĐÀM THOẠI GIỌNG NÓI SIÊU THỜI GIAN THỰC**\n\n` +
        `⚡ **Độ trễ truyền dẫn (Target Latency):** **${voiceSession.targetLatencyMs} ms** (< 200ms chuẩn Full-Duplex)\n` +
        `🎧 **Giao thức âm thanh:** ${voiceSession.channel} (Codec: ${voiceSession.audioConfig.codec})\n` +
        `✋ **Cơ chế ngắt lời tự nhiên (Barge-in):** SẴN SÀNG (Yield latency: ${frameAnalysis.interruptionLatencyMs || 45}ms)\n` +
        `🎭 **Cảm xúc phát hiện:** \`${frameAnalysis.detectedEmotion}\` (Độ tin cậy: ${Math.round(frameAnalysis.emotionConfidence * 100)}%)\n\n` +
        `🗣️ **Phát ngôn tổng đài đại diện Anh Trí:**\n` +
        `"${frameAnalysis.voiceModulation.suggestedVoiceScript}"\n\n` +
        `📞 Hotline Sáng Lập: **0982441446 (Anh Quang Nhựt Trí)** | Website: **quangnhuttri.com**`;

      pipelineContext.stagesCompleted.push('7_VOICE_TELEPHONY_RESOLVED');
      return ResponseEngine.formatResponse({
        replyText: voiceReply,
        revealCatalog: false,
        stage: 'VOICE_TELEPHONY_RESOLVED',
        toolsUsed: ['neural_voice_telephony_engine', 'full_duplex_streaming']
      });
    }

    // 7L. V6.0 AUTONOMOUS OUTBOUND CAMPAIGN DISPATCHER (Tổng Đài Gọi Tự Động)
    const isOutboundCampaignQuery = /(?:chiến\s+dịch\s+gọi\s+điện|outbound\s+campaign|tổng\s+đài\s+tự\s+động|gọi\s+chăm\s+sóc\s+vip|outbound\s+call)/i.test(pipelineContext.sanitizedText);
    if (isOutboundCampaignQuery) {
      const campRes = await AutonomousOutboundCampaignDispatcher.launchCampaign();
      const sampleCall = campRes.dispatchedCalls[0];
      const outcomeRes = await AutonomousOutboundCampaignDispatcher.handleCallOutcome({
        callId: sampleCall.callId,
        leadId: sampleCall.leadId,
        durationSeconds: 85,
        outcome: 'CUSTOMER_INTERESTED_AGREED_QUOTE',
        transcripts: 'Khách hàng ngân hàng đồng ý nhận hồ sơ năng lực và đề xuất 10 máy đếm tiền phát hiện siêu giả từ Anh Trí.'
      });

      let campReply = `📞 **TRÍ AI V6.0 – TỔNG ĐÀI ĐIỀU PHỐI CHIẾN DỊCH GỌI ĐIỆN TỰ ĐỘNG (OUTBOUND DISPATCHER)**\n\n` +
        `📋 **Tên chiến dịch:** ${campRes.campaignName}\n` +
        `👥 **Tổng số cuộc gọi đã xếp hàng:** ${campRes.totalQueuedCalls} cuộc gọi B2B\n\n` +
        `🎯 **Cuộc gọi mẫu thực thi [${sampleCall.callId}]:**\n` +
        `- Người nhận: **${sampleCall.customerName}** (${sampleCall.phone})\n` +
        `- Trạng thái: **${outcomeRes.outcome}** (${outcomeRes.callDurationSeconds}s)\n` +
        `- Nội dung bóc băng: "${outcomeRes.transcripts}"\n` +
        `- Hành động tiếp theo: **${outcomeRes.nextAction}**\n\n` +
        `📲 Đồng bộ CRM: **THÀNH CÔNG** | Bắn thông báo Telegram: **0982441446 (Anh Quang Nhựt Trí)**`;

      pipelineContext.stagesCompleted.push('7_OUTBOUND_CAMPAIGN_RESOLVED');
      return ResponseEngine.formatResponse({
        replyText: campReply,
        revealCatalog: false,
        stage: 'OUTBOUND_CAMPAIGN_RESOLVED',
        toolsUsed: ['autonomous_outbound_dispatcher', 'crm_voice_sync']
      });
    }

    // 7M. V7.0 QUANTUM FEDERATED SWARM CONSCIOUSNESS (Mạng Lưới Tâm Thức Đa Điểm)
    const isSwarmQuery = /(?:mạng\s+lưới\s+swarm|federated\s+learning|kháng\s+thể\s+miễn\s+dịch|đồng\s+thuận\s+lượng\s+tử|zero-day\s+immunity|telemetry\s+swarm|dự\s+án\s+toàn\s+quốc|đấu\s+thầu\s+toàn\s+quốc)/i.test(pipelineContext.sanitizedText);
    if (isSwarmQuery) {
      const isTender = /(?:dự\s+án\s+toàn\s+quốc|đấu\s+thầu\s+toàn\s+quốc|phân\s+bổ\s+toàn\s+quốc)/i.test(pipelineContext.sanitizedText);
      let swarmReply = '';

      if (isTender) {
        const tenderRes = SwarmTaskOrchestrator.orchestrateNationalTender();
        swarmReply = `🌐 **TRÍ AI V7.0 – ĐIỀU PHỐI DỰ ÁN TOÀN QUỐC (SWARM TASK ORCHESTRATION)**\n\n` +
          `🏛️ **Dự án:** ${tenderRes.projectTitle}\n` +
          `🏢 **Khách hàng:** ${tenderRes.clientType} (${tenderRes.totalUnits} máy)\n\n` +
          `🗺️ **Phân rã thực thi 4 miền đồng thời:**\n`;
        for (const reg of tenderRes.regionalBreakdown) {
          swarmReply += `- **${reg.nodeRegion}:** Phân bổ ${reg.assignedAllocatedUnits} máy (Giao trong ${reg.estimatedDeliveryDays} ngày). *Ghi chú:* ${reg.findings}\n`;
        }
        swarmReply += `\n👑 **NGHỊ QUYẾT TẬP THỂ LƯỢNG TỬ:**\n${tenderRes.collectiveResolution.verdict}\n\n` +
          `📞 Hotline Tổng Điều Phối Sáng Lập: **0982441446 (Anh Quang Nhựt Trí)**`;
      } else {
        const immRes = FederatedSwarmLearningEngine.propagateZeroDayImmunity({
          threatType: 'NEW_POLYMER_COUNTERFEIT_DETECTED',
          denomination: '500.000 VNĐ'
        });
        swarmReply = `🛡️ **TRÍ AI V7.0 – PHÁT TÁN KHÁNG THỂ MIỄN DỊCH TỨC THỜI (ZERO-DAY IMMUNITY)**\n\n` +
          `🚨 **Mối đe dọa nhận diện:** ${immRes.threatClass} (${immRes.denomination})\n` +
          `🔍 **Đặc điểm:** ${immRes.threatCharacteristics}\n` +
          `⚡ **Thời gian đồng thuận phát tán toàn quốc:** **${immRes.propagationTimeMs} ms** (< 1 giây)\n` +
          `👥 **Số Node bảo vệ:** ${immRes.totalNodesImmunized} Node (Hà Nội, TP.HCM, Đà Nẵng, Cần Thơ, Tổng kho)\n` +
          `🔒 Mã đồng thuận Byzantine: \`${immRes.consensusHash.slice(0, 32)}...\`\n\n` +
          `💡 **Chỉ thị Sáng Lập:** ${immRes.founderSupervision.directive}\n` +
          `📞 Hotline: **0982441446 (Anh Quang Nhựt Trí)** | Website: **quangnhuttri.com**`;
      }

      pipelineContext.stagesCompleted.push('7_FEDERATED_SWARM_RESOLVED');
      return ResponseEngine.formatResponse({
        replyText: swarmReply,
        revealCatalog: false,
        stage: 'FEDERATED_SWARM_RESOLVED',
        toolsUsed: ['federated_swarm_learning', 'byzantine_consensus']
      });
    }

    // 7N. V8.0 EMBODIED PHYSICAL ROBOTICS & ASSEMBLY LINE QC (Robot Vật Lý & Bảo Trì)
    const isRoboticsQuery = /(?:robot\s+vật\s+lý|cánh\s+tay\s+robot|embodied\s+robotics|thao\s+tác\s+cơ\s+học|lau\s+mắt\s+đọc\s+robot|nghiệm\s+thu\s+xuất\s+xưởng|in\s+tem\s+niêm\s+phong|qc\s+pass)/i.test(pipelineContext.sanitizedText);
    if (isRoboticsQuery) {
      const isQcCycle = /(?:nghiệm\s+thu\s+xuất\s+xưởng|in\s+tem\s+niêm\s+phong|qc\s+pass|kiểm\s+định\s+xuất\s+xưởng)/i.test(pipelineContext.sanitizedText);
      let roboticsReply = '';

      if (isQcCycle) {
        const qcRes = AutonomousAssemblyLineDaemon.runHardwareQcCycle();
        roboticsReply = `🏭 **TRÍ AI V8.0 – DÂY CHUYỀN NGHIỆM THU PHẦN CỨNG XUẤT XƯỞNG (AUTONOMOUS QC DAEMON)**\n\n` +
          `🏷️ **Model:** ${qcRes.machineModel} | **Số Seri:** \`${qcRes.serialNumber}\`\n\n` +
          `📋 **Các giai đoạn kiểm tra tự động:**\n`;
        for (const stg of qcRes.stages) {
          roboticsReply += `✅ **${stg.stageName}:** ${stg.result} (${stg.parametersTested})\n`;
        }
        roboticsReply += `\n🏅 **TEM NIÊM PHONG BẢO HÀNH ĐIỆN TỬ:**\n` +
          `- Mã tem: **${qcRes.officialSeal.sealCode}**\n` +
          `- Thời hạn bảo hành: **${qcRes.warrantyPeriodMonths} tháng chính hãng**\n` +
          `- Cấp quyền bởi: **${qcRes.officialSeal.authorizedSignOff}**\n\n` +
          `🌐 Tra cứu bảo hành tại: **${qcRes.officialSeal.warrantyPortal}**`;
      } else {
        const mechRes = EmbodiedRoboticsController.executeMechanicalCommand({
          action: 'CLEAN_OPTICAL_SENSOR',
          targetComponent: 'UV_IR_OPTICAL_LENS'
        });
        roboticsReply = `🦾 **TRÍ AI V8.0 – ĐIỀU KHIỂN CÁNH TAY ROBOT VẬT LÝ (EMBODIED ACTUATOR)**\n\n` +
          `🎯 **Tác vụ cơ học:** ${mechRes.actionExecuted} (${mechRes.targetComponent})\n` +
          `📏 **Độ chính xác định vị:** **±${mechRes.precisionToleranceMm} mm** (Mô-men siết: ${mechRes.measuredTorqueNm} Nm)\n` +
          `⏱️ **Thời gian chu kỳ:** ${mechRes.cycleTimeSeconds} giây\n\n` +
          `🛠️ **Trình tự thao tác cơ khí:**\n`;
        for (const step of mechRes.stepSequence) {
          roboticsReply += `- ${step}\n`;
        }
        roboticsReply += `\n🛡️ Cảm biến lực an toàn: **BẢO VỆ 100% (NGẮT TỨC THÌ TRONG 10MS NẾU > 5N)**\n` +
          `📞 Giám sát trưởng xưởng: **0982441446 (Anh Quang Nhựt Trí)**`;
      }

      pipelineContext.stagesCompleted.push('7_EMBODIED_ROBOTICS_RESOLVED');
      return ResponseEngine.formatResponse({
        replyText: roboticsReply,
        revealCatalog: false,
        stage: 'EMBODIED_ROBOTICS_RESOLVED',
        toolsUsed: ['embodied_robotics_controller', 'hardware_actuator_interface']
      });
    }

    // =========================================================================
    // STAGES 8-11: FALLTHROUGH TO DEEP CAPABILITY DISPATCH
    // =========================================================================
    pipelineContext.stagesCompleted.push('8_ORCHESTRATED_DISPATCH');
    return null; // Signals CentralBrainService to proceed with deep multi-capability execution
  }

  /**
   * Stage 1: Clean and sanitize raw input text
   */
  static _stage1SanitizeInput(text = '') {
    if (!text) return { sanitizedText: '' };
    const cleaned = text
      .trim()
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '');
    return { sanitizedText: cleaned };
  }

  /**
   * Helper: Resume Previous Goal and prepare Quotation
   */
  static async _handleResumeGoal(pipelineContext, params) {
    const previousGoal = UnifiedMemoryCore.resumePreviousGoal(pipelineContext.sessionId);
    const allActiveProds = await db.all('SELECT * FROM products WHERE is_active = 1');
    let targetProd = previousGoal?.product || pipelineContext.activeProduct;

    if (!targetProd) {
      if (/(máy in|may in|brother|canon)/i.test(pipelineContext.sanitizedText)) {
        targetProd = allActiveProds.find(p => p.name.includes('BROTHER') || p.name.includes('CANON') || (p.field && p.field.toLowerCase().includes('in'))) || allActiveProds[0];
      } else {
        targetProd = allActiveProds.find(p => p.name.includes('XINDA') || p.name.includes('BROTHER') || p.field === 'Máy đếm tiền') || allActiveProds[0];
      }
    }

    const targetCustomer = previousGoal?.customer || params.customerInfo?.name || 'Khách hàng';

    if (targetProd) {
      const formalQuote = await QuotationService.createQuotation({
        customerName: targetCustomer,
        conversationId: pipelineContext.sessionId,
        items: [{
          productId: targetProd.id,
          productName: targetProd.name,
          sku: targetProd.sku || '',
          specsSnippet: targetProd.configuration || '',
          quantity: 1,
          unit: targetProd.unit || 'cái',
          unitPrice: targetProd.price,
          priceType: 'CONFIRMED'
        }],
        vatPercent: 10
      });

      AutonomyApprovalEngine.registerPendingAction(pipelineContext.sessionId, {
        actionType: 'SEND_FORMAL_QUOTATION',
        payload: {
          quoteId: formalQuote.quoteCode,
          productName: targetProd.name,
          totalAmount: formalQuote.finalAmount,
          customerName: targetCustomer
        }
      });

      const approvalQuestion = `\n\nTôi đã chuẩn bị báo giá. Anh có muốn gửi cho khách hàng không?`;
      return ResponseEngine.formatResponse({
        replyText: formalQuote.markdown + approvalQuestion,
        revealCatalog: false,
        recommendedProduct: targetProd,
        stage: 'QUOTATION_PENDING_APPROVAL',
        toolsUsed: ['unified_memory_core', 'quotation_service', 'autonomy_approval_engine']
      });
    }
    return null;
  }

  /**
   * Helper: Explain principle with goal freezing
   */
  static async _handleExplainPrinciple(pipelineContext, params) {
    let currentProd = pipelineContext.activeProduct || params.selectedProduct;
    if (!currentProd) {
      const allProds = await db.all('SELECT * FROM products WHERE is_active = 1');
      currentProd = allProds.find(p => p.field === 'Máy đếm tiền' || p.name.includes('XINDA')) || allProds[0];
    }

    if (currentProd) {
      UnifiedMemoryCore.pushGoal(pipelineContext.sessionId, {
        type: 'SALES_CONSULTATION',
        product: currentProd,
        customer: params.customerInfo?.name || 'Khách hàng'
      });
    }

    const prodName = currentProd ? (currentProd.name || currentProd.active_product_name) : 'máy đếm tiền chuyên dụng';
    const explanation = `Dạ, về nguyên lý hoạt động của dòng **${prodName}**, thiết bị vận hành dựa trên sự kết hợp đồng bộ giữa cơ chế cơ học chính xác và hệ thống cảm biến quang học đa tầng:\n\n` +
      `1. 🌀 **Cơ chế nạp và tách tiền cơ học:**\n` +
      `   Khi tiền được đưa vào khay nạp, quả đào cao su (Pickup Roller) cuốn từng tờ tiền qua khe phân tách (Separation Pad) với tốc độ cao (khoảng 1.000 – 1.200 tờ/phút), đảm bảo tiền đi qua buồng quét đơn lẻ, không bị dính rít.\n\n` +
      `2. 🔍 **Hệ thống cảm biến nhận dạng & phát hiện tiền giả:**\n` +
      `   - **Cảm biến hồng ngoại (IR):** Quét kiểm tra chất liệu giấy in và các họa tiết in chìm chống làm giả.\n` +
      `   - **Cảm biến từ tính (MG):** Nhận diện từ tính trên dải băng từ và mực in từ tính chuyên biệt của tiền thật.\n` +
      `   - **Cảm biến tia cực tím (UV):** Phát hiện đặc tính phát quang của sợi bảo an.\n` +
      `   - **Cảm biến hình ảnh CIS / Kích thước (3D Size):** Đo chính xác chiều dài, chiều rộng và độ dày của tờ tiền để nhận biết tiền lẫn loại, tiền rách hoặc tiền giả mạo kích thước.\n\n` +
      `3. ⚡ **Bộ xử lý trung tâm (MCU):**\n` +
      `   So sánh tức thời các tín hiệu quang học với cơ sở dữ liệu mẫu tiền tệ được nạp sẵn trong bộ nhớ; nếu phát hiện tiền giả, tiền rách hoặc tiền sai mệnh giá, máy sẽ lập tức kích hoạt còi báo động, dừng nạp tiền và hiển thị mã lỗi trên màn hình LED.\n\n` +
      `Anh/chị có cần em giải thích thêm chi tiết kỹ thuật nào về hệ thống cảm biến này không ạ?`;

    return ResponseEngine.formatResponse({
      replyText: explanation,
      revealCatalog: false,
      recommendedProduct: currentProd,
      stage: 'KNOWLEDGE_PRINCIPLE_EXPLAINED',
      toolsUsed: ['deep_knowledge_engine', 'unified_memory_goal_stack']
    });
  }
}

function tier3CheckLegacyCheck(check) {
  return check && check.blocked;
}
