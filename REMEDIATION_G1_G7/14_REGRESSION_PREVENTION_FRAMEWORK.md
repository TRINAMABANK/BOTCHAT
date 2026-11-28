# TRÍ AI ONE SUPER BRAIN – REGRESSION PREVENTION FRAMEWORK
## KHUNG PHÒNG NGỪA HỒI QUY TOÀN DIỆN & TỰ ĐỘNG HÓA KIỂM THỬ

> **Mã khung tiêu chuẩn**: QA-REGRESS-01  
> **Chủ quản**: QA & Test Automation Lead  
> **Mục tiêu**: Zero Regression (0% lỗi hồi quy)  
> **Môi trường chạy**: Test Database Cô lập (`test_triai_isolated.db`)  

---

## 1. NGUYÊN TẮC BẢO TOÀN TÍNH NĂNG (REGRESSION BUDGET = 0)

Mọi thay đổi mã nguồn trong chiến dịch Remediation G1–G7 phải vượt qua toàn bộ các bộ kiểm thử tự động đã tích lũy trong lịch sử dự án, đồng thời bổ sung các bài test mới cho các tính năng được nâng cấp:

```
+-----------------------------------------------------------------------------------+
| 4 TẦNG KIỂM THỬ PHÒNG NGỪA HỒI QUY (MULTI-TIER REGRESSION SUITE)                  |
+-----------------------------------------------------------------------------------+
| TẦNG 1: UNIT TESTS (Kiểm tra Đơn vị)                                              |
| - Kiểm tra logic độc lập: Regex khử rác, bộ băm SHA-256, công thức tính thuế 10%  |
| - Thời gian chạy: < 5 giây                                                        |
+-----------------------------------------------------------------------------------+
| TẦNG 2: SERVICE INTEGRATION TESTS (Kiểm tra Tích hợp Dịch vụ)                     |
| - Kết nối CentralBrainOrchestrator với UnifiedMemoryCore, RAG, ExpertCouncil      |
| - Chạy trên SQLite WAL Sandbox cô lập                                             |
| - Thời gian chạy: < 30 giây                                                       |
+-----------------------------------------------------------------------------------+
| TẦNG 3: BENCHMARK KỊCH BẢN THỰC TẾ (E2E Scenario Suites)                          |
| - 100 Scenarios Benchmark, 200 Multi-turn Dialogues, 50 Doctor Intelligence Tests |
| - Kiểm tra tính tự nhiên của hội thoại, ngăn chặn chào hỏi thô cứng               |
| - Thời gian chạy: < 60 giây                                                       |
+-----------------------------------------------------------------------------------+
| TẦNG 4: AN NINH & BẢO MẬT (Security Hardening Suite)                              |
| - 15 kịch bản tấn công SSRF, kiểm tra mã hóa PBKDF2, chặn lệnh tài chính L4       |
| - Thời gian chạy: < 15 giây                                                       |
+-----------------------------------------------------------------------------------+
```

---

## 2. KỊCH BẢN TỰ ĐỘNG GIÁM SÁT AN TOÀN DATABASE TRONG KIỂM THỬ

Để ngăn chặn tuyệt đối việc test làm biến dạng `data/triai.db`, khung kiểm thử tự động ghi nhận thuộc tính `LastWriteTime` và `Length` của `data/triai.db` trước khi chạy:
```javascript
// Mã kiểm toán tự động trong test runner:
const prodDbPath = path.resolve('data/triai.db');
const initialStats = fs.statSync(prodDbPath);

// ... Thực thi toàn bộ test suites trên test_triai_isolated.db ...

const finalStats = fs.statSync(prodDbPath);
assert.strictEqual(
  initialStats.mtimeMs, 
  finalStats.mtimeMs, 
  'CẢNH BÁO NGUY HIỂM: Database Production bị ghi đè trong quá trình test!'
);
```

---

## 3. DANH SÁCH TEST SUITES BẮT BUỘC VƯỢT QUA TRONG MASTER RUNNER

1. `tests/test_triai_one_super_brain_suite.js` (12/12 Gates)
2. `tests/test_natural_human_conversation_suite.js` (17/17 Tests)
3. `tests/test_personal_assistant_suite.js` (100% Pass)
4. `tests/test_doctor_level_benchmark.js` (100% Pass)
5. `tests/test_cognitive_core_stage2.js` (100% Pass)
6. `tests/test_knowledge_graph_stage3.js` (100% Pass)
7. `tests/test_deep_research_stage4.js` (100% Pass)
8. `tests/test_domain_expansion_stage5.js` (100% Pass)
9. `tests/test_human_brain_master_suite.js` (100% Pass)
10. `tests/test_private_secretary_suite.js` (100% Pass)
11. `tests/test_service_survey_suite.js` (100% Pass)
12. `tests/test_security_audit_hardening.js` (100% Pass)
13. `tests/test_unified_memory_core.js` (100% Pass)
14. `tests/test_autonomy_approval.js` (100% Pass)
15. `tests/test_continuous_evaluation_suite.js` (100% Pass)
