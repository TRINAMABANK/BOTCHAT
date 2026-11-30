# TRÍ AI ONE SUPER BRAIN – G8 IMPLEMENTATION PLAN
## LỘ TRÌNH TRIỂN KHAI PHÂN TẦNG VÀ DANH MỤC FILE DỰ KIẾN

> **Mã kế hoạch**: IMPL-G8-ROADMAP  
> **Nhánh thực hiện**: `feature/g8-autonomous-evolution`  
> **Điều kiện tiên quyết**: G1–G7 phải được xử lý triệt để các lỗi P0/P1 trước khi G8 được kích hoạt  

---

## 1. ĐIỀU KIỆN TIÊN QUYẾT KÍCH HOẠT G8 (PREREQUISITE GATES)

Theo chỉ thị nghiêm ngặt của Nhà sáng lập trong Master Prompt G8:
> *"Nếu G1–G7 còn lỗi P0 hoặc P1, G8 chỉ được thiết kế và nghiên cứu trong sandbox, chưa được phép kích hoạt khả năng tự cải tiến lên hệ thống chính."*

Hệ thống ghi nhận 4 điểm nghẽn P0/P1 bắt buộc phải hoàn tất nghiệm thu trong Remediation G1–G7 trước khi G8 được phép chạy trên production:
1. **DEF-01 (P0)**: Hoàn tất xóa bỏ regex tiêu cực và ghim cứng danh tính Anh Quang Nhựt Trí.
2. **DEF-02 (P0)**: Hoàn tất xóa bỏ mã giả lập panasonic trong Vision Engine.
3. **DEF-03 (P1)**: Kết nối runtime cho Hội đồng 10 Chuyên gia `ExpertCouncilManager`.
4. **DEF-05 (P1)**: Thống nhất danh tính nhà sáng lập trên cả 6 sản phẩm.

---

## 2. LỘ TRÌNH TRIỂN KHAI 5 GIAI ĐOẠN CỦA G8 (STAGES A – E)

```mermaid
flowchart TD
    StageA["Giai đoạn A: Nghiên cứu Kiến trúc & Hồ sơ Thiết kế G8 (HOÀN TẤT)"] --> GateA{"Nhà Sáng Lập Duyệt?"}
    GateA -- Chưa duyệt --> Hold["Dừng lại ở Nghiên cứu"]
    GateA -- Duyệt --> StageB["Giai đoạn B: Xây dựng Sandbox Biệt lập & Guardian"]
    StageB --> StageC["Giai đoạn C: Xây dựng Bộ ba Đánh giá (Self-Assess, Weakness, RCA)"]
    StageC --> StageD["Giai đoạn D: Xây dựng Planner & Version Governance"]
    StageD --> StageE["Giai đoạn E: Tích hợp G8 Dashboard & Founder Control Key"]
```

---

## 3. DANH MỤC CÁC TỆP TIN DỰ KIẾN TẠO MỚI (PROJECTED FILES)

Toàn bộ mã nguồn của G8 được đóng gói độc lập trong không gian tên `server/services/evolution/`, không làm ô nhiễm các service hiện có:

| Tên Tệp Dự kiến | Kích thước Ước tính | Vai trò Chức năng |
| :--- | :---: | :--- |
| `server/services/evolution/selfAssessmentEngine.js` | ~250 dòng | Đo lường 10 khía cạnh chất lượng, tính BIS |
| `server/services/evolution/weaknessDetectionEngine.js` | ~300 dòng | Dò quét 12 loại lỗi, tạo bản ghi Issue Record |
| `server/services/evolution/rootCauseAnalyzer.js` | ~220 dòng | Phân tích 5-Whys, phân rã Triệu chứng vs Gốc rễ |
| `server/services/evolution/improvementPlanner.js` | ~280 dòng | Lập kế hoạch 8 bước, phân tích rủi ro & chi phí |
| `server/services/evolution/sandboxExperimentEngine.js` | ~350 dòng | Điều phối sandbox cách ly, chạy A/B test |
| `server/services/evolution/verifiedLearningEngine.js` | ~200 dòng | Quản trị tri thức, phân biệt 4 cấp độ học tập |
| `server/services/evolution/continuousOptimizer.js` | ~220 dòng | Theo dõi viễn đo hàng ngày, phát hiện drift |
| `server/services/evolution/regressionGuardian.js` | ~320 dòng | 9 chốt chặn kiểm soát hồi quy, đối soát diff |
| `server/services/evolution/evolutionGovernance.js` | ~180 dòng | Máy trạng thái 6 cấp, quản lý sổ cái ledger |
| `server/services/evolution/founderControlGate.js` | ~150 dòng | Xác thực chữ ký và mã PIN 2FA của Anh Trí |
| `server/routes/evolutionRoutes.js` | ~180 dòng | REST API và SSE Telemetry cho Dashboard |
| `src/components/G8Dashboard.jsx` | ~450 dòng | Giao diện React hiển thị 10 phân khu số liệu thật |

---

## 4. MA TRẬN RỦI RO VÀ BIỆN PHÁP PHÒNG NGỪA

| Rủi ro Kỹ thuật | Xác suất | Tác động | Biện pháp Phòng ngừa Triệt để |
| :--- | :---: | :---: | :--- |
| **G8 làm tăng độ trễ chat** | Thấp | Cao | Sử dụng cơ chế viễn đo bất đồng bộ sau phản hồi (`setImmediate`) |
| **G8 thử nghiệm làm bẩn DB** | Cực thấp | Chí mạng | Khóa cứng `SHARED_DB_PATH` trỏ vào `test_triai_isolated.db` |
| **AI tự ý sửa source code** | 0% | Chí mạng | Git hook chặn mọi commit tự động nếu thiếu Founder Signature |
