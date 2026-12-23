# Docker Deployment Guide (with Nginx Proxy Manager & noVNC) / Hướng dẫn triển khai Docker

This guide explains how to host `sheeridVerify` in Docker with **Nginx Proxy Manager (NPM)** or standalone local/LAN HTTP, including **noVNC** remote browser access and the **EN / VI** bilingual Web Workspace.

---

## 1. What's included / Thành phần đóng gói

- **`Dockerfile`**: Based on `node:22-bookworm-slim`, installs Firefox/Camoufox system libraries (`playwright-core install-deps firefox`), downloads Camoufox to `/opt/camoufox-cache`, and includes **Xvfb + Fluxbox + x11vnc + noVNC** + `tini`.
- **`docker-compose.yml`**: Runs the `sheerid-verify` container (Web UI on `8787`, noVNC on `6080`) with `shm_size: 1gb`, `/healthz` healthcheck, and bind mounts for `./config`, `./documents`, and `./.runs`.
- **`docker-compose.npm.yml`**: Optional Compose override that attaches `sheerid-verify` directly to your existing **Nginx Proxy Manager (NPM)** Docker network (no extra Nginx or Caddy needed).

---

## 2. Initial Setup / Chuẩn bị cấu hình

```bash
cp -n config/sheerid.example.json config/sheerid.local.json
cp -n .env.docker.example .env
```

Edit `config/sheerid.local.json` with your `data.country`, `data.organization.name`, `data.organization.optionText`, `data.organization.emailDomain`, and document source (`document.path` or `document.url`).

> **Local document path inside Docker / Đường dẫn tài liệu cục bộ:**
> Place files under `./documents/` on the host and set `"path": "/app/documents/your-file.pdf"` in `config/sheerid.local.json`.

---

## 3. Mode A: VPS with Nginx Proxy Manager (NPM) — Recommended / Khuyên dùng

### Step 1: Find your NPM Docker network name
```bash
docker network ls
# Or inspect your NPM container directly:
docker inspect <npm-container-name> --format '{{range $k, $v := .NetworkSettings.Networks}}{{$k}} {{end}}'
```
*(Common names: `npm_default`, `nginx-proxy-manager_default`, or `proxy`.)*

### Step 2: Configure `.env`
```env
ONE_WEB_PUBLIC_ORIGIN=https://sheerid.yourdomain.com
ONE_WEB_ALLOW_INSECURE_HTTP=false
ONE_WEB_PASSWORD=your-strong-random-password
WEB_BIND_IP=127.0.0.1
WEB_HOST_PORT=8787

COMPOSE_FILE=docker-compose.yml:docker-compose.npm.yml
NPM_NETWORK=npm_default

ENABLE_XVFB=true
ENABLE_VNC=true
VNC_BIND_IP=127.0.0.1
VNC_HOST_PORT=6080
VNC_PASSWORD=your8chr
```

### Step 3: Build and start
```bash
docker compose up -d --build
```
*(Because `COMPOSE_FILE` is set in `.env`, Docker Compose automatically merges `docker-compose.npm.yml` and attaches `sheerid-verify` to your NPM network.)*

### Step 4: Add Proxy Host in NPM
In **Nginx Proxy Manager → Proxy Hosts → Add Proxy Host**:
- **Domain Names:** `sheerid.yourdomain.com` *(must match `ONE_WEB_PUBLIC_ORIGIN` exactly, without a trailing slash)*
- **Scheme:** `http`
- **Forward Hostname / IP:** `sheerid-verify`
- **Forward Port:** `8787`
- **SSL tab:** Request a new Let's Encrypt certificate, enable **Force SSL** and **HTTP/2 Support**.

> **Alternative without shared Docker network:** Leave `COMPOSE_FILE` commented out, set `WEB_BIND_IP=172.17.0.1` in `.env`, and forward to `172.17.0.1:8787` in NPM.

---

## 4. Mode B: Local / LAN / Direct IP over HTTP

For local development or private VPN/LAN access without a domain:

1. Edit `.env`:
   ```env
   ONE_WEB_PUBLIC_ORIGIN=
   ONE_WEB_ALLOW_INSECURE_HTTP=true
   ONE_WEB_PASSWORD=your-password
   WEB_BIND_IP=127.0.0.1
   # Use WEB_BIND_IP=0.0.0.0 to allow LAN/VPS IP access
   WEB_HOST_PORT=8787
   ```
2. Start the container:
   ```bash
   docker compose up -d --build
   ```
3. Open `http://127.0.0.1:8787` (or `http://<server-ip>:8787`).

> **Security note:** `ONE_WEB_ALLOW_INSECURE_HTTP=true` keeps password auth, session cookies, same-origin checks, `Sec-Fetch-Site` checks, and `X-Local-Token` CSRF protection active. Do not expose plain HTTP directly on the public Internet.

---

## 5. Using noVNC / Xem & thao tác trình duyệt từ xa

- **Recommended on VPS (SSH tunnel, port 6080 stays private):**
  ```bash
  ssh -L 6080:127.0.0.1:6080 user@your-vps-ip
  ```
  Then open `http://127.0.0.1:6080/vnc.html` in your browser and enter `VNC_PASSWORD` (up to 8 characters per VNC/RFB spec).
- **Via NPM (optional):** Create a separate Proxy Host (e.g., `vnc.yourdomain.com`) forwarding to `http://sheerid-verify:6080`, **enable `Websockets Support`**, enable **Force SSL**, and attach an **Access List** (Basic Auth) on NPM.
- **Headless mode (disable noVNC):** Set `ENABLE_VNC=false` in `.env` (and `ENABLE_XVFB=false` if `config/sheerid.local.json` sets `"browser": { "headless": true, "keepOpen": false, "autoFill": true }`).

---

## 6. Operations & Troubleshooting / Vận hành & xử lý lỗi

```bash
# View logs
docker compose logs -f sheerid-verify

# Check container status & healthcheck
docker compose ps

# Run full test suite (including Camoufox browser tests) inside container
docker compose run --rm sheerid-verify npm test
```

- **Language switcher:** Click **EN / VI** in the top-right header of the Web Workspace to switch between English and Vietnamese immediately (saved in `localStorage`).
- **Config updates:** Edits to `config/sheerid.local.json` apply to newly queued jobs immediately without rebuilding. Edits to `.env` require `docker compose up -d`.
- **In-memory queue:** Restarting the container cancels active tasks and clears queue history.
- **`403 Forbidden` behind NPM:** Ensure `ONE_WEB_PUBLIC_ORIGIN` matches the exact `https://` domain configured in NPM (no trailing `/`).
- **Browser crashes under high concurrency (`web.concurrency > 1`):** Increase `shm_size` in `docker-compose.yml` to `"2gb"`.
