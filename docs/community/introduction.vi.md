# sheeridVerify — Giới thiệu dự án

> 🌐 [English](introduction.md) | **Tiếng Việt**

Bảng điều khiển quy trình xác minh bằng Node.js phục vụ học tập, nghiên cứu và kiểm thử quy trình có ủy quyền.

- **Kho gốc (Upstream):** https://github.com/JenkinWoo/sheeridVerify
- **Bản fork (hỗ trợ Docker / NPM / giao diện EN-VI):** https://github.com/dieucq/sheeridVerify

## Tổng quan

`sheeridVerify` kết hợp kiểm tra trạng thái HTTP, tương tác biểu mẫu qua trình duyệt Camoufox và hàng đợi tác vụ trong cùng một giao diện Web (chạy cục bộ hoặc trong Docker), giúp dễ dàng theo dõi toàn bộ vòng đời xử lý và máy trạng thái bất đồng bộ.

## Tính năng nổi bật

- Giao diện Web song ngữ (`EN | VI`) tạo tác vụ, quản lý hàng đợi và xem nhật ký hoạt động theo thời gian thực.
- Giới hạn số luồng chạy song song (`web.concurrency`), hỗ trợ dừng, tiếp tục và xóa tác vụ.
- Tự động poll trạng thái qua `fetch` (mặc định mỗi 5 giây) kèm cơ chế tự thử lại khi lỗi mạng tạm thời.
- Tự phân nhánh giữa điền biểu mẫu trên Camoufox và tải lên trực tiếp file gốc PNG/JPEG/PDF.
- Bảo vệ bằng mật khẩu truy cập, session cookie `HttpOnly`, kiểm tra `Host`/`Origin` và CSRF token `X-Local-Token`.
- Đóng gói sẵn Docker + noVNC + Nginx Proxy Manager (NPM).

## Giấy phép & Cộng đồng

Phát hành theo [Giấy phép ISC](../../LICENSE), dành cho mục đích học tập, nghiên cứu và kiểm thử có ủy quyền (xem [DISCLAIMER.vi.md](../../DISCLAIMER.vi.md)). Dự án gốc ghi nhận tinh thần chia sẻ mã nguồn mở của cộng đồng [LINUX DO](https://linux.do/).
