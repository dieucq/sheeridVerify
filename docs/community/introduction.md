# sheeridVerify — Project Introduction

> 🌐 **English** | [Tiếng Việt](introduction.vi.md)

A Node.js verification workflow workbench for education, academic research, and authorized workflow testing.

- **Upstream Repository:** https://github.com/JenkinWoo/sheeridVerify
- **This Fork (Docker / NPM / EN-VI UI):** https://github.com/dieucq/sheeridVerify

## Overview

`sheeridVerify` combines HTTP status polling, Camoufox browser form interaction, and an in-memory task queue in one local or Docker-hosted Web workbench, making it straightforward to observe and study API state machines and asynchronous workflows.

## Key Capabilities

- Bilingual (`EN | VI`) Web UI to create tasks, monitor queues, and inspect live activity logs.
- Configurable concurrency (`web.concurrency`) with stop, resume, and delete controls.
- Built-in `fetch` status polling (default every 5 seconds) with transient error backoff.
- Automatic routing between Camoufox browser form filling and raw PNG/JPEG/PDF document uploads.
- Access password, `HttpOnly` session cookies, `Host`/`Origin` validation, and `X-Local-Token` CSRF protection.
- Ready-to-deploy Docker + noVNC + Nginx Proxy Manager packaging.

## License & Community

Licensed under the [ISC License](../../LICENSE) and intended strictly for educational, research, and authorized testing purposes (see [DISCLAIMER.md](../../DISCLAIMER.md)). Original upstream project acknowledges the open-source spirit of the [LINUX DO](https://linux.do/) community.
