# Hướng dẫn triển khai Linux / Instabox / Systemd

> 🌐 [English](DEPLOYMENT.md) | **Tiếng Việt**

> Nếu bạn triển khai bằng Docker + Nginx Proxy Manager, xem [Hướng dẫn Docker](DOCKER.vi.md).

Tài liệu này hướng dẫn cài đặt trực tiếp trên Linux, Instabox, dịch vụ người dùng `systemd` và Nginx tự cấu hình. Vui lòng đọc [Tuyên bố miễn trừ](../DISCLAIMER.vi.md) trước khi triển khai.

## Tệp tin & yêu cầu hệ thống

| Tệp tin | Vai trò |
| --- | --- |
| `config/sheerid.example.json` | Mẫu cấu hình ứng dụng; sao chép sang `config/sheerid.local.json` |
| `deploy/.env.web.example` | Mẫu biến môi trường lắng nghe Web, domain HTTPS và mật khẩu |
| `deploy/one-web.service` | File dịch vụ người dùng `systemd` (mặc định `/data/workspace/one`) |
| `deploy/nginx.conf.example` | Cấu hình mẫu Reverse Proxy HTTPS cho Nginx trên Linux |

Yêu cầu **Node.js >= 22.15**, `npm`, **Camoufox** phù hợp hệ điều hành và các thư viện đồ họa hệ thống cần thiết. Chế độ có giao diện cần một desktop session đang chạy (`DISPLAY`).

## Chuẩn bị cục bộ

```bash
npm ci
npm run browser:install
cp -n config/sheerid.example.json config/sheerid.local.json
chmod 600 config/sheerid.local.json
```

Kiểm tra nhanh cú pháp JSON (không được có `//` comment hoặc dấu phẩy dư ở cuối):

```bash
node --input-type=module -e 'import {readFile} from "node:fs/promises"; JSON.parse((await readFile("config/sheerid.local.json", "utf8")).replace(/^\uFEFF/, "")); console.log("JSON OK");'
```

Chạy cục bộ:

```bash
npm run web
```

Mở `http://127.0.0.1:8787` (mật khẩu mặc định cục bộ: `JenkinWoo`; đổi cổng bằng `npm run web -- --port 8788`).

## Triển khai Instabox / Systemd

Clone mã nguồn vào `/data/workspace/one` (nếu đặt ở thư mục khác, sửa lại `WorkingDirectory`, `EnvironmentFile` và `ExecStart` trong `deploy/one-web.service`):

```bash
cd /data/workspace/one
npm ci
npm run browser:install
cp -n config/sheerid.example.json config/sheerid.local.json
chmod 600 config/sheerid.local.json
cp -n deploy/.env.web.example .env.web
chmod 600 .env.web
```

Sửa `.env.web`:

```dotenv
ONE_WEB_HOST=0.0.0.0
ONE_WEB_PUBLIC_ORIGIN=https://ten-mien-https-cua-ban.com
ONE_WEB_PASSWORD=thay-bang-mat-khau-ngau-nhien
```

Tạo mật khẩu ngẫu nhiên mạnh:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Kiểm tra đường dẫn Node.js và cài đặt systemd user service:

```bash
command -v node
mkdir -p ~/.config/systemd/user
install -m 644 deploy/one-web.service ~/.config/systemd/user/one-web.service
systemctl --user daemon-reload
systemctl --user enable --now one-web
systemctl --user status one-web --no-pager
```

Trên VPS Linux tự quản lý, chạy thêm `sudo loginctl enable-linger "$USER"` để dịch vụ tiếp tục chạy sau khi thoát SSH.

## Linux tự quản lý kèm Nginx

1. Giữ `ONE_WEB_HOST=127.0.0.1` trong `.env.web`, điền domain HTTPS vào `ONE_WEB_PUBLIC_ORIGIN` và đặt `ONE_WEB_PASSWORD` mạnh.
2. Cấp chứng chỉ TLS hợp lệ và chép [deploy/nginx.conf.example](../deploy/nginx.conf.example) vào cấu hình Nginx, thay domain và đường dẫn chứng chỉ.
3. Chạy `sudo nginx -t && sudo systemctl reload nginx`.
4. Đảm bảo giữ nguyên `proxy_set_header Host $host;`.
5. Trên server không có màn hình desktop, có thể đặt `"browser": { "headless": true, "keepOpen": false, "autoFill": true }` (lưu ý: các bước cần xác minh người thật tương tác vẫn cần môi trường trình duyệt có giao diện hoặc noVNC qua Docker).

## Cập nhật & Khởi động lại

Hàng đợi chỉ lưu trong RAM — dừng hoặc khởi động lại dịch vụ sẽ hủy tác vụ đang chạy và xóa sạch hàng đợi.

```bash
git pull
npm ci
# Chạy lại nếu phiên bản Camoufox thay đổi:
# npm run browser:install
systemctl --user restart one-web
journalctl --user -u one-web -n 50 --no-pager
```

## Thời điểm cấu hình có hiệu lực

| Nội dung thay đổi | Khi nào có hiệu lực |
| --- | --- |
| Trường học, `emailDomain`, trình duyệt, polling trong `config/sheerid.local.json` | Đọc khi tác vụ mới vào hàng đợi; tác vụ cũ giữ nguyên cấu hình lúc tạo |
| `web.concurrency` | Đọc khi khởi động server hoặc khi thêm tác vụ mới |
| Mật khẩu, địa chỉ lắng nghe, domain HTTPS trong `.env.web` | Sau khi khởi động lại dịch vụ |
| File systemd service | Sau khi cài lại, `daemon-reload` và restart |

## Xử lý sự cố thường gặp

- **Sửa cấu hình không thấy đổi:** Đảm bảo bạn sửa đúng `config/sheerid.local.json` trong thư mục làm việc hiện tại và tạo tác vụ mới (bấm "Tiếp tục tác vụ" sẽ dùng lại cấu hình cũ).
- **Web server không khởi động được:** Kiểm tra cú pháp JSON (không có comment/dấu phẩy thừa), `web.concurrency >= 1`, quyền file và `ONE_WEB_PUBLIC_ORIGIN`.
- **Không mở được trình duyệt:** Chạy `npm run browser:install` trực tiếp trên đúng hệ điều hành đích; kiểm tra thư viện hệ thống và biến `DISPLAY`.
- **API trả về `403`:** Kiểm tra `ONE_WEB_PUBLIC_ORIGIN` khớp chính xác domain truy cập và proxy có chuyển tiếp header `Host`; tải lại trang sau khi restart server.
- **Không gửi lại được tác vụ lỗi:** Chọn tác vụ lỗi, nhấn **Xóa tác vụ**, rồi gửi lại liên kết cũ.
