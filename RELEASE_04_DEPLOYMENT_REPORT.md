# TRÍ AI BOTCHAT – RELEASE 04: DEPLOYMENT REPORT
## QUY TRÌNH TRIỂN KHAI VÀ VẬN HÀNH MÔI TRƯỜNG SẢN XUẤT (PHASE 4.4)

- **Hệ thống**: TRÍ AI BOTCHAT (TRÍ AI ONE SUPER BRAIN)
- **Repository**: `https://github.com/TRINAMABANK/BOTCHAT`
- **Nhánh phát hành**: `fix/production-hardening` $\rightarrow$ `main`
- **Release Candidate Tag**: `v2.0.0-rc1`
- **Vai trò thực hiện**: DevOps Engineer & Production Reliability Engineer
- **Thời điểm lập kế hoạch**: 2026-11-29

---

### I. ĐIỀU KIỆN TIÊN QUYẾT TRƯỚC KHI BẤM NÚT DEPLOY

Quy trình triển khai sản xuất chỉ được phép kích hoạt khi thỏa mãn đồng thời 4 điều kiện:
1. **Bản sao lưu Database**: Bản snapshot `VACUUM INTO` đã được tạo và `PRAGMA integrity_check` trả về `ok`.
2. **Dung lượng máy chủ**: Ổ đĩa trống tối thiểu 5GB, RAM trống tối thiểu 512MB.
3. **Cổng kiểm soát an ninh**: Toàn bộ 5 cảnh báo P0/P1 đã có kết quả PASS 100%.
4. **Lệnh phê duyệt từ Chủ nhân**: Có sự đồng thuận chính thức bằng văn bản từ **Anh Quang Nhựt Trí**.

---

### II. QUY TRÌNH TRIỂN KHAI 12 BƯỚC CHUẨN DOANH NGHIỆP (12-STEP RUNBOOK)

```mermaid
sequenceDiagram
    autonumber
    actor Founder as Anh Quang Nhựt Trí (Phê duyệt)
    participant DevOps as Đội ngũ DevOps / SRE
    participant ProdSrv as Máy chủ Production
    participant DB as SQLite Production (WAL)
    participant LB as Cổng phân phối tải / Nginx

    Founder->>DevOps: Lệnh phê duyệt phát hành chính thức
    DevOps->>LB: Bật chế độ Maintenance tạm thời (30s)
    DevOps->>DB: Chạy VACUUM INTO tạo bản snapshot dự phòng
    DB-->>DevOps: Snapshot hoàn tất & Integrity Check = ok
    DevOps->>ProdSrv: Git checkout main && Git merge fix/production-hardening
    DevOps->>ProdSrv: Nạp biến môi trường chuẩn (.env)
    DevOps->>ProdSrv: npm run build (Tạo dist/ sạch)
    DevOps->>ProdSrv: Khởi động dịch vụ: pm2 restart triai-botchat
    ProdSrv->>DB: Kết nối Fail-fast pass, chạy migration idempotent
    DevOps->>ProdSrv: Kiểm tra GET /api/health -> 200 OK
    DevOps->>LB: Mở lại lưu lượng người dùng 100%
    DevOps->>Founder: Báo cáo bàn giao hệ thống thành công
```

#### Chi tiết các bước thực hiện trên máy chủ:

- **Bước 1**: Kiểm tra tài nguyên máy chủ:
  ```bash
  df -h  # Đảm bảo dung lượng trống > 5GB
  free -m # Đảm bảo RAM trống > 512MB
  ```
- **Bước 2**: Thực hiện sao lưu an toàn trước khi cập nhật:
  ```bash
  node -e "import('./server/db.js').then(m => m.backupDatabase('./backups/prod_predeploy.db'))"
  ```
- **Bước 3**: Hợp nhất nhánh `fix/production-hardening` vào `main`:
  ```bash
  git checkout main
  git merge fix/production-hardening --ff-only
  ```
- **Bước 4**: Kiểm tra biến môi trường `.env`:
  Xác nhận `NODE_ENV=production`, `SHARED_DB_PATH` và `JWT_SECRET` ($\ge 32$ ký tự).
- **Bước 5**: Cập nhật dependencies và biên dịch Frontend:
  ```bash
  npm ci --omit=dev
  npm run build
  ```
- **Bước 6**: Khởi động dịch vụ qua trình quản lý tiến trình:
  ```bash
  pm2 restart triai-botchat || pm2 start server/index.js --name "triai-botchat"
  ```
- **Bước 7**: Kiểm tra nhật ký khởi động (Smoke Test Logs):
  ```bash
  pm2 logs triai-botchat --lines 50
  ```
  *Yêu cầu*: Thấy log `[DB CONNECTED]`, `[DB INTEGRITY] Database integrity check PASSED (ok)`, không có lỗi uncaughtException.
- **Bước 8**: Kiểm tra endpoint sức khỏe:
  ```bash
  curl -I http://localhost:3000/api/health
  # Phản hồi HTTP/1.1 200 OK
  ```
- **Bước 9**: Kiểm tra đăng nhập tài khoản quản trị của Anh Trí bằng Bearer token.
- **Bước 10**: Mở lưu lượng truy cập người dùng từ Nginx / Reverse Proxy.

---

### III. KỊCH BẢN ỨNG PHÓ SỰ CỐ KHẨN CẤP (INCIDENT RESPONSE)

Nếu trong quá trình khởi động máy chủ hoặc kiểm tra sau deploy phát sinh lỗi nghiêm trọng:
1. **DỪNG NGAY LẬP TỨC**: Tuyệt đối không cố gắng chạy lặp đi lặp lại lệnh deploy.
2. **KHÔNG XÓA DATABASE**: Không được chạy lệnh `rm` hoặc xóa file SQLite.
3. **KHÔNG RESET TÀI KHOẢN**: Giữ nguyên vẹn toàn bộ bảng người dùng.
4. **KÍCH HOẠT HOÀN TÁC TRONG 3 PHÚT**: Thực hiện theo kịch bản `RELEASE_07_ROLLBACK_PLAN.md`.

**TRẠNG THÁI: CHỜ PHÊ DUYỆT (SẴN SÀNG THỰC THI KHI CÓ LỆNH TỪ ANH TRÍ)**
