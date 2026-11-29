# TRÍ AI BOTCHAT – WARNING 02 REMEDIATION REPORT
## ADMIN AUTHENTICATION & SECRET MANAGEMENT HARDENING

- **Mã cảnh báo**: WARNING 02
- **Mức độ nghiêm trọng**: CRITICAL – P0
- **Trạng thái**: RESOLVED & VERIFIED 100%
- **Branch**: `remediation/warning-01-05-hardening`
- **File trọng tâm**: `server/db.js`, `server/services/authService.js`, `server/migrations/schema_phase_auth_security.js`, `server/index.js`, `tests/test_warning_02_admin_security.js`

---

### 1. VẤN ĐỀ BAN ĐẦU & NGUYÊN NHÂN GỐC RỄ
- **Vấn đề**:
  1. File `server/db.js` tự động seed mật khẩu mặc định plaintext `admin_password = 0982441446` vào bảng `bot_settings`.
  2. Thiếu cơ chế giới hạn số lần thử mật khẩu (Brute-force protection), cho phép tấn công dò mật khẩu không giới hạn.
  3. Thiếu nhật ký kiểm toán (Audit Log) các hành vi đăng nhập và đổi mật khẩu.
  4. Thiếu cơ chế thu hồi token (Token Revocation/Blacklist) khi đăng xuất hoặc đổi mật khẩu.
- **Rủi ro**: Lộ thông tin đăng nhập, bị chiếm quyền điều khiển tài khoản Admin trong môi trường Production.
- **Nguyên nhân**: Thiết lập khởi tạo ban đầu tiện ích cho môi trường dev nhưng chưa đạt chuẩn bảo mật x509 / OWASP ASVS Level 2.

---

### 2. PHƯƠNG ÁN SỬA ĐỔI KỸ THUẬT
1. **Loại bỏ mật khẩu Plaintext mặc định**:
   - Xóa bỏ hoàn toàn giá trị `0982441446` trong mảng `defaultSettings` của `server/db.js`.
   - Nếu khởi tạo mới tài khoản quản trị, tự động băm mật khẩu bằng thuật toán **PBKDF2-SHA512** (100.000 vòng lặp, salt 16-byte ngẫu nhiên) và gắn cờ `admin_must_change_password = '1'`.
   - Không ghi đè mật khẩu quản trị cũ khi khởi động lại server.
2. **Quản trị JWT Secret an toàn**:
   - Trong Production: Bắt buộc biến môi trường `JWT_SECRET` phải có độ dài tối thiểu 32 ký tự ngẫu nhiên bảo mật. Nếu thiếu, hệ thống dừng khởi động ngay lập tức, nghiêm cấm sử dụng fallback secret.
3. **Chống dò mật khẩu (Brute-force Lockout)**:
   - Tạo bảng `auth_login_attempts`: Theo dõi số lần đăng nhập thất bại theo IP và Username.
   - Nếu đăng nhập sai 5 lần liên tiếp: Tự động khóa tài khoản tạm thời trong **15 phút**.
   - Đăng nhập thành công sẽ xóa sạch bộ đếm thất bại.
4. **Nhật ký kiểm toán an ninh (Immutable Audit Logs)**:
   - Tạo bảng `auth_audit_logs`: Ghi nhận mọi sự kiện `AUTH_LOGIN_SUCCESS`, `AUTH_LOGIN_FAILED`, `AUTH_PASSWORD_CHANGED`, `AUTH_LOGOUT`.
5. **Thu hồi phiên làm việc (Token Revocation Blacklist)**:
   - Tạo bảng `revoked_tokens`: Khi Admin đổi mật khẩu hoặc bấm Đăng xuất, chữ ký token cũ được nạp vào danh sách đen. `verifyToken` lập tức từ chối mọi token nằm trong danh sách này.
6. **Bảo vệ dữ liệu nhạy cảm**:
   - API GET `/api/settings` loại trừ hoàn toàn `admin_password` và `auth_jwt_secret`.

---

### 3. BẰNG CHỨNG KIỂM THỬ THỰC TẾ
File test: `tests/test_warning_02_admin_security.js` (7/7 TESTS PASSED):
- `[PASS] W02-1`: Băm mật khẩu chuẩn PBKDF2-SHA512 (100k iterations, salt 16 bytes, key 64 bytes).
- `[PASS] W02-2`: Xác thực chính xác mật khẩu đúng/sai bằng so sánh an toàn thời gian (`timingSafeEqual`).
- `[PASS] W02-3`: Nhận diện mật khẩu cũ cần nâng cấp (`needsRehash: true`) mà không làm gián đoạn tài khoản hiện có.
- `[PASS] W02-4`: Khóa tài khoản chính xác sau 5 lần nhập sai và tự mở khóa khi đăng nhập thành công.
- `[PASS] W02-5`: Ghi nhận đầy đủ nhật ký kiểm toán vào bảng SQLite `auth_audit_logs`.
- `[PASS] W02-6`: Thu hồi phiên làm việc thành công: token bị vô hiệu hóa ngay sau khi đổi mật khẩu/đăng xuất.
- `[PASS] W02-7`: Từ chối triệt để mọi token có chữ ký bị giả mạo.

---

### 4. PHƯƠNG ÁN ROLLBACK
```bash
git checkout 8d8d857 -- server/services/authService.js server/migrations/schema_phase_auth_security.js
```
