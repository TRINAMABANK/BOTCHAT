# TRÍ AI ONE SUPER BRAIN – G8.3 ROOT CAUSE ANALYSIS (RCA)
## BỘ MÁY PHÂN TÍCH NGUYÊN NHÂN GỐC RỄ & CHỐNG SỬA CHỮA PHẦN NGỌN

> **Mã phân hệ**: G8.3 – Cognitive Root Cause Analysis  
> **Chủ quản**: Chief AI Architect & Systems Diagnostician  
> **Nguyên tắc cốt tử**: "Tuyệt đối không vá triệu chứng bề mặt trong khi bỏ qua nguyên nhân gốc"  

---

## 1. KHUNG 6 TẦNG BÓC TÁCH BÀI TOÁN SỰ CỐ (6-TIER RCA TAXONOMY)

Khi một Issue Record được tạo ra từ G8.2, G8.3 kích hoạt quy trình điều tra phân tầng:

```
+-----------------------------------------------------------------------------------+
| 1. TRIỆU CHỨNG (Symptom)             | Hiện tượng quan sát thấy bên ngoài         |
| 2. NGUYÊN NHÂN TRỰC TIẾP (Direct)    | Đoạn code hoặc hàm trực tiếp kích hoạt lỗi |
| 3. NGUYÊN NHÂN GỐC RỄ (Root Cause)   | Khiếm khuyết kiến trúc sâu xa tiềm ẩn       |
| 4. MỨC ĐỘ TÁC ĐỘNG (Impact)          | Hậu quả kinh doanh và độ tin cậy hệ thống  |
| 5. PHẠM VI ẢNH HƯỞNG (Blast Radius)  | Những module, API và sản phẩm bị liên đới  |
| 6. PHƯƠNG ÁN XỬ LÝ GỐC (Remediation) | Giải pháp triệt tiêu vĩnh viễn nguy cơ lỗi |
+-----------------------------------------------------------------------------------+
```

---

## 2. VÍ DỤ PHÂN TÍCH THỰC TẾ: LỖI DANH TÍNH NHÀ SÁNG LẬP (DEF-01)

Để minh họa sự khác biệt sinh tử giữa việc sửa phần ngọn và xử lý nguyên nhân gốc:

```mermaid
graph TD
    SYM["1. Triệu chứng: Bot nói do OpenAI tạo ra, không biết Anh Quang Nhựt Trí"]
    DIR["2. Nguyên nhân trực tiếp: Regex tại centralBrainService.js xóa chữ 'Quang Nhựt Trí'"]
    ROOT["3. NGUYÊN NHÂN GỐC: Bộ lọc Sanitizer đặt ở tầng toàn cục (Global Output Post-processor), không phân biệt ngữ cảnh Bán hàng vs Tra cứu Danh tính"]
    IMP["4. Tác động: Tổn hại nghiêm trọng bản quyền, phủ nhận công sức người sáng lập"]
    BLAST["5. Phạm vi ảnh hưởng: Toàn bộ 6 sản phẩm (Sales, Secretary, Doctor, Consultant, Edu, Enterprise)"]
    REM["6. Giải pháp gốc: Tách biệt bộ lọc theo Intent, xây dựng FounderIdentityEngine chạy trước LLM và ghim chặt Verified Prompt"]

    SYM --> DIR --> ROOT --> IMP --> BLAST --> REM
```

### So sánh cách xử lý:
- **Cách sửa triệu chứng (SAI LẦM - BỊ CẤM)**: Chỉ viết thêm một dòng if/else thô sơ đè chữ *"Anh Quang Nhựt Trí"* vào cuối chuỗi phản hồi. Kết quả: Khi người dùng hỏi bằng tiếng Anh hoặc hỏi lắt léo, bot vẫn trả lời lung tung.
- **Cách xử lý nguyên nhân gốc (CHUẨN DOANH NGHIỆP)**: Tái cấu trúc pipeline xử lý, định tuyến Intent `FOUNDER_IDENTITY` qua mô-đun xác thực tiền xử lý, ghim chặt System Prompt cho mọi LLM, và tinh chỉnh Regex Sanitizer chỉ có hiệu lực với từ ngữ xưng hô bán hàng.

---

## 3. PHƯƠNG PHÁP BIỂU ĐỒ XƯƠNG CÁ (ISHIKAWA) CHO LỖI AI COGNITIVE

```
  DỮ LIỆU (DATA)                  MÔ HÌNH (MODEL)               MÃ NGUỒN (CODE)
  Thiếu ground truth              Mô hình ngoại hallucinate     Regex lọc quá đà
  Tài liệu RAG lỗi thời           Temperature quá cao          Chưa import module
         \                               |                              /
          \                              |                             /
           +-----------------------------+----------------------------+---------> SỰ CỐ AI
          /                              |                             \
         /                               |                              \
  HẠ TẦNG (INFRA)                NGỮ CẢNH (PROMPT)             PHÂN QUYỀN (RBAC)
  SQLite lock delay              Prompt thiếu chỉ thị          Chưa chặn L4 qua chat
  RAM Map mất khi restart        Mâu thuẫn vai trò Persona     Thiếu JWT check
```

---

## 4. CẤU TRÚC BẢN GHI PHÂN TÍCH NGUYÊN NHÂN GỐC (RCA RECORD SCHEMA)

```sql
CREATE TABLE IF NOT EXISTS g8_rca_records (
  rca_id TEXT PRIMARY KEY,
  issue_id TEXT NOT NULL,
  symptom TEXT NOT NULL,
  direct_cause TEXT NOT NULL,
  root_cause TEXT NOT NULL,
  impact_assessment TEXT NOT NULL,
  blast_radius_json TEXT NOT NULL,    -- Danh sách file, route, table bị ảnh hưởng
  five_whys_breakdown_json TEXT,      -- Chi tiết 5 tầng câu hỏi 'Tại sao'
  proposed_strategy TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (issue_id) REFERENCES g8_issue_records(issue_id)
);
```
