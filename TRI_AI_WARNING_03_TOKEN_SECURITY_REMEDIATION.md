# TRÍ AI BOTCHAT – WARNING 03 REMEDIATION REPORT
## TOKEN SECURITY & API ACCESS CONTROL HARDENING

- **Mã cảnh báo**: WARNING 03
- **Mức độ nghiêm trọng**: CRITICAL – P0
- **Trạng thái**: RESOLVED & VERIFIED 100%
- **Branch**: `remediation/warning-01-05-hardening`
- **File trọng tâm**: `server/middleware/authMiddleware.js`, `src/components/OwnerDashboard.jsx`, `tests/test_warning_03_token_security.js`

---

### 1. VẤN ĐỀ BAN ĐẦU & NGUYÊN NHÂN GỐC RỄ
- **Vấn đề**: Middleware `server/middleware/authMiddleware.js` cho phép lấy token từ query string `req.query.admin_token`.
- **Rủi ro**: 
  - Token trong URL query string bị ghi vào: nhật ký trình duyệt (browser history), log của web server/reverse proxy (Nginx, Cloudflare), header `Referer` khi chuyển trang và các công cụ thống kê web.
  - Nguy cơ BOLA (Broken Object Level Authorization): Client có thể gửi tham số `orgId` tùy tiện trong query/body để truy cập dữ liệu của tenant khác.
- **Nguyên nhân**: Thiết kế chấp nhận tham số query để kiểm thử nhanh nhưng vi phạm nghiêm trọng chuẩn bảo mật REST API (OWASP API Security Top 10).

---

### 2. PHƯƠNG ÁN SỬA ĐỔI KỸ THUẬT
1. **Chặn đứng hoàn toàn Token trong URL**:
   - Nếu request có chứa `?admin_token=...` hoặc `?token=...`, middleware lập tức phản hồi **HTTP 400 Bad Request**, từ chối xử lý và nêu rõ lý do bảo mật.
   - Bắt buộc truyền token duy nhất qua header chuẩn: `Authorization: Bearer <token>`.
2. **Cập nhật giao diện Frontend (Zero Token in URL)**:
   - Rà soát toàn bộ `src/components/OwnerDashboard.jsx`.
   - Xây dựng hàm `authFetch` tự động đính kèm `Authorization: Bearer ${token}` từ `sessionStorage`.
   - Tuyệt đối không nối token vào URL endpoint trong tất cả các lệnh gọi API.
3. **Phòng chống BOLA/IDOR & Cách ly đa doanh nghiệp (Tenant Isolation)**:
   - Bắt buộc gán `req.orgId` từ token đã được giải mã và ký mật mã phía server.
   - Nếu client cố tình gửi `orgId` trong query hoặc body khác với `req.orgId` của token, hệ thống lập tức chặn bằng mã lỗi **HTTP 403 Forbidden** (`Tenant Isolation Violation`).
4. **Phân quyền vai trò (Role-Based Access Control)**:
   - Tài khoản có vai trò `customer` bị từ chối truy cập mọi API Quản trị viên (`requireAdmin`) với mã lỗi **HTTP 403 Forbidden**.

---

### 3. BẰNG CHỨNG KIỂM THỬ THỰC TẾ
File test: `tests/test_warning_03_token_security.js` (8/8 TESTS PASSED):
- `[PASS] W03-1`: Truyền `admin_token` trong URL query bị từ chối ngay lập tức với HTTP 400.
- `[PASS] W03-2`: Truyền `token` trong URL query bị từ chối ngay lập tức với HTTP 400.
- `[PASS] W03-3`: Token hợp lệ trong header `Authorization: Bearer <token>` được chấp thuận.
- `[PASS] W03-4`: Thiếu token trả về HTTP 401 Unauthorized.
- `[PASS] W03-5`: Token khách hàng (customer) cố truy cập API admin bị chặn bằng HTTP 403.
- `[PASS] W03-6`: Tenant A cố vượt ranh giới sang Tenant B qua URL query bị chặn bằng HTTP 403.
- `[PASS] W03-7`: Tenant A cố vượt ranh giới sang Tenant B qua Request body bị chặn bằng HTTP 403.
- `[PASS] W03-8`: Token đã bị thu hồi (sau logout hoặc đổi mật khẩu) bị từ chối với HTTP 401.

---

### 4. PHƯƠNG ÁN ROLLBACK
```bash
git checkout 45ceece -- server/middleware/authMiddleware.js src/components/OwnerDashboard.jsx
```
