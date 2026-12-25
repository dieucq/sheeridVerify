# Chính sách bảo mật

> 🌐 [English](SECURITY.md) | **Tiếng Việt**

## Triển khai & Bảo vệ dữ liệu

- Khi triển khai công khai, luôn sử dụng **HTTPS** và đặt mật khẩu ngẫu nhiên mạnh qua `ONE_WEB_PASSWORD`; không dùng mật khẩu mặc định (`JenkinWoo`).
- Chỉ bật `ONE_WEB_ALLOW_INSECURE_HTTP=true` trên máy cục bộ, mạng LAN hoặc VPN nội bộ — không mở HTTP trần trực tiếp ra Internet.
- Chỉ cấp quyền truy cập cho người được ủy quyền và áp dụng giới hạn mạng phù hợp (firewall, Access List trên NPM, dùng SSH tunnel cho noVNC). Ứng dụng sử dụng một mật khẩu dùng chung và không có phân quyền đa tài khoản.
- Giữ Node.js, thư viện phụ thuộc, Docker image và Camoufox luôn cập nhật; chạy lại `npm test` sau khi nâng cấp.
- Giữ riêng tư các file/thư mục `config/*.local.json`, `.env`, `.env.web`, `documents/` và `.runs/`, không để lộ làm thư mục web tĩnh.

Xem ví dụ cấu hình an toàn tại [Hướng dẫn Docker](docs/DOCKER.vi.md) và [Hướng dẫn Linux](docs/DEPLOYMENT.vi.md).

## Báo cáo lỗ hổng bảo mật

Nếu kho mã nguồn bật GitHub Private Vulnerability Reporting, hãy báo cáo riêng tại **Security → Advisories → Report a vulnerability**. Nếu không có mục đó, hãy mở Issue chỉ để xin kênh liên hệ riêng — không công khai chi tiết khai thác hay dữ liệu nhạy cảm.

Báo cáo nên nêu rõ phạm vi ảnh hưởng, phiên bản, các bước tái hiện trong môi trường giả lập cục bộ và hướng khắc phục đề xuất. Không thử nghiệm trên hệ thống bên thứ ba chưa được ủy quyền.
