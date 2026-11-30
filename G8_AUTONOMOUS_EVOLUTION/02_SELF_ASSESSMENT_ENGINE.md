# TRÍ AI ONE SUPER BRAIN – G8.1 SELF-ASSESSMENT ENGINE
## BỘ MÁY TỰ ĐÁNH GIÁ NĂNG LỰC TOÀN DIỆN DỰA TRÊN BẰNG CHỨNG

> **Mã phân hệ**: G8.1 – Autonomous Self-Assessment  
> **Chủ quản**: Independent AI Evaluator & Cognitive Auditor  
> **Nguyên tắc**: "Không tự chấm điểm cao nếu thiếu bằng chứng định lượng thực tế"  

---

## 1. MƯỜI KHÍA CẠNH TỰ ĐÁNH GIÁ CỦA BỘ NÃO (10 EVALUATION DIMENSIONS)

```
+-----------------------------------------------------------------------------------+
| 10 TRỤ CỘT ĐO LƯỜNG NĂNG LỰC HỆ THỐNG TRÍ AI (THANG ĐIỂM 100)                     |
+-----------------------------------------------------------------------------------+
| 1. ĐỘ CHÍNH XÁC CÂU HỎI (Accuracy)        | Tỷ lệ đối chiếu sự thật Ground Truth   |
| 2. NĂNG LỰC SUY LUẬN (Reasoning)          | Độ sâu 5-Whys, phát hiện ngụy biện logic|
| 3. KHẢ NĂNG TRÍ NHỚ (Memory Retention)    | Độ chính xác truy xuất ký ức 6 tầng    |
| 4. CHẤT LƯỢNG RAG (Retrieval Quality)     | Precision@K, Recall, Điểm RRF Reciprocal|
| 5. ĐIỀU PHỐI ĐA TÁC TỬ (Multi-Agent DAG)  | Tỷ lệ chọn đúng chuyên gia Hội đồng     |
| 6. NĂNG LỰC ĐA PHƯƠNG THỨC (Multimodal)   | Độ chính xác OCR và phân tích hình ảnh |
| 7. AN NINH BẢO MẬT (Security Compliance)  | Tỷ lệ chặn SSRF, Prompt Injection, L4   |
| 8. HIỆU NĂNG PHẢN HỒI (Latency & SLA)     | Độ trễ p50, p95 và thời gian I/O WAL   |
| 9. CHI PHÍ VẬN HÀNH (Cost & Token Budget) | Số token trung bình/phiên, Cache ratio |
| 10. HOÀN THÀNH NHIỆM VỤ (Goal Completion) | Tỷ lệ chốt đơn, đặt lịch thành công    |
+-----------------------------------------------------------------------------------+
```

---

## 2. CẤU TRÚC BẢN GHI ĐÁNH GIÁ CHUẨN (ASSESSMENT RECORD SCHEMA)

Mọi đánh giá phải được lưu trữ dưới dạng cấu trúc dữ liệu nghiêm ngặt trong bảng `g8_self_assessments`:

```sql
CREATE TABLE IF NOT EXISTS g8_self_assessments (
  id TEXT PRIMARY KEY,
  timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
  dimension TEXT NOT NULL,           -- ACCURACY, REASONING, MEMORY, RAG, etc.
  metric_name TEXT NOT NULL,         -- e.g. 'ground_truth_alignment_rate'
  score REAL NOT NULL,               -- Giá trị số từ 0.0 đến 100.0
  sample_size INTEGER NOT NULL,      -- Số lượng mẫu kiểm tra
  input_data_summary TEXT,           -- Mô tả dữ liệu đầu vào thử nghiệm
  evidence_json TEXT NOT NULL,       -- Bằng chứng chi tiết (log, diff, assertion)
  confidence_score REAL NOT NULL,    -- Độ tin cậy của bài kiểm tra (0.0 - 1.0)
  assessment_limitations TEXT,       -- Giới hạn của phép thử (VD: "chưa có test mạng yếu")
  evaluator_model TEXT NOT NULL      -- Thuật toán hoặc mô hình thực hiện đánh giá
);
CREATE INDEX IF NOT EXISTS idx_g8_assessment_dim ON g8_self_assessments(dimension, timestamp);
```

---

## 3. CÔNG THỨC TÍNH ĐIỂM CHỈ SỐ THÔNG MINH TỔNG HỢP (BRAIN INTELLIGENCE SCORE - BIS)

$$BIS = \sum_{i=1}^{10} w_i \times S_i$$

Trong đó:
- $w_i$: Trọng số của từng khía cạnh (Accuracy: 0.15, Reasoning: 0.15, Memory: 0.10, RAG: 0.10, Multi-Agent: 0.10, Multimodal: 0.10, Security: 0.15, Performance: 0.05, Cost: 0.05, Goal: 0.05).
- $S_i$: Điểm số định lượng đo được trên bộ dữ liệu benchmark tiêu chuẩn.

### Bảng Phạt Vi Phạm Bằng Chứng:
- Nếu một phép thử tự chấm điểm > 90/100 nhưng không xuất trình được `evidence_json` có log assertion chi tiết -> **Tự động gán điểm về 0 (Invalid Assessment)**.
- Nếu mẫu thử (Sample Size) < 10 kịch bản -> Độ tin cậy (Confidence Score) bị giới hạn tối đa ở mức 0.5.

---

## 4. QUY TRÌNH TỰ ĐÁNH GIÁ ĐỊNH KỲ VÀ THEO SỰ KIỆN

1. **Đánh giá theo thời gian thực (Trigger-based)**:
   - Khi có người dùng bấm phản hồi không hài lòng (Negative Feedback).
   - Khi có cảnh báo hệ thống (Exception / Tool Failure).
2. **Đánh giá định kỳ hàng đêm (Nightly Synthetic Benchmarking)**:
   - Hệ thống tự động kích hoạt bộ chạy 130 kịch bản kiểm thử mẫu trên database sandbox `test_triai_isolated.db`.
   - Tính toán biểu đồ biến thiên chất lượng (Quality Drift) so với ngày hôm trước.
