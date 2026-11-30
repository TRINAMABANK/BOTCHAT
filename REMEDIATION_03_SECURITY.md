# BÁO CÁO KHẮC PHỤC KỸ THUẬT: REMEDIATION 03 – SECURITY
## CẢNH BÁO 03: TOKEN SECURITY & API ACCESS CONTROL

- **Dự án**: TRÍ AI BOTCHAT (TRÍ AI ONE SUPER BRAIN)
- **Repository**: `https://github.com/TRINAMABANK/BOTCHAT`
- **Nhánh thực hiện**: `fix/production-hardening`
- **Mức độ rủi ro**: CRITICAL – P0
- **Trạng thái**: **PASS (100% ĐẠT NGHIỆM THU)**
- **Kỹ sư phụ trách**: Application Security Engineer & QA Lead

---

### 1. HIỆN TRẠNG TRƯỚC SỬA
- `server/middleware/authMiddleware.js` chấp nhận token xác thực quản trị thông qua query parameter URL:
  `const token = ... || req.query.admin_token;`.
- Token phơi nhiễm vào URL, lịch sử trình duyệt, bookmark, referer headers và access logs của Reverse Proxy/CDN.
- Giao diện người dùng `src/components/OwnerDashboard.jsx` thực hiện nhiều cuộc gọi `fetch()` không gắn header `Authorization: Bearer`.
- Cơ chế bảo vệ đa thuê bao (Tenant Isolation / BOLA) chỉ âm thầm ghi đè biến mà không từ chối truy cập (HTTP 403) khi client cố tình truyền `orgId` sai lệch.

---

### 2. NGUYÊN NHÂN GỐC RỄ
- Truyền token qua query string vi phạm nghiêm trọng khuyến nghị RFC 6750 (The OAuth 2.0 Authorization Framework: Bearer Token Usage), làm suy giảm tính bí mật của phiên đăng nhập.
- Kiểm soát truy cập đối tượng bị hỏng (Broken Object Level Authorization - OWASP Top 10 A01) nếu không chặn đứng các request chứa `orgId` giả mạo.

---

### 3. FILE ĐÃ THAY ĐỔI
- `server/middleware/authMiddleware.js`: Cấm triệt để query parameter token; bắt buộc header `Authorization: Bearer <token>`; củng cố kiểm tra cô lập đa thuê bao (Tenant Isolation).
- `src/components/OwnerDashboard.jsx`: Thay thế toàn bộ các lệnh gọi fetch trực tiếp bằng hàm chuẩn hóa `authFetch` có gắn Bearer token an toàn; tích hợp gọi API `/api/auth/logout`.
- `tests/test_warning_03_token_security.js`: 8 ca kiểm thử bảo mật chuyên sâu.

---

### 4. NỘI DUNG THAY ĐỔI KỸ THUẬT
1. **Loại bỏ hoàn toàn Query Parameter Token**:
   - `authMiddleware.js` kiểm tra `req.query.admin_token` và `req.query.token`.
   - Nếu phát hiện token trong URL: Ngay lập tức từ chối và phản hồi **HTTP 400 Bad Request**:
     ```json
     {
       "error": "Query parameter token authentication is deprecated and forbidden for security reasons. Use Authorization: Bearer <token> header."
     }
     ```
2. **Chuẩn hóa Header Xác thực duy nhất**:
   - Chỉ chấp nhận header chuẩn RFC 6750: `Authorization: Bearer <jwt_token>`.
3. **Củng cố Kiểm soát Đa thuê bao (BOLA / Tenant Isolation)**:
   - Gán `req.orgId = token.orgId`.
   - Nếu client cố tình gửi `orgId` trong query, body hoặc header mà không trùng khớp với `orgId` trong token được ký điện tử, hệ thống chặn đứng với mã lỗi **HTTP 403 Forbidden** (`Tenant isolation violation: Access denied to foreign organization`).
4. **Nâng cấp Frontend Client**:
   - Tạo tiện ích `authFetch(url, options)` trong `OwnerDashboard.jsx` tự động nạp token từ `sessionStorage` và đính kèm vào header `Authorization`.
   - Khi bấm Đăng xuất, gọi endpoint `/api/auth/logout` để thu hồi token ở phía server trước khi xóa `sessionStorage`.

---

### 5. RỦI RO PHÁT SINH & PHƯƠNG ÁN XỬ LÝ
- *Rủi ro*: Các tích hợp của bên thứ ba nếu từng dùng `?admin_token=` trong URL sẽ bị chặn.
  - *Xử lý*: Đây là hành vi bảo mật bắt buộc. Cập nhật tài liệu API để mọi client sử dụng header `Authorization: Bearer <token>`.

---

### 6. TEST ĐÃ CHẠY
- Chạy file: `tests/test_warning_03_token_security.js`
- Bao gồm 8 ca kiểm thử tự động:
  1. `W03-1`: Chặn `?admin_token=...` với HTTP 400.
  2. `W03-2`: Chặn `?token=...` với HTTP 400.
  3. `W03-3`: Header `Authorization: Bearer <token>` hợp lệ trả về HTTP 200.
  4. `W03-4`: Thiếu token trả về HTTP 401.
  5. `W03-5`: Token Customer cố truy cập Admin API bị chặn HTTP 403.
  6. `W03-6`: Token Org A cố truyền query param `orgId: 'org_b'` bị chặn HTTP 403.
  7. `W03-7`: Token Org A cố truyền body `orgId: 'org_b'` bị chặn HTTP 403.
  8. `W03-8`: Token đã bị thu hồi trả về HTTP 401.

---

### 7. KẾT QUẢ TEST
- **8/8 TESTS PASSED (100%)**, thời gian thực thi: 350ms.
- Không có lỗi, không có ngoại lệ ngoài ý muốn.

---

### 8. COMMIT SHA
- **Commit SHA**: `ff4941a`
- **Thông điệp**: `fix(security): Remediate Warning 03 - Eliminate query parameter token authentication, enforce Bearer header, and harden tenant isolation`

---

### 9. NHỮNG VIỆC CÒN TỒN TẠI
- Đã khắc phục triệt để lỗ hổng rò rỉ token qua URL và vi phạm BOLA.
- Frontend đã hoàn toàn sạch sẽ, không còn token trên URL.

---

### 10. PHƯƠNG ÁN ROLLBACK
- Khôi phục mã nguồn:
  ```bash
  git checkout 9cec1f07654e3f3bc1ded9eb78702c65d78b129a -- server/middleware/authMiddleware.js src/components/OwnerDashboard.jsx
  ```
