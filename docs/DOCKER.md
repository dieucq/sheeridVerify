# Docker Deployment Guide (Nginx Proxy Manager & noVNC) / Hướng dẫn triển khai Docker

Pre-configured for `/srv/docker-data/sheeridVerify` behind **Nginx Proxy Manager (NPM)** on the external Docker network `npm` with origin `https://sheerid.chickenstudio.dev`.

---

## 1. Quick Start on VPS / Chạy nhanh trên VPS

```bash
mkdir -p /srv/docker-data
git clone https://github.com/dieucq/sheeridVerify.git /srv/docker-data/sheeridVerify
cd /srv/docker-data/sheeridVerify

# Recommended: set your own private password in .env (do not leave default on public server)
cp -n .env.docker.example .env
nano .env   # change ONE_WEB_PASSWORD (and optionally VNC_PASSWORD)

# Build and start
docker compose up -d --build
```

- On first boot, if `config/sheerid.local.json` does not exist yet, the container automatically copies `config/sheerid.example.json` to `config/sheerid.local.json`.
- If you upload a local proof document, place it at `/srv/docker-data/sheeridVerify/documents/student-proof.pdf` (or update `document.path` / `document.url` in `config/sheerid.local.json`).

---

## 2. Configure Nginx Proxy Manager (NPM)

In **NPM → Hosts → Proxy Hosts → Add Proxy Host**:
- **Domain Names:** `sheerid.chickenstudio.dev`
- **Scheme:** `http`
- **Forward Hostname / IP:** `sheerid-verify`
- **Forward Port:** `8787`
- **SSL tab:** Request a new Let's Encrypt certificate, enable **Force SSL** and **HTTP/2 Support**, then **Save**.

---

## 3. Remote Browser via noVNC

- **Recommended (SSH tunnel from your PC, keeps port 6080 private):**
  ```bash
  ssh -L 6080:127.0.0.1:6080 user@your-vps-ip
  ```
  Open `http://127.0.0.1:6080/vnc.html` and enter `VNC_PASSWORD` (up to 8 characters; defaults to `ONE_WEB_PASSWORD` if unset).
- **Via NPM (optional):** Create another Proxy Host (e.g., `vnc-sheerid.chickenstudio.dev`) pointing to `http://sheerid-verify:6080`, **enable `Websockets Support`**, enable **Force SSL**, and attach an **Access List** in NPM.

---

## 4. Common Commands / Lệnh thường dùng

```bash
# Update to latest code
cd /srv/docker-data/sheeridVerify && git pull && docker compose up -d --build

# Check health and logs
docker compose ps
docker compose logs -f sheerid-verify

# Run test suite inside container
docker compose run --rm sheerid-verify npm test
```

- Use the **`EN | VI`** toggle in the top-right header to switch the Web Workspace between English and Vietnamese.
- Changes to `config/sheerid.local.json` apply to newly queued tasks immediately without restarting.
