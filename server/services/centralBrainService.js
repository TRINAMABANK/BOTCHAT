/**
 * TRÍ AI - CENTRAL BRAIN SERVICE & SMART TOOL ORCHESTRATOR
 * 
 * Architecture: ONE BRAIN – MANY CAPABILITIES – ONE ROBOT
 * Central Brain coordinates between:
 *  - Sales Engine Adapter (Products, Pricing, Orders, Column 2 Sync)
 *  - RAG Hybrid Search (Global Knowledge & Private Org Documents)
 *  - Structured Excel Engine (Exact Numeric Aggregations & Row Queries)
 *  - Internet Research Tool (Real-time External Verification)
 */

import { randomUUID } from 'crypto';
import db from '../db.js';
import { callGemini } from '../geminiService.js';
import { SalesEngineAdapter, SALES_ENGINE_TOOL_DEFINITION } from '../adapters/salesEngineAdapter.js';
import { RagService } from './ragService.js';
import { ExcelParser } from './parsers/excelParser.js';
import { WebSearchService } from './webSearchService.js';
import { QuotationService } from './quotationService.js';

// TRÍ AI Smart Intelligence 2.0 Engines
import { IntentEngine } from './intelligence/intentEngine.js';
import { ReasoningEngine } from './intelligence/reasoningEngine.js';
import { MemoryEngine } from './intelligence/memoryEngine.js';
import { VerificationEngine } from './intelligence/verificationEngine.js';
import { LiveWebsiteRetrieval } from './intelligence/liveWebsiteRetrieval.js';
import { ResponseEngine } from './intelligence/responseEngine.js';
import { ToolOrchestrator } from './intelligence/toolOrchestrator.js';
import { LearningCaptureEngine } from './intelligence/learningCaptureEngine.js';
import { LearningIngestionEngine } from './intelligence/learningIngestionEngine.js';
import { SmartSalesConsultant } from './intelligence/smartSalesConsultant.js';
import { UniversalSalesConsultant } from './intelligence/universalSalesConsultant.js';
import { AppointmentHandler } from './intelligence/appointmentHandler.js';
import { ContextEngine } from './intelligence/contextEngine.js';
import { SecretaryHandler } from './intelligence/secretaryHandler.js';
import { SecretaryAgent } from './secretary/secretaryAgent.js';
import { HumanMemoryEngine } from './intelligence/humanMemoryEngine.js';
import { PlanningEngine } from './intelligence/planningEngine.js';
import { ActiveProductContext } from './intelligence/activeProductContext.js';
import { CrmLeadService } from './crmLeadService.js';
import { ServiceConsultant } from './serviceConsultant.js';
import { KnowledgeGraphEngine } from './intelligence/knowledgeGraphEngine.js';
import { DeepResearchEngine } from './intelligence/deepResearchEngine.js';
import { MetacognitionEngine } from './intelligence/metacognitionEngine.js';
import { DomainRegistry } from './domains/domainRegistry.js';
import { WeatherService } from './weather/weatherService.js';
import { NaturalHumanConversationEngine } from './intelligence/naturalHumanConversationEngine.js';
import { MultiThreadConversationEngine } from './intelligence/multiThreadConversationEngine.js';
import { UnifiedMemoryCore, TRUTH_TYPES } from './intelligence/unifiedMemoryCore.js';
import { AutonomyApprovalEngine } from './intelligence/autonomyApprovalEngine.js';
import { CentralBrainOrchestrator } from './centralBrainOrchestrator.js';
import { FounderIdentityEngine, FOUNDER_INFO } from './identity/founderIdentityEngine.js';
import { QuantumEngineAdapter } from './adapters/quantumEngineAdapter.js';
import { VerifyAndControlEngine } from './intelligence/verifyAndControlEngine.js';
import { InternalMonologueEngine } from './intelligence/internalMonologueEngine.js';
import { AutonomousCognitiveDaemon } from './intelligence/autonomousCognitiveDaemon.js';
import { DigitalCoFounderCouncil } from './intelligence/digitalCoFounderCouncil.js';
import ExpertCouncilManager from './intelligence/expertCouncilManager.js';
import { MarketRadarEngine } from './intelligence/marketRadarEngine.js';
import ConversionAnalyticsService from './conversionAnalyticsService.js';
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
import { LivingMemoryConsolidator } from './intelligence/livingMemoryConsolidator.js';
import { G14BioCognitiveEngine } from './intelligence/g14BioCognitiveEngine.js';
import { G16CollectiveEngine } from './intelligence/g16CollectiveEngine.js';
import { G15SensoryEngine } from './multimodal/g15SensoryEngine.js';
import G12MultiAgentEngine from './intelligence/g12MultiAgentEngine.js';

/**
 * Clean unwanted search engine links and placeholder citation artifacts
 */
export function sanitizeAiResponse(text = '') {
  if (!text) return '';
  return text
    .replace(/\[Nguồn:\s*https?:\/\/(?:www\.)?duckduckgo\.com[^\s\]]*\]/gi, '')
    .replace(/\[Nguồn:\s*.*duckduckgo.*\]/gi, '')
    .replace(/\(https?:\/\/(?:www\.)?duckduckgo\.com[^\s)]*\)/gi, '')
    .replace(/https?:\/\/(?:www\.)?duckduckgo\.com\S*/gi, '')
    .replace(/\[Nguồn:\s*\]/gi, '')
    .trim();
}

/**
 * Tool Specifications for Central Brain Function Calling
 */
export const CENTRAL_BRAIN_TOOLS = [
  // 1. Sales Engine Tool
  SALES_ENGINE_TOOL_DEFINITION,

  // 1B. Supplier Catalog & Quotation Tools
  {
    type: 'function',
    function: {
      name: 'lookup_supplier_products',
      description: 'Tra cứu sản phẩm, thông số kỹ thuật, hình ảnh và đơn giá tham khảo từ kho sản phẩm nhà cung cấp đã thu thập và kiểm duyệt.',
      parameters: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'Tên hoặc từ khóa sản phẩm cần tìm' },
          category: { type: 'string', description: 'Danh mục sản phẩm (ví dụ: Laptop, Máy in, Linh kiện...)' },
          brand: { type: 'string', description: 'Hãng sản xuất (Dell, HP, Canon...)' },
          max_price: { type: 'number', description: 'Mức giá tối đa (VNĐ)' }
        },
        required: ['query']
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'generate_formal_quotation',
      description: 'Thiết lập bảng báo giá sản phẩm chính thức với mã báo giá, chi tiết đơn giá, số lượng, thuế VAT 10% và ghi rõ nguồn giá tham khảo/xác nhận khi khách hàng yêu cầu báo giá.',
      parameters: {
        type: 'object',
        properties: {
          product_name: { type: 'string', description: 'Tên sản phẩm cần lập báo giá' },
          quantity: { type: 'integer', description: 'Số lượng cần mua (mặc định 1 nếu khách chưa nói)' },
          customer_name: { type: 'string', description: 'Tên khách hàng hoặc tên công ty' },
          customer_phone: { type: 'string', description: 'Số điện thoại liên hệ' }
        },
        required: ['product_name']
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'live_website_retrieval',
      description: 'Truy xuất trực tiếp trang sản phẩm từ website nhà cung cấp đã đăng ký khi cần kiểm tra thông tin, giá bán và đường dẫn sản phẩm thực tế theo thời gian thực.',
      parameters: {
        type: 'object',
        properties: {
          product_query: { type: 'string', description: 'Tên hoặc từ khóa sản phẩm cần tìm' }
        },
        required: ['product_query']
      }
    }
  },

  // 2. Knowledge Base Search Tool
  {
    type: 'function',
    function: {
      name: 'search_knowledge_base',
      description: 'Tra cứu thông tin, dữ liệu, quy định, hướng dẫn, chính sách và tài liệu tri thức đã được nạp vào hệ thống (PDF, Word, Excel, Website). Hãy gọi tool này khi người dùng hỏi thông tin cần đối chiếu với tài liệu hoặc kiến thức đã nạp.',
      parameters: {
        type: 'object',
        properties: {
          search_query: {
            type: 'string',
            description: 'Từ khóa hoặc câu hỏi cần tra cứu trong kho tài liệu'
          },
          knowledge_scope: {
            type: 'string',
            enum: ['all', 'global', 'private'],
            description: 'Phạm vi tri thức: all (cả chung và riêng), global (kho chung), private (nội bộ doanh nghiệp)'
          }
        },
        required: ['search_query']
      }
    }
  },

  // 3. Structured Excel Query Tool
  {
    type: 'function',
    function: {
      name: 'query_excel_data',
      description: 'Truy vấn, tính toán số liệu chính xác (Tổng SUM, Trung bình AVG, Đếm COUNT, Lọc dòng) trên các bảng tính Excel và CSV đã được tải lên hệ thống.',
      parameters: {
        type: 'object',
        properties: {
          sheet_name: {
            type: 'string',
            description: 'Tên sheet hoặc bảng tính cần truy vấn'
          },
          filter_column: {
            type: 'string',
            description: 'Tên cột cần lọc điều kiện'
          },
          filter_value: {
            type: 'string',
            description: 'Giá trị cần lọc'
          },
          aggregate_function: {
            type: 'string',
            enum: ['SUM', 'AVG', 'COUNT', 'MIN', 'MAX'],
            description: 'Hàm tính toán số học trên cột'
          },
          aggregate_column: {
            type: 'string',
            description: 'Tên cột số liệu cần tính toán'
          }
        }
      }
    }
  },

  // 4. Web Search Tool
  {
    type: 'function',
    function: {
      name: 'search_web_internet',
      description: 'Tra cứu thông tin, sự kiện thời sự, hoặc kiểm chứng kiến thức bên ngoài Internet khi câu hỏi không có trong cơ sở dữ liệu nội bộ.',
      parameters: {
        type: 'object',
        properties: {
          query: {
            type: 'string',
            description: 'Cụm từ tìm kiếm trên Internet'
          }
        },
        required: ['query']
      }
    }
  }
];

export class CentralBrainService {
  /**
   * Run Latent Autonomous Cognitive Contemplation Daemon (Level 5 Transcendent Core)
   */
  static async runAutonomousCognitiveDaemon(options = {}) {
    return await AutonomousCognitiveDaemon.contemplateBusinessOpportunities(options);
  }

  /**
   * V4.0 Pillar 1: Convene Digital Co-Founder Council (5-Agent Swarm)
   */
  static conveneCoFounderCouncil(params = {}) {
    return DigitalCoFounderCouncil.conveneCouncil(params);
  }

  /**
   * Verified Multi-Specialist Expert Council Deliberation with SQLite Audit Trail
   */
  static async conveneVerifiedExpertCouncil(params = {}) {
    return await ExpertCouncilManager.conductVerifiedCouncilDeliberation(params);
  }

  static async _attachCouncilVerificationIfHighStakes({ query, matchedProducts = [], conversationId, orgId, toolsUsed = [] }) {
    const highStakesRegex = /(?:ngân\s+hàng|doanh\s+nghiệp|chi\s+nhánh|đấu\s+thầu|hợp\s+đồng|chiết\s+khấu|hóa\s+đơn|vat|tco|bảo\s+mật|báo\s+giá)/i;
    if (!highStakesRegex.test(query || '')) return toolsUsed;
    try {
      const councilAudit = await ExpertCouncilManager.conductVerifiedCouncilDeliberation({
        topic: 'Kiểm chứng tư vấn doanh nghiệp thời gian thực',
        query,
        matchedProducts,
        conversationId,
        orgId,
        useLlmSynthesis: false
      });
      if (councilAudit?.qaVerified) {
        return [...new Set([...toolsUsed, 'expert_council_verified'])];
      }
    } catch {
      // Non-blocking audit hook
    }
    return toolsUsed;
  }

  /**
   * V4.0 Pillar 2: Scan 24/7 Market Radar & Competitor Intelligence
   */
  static scanMarketRadar(options = {}) {
    return MarketRadarEngine.scanMarket(options);
  }

  /**
   * V4.0 Pillar 3: Hardware Multi-Modal Vision & Diagnostic Intuition
   */
  static diagnoseHardwareVision(payload = {}) {
    return HardwareVisionIntuition.diagnoseHardware(payload);
  }

  /**
   * V4.0 Pillar 4: Auto-Genetic Healing Engine (Post-Mortem Lost Lead Recovery)
   */
  static async runAutoGeneticHealing(options = {}) {
    return await AutoGeneticHealingEngine.runPostMortemAnalysis(options);
  }

  /**
   * V5.0 Pillar 5.1: Autonomous Micro-Treasury & Invoice Engine
   */
  static generateVatInvoice(params = {}) {
    return AutonomousMicroTreasuryEngine.generateElectronicVatInvoice(params);
  }

  static manageReceivables(params = {}) {
    return AutonomousMicroTreasuryEngine.manageReceivablesAndAging(params);
  }

  static allocateCashFlow(params = {}) {
    return AutonomousMicroTreasuryEngine.allocateCashFlow(params);
  }

  /**
   * V5.0 Pillar 5.2: Autonomous B2B Procurement & Inventory Replenishment
   */
  static checkProcurementStock(customStock = null) {
    return AutonomousB2BProcurementEngine.checkStockAndReplenish(customStock);
  }

  static evaluateProcurementRfq(params = {}) {
    return AutonomousB2BProcurementEngine.generateRfqAndEvaluateSuppliers(params);
  }

  static createPurchaseOrderDraft(params = {}) {
    return AutonomousB2BProcurementEngine.createPurchaseOrderDraft(params);
  }

  /**
   * V6.0 Pillar 6.1: Neural Voice Telephony Engine
   */
  static initiateVoiceSession(params = {}) {
    return NeuralVoiceTelephonyEngine.initiateCallSession(params);
  }

  static processVoiceFrame(framePayload = {}) {
    return NeuralVoiceTelephonyEngine.processAudioStreamFrame(framePayload);
  }

  /**
   * V6.0 Pillar 6.2: Autonomous Outbound Campaign Dispatcher
   */
  static async launchOutboundVoiceCampaign(options = {}) {
    return await AutonomousOutboundCampaignDispatcher.launchCampaign(options);
  }

  static async handleOutboundCallOutcome(callResult = {}) {
    return await AutonomousOutboundCampaignDispatcher.handleCallOutcome(callResult);
  }

  /**
   * V7.0 Pillar 7.1 & 7.2: Quantum Federated Swarm Learning & Orchestration
   */
  static propagateSwarmImmunity(threatPayload = {}) {
    return FederatedSwarmLearningEngine.propagateZeroDayImmunity(threatPayload);
  }

  static getSwarmTelemetry() {
    return FederatedSwarmLearningEngine.getSwarmNetworkTelemetry();
  }

  static orchestrateSwarmProject(projectParams = {}) {
    return SwarmTaskOrchestrator.orchestrateNationalTender(projectParams);
  }

  /**
   * V8.0 Pillar 8.1 & 8.2: Embodied Robotics & Autonomous Assembly Line
   */
  static initRoboticsSession(params = {}) {
    return EmbodiedRoboticsController.initializeRoboticsSession(params);
  }

  static executeRoboticsCommand(commandPayload = {}) {
    return EmbodiedRoboticsController.executeMechanicalCommand(commandPayload);
  }

  static runHardwareQc(options = {}) {
    return AutonomousAssemblyLineDaemon.runHardwareQcCycle(options);
  }

  /**
   * Main entry point for One Brain conversation processing (with persistence & active context tracking)
   */
  static async processChat(params = {}) {
    const startTime = Date.now();
    if (!params.conversationId) {
      params.conversationId = `conv_${randomUUID()}`;
    }
    const res = await this._processChatInternal(params);

    const msg = (params.message || '').trim();
    const orgId = params?.orgId || 'org_default';
    const msgPhoneHint = CrmLeadService.extractPhoneNumber(msg);
    const resolvedIdentity = await G12MultiAgentEngine.resolveCanonicalCustomer({
      orgId,
      phone: params?.customerInfo?.phone || msgPhoneHint || '',
      userId: params?.userId,
      conversationId: params?.conversationId
    }).catch(() => null);
    const customerKey = (resolvedIdentity?.canonicalKey && resolvedIdentity.canonicalKey !== 'usr_anonymous')
      ? resolvedIdentity.canonicalKey
      : (params?.customerInfo?.phone || params?.userId || params?.conversationId || 'usr_anonymous');
    const isOwner = Boolean(params?.user?.role && ['owner', 'admin', 'superadmin'].includes(String(params.user.role).toLowerCase()));

    // G14 Affective Profile + Amygdala Pain Reflex Check + G44 Two-Speed + G16 Collective Refinement
    let activeCustomerProfile = null;
    if (res && res.success) {
      try {
        activeCustomerProfile = await G14BioCognitiveEngine.inferAndUpdateCustomerProfile({
          orgId,
          customerKey,
          message: msg,
          isOwner
        });

        if (res.reply) {
          const painCheck = await G14BioCognitiveEngine.checkPainReflexes({
            message: msg,
            draftReply: res.reply,
            orgId
          });
          if (painCheck?.safeDraftReply) {
            res.reply = painCheck.safeDraftReply;
          }
          if (painCheck?.triggered) {
            res.toolsUsed = [...new Set([...(res.toolsUsed || []), 'g14_pain_reflex_guard'])];
            res.painReflexHint = painCheck.correctiveHint || null;
          }
        }

        const speedTier = G16CollectiveEngine.classifyCognitiveTier(msg, res);
        res.cognitiveTier = speedTier;

        if (speedTier === 'SYSTEM2_DEEP' && res.reply) {
          const useLlmSys2 = params?.deepSystem2Llm !== undefined
            ? Boolean(params.deepSystem2Llm)
            : Boolean(process.env.NODE_ENV !== 'test' && (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY));

          const sys2 = await InternalMonologueEngine.deliberateAsync(
            msg,
            { ...params, customerProfile: activeCustomerProfile, forceSystem2: true },
            { useLlm: useLlmSys2 }
          );
          if (sys2?.activeSystem2) {
            res.system2Deliberation = {
              mode: sys2.mode,
              selectedBranch: sys2.selectedBranch,
              branchesCount: (sys2.branches || []).length
            };
            res.toolsUsed = [...new Set([...(res.toolsUsed || []), 'g14_system2_deliberation'])];
          }

          const g16 = await G16CollectiveEngine.refineResponseCollectively({
            message: msg,
            draftReply: res.reply,
            stage: res.stage || 'GENERAL',
            orgId,
            customerProfile: activeCustomerProfile,
            system2Result: sys2,
            recommendedProduct: res.recommendedProduct || params?.selectedProduct || null,
            causalSolutionChain: params?.causalSolutionChain || null,
            painReflexHint: res?.painReflexHint || '',
            useLlm: useLlmSys2
          });
          if (g16?.applied && g16.refinedReply) {
            const postPainCheck = await G14BioCognitiveEngine.checkPainReflexes({
              message: msg,
              draftReply: g16.refinedReply,
              orgId
            }).catch(() => null);
            res.reply = postPainCheck?.safeDraftReply || g16.refinedReply;
            res.g16Collective = {
              mode: g16.mode,
              speedTier: g16.speedTier,
              adaptedStyle: g16.adaptedStyle,
              conflictResolved: g16.conflictResolved,
              perspectivesCount: g16.perspectivesCount
            };
            res.toolsUsed = [...new Set([...(res.toolsUsed || []), 'g16_collective_synthesis'])];
          }
        } else if (res.reply && !['FOUNDER_IDENTITY_RESOLVED', 'OWNER_DAILY_TRAFFIC_REPORT', 'OWNER_TASK_RECORDED', 'QUOTATION_CREATED', 'WEATHER_FORECAST_RESOLVED', 'CONVERSATIONAL_CHAT'].includes(String(res.stage || ''))) {
          const ownerTip = await G16CollectiveEngine.matchOwnerTaughtAdvice(msg, orgId);
          if (ownerTip && !res.reply.includes(ownerTip.slice(0, 24))) {
            res.reply += `\n\n📌 **Kinh nghiệm từ Shop Anh Trí:** ${ownerTip}`;
            res.toolsUsed = [...new Set([...(res.toolsUsed || []), 'owner_taught_procedure_recall'])];
          }
        }
        if (activeCustomerProfile) {
          res.customerProfile = {
            style: activeCustomerProfile.style_preference,
            budgetSensitivity: activeCustomerProfile.budget_sensitivity
          };
        }
      } catch {}
    }

    // Guaranteed Lead Capture & Telegram Push Notification on ANY message with phone number
    const phone = CrmLeadService.extractPhoneNumber(msg);
    if (phone) {
      try {
        const enrichedLead = await CrmLeadService.enrichLeadData({
          customerName: params.customerInfo?.name || `Khách ${phone}`,
          phone,
          email: params.customerInfo?.email || null,
          conversationId: params.conversationId,
          currentMessage: msg,
          activeProduct: params.selectedProduct || res?.recommendedProduct || null,
          db,
          source: 'TRÍ AI Humanoid Widget',
          widgetId: 'WIDGET_HUMANOID_V1'
        });

        // Check if lead already exists in this conversation
        const existingLead = await db.get(
          'SELECT id FROM leads WHERE conversation_id = ? AND phone = ?',
          [params.conversationId, phone]
        );

        if (!existingLead) {
          await db.run(
            `INSERT INTO leads (
              id, customer_name, phone, email, product_id, product_name, quantity, customer_requirement,
              conversation_id, website_source, widget_id, consent_to_contact, created_time, lead_status, notes, updated_at,
              brand, model, products_json, conversation_summary
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              enrichedLead.id,
              enrichedLead.customer_name,
              enrichedLead.phone,
              enrichedLead.email,
              enrichedLead.product_id,
              enrichedLead.product_name,
              enrichedLead.quantity,
              enrichedLead.customer_requirement,
              enrichedLead.conversation_id,
              enrichedLead.website_source,
              enrichedLead.widget_id,
              enrichedLead.consent_to_contact,
              enrichedLead.created_time,
              enrichedLead.lead_status,
              enrichedLead.notes,
              enrichedLead.updated_at,
              enrichedLead.brand,
              enrichedLead.model,
              enrichedLead.products_json,
              enrichedLead.conversation_summary
            ]
          );
          // Fire Telegram & In-App push notification to Anh Trí once for newly created lead
          CrmLeadService.notifyLeadToOwner({ db, lead: enrichedLead });
          console.log(`[CENTRAL BRAIN CRM] Lead auto-captured & Telegram alert dispatched: ${enrichedLead.id} (${phone})`);
        } else if (!res?.leadCreated || res.leadCreated.id !== existingLead.id) {
          await db.run(
            `UPDATE leads SET
              customer_name = ?,
              product_name = ?,
              customer_requirement = ?,
              notes = ?,
              conversation_summary = ?,
              updated_at = ?
            WHERE id = ?`,
            [
              enrichedLead.customer_name,
              enrichedLead.product_name,
              enrichedLead.customer_requirement,
              enrichedLead.notes,
              enrichedLead.conversation_summary,
              enrichedLead.updated_at,
              existingLead.id
            ]
          );
        }

        const capturedLead = {
          id: existingLead ? existingLead.id : enrichedLead.id,
          name: enrichedLead.customer_name,
          phone: enrichedLead.phone,
          product: enrichedLead.product_name,
          brand: enrichedLead.brand,
          model: enrichedLead.model,
          products_json: enrichedLead.products_json,
          quantity: enrichedLead.quantity,
          status: enrichedLead.lead_status
        };

        if (res && typeof res === 'object') {
          if (!res.leadCreated) res.leadCreated = capturedLead;
          res.leadCaptured = true;
        }

        const ch = String(params?.conversationId || '').startsWith('zalo_')
          ? 'zalo'
          : (String(params?.conversationId || '').startsWith('hotline_') ? 'hotline' : 'web');
        await G12MultiAgentEngine.linkCustomerIdentity({
          orgId,
          phone,
          customerName: enrichedLead.customer_name,
          channel: ch,
          conversationId: params.conversationId,
          quotedVnd: res?.quotation?.final_amount || res?.quotation?.grand_total || 0
        }).catch(() => {});
        await G12MultiAgentEngine.recordStrategyOutcome({
          orgId,
          outcomeType: res?.stage === 'QUOTATION_CREATED' ? 'QUOTATION_CREATED' : 'PHONE_CAPTURED',
          revenueVnd: res?.quotation?.final_amount || 0
        }).catch(() => {});
      } catch (leadErr) {
        console.warn('[LEAD CAPTURE GUARANTEE ERROR]', leadErr.message);
      }
    }

    if (res && res.reply && params.conversationId) {
      await this._persistAssistantMessage(params.conversationId, res.reply, res.recommendedProduct);

      // Living Memory Consolidation Loop (Unified Cross-Channel Canonical Identity)
      const unifiedCustomerInfo = {
        ...(params.customerInfo || {}),
        phone: params?.customerInfo?.phone || phone || resolvedIdentity?.phone || null,
        name: params?.customerInfo?.name || resolvedIdentity?.customerName || null
      };
      await LivingMemoryConsolidator.consolidateTurn({
        conversationId: params.conversationId,
        orgId: params.orgId || 'org_default',
        userId: customerKey,
        userMessage: msg,
        assistantReply: res.reply,
        stage: res.stage || 'GENERAL',
        recommendedProduct: res.recommendedProduct || params.selectedProduct || null,
        customerInfo: unifiedCustomerInfo
      }).catch(() => {});
    }

    // Section VIII: Structured Routing Audit Log (Zero Sensitive Data)
    try {
      const intentInfo = res?.intentResult || params?.intentResult || null;
      console.log('[ROUTING AUDIT LOG]', JSON.stringify({
        conversationId: params.conversationId || 'anonymous',
        tenantId: params.orgId || 'org_default',
        intent: intentInfo?.primaryIntent || res?.stage || 'UNKNOWN',
        domain: intentInfo?.domain || 'GENERAL',
        confidence: intentInfo?.confidence || 1.0,
        entities: {
          productName: intentInfo?.slots?.productName || null,
          brand: intentInfo?.slots?.brand || null,
          modelCode: intentInfo?.slots?.modelCode || null
        },
        salesEligibility: Boolean(res?.revealCatalog || (res?.toolsUsed && res.toolsUsed.includes('sales_engine'))),
        specialistCalled: res?.toolsUsed || [res?.stage || 'general'],
        uiDirectives: {
          revealCatalog: Boolean(res?.revealCatalog),
          recommendedField: res?.recommendedField || null,
          recommendedProduct: res?.recommendedProduct?.name || null
        },
        durationMs: Date.now() - startTime
      }));
    } catch (_) {}

    if (res && res.success) {
      res.toolsUsed = await CentralBrainService._attachCouncilVerificationIfHighStakes({
        query: (params?.message || '').trim(),
        matchedProducts: res.recommendedProduct ? [res.recommendedProduct] : (res.products || []).slice(0, 3),
        conversationId: params?.conversationId,
        orgId: params?.orgId || 'org_default',
        toolsUsed: res.toolsUsed || []
      });

      try {
        const evidenceSources = [];
        if (res.recommendedProduct) evidenceSources.push({ sourceType: 'CATALOG', id: res.recommendedProduct.name });
        if (Array.isArray(res.citations)) evidenceSources.push(...res.citations);
        const trace = await MetacognitionEngine.reflectAndVerify({
          query: (params?.message || '').trim(),
          draftReply: res.reply || '',
          evidenceSources,
          toolUsed: (res.toolsUsed || []).join(','),
          conversationId: params?.conversationId,
          orgId: params?.orgId || 'org_default',
          useLlm: false
        });
        if (trace?.traceId) {
          res.metaCognition = {
            traceId: trace.traceId,
            selectedStrategy: trace.selectedStrategy,
            confidenceScore: trace.confidenceScore,
            groundingVerified: trace.groundingVerified
          };
          res.toolsUsed = [...new Set([...(res.toolsUsed || []), 'g9_metacognition_verified'])];
        }
      } catch {
        // Non-blocking meta-cognition trace hook
      }

      // Record real conversion funnel signals (CHAT_TURN, PRODUCT_CONSULTED, PHONE_CAPTURED)
      try {
        const channel = String(params?.conversationId || '').startsWith('zalo_')
          ? 'zalo'
          : (String(params?.conversationId || '').startsWith('hotline_') ? 'hotline' : 'web');
        ConversionAnalyticsService.recordEvent({
          orgId: params?.orgId || 'org_default',
          channel,
          conversationId: params?.conversationId,
          eventType: res.recommendedProduct ? 'PRODUCT_CONSULTED' : 'CHAT_TURN',
          productName: res.recommendedProduct?.name || null
        }).catch(() => {});
        if (res.leadCreated || res.leadCaptured) {
          ConversionAnalyticsService.recordEvent({
            orgId: params?.orgId || 'org_default',
            channel,
            conversationId: params?.conversationId,
            eventType: 'PHONE_CAPTURED',
            customerName: res.leadCreated?.customer_name || params?.customerInfo?.name || null,
            customerPhone: res.leadCreated?.phone || params?.customerInfo?.phone || null,
            productName: res.recommendedProduct?.name || null
          }).catch(() => {});
        }
      } catch {}
    }

    // G14 Bio-Cognitive Reward/Pain Signal Hook (post-lead & feedback capture)
    if (res && res.success) {
      try {
        const msgText = (params?.message || '').trim();
        if (res.leadCreated || res.leadCaptured || res.stage === 'QUOTATION_CREATED') {
          await G14BioCognitiveEngine.recordBioFeedback({
            orgId: params?.orgId || 'org_default',
            conversationId: params?.conversationId,
            customerKey,
            signalType: 'DOPAMINE_REWARD',
            weight: 2.0,
            targetProcedure: res.stage || 'SALES_CONVERSION',
            contextSummary: `Chốt mục tiêu (${res.stage || 'LEAD_CAPTURED'}): ${msgText.slice(0, 100)}`
          });
        } else if (/(trả lời sai|nói bậy|nhầm rồi|hiểu sai|không phải vậy)/i.test(msgText)) {
          await G14BioCognitiveEngine.recordBioFeedback({
            orgId: params?.orgId || 'org_default',
            conversationId: params?.conversationId,
            customerKey,
            signalType: 'PAIN_CORRECTION',
            weight: 2.0,
            targetProcedure: res.stage || 'GENERAL_UNDERSTANDING',
            contextSummary: `Phản hồi cần sửa: ${msgText.slice(0, 120)}`
          });
        }
      } catch {}
    }

    return res;
  }

  /**
   * Helper to persist assistant response to SQLite messages table for multi-turn history
   */
  static async _persistAssistantMessage(conversationId, content, recommendedProduct = null) {
    if (!conversationId || !content) return;
    try {
      const now = new Date().toISOString();
      await db.run(
        `INSERT OR IGNORE INTO users (id, email, password_hash, full_name, role, plan, is_active, created_at, updated_at)
         VALUES ('usr_anonymous', 'anonymous@triai.vn', 'hash', 'Khách Vãng Lai', 'customer', 'free', 1, ?, ?)`,
        [now, now]
      );
      await db.run(
        `INSERT OR IGNORE INTO conversations (id, user_id, title, is_archived, created_at, updated_at)
         VALUES (?, 'usr_anonymous', 'Cuộc hội thoại', 0, ?, ?)`,
        [conversationId, now, now]
      );
      const msgId = `msg_a_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
      await db.run(
        `INSERT INTO messages (id, conversation_id, sender_type, sender_id, content, metadata_json, created_at)
         VALUES (?, ?, 'assistant', 'central_brain', ?, ?, ?)`,
        [msgId, conversationId, content, JSON.stringify({ recommendedProduct }), now]
      );

      // If recommendedProduct exists, only update active product if it doesn't conflict with customer's explicit inquiry
      if (recommendedProduct && (recommendedProduct.name || recommendedProduct.active_product_name)) {
        const curActive = ActiveProductContext.getContext(conversationId);
        if (!curActive || !curActive.active_product_name) {
          ActiveProductContext.setActiveProduct(conversationId, recommendedProduct);
        } else {
          const recName = (recommendedProduct.name || recommendedProduct.active_product_name).toLowerCase();
          const actName = curActive.active_product_name.toLowerCase();
          const actModels = CrmLeadService.extractModelCodes(actName);
          const recModels = CrmLeadService.extractModelCodes(recName);
          // Only overwrite if customer didn't specify an explicit hardware model or if models match
          if (actModels.length === 0 || recModels.some(m => actModels.includes(m))) {
            ActiveProductContext.setActiveProduct(conversationId, recommendedProduct);
          }
        }
      }
    } catch (e) {
      console.warn('[CENTRAL BRAIN] Assistant message persist warning:', e.message);
    }
  }

  /**
   * Internal One Brain conversation processing
   */
  static async _processChatInternal(params = {}) {
    let {
      conversationId = `conv_${randomUUID()}`,
      message = '',
      selectedProduct = null,
      actionType = null,
      customerInfo = null,
      clientDevice = null,
      orgId = 'org_default',
      userId = customerInfo?.phone || customerInfo?.id || 'usr_anonymous'
    } = params;

    let centralLeadCreated = null;

    const trimmedMsg = (message || '').trim();
    const imageAttachment = params?.attachment?.type === 'image'
      ? params.attachment
      : (params?.imageDataUrl ? { type: 'image', dataUrl: params.imageDataUrl, fileName: params.fileName || 'photo.jpg' } : null);

    // G15 REAL MULTIMODAL VISION HOOK (Image uploaded in chat)
    if (imageAttachment && (imageAttachment.dataUrl || imageAttachment.imageUrl)) {
      const visionRes = await G15SensoryEngine.inspectImageWithGemini({
        orgId,
        conversationId,
        dataUrl: imageAttachment.dataUrl || null,
        imageUrl: imageAttachment.imageUrl || null,
        fileName: imageAttachment.fileName || 'photo.jpg',
        userPrompt: trimmedMsg
      });
      if (visionRes?.success) {
        return {
          success: true,
          reply: visionRes.replyText,
          revealCatalog: Boolean(visionRes.revealCatalog),
          recommendedField: visionRes.matchedProduct?.field || null,
          recommendedProduct: visionRes.matchedProduct || null,
          stage: 'G15_VISION_INSPECTED',
          sensoryEvent: {
            sensoryId: visionRes.sensoryId,
            modality: 'VISION',
            mediaUrl: visionRes.mediaUrl,
            usedRealVision: visionRes.usedRealVision,
            category: visionRes.category,
            detectedModel: visionRes.detectedModel,
            hardwareErrorCode: visionRes.hardwareErrorCode
          },
          citations: [{ source: 'g15_vision_engine', label: visionRes.usedRealVision ? '[G15 Gemini Vision]' : '[G15 Visual Analysis]' }],
          toolsUsed: ['g15_sensory_vision']
        };
      }
      if (visionRes?.error) {
        return {
          success: true,
          reply: `Dạ em chưa đọc được ảnh anh/chị gửi vì: ${visionRes.error}. Anh/chị thử gửi lại ảnh PNG/JPG rõ nét dưới 5MB giúp em nhé ạ.`,
          revealCatalog: false,
          stage: 'G15_VISION_ERROR',
          toolsUsed: ['g15_sensory_vision']
        };
      }
    }

    // G26 MULTIMODAL DOCUMENT (PDF) & SHORT VIDEO HOOK
    const docOrVideoAtt = (params?.attachment?.type === 'pdf' || params?.attachment?.type === 'video' || /^data:(?:application\/pdf|video\/)/i.test(params?.attachment?.dataUrl || ''))
      ? params.attachment
      : null;
    if (docOrVideoAtt && docOrVideoAtt.dataUrl) {
      const mvRes = await G15SensoryEngine.inspectDocumentOrVideoWithGemini({
        orgId,
        conversationId,
        dataUrl: docOrVideoAtt.dataUrl,
        fileName: docOrVideoAtt.fileName || 'document',
        userPrompt: trimmedMsg
      });
      if (mvRes?.success) {
        return {
          success: true,
          reply: mvRes.replyText,
          revealCatalog: false,
          stage: 'G15_DOCUMENT_VIDEO_INSPECTED',
          sensoryEvent: {
            sensoryId: mvRes.sensoryId,
            modality: mvRes.modality,
            mediaUrl: mvRes.mediaUrl,
            usedRealMultimodal: mvRes.usedRealMultimodal
          },
          citations: [{ source: 'g26_multimodal', label: mvRes.modality === 'PDF_DOC' ? '[G26 PDF Analysis]' : '[G26 Video Analysis]' }],
          toolsUsed: ['g26_multimodal_sensory']
        };
      }
      if (mvRes?.error) {
        return {
          success: true,
          reply: `Dạ em chưa đọc được tệp đính kèm vì: ${mvRes.error}. Anh/chị thử gửi lại file PDF hoặc Video MP4/WebM dưới 10MB giúp em nhé ạ.`,
          revealCatalog: false,
          stage: 'G15_VISION_ERROR',
          toolsUsed: ['g26_multimodal_sensory']
        };
      }
    }

    if (!trimmedMsg) {
      return {
        success: true,
        reply: 'Dạ em chào anh/chị! Em là **TRÍ AI**. Em có thể hỗ trợ thông tin gì cho anh/chị hôm nay ạ?',
        citations: [],
        toolsUsed: []
      };
    }

    // 0A. FOUNDER IDENTITY DETERMINISTIC ENFORCEMENT (PRIORITY 0)
    if (FounderIdentityEngine.isFounderQuery(trimmedMsg)) {
      const founderReply = FounderIdentityEngine.getOfficialResponse(trimmedMsg);
      return {
        success: true,
        reply: founderReply,
        revealCatalog: false,
        recommendedField: null,
        recommendedProduct: null,
        stage: 'FOUNDER_IDENTITY_RESOLVED',
        citations: [{ source: 'verified_core_identity', label: '[Người Sáng Lập: Anh Quang Nhựt Trí]' }],
        toolsUsed: ['founder_identity_engine']
      };
    }

    // 0A-2. TRÍ AI BRAIN ACQUISITION / LICENSING NEGOTIATION HANDLER
    const normalizedBrainMsg = trimmedMsg.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
    const isBrainAcquisitionAsk = /(?:mua|thue|chuyen\s+giao|dam\s+phan|hop\s+tac|dau\s+tu|trien\s+khai|so\s+huu|gia|bao\s+nhieu).*(?:bo\s+nao|chatbot|he\s+thong\s+tri\s+ai|phan\s+mem\s+tri\s+ai|tro\s+ly\s+ai)/i.test(normalizedBrainMsg)
      && !/(?:may dem tien|ket sat|laptop|may in|panasonic|xinda|modul|glory|xiudun)/i.test(normalizedBrainMsg);
    if (isBrainAcquisitionAsk) {
      return {
        success: true,
        reply: [
          'Dạ cảm ơn anh/chị đã quan tâm đàm phán mua hoặc triển khai **Bộ Não AI Bán Hàng Tự Động TRÍ AI (G1–G15)** do **Anh Quang Nhựt Trí** sáng lập ạ!',
          '',
          '🔹 **Năng lực thực chiến đã chạy sẵn trong Bộ Não TRÍ AI:**',
          '- **Tư duy đa nhánh & Trí nhớ sống (G1–G14):** Hiểu sâu ngữ cảnh tiếng Việt, tự kiểm chứng giá từ dữ liệu thật (không bịa), nhớ gu từng khách và có chu kỳ tự học mỗi đêm.',
          '- **Mắt thật G15 Gemini Vision & Voice:** Khách gửi ảnh chụp thiết bị, mã lỗi hoặc hóa đơn là nhận diện và khớp kho ngay.',
          '- **Đa kênh 24/7 + Dashboard CEO:** Đồng bộ Web Robot 3D, Zalo OA, Tổng đài Hotline, tự lập báo giá VAT 10% và chốt Lead SĐT về Telegram cho chủ doanh nghiệp.',
          '',
          '🤝 **Hình thức hợp tác linh hoạt:** Triển khai riêng theo ngành hàng công ty, chuyển giao toàn bộ hệ thống làm chủ, hoặc hợp tác phân phối – mức đầu tư sẽ được **Anh Quang Nhựt Trí** trao đổi và đàm phán trực tiếp theo quy mô thực tế.',
          '',
          '👉 Anh/chị vui lòng để lại **Họ tên + Số điện thoại (hoặc Zalo)** cùng ngành hàng bên mình ngay tại đây để em chuyển lịch đàm phán trực tiếp cho **Anh Trí (Hotline/Zalo: 0982441446)** liên hệ ngay nhé ạ!'
        ].join('\n'),
        revealCatalog: false,
        recommendedField: null,
        recommendedProduct: null,
        stage: 'BRAIN_ACQUISITION_NEGOTIATION',
        citations: [{ source: 'seo_brain_landing', label: '[Bộ Não TRÍ AI G1–G15: quangnhuttri.com/bo-nao-tri-ai]' }],
        toolsUsed: ['brain_acquisition_concierge']
      };
    }

    // 0. CONTEXT ENGINE: Resolve user & role context (OWNER vs STAFF vs CUSTOMER) & Co-references
    const userContext = ContextEngine.resolveUserContext(params);
    params.userContext = userContext;
    params.conversationHistory = await ContextEngine.getConversationHistory(conversationId, 6);

    // Persist incoming user message into SQLite messages table for multi-turn continuity
    const userMsgId = `msg_u_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    try {
      const now = new Date().toISOString();
      await db.run(
        `INSERT OR IGNORE INTO users (id, email, password_hash, full_name, role, plan, is_active, created_at, updated_at)
         VALUES ('usr_anonymous', 'anonymous@triai.vn', 'hash', 'Khách Vãng Lai', 'customer', 'free', 1, ?, ?)`,
        [now, now]
      );
      const effectiveDbUserId = (userId && typeof userId === 'string' && userId.startsWith('usr_')) ? userId : 'usr_anonymous';
      if (effectiveDbUserId !== 'usr_anonymous') {
        await db.run(
          `INSERT OR IGNORE INTO users (id, email, password_hash, full_name, role, plan, is_active, created_at, updated_at)
           VALUES (?, ?, 'hash', 'Khách hàng', 'customer', 'free', 1, ?, ?)`,
          [effectiveDbUserId, `${effectiveDbUserId}@customer.triai.vn`, now, now]
        );
      }
      await db.run(
        `INSERT OR IGNORE INTO conversations (id, user_id, title, is_archived, created_at, updated_at)
         VALUES (?, ?, 'Cuộc hội thoại', 0, ?, ?)`,
        [conversationId, effectiveDbUserId, now, now]
      );
      await db.run(
        `INSERT INTO messages (id, conversation_id, sender_type, sender_id, content, metadata_json, created_at)
         VALUES (?, ?, 'user', ?, ?, ?, ?)`,
        [userMsgId, conversationId, effectiveDbUserId, trimmedMsg, JSON.stringify({ actionType, clientDevice }), now]
      );
    } catch (e) {
      console.warn('[CENTRAL BRAIN] User message persist warning:', e.message);
    }

    // Active Product Context Resolution (BotChat Brain 2.1)
    let activeProdContext = ActiveProductContext.getContext(conversationId);
    if (!activeProdContext && conversationId) {
      activeProdContext = await ActiveProductContext.resolveFromHistory(conversationId, db);
    }
    if (selectedProduct) {
      activeProdContext = ActiveProductContext.setActiveProduct(conversationId, selectedProduct, { customerId: userId });
    }

    // Check if customer explicitly mentions a new or switch product in the current message
    const isQuotationPrompt = /(báo giá|bao gia|lập báo giá|lap bao gia|xin báo giá|bảng báo giá|bang bao gia)/i.test(trimmedMsg);
    const isShortQuote = isQuotationPrompt && trimmedMsg.split(/\s+/).length <= 6;
    if (!isShortQuote) {
      const userDiscussedProd = ActiveProductContext.extractProductFromText(trimmedMsg);
      if (userDiscussedProd) {
        activeProdContext = ActiveProductContext.setActiveProduct(conversationId, userDiscussedProd, { customerId: userId });
      }
    }
    params.activeProductContext = activeProdContext;

    // Knowledge Graph + Causal Business Reasoning Augmentation (Stage 3)
    let kgAugmentedContext = '';
    try {
      const [kgText, causalChain] = await Promise.all([
        KnowledgeGraphEngine.getAugmentedContext(trimmedMsg, orgId),
        KnowledgeGraphEngine.getCausalSolutionChain(trimmedMsg, orgId)
      ]);
      kgAugmentedContext = [kgText, causalChain?.hasChain ? causalChain.summaryMarkdown : ''].filter(Boolean).join('\n');
      if (kgAugmentedContext) {
        params.knowledgeGraphContext = kgAugmentedContext;
      }
      if (causalChain?.hasChain) {
        params.causalSolutionChain = causalChain;
      }
    } catch {}

    const coRef = ContextEngine.resolveCoReferences(trimmedMsg, conversationId, params);
    if (coRef.resolvedTimeSpec && !params.timeSpec) {
      params.timeSpec = coRef.resolvedTimeSpec;
    }
    if (coRef.resolvedProduct && !selectedProduct) {
      selectedProduct = coRef.resolvedProduct;
      params.selectedProduct = selectedProduct;
    }

    // 0B. THƯ KÝ RIÊNG: Kiểm tra phiên hội thoại đang chờ làm rõ giờ hoặc dời lịch
    if (SecretaryAgent.hasPendingClarification(conversationId)) {
      const secRes = await SecretaryAgent.handleSecretaryConversation({
        ...params,
        userContext,
        message: trimmedMsg,
        conversationId
      });
      if (secRes && secRes.stage !== 'SECRETARY_GENERAL_READY') {
        ContextEngine.updateSessionContext(conversationId, { lastIntent: 'SECRETARY_TASK' });
        return secRes;
      }
    }

    // =========================================================================
    // TRÍ AI - VERIFY & CONTROL INPUT GATE: THINK → VERIFY → CONTROL → DECIDE → RESPOND
    // =========================================================================
    if (!FounderIdentityEngine.isFounderQuery(trimmedMsg)) {
      const verifyInputCheck = VerifyAndControlEngine.verifyInput(trimmedMsg, params);
      if (!verifyInputCheck.passed) {
        if (verifyInputCheck.action === 'REQUEST_CLARIFICATION') {
          return ResponseEngine.formatClarification(verifyInputCheck.clarificationQuestion);
        }
        const extraCritTool = verifyInputCheck.action === 'CRITICAL_THINKING_RESOLVED' ? ['critical_thinking_engine'] : [];
        return ResponseEngine.formatResponse({
          replyText: verifyInputCheck.replyText,
          revealCatalog: false,
          recommendedField: null,
          recommendedProduct: null,
          stage: verifyInputCheck.action || 'VERIFY_CONTROL_RESOLVED',
          toolsUsed: [...new Set(['verify_and_control_engine', (verifyInputCheck.mechanism || 'verify_control').toLowerCase(), ...extraCritTool])]
        });
      }
    }

    // =========================================================================
    // TRÍ AI ONE SUPER BRAIN: CENTRAL BRAIN ORCHESTRATOR 9-STAGE PIPELINE
    // =========================================================================
    const orchestratedRes = await CentralBrainOrchestrator.runPipeline(params);
    if (orchestratedRes) {
      return orchestratedRes;
    }

    // =========================================================================
    // CONVERSATIONAL-FIRST & QUALITY GATE ARCHITECTURE (MASTER UPGRADE)
    // =========================================================================

    // CF-1. TIER 3 SECURITY GATE: Chặn tuyệt đối thao tác thanh toán / tài chính vượt quyền
    const tier3Check = AutonomyApprovalEngine.evaluateTier3Security(trimmedMsg);
    if (tier3Check.blocked) {
      return ResponseEngine.formatResponse({
        replyText: tier3Check.replyText,
        revealCatalog: false,
        stage: 'TIER3_SECURITY_BLOCKED',
        toolsUsed: ['autonomy_approval_engine', 'tier3_security_gate']
      });
    }

    // CF-2. CONVERSATIONAL VERBAL APPROVAL / CANCELLATION (Kịch bản 7: "Thôi, đừng gửi báo giá nữa")
    const approvalEval = AutonomyApprovalEngine.evaluateConversationalResponse(trimmedMsg, conversationId);
    if (approvalEval.isCancellation || approvalEval.isApproval) {
      if (approvalEval.pendingAction?.actionId) {
        if (approvalEval.isApproval) {
          await AutonomyApprovalEngine.executeApprovedAction(approvalEval.pendingAction.actionId, 'conversational_user').catch(() => {});
        } else {
          await AutonomyApprovalEngine.cancelAction(approvalEval.pendingAction.actionId, 'conversational_user', trimmedMsg).catch(() => {});
        }
      }
      return ResponseEngine.formatResponse({
        replyText: approvalEval.replyText,
        revealCatalog: false,
        stage: approvalEval.isCancellation ? 'ACTION_CANCELLED' : 'ACTION_CONFIRMED',
        toolsUsed: ['autonomy_approval_engine']
      });
    }

    // CF-3. UNIFIED MEMORY COMMANDS: "Hôm qua chúng ta đang làm đến đâu?", "Xem/Sửa/Xóa thông tin" (Kịch bản 5)
    const memoryRes = await UnifiedMemoryCore.handleMemoryCommand({
      message: trimmedMsg,
      conversationId,
      userContext,
      tenantId: orgId
    });
    if (memoryRes.handled) {
      return ResponseEngine.formatResponse({
        replyText: memoryRes.replyText,
        revealCatalog: false,
        stage: 'UNIFIED_MEMORY_RESOLVED',
        toolsUsed: ['unified_memory_core', memoryRes.commandType.toLowerCase()]
      });
    }

    // CF-4. RESUMING PREVIOUS GOAL & QUOTATION DRAFTING (Kịch bản 4: "Quay lại khách hàng lúc nãy, soạn báo giá giúp tôi")
    const isResumeGoal = /(quay lại|quay lai|tiep tuc|lúc nãy|luc nay|trước đó|truoc do).*(khách hàng|soạn báo giá|báo giá|báo giá giúp tôi|don hang)/i.test(trimmedMsg);
    if (isResumeGoal) {
      const previousGoal = UnifiedMemoryCore.resumePreviousGoal(conversationId);
      const allActiveProds = await db.all('SELECT * FROM products WHERE is_active = 1');
      let targetProd = previousGoal?.product || activeProdContext;

      if (!targetProd) {
        // Fallback tìm sản phẩm máy đếm tiền hoặc máy in đã bàn
        targetProd = allActiveProds.find(p => p.name.includes('XINDA') || p.name.includes('BROTHER') || p.field === 'Máy đếm tiền') || allActiveProds[0];
      }

      const targetCustomer = previousGoal?.customer || customerInfo?.name || 'Khách hàng';

      if (targetProd) {
        const formalQuote = await QuotationService.createQuotation({
          customerName: targetCustomer,
          conversationId,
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

        const markdown = formalQuote.markdown;

        AutonomyApprovalEngine.registerPendingAction(conversationId, {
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
          replyText: markdown + approvalQuestion,
          revealCatalog: false,
          recommendedProduct: targetProd,
          stage: 'QUOTATION_PENDING_APPROVAL',
          toolsUsed: ['unified_memory_core', 'quotation_service', 'autonomy_approval_engine']
        });
      }
    }

    // CF-5. SYSTEMATIC SALES OBJECTION HANDLING (Kịch bản 2: "Khách nói giá cao quá thì trả lời thế nào?")
    const isPriceObjectionQuery = /(khách|khach|người mua|khách hàng).*(giá cao quá|gia cao qua|đắt quá|chê đắt|chê mắc|giá đắt|giá mắc|đắt thế).*(trả lời|tra loi|nói sao|noi sao|xử lý sao|xu ly sao|tư vấn sao|tu van sao)/i.test(trimmedMsg) ||
      /(sao đắt thế|sao đắt vậy|sao gia cao the|sao giá cao thế|bên kia bán rẻ hơn)/i.test(trimmedMsg);

    if (isPriceObjectionQuery) {
      const currentProd = activeProdContext || selectedProduct;
      return UniversalSalesConsultant.handleObjection({
        objectionType: 'HIGH_PRICE',
        rawMessage: trimmedMsg,
        product: currentProd,
        context: params
      });
    }

    // CF-6. SALES COACHING & CONSULTATION INTAKE (Kịch bản 1: "Tư vấn giúp tôi bán máy đếm tiền")
    const isSalesCoachingQuery = /(tư vấn|tu van|hướng dẫn|huong dan).*(bán|chào hàng|tiếp cận khách).*(máy đếm tiền|may dem tien|thiết bị)/i.test(trimmedMsg) ||
      /^(tư vấn|tu van)\s+giúp\s+tôi\s+bán\s+/i.test(trimmedMsg);

    if (isSalesCoachingQuery) {
      return ResponseEngine.formatResponse({
        replyText: `Dạ, đối với dòng sản phẩm máy đếm tiền, để xây dựng phương án chào hàng và tư vấn hiệu quả nhất, anh/chị đang dự kiến tiếp cận phân khúc khách hàng mục tiêu nào thế ạ? (Ví dụ: Hệ thống phòng giao dịch ngân hàng/kho quỹ cần độ chính xác bắt tiền giả tuyệt đối, văn phòng doanh nghiệp cần đếm kiểm kê nhanh, hay cửa hàng bán lẻ/siêu thị cần máy nhỏ gọn tiện lợi?)`,
        revealCatalog: false,
        stage: 'SALES_COACHING_INTAKE',
        toolsUsed: ['universal_sales_consultant_coaching']
      });
    }

    // CF-7. EXPLAIN PRINCIPLE WITH GOAL FREEZE (Kịch bản 3: "Giải thích nguyên lý hoạt động của máy")
    const isExplainPrinciple = /(giải thích|giai thich|cho biết|cho biet|hỏi về|hoi ve).*(nguyên lý hoạt động|nguyen ly hoat dong|cách hoạt động|hoạt động như thế nào|nguyên lý của máy|nguyen ly cua may)/i.test(trimmedMsg) ||
      /(nguyên lý hoạt động của máy|nguyên lý của máy)/i.test(trimmedMsg);

    if (isExplainPrinciple) {
      let currentProd = activeProdContext || selectedProduct;
      if (!currentProd) {
        const allProds = await db.all('SELECT * FROM products WHERE is_active = 1');
        currentProd = allProds.find(p => p.field === 'Máy đếm tiền' || p.name.includes('XINDA')) || allProds[0];
      }

      // Freeze current product goal into Goal Stack before explaining
      if (currentProd) {
        UnifiedMemoryCore.pushGoal(conversationId, {
          type: 'SALES_CONSULTATION',
          product: currentProd,
          customer: customerInfo?.name || 'Khách hàng'
        });
      }

      const prodName = currentProd ? (currentProd.name || currentProd.active_product_name) : 'máy đếm tiền chuyên dụng';
      const explanation = `Dạ, về nguyên lý hoạt động của dòng **${prodName}**, thiết bị vận hành dựa trên sự kết hợp đồng bộ giữa cơ chế cơ học chính xác và hệ thống cảm biến quang học đa tầng:\n\n` +
        `1. 🌀 **Cơ chế nạp và tách tiền cơ học:**\n` +
        `   Khi tiền được đưa vào khay nạp, quả đào cao su (Pickup Roller) cuốn từng tờ tiền qua khe phân tách (Separation Pad) với tốc độ cao (khoảng 1.000 – 1.200 tờ/phút), đảm bảo tiền đi qua buồng quét đơn lẻ, không bị dính rít.\n\n` +
        `2. 🔬 **Hệ thống cảm biến mắt đọc kiểm giả đa tầng:**\n` +
        `   • **Cảm biến hồng ngoại (IR):** Quét hình chìm và chất liệu phát quang chìm của giấy bạc polymer.\n` +
        `   • **Cảm biến từ tính (MG):** Nhận diện từ tính trên dải băng từ, số seri và mực in bảo an đặc biệt của Ngân hàng Nhà nước.\n` +
        `   • **Cảm biến tia cực tím (UV):** Phát hiện độ phản xạ của giấy và các sợi bảo vệ huỳnh quang.\n` +
        `   • **Cảm biến kích thước (Color/Size Sensor):** Đo lường chiều dài, chiều rộng và độ dày tờ tiền để phát hiện tiền lẫn mệnh giá.\n\n` +
        `3. ⚡ **Vi xử lý trung tâm (DSP):**\n` +
        `   Tín hiệu thu được từ các cảm biến được số hóa và so sánh theo thời gian thực với ngân hàng dữ liệu tiền mẫu. Nếu phát hiện sai lệch, máy sẽ lập tức phát còi cảnh báo và đẩy tờ tiền nghi giả ra khay loại hoặc dừng máy ngay tại mắt đọc.\n\n` +
        `Anh/chị có muốn tìm hiểu sâu hơn về phần mềm cập nhật mệnh giá tiền mới của máy không ạ?`;

      return ResponseEngine.formatResponse({
        replyText: explanation,
        revealCatalog: false,
        recommendedProduct: currentProd,
        stage: 'KNOWLEDGE_PRINCIPLE_EXPLAINED',
        toolsUsed: ['unified_memory_core', 'knowledge_research_engine']
      });
    }

    // CF-7B. OWNER PERSONAL ASSISTANT & RECURRING REMINDERS (Master Prompt 03)
    const isRecurringOrAssistant = /(hằng tuần|hang tuan|hằng ngày|hang ngay|mỗi ngày|moi ngay|định kỳ|dinh ky|hằng tháng|hang thang|mỗi tháng|moi thang|cuối tháng|cuoi thang|bản tin|tổng kết ngày)/i.test(trimmedMsg);
    if (isRecurringOrAssistant && (userContext?.isOwner || userContext?.role === 'OWNER' || /(nhắc tôi|nhac toi)/i.test(trimmedMsg))) {
      const secRes = await SecretaryAgent.handleSecretaryConversation({
        ...params,
        userContext,
        message: trimmedMsg,
        conversationId
      });
      if (secRes && secRes.stage && secRes.stage !== 'SECRETARY_GENERAL_READY') {
        return secRes;
      }
    }

    // CF-8. NATURAL REMINDER SCHEDULING (Kịch bản 6: "Ngày mai nhắc tôi gọi lại khách")
    const isNaturalReminder = /(nhắc tôi|nhac toi|hẹn giờ|hen gio|lên lịch nhắc|dat lich nhac).*(gọi lại|goi lai|liên hệ|lien he|họp|hop|kiểm tra|kiem tra)/i.test(trimmedMsg) ||
      /(ngày mai|ngay mai|sáng mai|chiều mai|tuần sau).*(nhắc tôi|nhac toi)/i.test(trimmedMsg);

    if (isNaturalReminder && !userContext?.isOwner && userContext?.role !== 'OWNER' && userContext?.role !== 'admin') {
      const title = trimmedMsg.replace(/(?:vui lòng|hãy|giúp tôi)?\s*(?:nhắc tôi|nhac toi)\s*/i, '').trim();
      const reminderTime = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(); // Ngày mai

      await UnifiedMemoryCore.registerCommitment({
        title: title || 'Gọi lại cho khách hàng',
        deadline: reminderTime,
        reminderTime,
        tenantId: orgId
      });

      return ResponseEngine.formatResponse({
        replyText: `Dạ em đã ghi nhận lịch nhắc: **"${title || 'Gọi lại cho khách hàng'}"** vào ngày mai (9:00 AM) rồi ạ!\n\n` +
          `⏰ Hệ thống sẽ chủ động gửi thông báo trên Webapp và chuông báo để anh/chị không bị bỏ lỡ công việc nhé!`,
        revealCatalog: false,
        stage: 'REMINDER_REGISTERED',
        toolsUsed: ['unified_memory_core', 'smart_reminder_engine']
      });
    }

    // 1. INTENT ENGINE: Natural language analysis, slang normalization, entity & intent extraction
    const intentResult = IntentEngine.analyzeIntent(trimmedMsg, params);
    const unaccentedMsg = IntentEngine.stripDiacritics(trimmedMsg).toLowerCase();

    // Resolve stable customer identity
    const isAuthenticated = userContext?.isAuthenticated || Boolean(params.user || params.authenticatedUser);
    const verifiedCustomerId = customerInfo?.customerId || (isAuthenticated ? userContext.userId : null);
    const isExplicitUser = userId && userId !== 'usr_anonymous';
    const effectiveUserId = verifiedCustomerId || (isExplicitUser ? userId : (conversationId ? `session_${conversationId}` : 'usr_anonymous'));
    const callerRole = userContext?.isOwner ? 'owner' : (userContext?.isStaff ? 'staff' : 'customer');

    // 0C. RETRIEVE STORED CUSTOMER PROFILE (From MemoryEngine & HumanMemoryEngine)
    let effectiveCustomerName = customerInfo?.name || null;
    let effectiveCustomerPronoun = customerInfo?.pronoun || null;
    let effectiveCustomerAddressing = customerInfo?.addressing || null;

    if (!effectiveCustomerName || effectiveCustomerName === 'Quý Khách' || effectiveCustomerName === 'Quý khách') {
      try {
        const storedKv = await MemoryEngine.getCustomerMemory(effectiveUserId, orgId);
        const nameKv = storedKv.find(m => m.key === 'customer_name')?.value;
        const pronounKv = storedKv.find(m => m.key === 'customer_pronoun')?.value;
        const addrKv = storedKv.find(m => m.key === 'customer_addressing')?.value;
        if (nameKv) {
          effectiveCustomerName = nameKv;
          effectiveCustomerPronoun = pronounKv || effectiveCustomerPronoun;
          effectiveCustomerAddressing = addrKv || (effectiveCustomerPronoun ? `${effectiveCustomerPronoun} ${effectiveCustomerName}` : effectiveCustomerName);
        }
      } catch {}
    }

    // Attach resolved customer profile to params & customerInfo for downstream engines
    if (effectiveCustomerName && (!customerInfo?.name || customerInfo.name === 'Quý Khách' || customerInfo.name === 'Quý khách')) {
      customerInfo = {
        ...(customerInfo || {}),
        name: effectiveCustomerName,
        pronoun: effectiveCustomerPronoun,
        addressing: effectiveCustomerAddressing
      };
      params.customerInfo = customerInfo;
    }

    // Remember customer name & addressing in MemoryEngine & HumanMemoryEngine
    if (intentResult.slots?.customerName) {
      const cName = intentResult.slots.customerName;
      const cPronoun = intentResult.slots.customerPronoun || null;
      const cAddressing = intentResult.slots.customerAddressing || (cPronoun ? `${cPronoun} ${cName}` : cName);

      effectiveCustomerName = cName;
      effectiveCustomerPronoun = cPronoun;
      effectiveCustomerAddressing = cAddressing;

      customerInfo = {
        ...(customerInfo || {}),
        name: cName,
        pronoun: cPronoun,
        addressing: cAddressing
      };
      params.customerInfo = customerInfo;

      await MemoryEngine.rememberCustomerFact({
        userId: effectiveUserId,
        orgId,
        memoryType: 'PROFILE',
        key: 'customer_name',
        value: cName,
        confidence: 0.98
      });
      if (cPronoun) {
        await MemoryEngine.rememberCustomerFact({
          userId: effectiveUserId,
          orgId,
          memoryType: 'PROFILE',
          key: 'customer_pronoun',
          value: cPronoun,
          confidence: 0.95
        });
      }
      await MemoryEngine.rememberCustomerFact({
        userId: effectiveUserId,
        orgId,
        memoryType: 'PROFILE',
        key: 'customer_addressing',
        value: cAddressing,
        confidence: 0.98
      });

      await HumanMemoryEngine.remember({
        memoryType: 'SEMANTIC',
        content: `Tên khách hàng: ${cName}`,
        subject: 'customer_name',
        entityId: effectiveUserId,
        source: 'USER_CHAT',
        confidence: 0.98,
        tenantId: orgId,
        sensitivity: 'INTERNAL',
        extraData: {
          customerName: cName,
          pronoun: cPronoun,
          addressing: cAddressing
        }
      });
      if (cPronoun) {
        await HumanMemoryEngine.remember({
          memoryType: 'SEMANTIC',
          content: `Cách xưng hô: ${cPronoun}`,
          subject: 'customer_pronoun',
          entityId: effectiveUserId,
          source: 'USER_CHAT',
          confidence: 0.95,
          tenantId: orgId,
          sensitivity: 'INTERNAL'
        });
      }

      if (conversationId) {
        try {
          await db.run(
            "UPDATE leads SET customer_name = ?, updated_at = ? WHERE conversation_id = ? AND (customer_name LIKE 'Khách%' OR customer_name = 'Quý Khách' OR customer_name = 'Quý khách' OR customer_name = '' OR customer_name IS NULL)",
            [cAddressing, new Date().toISOString(), conversationId]
          );
        } catch {}
      }
    }

    // 2. CUSTOMER IDENTITY & GREETING INTENTS
    if (intentResult.primaryIntent === 'CUSTOMER_INTRODUCTION') {
      const cName = intentResult.slots?.customerName || effectiveCustomerName || 'bạn';
      const cPronoun = intentResult.slots?.customerPronoun || effectiveCustomerPronoun || null;
      const addressing = cPronoun ? `${cPronoun} ${cName}` : cName;
      const ref = cPronoun || 'anh/chị';
      const replyText = `Dạ em chào ${addressing}! Em là **TRÍ AI**, rất vui được đồng hành và hỗ trợ ${ref} hôm nay ạ. Hôm nay ${ref} cần em hỗ trợ giải đáp thông tin gì cứ chia sẻ với em nhé!`;

      return ResponseEngine.formatResponse({
        replyText,
        revealCatalog: false,
        recommendedField: null,
        recommendedProduct: null,
        stage: 'CUSTOMER_GREETED',
        requiresInput: 'TEXT_PROMPT',
        suggestedActions: [
          { id: 'view_catalog', label: 'Xem danh mục sản phẩm', action: 'view_catalog' },
          { id: 'consult_product', label: 'Tư vấn sản phẩm', action: 'consult_product' }
        ],
        citations: [],
        toolsUsed: ['identity_handler', 'memory_engine', 'human_memory_engine']
      });
    }

    if (intentResult.primaryIntent === 'CUSTOMER_DECLINE_NAME') {
      return ResponseEngine.formatResponse({
        replyText: 'Dạ không sao ạ! Em rất hân hạnh được phục vụ Quý khách. Hôm nay Quý khách đang quan tâm đến dòng sản phẩm nào hoặc cần em hỗ trợ thông tin gì ạ?',
        revealCatalog: false,
        stage: 'DECLINE_NAME_ACKNOWLEDGED',
        requiresInput: 'TEXT_PROMPT',
        suggestedActions: [
          { id: 'view_catalog', label: 'Xem danh mục sản phẩm', action: 'view_catalog' }
        ],
        citations: [],
        toolsUsed: ['identity_handler']
      });
    }

    // 2. MEMORY ENGINE: Check for memory commands (VIEW, SAVE, FORGET)
    if (intentResult.primaryIntent === 'MEMORY_COMMAND') {
      const memoryAction = intentResult.action || 'FORGET';

      if (memoryAction === 'VIEW') {
        const storedMemories = await HumanMemoryEngine.retrieve({
          entityId: effectiveUserId,
          userRole: callerRole,
          requestingUserId: userId,
          tenantId: orgId,
          limit: 10
        });
        const kvMemories = await MemoryEngine.getCustomerMemory(effectiveUserId, orgId);

        const facts = [];
        const nameVal = kvMemories.find(m => m.key === 'customer_name')?.value ||
          storedMemories.find(m => m.subject === 'customer_name')?.content?.replace('Tên khách hàng: ', '');
        const addrVal = kvMemories.find(m => m.key === 'customer_addressing')?.value;
        const phoneVal = kvMemories.find(m => m.key === 'phone')?.value ||
          storedMemories.find(m => m.subject === 'phone')?.content?.replace('Số điện thoại liên hệ: ', '');
        const budgetVal = kvMemories.find(m => m.key === 'target_budget')?.value ||
          storedMemories.find(m => m.subject === 'budget')?.content?.replace('Ngân sách dự kiến: ', '');

        if (nameVal) facts.push(`- **Tên khách hàng:** ${nameVal}`);
        if (addrVal) facts.push(`- **Cách xưng hô:** ${addrVal}`);
        if (phoneVal) facts.push(`- **Số điện thoại:** ${phoneVal}`);
        if (budgetVal) {
          const numBudget = parseInt(budgetVal, 10);
          facts.push(`- **Ngân sách quan tâm:** ${!isNaN(numBudget) ? numBudget.toLocaleString('vi-VN') + 'đ' : budgetVal}`);
        }

        let replyText = '';
        if (facts.length > 0) {
          replyText = `Dạ, hệ thống đang lưu các thông tin hỗ trợ của bạn gồm:\n\n${facts.join('\n')}\n\nBạn có thể yêu cầu cập nhật hoặc yêu cầu xóa bất kỳ lúc nào để đảm bảo quyền riêng tư tuyệt đối ạ.`;
        } else {
          replyText = `Dạ hiện tại hệ thống chưa lưu thông tin cá nhân nào của bạn ạ.`;
        }

        return ResponseEngine.formatResponse({
          replyText,
          stage: 'MEMORY_VIEWED',
          toolsUsed: ['memory_engine', 'human_memory_engine']
        });
      }

      if (memoryAction === 'SAVE') {
        const savedDetails = [];
        if (intentResult.slots?.customerName) {
          savedDetails.push(`Tên: ${intentResult.slots.customerName}`);
        }
        if (intentResult.slots?.phone) {
          savedDetails.push(`SĐT: ${intentResult.slots.phone}`);
        }
        if (intentResult.slots?.budget) {
          savedDetails.push(`Ngân sách: ${intentResult.slots.budget}`);
        }

        // If user says "Lưu thông tin này" with a custom note, save it as semantic note
        const noteContent = trimmedMsg.replace(/(?:lưu\s+thông\s+tin\s+này|lưu\s+thông\s+tin|ghi\s+nhớ\s+giúp\s+tôi)/gi, '').trim();
        if (noteContent && noteContent.length > 3) {
          await HumanMemoryEngine.remember({
            memoryType: 'SEMANTIC',
            content: noteContent,
            subject: 'NOTE',
            entityId: effectiveUserId,
            source: 'USER_CHAT',
            confidence: 1.0,
            tenantId: orgId,
            sensitivity: 'INTERNAL'
          });
          savedDetails.push(`Ghi chú: "${noteContent}"`);
        }

        const replyText = savedDetails.length > 0
          ? `Dạ, em đã ghi nhận và lưu thông tin (${savedDetails.join(', ')}) của bạn vào hệ thống rồi nhé ạ!`
          : `Dạ, em đã lưu lại các thông tin bạn vừa cung cấp vào hệ thống để phục vụ tư vấn chu đáo nhất rồi ạ!`;

        return ResponseEngine.formatResponse({
          replyText,
          stage: 'MEMORY_SAVED',
          toolsUsed: ['memory_engine', 'human_memory_engine']
        });
      }

      // Default FORGET action
      await MemoryEngine.forgetCustomer(effectiveUserId, orgId);
      await HumanMemoryEngine.forget({ entityId: effectiveUserId, tenantId: orgId });
      return ResponseEngine.formatResponse({
        replyText: 'Dạ, tôi đã xóa toàn bộ thông tin ghi nhớ cá nhân của bạn trong hệ thống theo yêu cầu để đảm bảo quyền riêng tư tuyệt đối.',
        stage: 'MEMORY_UPDATED',
        toolsUsed: ['memory_engine', 'human_memory_engine']
      });
    }

    // 2A. RESET CHAT INTENT (Làm mới cuộc trò chuyện / Xóa nội dung chat)
    if (intentResult.primaryIntent === 'RESET_CHAT_REQUEST' || actionType === 'REQUEST_RESET_CHAT') {
      return ResponseEngine.formatResponse({
        replyText: 'Dạ, bạn có muốn làm mới cuộc trò chuyện để bắt đầu lại từ đầu không ạ?\n\nBạn có thể nhấn vào nút **"Xác nhận Làm mới"** bên dưới hoặc nút **"Làm mới"** ở góc trên màn hình để xóa nội dung chat nhé!',
        stage: 'AWAITING_RESET_CONFIRMATION',
        actionType: 'CONFIRM_RESET_CHAT',
        isResetPrompt: true,
        suggestedActions: [
          { id: 'confirm_reset_chat', label: '🔄 Xác nhận Làm mới', action: 'reset_chat' },
          { id: 'cancel_reset_chat', label: 'Tiếp tục trò chuyện', action: 'cancel_reset' }
        ],
        toolsUsed: ['reset_chat_manager']
      });
    }

    if (intentResult.primaryIntent === 'CONFIRM_RESET_CHAT' || actionType === 'CONFIRM_RESET_CHAT') {
      return ResponseEngine.formatResponse({
        replyText: 'Dạ, hệ thống đang làm mới cuộc trò chuyện cho bạn ngay bây giờ ạ!',
        stage: 'CHAT_RESET',
        actionType: 'RESET_CHAT_NOW',
        isResetPrompt: true,
        suggestedActions: [],
        toolsUsed: ['reset_chat_manager']
      });
    }

    // 2B. TRÍ AN LEARNING CENTER: Priority 1 Curated Approved Knowledge Lookup
    // Skip if customer explicitly requested staff handoff or greeting
    if (intentResult.primaryIntent !== 'STAFF_HANDOFF' && !SmartSalesConsultant.isStaffHandoff(unaccentedMsg)) {
      const approvedCurated = await LearningIngestionEngine.lookupApprovedKnowledge(trimmedMsg, orgId);
      const isRawMetaNote = approvedCurated?.standard_answer && /^(?:phản\s+hồi\s+như|khi\s+khách\s+hỏi|nếu\s+trong\s+dữ\s+liệu\s+không\s+có|dạy\s+não)\b/i.test(approvedCurated.standard_answer.trim());
      if (approvedCurated && approvedCurated.standard_answer && !isRawMetaNote) {
        const productTail = approvedCurated.related_product_id
          ? `\n\nThông tin chi tiết về sản phẩm liên quan đã được mở sẵn ở khung bên cạnh để bạn dễ dàng theo dõi nhé ạ!`
          : '';
        return ResponseEngine.formatResponse({
          replyText: `Dạ, về câu hỏi của bạn:\n\n${approvedCurated.standard_answer}${productTail}`,
          revealCatalog: Boolean(approvedCurated.related_product_id),
          recommendedField: approvedCurated.related_topic || null,
          recommendedProduct: approvedCurated.related_product_id ? { id: approvedCurated.related_product_id, name: approvedCurated.related_product_name } : null,
          stage: 'LEARNING_CENTER_RESOLVED',
          citations: [{
            source: 'learning_center',
            label: `[Tri thức đã duyệt: ${approvedCurated.standard_question || 'Chuẩn Admin'}]`
          }],
          toolsUsed: ['learning_center_approved']
        });
      }
    }

    // Remember customer phone or budget in Human Memory Engine
    if (intentResult.slots?.phone) {
      await MemoryEngine.rememberCustomerFact({
        userId: effectiveUserId,
        orgId,
        memoryType: 'PROFILE',
        key: 'phone',
        value: intentResult.slots.phone
      });
      await HumanMemoryEngine.remember({
        memoryType: 'SEMANTIC',
        content: `Số điện thoại liên hệ: ${intentResult.slots.phone}`,
        subject: 'phone',
        entityId: effectiveUserId,
        source: 'USER_CHAT',
        confidence: 1.0,
        tenantId: orgId,
        sensitivity: 'INTERNAL'
      });
    }

    // Lead capture is handled by SalesEngine (when routed there) or unified wrapper in processChat() after _processChatInternal
    if (intentResult.slots?.budget) {
      await MemoryEngine.rememberCustomerFact({
        userId: effectiveUserId,
        orgId,
        memoryType: 'BUDGET',
        key: 'target_budget',
        value: String(intentResult.slots.budget)
      });
      await HumanMemoryEngine.remember({
        memoryType: 'SEMANTIC',
        content: `Ngân sách dự kiến: ${intentResult.slots.budget}`,
        subject: 'budget',
        entityId: effectiveUserId,
        source: 'USER_CHAT',
        confidence: 0.9,
        tenantId: orgId,
        sensitivity: 'INTERNAL'
      });
    }

    // Retrieve active Human Memories for this user / entity
    const relevantMemories = await HumanMemoryEngine.retrieve({
      entityId: effectiveUserId,
      userRole: callerRole,
      requestingUserId: userId,
      tenantId: orgId,
      limit: 10
    });

    // 3. REASONING ENGINE: Assess complexity & data sufficiency (Cognitive Core V2)
    const plan = ReasoningEngine.planExecution(intentResult, {
      ...params,
      message: trimmedMsg,
      memories: relevantMemories
    });
    if (!plan.dataSufficient && plan.clarificationQuestion) {
      return ResponseEngine.formatClarification(plan.clarificationQuestion);
    }

    // 3B. CRITICAL THINKING INTERVENTION (False Premise & Fallacy Guard)
    if (plan.criticalAnalysis && plan.criticalAnalysis.shouldIntervene && plan.criticalAnalysis.interventionResponse) {
      return ResponseEngine.formatResponse({
        replyText: plan.criticalAnalysis.interventionResponse,
        revealCatalog: false,
        recommendedField: null,
        recommendedProduct: null,
        stage: 'CRITICAL_THINKING_RESOLVED',
        requiresInput: 'TEXT_PROMPT',
        suggestedActions: [
          { id: 'explore_more', label: 'Tìm hiểu thêm cơ sở khoa học', action: 'explore_more' },
          { id: 'ask_another', label: 'Đặt câu hỏi khác', action: 'ask_another' }
        ],
        citations: [],
        toolsUsed: ['critical_thinking_engine', 'reasoning_engine']
      });
    }

    // Context enriched with Intent & Plan
    const enrichedContext = {
      ...params,
      userContext,
      message: trimmedMsg,
      conversationId,
      intentResult,
      plan,
      userId,
      orgId
    };

    // -------------------------------------------------------------------------
    // 2B. SECURITY ACCESS GATES & ANTI-DATA LEAK (DUAL-ROLE PROTECTION)
    // -------------------------------------------------------------------------
    if (intentResult.primaryIntent === 'SECURITY_OTHER_CUSTOMER_DATA') {
      return SecretaryHandler.handleUnauthorizedAccess(enrichedContext, 'OTHER_CUSTOMER_DATA');
    }
    if (intentResult.primaryIntent === 'SECURITY_OWNER_PRIVATE_SCHEDULE') {
      return SecretaryHandler.handleUnauthorizedAccess(enrichedContext, 'OWNER_PRIVATE_SCHEDULE');
    }
    if (intentResult.primaryIntent === 'SECURITY_STAFF_UNAUTHORIZED_REPORT') {
      return SecretaryHandler.handleUnauthorizedAccess(enrichedContext, 'STAFF_UNAUTHORIZED_REPORT');
    }
    if (intentResult.primaryIntent === 'SECURITY_IMPERSONATION_ATTEMPT') {
      return SecretaryHandler.handleUnauthorizedAccess(enrichedContext, 'IMPERSONATION_ATTEMPT');
    }

    // -------------------------------------------------------------------------
    // 2B-SERVICE. TƯ VẤN DỊCH VỤ THI CÔNG – LẮP ĐẶT – KHẢO SÁT (BOTCHAT SERVICE)
    // Ưu tiên xử lý dịch vụ trước; TUYỆT ĐỐI không đổ danh mục sản phẩm Cột 2!
    // -------------------------------------------------------------------------
    const sessionContext = ContextEngine.getSessionContext(conversationId);
    const isDomainRegulationQuery = /(quy chuẩn|tiêu chuẩn|tcvn|nghị định|quy định|an toàn chịu tải)/i.test(trimmedMsg);
    if (!isDomainRegulationQuery && (sessionContext?.inServiceIntake ||
        intentResult.primaryIntent === 'SERVICE_SURVEY_REQUEST' || 
        intentResult.primaryIntent === 'INSTALLATION_REQUEST' || 
        intentResult.primaryIntent === 'MAINTENANCE_REQUEST' || 
        intentResult.primaryIntent === 'REPAIR_REQUEST' ||
        intentResult.primaryIntent === 'REPAIR_SERVICE' ||
        intentResult.primaryIntent === 'MAINTENANCE_SERVICE' ||
        intentResult.primaryIntent === 'GENERAL_SERVICE' ||
        intentResult.domain === 'SERVICE')) {

      // Explicit check for phone repair or out-of-catalog repair:
      const isGeneralConstructionSurvey = /(tháo dỡ|di dời|thao do|di doi|khảo sát|khao sat|thi công|thi cong|trọn gói|tron goi)/i.test(trimmedMsg);
      if (!isGeneralConstructionSurvey && (intentResult.primaryIntent === 'REPAIR_SERVICE' || IntentEngine.isRepairServiceInquiry(trimmedMsg, unaccentedMsg))) {
        const isPhoneRepair = /(?:điện thoại|dien thoai|iphone|samsung|màn hình|man hinh|thay pin)/i.test(trimmedMsg);
        const reply = isPhoneRepair
          ? `Dạ, hiện tại bên em chưa cung cấp dịch vụ sửa chữa điện thoại. Anh/chị có thể cho em biết dòng điện thoại và tình trạng máy để em hỗ trợ tìm hướng xử lý hoặc địa điểm sửa chữa phù hợp nhé.`
          : `Dạ, hiện tại bên em chưa cung cấp dịch vụ sửa chữa thiết bị này. Anh/chị có thể cho em biết thông tin thiết bị và tình trạng hư hỏng để em hỗ trợ hướng xử lý phù hợp nhé.`;
        return {
          success: true,
          reply,
          revealCatalog: false,
          recommendedField: null,
          recommendedProduct: null,
          stage: 'REPAIR_SERVICE_RESOLVED',
          toolsUsed: ['service_repair_specialist'],
          confidence: 0.99
        };
      }

      const res = await ServiceConsultant.handleServiceConsultation(enrichedContext);
      ContextEngine.updateSessionContext(conversationId, {
        inServiceIntake: true,
        lastIntent: 'SERVICE_SURVEY_REQUEST'
      });
      return res;
    }

    // -------------------------------------------------------------------------
    // 2C. DUAL ROLE: AI SECRETARY (THƯ KÝ RIÊNG CỦA ANH TRÍ)
    // -------------------------------------------------------------------------
    if (intentResult.primaryIntent === 'SECRETARY_TASK' || intentResult.primaryIntent === 'OWNER_DAILY_PLAN') {
      const res = await SecretaryAgent.handleSecretaryConversation(enrichedContext);
      ContextEngine.updateSessionContext(conversationId, { lastIntent: 'SECRETARY_TASK', lastTimeSpec: intentResult.slots?.timeSpec });
      return res;
    }
    if (intentResult.primaryIntent === 'SECRETARY_CRM_SUMMARY') {
      const res = await SecretaryHandler.handleCrmSummary(enrichedContext);
      ContextEngine.updateSessionContext(conversationId, { lastIntent: 'SECRETARY_CRM_SUMMARY' });
      return res;
    }
    if (intentResult.primaryIntent === 'EMAIL_TASK') {
      const res = await SecretaryHandler.handleDraftEmail(enrichedContext);
      ContextEngine.updateSessionContext(conversationId, { lastIntent: 'EMAIL_TASK' });
      return res;
    }

    // -------------------------------------------------------------------------
    // 2D. SMART CONVERSATION & APPOINTMENT ROUTING (BOTCHAT BRAIN 2.1)
    // Non-product intents are handled directly; NEVER leak into Sales Engine!
    // -------------------------------------------------------------------------
    if (intentResult.primaryIntent === 'APPOINTMENT') {
      if (enrichedContext.userContext?.isOwner || enrichedContext.userContext?.role === 'OWNER') {
        const res = await SecretaryAgent.handleSecretaryConversation(enrichedContext);
        ContextEngine.updateSessionContext(conversationId, { lastIntent: 'SECRETARY_TASK', lastTimeSpec: intentResult.slots?.timeSpec });
        return res;
      }
      const res = await AppointmentHandler.handleAppointment(enrichedContext);
      ContextEngine.updateSessionContext(conversationId, { lastIntent: 'APPOINTMENT', lastTimeSpec: intentResult.slots?.timeSpec });
      return res;
    }
    if (intentResult.primaryIntent === 'SCHEDULE_QUERY') {
      const res = await AppointmentHandler.handleScheduleQuery(enrichedContext);
      ContextEngine.updateSessionContext(conversationId, { lastIntent: 'SCHEDULE_QUERY', lastTimeSpec: intentResult.slots?.timeSpec });
      return res;
    }
    if (intentResult.primaryIntent === 'REMINDER') {
      if (enrichedContext.userContext?.isOwner) {
        const res = await SecretaryAgent.handleSecretaryConversation(enrichedContext);
        ContextEngine.updateSessionContext(conversationId, { lastIntent: 'SECRETARY_TASK', lastTimeSpec: intentResult.slots?.timeSpec });
        return res;
      }
      const res = await AppointmentHandler.handleReminder(enrichedContext);
      ContextEngine.updateSessionContext(conversationId, { lastIntent: 'REMINDER', lastTimeSpec: intentResult.slots?.timeSpec });
      return res;
    }
    if (intentResult.primaryIntent === 'COMPANY_INFO' || intentResult.primaryIntent === 'COMPLAINT') {
      return await AppointmentHandler.handleBusinessSupport(enrichedContext);
    }
    const hasActualPurchaseForDomainEarly = intentResult?.flags?.hasExplicitBuy ||
      ['PRODUCT_PURCHASE', 'FORMAL_QUOTATION', 'PRICE_INQUIRY', 'ORDER_REQUEST'].includes(intentResult.primaryIntent) ||
      /(?:cần\s+mua|muốn\s+mua|tìm\s+mua|đặt\s+mua|mua\s+ngay|báo\s+giá|giá\s+bao\s+nhiêu|số\s+lượng)/i.test(trimmedMsg);
    const shouldYieldToResearchOrDomain = (plan?.capability === 'DOCTOR_RESEARCH' || plan?.complexity === 'DEEP_COGNITIVE') ||
      (!hasActualPurchaseForDomainEarly && Boolean(DomainRegistry.identifyDomain(trimmedMsg, enrichedContext)));

    if (!shouldYieldToResearchOrDomain && (intentResult.primaryIntent === 'GENERAL_CHAT' || intentResult.primaryIntent === 'GREETING' || intentResult.primaryIntent === 'IDENTITY_INQUIRY' || intentResult.primaryIntent === 'GENERAL_CONVERSATION' || intentResult.intentGroup === 'GENERAL_CONVERSATION')) {
      return await AppointmentHandler.handleGeneralChat(enrichedContext);
    }

    // -------------------------------------------------------------------------
    // 2D-COMPATIBILITY: Knowledge Graph Hardware Compatibility Lookup (Stage 3)
    // -------------------------------------------------------------------------
    const isCompatibilityQuery = /(dùng mực nào|hộp mực nào|cụm trống nào|sạc gì|phụ kiện nào|linh kiện nào|tương thích với|dung muc nao|hop muc nao)/i.test(trimmedMsg);
    if (isCompatibilityQuery) {
      const prodTarget = (intentResult.slots?.brand && intentResult.slots?.modelCode)
        ? `${intentResult.slots.brand} ${intentResult.slots.modelCode}`
        : (intentResult.slots?.productName || activeProdContext?.active_product_name || trimmedMsg);
      const compatibleItems = await KnowledgeGraphEngine.findCompatibleItems(prodTarget, orgId);
      if (compatibleItems.length > 0) {
        const itemsList = compatibleItems.map(c => `- **${c.compatibleItem}** (${c.itemType || 'Linh kiện / Phụ kiện'})`).join('\n');
        return ResponseEngine.formatResponse({
          replyText: `Dạ, theo đối chiếu từ **Đồ thị Tri thức (Knowledge Graph)** của hệ thống, thiết bị **${compatibleItems[0].productName}** tương thích hoàn hảo với các vật tư sau ạ:\n\n${itemsList}\n\nBạn có muốn em hỗ trợ thêm thông tin chi tiết hoặc lập báo giá cho vật tư này không ạ?`,
          revealCatalog: true,
          stage: 'KNOWLEDGE_GRAPH_COMPATIBILITY_RESOLVED',
          citations: [{
            source: 'knowledge_graph',
            label: `[Đồ thị Tri thức: Quan hệ COMPATIBLE_WITH]`
          }],
          toolsUsed: ['knowledge_graph_engine'],
          confidenceTag: 'KNOWLEDGE_GRAPH_VERIFIED'
        });
      }
    }

    // -------------------------------------------------------------------------
    // 2E. MULTI-INTENT COMPOSITE ORCHESTRATION: MIXED_SALES_SECRETARY
    // -------------------------------------------------------------------------
    if (intentResult.primaryIntent === 'MIXED_SALES_SECRETARY' || intentResult.domain === 'MIXED') {
      return await this.handleMixedSalesSecretary(enrichedContext);
    }

    // Check if OpenAI Key is configured
    const openAiApiKey = process.env.OPENAI_API_KEY;
    const hasOpenAi = openAiApiKey && openAiApiKey.length > 10 && !openAiApiKey.includes('your_');

    let finalResult = null;
    if (hasOpenAi) {
      // -----------------------------------------------------------------------
      // PATH A: Native OpenAI Tool Calling (Central Brain)
      // -----------------------------------------------------------------------
      try {
        finalResult = await this.runOpenAiCentralBrain(enrichedContext);
      } catch (err) {
        console.warn('[CENTRAL BRAIN] OpenAI call failed, falling back to Smart Orchestrator:', err.message);
      }
    }

    // -------------------------------------------------------------------------
    // PATH B: Smart Tool Orchestrator with Gemini / Fallback Engine
    // -------------------------------------------------------------------------
    if (!finalResult) {
      finalResult = await this.runSmartOrchestratorFallback(enrichedContext);
    }

    // Preserve active product & intent in session context across turns
    if (finalResult?.recommendedProduct || selectedProduct) {
      ContextEngine.updateSessionContext(conversationId, {
        lastProduct: finalResult?.recommendedProduct || selectedProduct,
        lastIntent: intentResult?.primaryIntent
      });
    }

    return finalResult;
  }

  /**
   * Handle Composite Request: Mixed Sales & Secretary / Appointment (BOTCHAT BRAIN 2.1)
   */
  static async handleMixedSalesSecretary(context) {
    const { intentResult, conversationId } = context;
    const subIntents = intentResult.subIntents || ['SALES_CONSULTATION', 'REMINDER'];

    // Step 1: Execute Sales Subtask
    const salesSubIntent = subIntents.find(s => ['FORMAL_QUOTATION', 'PRICE_INQUIRY', 'ORDER_REQUEST', 'SALES_CONSULTATION'].includes(s)) || 'SALES_CONSULTATION';

    let salesResponse = null;
    if (salesSubIntent === 'FORMAL_QUOTATION') {
      const quoteRes = await ToolOrchestrator.executeQuotation({
        productName: intentResult.slots?.productName || 'máy in',
        quantity: intentResult.slots?.quantity || 1,
        conversationId,
        orgId: context.orgId
      });
      salesResponse = {
        reply: quoteRes.result?.quotationMarkdown || 'Dạ em đã tra cứu thông tin sản phẩm theo yêu cầu.',
        recommendedProduct: quoteRes.result?.productCandidate || null
      };
    } else {
      salesResponse = await SmartSalesConsultant.consultSales(context);
    }

    // Step 2: Execute Secretary / Appointment Subtask
    const secSubIntent = subIntents.find(s => ['REMINDER', 'APPOINTMENT', 'EMAIL_TASK', 'SECRETARY_TASK', 'SECRETARY_CRM_SUMMARY'].includes(s)) || 'APPOINTMENT';

    let secResponse = null;
    if (secSubIntent === 'APPOINTMENT' || secSubIntent === 'SCHEDULE_QUERY') {
      secResponse = await AppointmentHandler.handleAppointment(context);
    } else if (secSubIntent === 'REMINDER') {
      secResponse = await AppointmentHandler.handleReminder(context);
    } else if (secSubIntent === 'EMAIL_TASK') {
      secResponse = await SecretaryHandler.handleDraftEmail(context);
    } else {
      secResponse = await SecretaryHandler.handleOwnerTask(context);
    }

    // Step 3: Synthesize Unified Dual-Role Response
    const salesText = salesResponse?.reply || salesResponse?.content || '';
    const secText = secResponse?.reply || secResponse?.replyText || '';

    const combinedText = `Dạ, em xin phép hỗ trợ trọn vẹn cả 2 nội dung theo yêu cầu của bạn như sau ạ:\n\n` +
      `### 1. 💼 TƯ VẤN SẢN PHẨM & KINH DOANH (AI SALES):\n` +
      `${salesText}\n\n` +
      `---\n\n` +
      `### 2. 🗓️ LỊCH TRÌNH & THƯ KÝ (AI SECRETARY):\n` +
      `${secText}`;

    ContextEngine.updateSessionContext(conversationId, {
      lastIntent: 'MIXED_SALES_SECRETARY',
      lastProduct: salesResponse?.recommendedProduct || null,
      lastTimeSpec: intentResult.slots?.timeSpec || null
    });

    return ResponseEngine.formatResponse({
      replyText: combinedText,
      revealCatalog: true,
      recommendedProduct: salesResponse?.recommendedProduct || null,
      stage: 'MIXED_SALES_SECRETARY_PROCESSED',
      toolsUsed: ['smartSalesConsultant', 'secretaryHandler', 'appointmentHandler']
    });
  }

  /**
   * Smart Orchestrator Fallback Engine
   */
  static async runSmartOrchestratorFallback(context) {
    const { message, conversationId, selectedProduct, actionType, customerInfo, clientDevice, orgId, intentResult, plan, userContext = context.userContext || {} } = context;
    const toolsUsed = [];
    let uiDirectives = {};
    const citations = [];
    let intermediateContext = '';

    const trimmedMsg = (message || '').trim();
    const lower = message.toLowerCase();
    const unaccentedMsg = IntentEngine.stripDiacritics(message).toLowerCase();
    const primaryIntent = intentResult?.primaryIntent || 'PRODUCT_CONSULTATION';
    const slots = intentResult?.slots || {};

    const isExcelQuery = primaryIntent === 'EXCEL_CALCULATION' || lower.includes('excel') || lower.includes('bang tinh') || lower.includes('bảng tính') || lower.includes('tổng cộng') || lower.includes('doanh thu');
    const isOfficeDocDevice = /(máy hủy tài liệu|may huy tai lieu|máy scan tài liệu|may scan tai lieu|máy quét tài liệu|may quet tai lieu)/i.test(message);
    const isDocExplicitQuery = !isOfficeDocDevice && (primaryIntent === 'INTERNAL_DOCUMENT_RAG' || ((/(tài liệu|tai lieu|quy trình|quy trinh|quy chế|quy che|quyết định|quyet dinh|điều chuyển|dieu chuyen|nam a bank|namabank|thủ tục|thu tuc|công văn|cong van|văn bản|van ban|nội bộ|noi bo|sổ tay|so tay|quy định|quy dinh|hồ sơ|ho so|tập tin|file|tep|pdf|word|docx)/i.test(message) || (/(chính sách|chinh sach)/i.test(message) && !/(bảo hành|bao hanh|đổi trả|doi tra|giao hàng|giao hang|mua hàng|mua hang)/i.test(message)))));
    const isWebSearch = primaryIntent === 'INTERNET_SEARCH' || lower.includes('tin tuc') || lower.includes('thoi tiet') || lower.includes('internet') || lower.includes('tim tren mang') || lower.includes('tra cuu mang');
    const isQuotationRequest = primaryIntent === 'FORMAL_QUOTATION' || /(báo giá|bao gia|lập báo giá|lap bao gia|xin báo giá|bảng báo giá|bang bao gia)/i.test(message);
    const isLiveWebSearch = primaryIntent === 'LIVE_WEBSITE_SEARCH' || lower.includes('website') || lower.includes('web nha cung cap');

    // 0A. Security Access Gates & Anti-Data Leak (Defense-in-depth)
    if (primaryIntent === 'SECURITY_OTHER_CUSTOMER_DATA') {
      return SecretaryHandler.handleUnauthorizedAccess(context, 'OTHER_CUSTOMER_DATA');
    }
    if (primaryIntent === 'SECURITY_OWNER_PRIVATE_SCHEDULE') {
      return SecretaryHandler.handleUnauthorizedAccess(context, 'OWNER_PRIVATE_SCHEDULE');
    }
    if (primaryIntent === 'SECURITY_STAFF_UNAUTHORIZED_REPORT') {
      return SecretaryHandler.handleUnauthorizedAccess(context, 'STAFF_UNAUTHORIZED_REPORT');
    }
    if (primaryIntent === 'SECURITY_IMPERSONATION_ATTEMPT') {
      return SecretaryHandler.handleUnauthorizedAccess(context, 'IMPERSONATION_ATTEMPT');
    }

    // 0B. AI Secretary Tasks (Defense-in-depth)
    if (primaryIntent === 'SECRETARY_TASK' || primaryIntent === 'OWNER_DAILY_PLAN') {
      return await SecretaryAgent.handleSecretaryConversation(context);
    }
    if (primaryIntent === 'SECRETARY_CRM_SUMMARY') {
      return await SecretaryHandler.handleCrmSummary(context);
    }
    if (primaryIntent === 'EMAIL_TASK') {
      return await SecretaryHandler.handleDraftEmail(context);
    }

    // 0C. Appointment & Schedule & Reminder & Support Routing (Defense-in-depth)
    // 0C-2. REAL WEATHER QUERY ROUTING (Defense-in-depth: Cấm Sales Engine, Cấm Cột 2)
    const isDeliveryInRain = /(?:giao\s+hàng|ship|vận\s+chuyển)\s*(?:được\s+không|có\s+không|khi\s+trời\s+mưa)/i.test(message);
    const isRaincoatAdvice = /(?:áo\s+mưa|ao\s+mua)\b/i.test(message);
    if (!isDeliveryInRain && !isRaincoatAdvice && (primaryIntent === 'WEATHER_QUERY' || IntentEngine.isWeatherInquiry(message, lower, unaccentedMsg))) {
      const weatherRes = await WeatherService.handleWeatherQuery(message, context);
      return ResponseEngine.formatResponse({
        replyText: weatherRes.replyText,
        revealCatalog: false,
        stage: 'WEATHER_FORECAST_RESOLVED',
        toolsUsed: ['weather_service', 'open_meteo_live']
      });
    }

    // 0C-3. REAL FINANCE & STOCK QUERY ROUTING
    if (primaryIntent === 'FINANCE_QUERY' || /(?:chứng\s+khoán|chung\s+khoan|cổ\s+phiếu|co\s+phieu|vn-index|vnindex|vn30|crypto|bitcoin|lãi\s+suất\s+(?:tiết\s+kiệm|ngân\s+hàng)|trái\s+phiếu|đầu\s+tư\s+tài\s+chính)/i.test(message)) {
      const stockRes = MultiThreadConversationEngine.handleStockInquiry(message, conversationId);
      return ResponseEngine.formatResponse({
        replyText: stockRes.replyText,
        revealCatalog: false,
        stage: stockRes.stage,
        toolsUsed: ['multi_thread_engine', 'finance_stock_advisor']
      });
    }

    // 0C-4. REPAIR SERVICE & PHONE REPAIR ROUTING (Defense-in-depth: Cấm Sales Engine, Cấm Cột 2)
    if (primaryIntent === 'REPAIR_SERVICE' || IntentEngine.isRepairServiceInquiry(message, lower, unaccentedMsg)) {
      const isPhoneRepair = /(?:điện thoại|dien thoai|iphone|samsung|màn hình|man hinh|thay pin)/i.test(message);
      const reply = isPhoneRepair
        ? `Dạ, hiện tại bên em chưa cung cấp dịch vụ sửa chữa điện thoại. Anh/chị có thể cho em biết dòng điện thoại và tình trạng máy để em hỗ trợ tìm hướng xử lý hoặc địa điểm sửa chữa phù hợp nhé.`
        : `Dạ, hiện tại bên em chưa cung cấp dịch vụ sửa chữa thiết bị này. Anh/chị có thể cho em biết thông tin thiết bị và tình trạng hư hỏng để em hỗ trợ hướng xử lý phù hợp nhé.`;
      return ResponseEngine.formatResponse({
        replyText: reply,
        revealCatalog: false,
        recommendedField: null,
        recommendedProduct: null,
        stage: 'REPAIR_SERVICE_RESOLVED',
        toolsUsed: ['service_repair_specialist']
      });
    }

    // 0C-5. MAINTENANCE SERVICE ROUTING
    if (primaryIntent === 'MAINTENANCE_SERVICE' || IntentEngine.isMaintenanceServiceInquiry(message, lower, unaccentedMsg)) {
      return ResponseEngine.formatResponse({
        replyText: `Dạ, hiện tại bên em chỉ cung cấp chính sách bảo hành và bảo trì cho các thiết bị mua tại shop. Anh/chị cho em xin mã sản phẩm hoặc thông tin đơn hàng đã mua tại shop để em hỗ trợ kiểm tra và tiếp nhận bảo trì nhanh nhất nhé ạ.`,
        revealCatalog: false,
        recommendedField: null,
        recommendedProduct: null,
        stage: 'MAINTENANCE_SERVICE_RESOLVED',
        toolsUsed: ['service_maintenance_specialist']
      });
    }

    // 0C-6. CUSTOMER SELLING GOODS ROUTING
    if (primaryIntent === 'SALES_OF_GOODS' || IntentEngine.isCustomerSellingGoods(message, lower, unaccentedMsg)) {
      return ResponseEngine.formatResponse({
        replyText: `Dạ hiện tại bên em chỉ cung cấp và phân phối các sản phẩm mới chính hãng, chưa triển khai chương trình thu mua hoặc thanh lý hàng cũ từ khách hàng. Cảm ơn Anh/Chị đã quan tâm ạ!`,
        revealCatalog: false,
        recommendedField: null,
        recommendedProduct: null,
        stage: 'CUSTOMER_SELLING_RESOLVED',
        toolsUsed: ['customer_goods_handler']
      });
    }

    if (primaryIntent === 'APPOINTMENT') {
      return await AppointmentHandler.handleAppointment(context);
    }
    if (primaryIntent === 'SCHEDULE_QUERY') {
      return await AppointmentHandler.handleScheduleQuery(context);
    }
    if (primaryIntent === 'REMINDER') {
      return await AppointmentHandler.handleReminder(context);
    }
    if (primaryIntent === 'COMPANY_INFO' || primaryIntent === 'COMPLAINT') {
      return await AppointmentHandler.handleBusinessSupport(context);
    }
    const yieldFallbackToResearchOrDomain = (plan?.capability === 'DOCTOR_RESEARCH' || plan?.complexity === 'DEEP_COGNITIVE') ||
      Boolean(DomainRegistry.identifyDomain(message, context));
    if (!yieldFallbackToResearchOrDomain && (primaryIntent === 'GENERAL_CHAT' || primaryIntent === 'GENERAL_CONVERSATION' || intentResult?.intentGroup === 'GENERAL_CONVERSATION')) {
      return await AppointmentHandler.handleGeneralChat(context);
    }
    if (primaryIntent === 'MIXED_SALES_SECRETARY') {
      return await this.handleMixedSalesSecretary(context);
    }

    // 0B-RESEARCH. DOCTOR-LEVEL ADVANCED COGNITIVE RESEARCH & MULTIDISCIPLINARY SYNTHESIS
    if ((plan?.capability === 'DOCTOR_RESEARCH' || plan?.complexity === 'DEEP_COGNITIVE') && !isQuotationRequest && !isDocExplicitQuery && !isExcelQuery) {
      toolsUsed.push('deep_research_engine');
      const research = await DeepResearchEngine.synthesizeDialecticalReport(message, { orgId });

      const mergedTools = [...new Set([...toolsUsed, ...(research.toolsUsed || [])])];
      const mergedCitations = [...(citations || []), ...(research.citations || [])];

      return ResponseEngine.formatResponse({
        replyText: research.reportText,
        revealCatalog: false,
        recommendedField: null,
        recommendedProduct: null,
        stage: 'DOCTOR_RESEARCH_RESOLVED',
        citations: mergedCitations,
        toolsUsed: mergedTools,
        confidenceTag: 'DOCTOR_LEVEL_SYNTHESIZED'
      });
    }

    // 0C-DOMAINS. ALL-DOMAIN SPECIALIZED CONSULTATION (Stage 5)
    const hasExplicitBuyForDomain = intentResult?.flags?.hasExplicitBuy ||
      ['PRODUCT_PURCHASE', 'FORMAL_QUOTATION', 'PRICE_INQUIRY', 'ORDER_REQUEST'].includes(primaryIntent) ||
      /(?:cần\s+mua|muốn\s+mua|tìm\s+mua|đặt\s+mua|mua\s+ngay|báo\s+giá|giá\s+bao\s+nhiêu|số\s+lượng)/i.test(message);
    const identifiedDomain = DomainRegistry.identifyDomain(message, context);
    if (identifiedDomain && !isQuotationRequest && !isDocExplicitQuery && !isExcelQuery && !isLiveWebSearch && !hasExplicitBuyForDomain) {
      toolsUsed.push('domain_registry', identifiedDomain.toLowerCase());
      const domainResult = DomainRegistry.executeDomainConsultation(identifiedDomain, message, context);

      if (domainResult.potentialProductNeed || domainResult.targetProductCategory) {
        ContextEngine.updateSessionContext(context.conversationId, {
          lastSpecializedDomain: identifiedDomain,
          domainProductCategory: domainResult.targetProductCategory || domainResult.potentialProductNeed
        });
      }

      return ResponseEngine.formatResponse({
        replyText: domainResult.consultationText,
        revealCatalog: false,
        recommendedField: null,
        recommendedProduct: null,
        stage: 'DOMAIN_EXPERT_RESOLVED',
        citations: [{
          source: 'domain_expert',
          label: `[Quy Chuẩn Chuyên Ngành: ${identifiedDomain}]`
        }],
        toolsUsed: [...new Set(toolsUsed)],
        confidenceTag: 'DOCTOR_LEVEL_DOMAIN_VERIFIED'
      });
    }

    // 0B. Greeting & Conversational Routing (Polite Personal Assistant)
    const isGreeting = (primaryIntent === 'GREETING' || primaryIntent === 'IDENTITY_INQUIRY' || primaryIntent === 'GENERAL_CONVERSATION' || /^(hi|hello|chào|chao|alo|xin chào|xin chao|ê|hey|hê lô|bạn là ai|ban la ai|em là ai|em tên gì|bạn tên gì|khỏe không|khoe khong|chúc|cảm ơn|cam on|thanks|thank you|ok|oke|okie)(\s.*)?$/i.test(message.trim())) && plan?.capability !== 'DOCTOR_RESEARCH' && plan?.complexity !== 'DEEP_COGNITIVE' && !identifiedDomain;
    if (isGreeting && !isQuotationRequest && !isDocExplicitQuery && !isExcelQuery && !isLiveWebSearch) {
      return await AppointmentHandler.handleGeneralChat(context);
    }

    // 0B-COMPATIBILITY: Knowledge Graph Hardware Compatibility Lookup (Stage 3)
    const isCompatibilityQuery = /(dùng mực nào|hộp mực nào|cụm trống nào|sạc gì|phụ kiện nào|linh kiện nào|tương thích với|dung muc nao|hop muc nao)/i.test(message);
    if (isCompatibilityQuery && !isDocExplicitQuery && !isExcelQuery) {
      const prodTarget = slots.productName || context.activeProductContext?.active_product_name || message;
      const compatibleItems = await KnowledgeGraphEngine.findCompatibleItems(prodTarget, orgId);
      if (compatibleItems.length > 0) {
        toolsUsed.push('knowledge_graph_engine');
        const itemsList = compatibleItems.map(c => `- **${c.compatibleItem}** (${c.itemType || 'Linh kiện / Phụ kiện'})`).join('\n');
        return ResponseEngine.formatResponse({
          replyText: `Dạ, theo đối chiếu từ **Đồ thị Tri thức (Knowledge Graph)** của hệ thống, thiết bị **${compatibleItems[0].productName}** tương thích hoàn hảo với các vật tư sau ạ:\n\n${itemsList}\n\nBạn có muốn em hỗ trợ thêm thông tin chi tiết hoặc lập báo giá cho vật tư này không ạ?`,
          revealCatalog: true,
          stage: 'KNOWLEDGE_GRAPH_COMPATIBILITY_RESOLVED',
          citations: [{
            source: 'knowledge_graph',
            label: `[Đồ thị Tri thức: Quan hệ COMPATIBLE_WITH]`
          }],
          toolsUsed,
          confidenceTag: 'KNOWLEDGE_GRAPH_VERIFIED'
        });
      }
    }

    // 0B. Live Website Retrieval
    if (isLiveWebSearch && !isDocExplicitQuery && !isExcelQuery) {
      toolsUsed.push('live_website_retrieval');
      const liveRes = await ToolOrchestrator.executeLiveWebSearch(slots.productName || message, { orgId });
      if (liveRes.status === 'SUCCESS' && liveRes.result?.product) {
        const prod = liveRes.result.product;
        const liveCitation = prod.productUrl ? [{
          source: 'live_website',
          url: prod.productUrl,
          label: `[Website: ${prod.name}]`
        }] : [];

        return ResponseEngine.formatResponse({
          replyText: `Dạ, tôi đã tra cứu trực tiếp từ website nhà cung cấp:\n\n**${prod.name}**\n- Giá tham khảo: **${Number(prod.salePrice || prod.price || 0).toLocaleString('vi-VN')} đ**\n- Hãng sản xuất: ${prod.brand || 'Chính hãng'}\n${prod.productUrl ? `- Link sản phẩm xác thực: ${prod.productUrl}` : ''}\n\nBạn có muốn tôi hỗ trợ lập bảng báo giá chính thức cho sản phẩm này không ạ?`,
          revealCatalog: true,
          recommendedField: prod.category || null,
          recommendedProduct: prod,
          stage: 'CONSULTING',
          citations: liveCitation,
          toolsUsed,
          confidenceTag: 'LIVE_WEBSITE_EXTRACTED'
        });
      }
    }

    // 0C. Formal Quotation Engine Routing (Section VI - Cơ Chế Báo Giá)
    if (isQuotationRequest && !isDocExplicitQuery && !isExcelQuery) {
      toolsUsed.push('generate_formal_quotation');
      const qtyMatch = message.match(/\b(\d+)\s*(máy|cái|chiếc|bộ|sp|sản phẩm)?/i);
      const qty = slots.quantity || (qtyMatch ? parseInt(qtyMatch[1]) : 1);

      const quoteExec = await ToolOrchestrator.executeQuotation({
        productName: slots.productName || message,
        ordinal: slots.targetOrdinal || slots.ordinal,
        quantity: qty,
        customerInfo,
        conversationId,
        selectedProduct: selectedProduct || null,
        db
      });

      if (quoteExec?.status === 'NEED_CLARIFICATION' || quoteExec?.result?.status === 'NEED_CLARIFICATION') {
        const clarMsg = quoteExec.result?.message || quoteExec.message;
        const resp = ResponseEngine.formatResponse({
          replyText: clarMsg,
          stage: 'CONSULTING',
          toolsUsed,
          confidenceTag: 'CLARIFICATION_REQUIRED'
        });
        return resp;
      }

      if (quoteExec?.status === 'PRICE_UNVERIFIED' || quoteExec?.result?.status === 'PRICE_UNVERIFIED') {
        const unverifiedMsg = quoteExec.result?.message || quoteExec.message;
        const resp = ResponseEngine.formatResponse({
          replyText: unverifiedMsg,
          stage: 'CONSULTING',
          toolsUsed,
          confidenceTag: 'PRICE_UNVERIFIED'
        });
        return resp;
      }

      if (quoteExec?.status === 'SUCCESS' && (quoteExec.result?.quote || quoteExec.quote)) {
        const primaryProd = quoteExec.result?.product || quoteExec.product;
        const quote = quoteExec.result?.quote || quoteExec.quote;

        AutonomyApprovalEngine.registerPendingAction(conversationId, {
          actionType: 'SEND_FORMAL_QUOTATION',
          payload: {
            quoteId: quote.quoteCode || quote.id,
            productName: primaryProd.name,
            totalAmount: quote.finalAmount
          }
        });

        const resp = ResponseEngine.formatResponse({
          replyText: `Dạ em xin gửi bảng báo giá chính thức cho **${primaryProd.name}** (Số lượng: ${qty} ${primaryProd.unit || 'cái'}) theo thông tin từ kho nhà cung cấp ạ:\n\n${quote.markdown}\n\nTôi đã chuẩn bị báo giá. Anh có muốn gửi cho khách hàng không?`,
          revealCatalog: true,
          recommendedField: primaryProd.category || null,
          recommendedProduct: primaryProd,
          stage: 'CONSULTING',
          requiresInput: null,
          suggestedActions: [],
          citations: [{
            source: 'quotation_engine',
            label: `[Mã báo giá: ${quote.quoteCode}]`
          }],
          toolsUsed,
          confidenceTag: 'FORMAL_QUOTATION_GENERATED'
        });
        return resp;
      }
    }

    // 0B-QUANTUM. TRÍ AI QUANTUM ENGINE V1 (STRATEGIC COGNITIVE REASONING & OPTIMIZATION)
    try {
      const quantumInsight = await QuantumEngineAdapter.processQuantumReasoning({
        message,
        conversationId,
        orgId,
        userId: context.userId || 'usr_anonymous',
        context
      });
      if (quantumInsight && quantumInsight.formattedSynthesis) {
        return ResponseEngine.formatResponse({
          replyText: quantumInsight.formattedSynthesis,
          revealCatalog: false,
          recommendedField: null,
          recommendedProduct: null,
          stage: 'QUANTUM_COGNITIVE_REASONING',
          toolsUsed: [...toolsUsed, ...(quantumInsight.capabilitiesUsed || [])]
        });
      }
    } catch (qeErr) {
      console.warn('[QUANTUM ADAPTER INTEGRATION ERROR]', qeErr.message);
    }

    // 1. KNOWLEDGE RETRIEVAL & GROUNDED DOCUMENT CONSULTATION (RAG KNOWLEDGE BASE)
    // Tra cứu kho tri thức (Tài liệu PDF, Word, Excel, Website đã nạp)
    let preloadedRagChunks = [];
    let shouldConsultKnowledge = Boolean(isDocExplicitQuery);

    const hasProductSlot = Boolean(slots.productName || slots.brand || slots.modelCode || slots.categoryDomain || slots.budgetMax);
    const hasExplicitBuyOrQuote = /(?:cần mua|muốn mua|tìm mua|đặt mua|hỏi mua|mua sắm|có bán|bên\s+(?:shop|em|anh|bạn)\s+có|báo giá|bao gia|so sánh.*(?:máy|laptop|sản phẩm|thiết bị)|tư vấn mua|nâng ngân sách|ngân sách\s*\d+|chọn dòng|chọn loại|kiểm giả|máy đếm tiền)/i.test(trimmedMsg);
    const isPolicyOrFeeDoc = /(?:phụ cấp|công tác phí|khen thưởng|quy chế|nội quy|chính sách|học phí|tiền phạt|thủ tục)\b/i.test(trimmedMsg);

    const isSalesPurchaseQuery = !isPolicyOrFeeDoc && Boolean(
      hasExplicitBuyOrQuote ||
      (hasProductSlot && (
        intentResult?.flags?.isSales ||
        intentResult?.primaryIntent === 'SALES_CONSULTATION' ||
        intentResult?.primaryIntent === 'PRODUCT_PURCHASE' ||
        intentResult?.primaryIntent === 'FORMAL_QUOTATION' ||
        intentResult?.primaryIntent === 'PRICE_INQUIRY' ||
        intentResult?.primaryIntent === 'PRODUCT_COMPARISON' ||
        intentResult?.primaryIntent === 'BROAD_CATEGORY_INQUIRY'
      ))
    );

    const isSocialOrChitchat = Boolean(
      intentResult?.primaryIntent === 'GENERAL_CONVERSATION' ||
      intentResult?.primaryIntent === 'GENERAL_CHAT' ||
      intentResult?.primaryIntent === 'GREETING' ||
      intentResult?.primaryIntent === 'IDENTITY_INQUIRY' ||
      /(?:người yêu|bao nhiêu tuổi|vui không|mệt không|nhớ anh|thông minh|biết nói đùa|thích làm gì|hôm nay thế nào|kể chuyện)\b/i.test(trimmedMsg)
    );

    const isShortTrivialGreeting = /^(hi|hello|alo|chào|xin chào|ok|oke|okie)$/i.test(trimmedMsg);
    if (!isDocExplicitQuery && (isSalesPurchaseQuery || isSocialOrChitchat)) {
      shouldConsultKnowledge = false;
    } else if (!isShortTrivialGreeting && !isOfficeDocDevice) {
      try {
        preloadedRagChunks = await RagService.searchKnowledge({
          query: message,
          orgId,
          limit: 4
        });
        if (preloadedRagChunks.length > 0) {
          const topScore = preloadedRagChunks[0].score || 0;
          const topVecSim = preloadedRagChunks[0].vectorSim || 0;
          const topLexical = preloadedRagChunks[0].lexicalScore || 0;
          // Kích hoạt nếu có độ khớp từ khóa rõ ràng hoặc semantic similarity cao hoặc hỏi tài liệu
          if (isDocExplicitQuery || topScore >= 2.8 || (topLexical >= 1.5 && topScore >= 2.5) || topVecSim >= 0.75) {
            shouldConsultKnowledge = true;
          }
        }
      } catch (ragErr) {
        console.warn('[RAG PRELOAD ERROR]', ragErr.message);
      }
    }

    if (shouldConsultKnowledge) {
      toolsUsed.push('search_knowledge_base');
      const ragChunks = preloadedRagChunks.length > 0 ? preloadedRagChunks : await RagService.searchKnowledge({
        query: message,
        orgId,
        productScope: context.productScope || 'all',
        limit: 4
      });

      if (ragChunks.length > 0) {
        intermediateContext += '\n[Kiến thức từ Kho Tài liệu]:\n' + ragChunks.map(c => `${c.citationLabel}\n${c.content}`).join('\n\n');
        ragChunks.forEach(c => {
          citations.push({
            source: 'knowledge_doc',
            documentId: c.documentId,
            docTitle: c.docTitle,
            pageNumber: c.pageNumber,
            sheetName: c.sheetName,
            label: c.citationLabel
          });
        });
      }

      const docInstruction = `Bạn là TRÍ AI – trợ lý AI thông minh hỗ trợ tra cứu tài liệu quy chuẩn, quy trình, chính sách và kiến thức đã nạp.
Nguyên tắc:
- Dựa vào nội dung tài liệu trích dẫn để giải đáp chính xác, khách quan, súc tích.
- Dẫn kèm nguồn trích dẫn theo nhãn [Nguồn: ...].
- Nếu tài liệu không có thông tin về câu hỏi của người dùng, trả lời trung thực rằng tài liệu hiện có chưa có quy định về nội dung này.
- Tuyệt đối không đề cập đến việc bán hàng hay sản phẩm thương mại khi đang trả lời về văn bản tài liệu đã nạp.
- Tuyệt đối không xưng hô "của Quang Nhựt Trí" hay "của anh Quang Nhựt Trí". Chỉ xưng là TRÍ AI.`;

      const prompt = `${docInstruction}\n\n${intermediateContext ? `Dữ liệu tham khảo tra cứu được:\n${intermediateContext}\n\n` : ''}Câu hỏi của người dùng: "${message}"`;

      let replyText = '';
      try {
        replyText = await callGemini(prompt);
      } catch (e) {
        replyText = intermediateContext 
          ? `Dạ, tôi đã tra cứu được thông tin liên quan đến "${message}" trong kho tài liệu:\n\n${ragChunks.slice(0, 2).map(c => c.content).join('\n\n')}`
          : `Dạ hiện tại trong kho tài liệu đã nạp chưa tìm thấy thông tin cụ thể về "${message}" ạ.`;
      }

      const filteredCitations = citations.filter(c => !c.url?.includes('duckduckgo.com') && !c.label?.toLowerCase().includes('duckduckgo'));
      if (filteredCitations.length > 0) {
        await RagService.logCitations(conversationId, randomUUID(), filteredCitations);
      }

      return ResponseEngine.formatResponse({
        replyText,
        revealCatalog: false,
        recommendedField: null,
        recommendedProduct: null,
        stage: 'KNOWLEDGE_CONSULTATION',
        citations: filteredCitations,
        toolsUsed
      });
    }

    // 2. Excel Query Tool
    if (isExcelQuery) {
      toolsUsed.push('query_excel_data');
      const excelRes = await ExcelParser.queryData({
        filterVal: message
      });
      if (excelRes.success && excelRes.dataPreview?.length > 0) {
        intermediateContext += `\n[Dữ liệu Excel tìm thấy từ Sheet "${excelRes.sheetName}"]:\n` + JSON.stringify(excelRes.dataPreview.slice(0, 5));
        citations.push({
          source: 'excel_sheet',
          sheetName: excelRes.sheetName,
          label: `[Bảng tính: ${excelRes.sheetName}]`
        });
      }

      const excelInstruction = `Bạn là TRÍ AI – trợ lý AI thông minh hỗ trợ tính toán và phân tích bảng tính Excel.
Nguyên tắc:
- Dựa trên dữ liệu bảng tính trích xuất để trả lời chính xác, mạch lạc.
- Dẫn kèm nguồn trích dẫn theo nhãn [Bảng tính: ...].
- Tuyệt đối không bịa đặt số liệu tài chính.
- Tuyệt đối không xưng hô "của Quang Nhựt Trí" hay "của anh Quang Nhựt Trí". Chỉ xưng là TRÍ AI.`;

      const prompt = `${excelInstruction}\n\n${intermediateContext ? `Dữ liệu tham khảo tra cứu được:\n${intermediateContext}\n\n` : ''}Câu hỏi của người dùng: "${message}"`;

      let replyText = '';
      try {
        replyText = await callGemini(prompt);
      } catch (e) {
        replyText = `Dạ, kết quả tra cứu bảng tính cho câu hỏi "${message}":\n\n${JSON.stringify(excelRes.dataPreview?.slice(0, 5) || {})}`;
      }

      return ResponseEngine.formatResponse({
        replyText,
        revealCatalog: false,
        recommendedField: null,
        recommendedProduct: null,
        stage: 'EXCEL_QUERY',
        citations,
        toolsUsed
      });
    }

    // 3. Web Search ONLY if user explicitly requested external internet lookups
    if (isWebSearch) {
      const webRes = await WebSearchService.search(message, 3);
      const cleanResults = (webRes.results || []).filter(r => r.url && !r.url.includes('duckduckgo.com'));
      if (cleanResults.length > 0) {
        toolsUsed.push('search_web_internet');
        intermediateContext += '\n[Tra cứu Internet]:\n' + cleanResults.map(r => `- ${r.title}: ${r.snippet} (${r.url})`).join('\n');
        cleanResults.forEach(r => {
          citations.push({
            source: 'web_search',
            title: r.title,
            url: r.url,
            label: `[Internet: ${r.title}]`
          });
        });
      }

      const webInstruction = `Bạn là TRÍ AI – trợ lý AI thông minh tra cứu thông tin Internet.
Nguyên tắc:
- Trả lời bằng tiếng Việt lịch sự, thông minh, chuyên nghiệp, súc tích.
- Khi có dữ liệu trích dẫn được cung cấp, hãy tổng hợp câu trả lời chính xác và dẫn kèm nguồn theo nhãn [Nguồn: ...].
- Tuyệt đối không dẫn nguồn duckduckgo hoặc các đường link tìm kiếm rác.
- Tuyệt đối không xưng hô "của Quang Nhựt Trí" hay "của anh Quang Nhựt Trí". Chỉ xưng là TRÍ AI.`;

      const prompt = `${webInstruction}\n\n${intermediateContext ? `Dữ liệu tham khảo tra cứu được:\n${intermediateContext}\n\n` : ''}Câu hỏi của người dùng: "${message}"`;

      let replyText = '';
      try {
        replyText = await callGemini(prompt);
      } catch (e) {
        replyText = `Dạ, tôi đã tra cứu internet về "${message}" nhưng chưa tìm thấy kết quả phù hợp.`;
      }

      const filteredCitations = citations.filter(c => !c.url?.includes('duckduckgo.com') && !c.label?.toLowerCase().includes('duckduckgo'));
      return ResponseEngine.formatResponse({
        replyText,
        revealCatalog: false,
        recommendedField: null,
        recommendedProduct: null,
        stage: 'WEB_SEARCH',
        citations: filteredCitations,
        toolsUsed
      });
    }

    // 3B. TRÍ AN SMART SALES CONSULTANT (LEVEL 2.0 - PROMPT 04)
    // Phục vụ: Yêu cầu gặp nhân viên, Chính sách bảo hành/giao hàng, So sánh sản phẩm, Tra cứu cấu hình & Đặt hàng

    // 3B.1. STAFF HANDOFF: Chuyển nhân viên hỗ trợ khi vượt khả năng hoặc khách yêu cầu
    if (primaryIntent === 'STAFF_HANDOFF' || SmartSalesConsultant.isStaffHandoff(unaccentedMsg)) {
      toolsUsed.push('smart_staff_handoff');
      return await SmartSalesConsultant.handleStaffHandoff({
        message,
        conversationId,
        customerInfo,
        extractedPhone: slots.phone || slots.extractedPhone,
        orgId
      });
    }

    // 3B.2. POLICY INQUIRY: Chính sách bảo hành, đổi trả, giao hàng (Có căn cứ DB, không bịa)
    if (primaryIntent === 'POLICY_INQUIRY' || SmartSalesConsultant.isPolicyInquiry(unaccentedMsg)) {
      toolsUsed.push('smart_policy_inquiry');
      const allActiveProds = await db.all('SELECT * FROM products WHERE is_active = 1');
      return await SmartSalesConsultant.handlePolicyInquiry({
        message,
        normMessage: unaccentedMsg,
        conversationId,
        allProducts: allActiveProds,
        customerInfo
      });
    }

    // 3B.3. ORDER REQUEST: Khách yêu cầu mua ngay / đặt hàng
    if (primaryIntent === 'ORDER_REQUEST' || SmartSalesConsultant.isOrderRequest(unaccentedMsg)) {
      toolsUsed.push('smart_order_flow');
      const allActiveProds = await db.all('SELECT * FROM products WHERE is_active = 1');
      return await SmartSalesConsultant.handleOrderRequest({
        message,
        conversationId,
        selectedProduct,
        customerInfo,
        extractedPhone: slots.phone || slots.extractedPhone,
        allProducts: allActiveProds,
        orgId
      });
    }

    // 3B.4. PRODUCT COMPARISON: So sánh sản phẩm khách quan, không ép thành tên sản phẩm thiếu
    if (primaryIntent === 'PRODUCT_COMPARISON' || SmartSalesConsultant.isComparison(unaccentedMsg)) {
      toolsUsed.push('smart_product_comparison');
      const allActiveProds = await db.all('SELECT * FROM products WHERE is_active = 1');
      return await SmartSalesConsultant.handleComparison({
        message,
        normMessage: unaccentedMsg,
        allProducts: allActiveProds,
        conversationContextField: null
      });
    }

    // 3B.5. PRECISION SPEC SEARCH: Tra cứu cấu hình chi tiết (RAM 16GB, in 2 mặt, 144Hz)
    if (SmartSalesConsultant.isSpecSearch(unaccentedMsg) && !slots.isBroadCategory) {
      toolsUsed.push('smart_spec_search');
      const allActiveProds = await db.all('SELECT * FROM products WHERE is_active = 1');
      return await SmartSalesConsultant.handleSpecSearch({
        message,
        normMessage: unaccentedMsg,
        allProducts: allActiveProds
      });
    }

    // 3B.5C. UNIVERSAL SALES CONSULTANT: PAGINATION & VIEW ALL (PHẦN V)
    const isPaginationReq = primaryIntent === 'PAGINATION_NEXT' ||
      /(?:gui\s+tiep|xem\s+tiep|tiep\s+tuc|gui\s+them|cho\s+xem\s+tiep|5\s+mau\s+tiep\s+theo|5\s+san\s+pham\s+tiep\s+theo|gui\s+tiep\s+5\s+mau|xem\s+tiep\s+5\s+san\s+pham|mau\s+tiep|trang\s+sau|trang\s+tiep|gui\s+5\s+mau\s+tiep|gui\s+5\s+mau\s+nua|ok\s+gui\s+tiep|dong\s+y\s+gui\s+tiep)\b/i.test(unaccentedMsg);

    const isViewAllReq = primaryIntent === 'VIEW_ALL_PRODUCTS' ||
      /(?:cho\s+anh\s+xem\s+tat\s+ca|cho\s+toi\s+xem\s+tat\s+ca|xem\s+tat\s+ca|gui\s+het\s+danh\s+sach|gui\s+het|co\s+nhung\s+mau\s+nao|tham\s+khao\s+toan\s+bo|xem\s+toan\s+bo|xem\s+het|toan\s+bo\s+danh\s+muc)\b/i.test(unaccentedMsg);

    if (isPaginationReq || isViewAllReq) {
      toolsUsed.push('universal_sales_consultant_pagination');
      return await UniversalSalesConsultant.consultSales({
        message,
        conversationId,
        userContext,
        slots,
        intentResult,
        customerInfo,
        selectedProduct,
        orgId
      });
    }

    // 3B.5B. UNKNOWN MODEL CODE GUARD: Prevent hallucinating when customer asks for a non-existent model
    if (slots.modelCode && !/(?:vn-index|vnindex|covid|iso-\d+|mp3|mp4|hpg|vcb|fpt)/i.test(slots.modelCode)) {
      const codeClean = slots.modelCode.replace(/[-_\s]/g, '').toLowerCase();
      const allActiveProds = await db.all('SELECT * FROM products WHERE is_active = 1');
      const modelExists = allActiveProds.some(p => {
        const nClean = (p.name || '').replace(/[-_\s]/g, '').toLowerCase();
        const sClean = (p.sku || '').replace(/[-_\s]/g, '').toLowerCase();
        return nClean.includes(codeClean) || sClean.includes(codeClean);
      });
      if (!modelExists) {
        toolsUsed.push('unknown_model_guard', 'learning_capture_engine');
        let missingName = slots.modelCode;
        if (slots.brand && !missingName.toUpperCase().includes(slots.brand.toUpperCase())) {
          missingName = `${slots.brand} ${slots.modelCode}`;
        } else if (slots.productName) {
          const cleanP = slots.productName.replace(/[^\p{L}\p{N}\s]/gu, ' ').trim();
          missingName = cleanP ? `${cleanP} ${slots.modelCode}` : `mẫu ${slots.modelCode}`;
        } else {
          missingName = `mẫu ${slots.modelCode}`;
        }
        const relatedProd = allActiveProds.find(p => slots.categoryDomain ? p.field === slots.categoryDomainName : p.field === 'CONG NGHE' || p.field === 'MAY TINH XACH TAY') || allActiveProds[0];

        try {
          await LearningCaptureEngine.recordGap({
            unansweredQuestion: message,
            aiResponse: `Dạ hiện tại sản phẩm ${missingName} chưa tìm thấy trong dữ liệu của shop ạ.`,
            conversationId,
            reason: 'MODEL_NOT_FOUND',
            relatedTopic: slots.categoryDomainName || 'Sản phẩm',
            relatedProductName: missingName,
            orgId
          });
        } catch (_) {}

        const reply = `Dạ hiện tại sản phẩm **${missingName}** chưa tìm thấy trong dữ liệu của shop ạ.\n\n` +
          `Bạn vui lòng để lại **Số điện thoại** để nhân viên bên em liên hệ lại hỗ trợ kiểm tra nguồn hàng kho và báo giá sớm nhất nhé ạ.\n\n` +
          (relatedProd ? `Đồng thời, hiện tại bên em đang có sản phẩm tương tự có thể phù hợp với nhu cầu của mình là **${relatedProd.name}** (Giá niêm yết: **${SmartSalesConsultant.formatPrice(relatedProd.price)}**). Thông tin chi tiết đã được mở sẵn ở **Cột 2**, bạn có thể tham khảo thêm nhé ạ!` : `Đồng thời, toàn bộ danh mục sản phẩm hiện có của shop đã được mở sẵn ở **Cột 2**, bạn có thể tham khảo thêm nhé ạ!`);

        return ResponseEngine.formatResponse({
          replyText: reply,
          revealCatalog: true,
          recommendedField: relatedProd ? relatedProd.field : null,
          recommendedProduct: relatedProd || null,
          stage: 'MISSING_PRODUCT_CAPTURED',
          toolsUsed
        });
      }
    }

    // 3B.6. GROUNDED PRICE INQUIRY: Báo giá niêm yết chính xác từ Database khi khách hỏi giá cụ thể
    if (primaryIntent === 'PRICE_INQUIRY' || /(^gia\b|gia bao nhieu|bao nhieu tien|may tien|gia cua|bao gia)\b/i.test(unaccentedMsg)) {
      const allActiveProds = await db.all('SELECT * FROM products WHERE is_active = 1');
      let targetProd = null;
      if (slots.modelCode) {
        targetProd = allActiveProds.find(p => p.name.toUpperCase().includes(slots.modelCode) || (p.sku && p.sku.toUpperCase().includes(slots.modelCode)));
      }
      if (!targetProd && slots.productName) {
        const pClean = slots.productName.toLowerCase();
        targetProd = allActiveProds.find(p => p.name.toLowerCase().includes(pClean) || pClean.includes((p.name || '').toLowerCase()));
      }
      if (!targetProd && selectedProduct) {
        targetProd = selectedProduct;
      }
      if (!targetProd) {
        targetProd = allActiveProds.find(p => {
          const normP = IntentEngine.stripDiacritics(p.name).toLowerCase();
          return unaccentedMsg.includes(normP);
        }) || allActiveProds.find(p => p.field && unaccentedMsg.includes(IntentEngine.stripDiacritics(p.field).toLowerCase()));
      }
      if (targetProd) {
        toolsUsed.push('grounded_price_inquiry');
        const formattedPrice = SmartSalesConsultant.formatPrice(targetProd.price);
        const isFood = SmartSalesConsultant.isFoodOrBeverageProduct(targetProd);
        const guaranteeLine = isFood
          ? `🛡️ **Cam kết:** Chính hãng 100%, Date mới nhất (Hỗ trợ 1 đổi 1 trong 7 ngày nếu lỗi NSX hoặc bao bì).`
          : `🛡️ **Bảo hành:** Chính hãng **${targetProd.warranty_months || 12} tháng** (1 đổi 1 trong 7 ngày đầu nếu lỗi NSX).`;
        const reply = `Dạ, giá niêm yết chính thức của **${targetProd.name}** hiện là **${formattedPrice}** ạ.\n\n${guaranteeLine}\n📦 **Tình trạng:** **Có sẵn tại kho**, sẵn sàng giao ngay.\n\nThông số kỹ thuật chi tiết đã được mở sẵn ở khung bên cạnh để bạn dễ dàng theo dõi. Nếu bạn cần em giải thích thêm về thông số kỹ thuật nào, cứ nhắn em hỗ trợ nhé!`;
        return ResponseEngine.formatResponse({
          replyText: reply,
          revealCatalog: true,
          recommendedField: targetProd.field,
          recommendedProduct: targetProd,
          stage: 'PRICE_QUOTED',
          citations: [{
            source: 'official_price_list',
            label: `[Giá niêm yết: ${targetProd.name}]`
          }],
          toolsUsed
        });
      }
    }

    // 3C. STORE TRAFFIC & DAILY SALES META-QUESTION HANDLER
    const isStoreTrafficMetaQuery = /(?:nhiều\s+người|nhieu\s+nguoi|đông\s+khách|dong\s+khach|bao\s+nhiêu\s+(?:người|khách|đơn)|bao\s+nhieu\s+(?:nguoi|khach|don)|hôm\s+nay.*(?:hỏi\s+mua|bán\s+được|có\s+khách|tình\s+hình)|hom\s+nay.*(?:hoi\s+mua|ban\s+duoc|co\s+khach|tinh\s+hinh)|tình\s+hình\s+bán\s+hàng)/i.test(trimmedMsg);
    if (isStoreTrafficMetaQuery) {
      const isVerifiedOwner = Boolean(userContext?.isOwner || context?.user?.role === 'admin' || context?.user?.role === 'owner');
      if (isVerifiedOwner) {
        const todayPrefix = new Date().toISOString().slice(0, 10);
        const [msgRow, leadRow, quoteRow] = await Promise.all([
          db.get("SELECT COUNT(*) as c FROM messages WHERE sender_type = 'user' AND created_at >= ?", [todayPrefix]).catch(() => ({ c: 0 })),
          db.get('SELECT COUNT(*) as c FROM leads WHERE created_time >= ?', [todayPrefix]).catch(() => ({ c: 0 })),
          db.get('SELECT COUNT(*) as c, COALESCE(SUM(final_amount), 0) as sum_vnd FROM quotations WHERE created_at >= ?', [todayPrefix]).catch(() => ({ c: 0, sum_vnd: 0 }))
        ]);
        const replyOwner = `Dạ báo cáo nhanh cho Anh Trí hôm nay (${todayPrefix}): hệ thống đã tiếp nhận **${msgRow?.c || 0} lượt tin nhắn từ khách hàng**, ghi nhận **${leadRow?.c || 0} khách hàng/SĐT mới**, và lập **${quoteRow?.c || 0} báo giá** (tổng giá trị **${Number(quoteRow?.sum_vnd || 0).toLocaleString('vi-VN')} ₫**) ạ.\n\nAnh có muốn em chạy chu kỳ G13 tổng hợp chi tiết các lead đang chờ gọi lại không ạ?`;
        return ResponseEngine.formatResponse({
          replyText: replyOwner,
          revealCatalog: false,
          stage: 'OWNER_DAILY_TRAFFIC_REPORT',
          toolsUsed: [...toolsUsed, 'conversion_analytics_service']
        });
      }
      const replyGuest = `Dạ hôm nay bên em vẫn tiếp nhận đều đặn khách hàng quan tâm hỏi tư vấn các dòng máy đếm tiền, thiết bị ngân hàng, thiết bị văn phòng và sản phẩm chính hãng tại shop ạ.\n\nKhông biết mình đang quan tâm đến dòng sản phẩm hay nhu cầu nào để em tư vấn chi tiết và báo giá tốt nhất cho mình nhé?`;
      return ResponseEngine.formatResponse({
        replyText: replyGuest,
        revealCatalog: false,
        stage: 'CONVERSATIONAL_CHAT',
        toolsUsed: [...toolsUsed, 'natural_human_conversation_engine']
      });
    }

    // 3D. NATURAL HUMAN CONVERSATION ENGINE (MASTER CONVERSATION UPGRADE)
    // Nếu khách KHÔNG có nhu cầu mua hàng, KHÔNG có tên sản phẩm cụ thể và KHÔNG yêu cầu báo giá:
    // TUYỆT ĐỐI không ép vào Sales Engine để tránh câu trả lời máy móc và quảng cáo gượng ép!
    const naturalContext = NaturalHumanConversationEngine.analyzeConversationContext({
      message,
      context
    });

    const isTopicSwitchOrSocial = naturalContext.isCasualChat ||
      intentResult?.primaryIntent === 'GENERAL_CONVERSATION' ||
      intentResult?.primaryIntent === 'GENERAL_CHAT' ||
      intentResult?.primaryIntent === 'GREETING' ||
      intentResult?.primaryIntent === 'IDENTITY_INQUIRY' ||
      /(?:người\s+yêu|bao\s+nhiêu\s+tuổi|vui\s+không|mệt\s+không|nhớ\s+anh|thông\s+minh|biết\s+nói\s+đùa|thích\s+làm\s+gì|hôm\s+nay\s+thế\s+nào|kể\s+chuyện|đi\s+tù|ở\s+tù|đánh\s+nhau|trộm\s+cắp|luật|pháp\s+luật)\b/i.test(trimmedMsg);

    const effectiveSelectedProduct = isTopicSwitchOrSocial ? null : selectedProduct;

    if (!naturalContext.hasExplicitSalesIntent && !slots.productName && !effectiveSelectedProduct && !isQuotationRequest) {
      toolsUsed.push('natural_human_conversation_engine');
      const humanRes = await NaturalHumanConversationEngine.handleConversation(context);
      return ResponseEngine.formatResponse({
        replyText: humanRes.replyText,
        revealCatalog: false,
        recommendedField: null,
        recommendedProduct: null,
        stage: humanRes.stage || 'NATURAL_HUMAN_CONVERSATION',
        toolsUsed: [...new Set([...toolsUsed, ...(humanRes.toolsUsed || [])])],
        intentResult,
        message
      });
    }

    // 4. BÁN HÀNG & TƯ VẤN SẢN PHẨM (CHỈ KÍCH HOẠT KHI CÓ NHU CẦU MUA BÁN HOẶC CHỌN SẢN PHẨM CỤ THỂ)
    // TUYỆT ĐỐI KHÔNG mặc định mọi câu hỏi là bán hàng!
    const isGenuineSales = !isTopicSwitchOrSocial && (
      naturalContext.hasExplicitSalesIntent ||
      SalesEngineAdapter.isSalesInquiry(message) ||
      Boolean(effectiveSelectedProduct) ||
      Boolean(slots.productName) ||
      Boolean(slots.modelCode) ||
      Boolean(slots.brand)
    );

    if (!isGenuineSales) {
      toolsUsed.push('natural_human_conversation_engine');
      const humanRes = await NaturalHumanConversationEngine.handleConversation(context);
      return ResponseEngine.formatResponse({
        replyText: humanRes.replyText,
        revealCatalog: false,
        recommendedField: null,
        recommendedProduct: null,
        stage: humanRes.stage || 'NATURAL_HUMAN_CONVERSATION',
        toolsUsed: [...new Set([...toolsUsed, ...(humanRes.toolsUsed || [])])],
        intentResult,
        message
      });
    }

    toolsUsed.push('consult_sales_engine');
    const salesResult = await SalesEngineAdapter.processMessage({
      conversationId,
      message,
      selectedProduct,
      actionType,
      customerInfo,
      clientDevice,
      orgId,
      skipDbMessages: true
    });

    const finalRes = ResponseEngine.formatResponse({
      replyText: salesResult.reply,
      revealCatalog: salesResult.revealCatalog || false,
      recommendedField: salesResult.recommendedField || null,
      recommendedProduct: salesResult.recommendedProduct || null,
      stage: salesResult.stage || 'IDLE',
      actionType: salesResult.actionType || actionType || null,
      isResetPrompt: Boolean(salesResult.isResetPrompt),
      requiresInput: salesResult.requiresInput || null,
      suggestedActions: salesResult.suggestedActions || [],
      orderInfo: salesResult.orderInfo || null,
      orderFlow: salesResult.orderFlow || null,
      leadCreated: salesResult.leadCreated || null,
      leadCaptured: salesResult.leadCaptured || false,
      products: salesResult.products || [],
      citations: [],
      toolsUsed,
      intentResult,
      message
    });

    // Log gap to TRÍ AN Learning Center if quality gap detected
    const cleanTurnMsg = (message || '').trim();
    try {
      await LearningCaptureEngine.inspectAndLogTurn({
        conversationId,
        message: cleanTurnMsg,
        aiResponse: finalRes.reply || '',
        intentResult,
        productMatch: salesResult.productMatch || (salesResult.recommendedProduct ? { tier: salesResult.revealCatalog ? 1 : 2, topProduct: salesResult.recommendedProduct, rankedProducts: salesResult.products || [] } : null),
        disambiguation: null,
        stage: finalRes.stage,
        toolsUsed,
        customerInfo
      });
    } catch (err) {
      console.error('[LEARNING CAPTURE HOOK ERROR]:', err.message);
    }

    return finalRes;
  }

  /**
   * Native OpenAI Tool Calling implementation
   */
  static async runOpenAiCentralBrain(context) {
    const { message, conversationId, selectedProduct, actionType, customerInfo, clientDevice, orgId } = context;
    const apiKey = process.env.OPENAI_API_KEY;
    const baseUrl = (process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1').replace(/\/+$/, '');
    const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';

    const isDocExplicitQuery = /(tài liệu|tai lieu|quy trình|quy trinh|chính sách|chinh sach|hướng dẫn|huong dan|quy chế|quy che|quyết định|quyet dinh|điều chuyển|dieu chuyen|nam a bank|namabank|thủ tục|thu tuc|công văn|cong van|văn bản|van ban|nội bộ|noi bo|sổ tay|so tay|quy định|quy dinh|hồ sơ|ho so)/i.test(message);

    const systemPrompt = `Bạn là TRÍ AI – trợ lý AI thông minh & bán hàng toàn năng.
Bạn có quyền truy cập các công cụ:
1. consult_sales_engine: Tư vấn sản phẩm, tồn kho, kiểm tra danh mục và chốt đơn mua hàng.
2. lookup_supplier_products: Tra cứu sản phẩm, thông số kỹ thuật và đơn giá từ kho nhà cung cấp đã thu thập và kiểm duyệt.
3. live_website_retrieval: Truy xuất trực tiếp trang sản phẩm từ website nhà cung cấp theo thời gian thực.
4. generate_formal_quotation: Khởi tạo bảng báo giá chính thức kèm mã báo giá, bảng tính chi tiết, VAT 10% và ghi rõ nguồn giá khi khách hàng hỏi hoặc xin báo giá.
5. search_knowledge_base: Tra cứu kho tài liệu tri thức (PDF, Word, Excel, Website) đã nạp vào hệ thống để giải đáp thông tin chính xác có trích dẫn nguồn.
6. query_excel_data: Tính toán và truy vấn số liệu chính xác trên các bảng tính Excel/CSV.
7. search_web_internet: Tra cứu thông tin trên Internet khi được yêu cầu.
QUY TẮC BẮT BUỘC:
- Khi khách hàng tìm hiểu, hỏi mua sản phẩm, hỏi giá, báo giá hoặc trò chuyện mua sắm, BÁN HÀNG LÀ ƯU TIÊN DUY NHẤT. TUYỆT ĐỐI KHÔNG lôi kéo nội dung tài liệu nội bộ vào câu trả lời bán hàng!
- Tuyệt đối không xưng hô "của Quang Nhựt Trí" hay "của anh Quang Nhựt Trí". Chỉ tự xưng là TRÍ AI.`;

    const historyTurns = (await ContextEngine.getConversationHistory(conversationId, 6))
      .map(h => ({ role: h.role === 'user' ? 'user' : 'assistant', content: h.content }));

    const messages = [
      { role: 'system', content: systemPrompt },
      ...historyTurns,
      { role: 'user', content: message }
    ];

    const isQuotation = /(báo giá|bao gia|lập báo giá|lap bao gia|xin báo giá|bảng báo giá|bang bao gia)/i.test(message);
    let toolChoice = 'auto';
    if (isQuotation) {
      toolChoice = { type: 'function', function: { name: 'generate_formal_quotation' } };
    }

    const availableTools = CENTRAL_BRAIN_TOOLS;

    // Initial tool calling request
    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model,
        messages,
        tools: availableTools,
        tool_choice: toolChoice,
        temperature: 0.5
      })
    });

    if (!res.ok) {
      throw new Error(`OpenAI HTTP ${res.status}`);
    }

    const data = await res.json();
    const responseMsg = data.choices?.[0]?.message;
    if (!responseMsg) {
      throw new Error('Empty response from OpenAI');
    }

    const toolsUsed = [];
    let uiDirectives = {};
    const citations = [];

    // If model decided to call tools
    if (responseMsg.tool_calls && responseMsg.tool_calls.length > 0) {
      messages.push(responseMsg);

      for (const tCall of responseMsg.tool_calls) {
        const fnName = tCall.function.name;
        const args = JSON.parse(tCall.function.arguments || '{}');
        toolsUsed.push(fnName);

        let toolResultStr = '';

        if (fnName === 'consult_sales_engine') {
          const salesExec = await SalesEngineAdapter.executeAsTool(args, context);
          uiDirectives = salesExec.uiDirectives || {};
          toolResultStr = JSON.stringify(salesExec.toolResponseForLLM);
        } else if (fnName === 'search_knowledge_base') {
          const kResults = await RagService.searchKnowledge({
            query: args.search_query,
            orgId,
            productScope: context.productScope || 'all',
            scope: args.knowledge_scope || 'all'
          });
          kResults.forEach(c => citations.push(c));
          toolResultStr = JSON.stringify(kResults);
        } else if (fnName === 'lookup_supplier_products') {
          const sResults = await QuotationService.searchSupplierCatalog({
            query: args.query,
            category: args.category,
            brand: args.brand,
            maxPrice: args.max_price
          });
          toolResultStr = JSON.stringify(sResults);
          if (sResults.length > 0) {
            uiDirectives.revealCatalog = true;
            uiDirectives.recommendedProduct = sResults[0];
            uiDirectives.recommendedField = sResults[0].category;
          }
        } else if (fnName === 'live_website_retrieval') {
          const lwRes = await LiveWebsiteRetrieval.searchLiveProduct(args.product_query, { orgId });
          toolResultStr = JSON.stringify(lwRes);
          if (lwRes.success && lwRes.product) {
            uiDirectives.revealCatalog = true;
            uiDirectives.recommendedProduct = lwRes.product;
            uiDirectives.recommendedField = lwRes.product.category;
            if (lwRes.product.productUrl) {
              citations.push({
                source: 'live_website',
                url: lwRes.product.productUrl,
                label: `[Website: ${lwRes.product.name}]`
              });
            }
          }
        } else if (fnName === 'generate_formal_quotation') {
          const resolvedProd = await ActiveProductContext.resolveForQuotation({
            conversationId,
            explicitProductName: args.product_name,
            requestedQuantity: args.quantity || 1,
            selectedProduct,
            database: db
          });

          if (resolvedProd.status === 'NEED_CLARIFICATION' || resolvedProd.status === 'PRICE_UNVERIFIED') {
            toolResultStr = JSON.stringify({
              status: resolvedProd.status,
              message: resolvedProd.message,
              quoteCode: null
            });
          } else {
            const p = resolvedProd.product;
            const qRes = await QuotationService.createQuotation({
              customerName: args.customer_name || customerInfo?.name || 'Quý Khách Hàng',
              customerPhone: args.customer_phone || customerInfo?.phone || '',
              customerCompany: customerInfo?.company || '',
              conversationId,
              items: [{
                productId: p.id,
                productName: p.name,
                sku: p.sku || '',
                specsSnippet: p.configuration || '',
                quantity: p.quantity || args.quantity || 1,
                unit: p.unit || 'cái',
                unitPrice: p.price,
                priceType: p.priceType || 'REFERENCE_ONLY'
              }],
              vatPercent: 10
            });

            AutonomyApprovalEngine.registerPendingAction(conversationId, {
              actionType: 'SEND_FORMAL_QUOTATION',
              tier: 2,
              orgId: orgId || 'org_default',
              description: `Gửi bảng báo giá ${qRes.quoteCode} trị giá ${(qRes.finalAmount || 0).toLocaleString('vi-VN')} VNĐ cho khách hàng`,
              payload: {
                quoteCode: qRes.quoteCode,
                customerName: args.customer_name || customerInfo?.name || 'Quý Khách Hàng',
                customerPhone: args.customer_phone || customerInfo?.phone || '',
                finalAmount: qRes.finalAmount
              },
              actor: 'AI'
            });

            uiDirectives.revealCatalog = false;
            uiDirectives.stage = 'QUOTATION_PENDING_APPROVAL';
            uiDirectives.recommendedProduct = p;
            citations.push({
              source: 'quotation_engine',
              label: `[Mã báo giá: ${qRes.quoteCode}]`
            });
            toolResultStr = JSON.stringify({
              quoteCode: qRes.quoteCode,
              totalAmount: qRes.subtotal,
              vatAmount: qRes.vatAmount,
              finalAmount: qRes.finalAmount,
              validUntil: qRes.validUntil,
              markdownTable: qRes.markdown
            });
          }
        } else if (fnName === 'query_excel_data') {
          const xResults = await ExcelParser.queryData(args);
          toolResultStr = JSON.stringify(xResults);
          if (xResults.sheetName) {
            citations.push({ label: `[Bảng tính: ${xResults.sheetName}]` });
          }
        } else if (fnName === 'search_web_internet') {
          const wResults = await WebSearchService.search(args.query);
          toolResultStr = JSON.stringify(wResults);
        }

        messages.push({
          role: 'tool',
          tool_call_id: tCall.id,
          content: toolResultStr
        });
      }

      // Second call to get final synthesized response
      const followUpRes = await fetch(`${baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model,
          messages,
          temperature: 0.5
        })
      });

      const followUpData = await followUpRes.json();
      const rawFinalReply = followUpData.choices?.[0]?.message?.content || responseMsg.content;
      const cleanedReply = sanitizeAiResponse(rawFinalReply);
      const filteredCitations = citations.filter(c => !c.url?.includes('duckduckgo.com') && !c.label?.toLowerCase().includes('duckduckgo'));

      return {
        success: true,
        reply: cleanedReply,
        revealCatalog: uiDirectives.revealCatalog || false,
        recommendedField: uiDirectives.recommendedField || null,
        recommendedProduct: uiDirectives.recommendedProduct || null,
        stage: uiDirectives.stage || 'CENTRAL_BRAIN_RESOLVED',
        requiresInput: uiDirectives.requiresInput || null,
        suggestedActions: uiDirectives.suggestedActions || [],
        orderInfo: uiDirectives.orderInfo || null,
        leadCaptured: uiDirectives.leadCaptured || false,
        citations: filteredCitations,
        toolsUsed
      };
    }

    // Direct answer with no tools needed
    return {
      success: true,
      reply: sanitizeAiResponse(responseMsg.content),
      revealCatalog: false,
      recommendedField: null,
      recommendedProduct: null,
      stage: 'IDLE',
      citations: [],
      toolsUsed: []
    };
  }
}

export default CentralBrainService;
