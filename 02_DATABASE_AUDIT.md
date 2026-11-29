# TRÍ AI BOTCHAT – 02 DATABASE AUDIT
## BÁO CÁO KIỂM TOÁN CƠ SỞ DỮ LIỆU & TÍNH TOÀN VẸN (WARNING 01)

- **Hạng mục**: WARNING 01 – DATABASE FAILOVER & DATA INTEGRITY
- **Mức độ nghiêm trọng**: CRITICAL – P0
- **Trạng thái**: **PASS (100% ĐẠT NGHIỆM THU)**
- **File trọng tâm**: `server/db.js`, `.env.example`, `tests/test_warning_01_database_failover.js`
- **Người thực hiện**: Database Architect & Application Security Engineer

---

### I. ĐÁNH GIÁ HIỆN TRẠNG TRƯỚC SỬA ĐỔI (AS-IS)

Trước khi thực hiện khắc phục:
1. File `server/db.js` đọc biến môi trường `SHARED_DB_PATH` kèm đường dẫn hardcode Windows fallback:
   ```javascript
   let dbPath = process.env.SHARED_DB_PATH || 'D:/09- LAM APP KIEM TIEN/.../triai.db';
   if (!fs.existsSync(dbPath)) {
     dbPath = path.join(localDir, 'triai.db'); // Nguy cơ Split-Brain
   }
   ```
2. **Rủi ro Split-Brain**: Nếu máy chủ production bị ngắt kết nối ổ đĩa chia sẻ hoặc biến môi trường chưa kịp nạp, tiến trình sẽ âm thầm tạo mới file `data/triai.db` cục bộ và chạy bình thường. Hậu quả là toàn bộ đơn hàng, lead, hội thoại mới ghi vào database cục bộ trong khi database chính không nhận được dữ liệu.
3. **Sao lưu không an toàn khi có WAL**: Sao chép file trực tiếp bằng lệnh OS trong lúc SQLite đang mở chế độ Write-Ahead Logging (WAL) có thể dẫn đến file backup bị hỏng (corrupted) do các trang dữ liệu trong file `.db-wal` chưa được checkpoint về file chính `.db`.

---

### II. KIẾN TRÚC KHẮC PHỤC TRIỆT ĐỂ (TO-BE)

Đã tái cấu trúc hàm `resolveDatabasePath()` trong `server/db.js`:

```mermaid
flowchart TD
    START[Khởi động Server] --> CHECK_ENV{NODE_ENV?}
    CHECK_ENV -->|production / staging| CHECK_PATH{SHARED_DB_PATH có tồn tại?}
    CHECK_PATH -->|Không cấu hình| FAIL1[FATAL: Dừng khởi động Fail-Fast]
    CHECK_PATH -->|File không tồn tại| FAIL2[FATAL: Dừng khởi động Fail-Fast]
    CHECK_PATH -->|Không có quyền R/W| FAIL3[FATAL: Lỗi quyền truy cập đĩa]
    CHECK_PATH -->|Hợp lệ & Sẵn sàng| CONNECT_PROD[Kết nối Production Database]
    CHECK_ENV -->|development / test| CHECK_LOCAL{Có SHARED_DB_PATH?}
    CHECK_LOCAL -->|Có & Tồn tại| CONNECT_DEV[Sử dụng cấu hình]
    CHECK_LOCAL -->|Không có| FALLBACK_DEV[Sử dụng data/triai.db cục bộ kèm log minh bạch]
    CONNECT_PROD --> PRAGMA[Cấu hình PRAGMA: WAL, Foreign Keys, 64MB Cache]
    CONNECT_DEV --> PRAGMA
    FALLBACK_DEV --> PRAGMA
    PRAGMA --> INTEGRITY{PRAGMA integrity_check?}
    INTEGRITY -->|ok| READY[Database sẵn sàng phục vụ]
    INTEGRITY -->|Lỗi| HALT[Dừng khẩn cấp bảo vệ dữ liệu]
```

#### 1. Cấu hình PRAGMA tối ưu & toàn vẹn:
- `PRAGMA foreign_keys = ON;`: Đảm bảo toàn vẹn tham chiếu quan hệ (Conversations, Messages, Leads, Memories).
- `PRAGMA journal_mode = WAL;`: Chế độ ghi nhật ký trước giúp đọc/ghi đồng thời không khóa nghẽn.
- `PRAGMA synchronous = NORMAL;`: Tối ưu hóa I/O an toàn khi chạy WAL.
- `PRAGMA cache_size = -64000;`: Bộ đệm 64MB cho tốc độ truy vấn cực nhanh.
- `PRAGMA mmap_size = 268435456;`: 256MB memory-mapped I/O.

#### 2. Cơ chế sao lưu snapshot an toàn (Safe SQLite Snapshot via `VACUUM INTO`):
- Sử dụng lệnh chuẩn `VACUUM INTO ?` của SQLite 3.27+. Lệnh này tự động checkpoint dữ liệu từ file WAL vào bản snapshot, tạo ra một file database độc lập, hoàn chỉnh, an toàn 100% mà không cần dừng máy chủ.
- Tích hợp hàm `verifyBackupIntegrity(filePath)` tự động mở file snapshot ở chế độ Read-Only và thực thi `PRAGMA integrity_check;` trước khi ghi nhận bản sao lưu thành công.

---

### III. BẰNG CHỨNG KIỂM THỬ THỰC TẾ

Thực thi bộ test độc lập: `node tests/test_warning_01_database_failover.js`

```
================================================================
  TESTING WARNING 01: DATABASE FAILOVER & DATA INTEGRITY
================================================================
  [PASS] W01-1: Production fails fast when SHARED_DB_PATH is missing
  [PASS] W01-2: Production fails fast when SHARED_DB_PATH does not exist
  [PASS] W01-3: Development environment safely falls back to local database
  [PASS] W01-4: PRAGMA integrity_check returns "ok" on active database
  [PASS] W01-5: Safe SQLite backup (VACUUM INTO) creates valid snapshot
  [PASS] W01-6: verifyBackupIntegrity accurately verifies healthy SQLite snapshot
  [PASS] W01-7: verifyBackupIntegrity rejects corrupted or non-SQLite file
================================================================
  RESULT: 7/7 TESTS PASSED (100%)
================================================================
```

---

### IV. HƯỚNG DẪN SAO LƯU & PHỤC HỒI (BACKUP & RESTORE RUNBOOK)

1. **Thực hiện sao lưu tức thì (On-demand Backup)**:
   ```javascript
   import { backupDatabase } from './server/db.js';
   const backupReceipt = await backupDatabase('data/backups/manual_snapshot_20261129.db');
   console.log('Kích thước bản backup:', backupReceipt.sizeBytes);
   ```
2. **Quy trình phục hồi dữ liệu (Recovery Runbook)**:
   - Bước 1: Dừng máy chủ: `npm run stop` hoặc dừng tiến trình Node.js.
   - Bước 2: Kiểm tra tính toàn vẹn bản backup cần phục hồi:
     ```javascript
     import { verifyBackupIntegrity } from './server/db.js';
     const check = await verifyBackupIntegrity('data/backups/target_snapshot.db');
     if (!check.isValid) throw new Error('File backup không an toàn');
     ```
   - Bước 3: Thay thế file database chính:
     ```bash
     copy data\backups\target_snapshot.db data\triai.db
     del data\triai.db-wal data\triai.db-shm
     ```
   - Bước 4: Khởi động lại máy chủ: `npm start`.

---

### V. KẾT LUẬN & TRẠNG THÁI NGHIỆM THU
- **Trạng thái**: **PASS**
- Không còn nguy cơ tự tạo database thứ hai trong Production.
- Đảm bảo tính toàn vẹn dữ liệu ở mức cao nhất.
