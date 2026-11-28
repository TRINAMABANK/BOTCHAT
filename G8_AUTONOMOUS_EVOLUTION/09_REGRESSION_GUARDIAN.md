# TRÍ AI ONE SUPER BRAIN – G8.8 REGRESSION GUARDIAN
## BỘ BẢO VỆ CHẤT LƯỢNG HỆ THỐNG & NGĂN NGỪA HỒI QUY TUYỆT ĐỐI

> **Mã phân hệ**: G8.8 – Automated Regression Guardian  
> **Chủ quản**: Independent QA Automation Lead  
> **Khẩu hiệu**: "Một cải tiến làm tăng 10% tính năng mới nhưng làm hỏng 1% tính năng cũ sẽ bị BÁC BỎ NGAY LẬP TỨC"  

---

## 1. CHÍN CHỐT CHẶN BẢO VỆ TOÀN DIỆN (9 REGRESSION CHECKPOINTS)

Trước khi bất kỳ một đề xuất cải tiến nào từ G8 được xem xét để trình lên Nhà sáng lập, nó phải vượt qua 9 cửa ải kiểm soát tự động:

```
+-----------------------------------------------------------------------------------+
| 9 CỬA ẢI KIỂM SOÁT HỒI QUY KHẮT KHE CỦA G8.8                                      |
+-----------------------------------------------------------------------------------+
| 1. BỘ TEST CŨ (Legacy Tests)           | 100% các bài test trong quá khứ phải PASS|
| 2. BỘ TEST MỚI (Candidate Tests)       | 100% các bài test tính năng mới phải PASS|
| 3. TƯƠNG THÍCH API (API Compatibility) | Không phá vỡ cấu trúc JSON request/reply |
| 4. CÔ LẬP KHÁCH HÀNG (Tenant Isolation)| Tuyệt đối không rò rỉ dữ liệu giữa tenant|
| 5. TOÀN VẸN BỘ NHỚ (Memory Integrity)  | Thẻ chân lý Truth Tag không bị xáo trộn  |
| 6. CÔ LẬP SẢN PHẨM (Product Isolation) | AI Bán hàng không lấn sân Thư ký/Bác sĩ  |
| 7. KIỂM TRA BẢO MẬT (Security Check)   | Toàn bộ 15 kịch bản SSRF/L4 vẫn bị chặn  |
| 8. HẠN MỨC CHI PHÍ (Cost Envelope)     | Token không được tăng vượt quá 10%       |
| 9. ĐỐI SOÁT BASELINE (Diff Assertion)  | Điểm số tổng thể phải CAO HƠN bản cũ     |
+-----------------------------------------------------------------------------------+
```

---

## 2. QUY TRÌNH RA QUYẾT ĐỊNH CỦA REGRESSION GUARDIAN

```mermaid
flowchart TD
    Candidate["Phiên bản Cải tiến Đề xuất (Candidate Version)"] --> CP1["Chốt 1: Chạy 15 Master Regression Test Suites"]
    CP1 -- Có lỗi fail --> REJECT["TỰ ĐỘNG BÁC BỎ (REJECTED)<br>- Ghi nhận mã lỗi<br>- Giữ nguyên bản ổn định<br>- Báo cáo G8.4 lập phương án khác"]
    CP1 -- 100% Pass --> CP2["Chốt 2: Kiểm tra Tenant & Product Isolation"]
    CP2 -- Vi phạm ranh giới --> REJECT
    CP2 -- Tuyệt đối an toàn --> CP3["Chốt 3: So sánh Metrics với Baseline"]
    CP3 -- Điểm số thấp hơn hoặc bằng --> REJECT
    CP3 -- Điểm số cao hơn, không hồi quy --> VALIDATE["ĐÁNH DẤU: VALIDATED (ĐÃ KIỂM CHỨNG)<br>Sẵn sàng chuyển tiếp lên Nhà sáng lập"]
```

---

## 3. CƠ CHẾ KHÓA DỰ PHÒNG TỰ ĐỘNG (FALLBACK ENFORCEMENT)

- Nếu một cải tiến bị Guardian bác bỏ:
  1. Toàn bộ tệp tạm trong sandbox bị hủy bỏ ngay lập tức.
  2. Database sandbox `test_triai_isolated.db` được reset về bản sao sạch ban đầu.
  3. Trạng thái đề xuất trong bảng `g8_improvement_proposals` chuyển thành `REJECTED`.
  4. Một bài học kinh nghiệm (Lesson Learned) được đúc kết gửi sang `g8_rca_records` để hệ thống không bao giờ lặp lại cùng một đề xuất sai lầm.

---

## 4. BẢNG GHI NHẬT KÝ THẨM ĐỊNH HỒI QUY (GUARDIAN AUDIT LOG)

```sql
CREATE TABLE IF NOT EXISTS g8_guardian_audits (
  audit_id TEXT PRIMARY KEY,
  candidate_version TEXT NOT NULL,
  baseline_version TEXT NOT NULL,
  legacy_suites_passed INTEGER NOT NULL,
  legacy_suites_total INTEGER NOT NULL,
  candidate_suites_passed INTEGER NOT NULL,
  api_compat_passed INTEGER DEFAULT 1,
  tenant_isolation_passed INTEGER DEFAULT 1,
  product_isolation_passed INTEGER DEFAULT 1,
  security_audit_passed INTEGER DEFAULT 1,
  cost_envelope_passed INTEGER DEFAULT 1,
  final_decision TEXT NOT NULL,        -- 'VALIDATED' HOẶC 'REJECTED'
  rejection_reason TEXT,
  audited_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```
