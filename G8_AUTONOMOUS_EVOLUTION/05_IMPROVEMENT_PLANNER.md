# TRÍ AI ONE SUPER BRAIN – G8.4 IMPROVEMENT PLANNER
## BỘ MÁY LẬP KẾ HOẠCH CẢI TIẾN TỰ ĐỘNG & BẢO TOÀN AN TOÀN

> **Mã phân hệ**: G8.4 – Autonomous Improvement Planner  
> **Chủ quản**: Chief AI Architect & Systems Planner  
> **Quy tắc vàng**: "Mọi đề xuất sửa đổi source code phải chờ Chủ sở hữu trực tiếp phê duyệt"  

---

## 1. QUY TRÌNH 8 BƯỚC THIẾT KẾ KẾ HOẠCH CẢI TIẾN

Khi nhận được báo cáo RCA từ G8.3, `ImprovementPlanner` tự động sinh ra một hồ sơ cải tiến toàn diện:

```
+-----------------------------------------------------------------------------------+
| 8 BƯỚC LẬP KẾ HOẠCH CẢI TIẾN TỰ ĐỘNG CỦA G8                                       |
+-----------------------------------------------------------------------------------+
| 1. XÁC ĐỊNH MỤC TIÊU (Objective)       | Chỉ số KPI định lượng cần đạt được       |
| 2. ĐỀ XUẤT CÁC PHƯƠNG ÁN (Options)    | Tối thiểu 2 phương án kỹ thuật khả thi   |
| 3. SO SÁNH LỢI ÍCH & RỦI RO (Trade-off)| Phân tích ma trận Ưu/Nhược điểm từng PA  |
| 4. DỰ BÁO CHI PHÍ (Cost Forecast)     | Tính toán số token, chi phí API, CPU/RAM |
| 5. TỆP TIN BỊ ẢNH HƯỞNG (File Impact)  | Danh sách file, dòng code, hàm liên đới  |
| 6. TÁC ĐỘNG API & DB (API/DB Impact)   | Endpoint REST, schema SQLite chịu tác động|
| 7. KẾ HOẠCH ROLLBACK (Rollback Plan)  | Kịch bản phục hồi khẩn cấp nếu gặp sự cố |
| 8. TIÊU CHÍ NGHIỆM THU (Acceptance)   | Bộ điều kiện logic assertion kiểm thử    |
+-----------------------------------------------------------------------------------+
```

---

## 2. CẤU TRÚC ĐỀ XUẤT CẢI TIẾN CHUẨN (IMPROVEMENT PROPOSAL SCHEMA)

Mọi đề xuất được lưu trữ trong bảng `g8_improvement_proposals`:

```sql
CREATE TABLE IF NOT EXISTS g8_improvement_proposals (
  proposal_id TEXT PRIMARY KEY,        -- e.g. 'PROP-20261128-G1-001'
  rca_id TEXT NOT NULL,
  title TEXT NOT NULL,
  target_metric TEXT NOT NULL,         -- e.g. 'founder_recognition_rate: 65% -> 100%'
  recommended_option_json TEXT NOT NULL,
  alternative_options_json TEXT NOT NULL,
  risk_assessment TEXT NOT NULL,
  cost_forecast_json TEXT NOT NULL,
  affected_files_json TEXT NOT NULL,
  affected_apis_json TEXT NOT NULL,
  affected_db_json TEXT NOT NULL,
  rollback_strategy TEXT NOT NULL,
  acceptance_criteria_json TEXT NOT NULL,
  status TEXT DEFAULT 'PROPOSED',      -- 'PROPOSED', 'APPROVED', 'SANDBOX_TESTING', 'VALIDATED', 'REJECTED'
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  approved_by TEXT,                    -- Bắt buộc là 'Quang Nhựt Trí'
  approved_at DATETIME,
  FOREIGN KEY (rca_id) REFERENCES g8_rca_records(rca_id)
);
```

---

## 3. VÍ DỤ ĐỀ XUẤT ĐỐI CHẤU HAI PHƯƠNG ÁN KỸ THUẬT

### Bài toán: Nâng cấp Working Memory từ RAM sang SQLite WAL (DEF-04)
- **Phương án A (Lưu trữ Bảng Riêng `ai_working_context`)**:
  - *Ưu điểm*: Tách bạch dữ liệu phiên, tốc độ đọc ghi WAL độc lập cực nhanh (< 2ms), dễ dọn dẹp các phiên hết hạn (TTL 24h).
  - *Nhược điểm*: Phải tạo thêm 1 bảng mới trong migration.
  - *Đánh giá rủi ro*: Cực thấp (0.1%), không chạm vào các bảng cũ.
  - *Khuyến nghị*: **CHỌN PHƯƠNG ÁN A**.
- **Phương án B (Nhồi chung vào cột `metadata_json` của bảng `chat_sessions`)**:
  - *Ưu điểm*: Không cần tạo bảng mới.
  - *Nhược điểm*: Làm phình to bảng sessions, gây nghẽn I/O khi lưu trữ Goal Stack phức tạp, rủi ro lock database.
  - *Khuyến nghị*: **LOẠI BỎ**.

---

## 4. RÀO CẢN BẢO VỆ MÃ NGUỒN (SOURCE CODE PROTECTION GATE)

- Mặc dù hệ thống AI tự xây dựng đề xuất cải tiến và viết mã patch thử nghiệm, nhưng lệnh `git commit` hoặc sửa trực tiếp vào file mã nguồn hệ thống sẽ bị chặn 100% bởi `FounderGovernanceHook`.
- Chỉ khi bản ghi trong bảng `g8_improvement_proposals` có trường `approved_by = 'Quang Nhựt Trí'` và chữ ký xác thực số, quyền sửa đổi trên nhánh tính năng mới được mở khóa.
