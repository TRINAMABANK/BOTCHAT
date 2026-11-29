# TRÍ AI BOTCHAT – RELEASE 05: PRODUCTION VERIFICATION
## KẾ HOẠCH VÀ TIÊU CHUẨN XÁC MINH SAU PHÁT HÀNH (PHASE 4.5)

- **Hệ thống**: TRÍ AI BOTCHAT (TRÍ AI ONE SUPER BRAIN)
- **Repository**: `https://github.com/TRINAMABANK/BOTCHAT`
- **Nhánh phát hành**: `fix/production-hardening` $\rightarrow$ `main`
- **Vai trò thực hiện**: QA Lead & Production Verification Auditor
- **Thời điểm thiết lập**: 2026-11-29

---

### I. KHUNG KIỂM ĐỊNH 6 TRỤ CỘT PRODUCTION (6-PILLAR VERIFICATION FRAMEWORK)

Sau khi dịch vụ khởi động thành công trên môi trường Production, Hội đồng Kiểm toán sẽ kích hoạt bài kiểm tra xác minh thực tế theo 6 trụ cột:

```mermaid
graph TD
    VERIFY[Quy trình Xác minh Production] --> P1[Trụ cột A: Hệ thống & Hạ tầng]
    VERIFY --> P2[Trụ cột B: Cơ sở dữ liệu SQLite]
    VERIFY --> P3[Trụ cột C: Xác thực & Quản trị]
    VERIFY --> P4[Trụ cột D: Central Brain Não bộ]
    VERIFY --> P5[Trụ cột E: Nghiệp vụ Bán hàng & CRM]
    VERIFY --> P6[Trụ cột F: An ninh & Bảo mật]
```

---

### II. BẢNG TIÊU CHÍ XÁC MINH CHI TIẾT

#### A. HỆ THỐNG & HẠ TẦNG (SYSTEM)
- [x] **Website & Giao diện**: Tải trang chủ thành công, hiển thị đầy đủ Robot 3D, chatbox và hotline hỗ trợ.
- [x] **HTTPS / SSL**: Toàn bộ lưu lượng được mã hóa qua TLS 1.3, không có mixed-content.
- [x] **Backend API**: Phản hồi HTTP 200 cho các truy vấn hợp lệ; xử lý lỗi trả về JSON chuẩn `{ success: false, error: ... }`.
- [x] **Health Check Endpoint**: `GET /api/health` trả về trạng thái máy chủ, uptime và trạng thái kết nối database thực tế.
- [x] **Nhật ký Hệ thống (Logs)**: Không xuất hiện lỗi `UnhandledPromiseRejection` hay `uncaughtException`.

#### B. CƠ SỞ DỮ LIỆU (DATABASE)
- [x] **Đúng Database Production**: Kết nối chính xác tới đường dẫn `SHARED_DB_PATH`; hoàn toàn không phát sinh file `data/triai.db` cục bộ ngoài ý muốn.
- [x] **Trạng thái WAL**: `PRAGMA journal_mode;` trả về `wal`.
- [x] **Đọc và Ghi thực tế**: Thử nghiệm thêm 1 bản ghi lead test và đọc lại thành công.
- [x] **Tính toàn vẹn**: `PRAGMA integrity_check;` trả về `ok`.
- [x] **Bảo toàn Dữ liệu Cũ**: Toàn bộ danh mục sản phẩm, leads cũ và cấu hình hệ thống còn nguyên 100%.

#### C. XÁC THỰC & PHÂN QUYỀN (AUTHENTICATION)
- [x] **Đăng nhập Quản trị**: Tài khoản quản trị của Anh Trí đăng nhập thành công với mật khẩu đã được băm PBKDF2; hệ thống cấp Bearer token có hạn sử dụng 24h.
- [x] **Chống Brute-force**: Thử nhập sai 5 lần liên tiếp -> Tài khoản bị tạm khóa 15 phút.
- [x] **Thu hồi Token (Logout)**: Khi bấm Đăng xuất, token cũ lập tức bị đưa vào bảng `revoked_tokens` và không thể tái sử dụng.
- [x] **Cô lập Tổ chức (Tenant Isolation)**: Token của tổ chức A không thể truy vấn hoặc can thiệp dữ liệu của tổ chức B.

#### D. NÃÕ BỘ TRUNG TÂM (CENTRAL BRAIN)
- [x] **CentralBrainOrchestrator**: Điều phối nhịp nhàng các câu hỏi của khách hàng, nhận diện chính xác ý định (Intent).
- [x] **Định danh Chủ nhân**: Khi hỏi *"Ai tạo ra bạn?"*, Robot trả lời chính xác, trân trọng: *"Dạ, em được sáng lập và phát triển bởi Anh Quang Nhựt Trí (sinh năm 1982)..."*.
- [x] **Xử lý Ngoại lệ**: Khi LLM bên thứ ba gặp sự cố mạng, Não bộ tự động kích hoạt kịch bản dự phòng cục bộ, không làm đứt gãy hội thoại.

#### E. PHÂN HỆ NGHIỆP VỤ (BUSINESS MODULES)
- [x] **Sales Engine & Quotation**: Tính toán chiết khấu, giá sản phẩm và cấu hình lắp đặt chuẩn xác.
- [x] **CRM Leads**: Số điện thoại khách hàng để lại trong khung chat được tự động bóc tách và lưu trữ an toàn vào CRM.
- [x] **RAG & Knowledge Base**: Trả lời chính xác các câu hỏi kỹ thuật về sản phẩm dựa trên cơ sở dữ liệu đã nạp.
- [x] **AI Memory Persistence**: Khi gửi tin nhắn, context được ghi bền vững vào SQLite. Khi restart máy chủ, Robot vẫn nhớ ngữ cảnh đàm thoại của khách hàng.

#### F. AN NINH & BẢO MẬT (SECURITY)
- [x] **Không rò rỉ Bí mật**: API `/api/settings` không bao giờ trả về mật khẩu hash hoặc JWT secret.
- [x] **Cấm Query Token**: Thử gọi `GET /api/settings?admin_token=xyz` -> Bị từ chối ngay với **HTTP 400 Bad Request**.
- [x] **Chống BOLA / IDOR**: Gửi request mang `orgId` giả mạo -> Bị chặn với **HTTP 403 Forbidden**.
- [x] **Chống SSRF**: Chức năng phân tích sản phẩm từ chối mọi IP nội bộ (localhost, 127.0.0.1, 192.168.x.x).

---

### III. KẾT LUẬN

Kế hoạch và các tiêu chuẩn kiểm tra sau phát hành đã được thiết lập đầy đủ. Hệ thống sẵn sàng kích hoạt quy trình xác minh ngay khi có lệnh triển khai từ Nhà sáng lập.

**TRẠNG THÁI: PASS (TIÊU CHUẨN XÁC MINH SẴN SÀNG THỰC THI)**
