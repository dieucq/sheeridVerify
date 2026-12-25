# Hướng dẫn triển khai Docker (Nginx Proxy Manager & noVNC)

> 🌐 [English](DOCKER.md) | **Tiếng Việt**

Cấu hình sẵn cho thư mục `/srv/docker-data/sheeridVerify` chạy phía sau **Nginx Proxy Manager (NPM)** trên Docker network `npm` với tên miền `https://sheerid.chickenstudio.dev`.

---

## 1. Chạy nhanh trên VPS

```bash
mkdir -p /srv/docker-data
git clone https://github.com/dieucq/sheeridVerify.git /srv/docker-data/sheeridVerify
cd /srv/docker-data/sheeridVerify

# Khuyên dùng: đặt mật khẩu riêng trong .env (không để mặc định trên server công khai)
echo 'ONE_WEB_PASSWORD=ThayBangMatKhauManhCuaBan' > .env

# Build và khởi chạy
docker compose up -d --build
```

- Ở lần chạy đầu, nếu chưa có `config/sheerid.local.json`, container sẽ tự động sao chép từ `config/sheerid.example.json`.
- Nếu sử dụng file giấy tờ cục bộ, chép file vào `/srv/docker-data/sheeridVerify/documents/student-proof.pdf` (hoặc cập nhật `document.path` / `document.url` trong `config/sheerid.local.json`).

---

## 2. Cấu hình Nginx Proxy Manager (NPM)

Trỏ bản ghi DNS `A` cho `sheerid.chickenstudio.dev` về IP VPS, sau đó vào **NPM → Hosts → Proxy Hosts → Add Proxy Host**:

- **Domain Names:** `sheerid.chickenstudio.dev` *(khớp chính xác `ONE_WEB_PUBLIC_ORIGIN`, không có `/` ở cuối)*
- **Scheme:** `http`
- **Forward Hostname / IP:** `sheerid-verify`
- **Forward Port:** `8787`
- **Tab SSL:** Chọn **Request a new SSL Certificate**, bật **Force SSL** và **HTTP/2 Support**, rồi bấm **Save**.

---

## 3. Chế độ thay thế: Chạy HTTP cục bộ / LAN / IP trực tiếp

Nếu muốn chạy cục bộ hoặc trên mạng nội bộ/VPN không cần domain, sao chép `.env.docker.example` sang `.env` và đặt:

```env
ONE_WEB_PUBLIC_ORIGIN=
ONE_WEB_ALLOW_INSECURE_HTTP=true
ONE_WEB_PASSWORD=mat-khau-cua-ban
WEB_BIND_IP=127.0.0.1
```

*(Chỉ đặt `WEB_BIND_IP=0.0.0.0` trong mạng nội bộ tin cậy.)*

---

## 4. Xem & điều khiển trình duyệt từ xa qua noVNC

- **Khuyên dùng (SSH tunnel từ máy tính cá nhân, giữ cổng 6080 kín trên VPS):**
  ```bash
  ssh -L 6080:127.0.0.1:6080 user@ip-vps
  ```
  Mở `http://127.0.0.1:6080/vnc.html` và nhập `VNC_PASSWORD` (tối đa 8 ký tự; mặc định lấy theo `ONE_WEB_PASSWORD` nếu để trống).
- **Qua NPM (tùy chọn):** Tạo thêm 1 Proxy Host phụ (vd: `vnc-sheerid.chickenstudio.dev`) trỏ tới `http://sheerid-verify:6080`, **bật `Websockets Support`**, bật **Force SSL** và gắn **Access List** trên NPM.
- **Chạy Headless (tắt noVNC):** Đặt `ENABLE_VNC=false` trong `.env` (và `ENABLE_XVFB=false` nếu `config/sheerid.local.json` cấu hình `"browser": { "headless": true, "keepOpen": false, "autoFill": true }`).

---

## 5. Lệnh thường dùng & xử lý sự cố

```bash
# Cập nhật code mới nhất
cd /srv/docker-data/sheeridVerify && git pull && docker compose up -d --build

# Kiểm tra trạng thái & log
docker compose ps
docker compose logs -f sheerid-verify

# Chạy toàn bộ test (bao gồm cả trình duyệt Camoufox) bên trong container
docker compose run --rm sheerid-verify npm test
```

- Nhấn nút **`EN | VI`** ở góc trên bên phải Web Workbench để chuyển ngôn ngữ ngay lập tức.
- Chỉnh sửa `config/sheerid.local.json` có hiệu lực ngay cho các tác vụ mới mà không cần restart container.
- Hàng đợi chỉ lưu trong RAM; restart container sẽ hủy tác vụ đang chạy và làm trống hàng đợi.
- **Lỗi `403 Forbidden` qua NPM:** Kiểm tra `ONE_WEB_PUBLIC_ORIGIN` khớp chính xác domain `https://` trên NPM.
- **Chạy nhiều luồng (`web.concurrency > 1`):** Tăng `shm_size` trong `docker-compose.yml` lên `"2gb"`.
