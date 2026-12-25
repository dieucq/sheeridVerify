# Hướng dẫn đóng góp

> 🌐 [English](CONTRIBUTING.md) | **Tiếng Việt**

Hoan nghênh mọi đóng góp cho **sheeridVerify** nhằm cải thiện ví dụ học tập, kiểm tra cấu hình, xử lý lỗi, hàng đợi tác vụ, hỗ trợ Docker, kiểm thử và tài liệu. Vui lòng đọc [Tuyên bố miễn trừ trách nhiệm](DISCLAIMER.vi.md) trước khi tham gia.

## Môi trường phát triển

Yêu cầu **Node.js >= 22.15** và `npm`. Tại thư mục gốc của repo:

```bash
npm ci
npm run browser:install
npm test
```

`npm run browser:install` sẽ tải trình duyệt Camoufox phù hợp với hệ điều hành của bạn. Nếu chưa cài Camoufox, các test liên quan đến trình duyệt sẽ tự động bỏ qua; khi sửa giao diện Web hoặc luồng trình duyệt cần chạy đầy đủ test có Camoufox (hoặc chạy `docker compose run --rm sheerid-verify npm test`).

Mọi test phải dùng trang cục bộ, mock API và dữ liệu giả lập — không gọi API xác minh thật và không gửi tài liệu thật. Xem thêm [README](README.vi.md), [Hướng dẫn Docker](docs/DOCKER.vi.md) và [Hướng dẫn triển khai Linux](docs/DEPLOYMENT.vi.md).

## Báo lỗi (Issues)

Vui lòng cung cấp hệ điều hành, phiên bản Node.js, các bước tái hiện, kết quả mong đợi/thực tế và thông báo lỗi đã ẩn thông tin nhạy cảm. Cho biết bạn đang chạy cục bộ, Docker hay triển khai công khai. Không dán cấu hình cá nhân, liên kết xác minh thật, tài liệu, mật khẩu, tài khoản proxy hoặc session cookie.

Với lỗ hổng bảo mật, vui lòng báo cáo riêng theo [SECURITY.vi.md](SECURITY.vi.md).

## Gửi thay đổi (Pull Requests)

1. Tạo nhánh tính năng mới, mỗi thay đổi tập trung giải quyết một vấn đề rõ ràng.
2. Giữ phong cách ES Modules (`type: "module"`); cập nhật file cấu hình mẫu và tài liệu khi thêm tùy chọn mới.
3. Chạy `npm test` và viết test bao phủ trạng thái tác vụ, xác thực và các thao tác ghi.
4. Chạy `git diff --check` trước khi commit, đảm bảo không đưa nhầm file cấu hình cục bộ, tài liệu hay `.runs/` vào Git.
5. Mô tả rõ vấn đề, hành vi mới, cách kiểm chứng và giới hạn đã biết trong Pull Request.

Không chấp nhận các tính năng làm giả giấy tờ, mạo danh danh tính, vượt qua kiểm duyệt hoặc truy cập trái phép. Mã nguồn đóng góp được phát hành theo [Giấy phép ISC](LICENSE).
