# TRÍ AI ONE SUPER BRAIN – G8 UNIFIED DASHBOARD
## THIẾT KẾ GIAO DIỆN QUẢN TRỊ TIẾN HÓA THỜI GIAN THỰC (10 PHÂN KHU)

> **Mã thiết kế**: UI-G8-DASHBOARD  
> **Người sử dụng chính**: Anh Quang Nhựt Trí & Hội đồng Kỹ thuật  
> **Nguyên tắc dữ liệu**: 100% Số liệu đo lường thực tế từ SQLite WAL – Tuyệt đối không sinh dữ liệu giả lập (No Mock)  

---

## 1. MƯỜI PHÂN KHU CHỨC NĂNG CỦA G8 DASHBOARD

```
+-----------------------------------------------------------------------------------+
|                        TRÍ AI ONE SUPER BRAIN - G8 DASHBOARD                      |
+------------------------------------+----------------------------------------------+
| [1] SỨC KHỎE BỘ NÃO (Brain Health) | [2] ĐIỂM SỐ TRÍ TUỆ (Intelligence Score: BIS)|
| - Uptime: 99.98%                   | - Điểm tổng hợp: 96.4 / 100                  |
| - RAM: 185 MB | SQLite WAL: Normal | - Accuracy: 98.2% | Reasoning: 94.5%        |
+------------------------------------+----------------------------------------------+
| [3] GIÁM SÁT ĐIỂM YẾU (Weakness)   | [4] ĐỀ XUẤT CẢI TIẾN (Improvement Proposals) |
| - 0 P0 | 1 P1 | 2 P2 | 4 P3        | - PROP-G1-001: Founder Identity Enforcement  |
| - Cảnh báo: Thuế VAT 10% cần soát  | - Trạng thái: Chờ Anh Trí phê duyệt          |
+------------------------------------+----------------------------------------------+
| [5] TRUNG TÂM THỬ NGHIỆM (Sandbox) | [6] KIỂM CHỨNG HỌC HỎI (Learning Verify)     |
| - EXP-RAG-004: Hybrid RRF vs Dense | - 14 Chunks mới tiếp nhận từ Website         |
| - Kết quả: MRR tăng +14.2%         | - Trạng thái: Đã kiểm chứng SHA-256          |
+------------------------------------+----------------------------------------------+
| [7] GIÁM SÁT HIỆU NĂNG (Perf SLA)  | [8] TỐI ƯU HÓA CHI PHÍ (Cost Optimizer)      |
| - Latency p50: 310ms               | - Token trung bình: 640 tok/turn             |
| - Latency p95: 1.050ms (Đạt SLA)   | - Tỷ lệ trúng cache RAM: 42%                 |
+------------------------------------+----------------------------------------------+
| [9] HỘ VỆ HỒI QUY (Regression Guard| [10] TRUNG TÂM DUYỆT NHÀ SÁNG LẬP (Founder)  |
| - 15/15 Master Suites: 100% PASS   | - [XEM DIFF CODE] [XEM KẾT QUẢ SANDBOX]      |
| - Tenant Isolation: Tuyệt đối      | - [NÚT PHÊ DUYỆT PHÁT HÀNH - ANH TRÍ KÝ]     |
+------------------------------------+----------------------------------------------+
```

---

## 2. KIẾN TRÚC KẾT NỐI DỮ LIỆU THẬT (REAL TELEMETRY PIPELINE)

```
[Server Express Backend / SQLite WAL]
                  |
                  | [Server-Sent Events (SSE) / WebSocket: /api/g8/telemetry]
                  v
[React Frontend Client (G8Dashboard.jsx)]
  +-- useBrainHealth(): Polling trạng thái tiến trình Node.js & SQLite stats
  +-- useIntelligenceScore(): Lấy chỉ số mới nhất từ `g8_self_assessments`
  +-- useWeaknessMonitor(): Truy vấn danh sách `g8_issue_records` (status='OPEN')
  +-- useFounderApproval(): Gửi API POST /api/g8/founder-approval kèm mã PIN 2FA
```

---

## 3. KHU VỰC PHÊ DUYỆT CỦA NHÀ SÁNG LẬP (FOUNDER APPROVAL WORKFLOW)

Tại Phân khu [10], giao diện hiển thị bảng đối chiếu trực quan (Side-by-side Diff Inspector):
1. **Thông tin Đề xuất**: Mã đề xuất, Lý do cải tiến, File bị ảnh hưởng.
2. **So sánh Trước và Sau (Before/After Metrics)**:
   - *Độ chính xác*: 88% -> 99.5% (+11.5%).
   - *Độ trễ*: 450ms -> 320ms (-130ms).
   - *Số bài test Pass*: 15/15 bộ test đạt 100%.
3. **Thao tác Quyết định**:
   - `[BÁC BỎ ĐỀ XUẤT]`: Gửi lệnh từ chối, yêu cầu AI làm lại.
   - `[PHÊ DUYỆT PHÁT HÀNH]`: Bắt buộc nhập mã PIN cá nhân của Anh Quang Nhựt Trí để mở khóa merge vào `main`.
