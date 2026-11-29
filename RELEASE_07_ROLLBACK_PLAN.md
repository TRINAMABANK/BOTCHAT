# TRÍ AI BOTCHAT – RELEASE 07: ROLLBACK PLAN
## KẾ HOẠCH VÀ PHƯƠNG ÁN HOÀN TÁC KHẨN CẤP (PHASE 4.7)

- **Hệ thống**: TRÍ AI BOTCHAT (TRÍ AI ONE SUPER BRAIN)
- **Repository**: `https://github.com/TRINAMABANK/BOTCHAT`
- **Phiên bản hiện tại đề xuất**: `v2.0.0-rc1` (Commit `7ddc402`)
- **Phiên bản ổn định trước đó (Baseline)**: Commit `9cec1f07654e3f3bc1ded9eb78702c65d78b129a`
- **Người có quyền quyết định hoàn tác duy nhất**: **Anh Quang Nhựt Trí (1982 | Hotline: 0982441446)**
- **Thời gian hoàn tất dự kiến (RTO)**: **$< 3$ phút**
- **Thời điểm thiết lập**: 2026-11-29

---

### I. NGUYÊN TẮC HOÀN TÁC AN TOÀN (SAFE ROLLBACK PRINCIPLES)

1. **Phân biệt rạch ròi Hoàn tác Mã nguồn và Hoàn tác Cơ sở dữ liệu**:
   - Hoàn tác mã nguồn Git (`git reset / checkout`) không tự động khôi phục cấu trúc hoặc dữ liệu cơ sở dữ liệu.
   - Các bảng mới được thêm vào ở Phase 2 (`auth_login_attempts`, `auth_audit_logs`, `revoked_tokens`) và cột `tenant_id` trong `ai_working_context` là hoàn toàn tương thích ngược (Non-destructive). Mã nguồn cũ khi chạy trên database mới vẫn hoạt động bình thường mà không bị crash.
2. **Quyết định hoàn tác là đặc quyền của Chủ hệ thống**:
   - Đội ngũ kỹ thuật không tự ý rollback nếu chưa có sự đồng ý hoặc chỉ đạo từ **Anh Quang Nhựt Trí**.
3. **Bảo vệ dữ liệu khách hàng mới phát sinh**:
   - Trước khi khôi phục snapshot cũ, phải trích xuất các bản ghi CRM leads mới phát sinh trong thời gian chạy phiên bản mới (nếu có) để không làm mất thông tin liên hệ của khách hàng.

---

### II. QUY TRÌNH HOÀN TÁC 5 BƯỚC KHẨN CẤP (EMERGENCY ROLLBACK RUNBOOK)

```mermaid
sequenceDiagram
    autonumber
    actor Founder as Anh Quang Nhựt Trí (Lệnh Rollback)
    participant SRE as Đội ngũ DevOps / SRE
    participant App as Máy chủ Dịch vụ Node.js
    participant Git as Kho chứa Git
    participant DB as SQLite Production Vault

    Founder->>SRE: Ra lệnh kích hoạt Rollback khẩn cấp
    SRE->>App: Tạm dừng dịch vụ: pm2 stop triai-botchat
    SRE->>Git: Khôi phục mã nguồn: git checkout main && git reset --hard 9cec1f0
    SRE->>DB: Sao chép đè bản snapshot an toàn: pre_release_backup.db -> SHARED_DB_PATH
    DB-->>SRE: Xác nhận PRAGMA integrity_check = ok
    SRE->>App: Khởi động lại dịch vụ: pm2 start triai-botchat
    App-->>SRE: Smoke test thành công, API health trả về 200 OK
    SRE->>Founder: Báo cáo hoàn tất đưa hệ thống về trạng thái ổn định
```

#### Chi tiết các lệnh thực thi trong 3 phút:

- **Bước 1: Tạm dừng dịch vụ sản xuất (15 giây)**
  ```bash
  pm2 stop triai-botchat
  ```

- **Bước 2: Hoàn tác mã nguồn Git về Commit gốc `9cec1f0` (30 giây)**
  ```bash
  git checkout main
  git reset --hard 9cec1f07654e3f3bc1ded9eb78702c65d78b129a
  npm run build  # Đóng gói lại frontend phiên bản ổn định cũ
  ```

- **Bước 3: Khôi phục cơ sở dữ liệu từ bản Snapshot an toàn (45 giây)**
  ```bash
  # Chép đè bản snapshot an toàn tạo lúc deploy vào file DB chính
  cp ./backups/prod_predeploy.db "$SHARED_DB_PATH"

  # Kiểm tra tính toàn vẹn ngay lập tức
  node -e "const sqlite3 = require('sqlite3'); const db = new sqlite3.Database(process.env.SHARED_DB_PATH); db.get('PRAGMA integrity_check;', (e, r) => console.log('Integrity check:', r));"
  ```

- **Bước 4: Khởi động lại dịch vụ sản xuất (20 giây)**
  ```bash
  pm2 start triai-botchat
  ```

- **Bước 5: Xác minh sau khi hoàn tác (Post-Rollback Verification - 40 giây)**
  - Gọi `GET http://localhost:3000/api/health` -> Phản hồi `200 OK`.
  - Mở giao diện website -> Kiểm tra hiển thị Robot và kết nối chat bình thường.
  - Đăng nhập kiểm tra màn hình quản trị CRM.

---

### III. BẢO HIỂM RỦI RO & CHỈ TIÊU PHỤC HỒI

- **Thời gian gián đoạn tối đa (Downtime)**: Dưới **3 phút**.
- **Mất mát dữ liệu (Data Loss)**: Bằng **0** đối với toàn bộ dữ liệu lịch sử và khách hàng trước thời điểm deploy.

**TRẠNG THÁI: PASS (PHƯƠNG ÁN HOÀN TÁC ĐÃ SẴN SÀNG THỰC THI NẾU CẦN)**
