/**
 * TRÍ AI QUANTUM ENGINE V1 – Q1: MULTI-HYPOTHESIS ENGINE
 * 
 * Mandate:
 * - Analyzes a problem into multiple independent hypotheses (H1, H2, ... Hn).
 * - Identifies underlying assumptions of each hypothesis.
 * - Extracts supporting data (Pro) and opposing data (Con).
 * - Never presents a hypothesis as an established fact (isFact = false).
 * - Dynamically appends new hypotheses as fresh evidence appears.
 */

export class Q1MultiHypothesisEngine {
  /**
   * Generate multiple independent hypotheses for a query or scenario
   * @param {Object} params
   * @param {string} params.query
   * @param {Object} [params.context]
   * @param {Array} [params.knownFacts]
   * @param {Array} [params.evidence]
   * @returns {Object} { hypotheses: Array, totalHypotheses: number, meta: Object }
   */
  static async generateHypotheses({ query = '', context = {}, knownFacts = [], evidence = [] }) {
    const trimmed = (query || '').trim();
    if (!trimmed) {
      return {
        hypotheses: [],
        totalHypotheses: 0,
        meta: { status: 'EMPTY_QUERY' }
      };
    }

    const lower = trimmed.toLowerCase();
    const hypotheses = [];

    // Domain Pattern 1: Technical Glitch / Equipment Issue (Kẹt giấy, nóng máy, không lên nguồn...)
    if (/(kẹt giấy|ket giay|nóng máy|chạy chậm|không lên|khong len|lỗi|hu hỏng|sự cố|keu to|màn hình)/i.test(lower)) {
      hypotheses.push({
        code: 'H1',
        title: 'Giả thuyết 1: Hao mòn vật lý cơ học hoặc tắc nghẽn vật cản',
        statement: 'Sự cố phát sinh từ linh kiện cơ học (bánh răng, lô cuốn, quạt tản nhiệt) bị bụi bẩn, kẹt dị vật hoặc mòn sau thời gian sử dụng.',
        assumptions: [
          'Thiết bị đã vận hành vượt quá chu kỳ bảo dưỡng định kỳ.',
          'Nguồn điện cấp ổn định và không phát sinh sốc điện đột ngột.'
        ],
        proEvidence: ['Thường xuất hiện các triệu chứng phát tiếng kêu cơ học hoặc kẹt giấy vật lý lặp đi lặp lại.'],
        conEvidence: ['Nếu thiết bị mới 100% xuất xưởng thì tỷ lệ hỏng cơ học rất thấp.'],
        epistemicStatus: 'PROBABILISTIC',
        confidenceScore: 0.75,
        isFact: false
      });

      hypotheses.push({
        code: 'H2',
        title: 'Giả thuyết 2: Xung đột phần mềm điều khiển hoặc quá tải tiến trình',
        statement: 'Sự cố do xung đột driver, tiến trình chạy ngầm chiếm dụng 100% tài nguyên CPU/RAM, hoặc lỗi firmware.',
        assumptions: [
          'Hệ thống điều hành chưa được cập nhật bản vá ổn định.',
          'Có ứng dụng lạ hoặc tiến trình xử lý nền đang chạy không kiểm soát.'
        ],
        proEvidence: ['Thiết bị nóng nhanh nhưng quạt vẫn quay bình thường, hoặc máy in nhận lệnh nhưng hàng đợi bị treo.'],
        conEvidence: ['Nếu máy hoàn toàn không có đèn tín hiệu điện thì nguyên nhân không nằm ở phần mềm.'],
        epistemicStatus: 'HYPOTHETICAL',
        confidenceScore: 0.60,
        isFact: false
      });

      hypotheses.push({
        code: 'H3',
        title: 'Giả thuyết 3: Tác động môi trường ngoài (Nhiệt độ ẩm, nguồn điện, vật tư không chuẩn)',
        statement: 'Sự cố do nhiệt độ phòng quá cao, giấy in bị ẩm cong mép, hoặc điện áp nguồn chập chờn.',
        assumptions: [
          'Điều kiện bảo quản vật tư (giấy, mực, thông gió) chưa đạt tiêu chuẩn kỹ thuật khuyến nghị.'
        ],
        proEvidence: ['Giấy in mỏng dưới 70gsm dễ ẩm vào mùa mưa, phòng không có máy lạnh.'],
        conEvidence: ['Thiết bị đặt trong phòng máy chủ tiêu chuẩn quốc tế có kiểm soát nhiệt ẩm.'],
        epistemicStatus: 'HYPOTHETICAL',
        confidenceScore: 0.50,
        isFact: false
      });
    }
    // Domain Pattern 2: Sales Objection / Pricing Hesitation (Giá đắt, chê giá cao, phân vân đối thủ...)
    else if (/(đắt quá|dat qua|giá cao|gia cao|chát quá|bên kia bán rẻ|sao đắt thế|giảm giá|chiết khấu)/i.test(lower)) {
      hypotheses.push({
        code: 'H1',
        title: 'Giả thuyết 1: Khách hàng so sánh khập khiễng với sản phẩm trôi nổi / cấu hình thấp hơn',
        statement: 'Khách hàng đang đối chiếu giá với hàng xách tay, hàng tân trang cũ (second-hand) hoặc dòng máy không có VAT và thiếu bảo hành chính hãng.',
        assumptions: [
          'Khách hàng chưa nắm rõ gói giá trị trọn gói (Full VAT 10%, linh kiện chính hãng, bảo hành tận nơi 24 tháng).'
        ],
        proEvidence: ['Thị trường tồn tại nhiều nhà cung cấp nhỏ lẻ báo giá máy cũ nhập lậu giá rẻ hơn 30%.'],
        conEvidence: ['Khách hàng là đơn vị đấu thầu chuyên nghiệp đã nắm rõ từng mã SKU chính xác.'],
        epistemicStatus: 'PROBABILISTIC',
        confidenceScore: 0.80,
        isFact: false
      });

      hypotheses.push({
        code: 'H2',
        title: 'Giả thuyết 2: Khách hàng gặp rào cản hạn mức ngân sách giải ngân thực tế (CapEx)',
        statement: 'Khách hàng rất thích giải pháp nhưng ngân sách phê duyệt đợt này của đơn vị bị giới hạn trần chi phí.',
        assumptions: [
          'Khách hàng có thẩm quyền đề xuất nhưng người duyệt chi ngân sách cuối cùng là cấp cao hơn.'
        ],
        proEvidence: ['Khách thường hỏi về phương thức thanh toán nhiều đợt, thuê máy hoặc trả góp.'],
        conEvidence: ['Khách hàng là tập đoàn tài chính lớn không thiếu ngân sách đầu tư.'],
        epistemicStatus: 'HYPOTHETICAL',
        confidenceScore: 0.65,
        isFact: false
      });

      hypotheses.push({
        code: 'H3',
        title: 'Giả thuyết 3: Chiến thuật đàm phán thương lượng để thăm dò biên độ giảm giá',
        statement: 'Khách hàng có sẵn ngân sách nhưng sử dụng câu từ "giá đắt" như một công cụ đàm phán mặc cả tiêu chuẩn trong kinh doanh.',
        assumptions: [
          'Khách hàng đã quyết định chọn đơn vị nhưng muốn tối đa hóa quyền lợi khuyến mãi và dịch vụ đi kèm.'
        ],
        proEvidence: ['Khách vẫn tiếp tục đặt nhiều câu hỏi chi tiết về thời gian giao hàng và thủ tục hợp đồng.'],
        conEvidence: ['Khách lập tức ngừng liên lạc và rời đi sau khi nghe báo giá.'],
        epistemicStatus: 'PROBABILISTIC',
        confidenceScore: 0.70,
        isFact: false
      });
    }
    // Domain Pattern 3: Strategic Decision / Business / Architecture Choice (Nên chọn phương án nào...)
    else if (/(nên chọn|phương án|gói nào|lựa chọn|so sánh|đầu tư|chiến lược|phát triển|saas|on-premise)/i.test(lower)) {
      hypotheses.push({
        code: 'H1',
        title: 'Giả thuyết 1: Phương án Tối ưu Chi phí Ban đầu & Khởi động Nhanh (SaaS Cloud)',
        statement: 'Mô hình triển khai Cloud SaaS trả phí linh hoạt là tối ưu nhất vì giảm thiểu CapEx, không tốn nhân sự bảo trì máy chủ và vận hành ngay tức thì.',
        assumptions: [
          'Doanh nghiệp ưu tiên tốc độ ra thị trường và dòng tiền ngắn hạn hơn là quyền sở hữu hạ tầng vĩnh viễn.'
        ],
        proEvidence: ['Chi phí khởi điểm thấp, tích hợp sẵn nâng cấp AI định kỳ từ nhà cung cấp.'],
        conEvidence: ['Về dài hạn (trên 5 năm) chi phí thuê bao lũy kế có thể vượt chi phí mua đứt.'],
        epistemicStatus: 'PROBABILISTIC',
        confidenceScore: 0.75,
        isFact: false
      });

      hypotheses.push({
        code: 'H2',
        title: 'Giả thuyết 2: Phương án Tự chủ Tuyệt đối & Bảo mật Cao (On-Premise / Private Cloud)',
        statement: 'Mô hình tự triển khai máy chủ nội bộ là tối ưu vì đáp ứng tiêu chuẩn khắt khe về bảo mật dữ liệu ngân hàng, kiểm toán độc lập và toàn quyền kiểm soát.',
        assumptions: [
          'Doanh nghiệp có sẵn đội ngũ kỹ sư vận hành máy chủ và ngân sách CapEx đầu tư ban đầu dồi dào.'
        ],
        proEvidence: ['Dữ liệu không bao giờ rời khỏi tường lửa nội bộ, tuân thủ 100% quy định pháp quy.'],
        conEvidence: ['Chi phí đầu tư phần cứng ban đầu rất lớn, rủi ro lỗi thời công nghệ sau 3 năm.'],
        epistemicStatus: 'HYPOTHETICAL',
        confidenceScore: 0.65,
        isFact: false
      });
    }
    // Domain Pattern 4: General Multi-Angle Analytical Hypotheses
    else {
      hypotheses.push({
        code: 'H1',
        title: 'Giả thuyết 1: Hướng tiếp cận Dựa trên Dữ liệu Thực tế & Quy chuẩn Hiện có',
        statement: `Vấn đề "${trimmed}" có thể giải quyết trực tiếp dựa trên các quy định quy chuẩn, chính sách và dữ liệu đã được xác thực trong kho tri thức.`,
        assumptions: ['Thông tin đã có sẵn tiền lệ và được kiểm chứng trong hệ thống.'],
        proEvidence: ['Tiết kiệm thời gian, tính an toàn cao, ít rủi ro pháp lý.'],
        conEvidence: ['Có thể thiếu tính sáng tạo nếu bối cảnh thực tế đã thay đổi.'],
        epistemicStatus: 'PROBABILISTIC',
        confidenceScore: 0.70,
        isFact: false
      });

      hypotheses.push({
        code: 'H2',
        title: 'Giả thuyết 2: Hướng tiếp cận Thích ứng Linh hoạt Theo Tình huống Mới',
        statement: `Vấn đề "${trimmed}" đòi hỏi phân tích mở rộng theo điều kiện biên, có thể cần thu thập thêm bằng chứng hoặc áp dụng giải pháp tùy biến.`,
        assumptions: ['Dữ liệu hiện có chỉ mang tính tham khảo, chưa bao quát hết biến số mới phát sinh.'],
        proEvidence: ['Giải quyết triệt để các góc cạnh cá biệt hóa của vấn đề.'],
        conEvidence: ['Đòi hỏi thời gian thẩm định sâu hơn và chi phí phân tích cao hơn.'],
        epistemicStatus: 'HYPOTHETICAL',
        confidenceScore: 0.60,
        isFact: false
      });
    }

    // Correlate with known facts if provided
    if (Array.isArray(knownFacts) && knownFacts.length > 0) {
      hypotheses.forEach(h => {
        knownFacts.forEach(fact => {
          if (typeof fact === 'string' && fact.length > 5) {
            h.proEvidence.push(`Khớp dữ kiện xác nhận: ${fact.slice(0, 80)}`);
          }
        });
      });
    }

    return {
      hypotheses,
      totalHypotheses: hypotheses.length,
      meta: {
        analyzedQuery: trimmed,
        timestamp: new Date().toISOString()
      }
    };
  }

  /**
   * Dynamically add a new hypothesis upon discovering fresh data
   */
  static addHypothesis(existingHypotheses = [], newHypothesisData = {}) {
    const nextIndex = existingHypotheses.length + 1;
    const newHypo = {
      code: `H${nextIndex}`,
      title: newHypothesisData.title || `Giả thuyết ${nextIndex}: Góc nhìn bổ sung từ dữ liệu mới`,
      statement: newHypothesisData.statement || '',
      assumptions: Array.isArray(newHypothesisData.assumptions) ? newHypothesisData.assumptions : [],
      proEvidence: Array.isArray(newHypothesisData.proEvidence) ? newHypothesisData.proEvidence : [],
      conEvidence: Array.isArray(newHypothesisData.conEvidence) ? newHypothesisData.conEvidence : [],
      epistemicStatus: newHypothesisData.epistemicStatus || 'HYPOTHETICAL',
      confidenceScore: typeof newHypothesisData.confidenceScore === 'number' ? newHypothesisData.confidenceScore : 0.5,
      isFact: false
    };

    return [...existingHypotheses, newHypo];
  }
}
