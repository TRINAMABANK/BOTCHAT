# TRÍ AI BOTCHAT – WARNING 04 REMEDIATION REPORT
## UNIFIED MEMORY PERSISTENCE & GOAL STACK RECOVERY

- **Mã cảnh báo**: WARNING 04
- **Mức độ nghiêm trọng**: HIGH – P1
- **Trạng thái**: RESOLVED & VERIFIED 100%
- **Branch**: `remediation/warning-01-05-hardening`
- **File trọng tâm**: `server/services/intelligence/unifiedMemoryCore.js`, `server/services/intelligence/contextEngine.js`, `server/migrations/schema_phase_g8_evolution.js`, `tests/test_warning_04_memory_persistence.js`

---

### 1. VẤN ĐỀ BAN ĐẦU & NGUYÊN NHÂN GỐC RỄ
- **Vấn đề**:
  1. Trạng thái Working Memory và Goal Stack lưu trữ chủ yếu trên bộ nhớ RAM (`Map`) của tiến trình Node.js.
  2. Khi khởi động lại máy chủ (restart), toàn bộ ngữ cảnh phiên làm việc và tiến trình mục tiêu đang thực hiện bị xóa sạch.
  3. Khi triển khai nhiều worker/instances hoặc cluster, các instance không thể nhìn thấy ngữ cảnh của nhau.
  4. Thiếu cơ chế dọn dẹp bộ nhớ định kỳ (TTL cleanup), dẫn đến nguy cơ rò rỉ bộ nhớ (Memory Leak) khi chạy dài ngày.
- **Nguyên nhân**: Kiến trúc ban đầu tối ưu tốc độ đọc ghi tức thì trên RAM mà chưa có lớp đồng bộ ghi xuống cơ sở dữ liệu (Write-Through Persistence) và cơ chế tự phục hồi (Auto-Hydration).

---

### 2. PHƯƠNG ÁN SỬA ĐỔI KỸ THUẬT
1. **Đồng bộ ghi bền vững xuống SQLite WAL (`_persistWorkingContext`)**:
   - Khi có thao tác `pushGoal`, `popGoal`, `setWorkingContext`, dữ liệu được đồng bộ ghi ngay xuống bảng `ai_working_context` trong SQLite WAL.
   - Bảng `ai_working_context` lưu trữ: `session_id`, `tenant_id`, `user_id`, `active_goal`, `goal_stack_json`, `context_data_json`, `last_accessed_at`.
2. **Cơ chế tự phục hồi sau Restart (Auto-Hydration)**:
   - Thêm phương thức `getOrRestoreWorkingContext(sessionId, tenantId)` và `getOrRestoreGoal(sessionId, tenantId)`.
   - Nếu trong RAM không có (do vừa restart server hoặc request rơi vào instance khác), hệ thống tự động truy vấn SQLite và nạp lại đầy đủ Goal Stack cùng ngữ cảnh làm việc.
3. **Bảo tồn mục tiêu khi đổi đề tài (Goal Stack Preservation)**:
   - Cho phép người dùng chuyển đổi đề tài (ví dụ: đang hỏi sửa laptop chuyển sang mua trà).
   - Khi hoàn thành việc mua trà, hàm `resumePreviousGoal(sessionId)` tự động pop mục tiêu phụ và khôi phục trọn vẹn mục tiêu sửa laptop ban đầu.
4. **Phân lập Tenant trong bộ nhớ (Tenant Isolation)**:
   - Gắn trường `tenant_id` vào mỗi bản ghi `ai_working_context`.
   - Ngăn chặn Tenant B khôi phục hoặc đọc trộm ngữ cảnh làm việc của Tenant A.
5. **Dọn dẹp bộ nhớ quá hạn (Memory Cleanup & TTL)**:
   - Bổ sung hàm `cleanupExpiredMemory(ttlMs = 24h)`:
     - Quét và xóa các phiên trong RAM không còn hoạt động quá TTL.
     - Xóa các bản ghi cũ quá 24h trong bảng `ai_working_context` của SQLite.
6. **Kiểm toán sức khỏe bộ nhớ (Memory Health Audit)**:
   - Bổ sung hàm `getMemoryHealth(tenantId)`: Thống kê số lượng bản ghi trên tất cả 6 tầng bộ nhớ nhân bản (Working, Episodic, Semantic, Procedural, Prospective, Associative) và các mâu thuẫn (Contradictions).

---

### 3. BẰNG CHỨNG KIỂM THỬ THỰC TẾ
File test: `tests/test_warning_04_memory_persistence.js` (6/6 TESTS PASSED):
- `[PASS] W04-1`: Goal Stack và Working Context được ghi đồng bộ vào SQLite WAL `ai_working_context`.
- `[PASS] W04-2`: Toàn bộ mục tiêu và ngữ cảnh sống sót 100% sau khi giả lập xóa sạch bộ nhớ RAM (server restart simulation).
- `[PASS] W04-3`: Bảo toàn mục tiêu khi chuyển chủ đề và phục hồi mục tiêu ban đầu chính xác.
- `[PASS] W04-4`: Chặn đứng truy cập bộ nhớ chéo giữa hai Tenant (Tenant B không đọc được Tenant A).
- `[PASS] W04-5`: Hàm `cleanupExpiredMemory` dọn dẹp sạch sẽ các bản ghi quá hạn cả trong RAM lẫn SQLite.
- `[PASS] W04-6`: Hàm `getMemoryHealth` trả về báo cáo sức khỏe bộ nhớ chi tiết, minh bạch.

---

### 4. PHƯƠNG ÁN ROLLBACK
```bash
git checkout ff4941a -- server/services/intelligence/unifiedMemoryCore.js server/services/intelligence/contextEngine.js server/migrations/schema_phase_g8_evolution.js
```
