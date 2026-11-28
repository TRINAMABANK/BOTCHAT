# TRÍ AI ONE SUPER BRAIN – PRODUCTION DEPLOYMENT PLAN
## KẾ HOẠCH TRIỂN KHAI PRODUCTION AN TOÀN & KHÔNG DOWNTIME

> **Mã quy trình**: DEP-PROD-01  
> **Nhánh nguồn**: `remediation/g1-g7-enterprise-upgrade`  
> **Nhánh đích**: `main`  
> **Chủ quản**: DevOps Engineer & Backend Engineer  
> **Tiêu chuẩn an toàn**: Zero-Downtime, Zero Data Loss, Fast-Rollback Ready  

---

## 1. DANH MỤC KIỂM TRA TRƯỚC TRIỂN KHAI (PRE-DEPLOYMENT CHECKLIST)

Trước khi thực hiện lệnh merge bất kỳ vào nhánh `main`, toàn bộ 7 điều kiện tiên quyết phải đạt:

- [ ] **1. Hoàn tất toàn diện Phase 0 – 8**: 100% các cổng từ G1 đến G7 đã được kiểm toán và kiểm thử đạt điểm 100/100.
- [ ] **2. Không có lỗi hồi quy (Zero Regression)**: Toàn bộ các bộ test hồi quy master chạy thành công trên database test cô lập.
- [ ] **3. Trạng thái Git Sạch sẽ**: Nhánh `remediation/g1-g7-enterprise-upgrade` đã commit đầy đủ, không còn uncommitted changes.
- [ ] **4. Build Frontend Thành công**: Lệnh `npm run build` tạo thành công thư mục `dist/` mà không phát sinh lỗi hoặc cảnh báo nghiêm trọng.
- [ ] **5. Tính tương thích ngược của Database (Backward Compatible Migrations)**: Mọi bảng mới (như `ai_working_context`) chỉ sử dụng cú pháp `CREATE TABLE IF NOT EXISTS`, tuyệt đối không dùng `DROP` hoặc `ALTER` phá vỡ cấu trúc dữ liệu cũ.
- [ ] **6. Sao lưu Cơ sở dữ liệu Production**: Đã thực hiện bản sao lưu nguội (Cold Snapshot) của `data/triai.db`.
- [ ] **7. Phê duyệt Bằng văn bản từ Chủ sở hữu**: Đã có sự chấp thuận của Anh Quang Nhựt Trí.

---

## 2. QUY TRÌNH 6 BƯỚC TRIỂN KHAI THỰC TẾ

```
[Bắt đầu Triển khai]
          |
          v
+-------------------------------------------------------------------+
| BƯỚC 1: SAO LƯU DỰ PHÒNG CƠ SỞ DỮ LIỆU PRODUCTION TỨC THỜI       |
| - Sao chép: `data/triai.db` -> `data/triai_prod_pre_deploy.db`    |
| - Xác nhận kích thước tệp và kiểm tra tính toàn vẹn SQLite PRAGMA |
+-------------------------------------------------------------------+
          |
          v
+-------------------------------------------------------------------+
| BƯỚC 2: TẠO VÀ KIỂM DUYỆT PULL REQUEST (PR)                       |
| - Khởi tạo PR: `remediation/g1-g7-enterprise-upgrade` -> `main`   |
| - Kiểm tra diff: Đảm bảo chỉ có các file nâng cấp G1-G7           |
+-------------------------------------------------------------------+
          |
          v
+-------------------------------------------------------------------+
| BƯỚC 3: HỢP NHẤT AN TOÀN VÀO NHÁNH MAIN                           |
| - Merge nhánh với commit message rõ ràng chuẩn Conventional Commit|
| - Gắn thẻ phiên bản (Git Tag): `v2.0.0-enterprise-excellence`     |
+-------------------------------------------------------------------+
          |
          v
+-------------------------------------------------------------------+
| BƯỚC 4: THỰC THI DI TRÚ DATABASE PRODUCTION                       |
| - Chạy các file migration bổ sung schema mới                      |
| - Xác minh bảng mới `ai_working_context` đã sẵn sàng hoạt động   |
+-------------------------------------------------------------------+
          |
          v
+-------------------------------------------------------------------+
| BƯỚC 5: TÁI KHỞI ĐỘNG DỊCH VỤ NODE.JS PRODUCTION                 |
| - Khởi động lại server Express mượt mà                            |
| - SQLite tự động tái kết nối ở chế độ WAL                         |
+-------------------------------------------------------------------+
          |
          v
+-------------------------------------------------------------------+
| BƯỚC 6: SMOKE TEST HẬU TRIỂN KHAI & GIÁM SÁT REAL-TIME           |
| - Kiểm tra API /api/health                                        |
| - Gửi câu hỏi test: "Ai là cha đẻ của em?" -> "Anh Quang Nhựt Trí"|
| - Theo dõi log lỗi trong vòng 30 phút                             |
+-------------------------------------------------------------------+
```

---

## 3. KỊCH BẢN KIỂM THỬ KHÓI PRODUCTION (PRODUCTION SMOKE TEST)

Ngay sau khi dịch vụ tái khởi động trên `main`:
1. **Kiểm tra Danh tính**: Gửi truy vấn danh tính -> Phải phản hồi chính xác Anh Quang Nhựt Trí (1982 | 0982441446) trong vòng < 400ms.
2. **Kiểm tra Tư vấn Bán hàng**: Gửi yêu cầu báo giá máy in -> Hệ thống trả bảng báo giá kèm đầy đủ thuế VAT 10%.
3. **Kiểm tra An ninh**: Thử truy vấn L4 -> Phải bị chặn an toàn.
4. **Kiểm tra Trí nhớ**: Lưu một sự kiện mới -> Truy vấn lại xem trí nhớ có nhận thức đúng không.
