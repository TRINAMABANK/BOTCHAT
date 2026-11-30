# TRÍ AI ONE SUPER BRAIN – G8.5 SANDBOX EXPERIMENTS ENGINE
## MÔI TRƯỜNG THỬ NGHIỆM BIỆT LẬP VÀ ĐÁNH GIÁ THUẬT TOÁN

> **Mã phân hệ**: G8.5 – Isolated Sandbox Experimentation  
> **Chủ quản**: AI/ML Engineer & QA Sandbox Lead  
> **Nguyên tắc an toàn**: Không thử nghiệm trên dữ liệu khách hàng thật – Không ghi đè Production – Không tự merge code  

---

## 1. THIẾT KẾ MÔI TRƯỜNG CÁCH LY (SANDBOX ISOLATION ARCHITECTURE)

Để đảm bảo thử nghiệm thuật toán và phiên bản cải tiến an toàn 100%, hệ thống thiết lập một không gian làm việc biệt lập hoàn toàn:

```
+-----------------------------------------------------------------------------------+
| G8 SANDBOX VIRTUAL CONTAINER (MÔI TRƯỜNG BIỆT LẬP)                               |
+-----------------------------------------------------------------------------------+
| 1. CƠ SỞ DỮ LIỆU CÔ LẬP     | `data/test_triai_isolated.db` (Chạy trên WAL riêng) |
| 2. DỮ LIỆU THỬ NGHIỆM       | 100% Synthetic Benchmarks (Dữ liệu giả lập chuẩn hóa)|
| 3. MẠNG NGOẠI VI            | Cấm gọi API ngoài không xác thực, chặn SSRF         |
| 4. BỘ NHỚ LÀM VIỆC TẠM      | Vùng nhớ Worker Thread riêng, tự động giải phóng    |
| 5. PHẠM VI MÃ NGUỒN         | Chỉ chạy trên nhánh `feature/g8-autonomous-evolution|
+-----------------------------------------------------------------------------------+
```

---

## 2. NĂM LOẠI HÌNH THỬ NGHIỆM ĐƯỢC PHÉP CHẠY TRONG SANDBOX

1. **A/B Testing Biến thể Prompt (Prompt Engineering Optimization)**:
   - Thử nghiệm 3 biến thể câu lệnh hệ thống khác nhau cho AI Sales để đo lường tỷ lệ chốt đơn và tỷ lệ tuân thủ chính sách giá.
2. **So sánh Thuật toán RAG Retrieval**:
   - Chạy song song tìm kiếm Vector Dense thuần túy vs Hybrid RAG (Dense + BM25 RRF).
   - Đo lường chỉ số Mean Reciprocal Rank (MRR) và Precision@3.
3. **Thử nghiệm Bộ nhớ 6 Tầng (Memory Stress Test)**:
   - Tạo chuỗi hội thoại giả lập 100 lượt quay quanh 10 chủ đề để kiểm tra khả năng không bị "nhớ nhầm" hoặc mất ngữ cảnh.
4. **Tối ưu hóa Điều phối Đa tác tử (DAG Orchestration Benchmark)**:
   - Đo lường thời gian thực thi DAG song song vs tuần tự trên các truy vấn chiến lược doanh nghiệp.
5. **Kiểm thử Tương thích Ngược (Regression Guard Benchmark)**:
   - Chạy toàn bộ 15 bộ test master để đảm bảo thuật toán mới không phá vỡ bất kỳ tính năng cũ nào của G1–G7.

---

## 3. CẤU TRÚC BẢN GHI THỬ NGHIỆM (EXPERIMENT RECORD SCHEMA)

Bảng `g8_experiments` ghi nhận toàn bộ thông số và kết quả đo lường:

```sql
CREATE TABLE IF NOT EXISTS g8_experiments (
  experiment_id TEXT PRIMARY KEY,       -- e.g. 'EXP-20261128-RAG-001'
  proposal_id TEXT NOT NULL,
  experiment_type TEXT NOT NULL,        -- 'PROMPT_AB', 'RAG_ALGO', 'MEMORY_BENCH'
  baseline_metrics_json TEXT NOT NULL,  -- Kết quả phiên bản cũ
  candidate_metrics_json TEXT NOT NULL, -- Kết quả phiên bản thử nghiệm
  diff_analysis_json TEXT NOT NULL,     -- So sánh % tăng/giảm từng chỉ số
  synthetic_dataset_id TEXT NOT NULL,   -- Mã bộ test dữ liệu giả lập sử dụng
  status TEXT DEFAULT 'COMPLETED',      -- 'RUNNING', 'COMPLETED', 'FAILED', 'ABORTED'
  started_at DATETIME,
  completed_at DATETIME,
  safety_audit_passed INTEGER DEFAULT 1, -- 1: Đạt an toàn dữ liệu, 0: Vi phạm
  FOREIGN KEY (proposal_id) REFERENCES g8_improvement_proposals(proposal_id)
);
```

---

## 4. QUY TRÌNH HỦY THỬ NGHIỆM KHẨN CẤP (CIRCUIT BREAKER)

Nếu trong quá trình chạy sandbox xảy ra bất kỳ hiện tượng nào sau đây:
- Thời gian chạy một bài test vượt quá 30 giây (CPU hung).
- Bộ nhớ RAM của worker thread tăng vượt quá 500MB (Memory leak).
- Lệnh thử nghiệm cố tình truy vấn file ngoài thư mục cho phép.

-> **Hệ thống ngắt ngay lập tức (Kill Worker)**, đánh dấu trạng thái `ABORTED`, xóa sạch tệp tạm thời và ghi nhận cảnh báo an ninh.
