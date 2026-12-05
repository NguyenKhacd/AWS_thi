# Kế hoạch 90 phút — chia việc 2 người

Thi theo đề `take-ownership-challenge`. Người A lo backend, người B lo frontend. Cùng làm trong một repo, commit liên tục (ít nhất 5 commit, trải 45 phút).

## Trước giờ thi (không tính giờ)

- [ ] Cả hai: cài Git, Node 22, uv, Chrome, Kiro + Kiro Crew, AgentWorks (commit `813b56e`).
- [ ] Người A: tạo repo GitHub public, push lần đầu thành công.
- [ ] Người B: mở repo trong Kiro, chạy thử một yêu cầu nhỏ.
- [ ] Thống nhất: ai nộp form (1 người cho cả nhóm), ai đăng LinkedIn.

## Phân vai

| Việc | Người A (backend) | Người B (frontend) |
|---|---|---|
| Dựng khung | `backend/` FastAPI + SQLite + SQLAlchemy, `pyproject.toml`, `uv.lock` | `frontend/` React + Vite + TS, `package.json` + 4 lệnh npm |
| Dữ liệu | Nạp seed, API sản phẩm (list, lọc, tìm, chi tiết) | Trang chủ grid 10 máy, search + filter hạng/danh mục |
| Giỏ + đơn | API giỏ/đơn: tạo đơn, trừ tồn kho, tính ship, mã đơn | Trang chi tiết, giỏ, checkout 4 trường, trang xác nhận |
| Admin | API thêm/sửa sản phẩm, danh sách đơn | Bảng sản phẩm + form thêm/sửa, bảng đơn hàng mới trước |
| Test | pytest phí ship + tồn kho, e2e Playwright | Vitest, sửa lỗi console |
| Cuối | `npm run seed` hoạt động | `SUBMISSION.md`, kiểm 8 tiêu chí |

## Luật nghiệp vụ phải nhớ

- Ship 30.000 ₫, miễn từ subtotal 500.000 ₫. Tổng = subtotal + ship.
- Hết hàng hoặc mua quá tồn kho: không được đặt.
- Đơn mới có trạng thái `New`; hủy đơn thì trả hàng vào kho (điểm cộng).
- SĐT hợp lệ: đúng 10 số, bắt đầu `0`. Email dạng `name@domain.com` (điểm cộng).
- Battery bắt buộc trừ phụ kiện. Hạng: A / B / C / Parts.
- Không sửa `docs/` và `seed/`. Tiền hiện `190.000 ₫`.

## Đồng hồ (giờ thi bắt đầu = phút 0)

| Phút | Người A | Người B |
|---|---|---|
| 0–10 | Dựng backend, schema Product/Order, nạp seed | Dựng frontend, khung trang chủ, gọi API |
| 10–25 | API danh sách + lọc + tìm + chi tiết | Trang chủ grid, search, filter |
| 25–45 | API đơn hàng: validate, trừ kho, ship, mã đơn | Trang chi tiết, giỏ, checkout |
| 45–65 | API admin: thêm/sửa sản phẩm, list đơn | Trang admin sản phẩm + đơn |
| 65–80 | pytest ship + tồn kho, e2e đặt hàng | Vitest, đi thử 8 tiêu chí, sửa lỗi |
| 80–90 | `npm run seed` chạy đúng | `SUBMISSION.md`, commit cuối, push, nộp form |

## Cắt bỏ nếu thiếu giờ (the thứ tự)

1. Các mục điểm cộng (giỏ sống refresh, tra đơn, thống kê...).
2. E2e Playwright (giữ pytest, bắt buộc theo tiêu chí 7).
3. Hoàn thiện admin đơn hàng.

Hết giờ mà chưa xong: ưu tiên tiêu chí 1, 3, 4, 5 trong `docs/requirements.md`.

## Checkpoint commit (gợi ý nhịp)

`Setup: backend skeleton` → `Feat: home grid` → `Feat: cart + checkout` → `Feat: admin` → `Test: shipping and stock` → `Deploy: submission`.
