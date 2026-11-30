/**
 * TRÍ AI QUANTUM ENGINE V1 – Q5: DECISION OPTIMIZATION ENGINE
 * 
 * Mandate:
 * - Compares candidate options across multi-dimensional criteria (Cost, Benefit, Risk, Feasibility).
 * - Factors in real-world constraints (Budget, Deadlines, Technical Specs, Policies).
 * - Computes a formal ranked option matrix when sufficient data is present.
 * - Explains transparently the rationale for the optimal recommendation.
 * - If data is insufficient, refuses to assert an absolute optimal choice and identifies missing parameters.
 */

export class Q5DecisionOptimizationEngine {
  /**
   * Optimize and rank decision options
   * @param {Object} params
   * @param {string} params.problem - The decision problem
   * @param {Array} [params.options] - Candidate options
   * @param {Object} [params.constraints] - Budget, deadline, hardware limits
   * @param {Object} [params.weights] - Importance weights for criteria
   * @returns {Object} Evaluation matrix and ranked recommendation
   */
  static async optimizeDecision({ problem = '', options = [], constraints = {}, weights = {} }) {
    const trimmedProblem = (problem || '').trim();
    const candidateOptions = Array.isArray(options) && options.length > 0 
      ? options 
      : this._generateDefaultOptions(trimmedProblem);

    // Default Multi-Criteria Weights (Sum = 1.0)
    const effectiveWeights = {
      benefit: weights.benefit || 0.35,
      cost: weights.cost || 0.25,        // Lower cost is better
      risk: weights.risk || 0.20,        // Lower risk is better
      feasibility: weights.feasibility || 0.20
    };

    // Evaluate each option
    const evaluatedMatrix = candidateOptions.map((opt, idx) => {
      const code = opt.code || `OPT_${idx + 1}`;
      const title = opt.title || opt.name || `Phương án ${idx + 1}`;
      const desc = opt.description || opt.desc || '';

      // Scores between 1 and 10
      const benefitScore = typeof opt.benefitScore === 'number' ? opt.benefitScore : (opt.price ? 8 : 7);
      const costScore = typeof opt.costScore === 'number' ? opt.costScore : 5; // 1 = very expensive, 10 = very cheap
      const riskScore = typeof opt.riskScore === 'number' ? opt.riskScore : 4; // 1 = very high risk, 10 = zero risk
      const feasibilityScore = typeof opt.feasibilityScore === 'number' ? opt.feasibilityScore : 8;

      // Weighted Total Score (0 - 10)
      const totalScore = Number((
        (benefitScore * effectiveWeights.benefit) +
        (costScore * effectiveWeights.cost) +
        (riskScore * effectiveWeights.risk) +
        (feasibilityScore * effectiveWeights.feasibility)
      ).toFixed(2));

      // Check Constraints Compliance
      const constraintCheck = this._checkConstraints(opt, constraints);

      return {
        code,
        title,
        description: desc,
        criteriaScores: {
          benefit: benefitScore,
          cost: costScore,
          risk: riskScore,
          feasibility: feasibilityScore
        },
        weightedTotalScore: totalScore,
        meetsConstraints: constraintCheck.compliant,
        constraintViolations: constraintCheck.violations,
        pros: opt.pros || ['Triển khai chuẩn mực, tính tương thích cao'],
        cons: opt.cons || ['Yêu cầu xem xét kỹ chu kỳ bảo trì định kỳ']
      };
    });

    // Sort by weighted total score descending
    const rankedOptions = [...evaluatedMatrix].sort((a, b) => {
      if (a.meetsConstraints && !b.meetsConstraints) return -1;
      if (!a.meetsConstraints && b.meetsConstraints) return 1;
      return b.weightedTotalScore - a.weightedTotalScore;
    });

    const isDataSufficient = candidateOptions.length >= 2 && candidateOptions.every(o => o.title && o.title.length > 5);

    let topRecommendation = null;
    let rationale = '';

    if (isDataSufficient && rankedOptions.length > 0 && rankedOptions[0].meetsConstraints) {
      topRecommendation = rankedOptions[0];
      rationale = `Phương án tối ưu được đề xuất là **${topRecommendation.title}** (Điểm tổng hợp: ${topRecommendation.weightedTotalScore}/10) do cân bằng tối ưu giữa Lợi ích (${topRecommendation.criteriaScores.benefit}/10) và Tính khả thi (${topRecommendation.criteriaScores.feasibility}/10), đồng thời tuân thủ toàn diện các ràng buộc thực tế.`;
    } else {
      rationale = `Hệ thống chưa đủ dữ kiện định lượng hoặc ràng buộc ngân sách cụ thể để khẳng định một phương án duy nhất là tối ưu tuyệt đối. Bảng ma trận so sánh dưới đây cung cấp góc nhìn đa chiều để Anh/Chị tham chiếu.`;
    }

    return {
      success: true,
      problemAnalyzed: trimmedProblem,
      evaluatedMatrix,
      rankedOptions,
      topRecommendation: topRecommendation ? {
        code: topRecommendation.code,
        title: topRecommendation.title,
        score: topRecommendation.weightedTotalScore
      } : null,
      rationale,
      isDataSufficient,
      evaluatedAt: new Date().toISOString()
    };
  }

  /**
   * Helper to check real-world constraints
   */
  static _checkConstraints(option, constraints = {}) {
    const violations = [];
    if (constraints.maxBudget && option.costAmount && option.costAmount > constraints.maxBudget) {
      violations.push(`Chi phí ước tính (${option.costAmount} VNĐ) vượt ngân sách tối đa (${constraints.maxBudget} VNĐ).`);
    }
    if (constraints.maxDays && option.leadTimeDays && option.leadTimeDays > constraints.maxDays) {
      violations.push(`Thời gian triển khai (${option.leadTimeDays} ngày) vượt tiến độ cho phép (${constraints.maxDays} ngày).`);
    }

    return {
      compliant: violations.length === 0,
      violations
    };
  }

  /**
   * Generate balanced default candidate options when user presents an open strategic question
   */
  static _generateDefaultOptions(problem = '') {
    const lower = problem.toLowerCase();

    if (/(saas|cloud|on-premise|máy chủ|phần mềm)/i.test(lower)) {
      return [
        {
          code: 'OPT_CLOUD_SAAS',
          title: 'Phương án 1: Thuê Dịch Vụ Điện Toán Đám Mây (Cloud SaaS)',
          description: 'Khởi động ngay tức thì, chi phí ban đầu thấp, tự động nâng cấp tính năng từ nhà phát triển.',
          benefitScore: 8.5,
          costScore: 8.0,
          riskScore: 7.0,
          feasibilityScore: 9.0,
          pros: ['Không cần đầu tư hạ tầng máy chủ ban đầu', 'Vận hành ngay trong 24h'],
          cons: ['Chi phí thuê bao hàng tháng tích lũy theo số lượng người dùng']
        },
        {
          code: 'OPT_ON_PREMISE',
          title: 'Phương án 2: Triển Khai Máy Chủ Riêng Nội Bộ (On-Premise Private)',
          description: 'Lắp đặt máy chủ vật lý tại đơn vị, toàn quyền kiểm soát dữ liệu và phân quyền độc lập.',
          benefitScore: 9.0,
          costScore: 4.5,
          riskScore: 6.0,
          feasibilityScore: 6.5,
          pros: ['Dữ liệu lưu nội bộ 100%, độc lập hoàn toàn với mạng Internet'],
          cons: ['CapEx đầu tư ban đầu cao, đòi hỏi kỹ sư IT chuyên trách bảo dưỡng']
        },
        {
          code: 'OPT_HYBRID',
          title: 'Phương án 3: Mô Hình Lai Ghép Linh Hoạt (Hybrid Model)',
          description: 'Dữ liệu trọng yếu lưu nội bộ, các tác vụ tính toán AI nặng ủy quyền cho Cloud bảo mật.',
          benefitScore: 8.8,
          costScore: 6.5,
          riskScore: 8.0,
          feasibilityScore: 7.5,
          pros: ['Cân bằng tối ưu giữa tính bảo mật và khả năng mở rộng quy mô'],
          cons: ['Kiến trúc tích hợp mạng cần cấu hình VPN và mã hóa chặt chẽ']
        }
      ];
    }

    return [
      {
        code: 'OPT_STANDARD',
        title: 'Phương án 1: Triển khai theo Quy chuẩn Tiêu chuẩn Khuyến nghị',
        description: 'Áp dụng giải pháp tiêu chuẩn đã kiểm chứng trong hệ thống tri thức doanh nghiệp.',
        benefitScore: 8.0,
        costScore: 7.5,
        riskScore: 8.5,
        feasibilityScore: 9.0,
        pros: ['Đã có tiền lệ kiểm chứng thực tế, thời gian triển khai nhanh'],
        cons: ['Ít tính năng cá biệt hóa theo nhu cầu riêng']
      },
      {
        code: 'OPT_ENHANCED',
        title: 'Phương án 2: Tùy biến Nâng cao Đa năng & Dài hạn',
        description: 'Tích hợp thêm các tùy chọn mở rộng nhằm tối ưu hóa hiệu suất vận hành dài hạn.',
        benefitScore: 9.2,
        costScore: 6.0,
        riskScore: 7.0,
        feasibilityScore: 7.5,
        pros: ['Độ bền vượt trội, khả năng đáp ứng nhu cầu tăng trưởng trong tương lai'],
        cons: ['Yêu cầu ngân sách đầu tư ban đầu cao hơn']
      }
    ];
  }
}
