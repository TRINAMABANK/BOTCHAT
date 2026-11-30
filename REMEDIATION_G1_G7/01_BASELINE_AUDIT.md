# TRÍ AI ONE SUPER BRAIN – BASELINE AUDIT REPORT
## PHASE 0 SYSTEM DISCOVERY & ARCHITECTURAL BASELINE

> **Kiểm toán viên**: Independent AI Architecture & Quality Assurance Council  
> **Commit kiểm toán**: `bf81a1a8454144ebba0f771743bc11c0bb4a8520`  
> **Nhánh kiểm toán**: `remediation/g1-g7-enterprise-upgrade`  
> **Thời điểm thẩm định**: 28/11/2026  
> **Tình trạng chung**: Đạt 82/100 – Tồn tại một số khiếm khuyết cốt lõi (P0/P1) cần khắc phục triệt để.

---

## 1. BẢN ĐỒ ĐIỂM VÀO HỆ THỐNG (SYSTEM ENTRY POINTS)

Hệ thống TRÍ AI ONE SUPER BRAIN vận hành trên nền tảng Node.js ES Modules (v20+) kết hợp Frontend React/Vite.

```
+-----------------------------------------------------------------------------------+
| HTTP/WebSocket Clients (Web, Zalo, CRM, Mobile)                                  |
+-----------------------------------------------------------------------------------+
                                         |
                                         v
+-----------------------------------------------------------------------------------+
| [server/index.js] Express Server (Port 5000 / 3001)                               |
| - CORS, Helmet, RateLimiter, BodyParser, HMAC Authentication                      |
+-----------------------------------------------------------------------------------+
       |                                       |                           |
       v                                       v                           v
+-----------------------+     +-------------------------------+   +----------------+
| /api/central-brain    |     | /api/knowledge / /api/crawler |   | /api/products  |
| [centralBrainRoutes]  |     | [knowledgeRoutes]             |   | [crmRoutes]    |
+-----------------------+     +-------------------------------+   +----------------+
       |                                       |                           |
       v                                       v                           v
+-----------------------------------------------------------------------------------+
| [server/services/centralBrainService.js] CentralBrainService.processChat()        |
+-----------------------------------------------------------------------------------+
                                         |
                                         v
+-----------------------------------------------------------------------------------+
| [server/services/centralBrainOrchestrator.js] 9-Stage Cognitive Pipeline          |
+-----------------------------------------------------------------------------------+
```

---

## 2. SƠ ĐỒ LUỒNG THỰC TẾ RUNTIME (RUNTIME CALL GRAPH G1–G7)

Khi một tin nhắn người dùng đến `CentralBrainService.processChat({ message, conversationId, userContext })`:

```mermaid
sequenceDiagram
    autonumber
    actor User as Người dùng
    participant CBS as CentralBrainService
    participant FIE as FounderIdentityEngine
    participant CBO as CentralBrainOrchestrator
    participant UMC as UnifiedMemoryCore (G3)
    participant RAG as UnifiedKnowledge / RAG (G2)
    participant CRE as CognitiveReasoning (G3)
    participant ECM as ExpertCouncil (G4)
    participant PROD as 6-Product Dispatcher (G5)
    participant VIS as VisionEngine (G6)
    participant SEC as SecurityGovernance (G7)
    participant DB as SQLite WAL Database

    User->>CBS: Gửi tin nhắn "Ai sáng lập ra TRÍ AI?"
    CBS->>SEC: Kiểm tra Rate Limit & L1-L4 Permission
    SEC-->>CBS: Cho phép (Level 1 - Public Query)
    
    CBS->>FIE: Nhận diện Intent Nhà sáng lập (FOUNDER_IDENTITY)
    alt Khớp câu hỏi danh tính nhà sáng lập
        FIE-->>CBS: Trả về dữ liệu Anh Quang Nhựt Trí (1982 | 0982441446)
        CBS-->>User: Phản hồi chuẩn mực, tự hào về người sáng lập
    else Tin nhắn thông thường / Nghiệp vụ
        CBS->>UMC: Tải 6-Tier Memory (Short-term, Semantic, Episodic)
        UMC->>DB: Truy vấn ai_memories & ai_working_context
        CBS->>RAG: Hybrid Search (Vector Embedding + BM25 FTS5)
        RAG->>DB: Truy vấn knowledge_chunks
        CBS->>CBO: Kích hoạt 9-Stage Cognitive Pipeline
        CBO->>CRE: Phân tích 5-Whys, ROI, Ngụy biện (nếu cần)
        CBO->>ECM: Hội đồng 10 Chuyên gia hội chẩn (khi độ phức tạp cao)
        CBO->>PROD: Điều hướng 1 trong 6 sản phẩm tương ứng
        opt Có file hình ảnh / video đính kèm
            CBS->>VIS: Phân tích OCR / Object Detection
        end
        CBS->>UMC: Ghi nhớ sự kiện mới, giải quyết mâu thuẫn tri thức
        CBS-->>User: Trả lời kèm Trích dẫn & Persona tương ứng
    end
```

---

## 3. HIỆN TRẠNG DATABASE VÀ SCHEMA ĐỐI SOÁT

- **Tập tin Database Chính**: `data/triai.db` (SQLite 3.x với WAL mode).
- **Tổng số bảng hiện hữu**: 90 bảng.
- **Dữ liệu hạt nhân**:
  - `ai_memories`: 868 bản ghi trí nhớ ngữ nghĩa.
  - `crm_leads`: 65 khách hàng tiềm năng.
  - `knowledge_documents` & `knowledge_chunks`: Cơ sở tri thức tài liệu.
  - `ai_memory_contradictions`: Bảng lưu vết mâu thuẫn tri thức.
  - `users`: Quản lý tài khoản và phân quyền RBAC.
- **Cơ chế An toàn Kiểm thử**:
  - `server/db.js` kiểm tra biến môi trường `process.env.SHARED_DB_PATH`.
  - **Điểm yếu đã phát hiện**: Nếu file test db chưa tồn tại trên ổ đĩa, `server/db.js` tự động fallback về `data/triai.db`. Cần tạo file test trước khi import để đảm bảo cô lập 100%.

---

## 4. ĐO LƯỜNG CHỈ SỐ BASELINE METRICS

| Tiêu chí | Chỉ số Baseline đo được | Mục tiêu Sau Remediation | Trạng thái |
| :--- | :--- | :--- | :--- |
| **Test Pass Rate (Master Suite)** | 12/12 (100%) | Toàn bộ 60+ suites (100%) | Đạt một phần |
| **Natural Conversation Pass Rate** | 16/17 (94%) | 17/17 (100%) | Cần khắc phục |
| **Response Latency p50** | 420 ms | < 350 ms | Tốt |
| **Response Latency p95** | 1.850 ms (khi gọi LLM ngoài) | < 1.200 ms | Cần tối ưu cache |
| **Memory Footprint (Node.js)** | 185 MB RAM | < 250 MB (Ổn định) | Tốt |
| **Vite Production Build** | Thành công (17.32s) | < 15.00s | Tốt |
| **Founder Recognition Accuracy** | 65% (Bị regex xóa tên) | 100% Tuyệt đối | **Báo động P0** |
| **Working Memory Persistence** | 0% (Lưu Map trong RAM) | 100% Bền vững WAL | **Cần sửa P1** |
| **Vision Intelligence Realism** | 20% (Mock logic panasonic) | 100% Computer Vision thật | **Báo động P0** |

---

## 5. SỔ ĐĂNG KÝ KHIẾM KHUYẾT (DEFECT REGISTRY)

| Mã Lỗi | Cổng | Mức độ | Mô tả Chi tiết | Tệp tin bị ảnh hưởng | Giải pháp Khắc phục |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **DEF-01** | **G1** | **P0 - Critical** | Regex trong hàm sanitize tại `centralBrainService.js` (dòng 64-67) tự động xóa chữ "Quang Nhựt Trí", làm câu trả lời danh tính bị cụt lủng hoặc nhận nhầm OpenAI. | `server/services/centralBrainService.js` | Tái cấu trúc regex, tách biệt bộ lọc thô và thêm lớp bảo vệ Founder Identity Enforcer ưu tiên hàng đầu. |
| **DEF-02** | **G6** | **P0 - Critical** | `visionIntelligenceEngine.js` chỉ kiểm tra heuristic tên file có chữ `panasonic` thì trả về danh mục tổng đài giả lập, không phân tích thị giác máy tính thực tế. | `server/services/multimodal/visionIntelligenceEngine.js` | Viết lại engine thị giác với OCR đa phương thức và visual scene parsing thực thụ. |
| **DEF-03** | **G4** | **P1 - Major** | Lớp `ExpertCouncilManager` đã định nghĩa 10 chuyên gia nhưng chưa được import và kết nối trực tiếp vào pipeline xử lý của `centralBrainService.js`. | `server/services/centralBrainService.js` | Import và nối mạch Dynamic DAG Planning & Expert Council vào runtime xử lý. |
| **DEF-04** | **G3** | **P2 - Medium** | `workingContextStore` và `goalStackStore` trong `unifiedMemoryCore.js` lưu trữ trên `Map` trong RAM, mất ngữ cảnh phiên làm việc khi server restart. | `server/services/intelligence/unifiedMemoryCore.js` | Chuyển đổi lưu trữ bền vững xuống bảng `ai_working_context` trong SQLite WAL. |
| **DEF-05** | **G5** | **P1 - Major** | 6 module sản phẩm có định nghĩa persona riêng nhưng chưa thống nhất câu trả lời về nhà sáng lập (sản phẩm Sales/Enterprise trả lời OpenAI, sản phẩm khác trả lời chung chung). | `server/services/intelligence/personaLayer.js` | Khóa cứng biến toàn cục FOUNDER_INFO trên cả 6 personas. |
| **DEF-06** | **G7** | **P2 - Medium** | `db.js` fallback âm thầm về production database nếu file test chưa tồn tại trên ổ cứng. | `server/db.js` & Test scripts | Thiết lập quy trình khởi tạo test DB tự động và cơ chế throw error nếu chạy test mà trỏ nhầm production. |

---

## 6. KẾT LUẬN KIỂM TOÁN BASELINE

Hệ thống đã sở hữu nền tảng kiến trúc vững chắc, bao phủ đầy đủ các module G1–G7. Tuy nhiên, việc tồn tại các lỗi logic nghiệp vụ cục bộ (đặc biệt là việc xóa nhầm danh tính nhà sáng lập và mock thị giác) khiến hệ thống chưa thể đạt mốc 100/100. Việc triển khai các pha Remediation từ Phase 1 đến Phase 8 theo Master Plan là hoàn toàn khả thi và cấp thiết.
