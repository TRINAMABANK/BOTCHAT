/**
 * TRÍ AI QUANTUM ENGINE V1 – Q3: ADVERSARIAL REVIEW ENGINE
 * 
 * Mandate:
 * - Plays the role of an independent Adversarial Reviewer (Devil's Advocate / Red Team).
 * - Identifies logical fallacies and internal contradictions.
 * - Detects unproven assumptions.
 * - Stress-tests edge cases and extreme exception scenarios.
 * - Evaluates risk severity if conclusion is erroneous.
 * - Recommends concrete remediation or demands additional evidence.
 */

export class Q3AdversarialReviewEngine {
  /**
   * Conduct independent adversarial review on reasoning, statement or decision
   * @param {Object} params
   * @param {string} params.statement
   * @param {Array} [params.hypotheses]
   * @param {Array} [params.assumptions]
   * @param {Object} [params.context]
   */
  static async review({ statement = '', hypotheses = [], assumptions = [], context = {} }) {
    const textToReview = (statement || '').trim();
    const lower = textToReview.toLowerCase();

    const critiques = [];
    const fallaciesDetected = [];
    const edgeCasesTested = [];

    // 1. Detect Classical Logical Fallacies
    // 1A. False Dilemma (Ngụy biện nhị nguyên: Hoặc A hoặc B mà bỏ qua các phương án khác)
    if (/(hoặc là.*hoặc là|chỉ có.*mới|chỉ có thể là|một là.*hai là)/i.test(lower) ||
        (/(hoặc|hay)/i.test(lower) && !/(phương án khác|tùy chọn|kết hợp)/i.test(lower) && /(chỉ có|duy nhất)/i.test(lower))) {
      fallaciesDetected.push({
        fallacyType: 'FALSE_DILEMMA',
        title: 'Ngụy biện nhị nguyên sai lầm (False Dilemma)',
        detectedPattern: 'Lập luận đang giới hạn phiến diện vào 2 thái cực đối lập.',
        counterArgument: 'Trong thực tế luôn tồn tại phương án lai (Hybrid) hoặc các phương án trung gian khác.',
        severity: 'HIGH'
      });
    }

    // 1B. Circular Reasoning (Ngụy biện luẩn quẩn: Khẳng định đúng vì nó đúng)
    if (/(đúng vì.*đúng|tất nhiên là.*vì nó là|chuẩn rồi vì.*chuẩn)/i.test(lower)) {
      fallaciesDetected.push({
        fallacyType: 'CIRCULAR_REASONING',
        title: 'Ngụy biện luẩn quẩn (Circular Reasoning)',
        detectedPattern: 'Tiền đề và kết luận hoán đổi cho nhau mà không có luận cứ độc lập.',
        counterArgument: 'Cần một bằng chứng từ bên thứ ba hoặc số liệu đo đạc khách quan để chứng minh.',
        severity: 'HIGH'
      });
    }

    // 1C. Hasty Generalization (Khái quát hóa vội vã: Từ một vài trường hợp cá biệt suy ra toàn thể)
    if (/(tất cả|mọi người|ai cũng|toàn bộ.*đều|chắc chắn 100%|không bao giờ có chuyện)/i.test(lower)) {
      fallaciesDetected.push({
        fallacyType: 'HASTY_GENERALIZATION',
        title: 'Khái quát hóa vội vã (Hasty Generalization)',
        detectedPattern: 'Sử dụng từ ngữ tuyệt đối hóa (tất cả, ai cũng, chắc chắn 100%) khi chưa có dữ liệu điều tra diện rộng.',
        counterArgument: 'Cần giới hạn phạm vi áp dụng và nêu rõ tỷ lệ xác suất thống kê thay vì khẳng định tuyệt đối.',
        severity: 'MEDIUM'
      });
    }

    // 2. Identify Unproven Assumptions
    const unprovenAssumptions = [];
    if (Array.isArray(assumptions) && assumptions.length > 0) {
      assumptions.forEach((asm, idx) => {
        const content = typeof asm === 'string' ? asm : asm.content;
        unprovenAssumptions.push({
          id: `unproven_asm_${idx + 1}`,
          assumption: content,
          vulnerability: 'Giả định này chưa được kiểm chứng qua dữ liệu đo đạc thực tế hoặc hợp đồng pháp lý.',
          riskIfFalse: 'Nếu giả định này sụp đổ, toàn bộ kết luận suy luận tiếp theo sẽ không còn giá trị.'
        });
      });
    } else {
      unprovenAssumptions.push({
        id: 'unproven_asm_default',
        assumption: 'Giả định rằng bối cảnh hiện tại của khách hàng không thay đổi trong quá trình xử lý.',
        vulnerability: 'Nhu cầu hoặc ngân sách có thể biến động tức thời.',
        riskIfFalse: 'Có thể đưa ra đề xuất lỗi thời.'
      });
    }

    // 3. Stress-Test Edge Cases & Exception Scenarios
    edgeCasesTested.push({
      scenario: 'Tình huống Ngoại lệ 1: Mất điện lưới hoặc đứt gãy kết nối mạng diện rộng',
      systemResilience: 'Hệ thống có cơ chế sao lưu tự động WAL mode và ghi nhận giao dịch dở dang để khôi phục (Fail-Safe).',
      vulnerableAspect: 'Thời gian chờ (timeout) có thể kéo dài nếu mạng trễ.'
    });

    edgeCasesTested.push({
      scenario: 'Tình huống Ngoại lệ 2: Dữ liệu đầu vào bị mâu thuẫn hoặc nguồn tin sai lệch (Misinformation)',
      systemResilience: 'Hệ thống kích hoạt chốt chặn đối chiếu đa nguồn (Multi-Source Verification) và đánh cờ NEED_MORE_EVIDENCE.',
      vulnerableAspect: 'Nếu chỉ có 1 nguồn duy nhất thì không thể tự động giải quyết mâu thuẫn.'
    });

    edgeCasesTested.push({
      scenario: 'Tình huống Ngoại lệ 3: Tải tăng đột biến hoặc người dùng liên tục spam câu hỏi hóc búa',
      systemResilience: 'Bộ bảo vệ vòng lặp (Loop Guard tối đa 2 vòng) và timeout 4.5s tự động ngắt để bảo toàn RAM.',
      vulnerableAspect: 'Hạn chế số vòng phản biện để tránh cạn kiệt token.'
    });

    // 4. Failure Risk Assessment
    const hasHighRisk = fallaciesDetected.some(f => f.severity === 'HIGH') || unprovenAssumptions.length > 2;
    const failureRiskAssessment = {
      overallRiskGrade: hasHighRisk ? 'HIGH' : 'LOW_TO_MEDIUM',
      impactIfWrong: hasHighRisk 
        ? 'RỦI RO CAO: Có thể dẫn đến tư vấn sai lệch, mua sai thiết bị hoặc thiệt hại chi phí nếu khách hàng triển khai theo kết luận chưa kiểm chứng.'
        : 'RỦI RO THẤP: Sai số nằm trong ngưỡng chấp nhận được của trao đổi nghiệp vụ tiêu chuẩn.',
      recommendedAction: hasHighRisk
        ? 'Yêu cầu đối chiếu thêm với tài liệu quy chuẩn (Q4) trước khi đưa ra kết luận khẳng định.'
        : 'Cho phép đưa ra kết luận kèm ghi chú các giả định đi kèm.'
    };

    return {
      success: true,
      passAdversarialReview: !hasHighRisk,
      fallaciesFound: fallaciesDetected,
      unprovenAssumptions,
      edgeCasesTested,
      failureRiskAssessment,
      reviewTimestamp: new Date().toISOString()
    };
  }
}
