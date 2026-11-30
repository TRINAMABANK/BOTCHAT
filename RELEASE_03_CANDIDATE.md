# TRÍ AI BOTCHAT – RELEASE 03: CANDIDATE
## ĐÓNG GÓI BẢN DỰNG & ĐÁNH GIÁ ỨNG VIÊN PHÁT HÀNH (PHASE 4.3)

- **Hệ thống**: TRÍ AI BOTCHAT (TRÍ AI ONE SUPER BRAIN)
- **Repository**: `https://github.com/TRINAMABANK/BOTCHAT`
- **Nhánh phát hành**: `fix/production-hardening`
- **Release Candidate Tag**: `v2.0.0-rc1`
- **Commit SHA**: `7ddc402`
- **Vai trò thực hiện**: Release Manager & Build/Packaging Engineer
- **Thời điểm chốt phiên bản**: 2026-11-29

---

### I. THÔNG TIN BẢN DỰNG ỨNG VIÊN PHÁT HÀNH (RC METADATA)

```
================================================================================
RELEASE CANDIDATE SPECIFICATION
--------------------------------------------------------------------------------
- Version Tag:             v2.0.0-rc1
- Git Branch:              fix/production-hardening
- Target Branch:           main
- Commit SHA:              7ddc402
- Node.js Engine:          >= 20.0.0 (Verified on v20.20.2 LTS)
- Package Name:            tri-ai-humanoid-sales-bot
- Frontend Toolchain:      Vite v5.4.21 + React 18.3.1 + TailwindCSS 3.4.3
- Backend Toolchain:       Node.js ESM + Express 5.2.1 + SQLite3 6.0.1 (WAL)
- Working Tree Status:     100% Clean (Zero uncommitted changes)
================================================================================
```

---

### II. KIỂM ĐỊNH BẢN DỰNG FRONTEND PRODUCTION

Quá trình biên dịch đóng gói sản phẩm Frontend bằng lệnh `npm run build` đã hoàn tất thành công trong **14.92 giây**:

| Tệp tài nguyên đã đóng gói | Kích thước thô (Raw) | Kích thước nén (Gzip) | Đánh giá an toàn |
| :--- | :---: | :---: | :---: |
| `dist/index.html` | 1.49 kB | 0.82 kB | Tối ưu SEO, bảo mật CSP |
| `dist/assets/index-DpSUgiaO.css` | 103.87 kB | 15.67 kB | TailwindCSS minified |
| `dist/assets/index-BJhHHsbO.js` | 1,230.89 kB | 226.32 kB | React + Lucide + Three.js + `authFetch` |

**Kiểm tra tính an toàn của Bundle Client**:
- 100% không chứa API Key, JWT Secret hoặc mật khẩu quản trị.
- Mọi cuộc gọi quản trị đều thông qua module `authFetch` với header `Authorization: Bearer <token>`.
- Hoàn toàn không còn bất kỳ dấu vết nào của query parameter `?admin_token=`.

---

### III. KIỂM ĐỊNH TÍNH TƯƠNG THÍCH SCHEMA VÀ MIGRATION BACKEND

- Hệ thống sở hữu 13 tệp schema migration tự động (`server/migrations/schema_phase*.js`).
- Mọi câu lệnh SQL đều tuân thủ nguyên tắc:
  - `CREATE TABLE IF NOT EXISTS`
  - `CREATE INDEX IF NOT EXISTS`
  - `ALTER TABLE ... ADD COLUMN` có kiểm tra trùng lặp
- Đã kiểm tra tính tương thích hai chiều (Idempotent Migration): Chạy migration nhiều lần liên tiếp không gây lỗi `SQLITE_ERROR: table already exists` hoặc phá hỏng dữ liệu hiện hữu.

---

### IV. CAM KẾT ĐÓNG BĂNG MÃ NGUỒN (CODE FREEZE)

> [!IMPORTANT]
> **THÔNG BÁO ĐÓNG BĂNG CODE (CODE FREEZE):**  
> Bản dựng ứng viên phát hành `v2.0.0-rc1` tại commit SHA `7ddc402` đã được niêm phong và đóng băng hoàn toàn.  
> Không có bất kỳ thay đổi mã nguồn nào được phép thêm vào nhánh `fix/production-hardening` sau thời điểm này.  
> Nếu phát sinh lỗi trong quá trình nghiệm thu, toàn bộ quy trình sẽ dừng lại và chuyển sang chu trình sửa lỗi có kiểm soát.

**TRẠNG THÁI BẢN DỰNG: PASS (RELEASE CANDIDATE SẴN SÀNG TRIỂN KHAI)**
