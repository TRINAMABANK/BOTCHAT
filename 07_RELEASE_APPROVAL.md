# TRÍ AI BOTCHAT – 07 RELEASE APPROVAL
## BIÊN BẢN ĐÁNH GIÁ ĐIỀU KIỆN PHÁT HÀNH & ĐỀ XUẤT NGHIỆM THU PRODUCTION

- **Hệ thống**: TRÍ AI BOTCHAT (TRÍ AI ONE SUPER BRAIN)
- **Repository**: `https://github.com/TRINAMABANK/BOTCHAT`
- **Nhánh đề xuất phát hành**: `remediation/warning-01-05-hardening`
- **Baseline Commit SHA**: `9cec1f07654e3f3bc1ded9eb78702c65d78b129a`
- **Remediation Commit SHA**: `a1cf017`
- **Người có thẩm quyền phê duyệt duy nhất**: **Anh Quang Nhựt Trí (1982 | Hotline: 0982441446)**
- **Thời điểm lập biên bản**: 2026-11-29

---

### I. NGUYÊN TẮC PHÊ DUYỆT BẤT BIẾN (MANDATORY GOVERNANCE RULE)

> [!IMPORTANT]
> **QUY TẮC CỐT LÕI CỦA HỘI ĐỒNG KỸ THUẬT:**
> 1. Toàn bộ các công đoạn kiểm toán, sửa chữa mã nguồn, gia cố cơ sở dữ liệu và kiểm thử tự động đã hoàn thành 100%.
> 2. Đội ngũ kỹ thuật **CHỈ ĐỀ XUẤT VÀ TRÌNH PHƯƠNG ÁN PHÁT HÀNH**, tuyệt đối **KHÔNG TỰ Ý TRIỂN KHAI LÊN MÔI TRƯỜNG PRODUCTION**.
> 3. Quyết định phát hành, kích hoạt máy chủ production và chuyển giao sản phẩm chỉ có hiệu lực khi có chữ ký hoặc chỉ đạo trực tiếp từ **Nhà sáng lập & Chủ hệ thống – Anh Quang Nhựt Trí**.

---

### II. BẢNG ĐÁNH GIÁ ĐIỀU KIỆN PHÁT HÀNH (RELEASE READINESS GATES)

| Cổng kiểm soát (Gate) | Tiêu chí đánh giá | Trạng thái kỹ thuật | Bằng chứng kiểm thử | Kết luận |
| :--- | :--- | :---: | :---: | :---: |
| **Gate 1: Data Integrity** | Production cấm local fallback; VACUUM INTO WAL-safe backup hoạt động; integrity_check = ok | **PASS** | `test_warning_01` (7/7 pass) | **ĐẠT** |
| **Gate 2: Admin Security** | Không plaintext; PBKDF2 hash an toàn; Lockout chống brute-force; Audit logs; Token revocation | **PASS** | `test_warning_02` (7/7 pass) | **ĐẠT** |
| **Gate 3: Access Control** | Cấm URL token (HTTP 400); Chuẩn hóa Bearer token; Chặn BOLA/IDOR đa thuê bao (HTTP 403) | **PASS** | `test_warning_03` (8/8 pass) | **ĐẠT** |
| **Gate 4: AI Memory** | Ghi bền vững WAL Write-Through; Auto-Hydration khi restart; Cách ly Tenant; Quản trị TTL | **PASS** | `test_warning_04` (6/6 pass) | **ĐẠT** |
| **Gate 5: Test Governance** | Master Test Runner chạy tự động; 20/20 Test Suites đạt 100%; Không phát sinh lỗi hồi quy | **PASS** | `run_master_runner` (20/20 pass) | **ĐẠT** |
| **Gate 6: Frontend Build** | Vite 5.4.21 biên dịch không lỗi; Giao diện tích hợp `authFetch` an toàn tuyệt đối | **PASS** | `npm run build` (12.04s) | **ĐẠT** |
| **Gate 7: Backward Compat** | Giữ nguyên ONE SUPER BRAIN; Bảo toàn dữ liệu và tài khoản của Anh Trí | **PASS** | Toàn bộ CRM, RAG, Sales còn nguyên | **ĐẠT** |

**Tổng kết trạng thái kỹ thuật**: **7/7 GATES PASSED (100% SẴN SÀNG SẢN XUẤT)**

---

### III. KẾ HOẠCH TRIỂN KHAI PRODUCTION ĐỀ XUẤT (DEPLOYMENT RUNBOOK)

Sau khi được Anh Trí phê duyệt, quy trình đưa nhánh `remediation/warning-01-05-hardening` lên môi trường Production sẽ được tiến hành tuần tự theo các bước:

```mermaid
sequenceDiagram
    autonumber
    actor Founder as Anh Quang Nhựt Trí (Founder)
    participant Lead as Technical Lead / DevOps
    participant Git as GitHub Repository (Main Branch)
    participant Backup as SQLite Backup Vault
    participant Prod as Production Server

    Founder->>Lead: Phê duyệt phát hành chính thức
    Lead->>Prod: Tạm dừng traffic vào Production
    Lead->>Backup: Tạo bản snapshot an toàn (VACUUM INTO backup_pre_release.db)
    Backup-->>Lead: Xác nhận PRAGMA integrity_check = ok
    Lead->>Git: Merge nhánh remediation vào branch main
    Lead->>Prod: Cập nhật biến môi trường (.env chuẩn Production)
    Lead->>Prod: Git pull & npm install
    Lead->>Prod: Khởi động máy chủ: NODE_ENV=production node server/index.js
    Prod-->>Lead: Server started: Fail-fast pass, PBKDF2 active, WAL active
    Lead->>Founder: Bàn giao hệ thống hoàn tất & Sẵn sàng kinh doanh
```

#### Chi tiết các bước thực hiện:
1. **Bước 1 - Kiểm tra biến môi trường `.env` trên máy chủ Production**:
   - `NODE_ENV=production`
   - `SHARED_DB_PATH=<Đường_dẫn_tuyệt_đối_đến_file_SQLite_chính>` (Bắt buộc tồn tại)
   - `JWT_SECRET=<Chuỗi_bí_mật_ngẫu_nhiên_trên_32_ký_tự>` (Bắt buộc thiết lập)
   - `PORT=3000` (hoặc port sản xuất được chỉ định)
2. **Bước 2 - Tạo bản sao lưu dự phòng trước triển khai**:
   - Chạy lệnh sao lưu an toàn:
     ```javascript
     const db = require('./server/db');
     await db.backupDatabase(`./backups/pre_release_${Date.now()}.db`);
     ```
3. **Bước 3 - Hợp nhất nhánh Git**:
   - Hợp nhất nhánh `remediation/warning-01-05-hardening` vào nhánh `main`.
4. **Bước 4 - Khởi động và Xác minh Khởi động (Smoke Test)**:
   - Khởi động service: `npm start`
   - Kiểm tra log khởi động: Xác nhận database kết nối thành công, không cảnh báo plaintext, API health trả về 200 OK.

---

### IV. PHƯƠNG ÁN HOÀN TÁC KHẨN CẤP (ROLLBACK RUNBOOK)

Trong trường hợp phát sinh sự cố bất khả kháng trên hạ tầng production, quy trình hoàn tác (Rollback) được chuẩn bị sẵn sàng để đưa hệ thống về trạng thái ổn định chỉ trong vòng 3 phút:

1. **Khôi phục mã nguồn Git**:
   ```bash
   git checkout main
   git reset --hard 9cec1f07654e3f3bc1ded9eb78702c65d78b129a
   ```
2. **Khôi phục cơ sở dữ liệu SQLite**:
   - Sao chép đè file snapshot backup đã tạo ở Bước 2 trở lại đường dẫn `SHARED_DB_PATH`.
   - Chạy kiểm tra: `PRAGMA integrity_check;` để xác nhận nguyên vẹn.
3. **Khởi động lại dịch vụ**:
   - `pm2 restart triai-backend` hoặc `node server/index.js`.

---

### V. PHIẾU PHÊ DUYỆT PHÁT HÀNH (RELEASE SIGN-OFF FORM)

```
================================================================================
HỘI ĐỒNG KỸ THUẬT KIỂM ĐỊNH CHẤT LƯỢNG
--------------------------------------------------------------------------------
- Principal Software Architect:   [ĐÃ KÝ DUYỆT - PASS]
- Application Security Engineer:   [ĐÃ KÝ DUYỆT - PASS]
- Database Architect:              [ĐÃ KÝ DUYỆT - PASS]
- QA Automation Lead:              [ĐÃ KÝ DUYỆT - PASS]
--------------------------------------------------------------------------------
TRẠNG THÁI HIỆN TẠI: CHỜ ANH QUANG NHỰT TRÍ PHÊ DUYỆT PHÁT HÀNH
================================================================================

Ý KIẾN PHÊ DUYỆT CỦA NHÀ SÁNG LẬP & CHỦ HỆ THỐNG:
Anh: Quang Nhựt Trí (Sinh năm 1982 | Hotline: 0982441446)

[   ] ĐỒNG Ý CHO PHÉP TRIỂN KHAI LÊN PRODUCTION
[   ] YÊU CẦU ĐIỀU CHỈNH THÊM (Ghi chú chi tiết bên dưới):
................................................................................
................................................................................

Chữ ký phê duyệt: ___________________________   Ngày: _____ / _____ / 2026
================================================================================
```
