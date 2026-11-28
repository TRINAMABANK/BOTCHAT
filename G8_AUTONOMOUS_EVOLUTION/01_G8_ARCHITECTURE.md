# TRÍ AI ONE SUPER BRAIN – G8 ARCHITECTURE BLUEPRINT
## THIẾT KẾ KIẾN TRÚC TỔNG THỂ TẦNG TỰ TIẾN HÓA G8

> **Mã kiến trúc**: ARCH-G8-V1  
> **Tầng ứng dụng**: Autonomous Evolution & Cognitive Self-Improvement  
> **Nguyên tắc thiết kế**: Non-Intrusive, Asynchronous Telemetry, Isolated Sandbox, Human-in-the-Loop  

---

## 1. SƠ ĐỒ KHỐI KIẾN TRÚC TỔNG THỂ G8 (SYSTEM TOPOLOGY)

```mermaid
graph TD
    subgraph G1_G7_Runtime["TẦNG VẬN HÀNH NGHIỆP VỤ (G1 – G7 RUNTIME)"]
        CB["Central Brain Orchestrator (G1)"]
        RAG["Unified Knowledge Base (G2)"]
        MEM["6-Tier Unified Memory Core (G3)"]
        EXP["Expert Council 10 Roles (G4)"]
        PROD["6 Unified Products (G5)"]
        VIS["Multimodal Vision Engine (G6)"]
        SEC["Security Governance L1-L4 (G7)"]
    end

    subgraph Telemetry_Bus["BĂNG THÔNG VIỄN ĐO BẤT ĐỒNG BỘ (TELEMETRY BUS)"]
        TB["Async Telemetry Emitter (Non-blocking)"]
        LOGS["Audit Logs & Token / Latency Counter"]
        ERR["Exception & Quality Flags Collector"]
    end

    subgraph G8_Cognitive_Layer["TẦNG PHÂN TÍCH NHẬN THỨC G8 (G8 COGNITIVE SUITE)"]
        G8_1["G8.1: Self-Assessment Engine"]
        G8_2["G8.2: Weakness Detection Engine"]
        G8_3["G8.3: Root Cause Analysis (RCA)"]
        G8_4["G8.4: Improvement Planner"]
    end

    subgraph G8_Sandbox_Layer["TẦNG THỬ NGHIỆM BIỆT LẬP (SANDBOX ENVIRONMENT)"]
        G8_5["G8.5: Sandbox Experiment Engine"]
        G8_8["G8.8: Regression Guardian"]
        SAND_DB["Isolated DB (test_triai_isolated.db)"]
    end

    subgraph G8_Governance_Layer["TẦNG QUẢN TRỊ & NHÀ SÁNG LẬP (GOVERNANCE & FOUNDER)"]
        G8_6["G8.6: Verified Learning Engine"]
        G8_7["G8.7: Continuous Optimization"]
        G8_9["G8.9: Version Governance Machine"]
        G8_10["G8.10: Founder Control Center (Anh Trí)"]
        DASH["G8 Unified Dashboard (10 Zones)"]
    end

    CB --> TB
    RAG --> TB
    MEM --> TB
    EXP --> TB
    PROD --> TB
    VIS --> TB
    SEC --> TB

    TB --> LOGS
    TB --> ERR

    LOGS --> G8_1
    ERR --> G8_2
    G8_1 --> G8_2
    G8_2 --> G8_3
    G8_3 --> G8_4

    G8_4 --> G8_5
    G8_5 <--> SAND_DB
    G8_5 --> G8_8

    G8_8 --> G8_9
    G8_9 --> G8_10
    G8_10 --> DASH
    G8_10 -.->|"Phê duyệt bằng văn bản"| G1_G7_Runtime
```

---

## 2. NGUYÊN TẮC HOẠT ĐỘNG KHÔNG XÂM LẤN (NON-INTRUSIVE TELEMETRY)

1. **Zero Customer Latency Impact**:
   - G8 không chạy chen ngang vào luồng xử lý câu trả lời khách hàng của `CentralBrainService.processChat()`.
   - Các chỉ số (độ trễ, số token tiêu thụ, mức độ tự tin, nhãn intent, công cụ đã dùng) được phát ra qua sự kiện `setImmediate` hoặc `Worker Thread` sau khi tin nhắn đã được gửi tới người dùng.
2. **Read-Only Telemetry Ingestion**:
   - G8 chỉ đọc các bản ghi audit log, các phản hồi CSAT của khách hàng và các ngoại lệ hệ thống.
   - G8 không có quyền ghi trực tiếp vào cơ sở dữ liệu vận hành `data/triai.db`.

---

## 3. RÀO CHẮN AN TOÀN GIỮA SANDBOX VÀ PRODUCTION (ISOLATION BARRIER)

```
+------------------------------------+          +------------------------------------+
| PRODUCTION ENVIRONMENT (LIVE)      |          | G8 SANDBOX EXPERIMENT (ISOLATED)   |
| - Database: `data/triai.db`        |          | - Database: `test_triai_isolated.db|
| - Traffic: Khách hàng thật         |  VÁCH    | - Traffic: Synthetic Test Suites   |
| - Branch: `main`                   |  NGĂN    | - Branch: `feature/g8-evolution`   |
| - Hành động: Đọc/Ghi nghiệp vụ     | CÁCH LY  | - Hành động: Benchmarking, A/B Test|
| - Sửa đổi: CẤM TUYỆT ĐỐI G8 GHI ĐÈ |  BẢO MẬT | - Quyền hạn: Không chạm mạng ngoài |
+------------------------------------+          +------------------------------------+
```

---

## 4. CHU TRÌNH TIẾN HÓA 6 BƯỚC (6-STAGE EVOLUTION LIFECYCLE)

```mermaid
sequenceDiagram
    autonumber
    participant Runtime as G1-G7 Runtime
    participant G8Eval as G8.1 Self-Assessment & G8.2 Weakness
    participant G8RCA as G8.3 Root Cause Analysis
    participant G8Plan as G8.4 Improvement Planner
    participant G8Sand as G8.5 Sandbox & G8.8 Guardian
    actor Founder as Anh Quang Nhựt Trí (Founder)

    Runtime->>G8Eval: Thu thập viễn đo & báo cáo điểm yếu
    G8Eval->>G8RCA: Phân tích nguyên nhân gốc rễ
    G8RCA->>G8Plan: Lập phương án cải tiến & phân tích rủi ro
    G8Plan->>G8Sand: Chạy thử nghiệm trên Sandbox DB cô lập
    G8Sand->>G8Sand: Regression Guardian kiểm tra tương thích 100%
    alt Kiểm thử thành công và điểm số cao hơn baseline
        G8Sand->>Founder: Trình đề xuất cải tiến lên Dashboard
        Founder-->>Runtime: Phê duyệt phát hành chính thức
    else Phát sinh lỗi hoặc suy giảm chất lượng
        G8Sand-->>G8Plan: Bác bỏ cải tiến, ghi nhận bài học
    end
```
