# TRÍ AI BOTCHAT – WARNING 01 REMEDIATION REPORT
## DATABASE FAILOVER & DATA INTEGRITY HARDENING

- **Mã cảnh báo**: WARNING 01
- **Mức độ nghiêm trọng**: CRITICAL – P0
- **Trạng thái**: RESOLVED & VERIFIED 100%
- **Branch**: `remediation/warning-01-05-hardening`
- **File trọng tâm**: `server/db.js`, `.env.example`, `tests/test_warning_01_database_failover.js`

---

### 1. VẤN ĐỀ BAN ĐẦU & NGUYÊN NHÂN GỐC RỄ
- **Vấn đề**: Trước khi sửa đổi, `server/db.js` sử dụng đường dẫn cứng và tự động fallback sang `data/triai.db` cục bộ nếu không tìm thấy file tại `SHARED_DB_PATH`.
- **Rủi ro**: Trong môi trường Production, nếu đường dẫn cấu hình bị sai hoặc ổ đĩa mạng chưa mount, hệ thống tự động sinh ra một database cục bộ mới, dẫn tới hiện tượng "Split-Brain" (chia tách dữ liệu) và ghi sai nguồn dữ liệu production.
- **Nguyên nhân**: Thiếu cơ chế phân biệt môi trường (`NODE_ENV`) và thiếu nguyên tắc Fail-Fast khi chạy Production.

---

### 2. PHƯƠNG ÁN SỬA ĐỔI KỸ THUẬT
1. **Phân biệt môi trường chặt chẽ (`resolveDatabasePath`)**:
   - `production` / `staging`: Bắt buộc cấu hình `SHARED_DB_PATH`. Nếu thiếu hoặc file không tồn tại, hệ thống lập tức ném ngoại lệ dừng khởi động (`Fail-Fast`), tuyệt đối không tự tạo database thứ hai.
   - Kiểm tra quyền truy cập đọc/ghi (`fs.constants.R_OK | fs.constants.W_OK`).
   - `development` / `test`: Cho phép sử dụng database cục bộ với log thông báo minh bạch.
2. **Kiểm tra tính toàn vẹn (Integrity Check)**:
   - Tự động chạy `PRAGMA integrity_check;` khi khởi động database trong `initDatabase()`.
   - Nếu kết quả không phải `'ok'`, trong Production hệ thống sẽ lập tức dừng để bảo vệ dữ liệu.
3. **Cơ chế sao lưu an toàn (Safe SQLite Backup via `VACUUM INTO`)**:
   - Thay thế việc sao chép file thủ công (nguy cơ corrupt khi SQLite đang ghi WAL) bằng cơ chế snapshot chuẩn `VACUUM INTO ?` của SQLite 3.27+.
   - Tích hợp kiểm tra tính toàn vẹn bản backup bằng hàm `verifyBackupIntegrity(filePath)`.

---

### 3. BẰNG CHỨNG KIỂM THỬ THỰC TẾ
File test: `tests/test_warning_01_database_failover.js` (7/7 TESTS PASSED):
- `[PASS] W01-1`: Production fails fast khi thiếu `SHARED_DB_PATH`.
- `[PASS] W01-2`: Production fails fast khi `SHARED_DB_PATH` không tồn tại trên đĩa.
- `[PASS] W01-3`: Development fallback an toàn về database cục bộ.
- `[PASS] W01-4`: `PRAGMA integrity_check` trả về `'ok'`.
- `[PASS] W01-5`: `backupDatabase` tạo bản sao lưu snapshot hợp lệ qua `VACUUM INTO`.
- `[PASS] W01-6`: `verifyBackupIntegrity` xác thực thành công file snapshot khỏe mạnh.
- `[PASS] W01-7`: `verifyBackupIntegrity` phát hiện và từ chối file corrupt/giả mạo.

---

### 4. PHƯƠNG ÁN ROLLBACK
Nếu xảy ra sự cố:
```bash
git checkout 9cec1f0 -- server/db.js .env.example
```
Bản sao lưu trước khi migration luôn được lưu trữ an toàn tại `data/backups/`.
