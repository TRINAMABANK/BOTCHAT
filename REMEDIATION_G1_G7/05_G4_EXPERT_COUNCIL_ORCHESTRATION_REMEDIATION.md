# TRÍ AI ONE SUPER BRAIN – G4 EXPERT COUNCIL & ORCHESTRATION REMEDIATION
## HỘI ĐỒNG 10 CHUYÊN GIA ĐA TÁC TỬ & ĐIỀU PHỐI DYNAMIC DAG PLANNING

> **Mã cổng**: G4 – Multi-Agent Council & Autonomous Planning  
> **Chủ quản**: Multi-Agent Engineer, Chief AI Architect  
> **Mức độ ưu tiên**: P1 – High  
> **Khắc phục lỗi cốt lõi**: DEF-03 (Kết nối ExpertCouncilManager vào runtime trung tâm)  

---

## 1. NGUYÊN NHÂN VÀ HIỆN TRẠNG (DEF-03)

Mặc dù tệp `server/services/intelligence/expertCouncilManager.js` đã được khởi tạo hoàn chỉnh với định nghĩa 10 vai trò chuyên gia độc lập, nhưng trong `server/services/centralBrainService.js` và `centralBrainOrchestrator.js`, lớp này chưa được import và chưa được gọi trong luồng xử lý nhận thức thực tế. Khi gặp câu hỏi tư vấn đa khía cạnh phức tạp, hệ thống chỉ chạy qua một LLM duy nhất thay vì tổ chức hội đồng hội chẩn đa chiều.

---

## 2. KIẾN TRÚC HỘI ĐỒNG 10 CHUYÊN GIA ĐỘC LẬP (EXPERT COUNCIL)

```
                       [Yêu cầu Phức tạp từ Người dùng]
                                      |
                                      v
                 +------------------------------------------+
                 | CentralBrainService / Dynamic DAG Router |
                 +------------------------------------------+
                                      |
         +----------------------------+----------------------------+
         | (Kích hoạt khi bài toán chạm > 2 lĩnh vực chuyên môn)   |
         v                                                         v
+---------------------------------------------------------------------------------+
| HỘI ĐỒNG 10 CHUYÊN GIA TRÍ TUỆ NHÂN TẠO TRÍ AI                                  |
+---------------------------------------------------------------------------------+
| 1. Chief AI Architect            | Giám sát kiến trúc tổng thể & tính nhất quán  |
| 2. Knowledge & Learning Auditor  | Thẩm định tính xác thực của nguồn tri thức   |
| 3. Memory & Cognitive Specialist | Truy xuất ký ức 6 tầng & lập luận phản biện   |
| 4. Reasoning Specialist          | Phân tích 5-Whys, CapEx/OpEx, Ngụy biện logic|
| 5. Multi-Agent Systems Auditor   | Điều phối quy trình & phân công nhiệm vụ con |
| 6. Commercial & Product Lead     | Đánh giá tính khả thi kinh doanh & giá trị SP|
| 7. Multimodal AI Specialist      | Thẩm định tín hiệu hình ảnh, âm thanh, video |
| 8. Cybersecurity Auditor         | Kiểm tra an toàn, bảo mật thông tin & SSRF   |
| 9. Reliability & Performance Eng | Tối ưu hóa độ trễ phản hồi & tài nguyên DB   |
| 10. Independent Quality Lead     | Thẩm định chất lượng đầu ra đạt chuẩn 100/100|
+---------------------------------------------------------------------------------+
                                      |
                                      v
+---------------------------------------------------------------------------------+
| CONSENSUS ENGINE (ĐỘNG CƠ ĐỒNG THUẬN CÓ TRỌNG SỐ)                               |
| - Tổng hợp ý kiến đóng góp                                                     |
| - Biểu quyết trọng số theo chuyên môn sâu của từng vị trí                      |
| - Hóa giải xung đột quan điểm trước khi sinh câu trả lời hợp nhất              |
+---------------------------------------------------------------------------------+
```

---

## 3. ĐIỀU PHỐI NHIỆM VỤ ĐỘNG BẰNG DYNAMIC DAG PLANNING

Khi một yêu cầu có nhiều bước phụ thuộc lẫn nhau (ví dụ: *"Lập phương án trang bị hệ thống mạng, camera và tổng đài cho khách sạn 50 phòng kèm bài toán tài chính hoàn vốn"*):
1. **Phân rã nhiệm vụ (Task Decomposition)**:
   Chia thành các node công việc độc lập:
   - Node A: Khảo sát hạ tầng mạng cáp & Wifi.
   - Node B: Tính toán lưu lượng & dung lượng lưu trữ camera.
   - Node C: Lựa chọn tổng đài IP và số lượng máy nhánh.
   - Node D (Phụ thuộc A, B, C): Tổng hợp bảng dự toán thiết bị.
   - Node E (Phụ thuộc D): Lập bảng phân tích hoàn vốn CapEx/OpEx & ROI.
2. **Thực thi song song (Parallel Execution)**:
   Node A, B, C được Hội đồng phân công xử lý đồng thời, giúp giảm độ trễ phản hồi tổng thể từ hàng chục giây xuống dưới 1.5 giây.
3. **Tổng hợp đa tác tử (Synthesizer)**:
   Node E kết nối với Node D để tạo ra phương án tổng thể toàn diện nhất.

---

## 4. KẾ HOẠCH NỐI MẠCH CODE TRONG PHASE 4

- Cập nhật `server/services/centralBrainService.js`:
  ```javascript
  import { ExpertCouncilManager } from './intelligence/expertCouncilManager.js';
  // ... Trong hàm processChat:
  if (this.isComplexStrategicQuery(message)) {
    const councilResult = await ExpertCouncilManager.conveneCouncil({
      query: message,
      context: enrichedContext,
      requiredSpecialists: ['Architect', 'Commercial', 'Reasoning', 'Security']
    });
    // Gộp kết quả hội chẩn vào phản hồi cuối cùng
  }
  ```

---

## 5. KẾ HOẠCH KIỂM THỬ G4

- **Kiểm thử hội chẩn đa chiều**: Gửi truy vấn phức tạp kết hợp tài chính + kỹ thuật -> Xác nhận log runtime kích hoạt ít nhất 4 chuyên gia trong Hội đồng.
- **Kiểm thử Consensus Engine**: Giả lập ý kiến xung đột giữa Kỹ thuật (chọn phương án đắt tiền nhất) và Thương mại (tiết kiệm chi phí) -> Động cơ đồng thuận đưa ra phương án tối ưu ROI.
