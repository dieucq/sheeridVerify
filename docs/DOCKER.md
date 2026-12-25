# Docker Deployment Guide (Nginx Proxy Manager & noVNC)

> 🌐 **English** | [Tiếng Việt](DOCKER.vi.md)

Pre-configured for `/srv/docker-data/sheeridVerify` behind **Nginx Proxy Manager (NPM)** on the external Docker network `npm` with origin `https://sheerid.chickenstudio.dev`.

---

## 1. Quick Start on VPS

```bash
mkdir -p /srv/docker-data
git clone https://github.com/dieucq/sheeridVerify.git /srv/docker-data/sheeridVerify
cd /srv/docker-data/sheeridVerify

# Recommended: set your own private password in .env (do not leave default on a public server)
echo 'ONE_WEB_PASSWORD=ReplaceWithStrongPassword' > .env

# Build and start
docker compose up -d --build
```

- On first boot, if `config/sheerid.local.json` does not exist yet, the container automatically copies `config/sheerid.example.json` to `config/sheerid.local.json`.
- If you upload a local proof document, place it at `/srv/docker-data/sheeridVerify/documents/student-proof.pdf` (or update `document.path` / `document.url` in `config/sheerid.local.json`).

---

## 2. Configure Nginx Proxy Manager (NPM)

Point a DNS `A` record for `sheerid.chickenstudio.dev` to your VPS IP, then open **NPM → Hosts → Proxy Hosts → Add Proxy Host**:

- **Domain Names:** `sheerid.chickenstudio.dev` *(must match `ONE_WEB_PUBLIC_ORIGIN` exactly, without a trailing `/`)*
- **Scheme:** `http`
- **Forward Hostname / IP:** `sheerid-verify`
- **Forward Port:** `8787`
- **SSL tab:** Request a new Let's Encrypt certificate, enable **Force SSL** and **HTTP/2 Support**, then click **Save**.

---

## 3. Alternative: Local / LAN / Direct IP HTTP Mode

If you want to run locally or over a private LAN/VPN without a domain, copy `.env.docker.example` to `.env` and set:

```env
ONE_WEB_PUBLIC_ORIGIN=
ONE_WEB_ALLOW_INSECURE_HTTP=true
ONE_WEB_PASSWORD=your-password
WEB_BIND_IP=127.0.0.1
```

*(Set `WEB_BIND_IP=0.0.0.0` only on trusted private networks.)*

---

## 4. Remote Browser via noVNC

- **Recommended (SSH tunnel from your PC, keeps port 6080 private):**
  ```bash
  ssh -L 6080:127.0.0.1:6080 user@your-vps-ip
  ```
  Open `http://127.0.0.1:6080/vnc.html` and enter `VNC_PASSWORD` (up to 8 characters; defaults to `ONE_WEB_PASSWORD` if unset).
- **Via NPM (optional):** Create another Proxy Host (e.g., `vnc-sheerid.chickenstudio.dev`) pointing to `http://sheerid-verify:6080`, **enable `Websockets Support`**, enable **Force SSL**, and attach an **Access List** in NPM.
- **Headless mode (disable noVNC):** Set `ENABLE_VNC=false` in `.env` (and `ENABLE_XVFB=false` if `config/sheerid.local.json` sets `"browser": { "headless": true, "keepOpen": false, "autoFill": true }`).

---

## 5. Common Commands & Troubleshooting

```bash
# Update to latest code
cd /srv/docker-data/sheeridVerify && git pull && docker compose up -d --build

# Check health and logs
docker compose ps
docker compose logs -f sheerid-verify

# Run full test suite (including Camoufox browser tests) inside container
docker compose run --rm sheerid-verify npm test
```

- Use the **`EN | VI`** toggle in the top-right header to switch the Web Workspace between English and Vietnamese.
- Changes to `config/sheerid.local.json` apply to newly queued tasks immediately without restarting.
- Queue history is stored in memory; restarting the container cancels active jobs and clears the queue.
- **`403 Forbidden` behind NPM:** Ensure `ONE_WEB_PUBLIC_ORIGIN` matches the exact `https://` domain configured in NPM.
- **High concurrency (`web.concurrency > 1`):** Increase `shm_size` in `docker-compose.yml` to `"2gb"`.
