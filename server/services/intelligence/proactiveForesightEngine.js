/**
 * TRÍ AI TRANSCENDENT THINKING CORE – PROACTIVE FORESIGHT ENGINE (TƯ DUY ĐÓN ĐẦU 3 BƯỚC)
 * 
 * Sáng lập & Chủ dự án: Anh Quang Nhựt Trí (1982 | Hotline: 0982441446 | quangnhuttri.com)
 * Triết lý: THINK → VERIFY → CONTROL → DECIDE → RESPOND
 * 
 * Capabilities:
 * 1. 3-Step Ahead Strategic Foresight (Tư duy cờ tướng – tính trước 3 bước đi của khách).
 * 2. TCO & Operational Lifecycle Advisory (Tư vấn tổng chi phí vòng đời thiết bị).
 * 3. Proactive Value Enriched Snippet (Gợi ý chuyên gia tinh tế, tự nhiên, không chèo kéo).
 */

export class ProactiveForesightEngine {
  /**
   * Evaluates and produces strategic anticipatory insights for a consultation
   * @param {Object} params 
   * @returns {Object|null}
   */
  static generateForesightInsight(params = {}) {
    const {
      message = '',
      recommendedProduct = null,
      activeProduct = null,
      stage = ''
    } = params;

    const lower = (message || '').toLowerCase();
    const targetProd = recommendedProduct || activeProduct;

    // Do not inject foresight into pure casual chat, weather, or security blocks
    if (stage === 'CONVERSATIONAL_CHAT' || stage === 'WEATHER_FORECAST_RESOLVED' || stage.startsWith('BLOCK_') || stage.startsWith('TIER3_')) {
      return null;
    }

    const prodCategory = targetProd?.field?.toLowerCase() || '';
    const prodName = targetProd?.name?.toLowerCase() || '';

    // 1. TRƯỜNG HỢP MÁY IN & THIẾT BỊ VĂN PHÒNG
    if (prodCategory.includes('in') || prodName.includes('brother') || prodName.includes('canon') || lower.includes('máy in')) {
      return {
        trajectoryStep: 'CONSUMABLES_AND_NETWORK_SCALABILITY',
        insightTitle: 'Dự Báo Vòng Đời & Chi Phí Sử Dụng',
        foresightSnippet: `\n\n*(💡 **Góc nhìn cố vấn từ TRÍ AI**: Đối với dòng máy in này, khi đưa vào vận hành thực tế tại văn phòng, bạn nên lưu ý trang bị thêm 1 hộp mực dự phòng tiêu chuẩn và thiết lập dải địa chỉ IP tĩnh trong mạng nội bộ. Điều này sẽ giúp hệ thống in ấn hoạt động liên tục, không bị ngắt quãng khi cao điểm báo cáo cuối tháng ạ).*`
      };
    }

    // 2. TRƯỜNG HỢP MÁY ĐẾM TIỀN & THIẾT BỊ KHO QUỸ
    if (prodCategory.includes('đếm tiền') || prodName.includes('xinda') || prodName.includes('glory') || lower.includes('máy đếm tiền')) {
      return {
        trajectoryStep: 'FIRMWARE_UPDATE_AND_MAINTENANCE',
        insightTitle: 'Dự Báo Bảo Trì & Cập Nhật Mẫu Tiền Giả',
        foresightSnippet: `\n\n*(💡 **Góc nhìn cố vấn từ TRÍ AI**: Máy đếm tiền chuyên dụng hoạt động tốt nhất khi được bảo dưỡng định kỳ hệ thống mắt cảm biến hồng ngoại và cập nhật ROM bắt tiền giả mới nhất của Ngân hàng Nhà nước. Đơn vị bên em luôn có chính sách hỗ trợ kỹ thuật tận nơi và nâng cấp phần mềm định kỳ cho khách hàng nhé ạ).*`
      };
    }

    // 3. TRƯỜNG HỢP LAPTOP / MÁY TÍNH DOANH NGHIỆP
    if (prodCategory.includes('tính') || prodName.includes('thinkpad') || prodName.includes('dell') || lower.includes('laptop') || lower.includes('máy tính')) {
      return {
        trajectoryStep: 'DATA_BACKUP_AND_RAM_EXPANSION',
        insightTitle: 'Dự Báo Khả Năng Mở Rộng & An Toàn Dữ Liệu',
        foresightSnippet: `\n\n*(💡 **Góc nhìn cố vấn từ TRÍ AI**: Cấu hình này đáp ứng xuất sắc công việc trong 3–5 năm tới. Để tối ưu hóa hiệu suất làm việc lâu dài, bạn có thể cân nhắc kích hoạt giải pháp sao lưu dữ liệu đám mây tự động để đảm bảo dữ liệu quan trọng luôn an toàn tuyệt đối nhé ạ).*`
      };
    }

    // 4. TRƯỜNG HỢP BÁO GIÁ SỐ LƯỢNG LỚN / DỰ ÁN
    if (/(báo giá|bao gia|số lượng lớn|\d+\s*(?:máy|bộ)|dự án)/i.test(lower)) {
      return {
        trajectoryStep: 'PROJECT_SCHEDULE_AND_VAT_INVOICING',
        insightTitle: 'Dự Báo Tiến Độ Giao Hàng & Hóa Đơn Hợp Chuẩn',
        foresightSnippet: `\n\n*(💡 **Góc nhìn cố vấn từ TRÍ AI**: Đối với các đơn hàng trang bị theo lô hoặc dự án, bên em hỗ trợ hợp đồng nguyên tắc, xuất hóa đơn VAT điện tử hợp lệ 100% trong ngày và miễn phí vận chuyển, lắp đặt tận nơi cho đơn vị của bạn ạ).*`
      };
    }

    return null;
  }
}

export default ProactiveForesightEngine;
