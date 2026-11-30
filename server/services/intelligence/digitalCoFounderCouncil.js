/**
 * TRÍ AI V4.0 – DIGITAL CO-FOUNDER COUNCIL (HỘI ĐỒNG 5 CHUYÊN GIA SONG SONG)
 * 
 * Sáng lập & Chủ dự án: Anh Quang Nhựt Trí (1982 | Hotline: 0982441446 | quangnhuttri.com)
 * Triết lý: THINK → VERIFY → CONTROL → DECIDE → RESPOND
 * 
 * Kiến trúc 5 Chuyên gia Phản biện Chéo:
 * 1. Digital CFO: Giám đốc Tài chính (Kiểm soát dòng tiền, biên lợi nhuận, sàn chiết khấu tối đa).
 * 2. Digital CLO: Giám đốc Pháp lý (Kiểm soát rủi ro hợp đồng, cam kết bảo hành, hóa đơn VAT).
 * 3. Digital CTO: Kỹ sư trưởng Công nghệ (Đánh giá độ bền phần cứng, tính tương thích linh kiện).
 * 4. Digital CMO: Giám đốc Kinh doanh (Tâm lý đàm phán, chuyển đổi khách hàng, định vị giá trị).
 * 5. Co-Founder Chair (Bản sao Anh Trí): Điều phối phản biện, đưa ra quyết định đồng sáng lập tối ưu.
 */

export class DigitalCoFounderCouncil {
  /**
   * Triệu tập Hội đồng 5 Chuyên gia để thẩm định bài toán kinh doanh / đàm phán hợp đồng
   * @param {Object} params 
   * @returns {Object} Council Opinions & Executive Co-Founder Decree
   */
  static conveneCouncil(params = {}) {
    const {
      topic = 'Tư vấn kinh doanh & Báo giá dự án',
      message = '',
      activeProduct = null,
      customerProfile = {},
      quantity = 1,
      budget = null
    } = params;

    const lower = (message || '').toLowerCase();
    const combinedText = `${topic} ${message}`.toLowerCase();
    const prodName = activeProduct?.name || 'Thiết bị chuyên dụng';
    const unitPrice = activeProduct?.price || 10000000;
    const estTotalValue = unitPrice * quantity;

    // 1. Digital CFO Analysis (Tài chính & Biên lợi nhuận)
    const minMarginPercent = 15; // Biên lợi nhuận tối thiểu bảo vệ cho Anh Trí
    const maxSafeDiscountPercent = estTotalValue > 50000000 ? 8 : (estTotalValue > 20000000 ? 5 : 3);
    const cfoOpinion = {
      role: 'Digital CFO (Giám Đốc Tài Chính)',
      focus: 'Biên lợi nhuận ròng, dòng tiền và sàn chiết khấu an toàn',
      assessment: estTotalValue >= 30000000
        ? `Đơn hàng quy mô lớn (~${(estTotalValue / 1000000).toFixed(1)} triệu VNĐ). Cho phép áp dụng chiết khấu linh hoạt tối đa ${maxSafeDiscountPercent}% kèm điều kiện thanh toán trước tối thiểu 50% để bảo đảm an toàn dòng tiền.`
        : `Đơn hàng bán lẻ tiêu chuẩn. Tuyệt đối không giảm giá trực tiếp quá ${maxSafeDiscountPercent}% để bảo toàn biên lợi nhuận chuẩn ${minMarginPercent}% cho Anh Trí; ưu tiên tặng vật tư / phụ kiện thay vì giảm tiền mặt.`,
      maxDiscountPercent: maxSafeDiscountPercent,
      paymentTermsRecommended: estTotalValue >= 50000000 ? 'Tạm ứng 50% khi ký HĐ, 50% sau khi bàn giao nghiệm thu' : 'Thanh toán khi nhận hàng & kiểm tra (COD)'
    };

    // 2. Digital CLO Analysis (Pháp lý & Cam kết bảo hành)
    const isCompanyClient = /(ngân hàng|kho quỹ|tổ chức|đấu thầu|công ty|doanh nghiệp|hợp đồng|pháp lý|hóa đơn đỏ|vat)/i.test(combinedText) || customerProfile?.isCorporate;
    const cloOpinion = {
      role: 'Digital CLO (Giám Đốc Pháp Lý)',
      focus: 'Rủi ro hợp đồng, tính hợp lệ thuế VAT và giới hạn nghĩa vụ bảo hành',
      assessment: isCompanyClient
        ? `Khách hàng là pháp nhân doanh nghiệp. Bắt buộc soạn thảo Hợp đồng kinh tế chuẩn quy định rõ điều khoản thanh lý, điều khoản bất khả kháng và cam kết xuất hóa đơn VAT điện tử hợp pháp 100% trong 24h.`
        : `Giao dịch tiêu dùng dân sự. Áp dụng quy chuẩn theo Luật Bảo vệ quyền lợi người tiêu dùng và Phiếu bảo hành chính hãng có đóng dấu xác thực của đơn vị Anh Trí.`,
      mandatoryClauses: ['Cam kết hàng mới 100% chính hãng', 'Chính sách 1 đổi 1 trong 30 ngày nếu có lỗi kỹ thuật NSX', 'Thời hạn bảo hành theo tem niêm phong']
    };

    // 3. Digital CTO Analysis (Kỹ thuật phần cứng & Tương thích)
    const ctoOpinion = {
      role: 'Digital CTO (Kỹ Sư Trưởng Công Nghệ)',
      focus: 'Độ bền thiết bị, chu kỳ bảo dưỡng và tính tương thích vật tư',
      assessment: `Thiết bị ${prodName} đạt chuẩn vận hành công nghiệp. Cần khuyến nghị khách hàng sử dụng vật tư chính hãng (mực in, bánh cao su, linh kiện bảo an) để kéo dài tuổi thọ bo mạch MCU và hạn chế tối đa tỷ lệ kẹt cơ học.`,
      recommendedMaintenanceCycle: 'Bảo dưỡng định kỳ 6 tháng/lần đối với cường độ sử dụng văn phòng cao'
    };

    // 4. Digital CMO Analysis (Tâm lý đàm phán & Chuyển đổi khách hàng)
    const cmoOpinion = {
      role: 'Digital CMO (Giám Đốc Kinh Doanh & Tiếp Thị)',
      focus: 'Đọc vị tâm lý khách hàng, định vị giá trị cao cấp và chiến thuật chốt deal',
      assessment: lower.includes('đắt') || lower.includes('giá cao')
        ? `Khách hàng đang dùng chiến thuật so sánh giá để ép giảm. Khuyến nghị dùng đòn bẩy "Tổng Chi Phí Vòng Đời TCO" và "Bảo hiểm rủi ro" (cam kết hỗ trợ kỹ thuật 24/7) để chuyển hướng khách từ nỗi sợ mất tiền sang mong muốn sự an tâm.`
        : `Khách hàng đang có tín hiệu quan tâm cao. Khuyến nghị đưa ra ngay 2 gói cấu hình (Tiêu chuẩn vs Cao cấp) để kích hoạt hiệu ứng mỏ neo và dẫn dắt khách hàng ra quyết định nhanh chóng.`,
      conversionTactic: 'Neo giá trị hậu mãi độc quyền & Cam kết đồng hành trực tiếp từ nhà sáng lập Anh Quang Nhựt Trí'
    };

    // 5. Co-Founder Chair Decree (Nghị quyết Đồng Sáng Lập của Anh Trí)
    const consensusDecree = {
      role: 'Co-Founder Executive Chair (Bản Sao Số Của Anh Trí)',
      verdict: `Hội đồng nhất trí thông qua phương án tư vấn: Giữ vững vị thế thương hiệu cao cấp của TRÍ AI, xuất hóa đơn chứng từ minh bạch, cho phép mức chiết khấu linh hoạt ${cfoOpinion.maxDiscountPercent}% nếu khách lấy trọn gói, đồng thời tặng kèm dịch vụ bảo trì kỹ thuật miễn phí để tạo sự gắn kết lâu dài.`,
      negotiationBounds: {
        maxDiscount: cfoOpinion.maxDiscountPercent,
        paymentTerms: cfoOpinion.paymentTermsRecommended,
        deliveryCommitment: 'Giao hàng và lắp đặt hướng dẫn tận nơi trong 24h làm việc'
      },
      auditStamp: {
        councilId: `council_${Date.now()}`,
        status: 'CONSENSUS_REACHED',
        signOff: 'TRÍ AI Digital Co-Founder Council V4.0'
      }
    };

    return {
      success: true,
      timestamp: new Date().toISOString(),
      topic,
      councilMembers: [cfoOpinion, cloOpinion, ctoOpinion, cmoOpinion],
      consensusDecree
    };
  }
}

export default DigitalCoFounderCouncil;
