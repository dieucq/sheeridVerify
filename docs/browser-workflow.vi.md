# Chi tiết kỹ thuật luồng trình duyệt (Camoufox)

> 🌐 [English](browser-workflow.md) | **Tiếng Việt**

> **Lưu ý:** Tài liệu này mô tả chi tiết kỹ thuật bên trong bộ adapter trình duyệt Camoufox (có thể gọi trực tiếp qua `runAutomation`). Để xem cách sử dụng CLI, Web Workbench và Docker hiện tại, xem [README.vi.md](../README.vi.md) và [docs/DOCKER.vi.md](DOCKER.vi.md).

## Tổng quan tự động hóa bằng Camoufox

Dự án dùng Node.js ESM trên nền `camoufox` và `playwright-core`, tách biệt rõ lớp điều khiển trình duyệt (`src/browser/`) và lớp nghiệp vụ SheerID (`src/apps/sheerid/`).

- Yêu cầu **Node.js >= 22.15**.
- Cài trình duyệt bằng `npm run browser:install` (có bản vá giải nén ZIP cho Windows trong `scripts/install-browser.js` dành cho Camoufox `0.5.9`).

### Khớp quốc gia & trường học

- `data.country` là bắt buộc (vd: `United States` hoặc `US`), vì trên trang SheerID chưa chọn quốc gia thì ô tìm trường sẽ bị khóa.
- `organization.name` là chuỗi gõ tìm kiếm; `organization.optionText` nên điền đầy đủ tên hiển thị kèm thành phố/bang (vd: `Marshall University Huntington, WV`).
- Cơ chế khớp trường yêu cầu khớp chính xác duy nhất (tự chuẩn hóa dấu phẩy/khoảng trắng giữa các khối chữ), không bao giờ chọn bừa mục đầu tiên; nếu trùng nhiều cơ sở sẽ báo `AMBIGUOUS_OPTION`.

### Kiểm tra trạng thái trước khi mở trình duyệt (Preflight)

Trước khi khởi chạy Camoufox, hệ thống trích `verificationId` từ URL và gọi `GET https://my.sheerid.com/rest/v2/verification/{verificationId}`:

| Trạng thái API | Hành vi |
| --- | --- |
| `collectStudentPersonalInfo` (không lỗi) | Kiểm tra dữ liệu, mở Camoufox, điền form (và bấm gửi 1 lần nếu ở chế độ submit) |
| `success` | Ghi nhận `verified`, không mở trình duyệt |
| `docUpload` / `sso` / `emailLoop` / `pending` | Báo bước tiếp theo hoặc chuyển sang luồng nộp tài liệu mà không mở trình duyệt |
| `error` hoặc có `errorIds` | Ghi nhận `rejected` cùng mã lỗi, không mở trình duyệt |
| Bước khác | Ghi nhận `not_actionable`, không mở trình duyệt |

Chế độ có giao diện mặc định giữ cửa sổ mở (`browser.keepOpen: true`) cho đến khi người dùng đóng hoặc nhấn `Ctrl+C`, trừ khi ở chế độ submit đã chuyển sang `docUpload` hoặc kết thúc. Chế độ không giao diện (`browser.headless: true`) bắt buộc `keepOpen: false`.

### Phiên & Fingerprint mới mỗi lượt chạy

Mỗi lượt chạy khởi tạo tiến trình Camoufox mới và gọi `NewContext()` không dùng hồ sơ cố định, không lưu cookie hay `storageState` (`browser_identity_created` / `FRESH_CONTEXT`). Lưu ý rằng phiên trình duyệt tách biệt với phiên xác minh SheerID: cùng một `verificationId` vẫn trỏ tới cùng một hồ sơ xác minh trên máy chủ.

### Độ trễ gõ phím ngẫu nhiên

Cấu hình mặc định (có thể tùy chỉnh trong mục `interaction` của `config/sheerid.local.json`):

```json
{
  "interaction": {
    "keyDelayMs": { "min": 40, "max": 120 },
    "fieldDelayMs": { "min": 500, "max": 1200 },
    "submitDelayMs": { "min": 1000, "max": 2000 }
  }
}
```

Đơn vị là mili-giây (`0 <= min <= max`; tối đa `1000` cho `keyDelayMs`, `10000` cho các mục khác). Đặt cả `min` và `max` về `0` để tắt độ trễ.

### Chờ tải form động & Tùy biến Selector

Thứ tự thực thi: `preflight` → kiểm tra dữ liệu → mở trang → `wait_ready` (tối đa `timeouts.readyMs`, mặc định `120000` ms) → chọn quốc gia → chờ ô trường mở khóa → tìm và chọn trường → điền họ tên, ngày sinh, email → chờ nút Submit (`timeouts.humanMs`, mặc định `180000` ms; tự nhấn nút thử lại lỗi inline tối đa 3 lần; không giải CAPTCHA tương tác).

Các selector nằm trong `src/apps/sheerid/selectors.js` và có thể ghi đè từng trường trong JSON:

```json
{
  "selectors": {
    "firstName": ["input[name='firstName']"],
    "submit": ["form#student-form button[type='submit']"]
  }
}
```

### An toàn thực thi, Khóa tác vụ & Log

- Kết quả JSON cuối in ra `stdout`; log sự kiện có cấu trúc in ra `stderr`.
- `.runs/<runId>.json` chỉ lưu trạng thái/bước/mã lỗi (không lưu thông tin cá nhân, link, ảnh chụp màn hình hay HAR).
- Trước khi bấm gửi, hệ thống luôn ghi trạng thái `submission_unknown` xuống đĩa để phòng sự cố sập tiến trình.
- File khóa `.lock` tạo theo mã SHA-256 của `verificationId` giúp tránh hai tiến trình cùng thao tác trên một phiên xác minh.

## Mở rộng thêm ứng dụng mới

```text
src/
  cli.js            Tham số dòng lệnh, tín hiệu, mã thoát
  index.js          Cổng xuất thư viện
  core/             Kiểm tra cấu hình, lỗi, logger, lưu trữ, runner
  browser/          Vòng đời Camoufox & thao tác form chung
  apps/
    registry.js     Danh sách đăng ký ứng dụng
    sheerid/        Adapter SheerID (selector, kiểm tra, API client)
```

Gọi trực tiếp như thư viện:

```javascript
import { loadConfig, runAutomation } from './src/index.js';
const config = await loadConfig('config/sheerid.local.json');
const result = await runAutomation(config, { submit: true });
```
