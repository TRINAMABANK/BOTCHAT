# TRÍ AI ONE SUPER BRAIN – G8.9 VERSION GOVERNANCE
## QUẢN TRỊ VÒNG ĐỜI TIẾN HÓA VÀ CƠ CHẾ CHUYỂN DỊCH TRẠNG THÁI

> **Mã phân hệ**: G8.9 – Evolution Version Governance  
> **Chủ quản**: DevOps Lead & Release Governance Auditor  
> **Chỉ thị cốt tử**: "Hệ thống AI tuyệt đối không bao giờ được tự chuyển trạng thái sang RELEASE_APPROVED"  

---

## 1. MÁY TRẠNG THÁI TIẾN HÓA 6 GIAI ĐOẠN (EVOLUTION FINITE STATE MACHINE)

Mọi đề xuất tiến hóa mã nguồn hay tri thức đều phải tuân theo sơ đồ chuyển dịch trạng thái nghiêm ngặt:

```mermaid
stateDiagram-v2
    [*] --> PROPOSED: AI G8.4 phát hiện & lập kế hoạch
    PROPOSED --> APPROVED: Quản trị viên duyệt cho phép thử nghiệm
    PROPOSED --> REJECTED: Bác bỏ ngay từ ý tưởng
    
    APPROVED --> SANDBOX_TESTING: Nạp vào môi trường cô lập
    SANDBOX_TESTING --> VALIDATED: Guardian xác thực 100% Pass
    SANDBOX_TESTING --> REJECTED: Phát sinh lỗi hoặc hồi quy

    VALIDATED --> RELEASE_APPROVED: CHỈ CÓ ANH QUANG NHỰT TRÍ PHÊ DUYỆT
    VALIDATED --> REJECTED: Nhà sáng lập từ chối phát hành

    RELEASE_APPROVED --> [*]: Triển khai Production an toàn
    REJECTED --> [*]: Lưu trữ làm bài học kinh nghiệm
```

---

## 2. QUY TẮC BẤT DI BẤT DỊCH CỦA TỪNG TRẠNG THÁI

| Trạng thái | Định nghĩa | Tác nhân Được phép Kích hoạt | Hành động Tiếp theo |
| :--- | :--- | :---: | :--- |
| `PROPOSED` | Bản đề xuất cải tiến mới | Tự động sinh bởi G8.4 | Chờ Admin/Chuyên gia xem xét |
| `APPROVED` | Được phép thử nghiệm Sandbox | Ban Kỹ thuật / Admin | Kích hoạt khởi tạo Sandbox |
| `SANDBOX_TESTING` | Đang chạy bài kiểm tra cô lập | G8.5 Sandbox Runner | Chạy 15 bộ test hồi quy |
| `VALIDATED` | Đã kiểm chứng 100% không hồi quy| G8.8 Regression Guardian | Chuyển lên Bàn duyệt của Anh Trí |
| `REJECTED` | Đề xuất bị từ chối / Thất bại | G8.8 Guardian hoặc Anh Trí | Hủy bỏ, lưu log bài học |
| **`RELEASE_APPROVED`**| **Được duyệt phát hành Production**| **DUY NHẤT: ANH QUANG NHỰT TRÍ**| **Tiến hành Deploy an toàn** |

---

## 3. QUY ƯỚC ĐẶT MÃ PHIÊN BẢN TIẾN HÓA (SEMANTIC EVOLUTION VERSIONING)

$$\mathbf{v[Major].[Minor].[Patch]-evo.[Generation]}$$

- **Major (X.0.0)**: Thay đổi kiến trúc cốt lõi toàn hệ thống (G1–G7).
- **Minor (0.Y.0)**: Bổ sung năng lực phân hệ mới hoặc tích hợp sản phẩm mới.
- **Patch (0.0.Z)**: Vá lỗi bảo mật, tối ưu hóa câu lệnh prompt, chỉnh sửa nhỏ.
- **-evo.[Generation]**: Số thế hệ tiến hóa tự động đã được kiểm chứng (ví dụ: `-evo.012`).

---

## 4. SỔ CÁI BẢO MẬT BẤT BIẾN (IMMUTABLE EVOLUTION LEDGER)

Mọi quyết định phê duyệt và chuyển dịch phiên bản được liên kết bằng mã băm SHA-256 chuỗi khối (Block-chained Ledger):

```sql
CREATE TABLE IF NOT EXISTS g8_version_ledger (
  version_id TEXT PRIMARY KEY,          -- e.g. 'v2.1.0-evo.005'
  previous_version_hash TEXT NOT NULL,  -- Hash của phiên bản trước
  current_version_hash TEXT NOT NULL,   -- SHA-256(version_id + git_commit + approved_by)
  proposal_id TEXT NOT NULL,
  git_commit_sha TEXT NOT NULL,
  approved_by TEXT NOT NULL,            -- Bắt buộc 'Quang Nhựt Trí'
  approval_signature TEXT NOT NULL,     -- Chữ ký mật mã xác thực
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```
