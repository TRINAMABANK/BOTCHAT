# TRÍ AI ONE SUPER BRAIN – CONTINGENCY & ROLLBACK PLAN
## KẾ HOẠCH DỰ PHÒNG RỦI RO & QUY TRÌNH PHỤC HỒI NHANH (ROLLBACK)

> **Mã quy trình**: ROLLBACK-01  
> **Chủ quản**: DevOps Engineer & Independent Technical Director  
> **Mục tiêu**: RTO (Thời gian phục hồi) < 3 phút, RPO (Mất mát dữ liệu) = 0  
> **Cam kết**: Tuyệt đối bảo vệ tính liên tục trong kinh doanh của TRÍ AI  

---

## 1. CÁC ĐIỀU KIỆN KÍCH HOẠT ROLLBACK KHẨN CẤP (TRIGGER CRITERIA)

Quy trình Rollback sẽ được kích hoạt ngay lập tức nếu phát hiện bất kỳ một trong các dấu hiệu sau trong vòng 60 phút sau khi triển khai:

1. **Tỷ lệ lỗi hệ thống (HTTP 5xx)**: Vượt quá 1.0% tổng số lượng request trong 10 phút liên tục.
2. **Độ trễ phản hồi (Response Latency)**: Chỉ số p95 vượt quá 2.500 ms kéo dài, gây nghẽn hàng đợi.
3. **Lỗi Danh tính Nghiêm trọng (Founder Hallucination P0)**: AI trả lời sai tên nhà sáng lập hoặc nhận nhầm OpenAI trong bất kỳ phiên chat nào.
4. **Sự cố Cơ sở dữ liệu (Database Panic / Lock)**: Xuất hiện lỗi `SQLITE_BUSY` kéo dài > 30 giây hoặc lỗi hỏng file database.
5. **Rò rỉ Bảo mật (Security Leak)**: Bất kỳ lệnh L4 nào lọt qua cổng kiểm soát hoặc để lộ khóa bí mật trong phản hồi.

---

## 2. QUY TRÌNH 3 BƯỚC KHÔI PHỤC HỆ THỐNG TRONG VÒNG 3 PHÚT

```
[Phát hiện Sự cố Kích hoạt Rollback]
                 |
                 v
+-------------------------------------------------------------------+
| BƯỚC 1: DỪNG TIẾP NHẬN TRAFFIC LỖI VÀ CHUYỂN NHÁNH GIT VỀ BASELINE|
| - Lệnh: `git checkout main && git reset --hard bf81a1a84541`      |
| - Hoặc `git revert HEAD` để bảo lưu lịch sử git                   |
| - Thời gian thực thi: < 30 giây                                   |
+-------------------------------------------------------------------+
                 |
                 v
+-------------------------------------------------------------------+
| BƯỚC 2: KHÔI PHỤC BẢN SAO LƯU CƠ SỞ DỮ LIỆU GỐC                   |
| - Nếu database có dấu hiệu bất thường, copy đè:                   |
|   `Copy-Item data/triai_prod_pre_deploy.db data/triai.db -Force`  |
| - Dọn dẹp tệp journal/wal: `Remove-Item data/triai.db-wal`        |
| - Thời gian thực thi: < 30 giây                                   |
+-------------------------------------------------------------------+
                 |
                 v
+-------------------------------------------------------------------+
| BƯỚC 3: TÁI KHỞI ĐỘNG SERVER & XÁC THỰC PHỤC HỒI THÀNH CÔNG       |
| - Khởi động lại dịch vụ Node.js                                   |
| - Chạy Smoke Test kiểm tra sức khỏe và câu hỏi danh tính          |
| - Gửi thông báo khẩn cấp cho Ban kỹ thuật để họp mổ xẻ sự cố     |
| - Thời gian thực thi: < 60 giây                                   |
+-------------------------------------------------------------------+
```

---

## 3. QUY TRÌNH HỌP MỔ XẺ SỰ CỐ (POST-MORTEM INCIDENT REPORT)

Sau khi hệ thống được đưa về trạng thái an toàn:
1. Đội ngũ kỹ thuật không được tự ý xóa log sự cố. Toàn bộ file log trong thư mục `.system_generated/tasks/` và server logs được lưu trữ để điều tra.
2. Trưởng nhóm Kiến trúc sư (Chief AI Architect) chủ trì phiên phân tích nguyên nhân gốc rễ (RCA) trong vòng 24 giờ.
3. Kế hoạch khắc phục mới phải được thẩm định lại qua ma trận kiểm chứng độc lập trước khi xin phép triển khai lại.
