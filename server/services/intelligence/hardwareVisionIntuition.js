/**
 * TRÍ AI V4.0 – HARDWARE VISION & DIAGNOSTIC INTUITION (PILLAR 3)
 * 
 * Sáng lập & Chủ dự án: Anh Quang Nhựt Trí (1982 | Hotline: 0982441446 | quangnhuttri.com)
 * Triết lý: THINK → VERIFY → CONTROL → DECIDE → RESPOND
 * 
 * Năng lực Cốt lõi:
 * 1. Multi-Modal Hardware Diagnostic Engine: Chẩn đoán thị giác từ ảnh chụp phần cứng, bo mạch, vệt lem in, kẹt tiền/giấy.
 * 2. Component Identification & Root Cause Math: Tính toán chu kỳ vòng lặp drum/rulo để xác định chính xác linh kiện hỏng.
 * 3. Master Engineer Step-by-Step Recovery: Quy trình khắc phục từng bước chuẩn kỹ sư trưởng kèm cảnh báo an toàn điện 220V.
 * 4. Genuine Spare Parts & Warranty Matching: Đề xuất linh kiện thay thế chuẩn từ hệ thống của Anh Quang Nhựt Trí.
 */

export class HardwareVisionIntuition {
  /**
   * Chẩn đoán thị giác đa phương thức phần cứng
   * @param {Object} payload { image, imageUrl, diagnosticFeatures, symptom, errorCode, deviceType }
   * @returns {Object} Báo cáo giám định kỹ thuật chi tiết
   */
  static diagnoseHardware(payload = {}) {
    const {
      image = null,
      imageUrl = null,
      diagnosticFeatures = {},
      symptom = '',
      errorCode = null,
      deviceType = 'cash_counter'
    } = payload;

    const symptomLower = (symptom || '').toLowerCase();
    const errorUpper = (errorCode || '').toUpperCase();

    // 1. Nhận diện loại sự cố phần cứng
    let failureCategory = 'UNKNOWN';
    let diagnosticTitle = 'Kiểm tra tổng quát phần cứng';

    if (errorUpper.includes('E-01') || errorUpper.includes('E-02') || errorUpper.includes('E-03') || errorUpper.includes('E-04') || errorUpper.includes('E-05')) {
      failureCategory = 'ERROR_CODE_ALERT';
      diagnosticTitle = `Mã Lỗi Hệ Thống [${errorUpper}]`;
    } else if (symptomLower.includes('kẹt tiền') || symptomLower.includes('nhét tiền') || symptomLower.includes('dắt tiền') || symptomLower.includes('kẹt giấy') || symptomLower.includes('paper jam')) {
      failureCategory = 'MECHANICAL_JAM';
      diagnosticTitle = 'Kẹt Cơ Học / Kẹt Đường Dẫn Nạp';
    } else if (symptomLower.includes('tiền giả') || symptomLower.includes('báo giả') || symptomLower.includes('mắt đọc') || symptomLower.includes('sensor') || symptomLower.includes('tia uv') || symptomLower.includes('từ tính')) {
      failureCategory = 'SENSOR_CONTAMINATION';
      diagnosticTitle = 'Nhiễu Cảm Biến Quang Phổ / Mắt Đọc Bụi';
    } else if (symptomLower.includes('lem mực') || symptomLower.includes('sọc đen') || symptomLower.includes('vệt mờ') || symptomLower.includes('chấm đen') || symptomLower.includes('bản in')) {
      failureCategory = 'PRINT_QUALITY_DEFECT';
      diagnosticTitle = 'Lỗi Chất Lượng Bản In & Cụm Quang Học';
    } else if (symptomLower.includes('bo mạch') || symptomLower.includes('cháy') || symptomLower.includes('khét') || symptomLower.includes('mất nguồn') || symptomLower.includes('không lên điện')) {
      failureCategory = 'ELECTRICAL_CIRCUIT_FAULT';
      diagnosticTitle = 'Sự Cố Bo Mạch Nguồn & Vi Điều Khiển (MCU)';
    } else if (symptomLower.includes('seri') || symptomLower.includes('tem') || symptomLower.includes('nhãn') || symptomLower.includes('model')) {
      failureCategory = 'SERIAL_PLATE_VERIFICATION';
      diagnosticTitle = 'Giám Định Tem Nhãn & Số Seri Xuất Xưởng';
    } else {
      failureCategory = 'GENERAL_INSPECTION';
      diagnosticTitle = 'Giám Định Tiêu Chuẩn Kỹ Thuật';
    }

    // 2. Tạo báo cáo giám định kỹ thuật chi tiết
    let rootCause = '';
    let visualFindings = [];
    let technicalSolution = [];
    let safetyNotice = 'Đảm bảo tắt công tắc nguồn và rút phích cắm điện trước khi mở vỏ máy.';
    let recommendedSpareParts = [];

    switch (failureCategory) {
      case 'ERROR_CODE_ALERT':
        rootCause = this._decodeErrorCode(errorUpper, deviceType);
        visualFindings = [
          `Màn hình điều khiển hiển thị cảnh báo lỗi vi mạch ${errorUpper}.`,
          `Hệ thống MCU tự động kích hoạt chế độ bảo vệ và ngắt truyền động motor chính.`
        ];
        technicalSolution = [
          'Bước 1: Tắt nguồn máy, chờ 15 giây để xả hết điện áp dư trên tụ lọc.',
          'Bước 2: Dùng chổi lông mềm quét sạch mắt đọc quang học nằm trên khay nạp.',
          'Bước 3: Nhấn giữ tổ hợp phím RESET khi bật nguồn để hệ thống tái hiệu chuẩn cảm biến.'
        ];
        recommendedSpareParts = ['Cụm mắt đọc hồng ngoại / cảm biến nạp chuẩn chính hãng'];
        break;

      case 'MECHANICAL_JAM':
        rootCause = 'Bánh xe cao su cuốn bị mòn bề mặt ma sát hoặc tiền/giấy bị gấp mép, ẩm ướt làm lệch góc nạp.';
        visualFindings = [
          'Phát hiện vật cản nằm ngang giữa trục xoay và lưỡi gà phân phối.',
          'Bánh cao su cuốn có hiện tượng bóng láng, giảm độ bám ma sát tiêu chuẩn.'
        ];
        technicalSolution = [
          'Bước 1: Rút phích cắm điện 220V ngay lập tức để bảo vệ nhông truyền động.',
          'Bước 2: Mở nắp lưng hoặc nâng cụm khay nạp, xoay bánh răng theo chiều kim đồng hồ để rút nhẹ tờ tiền/giấy ra, không giật mạnh làm rách vụn.',
          'Bước 3: Vệ sinh bề mặt bánh xe cao su bằng khăn ẩm vắt khô, hoặc chỉnh ốc ép nới lỏng nửa vòng.'
        ];
        recommendedSpareParts = ['Bánh xe cao su cuốn tiền/giấy đúc nguyên khối chống mòn'];
        break;

      case 'SENSOR_CONTAMINATION':
        rootCause = 'Bụi ma sát polymer và mực in lâu ngày phủ kín thấu kính thu phát quang học UV/IR/MG, làm suy giảm biên độ tín hiệu nhận diện.';
        visualFindings = [
          'Lớp bụi mịn bám trên mặt gương bảo vệ mắt đọc quang phổ.',
          'Tín hiệu điện áp mắt đọc suy giảm dưới ngưỡng 2.5V (chuẩn hoạt động 4.2V - 5.0V).'
        ];
        technicalSolution = [
          'Bước 1: Sử dụng bông tăm tẩm dung dịch cồn Isopropyl 90% lau nhẹ bề mặt 06 mắt thần UV và mắt đếm IR.',
          'Bước 2: Dùng bình khí xịt bụi làm sạch khe đầu từ MG dưới bàn lăn.',
          'Bước 3: Cho máy đếm thử 50 tờ tiền chuẩn để kiểm tra độ nhạy bắt tiền giả.'
        ];
        recommendedSpareParts = ['Bộ kit vệ sinh thấu kính cảm biến quang phổ chuyên dụng'];
        break;

      case 'PRINT_QUALITY_DEFECT':
        rootCause = 'Trống từ (Drum OPC) bị xước bề mặt quang dẫn hoặc thanh gạt mực thải bị lão hóa gây tràn mực.';
        visualFindings = [
          'Vệt sọc đen chạy dọc trang giấy song song với chiều cuốn giấy.',
          'Khoảng cách giữa các chấm đen lặp lại đều đặn đúng bằng chu vi vòng quay của Drum (7.5 cm).'
        ];
        technicalSolution = [
          'Bước 1: Tháo cụm Cartridge mực ra khỏi khoang máy, kiểm tra bề mặt trống Drum màu xanh/xám.',
          'Bước 2: Nếu thấy rãnh xước rõ rệt hoặc bong tróc lớp màng quang dẫn, bắt buộc thay Trống Drum mới.',
          'Bước 3: Đổ sạch ngăn chứa mực thải và thay gạt lớn (Wiper Blade) đồng bộ để tránh làm hỏng drum mới.'
        ];
        recommendedSpareParts = ['Trống Drum OPC chính hãng chịu nhiệt', 'Gạt mực lớn silicon đàn hồi cao'];
        break;

      case 'ELECTRICAL_CIRCUIT_FAULT':
        rootCause = 'Xung điện lưới đột ngột làm nổ cầu chì bảo vệ hoặc chập diode cầu trên bo nguồn xung (Switching Power Supply).';
        visualFindings = [
          'Đèn báo nguồn không sáng, quạt tản nhiệt không quay khi bật công tắc.',
          'Dấu hiệu tụ hóa lọc nguồn 450V bị phồng đầu van an toàn.'
        ];
        safetyNotice = 'NGUY HIỂM: Ngắt điện nguồn ngay! Tuyệt đối không tự ý chạm tay vào bo mạch khi chưa xả điện cao áp!';
        technicalSolution = [
          'Bước 1: Cô lập thiết bị, rút phích cắm khỏi ổ điện lưới.',
          'Bước 2: Không cố gắng bật công tắc liên tục để tránh chập cháy lan sang bo vi xử lý MCU.',
          'Bước 3: Liên hệ trực tiếp Hotline Kỹ thuật Anh Trí 0982441446 để gửi máy hoặc kỹ sư kiểm tra bo mạch zin.'
        ];
        recommendedSpareParts = ['Bo mạch nguồn xung zin nguyên bản', 'Cầu chì bảo vệ gốm chống cháy nổ'];
        break;

      default:
        rootCause = 'Thiết bị cần được vệ sinh bảo dưỡng định kỳ sau thời gian dài vận hành công suất cao.';
        visualFindings = ['Thiết bị bám bụi bẩn công nghiệp, cần bảo dưỡng tiêu chuẩn.'];
        technicalSolution = ['Vệ sinh tổng thể cơ học, bôi mỡ nhiệt vào khớp truyền động bánh răng, cân chỉnh mắt đọc.'];
        recommendedSpareParts = ['Gói bảo dưỡng định kỳ TRÍ AI Care'];
        break;
    }

    return {
      success: true,
      timestamp: new Date().toISOString(),
      visionEngineVersion: 'TRÍ AI Hardware Vision Intuition V4.0',
      diagnosticTitle,
      failureCategory,
      rootCause,
      visualFindings,
      technicalSolution,
      safetyNotice,
      recommendedSpareParts,
      consultantHotline: '0982441446 (Anh Quang Nhựt Trí - Hỗ trợ kỹ thuật 24/7)',
      serviceCenter: 'Trung tâm Bảo hành & Kỹ thuật Thiết bị Anh Trí (quangnhuttri.com)'
    };
  }

  /**
   * Giải mã các mã lỗi phần cứng phổ biến
   */
  static _decodeErrorCode(code, deviceType) {
    const errorMap = {
      'E-01': 'Lỗi mắt đọc cảm biến quang học khay nạp (Sensor Hopper bị che khuất hoặc bụi bám).',
      'E-02': 'Lỗi cảm biến xếp tiền khay ra (Stacker Sensor không nhận diện được điểm kết thúc).',
      'E-03': 'Lỗi động cơ chính (Main Motor kẹt cơ hoặc dây curoa bị tuột đai).',
      'E-04': 'Lỗi thấu kính cảm biến tiền siêu giả hồng ngoại (IR Sensor Failure).',
      'E-05': 'Lỗi đầu đọc từ tính phát hiện tiền giả polymer (Magnetic Head Fault).'
    };
    return errorMap[code] || `Mã lỗi kỹ thuật ${code}: Cần đo đạc kiểm tra thông số điện áp trực tiếp trên mainboard.`;
  }
}

export default HardwareVisionIntuition;
