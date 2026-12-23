# Hướng dẫn triển khai sheeridVerify bằng Docker

Tài liệu này hướng dẫn đóng gói và chạy `sheeridVerify` trong Docker (hỗ trợ **noVNC** để xem/tương tác trình duyệt Camoufox qua web, chế độ **headless/Xvfb**, và cả hai kiểu truy cập: **HTTPS qua Reverse Proxy** hoặc **HTTP nội bộ/LAN/IP VPS**).

---

## 1. Kiến trúc Docker bao gồm những gì?

- **`Dockerfile`**: Dựa trên `node:22-bookworm-slim`, cài sẵn đầy đủ thư viện hệ thống cho Firefox/Camoufox (`playwright-core install-deps firefox`), tải sẵn trình duyệt Camoufox vào `/opt/camoufox-cache`, kèm màn hình ảo **Xvfb + Fluxbox + x11vnc + noVNC** và `tini` để dọn tiến trình gọn gàng.
- **`docker-compose.yml`**:
  - Service `sheerid-verify`: Web Workbench (cổng nội bộ `8787`) + noVNC (cổng nội bộ `6080`), có `healthcheck` qua `/healthz`, `shm_size: 1gb`, và mount volume cho `./config`, `./documents`, `./.runs`.
  - Service `caddy` *(tùy chọn qua profile `caddy`)*: Tự động cấp chứng chỉ SSL Let's Encrypt và reverse proxy HTTPS.
- **`deploy/Caddyfile.example`** & **`deploy/nginx.docker.conf.example`**: Cấu hình mẫu Reverse Proxy cho Caddy và Nginx (có sẵn phần comment hướng dẫn proxy noVNC).

---

## 2. Chuẩn bị file cấu hình

```bash
cp -n config/sheerid.example.json config/sheerid.local.json
cp -n .env.docker.example .env
```

Chỉnh sửa `config/sheerid.local.json` với thông tin hợp lệ của bạn (`data.country`, `data.organization.name`, `data.organization.optionText`, `data.organization.emailDomain`, và `document.path` hoặc `document.url`).

> **Lưu ý về đường dẫn tài liệu trong Docker:**
> Nếu dùng file cục bộ, đặt file vào thư mục `./documents/` trên host và khai báo trong `config/sheerid.local.json` là `"path": "/app/documents/ten-file.pdf"`.

---

## 3. Hai chế độ triển khai

### Chế độ A: Production HTTPS qua Domain (Khuyên dùng cho VPS)

#### Cách 1: Dùng Caddy tự cấp SSL có sẵn trong `docker-compose.yml`

1. Trỏ DNS domain (ví dụ `sheeridverify.example.com`) về IP VPS và mở cổng `80`, `443`.
2. Tạo file `deploy/Caddyfile`:
   ```bash
   cp -n deploy/Caddyfile.example deploy/Caddyfile
   ```
   Sửa tên miền trong `deploy/Caddyfile` thành tên miền của bạn.
3. Chỉnh `.env`:
   ```env
   ONE_WEB_PUBLIC_ORIGIN=https://sheeridverify.example.com
   ONE_WEB_ALLOW_INSECURE_HTTP=false
   ONE_WEB_PASSWORD=mat-khau-ngau-nhien-manh
   WEB_BIND_IP=127.0.0.1
   WEB_HOST_PORT=8787
   VNC_BIND_IP=127.0.0.1
   VNC_HOST_PORT=6080
   VNC_PASSWORD=matkhau8
   ```
4. Build và khởi chạy:
   ```bash
   docker compose --profile caddy up -d --build
   ```

#### Cách 2: Dùng Nginx (hoặc reverse proxy sẵn có) trên máy host

1. Cấu hình `.env` tương tự Cách 1 (`WEB_BIND_IP=127.0.0.1`, `ONE_WEB_PUBLIC_ORIGIN=https://ten-mien-cua-ban`).
2. Tham khảo `deploy/nginx.docker.conf.example` để cấu hình Nginx trên host trỏ về `http://127.0.0.1:8787` (nhớ giữ `proxy_set_header Host $host;`).
3. Khởi chạy chỉ riêng container ứng dụng:
   ```bash
   docker compose up -d --build
   ```

---

### Chế độ B: Chạy nhanh Local / LAN / IP VPS trực tiếp qua HTTP

Phù hợp để test cục bộ hoặc truy cập trong mạng nội bộ / VPN mà không cần domain HTTPS:

1. Chỉnh `.env`:
   ```env
   ONE_WEB_PUBLIC_ORIGIN=
   ONE_WEB_ALLOW_INSECURE_HTTP=true
   ONE_WEB_PASSWORD=mat-khau-cua-ban
   WEB_BIND_IP=127.0.0.1
   # Nếu muốn truy cập từ máy khác trong LAN hoặc qua IP VPS, đổi thành:
   # WEB_BIND_IP=0.0.0.0
   WEB_HOST_PORT=8787
   VNC_BIND_IP=127.0.0.1
   VNC_HOST_PORT=6080
   VNC_PASSWORD=matkhau8
   ```
2. Build và khởi chạy:
   ```bash
   docker compose up -d --build
   ```
3. Mở trình duyệt tới `http://127.0.0.1:8787` (hoặc `http://<IP>:8787`).

> **Bảo mật:** `ONE_WEB_ALLOW_INSECURE_HTTP=true` vẫn giữ nguyên xác thực mật khẩu, session cookie, kiểm tra `Origin` cùng nguồn, chặn `Sec-Fetch-Site: cross-site` và kiểm tra `X-Local-Token` cho mọi thao tác ghi. Tuy nhiên không nên mở HTTP trần trực tiếp ra Internet công cộng.

---

## 4. Sử dụng noVNC để xem & thao tác trình duyệt từ xa

Mặc định `ENABLE_VNC=true` và `VNC_BIND_IP=127.0.0.1`:

- **Chạy trên máy cá nhân:** Mở trực tiếp `http://127.0.0.1:6080/vnc.html`, nhập mật khẩu VNC (`VNC_PASSWORD`, tối đa 8 ký tự theo chuẩn RFB; nếu để trống sẽ lấy theo `ONE_WEB_PASSWORD`).
- **Chạy trên VPS (khuyên dùng qua SSH Tunnel, không cần mở cổng 6080 ra Internet):**
  ```bash
  ssh -L 6080:127.0.0.1:6080 user@your-vps-ip
  ```
  Sau đó mở `http://127.0.0.1:6080/vnc.html` trên máy tính của bạn.
- **Hoặc mở qua subdomain HTTPS riêng:** xem phần comment trong `deploy/Caddyfile.example` hoặc `deploy/nginx.docker.conf.example` (nên luôn bọc thêm Basic Auth).

### Tắt noVNC / Chạy Headless gọn nhẹ

Nếu không cần giao diện VNC:
- Trong `.env`: đặt `ENABLE_VNC=false` (giữ `ENABLE_XVFB=true` nếu vẫn dùng `browser.headless: false`, hoặc đặt cả `ENABLE_XVFB=false` nếu chuyển `config/sheerid.local.json` sang `"browser": { "headless": true, "keepOpen": false, "autoFill": true }`).
- Khởi động lại container: `docker compose up -d`.

---

## 5. Vận hành, kiểm thử & xử lý sự cố

### Các lệnh thường dùng

```bash
# Xem log dịch vụ
docker compose logs -f sheerid-verify

# Kiểm tra trạng thái & healthcheck
docker compose ps

# Chạy toàn bộ bộ test (bao gồm cả test trình duyệt Camoufox) bên trong container
docker compose run --rm sheerid-verify npm test

# Chạy lệnh CLI một lần bên trong container
docker compose run --rm sheerid-verify npm run status
```

### Lưu ý khi cập nhật cấu hình
- Sửa `config/sheerid.local.json` trên host sẽ có hiệu lực ngay cho các tác vụ mới đưa vào hàng đợi (không cần rebuild).
- Sửa `.env` cần chạy lại `docker compose up -d`.
- Hàng đợi và lịch sử trên Web chỉ lưu **trong RAM**, nên khởi động lại container sẽ hủy tác vụ đang chạy và làm trống hàng đợi.

### Lỗi thường gặp
- **Báo `公网监听需要配置 HTTPS 访问地址`:** Bạn đang để `ONE_WEB_ALLOW_INSECURE_HTTP=false` mà chưa điền `ONE_WEB_PUBLIC_ORIGIN=https://...` trong `.env`.
- **Trả về `403 Forbidden` khi qua Reverse Proxy:** Kiểm tra `ONE_WEB_PUBLIC_ORIGIN` khớp chính xác tên miền truy cập (không có `/` ở cuối) và proxy đã truyền đúng header `Host`.
- **Trình duyệt crash khi chạy nhiều luồng (`web.concurrency > 1`):** Tăng `shm_size` trong `docker-compose.yml` lên `"2gb"`.
