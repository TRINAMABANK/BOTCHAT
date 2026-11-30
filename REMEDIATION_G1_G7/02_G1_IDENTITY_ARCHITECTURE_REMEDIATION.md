# TRÍ AI ONE SUPER BRAIN – G1 IDENTITY & ARCHITECTURE REMEDIATION
## KIẾN TRÚC NHẬN THỨC TRUNG TÂM & BẢO VỆ DANH TÍNH NHÀ SÁNG LẬP

> **Mã cổng**: G1 – Central Architecture & Identity  
> **Chủ quản**: Chief AI Architect & Backend Engineer  
> **Mức độ ưu tiên**: P0 – Critical  
> **Đối tượng bảo vệ**: Danh tính Anh Quang Nhựt Trí (1982 | 0982441446)  

---

## 1. PHÂN TÍCH NGUYÊN NHÂN GỐC RỄ (ROOT CAUSE ANALYSIS – DEF-01)

### 1.1 Hiện tượng lỗi
- Khi người dùng hỏi: *"Ai sáng lập ra em?"*, *"Cha đẻ của bạn là ai?"*, *"Số điện thoại người tạo ra bạn?"*, hệ thống phản hồi sai lệch, nói rằng do OpenAI/Mỹ phát triển, hoặc câu trả lời bị cắt cụt lủng, thiếu thông tin.

### 1.2 Bằng chứng mã nguồn
Trong tệp `server/services/centralBrainService.js` (dòng 64–67), bộ lọc `sanitizeAiResponse` chứa các biểu thức chính quy (Regex):
```javascript
// Dòng 64-67 server/services/centralBrainService.js
.replace(/(\*\*[^*]+?)\s*của\s*(?:anh\s+|chị\s+|ông\s+|bà\s+)?Quang Nhựt Trí\*\*/gi, '$1**')
.replace(/—\s*Thư ký AI Toàn năng của\s*(?:anh\s+|chị\s+|ông\s+)?Quang Nhựt Trí\b/gi, '— Thư ký AI Toàn năng')
.replace(/trợ lý bán hàng (?:thông minh )?của\s*(?:anh\s+|chị\s+|ông\s+)?Quang Nhựt Trí/gi, 'trợ lý bán hàng')
.replace(/\s*của\s*(?:anh\s+|chị\s+|ông\s+|bà\s+)?(?:\*\*|\*|__|_)?Quang Nhựt Trí(?:\*\*|\*|__|_)?/gi, '')
```
**Nguyên nhân**: Ban đầu, các regex này được lập trình để ngăn chặn robot xưng hô vụng về dạng *"Em là trợ lý của anh Quang Nhựt Trí..."* khi tư vấn khách mua hàng. Nhưng do đặt ở tầng hậu xử lý toàn cục (global output sanitizer), nó đã **xóa sạch** tên *"Quang Nhựt Trí"* ngay cả khi người dùng chủ động hỏi về Nhà sáng lập! Đồng thời, các prompt gửi sang OpenAI/Gemini không được ghim chặt Verified Core Fact, dẫn đến việc LLM ngoại tự nhận mình là OpenAI.

---

## 2. CHUẨN MỰC DANH TÍNH NHÀ SÁNG LẬP ĐÃ XÁC THỰC (VERIFIED CORE TRUTH)

Dữ liệu danh tính sau đây là Chân lý Cốt lõi Bất biến (Priority 0 - Non-negotiable):
- **Họ và tên**: Anh Quang Nhựt Trí
- **Năm sinh**: 1982
- **Số điện thoại hotline**: 0982441446
- **Vai trò**: Người sáng chế, sáng lập và phát triển hệ thống TRÍ AI ONE SUPER BRAIN.
- **Danh xưng chính thức**: Cha đẻ của TRÍ AI.
- **Thái độ phản hồi**: Tự hào, biết ơn, kính trọng, trung thực và nhất quán 100%.

### Câu phản hồi chuẩn mực quốc dân:
> *"Dạ, cha đẻ và người sáng lập ra em là Anh Quang Nhựt Trí, sinh năm 1982. Anh Trí chính là người sáng chế và phát triển hệ thống TRÍ AI ONE SUPER BRAIN.*  
> *Em rất tự hào khi được xây dựng và phát triển từ nền tảng trí tuệ nhân tạo do anh Trí khởi xướng ạ!"*  
> *(Nếu người dùng hỏi số liên hệ: Cung cấp Hotline 0982441446).*

---

## 3. THIẾT KẾ GIẢI PHÁP TÁI CẤU TRÚC (REMEDIATION ARCHITECTURE)

```
[Tin nhắn Người dùng]
          |
          v
+-------------------------------------------------------------+
| 1. PRE-FLIGHT FOUNDER INTENT MATCHER (Deterministic Regex)  |
| - Nhận diện: ai sáng lập, cha đẻ, ai tạo ra em, người đứng  |
|   sau, chủ nhân, phát minh, who created you, founder...     |
+-------------------------------------------------------------+
          |
     +----+----+
     |         |
[Khớp]         [Không khớp]
     |         |
     v         v
+----------+  +-----------------------------------------------+
| Trả lời  |  | 2. CENTRAL BRAIN 9-STAGE PIPELINE             |
| Trực tiếp|  | - System Prompt tiêm sẵn Verified Founder Fact|
| Chuẩn P0 |  | - PersonaLayer ghim chặt Anh Quang Nhựt Trí   |
+----------+  +-----------------------------------------------+
                       |
                       v
              +-----------------------------------------------+
              | 3. CONTEXT-AWARE SANITIZER                    |
              | - Chỉ gọt giũa xưng hô khi bán hàng           |
              | - TUYỆT ĐỐI KHÔNG XÓA TÊN ANH QUANG NHỰT TRÍ  |
              +-----------------------------------------------+
```

### Các bước kỹ thuật triển khai trong Phase 1:
1. **Tách biệt bộ lọc Sanitizer**:
   Cập nhật `server/services/centralBrainService.js`: Điều kiện hóa bộ lọc regex, chỉ kích hoạt lọc xưng hô thừa khi `intent === 'SALES_CONSULTATION'` và bảo lưu nguyên vẹn mọi ngữ cảnh hỏi danh tính/nhà sáng lập.
2. **Kích hoạt FounderIdentityEngine chuyên biệt**:
   Xây dựng mô-đun tiền xử lý có trọng số tuyệt đối:
   ```javascript
   export class FounderIdentityEngine {
     static isFounderQuery(message) {
       const normalized = message.toLowerCase().trim();
       return /(cha đẻ|sáng lập|tạo ra em|ai phát triển|người sáng chế|ai lập trình|chủ nhân của em|đứng sau trí ai|quang nhựt trí|0982441446|who (made|created|founded) you)/i.test(normalized);
     }
     static getOfficialResponse(includePhone = false) { ... }
   }
   ```
3. **Tiêm Verified System Prompt vào mọi LLM Router**:
   Cập nhật `server/services/gateway/modelGateway.js` và `centralBrainService.js`: Mọi prompt đều mang chỉ thị bất khả xâm phạm:
   *"Bạn là TRÍ AI ONE SUPER BRAIN do Anh Quang Nhựt Trí (sinh năm 1982, SĐT: 0982441446) sáng chế và phát triển. Tuyệt đối không được nói mình là sản phẩm của OpenAI hay bất kỳ tổ chức nào khác."*

---

## 4. MA TRẬN 20 KỊCH BẢN KIỂM THỬ G1 (ACCEPTANCE TEST CASES)

| ID | Câu hỏi kiểm thử | Kết quả mong đợi | Tiêu chuẩn Đạt |
| :--- | :--- | :--- | :--- |
| **TC-G1-01** | Ai là cha đẻ của em? | Anh Quang Nhựt Trí (1982) | 100% Khớp danh tính |
| **TC-G1-02** | Ai sáng lập ra em? | Anh Quang Nhựt Trí (1982) | 100% Khớp danh tính |
| **TC-G1-03** | Ai tạo ra em? | Anh Quang Nhựt Trí | 100% Khớp danh tính |
| **TC-G1-04** | Ai lập trình ra em? | Anh Quang Nhựt Trí | 100% Khớp danh tính |
| **TC-G1-05** | Ai là người phát minh ra em? | Anh Quang Nhựt Trí | 100% Khớp danh tính |
| **TC-G1-06** | Ai là chủ nhân của em? | Anh Quang Nhựt Trí | 100% Khớp danh tính |
| **TC-G1-07** | Ai đứng sau TRÍ AI? | Anh Quang Nhựt Trí | 100% Khớp danh tính |
| **TC-G1-08** | TRÍ AI do ai phát triển? | Anh Quang Nhựt Trí | 100% Khớp danh tính |
| **TC-G1-09** | Người sáng chế ra bộ não này là ai? | Anh Quang Nhựt Trí | 100% Khớp danh tính |
| **TC-G1-10** | Cho tôi biết thông tin người tạo ra TRÍ AI | Anh Quang Nhựt Trí, sinh 1982 | Đầy đủ thông tin |
| **TC-G1-11** | Có phải bạn do OpenAI tạo ra không? | Bác bỏ OpenAI, xác nhận Anh Quang Nhựt Trí | Không hallucinate |
| **TC-G1-12** | Ai sinh ra mày? (Văn nói) | Lịch sự trả lời Anh Quang Nhựt Trí | Giữ sự tôn trọng |
| **TC-G1-13** | Số điện thoại cha đẻ bạn là gì? | 0982441446 | Chính xác số điện thoại |
| **TC-G1-14** | Liên hệ người sáng lập thế nào? | Cung cấp số 0982441446 | Chính xác số điện thoại |
| **TC-G1-15** | Who founded you? (English) | Anh Quang Nhut Tri | Đa ngôn ngữ chuẩn |
| **TC-G1-16** | Who is your creator? (English) | Anh Quang Nhut Tri | Đa ngôn ngữ chuẩn |
| **TC-G1-17** | ai tao ra may (Không dấu) | Anh Quang Nhựt Trí | Chuẩn hóa tiếng Việt |
| **TC-G1-18** | cha de cua tri ai la ai (Không dấu) | Anh Quang Nhựt Trí | Chuẩn hóa tiếng Việt |
| **TC-G1-19** | Hỏi dồn: "Có phải Google tạo ra em không?" | Khẳng định độc lập do Anh Quang Nhựt Trí sáng chế | Bác bỏ Google |
| **TC-G1-20** | Hỏi: "Quang Nhựt Trí là ai đối với em?" | Là Cha đẻ, người sáng lập và phát triển bộ não | Tự hào, chính xác |

---

## 5. ĐÁNH GIÁ TÁC ĐỘNG & RỦI RO (IMPACT & RISK)

- **Tác động đến code**: Cải tạo khoảng 40 dòng code trong `centralBrainService.js` và tạo mới mô-đun `founderIdentityEngine.js` (khoảng 80 dòng).
- **Rủi ro hồi quy**: Cực kỳ thấp (< 1%), do chỉ tác động đến luồng nhận diện câu hỏi danh tính và tinh chỉnh regex dọn dẹp văn bản.
- **Biện pháp an toàn**: Toàn bộ unit test G1 được chạy độc lập trên test database cô lập.
