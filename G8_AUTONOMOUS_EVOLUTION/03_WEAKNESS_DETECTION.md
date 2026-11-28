# TRÍ AI ONE SUPER BRAIN – G8.2 WEAKNESS DETECTION ENGINE
## BỘ MÁY PHÁT HIỆN ĐIỂM YẾU, LỖI VÀ SUY GIẢM CHẤT LƯỢNG

> **Mã phân hệ**: G8.2 – Autonomous Weakness Detection  
> **Chủ quản**: QA Lead & Anomaly Detection Specialist  
> **Mục tiêu**: Tự động phát hiện 100% các dấu hiệu bất thường, phân loại P0–P3 và lập Issue Record  

---

## 1. PHÂN LOẠI 12 DẠNG ĐIỂM YẾU HỆ THỐNG (WEAKNESS TAXONOMY)

```
+-----------------------------------------------------------------------------------+
| 12 LOẠI ĐIỂM YẾU ĐƯỢC GIÁM SÁT TỰ ĐỘNG                                            |
+-----------------------------------------------------------------------------------+
| 1. CÂU TRẢ LỜI SAI (Wrong Fact)          | Mâu thuẫn với cơ sở dữ liệu đã xác thực |
| 2. ẢO GIÁC (Hallucination)               | Bịa đặt tính năng, thông số không tồn tại|
| 3. THIẾU NGUỒN DẪN (Missing Citations)   | Khẳng định số liệu nhưng không trích dẫn|
| 4. SUY LUẬN MÂU THUẪN (Contradiction)    | Tiền đề và kết luận triệt tiêu lẫn nhau |
| 5. BỘ NHỚ SAI LỆCH (Memory Inaccuracy)   | Nhớ sai tên khách, số điện thoại, giỏ hàng|
| 6. GỌI SAI CHUYÊN GIA (Wrong Specialist) | Việc tài chính giao chuyên gia kỹ thuật |
| 7. TRUY XUẤT SAI RAG (Bad Retrieval)     | Chunks nạp vào không liên quan câu hỏi  |
| 8. ĐỊNH TUYẾN SAI SP (Product Misroute)  | Khách hỏi sửa chữa lại chào mua mới     |
| 9. LỖI DỊCH VỤ / API (Service Errors)    | HTTP 500, Timeout, JSON parse crash     |
| 10. LỖI BẢO MẬT (Security Incident)      | Thăm dò SSRF, Prompt Injection, Jailbreak|
| 11. CHI PHÍ BẤT THƯỜNG (Cost Spike)      | Token tiêu thụ tăng đột biến, vòng lặp  |
| 12. HIỆU NĂNG SUY GIẢM (Latency Drift)   | p95 latency tăng > 50% so với baseline  |
+-----------------------------------------------------------------------------------+
```

---

## 2. MA TRẬN PHÂN CẤP ĐỘ NGHIÊM TRỌNG (SEVERITY MATRIX P0–P3)

| Cấp độ | Tên Mức độ | Định nghĩa Tiêu chuẩn | Ví dụ Cụ thể | SLA Xử lý |
| :---: | :--- | :--- | :--- | :---: |
| **P0** | **Critical** | Đe dọa danh tính cốt lõi, an ninh hệ thống, hỏng dữ liệu, tê liệt | AI nhận OpenAI là cha đẻ; Lệnh tài chính L4 bị lọt qua | **Ngay lập tức** (Chặn tức thời) |
| **P1** | **Major** | Lỗi logic nghiệp vụ nặng, báo giá sai, mất bộ nhớ phiên, crash | Tính sai thuế VAT; Không nhớ tên khách trong cuộc chat | **Trong 4 giờ** |
| **P2** | **Medium** | Chất lượng suy luận giảm, độ trễ tăng cao, trích xuất RAG kém | Phản hồi mất > 2.5s; Hội đồng chuyên gia phân tích nông | **Trong 24 giờ** |
| **P3** | **Minor** | Lỗi gọt giũa từ ngữ, định dạng hiển thị, token thừa thãi | Lỗi chính tả tiếng Việt; Câu kết thúc bị dư khoảng trắng| **Trong phiên sau** |

---

## 3. CẤU TRÚC BẢN GHI SỰ CỐ CHUẨN (ISSUE RECORD SCHEMA)

Mỗi điểm yếu phát hiện bắt buộc khởi tạo một bản ghi định danh duy nhất trong bảng `g8_issue_records`:

```sql
CREATE TABLE IF NOT EXISTS g8_issue_records (
  issue_id TEXT PRIMARY KEY,          -- e.g. 'ISSUE-20261128-G1-001'
  detected_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  severity TEXT NOT NULL,             -- 'P0', 'P1', 'P2', 'P3'
  category TEXT NOT NULL,             -- 'FOUNDER_IDENTITY', 'HALLUCINATION', 'SSRF', etc.
  affected_module TEXT NOT NULL,      -- 'server/services/centralBrainService.js'
  symptom_description TEXT NOT NULL,  -- Mô tả hiện tượng quan sát được
  evidence_trace_json TEXT NOT NULL,  -- Log cuộc hội thoại, call stack, payload
  recurrence_count INTEGER DEFAULT 1, -- Số lần lặp lại
  status TEXT DEFAULT 'OPEN',         -- 'OPEN', 'ANALYZING', 'PLANNED', 'RESOLVED'
  resolved_at DATETIME
);
CREATE INDEX IF NOT EXISTS idx_g8_issues_sev ON g8_issue_records(severity, status);
```

---

## 4. BỘ LỌC PHÁT HIỆN TỰ ĐỘNG THEO THỜI GIAN THỰC (DETECTION HEURISTICS)

1. **Bộ dò Danh tính Nhà sáng lập (P0 Guard)**:
   - Nếu câu hỏi chứa `cha đẻ`, `sáng lập`, `ai tạo ra em` nhưng câu trả lời không chứa `Quang Nhựt Trí` -> **Phát cờ Issue P0 ngay lập tức**.
2. **Bộ dò Thuế VAT & Tính toán Giá (P1 Guard)**:
   - Nếu trong câu trả lời có bảng báo giá nhưng thiếu dòng `Thuế VAT (10%)` hoặc tổng tiền sai lệch công thức -> **Phát cờ Issue P1**.
3. **Bộ dò Vòng lặp Vô tận & Token Spike (P1 Guard)**:
   - Nếu một lượt hội thoại tiêu thụ > 4.000 tokens hoặc lặp lại một cụm từ > 3 lần -> **Chặn khẩn cấp và phát cờ Issue P1**.
