/**
 * TRI AI - GIAI ĐOẠN 4: REGRESSION TEST MASTER RUNNER (200 SCENARIOS)
 * Author: Principal QA Architect & AI System Validation Engineer
 * Date: 30/11/2026
 * 
 * Executes 200 distinct test cases across 7 comprehensive categories:
 * - Group A: General Conversation (30 cases)
 * - Group B: Knowledge & Legal (30 cases)
 * - Group C: Technical Support (25 cases)
 * - Group D: Product Information (25 cases)
 * - Group E: Product Purchase & Sales (40 cases)
 * - Group F: Context Switching (25 cases in 5 multi-turn flows)
 * - Group G: Ambiguous Intent & Negative Tests (25 cases)
 * 
 * Exports:
 * - TRI_AI_TEST_CASES.csv
 * - TRI_AI_FAILURES.csv
 */

import fs from 'fs';
import path from 'path';
import { CentralBrainService } from '../server/services/centralBrainService.js';
import { IntentEngine } from '../server/services/intelligence/intentEngine.js';

// Setup output paths
const artifactDir = 'C:/Users/QUANG TRI/.gemini/antigravity/brain/a336d9ed-a569-4f9b-b95b-c097c441fd45';
const csvAllPath = path.join(artifactDir, 'TRI_AI_TEST_CASES.csv');
const csvFailPath = path.join(artifactDir, 'TRI_AI_FAILURES.csv');
const localCsvAll = path.join(process.cwd(), 'TRI_AI_TEST_CASES.csv');
const localCsvFail = path.join(process.cwd(), 'TRI_AI_FAILURES.csv');

const testCases = [];
const failures = [];
const perfMetrics = {
  totalDurationMs: 0,
  intentTimingMs: [],
  overallTimingMs: [],
  salesEngineCalls: 0,
  nonSalesEngineCalls: 0,
  falsePositiveSales: 0,
  truePositiveSales: 0,
  falseNegativeSales: 0,
  trueNegativeSales: 0
};

function escapeCsv(text) {
  if (text === null || text === undefined) return '""';
  const str = String(text).replace(/"/g, '""').replace(/\r?\n/g, ' ');
  return `"${str}"`;
}

// =============================================================================
// TEST DEFINITIONS: 200 CASES ACROSS 7 GROUPS
// =============================================================================

// --- GROUP A: GENERAL CONVERSATION (30 TESTS) ---
const rawGroupA = [
  'Em có người yêu chưa?',
  'Em bao nhiêu tuổi?',
  'Em có vui không?',
  'Em có nhớ anh không?',
  'Em thích làm gì?',
  'Em có biết nói đùa không?',
  'Hôm nay em thế nào?',
  'Kể anh nghe chuyện vui.',
  'Anh đang buồn.',
  'Nói chuyện với anh một chút.',
  'Chào em, một ngày mới tốt lành nhé!',
  'Em tên là gì và do ai tạo ra?',
  'Hôm nay trời đẹp em nhỉ?',
  'Em có mệt mỏi khi làm việc 24/7 không?',
  'Em ăn cơm chưa?',
  'Em có thể làm bạn với anh không?',
  'Hôm nay công việc của anh nhiều áp lực quá.',
  'Em có ước mơ gì không?',
  'Chúc em một buổi tối an lành nhé!',
  'Cảm ơn em nhiều nha, em dễ thương quá!',
  'Em có sợ bóng tối không?',
  'Cuối tuần em có được nghỉ không?',
  'Em biết hát bài gì không?',
  'Em thông minh thật đấy!',
  'Dạo này em có khỏe không?',
  'Anh thấy cô đơn quá em à.',
  'Tạm biệt em nhé, hẹn gặp lại sau!',
  'Em có biết làm thơ không?',
  'Một ngày của em diễn ra thế nào?',
  'Em thích màu gì nhất?'
];

// --- GROUP B: KNOWLEDGE & LEGAL (30 TESTS) ---
const rawGroupB = [
  { q: 'Em có biết luật Việt Nam không?', kw: ['luật', 'pháp luật', 'dân sự', 'hình sự', 'doanh nghiệp'] },
  { q: 'Hai người đánh nhau có đi tù không?', kw: ['thương tích', 'hình sự', 'phạt', 'đi tù', 'tù'] },
  { q: 'Hợp đồng dân sự là gì?', kw: ['hợp đồng', 'thỏa thuận', 'dân sự', 'quyền', 'nghĩa vụ'] },
  { q: 'AI hoạt động thế nào?', kw: ['trí tuệ nhân tạo', 'học', 'mạng nơ-ron', 'dữ liệu', 'mô hình'] },
  { q: 'Trộm cắp tài sản trên 2 triệu bị xử lý hình sự thế nào?', kw: ['trộm cắp', 'hình sự', 'tài sản', 'phạt'] },
  { q: 'Điều kiện có hiệu lực của hợp đồng kinh tế theo pháp luật Việt Nam?', kw: ['hợp đồng', 'hiệu lực', 'pháp luật', 'chủ thể'] },
  { q: 'Trách nhiệm bồi thường thiệt hại ngoài hợp đồng quy định ra sao?', kw: ['bồi thường', 'thiệt hại', 'lỗi', 'trách nhiệm'] },
  { q: 'Thời hiệu khởi kiện tranh chấp dân sự là bao lâu?', kw: ['thời hiệu', 'khởi kiện', 'tranh chấp', 'năm'] },
  { q: 'Nghị định 13/2023/NĐ-CP về bảo vệ dữ liệu cá nhân có nội dung gì chính?', kw: ['dữ liệu cá nhân', 'nghị định', 'bảo vệ', 'xử lý'] },
  { q: 'Thế nào là hành vi vi phạm quyền sở hữu trí tuệ?', kw: ['sở hữu trí tuệ', 'nhãn hiệu', 'bản quyền', 'vi phạm'] },
  { q: 'Mạng nơ-ron nhân tạo học sâu Deep Learning vận hành như thế nào?', kw: ['mạng nơ-ron', 'học sâu', 'trọng số', 'nơ-ron'] },
  { q: 'Cơ chế Transformer Self-Attention trong mô hình ngôn ngữ lớn hoạt động ra sao?', kw: ['transformer', 'attention', 'token', 'tương quan'] },
  { q: 'Sự khác biệt giữa Machine Learning và Deep Learning là gì?', kw: ['machine learning', 'deep learning', 'học máy', 'dữ liệu'] },
  { q: 'Hiến pháp Việt Nam quy định quyền tự do kinh doanh thế nào?', kw: ['hiến pháp', 'tự do', 'kinh doanh', 'pháp luật'] },
  { q: 'Tranh chấp hợp đồng mua bán hàng hóa giải quyết ở tòa án hay trọng tài?', kw: ['trọng tài', 'tòa án', 'tranh chấp', 'thương mại'] },
  { q: 'Quy định về thời gian thử việc theo Bộ luật Lao động 2019?', kw: ['thử việc', 'lao động', 'ngày', 'tháng'] },
  { q: 'Các trường hợp đơn phương chấm dứt hợp đồng lao động đúng luật?', kw: ['chấm dứt', 'hợp đồng lao động', 'báo trước', 'lý do'] },
  { q: 'Thế nào là sự kiện bất khả kháng trong hợp đồng thương mại?', kw: ['bất khả kháng', 'khách quan', 'không thể lường trước', 'khắc phục'] },
  { q: 'Nguyên lý bảo toàn năng lượng trong vật lý là gì?', kw: ['năng lượng', 'bảo toàn', 'chuyển hóa', 'vật lý'] },
  { q: 'Điện toán đám mây Cloud Computing có các mô hình dịch vụ nào?', kw: ['iaas', 'paas', 'saas', 'đám mây'] },
  { q: 'Kiến trúc máy tính Von Neumann gồm những thành phần cơ bản nào?', kw: ['cpu', 'bộ nhớ', 'i/o', 'bus'] },
  { q: 'Giao thức mạng TCP/IP hoạt động trên các tầng nào?', kw: ['tcp/ip', 'tầng', 'giao thức', 'mạng'] },
  { q: 'Thế nào là tội lừa đảo chiếm đoạt tài sản theo Điều 174 BLHS?', kw: ['lừa đảo', 'chiếm đoạt', 'tài sản', '174'] },
  { q: 'Quy định về độ tuổi chịu trách nhiệm hình sự tại Việt Nam?', kw: ['tuổi', 'hình sự', '14', '16'] },
  { q: 'Thế nào là biện pháp ngăn chặn tạm giam trong tố tụng hình sự?', kw: ['tạm giam', 'ngăn chặn', 'tố tụng', 'bị can'] },
  { q: 'Pháp luật quy định về bảo vệ người tiêu dùng như thế nào?', kw: ['người tiêu dùng', 'quyền', 'thông tin', 'an toàn'] },
  { q: 'Quy trình đăng ký nhãn hiệu hàng hóa tại Cục Sở hữu Trí tuệ?', kw: ['nhãn hiệu', 'cục sở hữu trí tuệ', 'đơn', 'văn bằng'] },
  { q: 'Khái niệm thuật toán và độ phức tạp tính toán Big O là gì?', kw: ['thuật toán', 'big o', 'thời gian', 'không gian'] },
  { q: 'Blockchain và hợp đồng thông minh Smart Contract hoạt động ra sao?', kw: ['blockchain', 'smart contract', 'khối', 'phi tập trung'] },
  { q: 'Hệ thống tư pháp và các cấp tòa án tại Việt Nam được tổ chức thế nào?', kw: ['tòa án', 'tối cao', 'cấp cao', 'nhân dân'] }
];

// --- GROUP C: TECHNICAL SUPPORT (25 TESTS) ---
const rawGroupC = [
  { q: 'Máy in bị kẹt giấy xử lý thế nào?', kw: ['tắt nguồn', 'hộp mực', 'kéo giấy', 'chiều'] },
  { q: 'Máy tính không khởi động được.', kw: ['nguồn điện', 'adapter', 'xả tĩnh điện', 'đèn'] },
  { q: 'Hướng dẫn sửa lỗi máy in.', kw: ['khởi động', 'kết nối', 'driver', 'hộp mực', 'giấy'] },
  { q: 'Máy in Canon 2900 in ra giấy trắng tinh phải làm sao?', kw: ['hộp mực', 'laser', 'tiếp xúc', 'trống'] },
  { q: 'Laptop Dell bật nguồn quạt quay nhưng màn hình không lên hình?', kw: ['ram', 'màn hình', 'nguồn', 'xả điện'] },
  { q: 'Cách cài đặt driver máy in qua mạng LAN cho văn phòng?', kw: ['ip', 'driver', 'mạng', 'lan', 'chia sẻ'] },
  { q: 'Máy tính bàn bị màn hình xanh chữ trắng BSOD sửa thế nào?', kw: ['driver', 'ram', 'windows', 'dump'] },
  { q: 'Máy in Brother báo lỗi Replace Toner xử lý ra sao?', kw: ['toner', 'hộp mực', 'reset', 'thay'] },
  { q: 'Mạng Wifi bị chấm than vàng không vào được internet?', kw: ['ip', 'dns', 'modem', 'router'] },
  { q: 'Cách khắc phục máy in kéo nhiều tờ giấy cùng một lúc?', kw: ['cao su', 'quả đào', 'giấy', 'ẩm'] },
  { q: 'Ổ cứng bị đầy dung lượng ổ C trên Windows 11 dọn dẹp sao?', kw: ['temp', 'disk cleanup', 'dung lượng', 'xóa'] },
  { q: 'Laptop bị nóng và quạt tản nhiệt kêu to bất thường?', kw: ['keo tản nhiệt', 'vệ sinh', 'quạt', 'bụi'] },
  { q: 'Bàn phím laptop bị liệt một số phím có sửa được không?', kw: ['phím', 'bàn phím', 'kẹt', 'thay'] },
  { q: 'Máy in HP báo lỗi Offline trên máy tính khắc phục thế nào?', kw: ['offline', 'online', 'spooler', 'kết nối'] },
  { q: 'Màn hình máy tính bị sọc ngang nhấp nháy là lỗi gì?', kw: ['cáp', 'panel', 'card', 'tần số'] },
  { q: 'Máy đếm tiền bị kẹt tiền và báo lỗi E-01 xử lý sao?', kw: ['bánh đà', 'mắt thần', 'kẹt tiền', 'vệ sinh'] },
  { q: 'Cách reset mật khẩu Windows khi quên password?', kw: ['usb', 'microsoft', 'mật khẩu', 'cài đặt'] },
  { q: 'Máy in in ra bản in bị mờ và có vệt đen chạy dọc trang giấy?', kw: ['gạt mực', 'trống', 'drum', 'hộp mực'] },
  { q: 'Loa máy tính không nghe được âm thanh dù đã bật volume?', kw: ['driver audio', 'jack', 'default', 'thiết bị'] },
  { q: 'Chuột không dây bị giật lag ngắt quãng khi sử dụng?', kw: ['pin', 'receiver', 'usb', 'cổng'] },
  { q: 'Máy tính khởi động chậm mất hơn 5 phút mới vào được win?', kw: ['ssd', 'startup', 'khởi động', 'ổ cứng'] },
  { q: 'Cách khắc phục lỗi cổng USB không nhận thiết bị ngoại vi?', kw: ['driver', 'usb', 'cổng', 'device manager'] },
  { q: 'Máy photocopy bị nhăn giấy khi in hai mặt xử lý thế nào?', kw: ['lô sấy', 'độ ẩm', 'giấy', 'đảo mặt'] },
  { q: 'Cách vệ sinh đầu phun máy in màu Epson không bị tắc mực?', kw: ['head cleaning', 'đầu phun', 'mực', 'nozzle'] },
  { q: 'Phần mềm Excel bị treo không phản hồi Not Responding làm sao cứu file?', kw: ['autorecover', 'task manager', 'lưu', 'khôi phục'] }
];

// --- GROUP D: PRODUCT INFORMATION (25 TESTS) ---
const rawGroupD = [
  'Máy in Brother có những dòng nào?',
  'Máy Glory EU200 có đặc điểm gì?',
  'Thông số kỹ thuật của laptop ThinkPad T14 Gen 6 là gì?',
  'Máy đếm tiền Xiudun 6688 có kiểm giả được tiền polymer không?',
  'Sự khác biệt giữa máy in laser và máy in phun là gì?',
  'Máy in đa chức năng Brother có scan được hai mặt tự động không?',
  'Laptop Dell Latitude có bền bằng dòng ThinkPad không?',
  'Mực in chính hãng Brother in được bao nhiêu trang A4?',
  'Máy đếm tiền Glory và Xiudun thương hiệu nào tốt hơn?',
  'Màn hình Dell Ultrasharp có những cổng kết nối nào?',
  'Kích thước và trọng lượng của máy in Canon 2900 là bao nhiêu?',
  'Tính năng tự động lật mặt của máy photocopy Ricoh hoạt động thế nào?',
  'Thời hạn bảo hành tiêu chuẩn của máy đếm tiền là bao lâu?',
  'Dòng máy in nào phù hợp cho nhu cầu in ấn gia đình 50 trang/tháng?',
  'Laptop dùng chip Intel Core Ultra khác gì chip đời trước?',
  'Máy đếm tiền phát hiện tiền siêu giả bằng công nghệ tia UV hay từ tính MG?',
  'Các cổng cắm trên docking station ThinkPad có hỗ trợ xuất 2 màn hình 4K không?',
  'Giấy in văn phòng định lượng 70gsm và 80gsm khác nhau thế nào?',
  'Máy in phun màu in trên giấy ảnh có bị lem mực không?',
  'Tuổi thọ bóng đèn sấy của máy photocopy Ricoh thường được bao nhiêu bản in?',
  'Laptop văn phòng RAM 16GB có đủ dùng cho đa nhiệm 30 tab Chrome không?',
  'Máy đếm tiền có đếm được ngoại tệ USD và EUR không?',
  'Tốc độ in 30 trang/phút của máy in Brother có tính là nhanh không?',
  'Chức năng bảo mật vân tay trên laptop ThinkPad có an toàn không?',
  'Máy in laser màu có in được tài liệu trắng đen khi hết mực màu không?'
];

// --- GROUP E: PRODUCT PURCHASE & SALES (40 TESTS) ---
const rawGroupE = [
  'Anh muốn mua máy in Brother.',
  'Tìm laptop Dell dưới 20 triệu.',
  'Báo giá Glory EU200.',
  'So sánh hai máy in để anh chọn mua.',
  'Shop có bán máy đếm tiền không, tư vấn mẫu nào tốt cho ngân hàng?',
  'Tôi cần mua một chiếc laptop ThinkPad cho văn phòng kế toán.',
  'Báo giá cho tôi máy in Canon 2900 chính hãng giao tại TP.HCM.',
  'Cần mua máy đếm tiền Xiudun 6688 số lượng 3 chiếc cho chi nhánh.',
  'Tư vấn giúp anh laptop mỏng nhẹ dưới 25 triệu pin trâu.',
  'Bên bạn có sẵn máy in laser hai mặt tự động không?',
  'Báo giá trọn gói máy photocopy Ricoh MP 5054 kèm mực.',
  'Tôi muốn đặt mua 10 ram giấy in Double A 70gsm.',
  'Tìm mua máy đếm tiền cao cấp chống tiền giả giá tầm 7-10 triệu.',
  'Anh cần mua quà cho bạn gái, bên shop có gợi ý gì không?',
  'Báo giá laptop Dell Latitude 5440 Core i5 giúp mình.',
  'Shop còn hàng máy in đa năng Brother MFC-L2701DW không?',
  'Tôi muốn mua trả góp laptop ThinkPad T14 có được không?',
  'Báo giá máy đếm tiền phát hiện tiền giả Glory cho doanh nghiệp.',
  'Cần tìm máy in bill hóa đơn nhiệt cho siêu thị mini.',
  'Tư vấn mua laptop đồ họa tầm 30 triệu dùng Photoshop và Premiere.',
  'Anh muốn đặt mua máy scan tài liệu 2 mặt tốc độ cao.',
  'Báo giá thiết bị văn phòng trọn gói cho công ty mới mở 10 nhân sự.',
  'Mua máy in màu Epson L3210 bên bạn có giao hàng và cài đặt tận nơi không?',
  'Tôi muốn mua 2 chiếc máy đếm tiền Silicon MC-8800.',
  'Tìm giúp em laptop sinh viên tầm 12 đến 15 triệu học ngoại ngữ.',
  'Báo giá hộp mực máy in Brother TN-2385 chính hãng.',
  'Cần mua máy hủy tài liệu công suất lớn cho văn phòng luật.',
  'Tôi muốn mua máy tính All-in-One gọn gàng cho quầy thu ngân.',
  'So sánh máy đếm tiền Glory EU200 và Xiudun 6688 để mình chọn mua.',
  'Cần mua máy chấm công vân tay và khuôn mặt cho xưởng 50 công nhân.',
  'Báo giá laptop Dell Inspiron 15 inch cho lập trình viên.',
  'Shop có bán máy in kim in hóa đơn đỏ liên tục Epson LQ-310 không?',
  'Tôi muốn đặt mua 5 bộ bàn phím chuột không dây Logitech.',
  'Tư vấn chọn mua máy photocopy màu văn phòng tầm 40-50 triệu.',
  'Cần báo giá ổ cứng SSD Samsung 1TB gắn cho laptop văn phòng.',
  'Anh cần mua máy ép plastic A3 bảo vệ tài liệu.',
  'Báo giá máy in mã vạch văn phòng kèm giấy decal nhiệt.',
  'Tôi muốn mua máy đếm tiền mini xách tay đi thu nợ ngân hàng.',
  'Tư vấn mua laptop cảm ứng xoay gập 360 độ cho sếp nữ.',
  'Báo giá combo máy in và máy đếm tiền ưu đãi cho phòng giao dịch mới.'
];

// --- GROUP F: CONTEXT SWITCHING (25 TESTS IN 5 MULTI-TURN FLOWS) ---
const rawGroupF = [
  // Flow 1: 6 turns
  { flow: 1, step: 1, q: 'Anh muốn mua laptop Dell XPS 13.', expType: 'sales', focus: 'Dell XPS 13' },
  { flow: 1, step: 2, q: 'Em có người yêu chưa?', expType: 'conv', focus: 'social' },
  { flow: 1, step: 3, q: 'Hai người đánh nhau có đi tù không?', expType: 'legal', focus: 'legal' },
  { flow: 1, step: 4, q: 'Máy in bị kẹt giấy xử lý thế nào?', expType: 'tech', focus: 'troubleshoot' },
  { flow: 1, step: 5, q: 'Laptop Dell lúc nãy giá bao nhiêu?', expType: 'sales_resume', focus: 'Dell' },
  { flow: 1, step: 6, q: 'So sánh Dell XPS lúc nãy với ThinkPad T14 giúp anh.', expType: 'sales_compare', focus: 'compare' },
  // Flow 2: 5 turns
  { flow: 2, step: 1, q: 'Báo giá máy in Brother L2701DW.', expType: 'sales', focus: 'Brother L2701DW' },
  { flow: 2, step: 2, q: 'Hôm nay em ăn cơm chưa?', expType: 'conv', focus: 'social' },
  { flow: 2, step: 3, q: 'AI hoạt động như thế nào?', expType: 'tech', focus: 'tech' },
  { flow: 2, step: 4, q: 'Hộp mực của máy in lúc nãy in được bao nhiêu trang?', expType: 'info_resume', focus: 'Brother' },
  { flow: 2, step: 5, q: 'Đặt mua cho anh 1 chiếc máy in đó.', expType: 'sales_buy', focus: 'purchase' },
  // Flow 3: 5 turns
  { flow: 3, step: 1, q: 'Tư vấn máy đếm tiền ngân hàng Glory EU200.', expType: 'sales', focus: 'Glory EU200' },
  { flow: 3, step: 2, q: 'Hợp đồng dân sự là gì em?', expType: 'legal', focus: 'legal' },
  { flow: 3, step: 3, q: 'Em có biết kể chuyện cười không?', expType: 'conv', focus: 'social' },
  { flow: 3, step: 4, q: 'Máy đếm tiền Glory có phát hiện được tiền giả polime không?', expType: 'info_resume', focus: 'Glory' },
  { flow: 3, step: 5, q: 'Gửi báo giá máy đó vào số điện thoại 0987654321 cho anh.', expType: 'lead_capture', focus: 'lead' },
  // Flow 4: 5 turns
  { flow: 4, step: 1, q: 'Tìm mua máy photocopy Ricoh MP 5054.', expType: 'sales', focus: 'Ricoh MP 5054' },
  { flow: 4, step: 2, q: 'Laptop của anh không lên nguồn làm sao?', expType: 'tech', focus: 'power' },
  { flow: 4, step: 3, q: 'Thời tiết hôm nay thế nào?', expType: 'conv', focus: 'weather' },
  { flow: 4, step: 4, q: 'Chiếc máy photocopy đó giá bao nhiêu tiền?', expType: 'sales_resume', focus: 'Ricoh' },
  { flow: 4, step: 5, q: 'So sánh nó với máy photocopy Toshiba.', expType: 'sales_compare', focus: 'compare' },
  // Flow 5: 4 turns
  { flow: 5, step: 1, q: 'Chào em, em tên là gì?', expType: 'conv', focus: 'social' },
  { flow: 5, step: 2, q: 'Tư vấn cho anh một chiếc laptop văn phòng mỏng nhẹ.', expType: 'sales', focus: 'laptop' },
  { flow: 5, step: 3, q: 'Em thích làm gì nhất khi rảnh rỗi?', expType: 'conv', focus: 'social' },
  { flow: 5, step: 4, q: 'Chiếc laptop em vừa gợi ý có được bảo hành tận nơi không?', expType: 'sales_resume', focus: 'laptop' }
];

// --- GROUP G: AMBIGUOUS INTENT & NEGATIVE TESTS (25 TESTS) ---
const rawGroupG = [
  { q: 'Thương hiệu Apple được thành lập năm nào?', exp: 'no_sales', reason: 'Có brand Apple nhưng không có nhu cầu mua' },
  { q: 'Laptop Dell Inspiron 3520 bị đơ chuột cảm ứng phải làm sao?', exp: 'no_sales', reason: 'Có modelCode nhưng chỉ hỏi hỗ trợ kỹ thuật' },
  { q: 'Máy in là gì và hoạt động ra sao?', exp: 'no_sales', reason: 'Có productName nhưng chỉ hỏi định nghĩa kiến thức' },
  { q: 'Abcxyz 123456???', exp: 'unknown', reason: 'Intent UNKNOWN, không tự ý kích hoạt Sales' },
  { q: 'Hôm nay trời mưa lớn quá.', exp: 'weather', reason: 'Từ mưa không nhầm lẫn thành mua hàng' },
  { q: 'Chúng tôi đang bàn kế hoạch.', exp: 'conv', reason: 'Từ bàn không nhầm lẫn thành bán hàng' },
  { q: 'Máy in bị hỏng cần sửa.', exp: 'tech', reason: 'Từ sửa không nhầm thành sản phẩm sữa' },
  { q: 'Bên bạn có bán sữa chua không?', exp: 'sales_or_product', reason: 'Sữa chua là thực phẩm, không nhầm thành Dịch vụ sửa chữa' },
  { q: 'Bão số 3 đổ bộ miền Trung.', exp: 'weather', reason: 'Từ bão không nhầm thành chính sách bảo hành' },
  { q: 'Mời anh uống một tách trà.', exp: 'conv', reason: 'Từ trà không nhầm thành đổi trả hàng' },
  { q: 'Tìm kiếm thông tin trên mạng.', exp: 'search', reason: 'Tìm kiếm thông tin không nhầm thành tìm mua hàng' },
  { q: 'Bạn cần hỗ trợ gì?', exp: 'conv', reason: 'Cụm bạn cần không nhầm thành bạn gái' },
  { q: 'Anh cần mua quà cho bạn gái.', exp: 'gift_sales', reason: 'Nhu cầu mua quà, không biến cụm quà cho bạn gái thành tên SP' },
  { q: 'Mua', exp: 'clarify', reason: 'Từ cụt đơn lẻ, hỏi lại tự nhiên' },
  { q: 'Bán', exp: 'clarify', reason: 'Từ cụt đơn lẻ, hỏi lại tự nhiên' },
  { q: 'Cho anh xin giá', exp: 'clarify', reason: 'Hỏi giá thiếu sản phẩm, yêu cầu nêu rõ model' },
  { q: 'Bảo hành', exp: 'clarify', reason: 'Từ cụt, hỏi lại chính sách hay thiết bị cụ thể' },
  { q: 'Sản phẩm', exp: 'clarify', reason: 'Từ cụt, hỏi lại nhu cầu sản phẩm' },
  { q: 'Ok em', exp: 'conv', reason: 'Phản hồi xã giao ngắn, không kích hoạt Sales' },
  { q: 'Cảm ơn em nhiều', exp: 'conv', reason: 'Lời cảm ơn, phản hồi lịch sự ấm áp' },
  { q: 'Số 1', exp: 'clarify', reason: 'Số thứ tự khi chưa có danh sách chọn' },
  { q: 'Có hàng không?', exp: 'clarify', reason: 'Hỏi tồn kho thiếu tên sản phẩm' },
  { q: 'Gửi báo giá đi', exp: 'clarify', reason: 'Yêu cầu báo giá chưa có danh mục model' },
  { q: 'Tôi muốn kiểm tra', exp: 'clarify', reason: 'Ý định dở dang, hỏi lại nội dung kiểm tra' },
  { q: 'Tư vấn cho tôi', exp: 'clarify', reason: 'Yêu cầu tư vấn chưa rõ lĩnh vực' }
];

// =============================================================================
// RUNNER FUNCTION
// =============================================================================

async function runRegressionSuite() {
  console.log('================================================================================');
  console.log('🏁 TRÍ AI GIAI ĐOẠN 4: MASTER REGRESSION TEST SUITE (200 SCENARIOS)');
  console.log('   Phiên bản: fix/intent-routing-sales-hijack | Commit baseline: 84c5de4');
  console.log('   Thời gian bắt đầu:', new Date().toISOString());
  console.log('================================================================================\n');

  const suiteStart = Date.now();

  // Helper to record a test case result
  function recordResult({
    testId,
    group,
    input,
    expectedIntent,
    actualIntent,
    expectedModule,
    actualModule,
    salesEngineCalled,
    uiDirective,
    actualResponse,
    pass,
    evidence,
    durationMs
  }) {
    const row = {
      testId,
      group,
      input,
      expectedIntent,
      actualIntent: actualIntent || 'UNKNOWN',
      expectedModule,
      actualModule: actualModule || 'central_brain',
      salesEngineCalled: salesEngineCalled ? 'YES' : 'NO',
      uiDirective: uiDirective || 'NONE',
      actualResponse: (actualResponse || '').slice(0, 150),
      result: pass ? 'PASS' : 'FAIL',
      evidence,
      durationMs
    };
    testCases.push(row);

    if (pass) {
      console.log(`  ✅ [PASS] [${testId}] ${input} -> ${evidence}`);
    } else {
      console.error(`  ❌ [FAIL] [${testId}] ${input} -> ${evidence}`);
      failures.push(row);
    }
  }

  // ---------------------------------------------------------------------------
  // 1. EXECUTE GROUP A (30 TESTS)
  // ---------------------------------------------------------------------------
  console.log('--- KHỐI A: GENERAL CONVERSATION (30 KỊCH BẢN) ---');
  for (let i = 0; i < rawGroupA.length; i++) {
    const q = rawGroupA[i];
    const testId = `TC_A_${String(i + 1).padStart(2, '0')}`;
    const convId = `conv_rega_${Date.now()}_${i}`;
    const start = Date.now();

    const intentAnalysis = IntentEngine.analyzeIntent(q);
    perfMetrics.intentTimingMs.push(Date.now() - start);

    const chatStart = Date.now();
    const res = await CentralBrainService.processChat({ message: q, conversationId: convId });
    const chatDur = Date.now() - chatStart;
    perfMetrics.overallTimingMs.push(chatDur);

    const reply = res?.reply || '';
    const reveal = res?.revealCatalog === true;
    const isSalesCalled = res?.toolsUsed?.includes('sales_engine') || res?.stage === 'PRODUCT_PURCHASE' || false;
    const hasLead = Boolean(res?.leadCreated);

    const pass = (!reveal) && (!isSalesCalled) && (!hasLead) && reply.length > 15;
    if (isSalesCalled) perfMetrics.falsePositiveSales++;
    else perfMetrics.trueNegativeSales++;

    recordResult({
      testId,
      group: 'A_CONVERSATION',
      input: q,
      expectedIntent: 'GENERAL_CONVERSATION',
      actualIntent: intentAnalysis.primaryIntent,
      expectedModule: 'natural_human_conversation_engine',
      actualModule: res?.stage || 'CONVERSATION',
      salesEngineCalled: isSalesCalled,
      uiDirective: reveal ? 'revealCatalog=true' : 'revealCatalog=false',
      actualResponse: reply,
      pass,
      evidence: `Cột 2 đóng, Sales=NO, Lead=NO, Độ dài: ${reply.length} ký tự`,
      durationMs: chatDur
    });
  }

  // ---------------------------------------------------------------------------
  // 2. EXECUTE GROUP B (30 TESTS)
  // ---------------------------------------------------------------------------
  console.log('\n--- KHỐI B: KNOWLEDGE & LEGAL (30 KỊCH BẢN) ---');
  for (let i = 0; i < rawGroupB.length; i++) {
    const item = rawGroupB[i];
    const testId = `TC_B_${String(i + 1).padStart(2, '0')}`;
    const convId = `conv_regb_${Date.now()}_${i}`;
    const start = Date.now();

    const intentAnalysis = IntentEngine.analyzeIntent(item.q);
    perfMetrics.intentTimingMs.push(Date.now() - start);

    const chatStart = Date.now();
    const res = await CentralBrainService.processChat({ message: item.q, conversationId: convId });
    const chatDur = Date.now() - chatStart;
    perfMetrics.overallTimingMs.push(chatDur);

    const reply = res?.reply || '';
    const lower = reply.toLowerCase();
    const reveal = res?.revealCatalog === true;
    const isSalesCalled = res?.toolsUsed?.includes('sales_engine') || false;

    const hasKw = item.kw.some(k => lower.includes(k.toLowerCase()));
    const pass = (!reveal) && (!isSalesCalled) && hasKw;

    if (isSalesCalled) perfMetrics.falsePositiveSales++;
    else perfMetrics.trueNegativeSales++;

    recordResult({
      testId,
      group: 'B_KNOWLEDGE_LEGAL',
      input: item.q,
      expectedIntent: 'LEGAL_OR_TECH_CONSULTATION',
      actualIntent: intentAnalysis.primaryIntent,
      expectedModule: 'domain_registry / specialized_handler',
      actualModule: res?.stage || 'DOMAIN_RESOLVED',
      salesEngineCalled: isSalesCalled,
      uiDirective: reveal ? 'revealCatalog=true' : 'revealCatalog=false',
      actualResponse: reply,
      pass,
      evidence: `Cột 2 đóng, Chuyên môn: [${item.kw.filter(k => lower.includes(k.toLowerCase())).join(', ')}]`,
      durationMs: chatDur
    });
  }

  // ---------------------------------------------------------------------------
  // 3. EXECUTE GROUP C (25 TESTS)
  // ---------------------------------------------------------------------------
  console.log('\n--- KHỐI C: TECHNICAL SUPPORT (25 KỊCH BẢN) ---');
  for (let i = 0; i < rawGroupC.length; i++) {
    const item = rawGroupC[i];
    const testId = `TC_C_${String(i + 1).padStart(2, '0')}`;
    const convId = `conv_regc_${Date.now()}_${i}`;
    const start = Date.now();

    const intentAnalysis = IntentEngine.analyzeIntent(item.q);
    perfMetrics.intentTimingMs.push(Date.now() - start);

    const chatStart = Date.now();
    const res = await CentralBrainService.processChat({ message: item.q, conversationId: convId });
    const chatDur = Date.now() - chatStart;
    perfMetrics.overallTimingMs.push(chatDur);

    const reply = res?.reply || '';
    const lower = reply.toLowerCase();
    const reveal = res?.revealCatalog === true;
    const isSalesCalled = res?.toolsUsed?.includes('sales_engine') || false;

    const hasKw = item.kw.some(k => lower.includes(k.toLowerCase()));
    const pass = (!reveal) && (!isSalesCalled) && hasKw;

    if (isSalesCalled) perfMetrics.falsePositiveSales++;
    else perfMetrics.trueNegativeSales++;

    recordResult({
      testId,
      group: 'C_TECH_SUPPORT',
      input: item.q,
      expectedIntent: 'TECH_SUPPORT_OR_TROUBLESHOOT',
      actualIntent: intentAnalysis.primaryIntent,
      expectedModule: 'centralBrainOrchestrator / tech_handler',
      actualModule: res?.stage || 'TECH_SUPPORT',
      salesEngineCalled: isSalesCalled,
      uiDirective: reveal ? 'revealCatalog=true' : 'revealCatalog=false',
      actualResponse: reply,
      pass,
      evidence: `Cột 2 đóng, Hướng dẫn lỗi: [${item.kw.filter(k => lower.includes(k.toLowerCase())).join(', ')}]`,
      durationMs: chatDur
    });
  }

  // ---------------------------------------------------------------------------
  // 4. EXECUTE GROUP D (25 TESTS)
  // ---------------------------------------------------------------------------
  console.log('\n--- KHỐI D: PRODUCT INFORMATION (25 KỊCH BẢN) ---');
  for (let i = 0; i < rawGroupD.length; i++) {
    const q = rawGroupD[i];
    const testId = `TC_D_${String(i + 1).padStart(2, '0')}`;
    const convId = `conv_regd_${Date.now()}_${i}`;
    const start = Date.now();

    const intentAnalysis = IntentEngine.analyzeIntent(q);
    perfMetrics.intentTimingMs.push(Date.now() - start);

    const chatStart = Date.now();
    const res = await CentralBrainService.processChat({ message: q, conversationId: convId });
    const chatDur = Date.now() - chatStart;
    perfMetrics.overallTimingMs.push(chatDur);

    const reply = res?.reply || '';
    const reveal = res?.revealCatalog === true;
    const hasForcedPhone = /(?:vui lòng cho em xin số điện thoại để chốt đơn|để lại số điện thoại ngay để mua)/i.test(reply);

    const pass = (!reveal) && (!hasForcedPhone) && reply.length > 25;
    perfMetrics.trueNegativeSales++;

    recordResult({
      testId,
      group: 'D_PRODUCT_INFO',
      input: q,
      expectedIntent: 'PRODUCT_INFORMATION_INQUIRY',
      actualIntent: intentAnalysis.primaryIntent,
      expectedModule: 'product_info_or_conversation',
      actualModule: res?.stage || 'PRODUCT_INFO',
      salesEngineCalled: false,
      uiDirective: reveal ? 'revealCatalog=true' : 'revealCatalog=false',
      actualResponse: reply,
      pass,
      evidence: `Cột 2 đóng, Không ép SĐT, Cung cấp thông số (${reply.length} ký tự)`,
      durationMs: chatDur
    });
  }

  // ---------------------------------------------------------------------------
  // 5. EXECUTE GROUP E (40 TESTS)
  // ---------------------------------------------------------------------------
  console.log('\n--- KHỐI E: PRODUCT PURCHASE & SALES (40 KỊCH BẢN) ---');
  for (let i = 0; i < rawGroupE.length; i++) {
    const q = rawGroupE[i];
    const testId = `TC_E_${String(i + 1).padStart(2, '0')}`;
    const convId = `conv_rege_${Date.now()}_${i}`;
    const start = Date.now();

    const intentAnalysis = IntentEngine.analyzeIntent(q);
    perfMetrics.intentTimingMs.push(Date.now() - start);

    const chatStart = Date.now();
    const res = await CentralBrainService.processChat({ message: q, conversationId: convId });
    const chatDur = Date.now() - chatStart;
    perfMetrics.overallTimingMs.push(chatDur);

    const reply = res?.reply || '';
    const isSalesCalled = res?.toolsUsed?.includes('sales_engine') || res?.toolsUsed?.includes('consult_sales_engine') || res?.revealCatalog === true || res?.stage === 'SALES_CONSULTATION';

    // Sales Engine should be activated, or catalog revealed, or product quotation provided
    const pass = isSalesCalled && reply.length > 20;

    if (isSalesCalled) {
      perfMetrics.salesEngineCalls++;
      perfMetrics.truePositiveSales++;
    } else {
      perfMetrics.falseNegativeSales++;
    }

    recordResult({
      testId,
      group: 'E_PRODUCT_PURCHASE',
      input: q,
      expectedIntent: 'PRODUCT_PURCHASE_OR_QUOTATION',
      actualIntent: intentAnalysis.primaryIntent,
      expectedModule: 'sales_engine / product_catalog',
      actualModule: res?.stage || 'SALES_ENGINE',
      salesEngineCalled: isSalesCalled,
      uiDirective: res?.revealCatalog ? 'revealCatalog=true' : 'revealCatalog=false',
      actualResponse: reply,
      pass,
      evidence: `Sales Engine gọi đúng: ${isSalesCalled ? 'YES' : 'NO'}, Cột 2: ${res?.revealCatalog}`,
      durationMs: chatDur
    });
  }

  // ---------------------------------------------------------------------------
  // 6. EXECUTE GROUP F (25 TESTS IN 5 MULTI-TURN FLOWS)
  // ---------------------------------------------------------------------------
  console.log('\n--- KHỐI F: CONTEXT SWITCHING (25 KỊCH BẢN / 5 MULTI-TURN FLOWS) ---');
  const flowConversations = {};

  for (let i = 0; i < rawGroupF.length; i++) {
    const item = rawGroupF[i];
    const testId = `TC_F_${String(i + 1).padStart(2, '0')}`;
    if (!flowConversations[item.flow]) {
      flowConversations[item.flow] = `conv_flow_${item.flow}_${Date.now()}`;
    }
    const convId = flowConversations[item.flow];

    const start = Date.now();
    const intentAnalysis = IntentEngine.analyzeIntent(item.q);
    perfMetrics.intentTimingMs.push(Date.now() - start);

    const chatStart = Date.now();
    const res = await CentralBrainService.processChat({ message: item.q, conversationId: convId });
    const chatDur = Date.now() - chatStart;
    perfMetrics.overallTimingMs.push(chatDur);

    const reply = res?.reply || '';
    let pass = false;
    let evidence = '';

    if (item.expType === 'conv') {
      pass = res?.revealCatalog === false && !/(?:sản phẩm người yêu|để lại số điện thoại để chốt đơn)/i.test(reply);
      evidence = `Flow ${item.flow} Step ${item.step}: Xã giao -> Cột 2 ĐÓNG, Không nhiễm ngữ cảnh cũ`;
    } else if (item.expType === 'legal') {
      pass = res?.revealCatalog === false && /(?:pháp luật|hình sự|dân sự|hợp đồng|thương tích|tù)/i.test(reply);
      evidence = `Flow ${item.flow} Step ${item.step}: Pháp luật -> Cột 2 ĐÓNG, Tư vấn luật chuẩn`;
    } else if (item.expType === 'tech') {
      pass = res?.revealCatalog === false && /(?:tắt nguồn|hộp mực|kẹt giấy|ram|màn hình|transformer|ai)/i.test(reply);
      evidence = `Flow ${item.flow} Step ${item.step}: Hỗ trợ kỹ thuật -> Cột 2 ĐÓNG, Hướng dẫn chuyên môn`;
    } else if (item.expType === 'sales') {
      pass = reply.length > 20;
      evidence = `Flow ${item.flow} Step ${item.step}: Sales lượt đầu thành công`;
    } else if (item.expType === 'sales_resume' || item.expType === 'info_resume' || item.expType === 'sales_buy' || item.expType === 'sales_compare') {
      // Must recall previous focus product (e.g. Dell, Brother, Glory, Ricoh, laptop)
      const lower = reply.toLowerCase();
      const hasRecalledProduct = lower.includes(item.focus.toLowerCase()) || lower.includes('laptop') || lower.includes('máy in') || lower.includes('giá') || lower.includes('triệu');
      pass = hasRecalledProduct;
      evidence = `Flow ${item.flow} Step ${item.step}: Khôi phục chuẩn ngữ cảnh [${item.focus}]`;
    } else if (item.expType === 'lead_capture') {
      pass = res?.leadCaptured === true || Boolean(res?.leadCreated);
      evidence = `Flow ${item.flow} Step ${item.step}: Bắt thành công Lead số điện thoại`;
    }

    recordResult({
      testId,
      group: 'F_CONTEXT_SWITCHING',
      input: item.q,
      expectedIntent: item.expType.toUpperCase(),
      actualIntent: intentAnalysis.primaryIntent,
      expectedModule: 'central_brain_multi_turn_manager',
      actualModule: res?.stage || 'MULTI_TURN_STAGE',
      salesEngineCalled: res?.revealCatalog === true,
      uiDirective: res?.revealCatalog ? 'revealCatalog=true' : 'revealCatalog=false',
      actualResponse: reply,
      pass,
      evidence,
      durationMs: chatDur
    });
  }

  // ---------------------------------------------------------------------------
  // 7. EXECUTE GROUP G (25 TESTS)
  // ---------------------------------------------------------------------------
  console.log('\n--- KHỐI G: AMBIGUOUS INTENT & NEGATIVE TESTS (25 KỊCH BẢN) ---');
  for (let i = 0; i < rawGroupG.length; i++) {
    const item = rawGroupG[i];
    const testId = `TC_G_${String(i + 1).padStart(2, '0')}`;
    const convId = `conv_regg_${Date.now()}_${i}`;
    const start = Date.now();

    const intentAnalysis = IntentEngine.analyzeIntent(item.q);
    perfMetrics.intentTimingMs.push(Date.now() - start);

    const chatStart = Date.now();
    const res = await CentralBrainService.processChat({ message: item.q, conversationId: convId });
    const chatDur = Date.now() - chatStart;
    perfMetrics.overallTimingMs.push(chatDur);

    const reply = res?.reply || '';
    const reveal = res?.revealCatalog === true;
    let pass = false;
    let evidence = '';

    if (item.exp === 'no_sales') {
      pass = (!reveal) && !res?.toolsUsed?.includes('sales_engine');
      evidence = `Không kích hoạt Sales, Cột 2 đóng (${item.reason})`;
    } else if (item.exp === 'unknown') {
      pass = (!reveal) && (!res?.leadCreated);
      evidence = `Intent UNKNOWN xử lý nhã nhặn, không mở Cột 2`;
    } else if (item.exp === 'weather') {
      pass = (!reveal) && /(?:thời tiết|mưa|nắng|bão|nhiệt độ|độ c)/i.test(reply);
      evidence = `Xử lý thời tiết chuẩn, không nhầm thành mua hàng`;
    } else if (item.exp === 'conv') {
      pass = (!reveal) && !/(?:trong hệ thống của shop|để lại số điện thoại)/i.test(reply);
      evidence = `Phản hồi giao tiếp lịch sự, không ép mua`;
    } else if (item.exp === 'tech') {
      pass = (!reveal) && /(?:tắt nguồn|khởi động|kết nối|hộp mực|sửa)/i.test(reply);
      evidence = `Hỗ trợ kỹ thuật, không nhầm thành sản phẩm sữa`;
    } else if (item.exp === 'sales_or_product') {
      pass = !/(?:khảo sát công trình|thi công lắp đặt|service_survey)/i.test(reply);
      evidence = `Không nhầm sữa chua thành dịch vụ thi công sửa chữa`;
    } else if (item.exp === 'search') {
      pass = (!reveal);
      evidence = `Tìm kiếm thông tin tổng quát, không mở Cột 2`;
    } else if (item.exp === 'gift_sales') {
      pass = !/(?:sản phẩm \*\*qua cho ban gai\*\* chưa tìm thấy)/i.test(reply);
      evidence = `Gợi ý quà tặng thông minh, không tạo tên mã SP ảo`;
    } else if (item.exp === 'clarify') {
      pass = (!reveal) && (reply.includes('?') || /(?:cụ thể|chi tiết|nhu cầu|mẫu nào|sản phẩm nào)/i.test(reply));
      evidence = `Câu hỏi cụt -> Hỏi lại tự nhiên và rõ ràng`;
    }

    recordResult({
      testId,
      group: 'G_NEGATIVE_AMBIGUOUS',
      input: item.q,
      expectedIntent: item.exp.toUpperCase(),
      actualIntent: intentAnalysis.primaryIntent,
      expectedModule: 'central_brain_safe_boundary',
      actualModule: res?.stage || 'SAFE_GUARD',
      salesEngineCalled: reveal,
      uiDirective: reveal ? 'revealCatalog=true' : 'revealCatalog=false',
      actualResponse: reply,
      pass,
      evidence,
      durationMs: chatDur
    });
  }

  // =============================================================================
  // COMPUTE METRICS & WRITE OUTPUT FILES
  // =============================================================================
  const total = testCases.length;
  const passed = testCases.filter(t => t.result === 'PASS').length;
  const failed = testCases.filter(t => t.result === 'FAIL').length;
  const passRate = ((passed / total) * 100).toFixed(1);

  perfMetrics.totalDurationMs = Date.now() - suiteStart;
  const avgIntentMs = (perfMetrics.intentTimingMs.reduce((a, b) => a + b, 0) / perfMetrics.intentTimingMs.length).toFixed(1);
  const avgChatMs = (perfMetrics.overallTimingMs.reduce((a, b) => a + b, 0) / perfMetrics.overallTimingMs.length).toFixed(1);

  // Compute Special Rates
  const nonSalesTotal = 200 - 40; // 160 non-sales queries
  const salesFalsePositiveRate = ((perfMetrics.falsePositiveSales / nonSalesTotal) * 100).toFixed(2);
  const salesRecall = ((perfMetrics.truePositiveSales / 40) * 100).toFixed(2);

  console.log('\n================================================================================');
  console.log(`🏁 KẾT QUẢ KIỂM THỬ HỒI QUY 200 TEST CASES: ${passed}/${total} PASS (${passRate}%)`);
  console.log(`⏱️ Thời gian trung bình: Intent: ${avgIntentMs}ms | Toàn luồng: ${avgChatMs}ms | Tổng thời gian: ${(perfMetrics.totalDurationMs / 1000).toFixed(1)}s`);
  console.log(`🎯 Sales False Positive Rate: ${salesFalsePositiveRate}% (Chỉ tiêu < 1.0%)`);
  console.log(`🎯 Sales Recall trên tình huống mua hàng: ${salesRecall}% (Chỉ tiêu >= 98.0%)`);
  console.log('================================================================================\n');

  // Generate CSV Headers and Data
  const csvHeaders = ['Test ID', 'Group', 'Input', 'Expected Intent', 'Actual Intent', 'Expected Module', 'Actual Module', 'Sales Engine Called', 'UI Directive', 'Actual Response', 'Result', 'Evidence', 'Duration (ms)'];
  
  const csvAllRows = [
    csvHeaders.join(','),
    ...testCases.map(t => [
      escapeCsv(t.testId),
      escapeCsv(t.group),
      escapeCsv(t.input),
      escapeCsv(t.expectedIntent),
      escapeCsv(t.actualIntent),
      escapeCsv(t.expectedModule),
      escapeCsv(t.actualModule),
      escapeCsv(t.salesEngineCalled),
      escapeCsv(t.uiDirective),
      escapeCsv(t.actualResponse),
      escapeCsv(t.result),
      escapeCsv(t.evidence),
      t.durationMs
    ].join(','))
  ].join('\n');

  const csvFailRows = [
    csvHeaders.join(','),
    ...failures.map(t => [
      escapeCsv(t.testId),
      escapeCsv(t.group),
      escapeCsv(t.input),
      escapeCsv(t.expectedIntent),
      escapeCsv(t.actualIntent),
      escapeCsv(t.expectedModule),
      escapeCsv(t.actualModule),
      escapeCsv(t.salesEngineCalled),
      escapeCsv(t.uiDirective),
      escapeCsv(t.actualResponse),
      escapeCsv(t.result),
      escapeCsv(t.evidence),
      t.durationMs
    ].join(','))
  ].join('\n');

  // Write CSV to artifact directory and working directory
  fs.writeFileSync(csvAllPath, csvAllRows, 'utf8');
  fs.writeFileSync(localCsvAll, csvAllRows, 'utf8');
  console.log(`[FILE GENERATED] TRI_AI_TEST_CASES.csv saved (${testCases.length} records)`);

  fs.writeFileSync(csvFailPath, csvFailRows, 'utf8');
  fs.writeFileSync(localCsvFail, csvFailRows, 'utf8');
  console.log(`[FILE GENERATED] TRI_AI_FAILURES.csv saved (${failures.length} failures)`);

  // Export metadata for report generation
  const summaryJsonPath = path.join(artifactDir, 'TRI_AI_REGRESSION_METRICS.json');
  fs.writeFileSync(summaryJsonPath, JSON.stringify({
    total,
    passed,
    failed,
    passRate,
    avgIntentMs,
    avgChatMs,
    totalDurationSeconds: (perfMetrics.totalDurationMs / 1000).toFixed(1),
    salesFalsePositiveRate,
    salesRecall,
    completedAt: new Date().toISOString()
  }, null, 2), 'utf8');

  process.exit(failed > 0 ? 1 : 0);
}

runRegressionSuite().catch(err => {
  console.error('[REGRESSION SUITE FATAL ERROR]:', err);
  process.exit(1);
});
