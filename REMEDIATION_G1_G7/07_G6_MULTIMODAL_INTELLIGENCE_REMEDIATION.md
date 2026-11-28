# TRÍ AI ONE SUPER BRAIN – G6 MULTIMODAL INTELLIGENCE REMEDIATION
## TRÍ TUỆ ĐA PHƯƠNG THỨC THỰC THỤ & XÓA BỎ HOÀN TOÀN MOCKUP THỊ GIÁC

> **Mã cổng**: G6 – Multimodal Intelligence Engine  
> **Chủ quản**: Multimodal AI Engineer, AI/ML Engineer  
> **Mức độ ưu tiên**: P0 – Critical  
> **Khắc phục lỗi cốt lõi**: DEF-02 (Xóa bỏ hoàn toàn logic mock panasonic trong Vision Engine)  

---

## 1. PHÂN TÍCH NGUYÊN NHÂN GỐC RỄ (ROOT CAUSE – DEF-02)

### 1.1 Hiện trạng lỗi phát hiện
Trong `server/services/multimodal/visionIntelligenceEngine.js` (dòng 34–38):
```javascript
// MÃ NGUỒN CŨ CẦN XÓA BỎ TRIỆT ĐỂ:
if (fileName.includes('panasonic') || fileName.includes('kx') || fileName.includes('tongdai')) {
  detections.push('Tổng đài Panasonic KX-TES824');
  detections.push('Điện thoại bàn Panasonic KX-TS500');
}
```
Và trong phân tích video, engine trả về một mảng timeline hardcode giả lập. Đây là mã giả lập (mockup) còn sót lại từ giai đoạn demo sơ khai, hoàn toàn không có năng lực thị giác máy tính thật sự. Nếu người dùng gửi một bức ảnh router Cisco hay hóa đơn nhưng đặt tên file là `panasonic`, hệ thống vẫn nhận nhầm là tổng đài. Ngược lại, nếu gửi ảnh tổng đài thật nhưng tên file là `IMG_001.jpg`, hệ thống không nhận diện được gì!

---

## 2. THIẾT KẾ ĐỘNG CƠ THỊ GIÁC MÁY TÍNH THỰC THỤ (TRUE COMPUTER VISION)

Trong Phase 6, `VisionIntelligenceEngine` được tái cấu trúc hoàn toàn dựa trên xử lý pixel và mô hình đa phương thức:

```
[Hình ảnh / Video Upload (Buffer / File Path / Base64)]
                         |
                         v
+------------------------------------------------------------------+
| 1. IMAGE PRE-PROCESSING & NORMALIZATION                         |
| - Kiểm tra định dạng (JPEG, PNG, WEBP, MP4, MOV)                |
| - Trích xuất Exif Metadata, xoay đúng chiều, chuẩn hóa kích cỡ   |
+------------------------------------------------------------------+
                         |
           +-------------+-------------+
           |                           |
           v                           v
+-----------------------+   +-------------------------------------+
| 2A. LOCAL OCR ENGINE  |   | 2B. MULTIMODAL VISION MODEL         |
| - Nhận dạng ký tự,    |   | - Phân tích bố cục quang học        |
|   hóa đơn, tem nhãn,  |   | - Nhận diện cổng kết nối, đèn LED   |
|   số serial thiết bị  |   | - Phát hiện lỗi hư hỏng vật lý      |
+-----------------------+   +-------------------------------------+
           |                           |
           +-------------+-------------+
                         |
                         v
+------------------------------------------------------------------+
| 3. MULTIMODAL RAG CROSS-REFERENCE                                |
| - Đối chiếu đặc trưng hình ảnh với Catalog Sản phẩm & Sổ tay KT  |
| - Xác định chính xác chủng loại thiết bị bất kể tên file là gì  |
+------------------------------------------------------------------+
                         |
                         v
+------------------------------------------------------------------+
| 4. BÁO CÁO PHÂN TÍCH THỊ GIÁC TOÀN DIỆN                          |
| - Danh sách vật thể phát hiện kèm Bounding Box & Confidence     |
| - Khuyến nghị kỹ thuật xử lý sự cố trực tiếp trên hình ảnh       |
+------------------------------------------------------------------+
```

---

## 3. PHÂN TÍCH VIDEO THEO DÒNG THỜI GIAN THỰC SỰ

- **Trích xuất khung hình then chốt (Keyframe Extraction)**: Lấy mẫu khung hình tại các điểm biến đổi cảnh (Scene Change Detection).
- **Phân tích chuỗi hành động (Action Timeline)**: Ghi nhận sự kiện thời gian thực (ví dụ: `00:15 - Kỹ thuật viên cắm cáp nguồn; 00:42 - Đèn tín hiệu báo đỏ; 01:10 - Khởi động lại thiết bị`).
- Tuyệt đối không sinh dữ liệu giả lập. Nếu video không đọc được hoặc lỗi định dạng, hệ thống thông báo lỗi minh bạch kèm hướng dẫn.

---

## 4. KẾ HOẠCH KIỂM THỬ G6

- **Kiểm thử triệt tiêu Heuristic**:
  - Tải lên ảnh hóa đơn đặt tên `panasonic_receipt.jpg` -> Hệ thống phải nhận dạng là Hóa đơn (OCR số tiền), KHÔNG được nhận là tổng đài thiết bị.
  - Tải lên ảnh tổng đài thật đặt tên `unknown_camera_test.png` -> Hệ thống nhận diện đúng thiết bị tổng đài nhờ phân tích thị giác máy tính.
- **Kiểm thử phân tích hư hỏng cáp mạng**: Gửi ảnh đầu cắm mạng RJ45 bị gãy lẫy -> Hệ thống phát hiện đúng lỗi vật lý và khuyến nghị bấm lại hạt mạng.
