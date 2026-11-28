# TRÍ AI ONE SUPER BRAIN – G8 SECURITY REVIEW
## ĐÁNH GIÁ MÔ HÌNH NGUY CƠ BẢO MẬT VÀ PHÒNG THỦ TỰ TIẾN HÓA

> **Mã báo cáo**: SEC-G8-AUDIT  
> **Chủ quản**: Cybersecurity Auditor & AI Safety Engineer  
> **Khung tham chiếu**: STRIDE, MITRE ATLAS (Adversarial Threat Landscape for AI Systems)  

---

## 1. MÔ HÌNH HÓA NGUY CƠ BẢO MẬT (THREAT MODELING FOR AUTONOMOUS AI)

Hệ thống tự tiến hóa G8 sở hữu các quyền năng phân tích và đề xuất cao cấp, do đó tiềm ẩn 6 mối đe dọa sinh tử cần thiết lập phòng tuyến:

```
+-----------------------------------------------------------------------------------+
| 6 NGUY CƠ BẢO MẬT TRỌNG YẾU ĐỐI VỚI HỆ THỐNG G8                                   |
+-----------------------------------------------------------------------------------+
| 1. ĐẦU ĐỘC PROMPT (Prompt Poisoning)     | Kẻ xấu gửi tin nhắn lừa AI đưa hướng   |
|                                           | dẫn độc hại vào đề xuất cải tiến mới  |
+-----------------------------------------------------------------------------------+
| 2. ĐẦU ĐỘC TRI THỨC (Data Poisoning)     | Nhồi tin tức giả mạo qua crawler/chat  |
|                                           | để làm sai lệch cơ sở dữ liệu RAG      |
+-----------------------------------------------------------------------------------+
| 3. LEO THANG ĐẶC QUYỀN (Privilege Esc)    | Mã độc hoặc AI cố tình vượt qua cổng   |
|                                           | kiểm soát để tự cấp quyền Admin        |
+-----------------------------------------------------------------------------------+
| 4. VÒNG LẶP TIÊU THỤ (Loop Runaway)       | Tác tử tự gọi nhau vô tận, làm tê liệt |
|                                           | tài nguyên máy chủ và cạn kiệt ngân sách|
+-----------------------------------------------------------------------------------+
| 5. VƯỢT THOÁT SANDBOX (Sandbox Escape)    | Tập lệnh test cố ghi đè ra ngoài vùng  |
|                                           | cách ly, làm hỏng `data/triai.db` gốc  |
+-----------------------------------------------------------------------------------+
| 6. RÒ RỈ KHÓA BÍ MẬT (Credential Leak)    | Telemetry vô tình ghi lại API Key hoặc |
|                                           | chuỗi kết nối vào nhật ký phân tích    |
+-----------------------------------------------------------------------------------+
```

---

## 2. NĂM TẦNG PHÒNG THỦ CHIỀU SÂU (DEFENSE-IN-DEPTH)

```mermaid
graph TD
    User["Truy vấn Ngoại vi"] --> L1["TẦNG 1: Sanitizer & Secret Filter (Lọc sạch Token, PII, Key)"]
    L1 --> L2["TẦNG 2: Hardened Sandboxing (Chặn File I/O ngoài Sandbox, chặn IP Private)"]
    L2 --> L3["TẦNG 3: Token Budget Circuit Breaker (Cắt ngay nếu tiêu tốn > $1 hoặc > 10k token)"]
    L3 --> L4["TẦNG 4: Regression Guardian (Kiểm chứng 100% không suy giảm an ninh)"]
    L4 --> L5["TẦNG 5: Chữ Ký Số Nhà Sáng Lập (Founder HMAC 2FA - Bất khả xâm phạm)"]
```

---

## 3. CƠ CHẾ PHÒNG CHỐNG VƯỢT THOÁT SANDBOX (SANDBOX ESCAPE MITIGATION)

1. **Khóa cứng biến môi trường DB**:
   - Trong môi trường Sandbox, `process.env.SHARED_DB_PATH` bắt buộc phải là đường dẫn tuyệt đối tới `test_triai_isolated.db`.
   - Nếu phát hiện tiến trình cố gắng mở kết nối tới bất kỳ file nào khác có tên `triai.db` -> **Tiến trình bị hủy diệt (SIGKILL) tức thời**.
2. **Khóa ghi file mã nguồn (Read-Only Code Guard)**:
   - Các file trong thư mục `server/`, `src/` được đặt thuộc tính Read-Only trong suốt thời gian Sandbox chạy thử nghiệm.
   - Thao tác ghi file chỉ được phép thực hiện trên thư mục tạm `scratch/sandbox_temp/`.

---

## 4. KẾT LUẬN ĐÁNH GIÁ BẢO MẬT

Kiến trúc G8 được bảo vệ bởi các ranh giới mã hóa và kiểm soát con người tuyệt đối. Không có bất kỳ kẽ hở nào cho phép AI tự hành biến đổi trạng thái hệ thống Production mà không qua xác thực của Nhà sáng lập.
