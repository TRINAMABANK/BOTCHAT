# TRÍ AI BOTCHAT – RELEASE 06: MONITORING REPORT
## KẾ HOẠCH GIÁM SÁT VẬN HÀNH & CẢNH BÁO SỰ CỐ PRODUCTION (PHASE 4.6)

- **Hệ thống**: TRÍ AI BOTCHAT (TRÍ AI ONE SUPER BRAIN)
- **Repository**: `https://github.com/TRINAMABANK/BOTCHAT`
- **Giai đoạn**: Vận hành & Giám sát tăng cường 24–72 giờ đầu (Hypercare)
- **Vai trò thực hiện**: Production Reliability Engineer (SRE) & DevOps Engineer
- **Hotline khẩn cấp Chủ hệ thống**: **0982441446 (Anh Quang Nhựt Trí)**
- **Thời điểm thiết lập**: 2026-11-29

---

### I. CÁC CHỈ SỐ GIÁM SÁT TRỌNG YẾU (KEY OBSERVABILITY METRICS)

Hệ thống TRÍ AI BOTCHAT được giám sát liên tục theo 4 tầng tài nguyên và ứng dụng:

```mermaid
graph TD
    MON[Hệ thống Giám sát & Cảnh báo SRE] --> M1[Tầng 1: Hạ tầng Phần cứng]
    MON --> M2[Tầng 2: Cơ sở dữ liệu SQLite WAL]
    MON --> M3[Tầng 3: API & Dịch vụ Express]
    MON --> M4[Tầng 4: Bộ nhớ AI & Nhận thức]

    M1 -->|CPU < 60%, RAM < 200MB, Disk > 5GB| A1[Cảnh báo Hạ tầng]
    M2 -->|Integrity OK, WAL size < 50MB, Locks = 0| A2[Cảnh báo Dữ liệu]
    M3 -->|Latency P95 < 300ms, 5xx Rate < 0.05%| A3[Cảnh báo Hiệu năng]
    M4 -->|Write-through 100%, Auto-hydration OK| A4[Cảnh báo Trí tuệ]
```

#### 1. Tầng Hạ tầng (Infrastructure Health):
- **Server Uptime**: Giám sát tiến trình qua PM2 (`pm2 status triai-botchat`). Tự động restart nếu bộ nhớ vượt ngưỡng 500MB (`max_memory_restart: '500M'`).
- **CPU Usage**: Ngưỡng an toàn $< 60\%$. Cảnh báo nếu duy trì trên 80% trong 5 phút liên tục.
- **RAM Usage**: Tiến trình Node.js duy trì ở mức $\approx 45 - 80\text{ MB}$. Cảnh báo nếu RSS vượt 250MB.
- **Disk Free Space**: Cảnh báo nếu dung lượng ổ đĩa khả dụng dưới 2GB.

#### 2. Tầng Cơ sở dữ liệu (Database Health):
- **Tính toàn vẹn**: Chạy định kỳ `PRAGMA integrity_check;` vào 03:00 AM mỗi ngày.
- **Kích thước file WAL (`triai.db-wal`)**: Nếu file WAL vượt quá 50MB, hệ thống tự động kích hoạt checkpoint an toàn (`PRAGMA wal_checkpoint(PASSIVE);`).
- **Tranh chấp khóa (Lock Contention)**: Đếm số lượng lỗi `SQLITE_BUSY` (ngưỡng cho phép = 0).

#### 3. Tầng Ứng dụng & API (Application Health):
- **Độ trễ API (Latency)**: Duy trì P50 $< 100\text{ ms}$, P95 $< 300\text{ ms}$.
- **Tỷ lệ lỗi HTTP 5xx**: Phải duy trì dưới 0.05%.
- **Tấn công dò quét (Brute-force spikes)**: Giám sát số lượng HTTP 401 và 403. Nếu phát hiện hơn 20 lần thử sai từ một IP trong 5 phút, tự động kích hoạt IP rate limit.

#### 4. Tầng Bộ nhớ AI & Nhận thức (AI Memory Health):
- Hàm `UnifiedMemoryCore.getMemoryHealth()` kiểm toán định kỳ số lượng context và mục tiêu hoạt động.
- Cảnh báo nếu có hiện tượng đứt gãy kết nối giữa RAM và SQLite bảng `ai_working_context`.

---

### II. CHÍNH SÁCH BẢO MẬT NHẬT KÝ (PRIVACY & LOGGING POLICY)

- **TUYỆT ĐỐI KHÔNG GHI NỘI DUNG NHẠY CẢM**:
  - Không ghi mật khẩu, password hash, JWT Secret hoặc API Key vào log file.
  - Không ghi số điện thoại khách hàng, thông tin thanh toán hoặc nội dung trò chuyện riêng tư của khách hàng vào access log công khai.
- Toàn bộ log lỗi chỉ lưu vết mã định danh (Session ID, User ID) và stack trace kỹ thuật để phục vụ việc chẩn đoán sự cố.

---

### III. MA TRẬN MỨC ĐỘ CẢNH BÁO & KÊNH THÔNG BÁO

| Cấp độ | Định nghĩa sự cố | Kênh thông báo | Thời gian phản hồi (SLA) |
| :---: | :--- | :--- | :---: |
| **SEV-0 (Khẩn cấp)** | Máy chủ ngừng hoạt động, DB hỏng hoặc phát hiện Split-brain | **SMS / Gọi trực tiếp Hotline 0982441446 (Anh Trí)** + Telegram SRE | **Ngay lập tức ($< 5$ phút)** |
| **SEV-1 (Nghiêm trọng)** | Độ trễ API $> 1000\text{ ms}$ trong 5 phút, lỗi 5xx $> 1\%$ | Telegram SRE Bot + Email kỹ thuật | **$< 15$ phút** |
| **SEV-2 (Cảnh báo)** | Bộ nhớ RAM tăng bất thường, phát hiện đợt brute-force | Email kỹ thuật & Dashboard giám sát | **$< 1$ giờ** |

---

### IV. KẾ HOẠCH THEO DÕI TĂNG CƯỜNG (HYPERCARE 72H)

Trong 72 giờ đầu tiên sau khi kích hoạt sản phẩm trên Production:
- Bố trí kỹ sư DevOps và QA trực giám sát 24/7.
- Kiểm tra dung lượng đĩa và kích thước file SQLite 2 giờ/lần.
- Thực hiện snapshot sao lưu bổ sung sau mỗi 12 giờ.
- Đánh giá độ hài lòng và độ mượt mà của khách hàng tương tác trên các kênh giao diện.

**TRẠNG THÁI: PASS (KẾ HOẠCH GIÁM SÁT ĐÃ THIẾT LẬP HOÀN CHỈNH)**
