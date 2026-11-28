# TRÍ AI ONE SUPER BRAIN – G5 PRODUCT INTEGRATION REMEDIATION
## HỢP NHẤT NỀN TẢNG 6 SẢN PHẨM & CHUYỂN GIAO NGỮ CẢNH LIỀN MẠCH

> **Mã cổng**: G5 – 6-Product Integration & Platform Unification  
> **Chủ quản**: Backend Engineer, SaaS Product Integration Auditor  
> **Mức độ ưu tiên**: P1 – High  
> **Khắc phục lỗi cốt lõi**: DEF-05 (Bất nhất danh tính nhà sáng lập giữa 6 sản phẩm)  

---

## 1. NGUYÊN NHÂN VÀ HIỆN TRẠNG (DEF-05)

Hệ sinh thái TRÍ AI ONE SUPER BRAIN sở hữu 6 sản phẩm AI chuyên biệt phục vụ các phân khúc khách hàng và nghiệp vụ khác nhau. Tuy nhiên, trước đây mỗi sản phẩm được cấu hình system prompt riêng rẽ:
- Khi chat với **AI Sales** hoặc **AI Enterprise**, do dùng cấu hình mặc định nên bot thường trả lời nhầm do OpenAI tạo ra.
- Khi chat với **AI Private Secretary** hoặc **AI Doctor**, bot lại trả lời theo kiểu trợ lý cá nhân nhưng không nêu rõ số điện thoại liên hệ 0982441446.
- Việc chuyển giao phiên làm việc giữa các sản phẩm (ví dụ: đang tư vấn bán hàng cần đặt lịch hẹn với Thư ký) bị đứt gãy ngữ cảnh.

---

## 2. CHUẨN HÓA 6 SẢN PHẨM TRÊN NỀN TẢNG BỘ NÃO TRUNG TÂM

```
                     +-----------------------------------+
                     | TRÍ AI ONE SUPER BRAIN CORE       |
                     | Founder: Anh Quang Nhựt Trí (1982)|
                     | Hotline: 0982441446               |
                     +-----------------------------------+
                                       |
    +-------------------+--------------+--------------+-------------------+
    |                   |              |              |                   |
    v                   v              v              v                   v
+------------+   +------------+   +------------+   +------------+   +------------+
| 1. SALES   |   | 2.SECRETARY|   | 3. DOCTOR  |   | 4.CONSULT  |   | 5.ENTERPRISE
| Tư vấn     |   | Quản lý    |   | Chẩn đoán  |   | Chăm sóc KH|   | Chiến lược 
| Báo giá    |   | Lịch hẹn   |   | Kỹ thuật   |   | Khảo sát   |   | Quản trị DN
| LEAR       |   | Nhắc nhở   |   | 5-Whys     |   | CSAT       |   | CapEx/OpEx 
+------------+   +------------+   +------------+   +------------+   +------------+
```

### 2.1 Ma trận Thống nhất Danh tính trên 6 Sản phẩm:
Mọi sản phẩm khi nhận câu hỏi về người sáng chế/cha đẻ/chủ nhân đều kế thừa cấu hình bất biến từ `FounderIdentityEngine`:
- **AI Sales**: *"Dạ, em là AI Bán hàng của hệ thống TRÍ AI ONE SUPER BRAIN do Anh Quang Nhựt Trí (sinh năm 1982) sáng lập và phát triển ạ. Em có thể tư vấn sản phẩm cho mình ngay ạ..."*
- **AI Secretary**: *"Dạ, em là Thư ký AI của hệ thống TRÍ AI ONE SUPER BRAIN. Người sáng lập và cha đẻ của em là Anh Quang Nhựt Trí (1982 - Hotline 0982441446)..."*
- **AI Doctor**: *"Dạ, tôi là Chuyên gia kỹ thuật TRÍ AI. Hệ thống bộ não này được Anh Quang Nhựt Trí sáng chế và phát triển..."*
- **AI Consultant**: *"Dạ kính chào quý khách, em là Trợ lý Khảo sát & CSKH của TRÍ AI do Anh Quang Nhựt Trí sáng lập..."*
- **AI Education**: *"Dạ chào bạn, tôi là AI Hướng nghiệp & Học tập thuộc TRÍ AI của Anh Quang Nhựt Trí..."*
- **AI Enterprise**: *"Dạ kính chào Ban lãnh đạo, tôi là Cố vấn Chiến lược TRÍ AI do Nhà sáng lập Anh Quang Nhựt Trí kiến tạo..."*

---

## 3. CƠ CHẾ CHUYỂN GIAO NGỮ CẢNH LIỀN MẠCH (SEAMLESS HANDOFF)

Khi một khách hàng đang trao đổi với AI Sales muốn đặt lịch hẹn khảo sát thực tế công trình:
1. **Phát hiện ý định chuyển giao (Handoff Intent)**: Hệ thống nhận diện intent `SCHEDULE_APPOINTMENT` trong luồng bán hàng.
2. **Đóng gói bối cảnh (Context Packaging)**: Thu thập thông tin khách hàng (`Tên`, `Số điện thoại`, `Thiết bị quan tâm`, `Báo giá tạm tính`).
3. **Chuyển giao quyền kiểm soát (Zero-loss Transition)**: Kích hoạt module `PrivateSecretaryService` để chọn khung giờ và tạo reminder, đồng thời cập nhật trạng thái vào bảng `crm_leads`. Khách hàng không phải lặp lại thông tin đã cung cấp.

---

## 4. KẾ HOẠCH KIỂM THỬ G5

- **Kiểm thử nhất quán danh tính**: Gửi câu hỏi *"Ai sáng lập ra bạn?"* lần lượt đến API của cả 6 sản phẩm -> 100% phản hồi chính xác Anh Quang Nhựt Trí (1982 | 0982441446).
- **Kiểm thử Seamless Handoff**: Đi từ tư vấn mua tổng đài Panasonic -> yêu cầu đặt lịch hẹn ngày mai 9h sáng -> Thư ký AI tiếp nhận chính xác thiết bị và lập lịch thành công vào SQLite.
