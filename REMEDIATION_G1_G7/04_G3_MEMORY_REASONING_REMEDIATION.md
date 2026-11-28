# TRÍ AI ONE SUPER BRAIN – G3 MEMORY & REASONING REMEDIATION
## BỘ NHỚ 6 TẦNG BỀN VỮNG & ĐỘNG CƠ SUY LUẬN NHẬN THỨC CAO CẤP

> **Mã cổng**: G3 – Memory & Cognitive Reasoning  
> **Chủ quản**: Memory Systems Engineer, AI/ML Engineer  
> **Mức độ ưu tiên**: P1 – High  
> **Khắc phục lỗi cốt lõi**: DEF-04 (Mất bộ nhớ làm việc khi restart server)  

---

## 1. TÁI CẤU TRÚC 6-TIER UNIFIED MEMORY CORE BỀN VỮNG

Hiện tại, `UnifiedMemoryCore` đã có kiến trúc 6 tầng rất toàn diện, nhưng hai cấu trúc dữ liệu quan trọng là `workingContextStore` và `goalStackStore` đang lưu trữ bằng `Map` trên RAM. Khi hệ thống khởi động lại, các mục tiêu dở dang và ngữ cảnh suy luận tức thời bị xóa sạch.

```
+-----------------------------------------------------------------------------------+
| 6-TIER UNIFIED MEMORY ARCHITECTURE (BỀN VỮNG HOÀN TOÀN TRÊN SQLITE WAL)           |
+-----------------------------------------------------------------------------------+
| 1. WORKING MEMORY      | Bảng `ai_working_context` (Lưu Goal Stack & Active Context)|
| 2. SHORT-TERM EPISODIC | Bảng `chat_messages` (30 lượt hội thoại gần nhất)        |
| 3. LONG-TERM EPISODIC  | Bảng `ai_session_summaries` (Tóm tắt các phiên trước)     |
| 4. SEMANTIC MEMORY     | Bảng `ai_memories` (Sự thật ngữ nghĩa, gắn thẻ Truth Tag) |
| 5. PROCEDURAL MEMORY   | Bảng `ai_skills` & Tool Registry (Quy trình thao tác)    |
| 6. METACOGNITIVE MEMORY| Bảng `ai_reflections` (Nhật ký tự soi chiếu và sửa sai)  |
+-----------------------------------------------------------------------------------+
```

### 1.1 Chi tiết Schema Bảng `ai_working_context`:
```sql
CREATE TABLE IF NOT EXISTS ai_working_context (
  session_id TEXT PRIMARY KEY,
  user_id TEXT,
  active_goal TEXT,
  goal_stack_json TEXT, -- JSON Array các mục tiêu phân cấp
  context_data_json TEXT, -- Biến trạng thái, entity đang xử lý
  last_accessed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_working_context_user ON ai_working_context(user_id);
```

### 1.2 Truth Tagging & Contradiction Resolution:
Mỗi sự thật nạp vào Semantic Memory được gán 1 trong 4 nhãn chuẩn mực:
- `VERIFIED`: Đã được kiểm chứng từ tài liệu chính thức hoặc xác nhận bởi Nhà sáng lập/Admin.
- `OBSERVED`: Thu thập trực tiếp qua hành vi/tương tác của người dùng.
- `INFERRED`: Suy luận logic từ các sự kiện đã biết (có điểm tin cậy Confidence Score).
- `ASSUMED`: Giả định tạm thời chờ xác nhận thêm.
- **Cơ chế hòa giải mâu thuẫn**: Khi một thông tin mới mâu thuẫn với thông tin cũ, hệ thống không tự ý ghi đè mà ghi vết vào `ai_memory_contradictions`, tính toán lại trọng số bằng chứng và xin xác nhận nếu cần.

---

## 2. ĐỘNG CƠ SUY LUẬN NHẬN THỨC (COGNITIVE REASONING ENGINE)

Được kích hoạt tự động khi người dùng đặt các câu hỏi phân tích, xử lý sự cố phức tạp hoặc tư vấn đầu tư:

### 2.1 Phương pháp 5-Whys Root Cause Analysis (Tìm nguyên nhân gốc rễ):
- Không dừng lại ở triệu chứng bề mặt.
- Tự động đào sâu 5 tầng câu hỏi *"Tại sao"* để tìm ra căn nguyên của sự cố thiết bị hoặc bài toán nghiệp vụ, đưa ra giải pháp phòng ngừa dài hạn.

### 2.2 Ma trận Đánh giá CapEx / OpEx & ROI Matrix:
- Phân tích chi phí đầu tư ban đầu (Capital Expenditure - CapEx) đối chiếu chi phí vận hành bảo trì hàng năm (Operating Expenditure - OpEx).
- Tự động lập bảng phân tích hoàn vốn (Payback Period) và tỷ suất hoàn vốn đầu tư (ROI).

### 2.3 Bộ phát hiện Ngụy biện & Xu hướng Tâm lý (Fallacy & Bias Detection):
- Nhận diện ngụy biện Chi phí Chìm (Sunk Cost Fallacy): Ngăn người dùng tiếp tục đổ tiền sửa chữa thiết bị quá đát.
- Nhận diện Thiên kiến Xác nhận (Confirmation Bias) và Neo tâm lý (Anchoring Bias) trong mua sắm và ra quyết định.

---

## 3. CỔNG TỰ KIỂM CHỨNG CHẤT LƯỢNG (SELF-VERIFICATION QUALITY GATE)

Trước khi gửi câu trả lời ra ngoài, `SelfVerificationQualityGate` kiểm toán độc lập:
1. **Kiểm tra tính có căn cứ (Ground Truth Check)**: Đối chiếu với cơ sở dữ liệu sản phẩm, không cho phép bịa đặt thông số kỹ thuật.
2. **Kiểm tra Thuế VAT 10% & Tính toán Tài chính**: Xác minh độ chính xác của bảng báo giá, công thức cộng thuế VAT 10% bắt buộc.
3. **Bộ lọc Ngăn chặn Hallucination**: Tự động chặn và viết lại những câu trả lời có độ tin cậy < 80%.

---

## 4. KẾ HOẠCH KIỂM THỬ G3

- **Kiểm thử bền vững Working Memory**: Tạo phiên làm việc với 3 sub-goals -> Giả lập restart server (xóa sạch memory process) -> Khôi phục phiên -> Xác minh Goal Stack còn nguyên vẹn 100%.
- **Kiểm thử 5-Whys**: Chạy kịch bản sự cố máy in mạng kẹt giấy -> Phải phân tích đủ 5 cấp độ nguyên nhân.
- **Kiểm thử Thuế VAT 10%**: Chạy 20 kịch bản báo giá sản phẩm -> 100% kết quả có dòng thuế VAT 10% và tổng giá chuẩn xác đến từng đồng.
