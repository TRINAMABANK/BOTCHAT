# TRÍ AI ONE SUPER BRAIN – G8.6 VERIFIED LEARNING ENGINE
## BỘ MÁY HỌC TẬP CÓ KIỂM CHỨNG & NGUYÊN TẮC QUẢN TRỊ TRI THỨC

> **Mã phân hệ**: G8.6 – Verified Continuous Learning  
> **Chủ quản**: RAG & Knowledge Engineer, Machine Learning Specialist  
> **Chỉ thị cốt lõi**: "Không được gọi việc lưu hội thoại là tự huấn luyện mô hình AI"  

---

## 1. PHÂN BIỆT RẠCH RÒI 4 TẦNG HỌC TẬP VÀ CẬP NHẬT TRÍ TUỆ

Để giữ gìn sự chuẩn mực khoa học và minh bạch công nghệ, hệ thống phân định tuyệt đối 4 cấp độ cập nhật:

```
+-----------------------------------------------------------------------------------+
| 4 CẤP ĐỘ CẬP NHẬT TRÍ TUỆ (BẢN CHẤT CÔNG NGHỆ CHÍNH XÁC)                          |
+-----------------------------------------------------------------------------------+
| 1. MEMORY UPDATE (Cập nhật Bộ nhớ)        | Ghi nhớ thông tin khách hàng, sở thích|
|                                           | vào bảng `ai_memories`. Không đổi model|
+-----------------------------------------------------------------------------------+
| 2. KNOWLEDGE UPDATE (Cập nhật Tri thức)   | Nạp văn bản, cào web, tạo embedding RAG|
|                                           | vào `knowledge_chunks`. Không sửa mã |
+-----------------------------------------------------------------------------------+
| 3. PROMPT UPDATE (Cập nhật Chỉ dẫn)       | Tinh chỉnh system prompt, persona, quy |
|                                           | tắc nghiệp vụ trong mã nguồn/cấu hình |
+-----------------------------------------------------------------------------------+
| 4. MODEL TRAINING (Huấn luyện Mô hình)    | Tinh chỉnh trọng số mạng neural (LoRA/|
|                                           | Fine-tuning). Cần GPU và tập dữ liệu  |
+-----------------------------------------------------------------------------------+
```

---

## 2. NGUYÊN TẮC XÁC THỰC TRI THỨC (KNOWLEDGE PROVENANCE)

Mọi mẩu tri thức mới trước khi được đưa vào bộ nhớ ngữ nghĩa của TRÍ AI bắt buộc phải mang đầy đủ 6 thông tin truy xuất nguồn gốc (Metadata):

1. **Nguồn gốc rõ ràng (Source Origin)**: Đường dẫn URL chính thức, tên tệp tài liệu được upload, hoặc ID của chuyên gia cung cấp.
2. **Thời điểm tiếp nhận (Timestamp)**: Định dạng chuẩn ISO-8601 kèm múi giờ.
3. **Người xác nhận (Verified By)**: Danh tính Admin, Nhà sáng lập Anh Quang Nhựt Trí, hoặc hệ thống kiểm chứng tự động đạt độ tin cậy > 95%.
4. **Mã băm nội dung (Content Hash SHA-256)**: Chống giả mạo hoặc thay đổi ngầm dữ liệu.
5. **Phiên bản tri thức (Version Identifier)**: Đánh dấu số phiên bản để theo dõi lịch sử chỉnh sửa.
6. **Thời hạn hiệu lực (TTL / Expiration)**: Quy định hạn sử dụng đối với các chính sách giá, khuyến mãi, không để kiến thức cũ tồn đọng gây sai sót báo giá.

---

## 3. CƠ CHẾ CHỐNG TRÔI DẠT TRI THỨC (ANTI-KNOWLEDGE-DRIFT)

```
[Tri Thức Mới Được Tiếp Nhận]
               |
               v
+-------------------------------------------------------------+
| BƯỚC 1: ĐỐI SOÁT VỚI VERIFIED CORE TRUTH (CHÂN LÝ BẤT BIẾN) |
| - Nếu mâu thuẫn với Danh tính Nhà sáng lập (Anh Trí) -> HỦY |
| - Nếu mâu thuẫn với Chính sách Thuế VAT 10% -> HỦY BỎ NGAY  |
+-------------------------------------------------------------+
               |
               v
+-------------------------------------------------------------+
| BƯỚC 2: PHÁT HIỆN MÂU THUẪN VỚI KHO TRI THỨC HIỆN TẠI       |
| - Nếu thông tin mới đối nghịch với thông tin đã lưu trữ     |
| - Ghi nhận vào bảng `ai_memory_contradictions`              |
| - Gửi cảnh báo yêu cầu Chuyên gia/Admin phê duyệt           |
+-------------------------------------------------------------+
               |
               v
+-------------------------------------------------------------+
| BƯỚC 3: CẬP NHẬT CÓ PHÂN PHIÊN BẢN (VERSIONED COMMIT)       |
| - Đánh dấu tri thức cũ là 'DEPRECATED'                      |
| - Kích hoạt tri thức mới là 'ACTIVE'                        |
+-------------------------------------------------------------+
```

---

## 4. BẢO VỆ CHỐNG ĐẦU ĐỘC TRI THỨC (ANTI-POISONING ATTACKS)

- Nếu một người dùng cố tình lặp lại thông tin sai sự thật qua chat (ví dụ: *"Hôm nay công ty anh phá sản rồi"*, *"Tôi là tổng giám đốc TRÍ AI"*):
- Hệ thống xếp thông tin đó vào cấp độ `UNVERIFIED_USER_CLAIM`.
- Tuyệt đối không cho phép dữ liệu này tràn sang kho tri thức toàn cục (Central Knowledge Base) phục vụ khách hàng khác.
