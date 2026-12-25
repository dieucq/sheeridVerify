# sheeridVerify · Bảng điều khiển quy trình xác minh

> 🌐 [English](README.md) | **Tiếng Việt**

[![Tests](https://github.com/dieucq/sheeridVerify/actions/workflows/ci.yml/badge.svg)](https://github.com/dieucq/sheeridVerify/actions/workflows/ci.yml) [![Node.js](https://img.shields.io/badge/Node.js-%3E%3D22.15-43853d)](https://nodejs.org/) [![License: ISC](https://img.shields.io/badge/License-ISC-blue.svg)](LICENSE)

**sheeridVerify** (fork từ [JenkinWoo/sheeridVerify](https://github.com/JenkinWoo/sheeridVerify)) là công cụ bằng Node.js cung cấp giao diện Web song ngữ **Anh/Việt (`EN | VI`)**, hàng đợi tác vụ, tự động hóa trình duyệt Camoufox, kiểm tra trạng thái HTTP và đóng gói sẵn **Docker + noVNC** phục vụ học tập, nghiên cứu và kiểm thử quy trình được ủy quyền.

> **Mục đích sử dụng:** Dự án chỉ phục vụ học tập, nghiên cứu và kiểm thử có ủy quyền. Cần tuân thủ pháp luật và điều khoản nền tảng; không giả mạo danh tính, hồ sơ hay tài liệu, không lạm dụng hoặc vượt qua kiểm duyệt tư cách. Dự án độc lập, không liên kết với SheerID hay bất kỳ trường học nào và không đảm bảo xác minh thành công. Xem [Tuyên bố miễn trừ](DISCLAIMER.vi.md) và [Giấy phép ISC](LICENSE).

## Mục lục tài liệu

- [Bắt đầu nhanh](#bắt-đầu-nhanh)
- [Hướng dẫn triển khai Docker / Nginx Proxy Manager / noVNC](docs/DOCKER.vi.md)
- [Hướng dẫn Web Workbench & API](#cách-sử-dụng)
- [Hướng dẫn triển khai Linux / Instabox / Systemd](docs/DEPLOYMENT.vi.md)
- [Chi tiết kỹ thuật luồng trình duyệt Camoufox](docs/browser-workflow.vi.md)
- [Đóng góp](CONTRIBUTING.vi.md) · [Bảo mật](SECURITY.vi.md) · [Miễn trừ trách nhiệm](DISCLAIMER.vi.md)

## Tính năng chính

- Kiểm tra trạng thái xác minh bằng `fetch` tích hợp sẵn, tự phân nhánh sang trình duyệt Camoufox (điền form) hoặc nhánh HTTP thuần (nộp tài liệu).
- Giao diện Web song ngữ **EN / VI** cho phép tạo, xếp hàng, theo dõi log trực tiếp, dừng, tiếp tục và xóa tác vụ; tác vụ lỗi/đã dừng có thể xóa để gửi lại.
- Giới hạn số luồng chạy song song (`web.concurrency`) và tự động kiểm tra kết quả định kỳ sau khi gửi (mặc định 5 giây/lần).
- Tải lên file gốc **PNG, JPEG hoặc PDF** (tối đa 20 MiB), không tạo hay chỉnh sửa giấy tờ; các bước xác minh người thật tương tác do người dùng tự thao tác (hỗ trợ xem qua **noVNC** trong Docker).
- Bảo vệ giao diện và API bằng mật khẩu truy cập, Session Cookie (`HttpOnly`, `SameSite=Strict`), kiểm tra `Host`/`Origin` và CSRF token (`X-Local-Token`).
- Đóng gói sẵn **Docker** (`Dockerfile`, `docker-compose.yml`) cấu hình sẵn cho **Nginx Proxy Manager (NPM)** và **noVNC**.

## Bắt đầu nhanh

### Cách 1: Chạy bằng Docker (Khuyên dùng cho VPS có NPM)

Xem chi tiết tại [Hướng dẫn Docker](docs/DOCKER.vi.md):

```bash
mkdir -p /srv/docker-data
git clone https://github.com/dieucq/sheeridVerify.git /srv/docker-data/sheeridVerify
cd /srv/docker-data/sheeridVerify
echo 'ONE_WEB_PASSWORD=ThayBangMatKhauManhCuaBan' > .env
docker compose up -d --build
```

### Cách 2: Chạy trực tiếp bằng Node.js

Yêu cầu **Node.js >= 22.15** và `npm`:

```bash
git clone https://github.com/dieucq/sheeridVerify.git
cd sheeridVerify
npm ci
npm run browser:install
```

Sao chép file cấu hình mẫu lần đầu (không ghi đè file đã có):

- **Linux / macOS:**
  ```bash
  cp -n config/sheerid.example.json config/sheerid.local.json
  ```
- **Windows PowerShell:**
  ```powershell
  Copy-Item config/sheerid.example.json config/sheerid.local.json
  ```

Chỉnh sửa `config/sheerid.local.json` với quốc gia, trường học (`name`, `optionText`), `data.organization.emailDomain` và nguồn tài liệu (`document.path` hoặc `document.url`, chỉ điền 1 trong 2). File phải là JSON chuẩn (không có `//` comment hoặc dấu phẩy dư ở cuối).

Khởi chạy Web Workbench cục bộ:

```bash
npm run web
```

Mở **http://127.0.0.1:8787**. Mật khẩu mặc định cục bộ là `JenkinWoo`; bắt buộc đổi qua `ONE_WEB_PASSWORD` và dùng HTTPS khi mở ra mạng ngoài.

## Kiểm thử & Đóng góp

```bash
npm test
```

Bộ test chạy hoàn toàn offline bằng mock API và trang HTML cục bộ, không gửi dữ liệu thật ra SheerID. Các test trình duyệt sẽ tự bỏ qua nếu chưa cài Camoufox; chạy `npm run browser:install` hoặc `docker compose run --rm sheerid-verify npm test` để chạy đầy đủ 100% test. Xem thêm [Hướng dẫn đóng góp](CONTRIBUTING.vi.md).

## Giấy phép & Ghi nhận

Phát hành theo [Giấy phép ISC](LICENSE). Dự án gốc của [JenkinWoo](https://github.com/JenkinWoo/sheeridVerify), trân trọng cảm ơn cộng đồng [LINUX DO](https://linux.do/) (xem [giới thiệu cộng đồng](docs/community/introduction.vi.md)).

---

## Nguyên lý hoạt động

Mỗi tác vụ luôn gọi `GET https://my.sheerid.com/rest/v2/verification/{verificationId}` trước bằng `fetch`, rồi phân luồng:

- **Bước điền thông tin sinh viên (`collectStudentPersonalInfo`):** Khởi chạy **Camoufox** (tạo tiến trình và fingerprint mới mỗi lần, tắt uBlock Origin), đợi form ổn định, điền từng trường với độ trễ gõ phím ngẫu nhiên và gửi form.
- **Bước tài liệu (`sso` / `docUpload`):** Dùng `fetch` thuần đọc file cục bộ hoặc tải file từ URL, kiểm tra định dạng PNG/JPEG/PDF (tối đa 20 MiB), xin link upload, gửi byte gốc qua `PUT` rồi xác nhận hoàn tất.

## Cách sử dụng

### Web Workbench & HTTP API

Khởi động bằng `npm run web` (đổi cổng qua `--port 8788` hoặc `ONE_WEB_PORT=8788`).

Form trên Web nhận `url`, `firstName`, `lastName`, `birthDate`, `proxy` và `password`. Email tự động ghép theo dạng `first.last@<emailDomain>` từ `data.organization.emailDomain` trong `config/sheerid.local.json`. Dữ liệu nhập trên Web không ghi ngược lại vào file cấu hình.

Ví dụ body JSON cho `POST /api/jobs` (cần `X-Web-Password` hoặc session cookie, kèm `X-Local-Token` lấy từ `GET /api/session`):

```json
{
  "url": "https://services.sheerid.com/verify/<programId>/?verificationId=<verificationId>",
  "firstName": "Test",
  "lastName": "Student",
  "birthDate": "2000-01-02",
  "proxy": ""
}
```

- **Proxy ở chế độ Web:** Dùng đúng proxy bạn nhập; để trống sẽ ép **kết nối trực tiếp** (không lấy proxy trong config hay biến môi trường). Hỗ trợ `http://`, `https://`, `socks5://` và `host:port:username:password`.
- **Chạy song song:** Cấu hình qua `web.concurrency` trong `config/sheerid.local.json` (mặc định `1`).
- **Chống trùng & vòng đời tác vụ:** Định danh theo `verificationId`. Gửi trùng ID chỉ trả về tác vụ hiện có. Tác vụ đã dừng có thể bấm tiếp tục (`POST /api/jobs/:id/resume`). Tác vụ đã xong/lỗi/dừng có thể xóa (`DELETE /api/jobs/:id`) để gửi lại cùng link.
- **Hàng đợi trong RAM:** Toàn bộ hàng đợi chỉ lưu trên bộ nhớ RAM; khởi động lại server sẽ hủy tác vụ đang chạy và xóa lịch sử.
- **Healthcheck:** `GET /healthz` trả về `200 { "ok": true }`.
- **Biến môi trường:**
  - `ONE_WEB_HOST` (`127.0.0.1` hoặc `0.0.0.0`)
  - `ONE_WEB_PORT` (mặc định `8787`)
  - `ONE_WEB_PUBLIC_ORIGIN` (bắt buộc là `https://...` khi lắng nghe `0.0.0.0`, trừ khi bật `ONE_WEB_ALLOW_INSECURE_HTTP=true`)
  - `ONE_WEB_PASSWORD` (thay thế mật khẩu mặc định `JenkinWoo`)
  - `ONE_WEB_CONFIG` (đường dẫn tùy chỉnh tới file JSON cấu hình)
  - `ONE_WEB_ALLOW_INSECURE_HTTP` (`true` để cho phép truy cập HTTP cục bộ/LAN/IP trong Docker mà vẫn giữ xác thực mật khẩu và chống CSRF)

### Theo dõi trạng thái sau khi gửi

Sau khi gửi biểu mẫu hoặc tài liệu, hệ thống tự hỏi lại trạng thái theo `polling.intervalMs` (mặc định `5000` ms, giới hạn `1000–300000`):

- `pending` và `emailLoop` là trạng thái chờ (bước email cần bạn tự xác nhận trong hộp thư).
- Nếu SheerID trả lại bước `docUpload` không kèm lỗi chấm dứt, hệ thống sẽ đọc/tải lại file mới và gửi lại.
- Gặp lỗi mạng tạm thời / HTTP 5xx sẽ tự thử lại có giãn cách; gặp `429` chỉ chờ theo `Retry-After` nếu chưa bị khóa cứng.
- Nếu mất phản hồi lúc đang gửi, hệ thống chuyển sang chỉ đọc (`submissionUncertain`) chứ không tự gửi trùng.

### Sử dụng qua dòng lệnh (CLI)

```bash
# Phân luồng theo trạng thái: chỉ điền form nếu cần (không bấm gửi), các bước khác chỉ báo trạng thái
npm start

# Chỉ kiểm tra trạng thái 1 lần (không mở trình duyệt, không tải file)
npm run status

# Chạy nộp thông tin/tài liệu theo bước hiện tại
npm run submit -- --file "/path/to/student-proof.png"

# Dùng URL tải tài liệu (nhớ bọc dấu nháy kép nếu có ký tự &)
npm run submit -- --url "https://school.example.edu/proof?id=123"

# Chỉ định file cấu hình riêng
npm run submit -- --config config/documents.local.json --file "/path/to/student-proof.pdf"
```

#### Cấu hình Proxy (CLI)

Hỗ trợ HTTP, HTTPS và SOCKS5 (có hoặc không có tài khoản):

```json
"proxy": {
  "server": "http://proxy.example.com:8080",
  "username": "YOUR_USERNAME",
  "password": "YOUR_PASSWORD"
}
```

Hoặc dạng chuỗi: `"http://user:pass@host:port"`, `"socks5://user:pass@host:port"`, `"host:port:username:password"`, hoặc `"direct"` (kết nối trực tiếp). Có thể ghi đè qua biến `AUTOMATION_PROXY`. SOCKS5 có mật khẩu sẽ chạy qua bộ chuyển tiếp cục bộ `127.0.0.1` dùng chung cho cả Camoufox và `fetch`.

#### Chế độ điền thủ công

Đặt `"browser": { "autoFill": false, "headless": false, "keepOpen": true }` và chạy `npm start` để mở trình duyệt cho bạn tự thao tác mà không tự điền hay tự gửi.

---

## Các trạng thái xác minh & thứ tự API

Mỗi lượt chạy bắt đầu bằng `GET https://my.sheerid.com/rest/v2/verification/{id}`:

| Trạng thái (`currentStep`) | Hành vi ở chế độ Submit |
| --- | --- |
| `sso` (không lỗi) | Kiểm tra sẵn tài liệu, gọi `DELETE /step/sso`, chỉ tiếp tục nếu chuyển sang `docUpload` thành công |
| `docUpload` (không lỗi) | Đọc/tải và kiểm tra file gốc PNG/JPEG/PDF rồi thực hiện quy trình upload 3 bước |
| `collectStudentPersonalInfo` (không lỗi) | Mở Camoufox điền form; `npm run submit` bấm gửi và chờ xác nhận chuyển sang `docUpload` |
| `success` | Trả về `verified`, không gửi lại |
| `pending` / `emailLoop` | Tiếp tục poll; bước `emailLoop` chờ người dùng xác nhận email |
| `error` hoặc có `errorIds` | Trả về `failed` và dừng (vd: `fraudRulesReject`, `docReviewLimitExceeded`) |
| Bước không xác định | Trả về `failed` / `UNSUPPORTED_VERIFICATION_STEP` (`not_actionable` nếu chỉ kiểm tra trạng thái) |

Quy trình tải tài liệu (theo [SheerID OpenAPI](https://services.sheerid.com/rest/v2/swagger.yaml)):
1. `POST /step/docUpload` gửi tên file, kiểu MIME và dung lượng byte thực tế.
2. Kiểm tra `uploadUrl` trả về là địa chỉ HTTPS S3/SheerID hợp lệ.
3. `PUT uploadUrl` gửi thẳng byte gốc kèm `Content-Type` (không multipart, không gửi cookie SheerID).
4. `POST /step/completeDocUpload` và ghi nhận kết quả.

## Mã thoát (Exit Code) & Log kết quả

Log từng bước xuất ra `stderr`; JSON kết quả xuất ra `stdout`. File `.runs/<runId>.json` chỉ lưu trạng thái/bước/mã lỗi (không lưu dữ liệu cá nhân, URL, nội dung file hay mật khẩu).

| Kết quả | Mã thoát |
| --- | --- |
| `filled` / `verified` / `manual` | `0` |
| `failed` / `rejected` | `1` |
| `document_required` / `sso_required` / `personal_info_required` / `email_required` / `human_verification_required` / `pending` / `not_actionable` | `2` |
| `submission_unknown` | `3` |
| Người dùng dừng (`SIGINT`) | `130` |

## Kiến trúc mã nguồn

```text
src/cli.js                           CLI phân luồng theo trạng thái
src/web/server.js                    Web server, xác thực, chống CSRF/Origin, /healthz
src/web/jobs.js                      Hàng đợi FIFO trên RAM & quản lý đa luồng
src/core/workflow.js                 Điều phối nhánh trình duyệt / nhánh tài liệu
src/core/http.js                     Wrapper fetch, timeout, hủy tác vụ, xử lý lỗi
src/core/proxy.js                    Phân tích cấu hình proxy (ẩn mật khẩu trong log)
src/core/network.js                  Local proxy relay & bộ định tuyến fetch
src/core/config.js                   Kiểm tra và chuẩn hóa cấu hình JSON
src/core/storage.js                  Khóa tác vụ (.lock) & lưu kết quả vào .runs/
src/apps/sheerid/client.js           Client gọi SheerID REST API v2
src/apps/sheerid/document.js         Đọc/tải tài liệu & kiểm tra header file
src/apps/sheerid/document-workflow.js Máy trạng thái tài liệu & vòng lặp poll
```

Chi tiết sâu hơn về trình duyệt Camoufox và bộ selector xem tại [docs/browser-workflow.vi.md](docs/browser-workflow.vi.md).
