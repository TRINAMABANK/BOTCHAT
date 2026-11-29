# TRÍ AI BOTCHAT – 03 SECURITY AUDIT
## BÁO CÁO KIỂM TOÁN BẢO MẬT XÁC THỰC, PHÂN QUYỀN & CÔ LẬP ĐA THUÊ BAO (WARNING 02 & WARNING 03)

- **Hạng mục**: WARNING 02 (ADMIN AUTHENTICATION & SECRET MANAGEMENT) & WARNING 03 (TOKEN SECURITY & API ACCESS CONTROL)
- **Mức độ nghiêm trọng**: CRITICAL – P0
- **Trạng thái**: **PASS (100% ĐẠT NGHIỆM THU)**
- **Commit SHA khắc phục**:
  - `45ceece`: `fix(auth): Remediate Warning 02 - PBKDF2 hashing, secret management, brute-force lockout, audit logs, and token revocation`
  - `ff4941a`: `fix(security): Remediate Warning 03 - Eliminate query parameter token authentication, enforce Bearer header, and harden tenant isolation`
- **File trọng tâm**:
  - `server/services/authService.js`
  - `server/middleware/authMiddleware.js`
  - `server/index.js`
  - `server/db.js`
  - `server/migrations/schema_phase_auth_security.js`
  - `src/components/OwnerDashboard.jsx`
  - `tests/test_warning_02_admin_security.js`
  - `tests/test_warning_03_token_security.js`
- **Người thực hiện**: Application Security Engineer, Tech Lead & QA Lead

---

### I. ĐÁNH GIÁ HIỆN TRẠNG BẢO MẬT BAN ĐẦU (AS-IS VULNERABILITIES)

#### 1. Lỗ hổng Mật khẩu mặc định và Plaintext (Warning 02)
- Trong `server/db.js` (dòng defaultSettings cũ), cấu hình mặc định chứa trực tiếp:
  ```javascript
  { key: 'admin_username', value: 'Admin' },
  { key: 'admin_password', value: '0982441446' }
  ```
- Mật khẩu lưu dạng plaintext, nguy cơ lộ thông tin đăng nhập tối cao nếu file SQLite bị đọc.
- Thiếu cơ chế giới hạn số lần đăng nhập sai (Brute-force vulnerability).
- Thiếu ghi nhận nhật ký kiểm toán (Audit Trail) cho các phiên đăng nhập quản trị và đổi mật khẩu.
- Không có cơ chế thu hồi token (Token Revocation / Blacklist) khi đăng xuất hoặc đổi mật khẩu.

#### 2. Lỗ hổng Truyền Token qua Query Parameter (Warning 03)
- Middleware xác thực cũ trong `server/middleware/authMiddleware.js` chấp nhận token từ query string:
  ```javascript
  const token = req.headers.authorization?.replace('Bearer ', '') || req.query.admin_token;
  ```
- **Rủi ro rò rỉ Token**:
  - Lưu trữ vĩnh viễn trong Browser History và Bookmark của người dùng.
  - Ghi nhận rõ ràng trên Access Logs của Nginx / Reverse Proxy / CDN / Cloudflare.
  - Rò rỉ qua header `Referer` khi chuyển hướng tới dịch vụ bên thứ ba.
  - Ghi nhận trong các hệ thống giám sát APM (Datadog, New Relic) và analytics.

#### 3. Lỗ hổng Cô lập Đa thuê bao (BOLA / Broken Object Level Authorization)
- Trước khắc phục, một số API cho phép client truyền `orgId` tùy ý trong body/params mà không đối chiếu với `orgId` được mã hóa trong JWT token của phiên làm việc, dẫn đến nguy cơ truy cập chéo dữ liệu giữa các doanh nghiệp khách hàng SaaS (Horizontal Privilege Escalation).

---

### II. GIẢI PHÁP KỸ THUẬT & KIẾN TRÚC BẢO MẬT ĐÃ TRIỂN KHAI (TO-BE)

```mermaid
sequenceDiagram
    autonumber
    actor Client as Frontend Client (Admin / User)
    participant MW as authMiddleware.js
    participant AS as authService.js
    participant DB as SQLite WAL (auth tables)
    participant API as Protected Endpoints

    Client->>MW: Request (Headers: Authorization: Bearer <token>)
    Note over MW: Kiểm tra URL query: cấm ?admin_token & ?token (HTTP 400 nếu vi phạm)
    MW->>AS: verifyToken(token)
    AS->>DB: Check revoked_tokens blacklist
    DB-->>AS: Token valid & Not revoked
    AS-->>MW: Decoded payload (userId, role, orgId)
    MW->>MW: Enforce Tenant Isolation (req.orgId === token.orgId)
    MW->>API: Next() - Cho phép xử lý nghiệp vụ
    API-->>Client: HTTP 200 OK (Chỉ trả dữ liệu an toàn, không lộ Secret/Hash)
```

#### 1. Xử lý Warning 02: Xác thực Quản trị & Quản lý Bí mật
- **Băm mật khẩu tiêu chuẩn PBKDF2**:
  - Sử dụng module `crypto` tiêu chuẩn của Node.js: `pbkdf2Sync(password, salt, 10000, 64, 'sha512')`.
  - Định dạng lưu trữ: `pbkdf2:10000:<salt_hex>:<hash_hex>`.
  - Tự động di chuyển (auto-migration) mượt mà cho tài khoản hiện hữu sang dạng hash an toàn mà không làm mất tài khoản quản trị của Anh Trí.
  - Thiết lập cờ `admin_must_change_password: '1'` cho tài khoản khởi tạo để yêu cầu đổi mật khẩu.
- **Bảo mật JWT Secret**:
  - Không hardcode bí mật trong mã nguồn.
  - Trong môi trường `production`, `process.env.JWT_SECRET` bắt buộc phải được khai báo với độ dài tối thiểu 32 ký tự. Nếu thiếu hoặc yếu, hệ thống dừng khởi động ngay lập tức (Fail-Fast).
- **Chống Brute-force & Khóa tài khoản tạm thời**:
  - Bảng `auth_login_attempts`: Ghi nhận IP, định danh tài khoản, thời gian thử.
  - Khóa tài khoản 15 phút nếu nhập sai quá 5 lần liên tiếp trong cửa sổ 15 phút.
  - Tự động xóa lịch sử vi phạm khi đăng nhập thành công.
- **Audit Logging Toàn diện**:
  - Bảng `auth_audit_logs`: Lưu vết `event_type` (`LOGIN_SUCCESS`, `LOGIN_FAILURE`, `PASSWORD_CHANGED`, `LOGOUT`), `user_id`, `ip_address`, `user_agent`, `timestamp`, `details`.
- **Thu hồi phiên đăng nhập (Token Revocation)**:
  - Bảng `revoked_tokens`: Lưu trữ token jti/signature cùng thời hạn hết hạn (`expires_at`).
  - Hỗ trợ endpoint `/api/auth/logout` và tự động thu hồi toàn bộ token cũ khi người dùng đổi mật khẩu thành công.
- **Độ phức tạp mật khẩu**:
  - Bắt buộc mật khẩu mới có độ dài tối thiểu 8 ký tự, không được trùng với mật khẩu cũ.

#### 2. Xử lý Warning 03: Loại bỏ Query Parameter Token & Bảo vệ Đa thuê bao
- **Loại bỏ triệt để Query Parameter Token**:
  - `authMiddleware.js` kiểm tra trực tiếp `req.query.admin_token` và `req.query.token`.
  - Nếu phát hiện token trong URL: **Từ chối ngay lập tức với HTTP 400 Bad Request**:
    ```json
    {
      "error": "Query parameter token authentication is deprecated and forbidden for security reasons. Use Authorization: Bearer <token> header."
    }
    ```
- **Chuẩn hóa Header Xác thực**:
  - Chỉ chấp nhận header chuẩn RFC 6750: `Authorization: Bearer <jwt_token>`.
- **Bảo vệ BOLA & Cô lập Đa thuê bao (Tenant Isolation)**:
  - Token JWT chứa `orgId` được ký điện tử.
  - Middleware tự động gán `req.orgId = token.orgId`.
  - Nếu request chứa tham số tổ chức ngoại lai (`req.headers['x-tenant-id']`, `req.query.orgId`, `req.body.orgId`) khác với token mà không phải vai trò `superadmin`, middleware chặn ngay với **HTTP 403 Forbidden** (`Tenant isolation violation: Access denied to foreign organization`).
- **Nâng cấp Frontend Client**:
  - Cập nhật toàn bộ các cuộc gọi API trong `src/components/OwnerDashboard.jsx` sang hàm chuẩn `authFetch(url, options)`.
  - Tự động đính kèm `Authorization: Bearer ${token}` trong header.
  - Đảm bảo không còn bất kỳ URL nào gắn kèm `?admin_token=`.
  - Gọi API `/api/auth/logout` để thu hồi token ở server khi đăng xuất.

---

### III. BẰNG CHỨNG KIỂM THỬ THỰC TẾ (TEST EVIDENCE)

#### 1. Kiểm thử Warning 02: `tests/test_warning_02_admin_security.js`
Kết quả chạy thực tế: **7/7 PASS (100%)**
- **W02-1 [PASS]**: PBKDF2 password hashing & verification an toàn (hash định dạng `pbkdf2:10000:...`, verify đúng password trả về true, sai trả về false).
- **W02-2 [PASS]**: Production JWT Secret enforcement (Dừng khởi động với lỗi rõ ràng nếu thiếu hoặc ngắn hơn 32 ký tự).
- **W02-3 [PASS]**: Brute-force lockout cơ chế 5 lần sai (Khóa 15 phút, từ chối lần thứ 6 với thông báo khóa tài khoản).
- **W02-4 [PASS]**: Audit logging ghi nhận đầy đủ sự kiện vào bảng `auth_audit_logs`.
- **W02-5 [PASS]**: Token revocation hoạt động chính xác (Token bị thu hồi không thể xác thực).
- **W02-6 [PASS]**: Đổi mật khẩu thành công và tự động thu hồi token cũ.
- **W02-7 [PASS]**: Mật khẩu plaintext trong database được tự động hash thành PBKDF2 khi khởi động.

#### 2. Kiểm thử Warning 03: `tests/test_warning_03_token_security.js`
Kết quả chạy thực tế: **8/8 PASS (100%)**
- **W03-1 [PASS]**: Chặn query parameter `?admin_token=...` với HTTP 400 Bad Request.
- **W03-2 [PASS]**: Chặn query parameter `?token=...` với HTTP 400 Bad Request.
- **W03-3 [PASS]**: Chấp nhận header `Authorization: Bearer <valid_token>` với HTTP 200 OK.
- **W03-4 [PASS]**: Từ chối token giả mạo/không hợp lệ với HTTP 401 Unauthorized.
- **W03-5 [PASS]**: Từ chối token đã bị thu hồi (Revoked Token) với HTTP 401 Unauthorized.
- **W03-6 [PASS]**: Cô lập tổ chức (Tenant Isolation): Token `org_a` truy cập `org_a` thành công HTTP 200.
- **W03-7 [PASS]**: Chống BOLA/IDOR: Token `org_a` cố tình truyền `orgId: 'org_b'` bị chặn ngay với HTTP 403 Forbidden.
- **W03-8 [PASS]**: Kiểm tra mã nguồn Frontend `OwnerDashboard.jsx` xác nhận 100% không còn `admin_token` trong URL.

---

### IV. BẢNG TỔNG KẾT TUÂN THỦ BẢO MẬT (COMPLIANCE MATRIX)

| Tiêu chuẩn bảo mật (OWASP Top 10) | Hiện trạng cũ | Trạng thái sau khắc phục | Bằng chứng kiểm thử |
| :--- | :--- | :--- | :--- |
| **A01: Broken Access Control** | Token query param, nguy cơ BOLA | Bắt buộc Bearer, chặn query token, cô lập OrgId | W03-1, W03-2, W03-7 PASS |
| **A02: Cryptographic Failures** | Plaintext password, hardcoded secret | PBKDF2 10k iterations, SHA-512, JWT 32+ bytes | W02-1, W02-2, W02-7 PASS |
| **A07: Identification & Auth Failures** | Không rate limit, không lockout | Khóa 15 phút sau 5 lần sai, thu hồi token khi logout | W02-3, W02-5, W02-6 PASS |
| **A09: Security Logging & Monitoring Failures** | Không có nhật ký xác thực | Bảng `auth_audit_logs` ghi vết đầy đủ IP, User, Event | W02-4 PASS |

---

### V. KẾT LUẬN & TRẠNG THÁI CUỐI

Cả hai cảnh báo kỹ thuật nghiêm trọng **WARNING 02** và **WARNING 03** đã được khắc phục hoàn toàn ở cấp độ mã nguồn, kiến trúc cơ sở dữ liệu và giao diện người dùng. Không phát sinh rủi ro phá vỡ tính tương thích ngược, toàn bộ dữ liệu tài khoản quản trị của Anh Trí được bảo toàn tuyệt đối.

**TRẠNG THÁI CHÍNH THỨC: PASS (SẴN SÀNG TRIỂN KHAI PRODUCTION SAU KHI ĐƯỢC ANH TRÍ PHÊ DUYỆT)**
