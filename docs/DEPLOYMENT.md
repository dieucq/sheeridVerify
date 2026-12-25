# Linux / Instabox / Systemd Deployment Guide

> 🌐 **English** | [Tiếng Việt](DEPLOYMENT.vi.md)

> Looking for Docker + Nginx Proxy Manager deployment? See [Docker Deployment Guide](DOCKER.md).

This guide covers bare-metal Linux, Instabox, systemd user service, and self-managed Nginx deployments. Please read [DISCLAIMER.md](../DISCLAIMER.md) before deploying.

## Files & Requirements

| File | Purpose |
| --- | --- |
| `config/sheerid.example.json` | Application config template; copy to `config/sheerid.local.json` |
| `deploy/.env.web.example` | Web listen host, HTTPS origin, and password template |
| `deploy/one-web.service` | systemd user unit (defaults to `/data/workspace/one`) |
| `deploy/nginx.conf.example` | HTTPS reverse proxy example for self-managed Linux servers |

Requires **Node.js >= 22.15**, `npm`, platform-matched **Camoufox**, and required browser system libraries. Headed mode also requires an active desktop session (`DISPLAY`).

## Local Setup

```bash
npm ci
npm run browser:install
cp -n config/sheerid.example.json config/sheerid.local.json
chmod 600 config/sheerid.local.json
```

Validate JSON syntax (must be strict JSON without `//` comments or trailing commas):

```bash
node --input-type=module -e 'import {readFile} from "node:fs/promises"; JSON.parse((await readFile("config/sheerid.local.json", "utf8")).replace(/^\uFEFF/, "")); console.log("JSON OK");'
```

Start locally:

```bash
npm run web
```

Open `http://127.0.0.1:8787` (default dev password: `JenkinWoo`; custom port via `npm run web -- --port 8788`).

## Instabox / Systemd Deployment

Clone or deploy into `/data/workspace/one` (or update `WorkingDirectory`, `EnvironmentFile`, and `ExecStart` in `deploy/one-web.service`):

```bash
cd /data/workspace/one
npm ci
npm run browser:install
cp -n config/sheerid.example.json config/sheerid.local.json
chmod 600 config/sheerid.local.json
cp -n deploy/.env.web.example .env.web
chmod 600 .env.web
```

Edit `.env.web`:

```dotenv
ONE_WEB_HOST=0.0.0.0
ONE_WEB_PUBLIC_ORIGIN=https://your-https-domain.example.com
ONE_WEB_PASSWORD=replace-with-a-random-password
```

Generate a random password:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Verify Node.js path and install the systemd user service:

```bash
command -v node
mkdir -p ~/.config/systemd/user
install -m 644 deploy/one-web.service ~/.config/systemd/user/one-web.service
systemctl --user daemon-reload
systemctl --user enable --now one-web
systemctl --user status one-web --no-pager
```

On self-managed Linux hosts, enable lingering if you want the user service to keep running after logout: `sudo loginctl enable-linger "$USER"`.

## Self-Managed Linux with Nginx

1. Keep `ONE_WEB_HOST=127.0.0.1` in `.env.web`, set `ONE_WEB_PUBLIC_ORIGIN` to your HTTPS domain, and set a strong `ONE_WEB_PASSWORD`.
2. Obtain valid TLS certificates and install [deploy/nginx.conf.example](../deploy/nginx.conf.example) with your domain and certificate paths.
3. Run `sudo nginx -t && sudo systemctl reload nginx`.
4. Ensure `Host` is forwarded (`proxy_set_header Host $host;`). Do not bypass origin checks.
5. On headless servers without a desktop session, set `"browser": { "headless": true, "keepOpen": false, "autoFill": true }` (note: interactive human verification steps require a visible browser or noVNC via Docker).

## Updating & Restarting

Queue history is stored in memory only—stopping or restarting cancels active jobs and clears the queue.

```bash
git pull
npm ci
# Re-run if browser dependencies changed:
# npm run browser:install
systemctl --user restart one-web
journalctl --user -u one-web -n 50 --no-pager
```

## When Configuration Changes Take Effect

| Change | Effective Timing |
| --- | --- |
| School, `emailDomain`, browser, and polling settings in `config/sheerid.local.json` | Read when a new job is enqueued; existing jobs keep their snapshot |
| `web.concurrency` | Read on server start and new job admission |
| Password, listen host, HTTPS origin in `.env.web` | After service restart |
| systemd unit file | After reinstall, `daemon-reload`, and restart |

## Troubleshooting

- **Config changes ignored:** Ensure you edited `config/sheerid.local.json` inside the active working directory and created a new task (resumed jobs keep their original snapshot).
- **Web server fails to start:** Check JSON syntax (no comments/trailing commas), `web.concurrency >= 1`, file permissions, and `ONE_WEB_PUBLIC_ORIGIN`.
- **Browser fails to launch:** Install Camoufox on the target OS (`npm run browser:install`); verify system libraries, `DISPLAY`, and permissions.
- **Public API returns `403`:** Check that `ONE_WEB_PUBLIC_ORIGIN` matches the exact browser domain and that your proxy forwards `Host`; refresh the page after a server restart to obtain a new session token.
- **Cannot resubmit a failed task:** Select the failed task, click **Delete Task**, then submit the link again.
