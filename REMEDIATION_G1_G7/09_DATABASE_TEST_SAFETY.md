# TRÍ AI ONE SUPER BRAIN – DATABASE TEST SAFETY PROTOCOL
## QUY CHUẨN AN TOÀN DỮ LIỆU & CÔ LẬP TUYỆT ĐỐI MÔI TRƯỜNG KIỂM THỬ

> **Mã quy chuẩn**: SAFE-DB-01  
> **Chủ quản**: Database & Infrastructure Auditor, QA Lead  
> **Mức độ bắt buộc**: 100% Mandatory (Không có ngoại lệ)  
> **Đối tượng bảo vệ**: Cơ sở dữ liệu Production `data/triai.db` (90 bảng, 868 ký ức ngữ nghĩa, 65 leads)  

---

## 1. PHÁT HIỆN LỖ HỔNG NGUY HIỂM TRONG GIAI ĐOẠN PHASE 0

Trong quá trình kiểm toán mã nguồn `server/db.js` (dòng 24–36), Hội đồng đã phát hiện một cơ chế tiềm ẩn rủi ro cực lớn:
```javascript
// Dòng 24-36 server/db.js
let dbPath = process.env.SHARED_DB_PATH || 'D:/09- LAM APP KIEM TIEN/.../triai.db';

if (!fs.existsSync(dbPath)) {
  const localDir = path.resolve(__dirname, '../data');
  if (!fs.existsSync(localDir)) {
    fs.mkdirSync(localDir, { recursive: true });
  }
  dbPath = path.join(localDir, 'triai.db');
  console.log(`[DB INFO] Shared database not found at configured path, using local database: ${dbPath}`);
}
```

### Rủi ro thực tế:
Khi kỹ sư chạy kiểm thử với biến môi trường `$env:SHARED_DB_PATH="data/test_triai_isolated.db"`, nếu tập tin `data/test_triai_isolated.db` **chưa từng được tạo sẵn trên đĩa cứng trước đó**, hàm `fs.existsSync(dbPath)` sẽ trả về `false`. Khi đó, `server/db.js` sẽ **âm thầm tự động trỏ về database thật `data/triai.db`**! Hậu quả là các câu lệnh test ghi dữ liệu (insert/update/delete) sẽ trực tiếp làm biến dạng dữ liệu Production của khách hàng thật!

---

## 2. QUY TRÌNH 4 BƯỚC BẢO VỆ CƠ SỞ DỮ LIỆU BẤT KHẢ XÂM PHẠM

Để đảm bảo không một byte dữ liệu nào của `data/triai.db` bị ảnh hưởng trong suốt chiến dịch Remediation G1–G7, toàn bộ kỹ sư và tập lệnh test phải tuân thủ nghiêm ngặt 4 bước:

```
[Bắt đầu Chạy Kiểm thử]
          |
          v
+-------------------------------------------------------------------+
| BƯỚC 1: SAO LƯU DỰ PHÒNG PRODUCTION (COLD BACKUP)                 |
| - Tạo bản sao: `data/triai_prod_immutable_backup.db`              |
| - Đặt thuộc tính Read-Only cho tệp sao lưu                        |
+-------------------------------------------------------------------+
          |
          v
+-------------------------------------------------------------------+
| BƯỚC 2: KHỞI TẠO TẬP TIN TEST DB CÔ LẬP TRƯỚC KHI CHẠY (PRE-INIT)  |
| - Copy `data/triai.db` sang `data/test_triai_isolated.db`         |
|   để đảm bảo `fs.existsSync(dbPath) === true`                     |
| - Hoặc tạo một SQLite file trắng và chạy toàn bộ migration sạch   |
+-------------------------------------------------------------------+
          |
          v
+-------------------------------------------------------------------+
| BƯỚC 3: ĐẶT BIẾN MÔI TRƯỜNG & KHÓA CHẶN (HARD ASSERTION GUARD)   |
| - `$env:SHARED_DB_PATH = "D:\...\data\test_triai_isolated.db"`   |
| - Trong mọi test runner, kiểm tra bắt buộc:                       |
|   `if (!dbPath.includes('test_triai_isolated')) {                |
|      throw new Error('FATAL: TRỎ NHẦM PRODUCTION DB!');           |
|    }`                                                             |
+-------------------------------------------------------------------+
          |
          v
+-------------------------------------------------------------------+
| BƯỚC 4: THỰC THI KIỂM THỬ & DỌN DẸP HẬU TEST                     |
| - Chạy 100% các ca kiểm thử trên `test_triai_isolated.db`        |
| - Sau khi test hoàn tất, dọn dẹp và reset lại trạng thái ban đầu  |
+-------------------------------------------------------------------+
```

---

## 3. CẤU HÌNH .GITIGNORE ĐẢM BẢO KHÔNG LỌT DỮ LIỆU TEST

Hội đồng đã đối soát tệp `.gitignore` của dự án:
- `*.db`
- `*.db-journal`
- `*.db-wal`
- `*.db-shm`
- `data/`
- `.data/`
Đã được đưa vào danh sách loại trừ của Git. Toàn bộ các tệp cơ sở dữ liệu test phát sinh trong quá trình chạy sẽ không bị commit vào Git repository.

---

## 4. CAM KẾT AN TOÀN DỮ LIỆU

1. Không bao giờ chạy lệnh `DROP TABLE`, `DELETE FROM`, `UPDATE` trên `data/triai.db` trong bất kỳ tình huống kiểm thử nào.
2. Mọi dữ liệu khách hàng thật, 868 bản ghi trí nhớ đã tích lũy và danh sách 65 CRM Leads được bảo toàn nguyên vẹn 100%.
