# TRÍ AI ONE SUPER BRAIN – G2 KNOWLEDGE & LEARNING REMEDIATION
## HỆ THỐNG TIẾP NHẬN TRI THỨC ĐA NGUỒN & HỌC TẬP LIÊN TỤC

> **Mã cổng**: G2 – Knowledge & Verified Learning  
> **Chủ quản**: RAG & Knowledge Engineer, AI/ML Engineer  
> **Mức độ ưu tiên**: P1 – High  
> **Mục tiêu**: Xây dựng đường ống hợp nhất (Unified Pipeline) cho Document Upload, Web Crawling và Hybrid RAG  

---

## 1. THIẾT KẾ ĐƯỜNG ỐNG TRI THỨC HỢP NHẤT (UNIFIED KNOWLEDGE PIPELINE)

Trước đây, việc nạp tài liệu và cào web đi qua hai nhánh phân tán, thiếu kiểm soát deduplication và chưa tối ưu hóa việc phân đoạn ngữ nghĩa (semantic chunking). Trong Phase 2, một đường ống duy nhất được thiết lập:

```
[Nguồn Dữ liệu]
 +-- Document Upload (PDF, DOCX, XLSX, PPTX, TXT, MD, Images/OCR)
 +-- Website Crawler (URLs, Domain Scan, Sitemap)
 +-- Internet Research / Expert Input
          |
          v
+-------------------------------------------------------------+
| 1. INGESTION & FORMAT NORMALIZER                            |
| - Giải mã định dạng: Mammoth (DOCX), PDF-Parse, SheetJS     |
| - Trích xuất siêu dữ liệu: Tên file, URL nguồn, Tác giả     |
| - Làm sạch ký tự lạ, chuẩn hóa Unicode tiếng Việt UTF-8     |
+-------------------------------------------------------------+
          |
          v
+-------------------------------------------------------------+
| 2. CONTENT HASHING & DEDUPLICATION                          |
| - Tính toán mã băm SHA-256 nội dung                         |
| - Đối soát bảng `knowledge_documents` tránh nạp trùng lặp   |
+-------------------------------------------------------------+
          |
          v
+-------------------------------------------------------------+
| 3. SEMANTIC CHUNKING & CLASSIFICATION                       |
| - Phân đoạn thông minh theo tiêu đề, đoạn văn (500-1000 tok)|
| - Gối đầu (Overlap): 100 tokens để giữ mạch văn bản         |
| - Gắn thẻ phân loại: Kỹ thuật, Chính sách, Sản phẩm, Y tế...|
+-------------------------------------------------------------+
          |
          v
+-------------------------------------------------------------+
| 4. EMBEDDING GENERATION & HYBRID STORAGE                    |
| - Vector Embeddings: Text-Embedding-3-Small / Gemini Embed |
| - Lưu trữ vector JSON & Metadata vào `knowledge_chunks`     |
| - Cập nhật bảng FTS5 SQLite cho tìm kiếm BM25 toàn văn      |
+-------------------------------------------------------------+
          |
          v
+-------------------------------------------------------------+
| 5. CENTRAL BRAIN HYBRID RETRIEVAL (Dense Vector + BM25 RRF) |
+-------------------------------------------------------------+
```

---

## 2. NÂNG CẤP DOCUMENT INTELLIGENCE

1. **Hỗ trợ đầy đủ định dạng doanh nghiệp**:
   - **PDF**: Xử lý bảng biểu đa cột, bảo toàn định dạng số và công thức.
   - **Office (DOC, DOCX, XLS, XLSX, PPT, PPTX)**: Trích xuất nội dung tế bào bảng tính, ghi chú slide thuyết trình.
   - **Văn bản phi cấu trúc (TXT, MD)**: Giữ nguyên cấu trúc phân cấp Markdown.
   - **Tài liệu dạng ảnh (Scanned/OCR)**: Kết hợp Engine OCR để trích xuất văn bản từ hóa đơn, hợp đồng scan.
2. **Theo dõi tiến trình thời gian thực (Real-time Progress)**:
   - WebSocket/SSE phát tín hiệu theo tỷ lệ % xử lý: `Uploaded (10%) -> Parsed (30%) -> Chunked (60%) -> Embedded (90%) -> Completed (100%)`.

---

## 3. NÂNG CẤP WEBSITE CRAWLER AN TOÀN

1. **Phòng chống SSRF tuyệt đối (Anti-SSRF Sandbox)**:
   - Tích hợp kiểm tra IP mục tiêu: Chặn toàn bộ dải mạng Private (`127.0.0.1`, `10.0.0.0/8`, `192.168.0.0/16`, `172.16.0.0/12`), AWS/Cloud Metadata IP (`169.254.169.254`), Localhost và Intranet.
   - Giới hạn kích thước tải về tối đa: 15MB/trang, giới hạn độ sâu (Depth Limit: tối đa 3 cấp).
2. **Quét thông minh và phát hiện thay đổi (Change Detection)**:
   - Lưu trữ `ETag` và `Last-Modified` cùng mã băm SHA-256 của DOM nội dung chính (loại bỏ header/footer/ads).
   - Lập lịch quét định kỳ: Chỉ re-index những trang có nội dung biến đổi, tiết kiệm tài nguyên hệ thống.

---

## 4. TỐI ƯU HÓA HYBRID RAG RETRIEVAL

- **Thuật toán Reciprocal Rank Fusion (RRF)**:
  $$RRF\_Score(d) = \sum_{m \in \{Dense, BM25\}} \frac{1}{60 + Rank_m(d)}$$
  Kết hợp thế mạnh tìm kiếm ngữ nghĩa sâu (Dense Vector) và độ chính xác tuyệt đối theo từ khóa mã hiệu sản phẩm/số hiệu văn bản (BM25 FTS5).
- **Anti-Knowledge-Leakage trong Bán hàng**:
  - Khi người dùng hỏi tư vấn bán hàng thông thường, Central Brain chỉ trích xuất thông số kỹ thuật cần thiết, không đổ ồ ạt văn bản RAG thô gây rối mắt khách hàng.

---

## 5. KẾ HOẠCH KIỂM THỬ G2

- **Bộ kiểm thử tài liệu**: Nạp mẫu 10 định dạng file khác nhau và xác minh 100% nội dung được trích xuất vào `knowledge_chunks`.
- **Bộ kiểm thử Crawler SSRF**: Thử nghiệm 15 URL tấn công SSRF (e.g. `http://localhost:5000/api/users`, `http://169.254.169.254/latest/meta-data/`) -> Xác minh 100% bị chặn với mã lỗi bảo mật.
- **Bộ kiểm thử RRF Retrieval**: Kiểm tra truy vấn kép: Độ chính xác đạt > 95% độ tương quan ngữ nghĩa.
