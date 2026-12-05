# SUBMISSION

## URL

Chạy locally tại: http://localhost:5173 (frontend) + http://localhost:8000 (backend)

## Cách chạy

```bash
npm install
npm run seed
npm run dev
```

## Những gì đã làm

### Phần bắt buộc

- ✅ Trang chủ: grid 10 sản phẩm, search theo tên, lọc theo danh mục và hạng, sắp xếp theo giá/pin
- ✅ Trang chi tiết sản phẩm: ảnh, hạng + ý nghĩa, battery bar, tồn kho, thêm vào giỏ
- ✅ Giỏ hàng: sửa số lượng, xoá, tạm tính, phí ship, tổng. Giỏ sống qua browser refresh
- ✅ Checkout: 4 trường bắt buộc, validate SĐT và email, trang xác nhận với mã đơn
- ✅ Admin sản phẩm: bảng danh sách, thêm/sửa qua modal, xoá có xác nhận
- ✅ Admin đơn hàng: danh sách đơn mới nhất trước, expand để xem chi tiết, đổi trạng thái

### Điểm cộng đã làm

- ✅ Sắp xếp theo giá tăng/giảm và theo pin cao nhất
- ✅ Giỏ hàng sống qua refresh (localStorage)
- ✅ Validate SĐT (10 số bắt đầu `0`) và email tại checkout
- ✅ Xoá sản phẩm có hỏi xác nhận
- ✅ Đổi trạng thái đơn hàng trong admin

### Tính năng tự đề xuất

Order status badge với màu riêng cho từng trạng thái (Mới/Đang giao/Hoàn thành/Đã huỷ), giúp chủ shop nhanh chóng nhận ra trạng thái mà không cần đọc chữ.

## Những gì chưa xong / chưa kiểm tra

- Tra cứu đơn theo số điện thoại (endpoint đã có trong api.ts nhưng chưa có trang UI)
- Trang tổng quan quản trị (doanh thu, số đơn, máy sắp hết hàng)
- E2e test cần backend đang chạy để pass

## Bước cài thêm

Không cần bước nào thêm ngoài `npm install` và `npm run seed`.
