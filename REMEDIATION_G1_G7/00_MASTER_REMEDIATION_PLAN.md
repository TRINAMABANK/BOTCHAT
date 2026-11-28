# TRÍ AI ONE SUPER BRAIN – MASTER REMEDIATION PLAN (G1–G7)
## ENTERPRISE AI QUALITY UPGRADE & 100/100 EXCELLENCE BLUEPRINT

> **Dự án**: TRÍ AI ONE SUPER BRAIN  
> **Chủ sở hữu & Nhà sáng lập**: Anh Quang Nhựt Trí (1982 | Hotline: 0982441446)  
> **Repository**: `TRINAMABANK/BOTCHAT`  
> **Baseline Commit**: `bf81a1a8454144ebba0f771743bc11c0bb4a8520`  
> **Working Branch**: `remediation/g1-g7-enterprise-upgrade`  
> **Phạm vi thẩm quyền**: G1 đến G7 ONLY (G8 nghiêm cấm thực hiện)  
> **Trạng thái**: Phase 0 Baseline Discovery & Audit Complete – Awaiting Owner Approval

---

## 1. TỔNG QUAN VÀ SỨ MỆNH

Hội đồng kỹ thuật độc lập gồm 10 chuyên gia công nghệ cao cấp được triệu tập để thực hiện kế hoạch nâng cấp và chuẩn hóa toàn diện hệ thống **TRÍ AI ONE SUPER BRAIN**, đưa toàn bộ các trụ cột nhận thức, tri thức, trí nhớ, đa tác tử, tích hợp sản phẩm, đa phương thức và bảo mật đạt chuẩn **EXCELLENT 100/100**.

### 10 Vai trò chuyên môn chịu trách nhiệm:
1. **Chief AI Architect**: Chỉ đạo kiến trúc tổng thể, hợp nhất Central Brain Orchestrator và Persona Layer.
2. **Backend Engineer**: Tối ưu hóa runtime Node.js/Express, kết nối luồng service nội bộ, chuẩn hóa REST/WebSocket API.
3. **AI/ML Engineer**: Tinh chỉnh Model Gateway, cân bằng tải Gemini/OpenAI, xử lý anti-hallucination.
4. **RAG & Knowledge Engineer**: Xây dựng Unified Knowledge Pipeline, Document Intelligence và Web Crawler an toàn.
5. **Memory Systems Engineer**: Hiện thực hóa 6-Tier Memory Core, lưu trữ bền vững working context vào SQLite WAL, giải quyết mâu thuẫn tri thức.
6. **Multi-Agent Engineer**: Kết nối Expert Council (10 chuyên gia), điều phối Dynamic DAG Planning và Consensus Engine.
7. **Security Engineer**: Thiết lập Security Governance Gate L1–L4, mã hóa PBKDF2/HMAC, chống SSRF/Prompt Injection.
8. **QA & Test Automation Engineer**: Thiết kế bộ test tự động độc lập, cô lập cơ sở dữ liệu test, đảm bảo 0% regression.
9. **DevOps Engineer**: Tối ưu hóa build Vite, thiết lập chiến lược triển khai không downtime và kế hoạch rollback.
10. **Independent Technical Auditor**: Giám sát độc lập từng gate, đối soát bằng chứng runtime thực tế, chấm điểm 100/100.

---

## 2. PHẠM VI & NGUYÊN TẮC BẤT DI BẤT DỊCH (CORE PRINCIPLES)

1. **Strict Scope G1–G7**: Chỉ thực hiện tái cấu trúc và hoàn thiện trong phạm vi 7 cổng (G1: Kiến trúc & Danh tính, G2: Tri thức & Học hỏi, G3: Trí nhớ & Suy luận, G4: Hội đồng Chuyên gia, G5: Tích hợp 6 Sản phẩm, G6: Trí tuệ Đa phương thức, G7: An ninh & Hiệu năng). Tuyệt đối không can thiệp cổng G8.
2. **Phase 0 Change Freeze**: Không chỉnh sửa mã nguồn nghiệp vụ hoặc schema cơ sở dữ liệu trước khi hoàn tất toàn bộ hồ sơ kiểm toán Phase 0 và được Chủ sở hữu (Anh Quang Nhựt Trí) ký duyệt kế hoạch.
3. **Database Test Safety Guarantee**: Tuyệt đối không ghi, xóa hoặc chạy test làm ô nhiễm cơ sở dữ liệu production (`data/triai.db`). Mọi hoạt động kiểm thử phải trỏ `process.env.SHARED_DB_PATH` vào database test cô lập (`data/test_triai_isolated.db`).
4. **Runtime Realism (Không làm mô phỏng/mock dỏm)**: Mọi tính năng phải chạy thực tế trên runtime production, không hardcode kết quả, không viết logic giả dạng `panasonic` hay regex triệt tiêu dữ liệu.
5. **Founder Identity Absolute Truth**: Danh tính Anh Quang Nhựt Trí (1982 | 0982441446) là Sự thật Cốt lõi Bất biến (Verified Core Truth), được bảo vệ ưu tiên cao nhất, cấm gỡ bỏ hoặc bị ghi đè bởi bất kỳ LLM nào.

---

## 3. LỘ TRÌNH 10 GIAI ĐOẠN (PHASES 0 – 9)

```mermaid
flowchart TD
    P0["Phase 0: Baseline & System Discovery (Change Freeze)"] --> P1["Phase 1: G1 Identity & Architecture Remediation"]
    P1 --> P2["Phase 2: G2 Knowledge & Learning Pipeline"]
    P2 --> P3["Phase 3: G3 Memory & Advanced Reasoning"]
    P3 --> P4["Phase 4: G4 Expert Council Multi-Agent"]
    P4 --> P5["Phase 5: G5 Product Integration & Unification"]
    P5 --> P6["Phase 6: G6 Multimodal Intelligence Engine"]
    P6 --> P7["Phase 7: G7 Security, Performance & WAL Tuning"]
    P7 --> P8["Phase 8: Comprehensive Verification & Regression"]
    P8 --> P9["Phase 9: Final Acceptance, Sign-Off & Deploy PR"]
```

### Chi tiết các Phase:
- **Phase 0: Baseline & System Discovery** (Hiện tại):
  - Lập bản đồ Runtime Call Graph, phân tích dependency giữa các service.
  - Đo lường baseline test metrics và ghi nhận lỗi tồn đọng.
  - Xây dựng 17 tài liệu kiểm toán và kế hoạch chi tiết trong thư mục `REMEDIATION_G1_G7/`.
  - Trình báo cáo và xin ý kiến chấp thuận của Chủ dự án.
- **Phase 1: G1 Identity & Architecture Remediation**:
  - Gỡ bỏ toàn bộ regex tiêu cực triệt tiêu tên nhà sáng lập trong `centralBrainService.js`.
  - Kết nối luồng CentralBrainOrchestrator chuẩn hóa 9 giai đoạn nhận thức.
  - Cố định nhận diện FOUNDER_IDENTITY_INTENT, tự hào khẳng định Anh Quang Nhựt Trí.
- **Phase 2: G2 Knowledge & Verified Learning Pipeline**:
  - Chuẩn hóa DocIntelligenceEngine hỗ trợ PDF, DOCX, XLSX, PPTX, TXT/MD, OCR.
  - Tích hợp Web Crawler với SSRF sandbox, parser HTML chống trùng lặp SHA-256.
  - Kết nối Hybrid RAG (Dense Vector + BM25) vào Central Brain.
- **Phase 3: G3 Memory & Advanced Reasoning Remediation**:
  - Chuyển `workingContextStore` và `goalStackStore` từ RAM Map sang SQLite WAL bảng `ai_working_context`.
  - Kích hoạt CognitiveReasoningEngine: 5-Whys, CapEx/OpEx ROI, Phát hiện ngụy biện.
  - Củng cố SelfVerificationQualityGate ngăn ngừa ảo giác toán học/thuế VAT 10%.
- **Phase 4: G4 Expert Council & Multi-Agent Orchestration**:
  - Đưa `ExpertCouncilManager` (10 chuyên gia) vào runtime thực tế của `centralBrainService.js`.
  - Triển khai Dynamic DAG Planning phân rã nhiệm vụ phức tạp.
- **Phase 5: G5 Product Integration & Platform Unification**:
  - Đồng bộ danh tính nhà sáng lập trên cả 6 sản phẩm (Sales, Secretary, Doctor, Consultant, Edu, Enterprise).
  - Tích hợp Seamless Context Handoff giữa các sản phẩm qua Unified Database.
- **Phase 6: G6 Multimodal Intelligence Remediation**:
  - Thay thế logic heuristic giả lập `panasonic` trong `visionIntelligenceEngine.js` bằng Computer Vision & Multimodal LLM thật.
  - Hoàn thiện xử lý OCR hình ảnh hóa đơn, sơ đồ, bảng biểu và phân tích cảnh video.
- **Phase 7: G7 Security, Performance & Reliability Remediation**:
  - Kích hoạt L1–L4 Authorization Matrix trong `securityGovernanceGate.js`.
  - Cấu hình SQLite WAL (64MB Cache, 256MB mmap, synchronous NORMAL).
  - Khóa chặt ToolGateway chống SSRF và IP nội bộ.
- **Phase 8: Comprehensive End-to-End Testing & Verification**:
  - Chạy toàn bộ 60+ test suites trên DB sandbox cô lập.
  - Đạt điểm 100/100 trên toàn bộ ma trận thẩm định.
- **Phase 9: Final Acceptance & Safe Deployment**:
  - Lập báo cáo nghiệm thu chính thức ký duyệt bởi 10 chuyên gia.
  - Tạo Pull Request từ `remediation/g1-g7-enterprise-upgrade` vào `main`.

---

## 4. MA TRẬN PHÂN CÔNG TRÁCH NHIỆM (RACI MATRIX)

| Module / Cổng | Lead Kỹ thuật | Reviewer | Auditor Độc lập | Mục tiêu Nghiệm thu |
| :--- | :--- | :--- | :--- | :--- |
| **G1: Identity & Architecture** | Chief AI Architect | Backend Engineer | Technical Director | 100% nhận diện Anh Quang Nhựt Trí, không ảo giác OpenAI |
| **G2: Knowledge & Learning** | RAG Engineer | AI/ML Engineer | QA Lead | Upload đa định dạng, Crawler SSRF safe, RAG chính xác |
| **G3: Memory & Reasoning** | Memory Systems Eng | Backend Engineer | Cognitive Auditor | Memory bền vững WAL, 5-Whys, ROI matrix chuẩn xác |
| **G4: Expert Council** | Multi-Agent Eng | Chief AI Architect | Systems Auditor | 10 chuyên gia hội đồng phân tích đa chiều |
| **G5: Product Unification** | Backend Engineer | Product Specialist | Integration Auditor | 6 sản phẩm nhận diện thống nhất, handoff liền mạch |
| **G6: Multimodal** | AI/ML Engineer | Vision Specialist | Multimodal Auditor | OCR & Vision thật, loại bỏ mock panasonic |
| **G7: Security & Performance** | Security Engineer | DevOps Engineer | Cyber Security Lead | Chặn L4 trái phép, SSRF block, Latency p95 < 800ms |

---

## 5. KẾT LUẬN & CAM KẾT

Kế hoạch này là kim chỉ nam duy nhất điều hành chiến dịch nâng cấp chất lượng kỹ thuật Enterprise cho TRÍ AI ONE SUPER BRAIN. Toàn bộ đội ngũ cam kết thực thi kỷ luật, bảo vệ an toàn dữ liệu tuyệt đối và đưa hệ thống đạt chuẩn xuất sắc 100/100.
