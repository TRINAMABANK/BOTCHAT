/**
 * TRÍ AI G17 & G29 – CAUSAL INTELLIGENCE & REAL FINANCIAL NET-PROFIT ENGINE
 *
 *Strictly Owner/Admin Private (cost_price & net profit NEVER exposed to public/customers).
 *
 * G29 Capabilities:
 * - Calculates real Gross Margin, Safe Max Discount (respecting 15% floor), Stock Valuation & Low-Stock Alerts.
 * - Computes confirmed vs draft pipeline Net Profit estimates from SQLite `quotations` + `products`.
 *
 * G17 Capabilities:
 * - Causal Drop-Off Root-Cause Analyzer across `leads`, `quotations`, `ai_conversion_events`, `g14_reward_signals`.
 * - Counterfactual "What-If" Margin vs Conversion Simulator (e.g., Price Discount % vs Value-Add Warranty).
 */

import db from '../../db.js';
import { G13_OPERATING_GUARDRAILS } from './g13AutonomousOSEngine.js';

export class G17G29FinancialCausalEngine {
  /**
   * Analyze inventory margins, confirmed net profit, safe discounts (G29) and real conversion causal bottlenecks (G17)
   */
  static async getExecutiveInsights({ orgId = 'org_default' } = {}) {
    const minMarginPct = G13_OPERATING_GUARDRAILS.MIN_MARGIN_FLOOR_PERCENT || 15;

    const [products, quotations, leads, events, painSignals] = await Promise.all([
      db.all('SELECT id, name, field, price, cost_price, stock_qty FROM products WHERE is_active = 1').catch(() => []),
      db.all('SELECT id, quote_code, status, total_amount, vat_amount, final_amount, created_at FROM quotations ORDER BY created_at DESC LIMIT 100').catch(() => []),
      db.all('SELECT id, lead_status, product_name, created_time FROM leads ORDER BY created_time DESC LIMIT 100').catch(() => []),
      db.all('SELECT event_type, channel, amount, quote_code FROM ai_conversion_events WHERE org_id = ? ORDER BY created_at DESC LIMIT 300', [orgId]).catch(() => []),
      db.all("SELECT context_summary, created_at FROM g14_reward_signals WHERE org_id = ? AND signal_type = 'PAIN_CORRECTION' ORDER BY created_at DESC LIMIT 20", [orgId]).catch(() => [])
    ]);

    let totalInventoryRetailVnd = 0;
    let totalInventoryCostVnd = 0;
    let costConfiguredCount = 0;
    const lowStockItems = [];
    const productMargins = [];

    for (const p of products || []) {
      const price = Number(p.price || 0);
      const cost = Number(p.cost_price || 0);
      const stock = Number(p.stock_qty !== undefined && p.stock_qty !== null ? p.stock_qty : 10);

      totalInventoryRetailVnd += price * stock;
      if (cost > 0) {
        costConfiguredCount++;
        totalInventoryCostVnd += cost * stock;
      }

      if (stock <= 3) {
        lowStockItems.push({ id: p.id, name: p.name, field: p.field, stockQty: stock, price });
      }

      if (price > 0 && cost > 0) {
        const marginVnd = price - cost;
        const marginPercent = Number(((marginVnd / price) * 100).toFixed(1));
        const maxSafeDiscountPercent = Math.max(0, Number((marginPercent - minMarginPct).toFixed(1)));
        productMargins.push({
          id: p.id,
          name: p.name,
          field: p.field,
          price,
          costPrice: cost,
          stockQty: stock,
          marginVnd,
          marginPercent,
          maxSafeDiscountPercent
        });
      }
    }

    productMargins.sort((a, b) => b.marginVnd - a.marginVnd);

    const confirmedQuotes = (quotations || []).filter((q) => ['CONFIRMED', 'ACCEPTED', 'PAID', 'COMPLETED'].includes(String(q.status || '').toUpperCase()));
    const draftQuotes = (quotations || []).filter((q) => String(q.status || '').toUpperCase() === 'DRAFT');

    const confirmedRevenueVnd = confirmedQuotes.reduce((sum, q) => sum + Number(q.total_amount || 0), 0);
    const draftPipelineVnd = draftQuotes.reduce((sum, q) => sum + Number(q.total_amount || 0), 0);

    // Estimate average gross margin rate across cost-configured SKUs (conservative fallback 22% if cost not yet filled)
    const avgMarginRate = productMargins.length > 0
      ? productMargins.reduce((acc, m) => acc + m.marginPercent, 0) / productMargins.length / 100
      : 0.22;

    const estimatedConfirmedProfitVnd = Math.round(confirmedRevenueVnd * avgMarginRate);
    const potentialDraftProfitVnd = Math.round(draftPipelineVnd * avgMarginRate);

    // G17 Causal Root-Cause Decomposition (distinguishing real drivers of revenue loss)
    const waitingLeadsCount = (leads || []).filter((l) => ['new', 'waiting_call', 'pending'].includes(String(l.lead_status || '').toLowerCase())).length;
    const chatTurns = (events || []).filter((e) => e.event_type === 'CHAT_TURN' || e.event_type === 'PRODUCT_CONSULTED').length;
    const phoneCaptures = (events || []).filter((e) => e.event_type === 'PHONE_CAPTURED').length;
    const zaloEvents = (events || []).filter((e) => e.channel === 'zalo').length;

    const causalFactors = [];
    if (draftQuotes.length > 0) {
      causalFactors.push({
        causeId: 'STALLED_DRAFT_QUOTES',
        severity: 'HIGH',
        cause: `${draftQuotes.length} bảng báo giá đang treo ở trạng thái DRAFT chưa chốt thành đơn`,
        estimatedRevenueAtRiskVnd: draftPipelineVnd,
        causalMechanism: 'Khách đã quan tâm đủ để lập báo giá VAT nhưng thiếu follow-up xác nhận giao hàng hoặc giải đáp băn khoăn cuối.',
        recommendedIntervention: 'Duyệt G13 gửi nhắc báo giá kèm gói bảo trì tận nơi thay vì vội giảm giá tiền mặt.'
      });
    }
    if (waitingLeadsCount > 0) {
      causalFactors.push({
        causeId: 'UNCONTACTED_LEADS',
        severity: 'HIGH',
        cause: `${waitingLeadsCount} khách đã để lại thông tin/SĐT nhưng chưa chuyển sang trạng thái đã xử lý`,
        estimatedRevenueAtRiskVnd: waitingLeadsCount * 6500000,
        causalMechanism: 'Độ trễ phản hồi quá 15 phút làm tỷ lệ chốt thực tế trong ngành thiết bị văn phòng/ngân hàng giảm mạnh.',
        recommendedIntervention: 'Gọi điện ngay từ danh sách Lead CRM hoặc bật nhắc việc G13.'
      });
    }
    if (costConfiguredCount === 0) {
      causalFactors.push({
        causeId: 'MISSING_COST_PRICE_VISIBILITY',
        severity: 'MEDIUM',
        cause: `Chưa nhập Giá Vốn (cost_price) cho ${products.length} sản phẩm`,
        estimatedRevenueAtRiskVnd: 0,
        causalMechanism: 'Thiếu giá vốn khiến hệ thống chỉ ước tính biên lãi trung bình thay vì tính chính xác tuyệt đối mức chiết khấu tối đa cho từng model.',
        recommendedIntervention: 'Nhập Giá Vốn vào các mặt hàng chủ lực trong Tab Quản Lý Sản Phẩm (dữ liệu này ẩn tuyệt đối với khách).'
      });
    }
    if (zaloEvents === 0) {
      causalFactors.push({
        causeId: 'CHANNEL_CONCENTRATION_WEB_ONLY',
        severity: 'MEDIUM',
        cause: 'Chưa có lưu lượng khách thực tế từ Zalo OA',
        estimatedRevenueAtRiskVnd: 0,
        causalMechanism: 'Khách B2B Việt Nam thường trao đổi qua Zalo nhiều hơn ngồi chờ trên trình duyệt web.',
        recommendedIntervention: 'Dán Zalo OA Token vào tab Kênh Zalo OA & Hotline để G12 gộp khách đa kênh.'
      });
    }
    if (chatTurns > 10 && phoneCaptures === 0) {
      causalFactors.push({
        causeId: 'LOW_PHONE_CAPTURE_CONVERSION',
        severity: 'HIGH',
        cause: `${chatTurns} lượt tư vấn nhưng chưa thu được SĐT nào`,
        estimatedRevenueAtRiskVnd: Math.round(chatTurns * 350000),
        causalMechanism: 'Bot cung cấp thông tin nhưng chưa đủ lý do giá trị (như gửi bảng báo giá PDF/test mẫu tận nơi) để khách chủ động để lại SĐT.',
        recommendedIntervention: 'Dùng nút Tạo Báo Giá PDF chính thức & nhấn mạnh cam kết bảo hành Anh Trí 0982441446.'
      });
    }

    return {
      success: true,
      financialSummary: {
        productsCount: (products || []).length,
        costConfiguredCount,
        minMarginFloorPercent: minMarginPct,
        estimatedAvgMarginPercent: Number((avgMarginRate * 100).toFixed(1)),
        totalInventoryRetailVnd,
        totalInventoryCostVnd,
        confirmedRevenueVnd,
        estimatedConfirmedProfitVnd,
        draftPipelineVnd,
        potentialDraftProfitVnd,
        lowStockCount: lowStockItems.length
      },
      topMarginProducts: productMargins.slice(0, 10),
      lowStockItems: lowStockItems.slice(0, 10),
      causalFactors,
      painCorrectionsCount: (painSignals || []).length
    };
  }

  /**
   * G17 Counterfactual What-If Simulator: Discount % vs Value-Add Bonus Impact on Net Profit
   */
  static simulateCounterfactual({
    unitPrice = 10000000,
    costPrice = 7000000,
    quantity = 5,
    proposedDiscountPercent = 10,
    valueAddCostVnd = 300000
  } = {}) {
    const price = Math.max(0, Number(unitPrice || 0));
    const cost = Math.max(0, Number(costPrice || 0));
    const qty = Math.max(1, Number(quantity || 1));
    const discPct = Math.max(0, Math.min(80, Number(proposedDiscountPercent || 0)));
    const bonusCost = Math.max(0, Number(valueAddCostVnd || 0));
    const floorPct = G13_OPERATING_GUARDRAILS.MIN_MARGIN_FLOOR_PERCENT || 15;

    const baselineRevenue = price * qty;
    const baselineProfit = (price - cost) * qty;

    // Scenario A: Direct Cash Discount
    const discountedUnitPrice = Math.round(price * (1 - discPct / 100));
    const scenarioARevenue = discountedUnitPrice * qty;
    const scenarioAProfit = (discountedUnitPrice - cost) * qty;
    const scenarioAMarginPct = scenarioARevenue > 0 ? Number(((scenarioAProfit / scenarioARevenue) * 100).toFixed(1)) : 0;

    // Scenario B: Keep List Price + Value-Add Warranty/Accessories
    const scenarioBRevenue = baselineRevenue;
    const scenarioBProfit = baselineProfit - (bonusCost * qty);
    const scenarioBMarginPct = scenarioBRevenue > 0 ? Number(((scenarioBProfit / scenarioBRevenue) * 100).toFixed(1)) : 0;

    const violatesFloor = price > 0 && cost > 0 && scenarioAMarginPct < floorPct;
    const profitSavedVnd = scenarioBProfit - scenarioAProfit;

    return {
      success: true,
      inputs: { unitPrice: price, costPrice: cost, quantity: qty, proposedDiscountPercent: discPct, valueAddCostVnd: bonusCost },
      baseline: { revenueVnd: baselineRevenue, netProfitVnd: baselineProfit },
      scenarioDirectDiscount: {
        revenueVnd: scenarioARevenue,
        netProfitVnd: scenarioAProfit,
        marginPercent: scenarioAMarginPct,
        violatesMarginFloor: violatesFloor
      },
      scenarioValueAddWarranty: {
        revenueVnd: scenarioBRevenue,
        netProfitVnd: scenarioBProfit,
        marginPercent: scenarioBMarginPct
      },
      recommendation: violatesFloor
        ? `CẢNH BÁO G29: Giảm ${discPct}% làm biên lãi tụt xuống ${scenarioAMarginPct}% (dưới sàn an toàn ${floorPct}%). Nên giữ nguyên giá và tặng gói bảo trì/phụ kiện giúp BẢO VỆ THÊM ${profitSavedVnd.toLocaleString('vi-VN')} ₫ lợi nhuận ròng!`
        : (profitSavedVnd > 0
          ? `Giữ giá + tặng giá trị gia tăng giúp bảo toàn thêm ${profitSavedVnd.toLocaleString('vi-VN')} ₫ lợi nhuận ròng so với giảm ${discPct}% tiền mặt.`
          : `Giảm ${discPct}% vẫn nằm trên sàn biên lãi ${floorPct}%, có thể cân nhắc nếu chốt số lượng lớn.`)
    };
  }
}

export default G17G29FinancialCausalEngine;
