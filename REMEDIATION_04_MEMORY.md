# BÁO CÁO KHẮC PHỤC KỸ THUẬT: REMEDIATION 04 – MEMORY
## CẢNH BÁO 04: AI MEMORY PERSISTENCE & RECOVERY

- **Dự án**: TRÍ AI BOTCHAT (TRÍ AI ONE SUPER BRAIN)
- **Repository**: `https://github.com/TRINAMABANK/BOTCHAT`
- **Nhánh thực hiện**: `fix/production-hardening`
- **Mức độ rủi ro**: CRITICAL – P0
- **Trạng thái**: **PASS (100% ĐẠT NGHIỆM THU)**
- **Kỹ sư phụ trách**: AI Cognitive Architect & Database Architect

---

### 1. HIỆN TRẠNG TRƯỚC SỬA
- Bộ nhớ ngữ cảnh hội thoại tức thời (`workingContextStore`) và ngăn xếp mục tiêu (`goalStackStore`) của `UnifiedMemoryCore` chỉ được lưu trữ trong biến JavaScript `Map()` trên bộ nhớ RAM tiến trình.
- Khi máy chủ Node.js khởi động lại (restart, deploy phiên bản mới, crash sự cố), toàn bộ dữ liệu này bị biến mất hoàn toàn.
- Robot mất trí nhớ về khách hàng đang tư vấn dở dang, mất mục tiêu bán hàng đang theo đuổi (Goal Stack).
- Bảng cơ sở dữ liệu `ai_working_context` ban đầu không có cột `tenant_id`, gây nguy cơ xung đột session giữa các doanh nghiệp khách hàng SaaS.
- Không có cơ chế tự động nạp lại (Auto-Hydration) khi có tương tác mới sau thời điểm restart.

---

### 2. NGUYÊN NHÂN GỐC RỄ
- Việc phụ thuộc thuần túy vào biến bộ nhớ RAM vi phạm nguyên tắc bền vững dữ liệu (Persistence) của một hệ thống AI phục vụ bán hàng và chăm sóc khách hàng tự động 24/7.
- Thiếu cơ chế ghi Write-Through xuống SQLite WAL khiến trạng thái nhận thức của AI không thể chịu lỗi (fault-tolerance).

---

### 3. FILE ĐÃ THAY ĐỔI
- `server/services/intelligence/unifiedMemoryCore.js`: Triển khai cơ chế WAL Write-Through, Auto-Hydration khi RAM miss, quản lý TTL và kiểm toán sức khỏe 6 tầng bộ nhớ.
- `server/services/intelligence/contextEngine.js`: Tích hợp đồng bộ trạng thái ngữ cảnh bền vững.
- `server/migrations/schema_phase_g8_evolution.js`: Thêm cột `tenant_id` và chỉ mục `idx_working_ctx_tenant`.
- `tests/test_warning_04_memory_persistence.js`: 6 ca kiểm thử phục hồi bộ nhớ.

---

### 4. NỘI DUNG THAY ĐỔI KỸ THUẬT
1. **Cơ chế Ghi Đồng bộ Bền vững (WAL Write-Through)**:
   - Mọi hàm cập nhật bộ nhớ (`setWorkingContext`, `updateWorkingContext`, `pushGoal`, `popGoal`) đều cập nhật cả RAM Map và thực thi ghi đồng thời vào bảng `ai_working_context` trong SQLite.
2. **Cơ chế Tự động Phục hồi sau Restart (Auto-Hydration)**:
   - Bổ sung hàm `getOrRestoreWorkingContext(sessionId, tenantId)` và `getOrRestoreGoal(goalId, tenantId)`:
     - Nếu có trong RAM: Trả về ngay (đáp ứng mili-giây).
     - Nếu RAM rỗng (sau khi restart): Tự động truy vấn SQLite WAL, giải mã JSON và nạp phục hồi trở lại RAM.
3. **Cô lập Đa thuê bao (Tenant Isolation)**:
   - Bổ sung `tenant_id TEXT DEFAULT 'org_default'` vào bảng `ai_working_context`.
   - Mọi câu truy vấn bộ nhớ đều ràng buộc theo `tenant_id`, ngăn chặn triệt để rò rỉ dữ liệu giữa các tổ chức.
4. **Quản trị Vòng đời & Dọn dẹp TTL**:
   - Hàm `cleanupExpiredMemory(ttlMs)` tự động giải phóng RAM và xóa các bản ghi SQLite đã hết hạn.
   - Hàm `getMemoryHealth(tenantId)` cung cấp chỉ số giám sát chi tiết về độ lành mạnh của 6 tầng bộ nhớ.

---

### 5. RỦI RO PHÁT SINH & PHƯƠNG ÁN XỬ LÝ
- *Rủi ro*: Tần suất ghi SQLite tăng cao khi có nhiều tin nhắn đồng thời.
  - *Xử lý*: SQLite đã được cấu hình chế độ WAL (`PRAGMA journal_mode = WAL; PRAGMA synchronous = NORMAL;`), cho phép đọc/ghi đồng thời cực nhanh mà không gây nghẽn I/O.

---

### 6. TEST ĐÃ CHẠY
- Chạy file: `tests/test_warning_04_memory_persistence.js`
- Bao gồm 6 ca kiểm thử tự động:
  1. `W04-1`: Working Context ghi đồng bộ vào SQLite WAL.
  2. `W04-2`: Xóa sạch RAM cache, phục hồi dữ liệu 100% nguyên vẹn từ SQLite.
  3. `W04-3`: Goal Stack phục hồi chính xác thứ tự mục tiêu sau khi giả lập server restart.
  4. `W04-4`: Kiểm tra cô lập đa thuê bao (Tenant B không đọc được context của Tenant A).
  5. `W04-5`: TTL cleanup dọn sạch RAM và DB khi session hết hạn.
  6. `W04-6`: Báo cáo sức khỏe bộ nhớ phản ánh đúng chỉ số.

---

### 7. KẾT QUẢ TEST
- **6/6 TESTS PASSED (100%)**, thời gian thực thi: 459ms.
- Không có lỗi, không có ngoại lệ ngoài ý muốn.

---

### 8. COMMIT SHA
- **Commit SHA**: `90e95fc`
- **Thông điệp**: `fix(memory): Remediate Warning 04 - Unified memory persistence, goal stack recovery, and tenant isolation`

---

### 9. NHỮNG VIỆC CÒN TỒN TẠI
- Đã giải quyết triệt để 100% các yêu cầu của Warning 04.
- Kiến trúc được thiết kế dạng module cắm rút (pluggable), sẵn sàng mở rộng backend sang Redis hoặc PostgreSQL nếu hệ thống nâng cấp lên cụm cluster nhiều node.

---

### 10. PHƯƠNG ÁN ROLLBACK
- Khôi phục mã nguồn:
  ```bash
  git checkout 9cec1f07654e3f3bc1ded9eb78702c65d78b129a -- server/services/intelligence/unifiedMemoryCore.js
  ```
