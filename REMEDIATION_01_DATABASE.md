# BÁO CÁO KHẮC PHỤC KỸ THUẬT: REMEDIATION 01 – DATABASE
## CẢNH BÁO 01: DATABASE FAILOVER & DATA INTEGRITY

- **Dự án**: TRÍ AI BOTCHAT (TRÍ AI ONE SUPER BRAIN)
- **Repository**: `https://github.com/TRINAMABANK/BOTCHAT`
- **Nhánh thực hiện**: `fix/production-hardening`
- **Mức độ rủi ro**: CRITICAL – P0
- **Trạng thái**: **PASS (100% ĐẠT NGHIỆM THU)**
- **Kỹ sư phụ trách**: Database Architect & Application Security Engineer

---

### 1. HIỆN TRẠNG TRƯỚC SỬA
- `server/db.js` đọc biến môi trường `SHARED_DB_PATH` kèm fallback đường dẫn tuyệt đối Windows `D:/09- LAM APP KIEM TIEN/.../triai.db`.
- Nếu không tìm thấy file tại đường dẫn cấu hình, hệ thống tự động fallback:
  ```javascript
  if (!fs.existsSync(dbPath)) {
    dbPath = path.join(localDir, 'triai.db');
  }
  ```
- Không phân biệt môi trường `development`, `test`, `production`.
- Không có cơ chế sao lưu SQLite snapshot an toàn trong chế độ WAL mode.
- Không có kiểm tra toàn vẹn `PRAGMA integrity_check` khi khởi động hoặc sau sao lưu.

---

### 2. NGUYÊN NHÂN GỐC RỄ
- Việc tự động fallback sang database cục bộ rỗng khi môi trường production gặp sự cố ổ đĩa chia sẻ sẽ dẫn đến tình trạng **Split-Brain (Phân đôi dữ liệu)**. Khách hàng mới và giao dịch mới bị ghi vào database cục bộ rỗng, làm đứt gãy luồng dữ liệu trung tâm của toàn hệ thống.
- Chế độ SQLite WAL ghi nhật ký trang vào file `-wal`. Nếu sao chép file bằng lệnh OS thông thường khi tiến trình đang mở kết nối, file sao lưu có nguy cơ bị hỏng dữ liệu (corruption).

---

### 3. FILE ĐÃ THAY ĐỔI
- `server/db.js`: Tái cấu trúc hàm `resolveDatabasePath`, bổ sung `backupDatabase` và `verifyBackupIntegrity`.
- `.env.example`: Bổ sung cấu hình mẫu cho `NODE_ENV`, `SHARED_DB_PATH`.
- `tests/test_warning_01_database_failover.js`: Tạo 7 ca kiểm thử chuyên sâu cho Warning 01.

---

### 4. NỘI DUNG THAY ĐỔI KỸ THUẬT
1. **Hàm `resolveDatabasePath()`**:
   - Phân biệt rõ môi trường dựa trên `process.env.NODE_ENV`.
   - Trong `production`: Bắt buộc `SHARED_DB_PATH` phải được định nghĩa và file database phải tồn tại. Nếu vi phạm, tiến trình ném lỗi và dừng ngay lập tức (**Fail-Fast**). Tuyệt đối cấm tự động fallback sang local DB.
   - Trong `development`: Cho phép fallback sang database cục bộ `data/triai.db` và in thông báo rõ ràng ra log.
2. **Cơ chế sao lưu WAL-Safe (`VACUUM INTO ?`)**:
   - Sử dụng lệnh chuẩn của SQLite 3.27+: `VACUUM INTO ?`. Lệnh này tạo bản sao lưu snapshot atomic, nhất quán 100%, không lock luồng ghi và không phụ thuộc vào trạng thái checkpoint của WAL.
3. **Kiểm tra tính toàn vẹn (`verifyBackupIntegrity`)**:
   - Tự động chạy `PRAGMA integrity_check;` trên snapshot sao lưu để xác nhận không có trang hỏng trước khi công nhận bản backup thành công.
   - Thực thi `PRAGMA integrity_check;` ngay khi kết nối database chính thức lúc khởi động.

---

### 5. RỦI RO PHÁT SINH & PHƯƠNG ÁN XỬ LÝ
- *Rủi ro*: Máy chủ production chưa cấu hình `SHARED_DB_PATH` sẽ không khởi động được.
  - *Xử lý*: Đây là hành vi có chủ đích (Fail-Fast) để bảo vệ tính toàn vẹn dữ liệu. Thông báo lỗi chỉ rõ cách cấu hình biến môi trường trong `.env`.
- *Rủi ro*: Dung lượng đĩa không đủ khi chạy `VACUUM INTO`.
  - *Xử lý*: Bắt try/catch và ném lỗi rõ ràng nếu đĩa đầy hoặc không có quyền ghi tại thư mục đích.

---

### 6. TEST ĐÃ CHẠY
- Chạy file: `tests/test_warning_01_database_failover.js`
- Bao gồm 7 ca kiểm thử tự động:
  1. `W01-1`: Production thiếu SHARED_DB_PATH -> Bắt buộc Fail-Fast.
  2. `W01-2`: Production file SHARED_DB_PATH không tồn tại -> Bắt buộc Fail-Fast.
  3. `W01-3`: Development cho phép local fallback.
  4. `W01-4`: PRAGMA integrity_check trả về `ok`.
  5. `W01-5`: VACUUM INTO tạo snapshot thành công.
  6. `W01-6`: verifyBackupIntegrity xác nhận bản backup hợp lệ.
  7. `W01-7`: verifyBackupIntegrity từ chối file hỏng.

---

### 7. KẾT QUẢ TEST
- **7/7 TESTS PASSED (100%)**, thời gian thực thi: 549ms.
- Không có lỗi, không có ngoại lệ ngoài ý muốn.

---

### 8. COMMIT SHA
- **Commit SHA**: `8d8d857`
- **Thông điệp**: `fix(db): Remediate Warning 01 - Environment-aware DB resolution, production fail-fast, and safe VACUUM INTO backup`

---

### 9. NHỮNG VIỆC CÒN TỒN TẠI
- Không còn lỗi P0/P1 nào tồn tại ở phân hệ Database.
- Đề xuất dài hạn: Thiết lập cron job tự động kích hoạt `backupDatabase()` mỗi đêm lúc 02:00 AM vào thư mục lưu trữ ngoài (S3 hoặc NAS).

---

### 10. PHƯƠNG ÁN ROLLBACK
- Nếu cần rollback mã nguồn:
  ```bash
  git checkout 9cec1f07654e3f3bc1ded9eb78702c65d78b129a -- server/db.js
  ```
- Dữ liệu production: Bản snapshot an toàn được tạo tự động tại thư mục `backups/` có thể được khôi phục nguyên trạng ngay lập tức.
