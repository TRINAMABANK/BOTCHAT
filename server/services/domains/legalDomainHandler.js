/**
 * TRÍ AI ULTIMATE ROBOT – LEGAL & COMPLIANCE DOMAIN HANDLER
 * DOCTOR-LEVEL ALL-DOMAIN CAPABILITY – STAGE 5
 * 
 * Specializations:
 * 1. Enterprise Procurement Contracts & Warranty SLAs.
 * 2. Cybersecurity & Personal Data Protection (Nghị định 13/2023/NĐ-CP & Luật An ninh mạng).
 * 3. Trade Secrets & Intellectual Property Protection.
 * 4. Regulatory Compliance & IT Governance (ISO 27001, COBIT).
 */

export class LegalDomainHandler {
  static getDomainInfo() {
    return {
      code: 'LEGAL_COMPLIANCE',
      name: 'Pháp lý, Luật Doanh nghiệp & Quản trị Rủi ro Tuân thủ',
      doctorPersona: 'Chuyên gia Pháp lý Doanh nghiệp & Thẩm định Hợp đồng Công nghệ',
      epistemicAuthority: 'Luật Doanh nghiệp 2020 / Luật Sở hữu Trí tuệ / Nghị định 13/2023/NĐ-CP'
    };
  }

  static analyze(query = '', context = {}) {
    const q = query.toLowerCase();

    // 0. Penal Law & Criminal Offenses (Hình sự, đánh nhau, trộm cắp, tù tội)
    if (/(?:đánh nhau|danh nhau|đi tù|di tu|ở tù|o tu|trộm cắp|trom cap|tội phạm|toi pham|hình sự|hinh su|thương tích)/i.test(q)) {
      const isFighting = /(?:đánh nhau|thương tích)/i.test(q);
      const isTheft = /(?:trộm cắp|trom cap|trộm)/i.test(q);
      let title = 'Tư Vấn Pháp Luật Hình Sự & Xử Lý Vi Phạm Pháp Luật Việt Nam';
      let standards = [
        'Bộ luật Hình sự 2015 (sửa đổi, bổ sung 2017).',
        'Nghị định 144/2021/NĐ-CP quy định xử phạt vi phạm hành chính trong lĩnh vực an ninh trật tự, an toàn xã hội.'
      ];
      let actions = [];
      if (isFighting) {
        title = 'Tư Vấn Pháp Lý Về Hành Vi Đánh Nhau Và Trách Nhiệm Hình Sự (Tội Cố Ý Gây Thương Tích)';
        actions = [
          '**Xử phạt hành chính:** Nếu hành vi đánh nhau chưa đến mức truy cứu trách nhiệm hình sự (tỷ lệ thương tật dưới 11% và không thuộc các trường hợp định khung tăng nặng), người vi phạm sẽ bị xử phạt hành chính từ 5.000.000đ đến 8.000.000đ (theo Điều 7 Nghị định 144/2021/NĐ-CP).',
          '**Truy cứu trách nhiệm hình sự (Đi tù):** Theo Điều 134 Bộ luật Hình sự 2015, người nào cố ý gây thương tích cho người khác với tỷ lệ tổn thương cơ thể từ 11% đến 30%, hoặc dưới 11% nhưng thuộc các trường hợp dùng hung khí nguy hiểm, có tính chất côn đồ... sẽ bị truy cứu trách nhiệm hình sự với khung hình phạt từ cải tạo không giam giữ đến 3 năm hoặc phạt tù từ 6 tháng đến 20 năm, hoặc tù chung thân tùy theo mức độ nghiêm trọng.'
        ];
      } else if (isTheft) {
        title = 'Tư Vấn Pháp Lý Về Tội Trộm Cắp Tài Sản Theo Bộ Luật Hình Sự';
        actions = [
          '**Xử phạt hành chính:** Nếu giá trị tài sản bị trộm cắp dưới 2.000.000 đồng (và không thuộc các trường hợp đặc biệt), người thực hiện hành vi bị phạt tiền từ 2.000.000đ đến 3.000.000đ theo Điều 15 Nghị định 144/2021/NĐ-CP.',
          '**Truy cứu trách nhiệm hình sự (Điều 173 Bộ luật Hình sự):** Người nào trộm cắp tài sản của người khác trị giá từ 2.000.000đ đến dưới 50.000.000đ, hoặc dưới 2.000.000đ nhưng đã bị xử phạt hành chính, đã bị kết án hoặc tài sản là phương tiện kiếm sống chính... thì bị phạt cải tạo không giam giữ đến 3 năm hoặc phạt tù từ 6 tháng đến 3 năm. Khung hình phạt cao nhất có thể lên đến 20 năm tù đối với tài sản từ 500 triệu đồng trở lên.'
        ];
      } else {
        actions = [
          'Xác định rõ tính chất mức độ thiệt hại, yếu tố lỗi và giá trị thiệt hại vật chất/thể chất để xác định ranh giới giữa vi phạm hành chính và tội phạm hình sự.',
          'Mọi hành vi vi phạm đều phải chịu trách nhiệm pháp lý tương ứng và nghĩa vụ bồi thường toàn bộ thiệt hại thực tế theo quy định của pháp luật.'
        ];
      }
      return {
        specialization: 'CRIMINAL_LAW_PENAL',
        title,
        legalStandards: standards,
        complianceActions: actions,
        suggestedNextStep: 'Nếu đang gặp phải sự việc cụ thể, bạn nên trình báo ngay với cơ quan Công an có thẩm quyền để được bảo vệ quyền lợi hợp pháp.'
      };
    }

    // 0B. Civil Law & Contracts (Bộ luật Dân sự, Hợp đồng dân sự, Hệ thống pháp luật VN)
    if (/(?:hợp đồng dân sự|hop dong dan su|dân sự|dan su|luật việt nam|luat viet nam|hệ thống pháp luật)/i.test(q)) {
      const isCivilContract = /(?:hợp đồng dân sự|hop dong dan su)/i.test(q);
      if (isCivilContract) {
        return {
          specialization: 'CIVIL_LAW_CONTRACT',
          title: 'Khái Niệm Và Bản Chất Của Hợp Đồng Dân Sự Theo Bộ Luật Dân Sự Việt Nam',
          legalStandards: [
            'Điều 385 Bộ luật Dân sự 2015: "Hợp đồng là sự thỏa thuận giữa các bên về việc xác lập, thay đổi hoặc chấm dứt quyền, nghĩa vụ dân sự".',
            'Nguyên tắc giao kết: Tự do, tự nguyện, bình đẳng, thiện chí, không vi phạm điều cấm của luật và không trái đạo đức xã hội.'
          ],
          complianceActions: [
            '**Hình thức hợp đồng:** Có thể bằng lời nói, bằng văn bản hoặc được xác lập bằng hành vi cụ thể (trường hợp luật quy định phải bằng văn bản có công chứng/chứng thực thì phải tuân thủ đúng hình thức).',
            '**Hiệu lực hợp đồng:** Hợp đồng được giao kết hợp pháp có hiệu lực từ thời điểm giao kết (trừ khi có thỏa thuận khác) và làm phát sinh quyền, nghĩa vụ ràng buộc các bên phải thực hiện nghiêm túc.'
          ],
          suggestedNextStep: 'Bạn có thể chuẩn bị dự thảo điều khoản hoặc nêu rõ đối tượng hợp đồng để em hỗ trợ rà soát các yếu tố pháp lý cốt lõi.'
        };
      }
      return {
        specialization: 'VIETNAMESE_LEGAL_SYSTEM',
        title: 'Hệ Thống Pháp Luật Nước Cộng Hòa Xã Hội Chủ Nghĩa Việt Nam',
        legalStandards: [
          'Hiến pháp năm 2013 – Đạo luật cơ bản, có hiệu lực pháp lý cao nhất.',
          'Các Bộ luật và Luật chuyên ngành trụ cột: Bộ luật Dân sự 2015, Bộ luật Hình sự 2015, Luật Doanh nghiệp 2020, Luật Thương mại 2005, Luật Lao động 2019.'
        ],
        complianceActions: [
          'Hệ thống văn bản quy phạm pháp luật được ban hành theo trật tự hiệu lực: Hiến pháp -> Luật/Bộ luật (Quốc hội) -> Pháp lệnh (Ủy ban Thường vụ QH) -> Nghị định (Chính phủ) -> Thông tư (Bộ trưởng).',
          'TRÍ AI được trang bị tri thức toàn diện về quy chuẩn, luật doanh nghiệp, dân sự và sở hữu trí tuệ để hỗ trợ tư vấn pháp lý tham khảo chuẩn xác.'
        ],
        suggestedNextStep: 'Bạn đang quan tâm đến lĩnh vực luật cụ thể nào (Doanh nghiệp, Hợp đồng dân sự, Lao động, Sở hữu trí tuệ hay Hình sự) để em giải đáp chi tiết ạ?'
      };
    }

    // 1. Data Protection & Cybersecurity
    if (q.includes('bảo mật') || q.includes('dữ liệu cá nhân') || q.includes('nghị định 13') || q.includes('an ninh mạng') || q.includes('lộ thông tin')) {
      return {
        specialization: 'CYBERSECURITY_DATA_COMPLIANCE',
        title: 'Tuân Thủ Pháp Luật Về An Toàn Thông Tin & Bảo Vệ Dữ Liệu Cá Nhân',
        legalStandards: [
          'Nghị định số 13/2023/NĐ-CP về Bảo vệ dữ liệu cá nhân (Bắt buộc lập Hồ sơ Đánh giá tác động xử lý dữ liệu - DPIA).',
          'Luật An ninh mạng 2018 (Yêu cầu lưu trữ dữ liệu tại Việt Nam và bảo vệ hệ thống thông tin quan trọng).',
          'Tiêu chuẩn quốc tế ISO/IEC 27001:2022 về Hệ thống quản lý an toàn thông tin (ISMS).'
        ],
        complianceActions: [
          'Tất cả thiết bị kết nối mạng (Laptop, Máy in, Server) phải được kích hoạt chế độ mã hóa lưu trữ (BitLocker/AES-256) và đổi thông tin quản trị mặc định.',
          'Đối với thiết bị in ấn, bắt buộc kích hoạt chức năng Secure Print / PIN Release để ngăn ngừa vi phạm để lộ hồ sơ khách hàng tại khay giấy.'
        ],
        suggestedNextStep: 'Rà soát quy chế bảo mật nội bộ hoặc lựa chọn thiết bị có chip bảo mật phần cứng TPM 2.0.'
      };
    }

    // 2. Procurement Contracts & Warranty SLAs
    return {
      specialization: 'COMMERCIAL_CONTRACT_SLA',
      title: 'Thẩm Định Điều Khoản Hợp Đồng Mua Sắm & Cam Kết Chất Lượng (SLA)',
      legalStandards: [
        'Luật Thương mại 2005 & Bộ luật Dân sự 2015 về trách nhiệm giao hàng đúng chất lượng, quy cách và xuất xứ (CO/CQ).',
        'Điều khoản phạt vi phạm và bồi thường thiệt hại (Giới hạn tối đa 8% giá trị phần nghĩa vụ hợp đồng bị vi phạm theo Điều 301 Luật Thương mại).'
      ],
      complianceActions: [
        'Quy định rõ thời hạn phản hồi sự cố (Response Time dưới 2 giờ) và thời gian khắc phục triệt để (Resolution Time dưới 24-48 giờ) trong phụ lục SLA.',
        'Yêu cầu cam kết cung cấp linh kiện thay thế chính hãng trong thời gian tối thiểu 3-5 năm kể từ ngày ngừng sản xuất.'
      ],
      suggestedNextStep: 'Soạn thảo điều khoản bảo hành cam kết SLA hoặc kiểm tra danh mục thiết bị đạt chứng nhận CO/CQ.'
    };
  }
}

export default LegalDomainHandler;
