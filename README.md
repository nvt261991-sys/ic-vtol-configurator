# ic-vtol-configurator
PWA configurator for IC VTOL devices over USB OTG/Web Serial
# IC VTOL Configurator

PWA cấu hình thiết bị IC VTOL qua USB OTG trên Android và Chrome/Edge trên desktop.

## Chạy local

```bash
python3 -m http.server 8080
```

Mở `http://localhost:8080` và kết nối bằng nút **Chọn thiết bị USB**.

## Triển khai GitHub Pages

1. Repository đã có workflow triển khai GitHub Pages.
2. Vào **Settings → Pages**.
3. Chọn **GitHub Actions** làm source.
4. Push lên nhánh `main`.

## Giao thức thiết bị

Ứng dụng hiện gửi các lệnh dạng văn bản:

- `profile 30S`, `profile 50S`, `profile 50-4`, `profile 80S`, `profile 100S`
- `pwm <kenh> <gia_tri>`
- `direction normal|reversed`
- `status`
- `selftest`
- `clear_errors`

Các tên lệnh phải khớp giao thức firmware thực tế trước khi sử dụng. Không dùng thử trên động cơ đang gắn cánh quạt.

## Bảo mật vật lý

- Ngắt nguồn động cơ trước khi cấu hình.
- Luôn kiểm tra hướng quay ở môi trường có giá đỡ.
- Không xóa lỗi tự động nếu chưa xác định nguyên nhân.
