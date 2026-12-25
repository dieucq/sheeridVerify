# sheeridVerify · Verification Workflow Workbench

> 🌐 **English** | [Tiếng Việt](README.vi.md)

[![Tests](https://github.com/dieucq/sheeridVerify/actions/workflows/ci.yml/badge.svg)](https://github.com/dieucq/sheeridVerify/actions/workflows/ci.yml) [![Node.js](https://img.shields.io/badge/Node.js-%3E%3D22.15-43853d)](https://nodejs.org/) [![License: ISC](https://img.shields.io/badge/License-ISC-blue.svg)](LICENSE)

**sheeridVerify** (forked from [JenkinWoo/sheeridVerify](https://github.com/JenkinWoo/sheeridVerify)) is a Node.js verification workflow workbench providing an EN/VI Web UI, task queue, Camoufox browser automation, HTTP status polling, and Docker + noVNC hosting for educational, research, and authorized workflow testing.

> **Intended Use:** Provided for educational, research, and authorized testing purposes only. Obtain proper authorization before testing live platforms, and comply with all applicable laws and platform terms. Do not forge identities, enrollment records, or documents, or bypass eligibility checks. This project is independent and not affiliated with or endorsed by SheerID or any institution, and does not guarantee verification success. See [Disclaimer](DISCLAIMER.md) and [ISC License](LICENSE).

## Documentation

- [Quick Start](#quick-start)
- [Docker / Nginx Proxy Manager / noVNC Guide](docs/DOCKER.md)
- [Web Workbench & API Reference](#usage)
- [Linux / Instabox / Systemd Deployment Guide](docs/DEPLOYMENT.md)
- [Browser Workflow Technical Reference](docs/browser-workflow.md)
- [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Disclaimer](DISCLAIMER.md)

## Features

- Queries verification status via built-in `fetch` and routes automatically to either the Camoufox browser form flow or the pure-HTTP document upload flow.
- Bilingual **English / Vietnamese (`EN | VI`)** Web Workspace to create, queue, monitor, stop, resume, and delete tasks; failed/stopped tasks can be deleted and resubmitted.
- Configurable concurrency (`web.concurrency`), live milestone logs, and automatic post-submission status polling (default every 5 seconds).
- Uploads original **PNG, JPEG, or PDF** files as-is (up to 20 MiB) without generating or altering proof documents; interactive human verification is handled by the user (accessible via **noVNC** in Docker).
- Protects Web/API endpoints with access password, `HttpOnly`/`SameSite=Strict` session cookies, `Host`/`Origin` validation, and write CSRF tokens (`X-Local-Token`).
- Ready-to-run **Docker** packaging (`Dockerfile`, `docker-compose.yml`) pre-wired for **Nginx Proxy Manager (NPM)** and **noVNC**.

## Quick Start

### Option 1: Docker (Recommended for VPS + Nginx Proxy Manager)

See the full [Docker Deployment Guide](docs/DOCKER.md):

```bash
mkdir -p /srv/docker-data
git clone https://github.com/dieucq/sheeridVerify.git /srv/docker-data/sheeridVerify
cd /srv/docker-data/sheeridVerify
echo 'ONE_WEB_PASSWORD=ReplaceWithStrongPassword' > .env
docker compose up -d --build
```

### Option 2: Run Locally with Node.js

Requires **Node.js >= 22.15** and `npm`:

```bash
git clone https://github.com/dieucq/sheeridVerify.git
cd sheeridVerify
npm ci
npm run browser:install
```

Copy the sample configuration on first run (never overwrite an existing local config):

- **Linux / macOS:**
  ```bash
  cp -n config/sheerid.example.json config/sheerid.local.json
  ```
- **Windows PowerShell:**
  ```powershell
  Copy-Item config/sheerid.example.json config/sheerid.local.json
  ```

Edit `config/sheerid.local.json` with your authorized country, school (`name`, `optionText`), `data.organization.emailDomain`, and document source (`document.path` or `document.url`, only one non-empty). Must be strict JSON (no `//` comments or trailing commas).

Start the local Web Workbench:

```bash
npm run web
```

Open **http://127.0.0.1:8787**. The default local password is `JenkinWoo`; always set a strong `ONE_WEB_PASSWORD` and use HTTPS before exposing publicly.

## Testing & Contributing

```bash
npm test
```

Tests run offline against mock endpoints and local HTML fixtures without contacting live SheerID servers. Browser tests are skipped automatically if Camoufox is not installed; install Camoufox (`npm run browser:install`) or run `docker compose run --rm sheerid-verify npm test` for full coverage. See [Contributing](CONTRIBUTING.md) before opening issues or PRs, and strip all personal data, credentials, and live verification URLs.

## License & Acknowledgments

Licensed under the [ISC License](LICENSE). Software is provided "as is". Original upstream project by [JenkinWoo](https://github.com/JenkinWoo/sheeridVerify), with community thanks to [LINUX DO](https://linux.do/) (see [community intro](docs/community/introduction.md) and [upstream post draft](docs/LINUX_DO_POST.md)).

---

## How It Works

Each task first queries `GET https://my.sheerid.com/rest/v2/verification/{verificationId}` using Node.js built-in `fetch`, then chooses the execution branch:

- **Student info form (`collectStudentPersonalInfo`):** Lazy-loads **Camoufox** (fresh process & fingerprint context per run, uBlock Origin excluded) to wait for form stability, fill fields with randomized typing delays, and optionally submit.
- **Document step (`sso` / `docUpload`):** Uses pure `fetch` to read the local file or download the remote file, validates PNG/JPEG/PDF magic bytes (max 20 MiB), requests an upload URL, uploads raw bytes via `PUT`, and completes upload.

## Usage

### Web Workbench & HTTP API

Start with `npm run web` (custom port via `--port 8788` or `ONE_WEB_PORT=8788`).

The Web form collects `url`, `firstName`, `lastName`, `birthDate`, `proxy`, and `password`. Email is generated dynamically as `first.last@<emailDomain>` using `data.organization.emailDomain` from `config/sheerid.local.json`. Submitted task values are never written back to the config file.

Example `POST /api/jobs` payload (requires `X-Web-Password` or session cookie, plus `X-Local-Token` obtained from `GET /api/session`):

```json
{
  "url": "https://services.sheerid.com/verify/<programId>/?verificationId=<verificationId>",
  "firstName": "Test",
  "lastName": "Student",
  "birthDate": "2000-01-02",
  "proxy": ""
}
```

- **Proxy in Web mode:** Uses the entered proxy if provided; leaving it blank forces a **direct** connection (ignores config/system/env proxies). Supports `http://`, `https://`, `socks5://`, and `host:port:username:password`.
- **Concurrency:** Controlled by `web.concurrency` in `config/sheerid.local.json` (default `1`). Read on startup and on new job admission.
- **Deduplication & Lifecycle:** Jobs are keyed by `verificationId`. Duplicate submissions return the existing job. Stopped jobs can be resumed at the tail of the queue (`POST /api/jobs/:id/resume`). Finished, failed, or stopped jobs can be removed (`DELETE /api/jobs/:id`) so the same link can be re-queued.
- **In-memory queue:** Queue state and history live only in memory; stopping/restarting the server cancels active jobs and clears the queue.
- **Healthcheck:** `GET /healthz` returns `200 { "ok": true }`.
- **Environment variables:**
  - `ONE_WEB_HOST` (`127.0.0.1` or `0.0.0.0`)
  - `ONE_WEB_PORT` (default `8787`)
  - `ONE_WEB_PUBLIC_ORIGIN` (required `https://...` origin when listening on `0.0.0.0`, unless `ONE_WEB_ALLOW_INSECURE_HTTP=true`)
  - `ONE_WEB_PASSWORD` (overrides default `JenkinWoo`)
  - `ONE_WEB_CONFIG` (custom path to config JSON)
  - `ONE_WEB_ALLOW_INSECURE_HTTP` (`true` to allow non-HTTPS local/LAN/IP HTTP access in Docker while preserving password auth and CSRF/Origin checks)

### Post-Submission Status Polling

After submitting personal info or documents, the app polls `GET /rest/v2/verification/{id}` every `polling.intervalMs` (default `5000` ms, range `1000–300000`):

- `pending` and `emailLoop` remain active until resolved (email verification must be completed in the mailbox).
- If the server returns to `docUpload` without terminal errors, the app re-reads the local file or re-fetches `document.url` and submits a fresh upload.
- Transient network/5xx errors retry with backoff; `429` waits only when `Retry-After` is present and no terminal error is returned.
- Lost write responses enter read-only polling (`submissionUncertain`) rather than blindly replaying writes.

### CLI Usage

```bash
# Route by status: opens and fills form if needed without submitting; otherwise reports status
npm start

# Query status once (no browser, no upload)
npm run status

# Submit based on current step (browser form or document upload)
npm run submit -- --file "/path/to/student-proof.png"

# Use a remote document URL (quote URLs containing &)
npm run submit -- --url "https://school.example.edu/proof?id=123"

# Use a custom config file
npm run submit -- --config config/documents.local.json --file "/path/to/student-proof.pdf"
```

#### Proxy Configuration (CLI)

Supports HTTP, HTTPS, and SOCKS5 (with or without credentials):

```json
"proxy": {
  "server": "http://proxy.example.com:8080",
  "username": "YOUR_USERNAME",
  "password": "YOUR_PASSWORD"
}
```

Or string format: `"http://user:pass@host:port"`, `"socks5://user:pass@host:port"`, `"host:port:username:password"`, or `"direct"` (force direct). Override via `AUTOMATION_PROXY`. When omitted, CLI falls back to `HTTPS_PROXY`/`ALL_PROXY`/`HTTP_PROXY` or Windows system proxy settings. Authenticated SOCKS5 uses a local `127.0.0.1` relay shared by Camoufox and `fetch`.

#### Manual Mode

Set `"browser": { "autoFill": false, "headless": false, "keepOpen": true }` and run `npm start` to open the form for manual completion without automatic filling or submission.

---

## Verification States & API Sequence

Every run starts with `GET https://my.sheerid.com/rest/v2/verification/{id}`:

| Current Step | Submit Mode Behavior |
| --- | --- |
| `sso` (no errors) | Validates document first, calls `DELETE /step/sso`, proceeds only if response enters `docUpload` without errors |
| `docUpload` (no errors) | Reads/downloads and validates raw PNG/JPEG/PDF, then runs 3-step upload |
| `collectStudentPersonalInfo` (no errors) | Launches Camoufox to fill form; `npm run submit` submits and polls until `docUpload` handoff |
| `success` | Returns `verified` without resubmitting |
| `pending` / `emailLoop` | Continues polling; `emailLoop` awaits user mailbox confirmation |
| `error` or non-empty `errorIds` | Returns `failed` and stops (e.g. `fraudRulesReject`, `docReviewLimitExceeded`) |
| Unknown step | Returns `failed` / `UNSUPPORTED_VERIFICATION_STEP` (`not_actionable` in status-only mode) |

Document upload sequence (per [SheerID OpenAPI](https://services.sheerid.com/rest/v2/swagger.yaml)):
1. `POST /step/docUpload` with filename, MIME type, and exact byte size.
2. Validate returned HTTPS S3/SheerID `uploadUrl`.
3. `PUT uploadUrl` with raw bytes and `Content-Type` (no multipart, no SheerID cookies/auth headers).
4. `POST /step/completeDocUpload` and record resulting step.

## Exit Codes & Run Artifacts

Structured stage logs go to `stderr`; final JSON goes to `stdout`. `.runs/<runId>.json` stores status/stage/error codes only (never personal data, URLs, document bytes, or credentials). Per-ID `.lock` files prevent concurrent runs on the same `verificationId`.

| Outcome | Exit Code |
| --- | --- |
| `filled` / `verified` / `manual` | `0` |
| `failed` / `rejected` | `1` |
| `document_required` / `sso_required` / `personal_info_required` / `email_required` / `human_verification_required` / `pending` / `not_actionable` | `2` |
| `submission_unknown` | `3` |
| User interrupt (`SIGINT`) | `130` |

## Architecture & Programmatic API

```text
src/cli.js                           Status-routed CLI entrypoint
src/web/server.js                    HTTP server, auth, CSRF/Origin checks, /healthz
src/web/jobs.js                      In-memory FIFO queue & concurrency manager
src/core/workflow.js                 Browser vs. document workflow router
src/core/http.js                     fetch wrapper, timeouts, AbortSignal, errors
src/core/proxy.js                    Proxy parser (credential-safe errors)
src/core/network.js                  Task-scoped proxy relay & fetch dispatcher
src/core/config.js                   Unified config validation
src/core/storage.js                  Task locks & atomic .runs persistence
src/apps/sheerid/client.js           SheerID REST v2 client
src/apps/sheerid/document.js         Local/remote document reader & format validation
src/apps/sheerid/document-workflow.js Document state machine & polling
```

```javascript
import { loadConfig, runWorkflow, runDocumentWorkflow } from './src/index.js';

const config = await loadConfig('config/sheerid.local.json');
const status = await runDocumentWorkflow(config); // read-only check
const result = await runWorkflow(config, {
  submit: true,
  file: '/app/documents/student-proof.png',
});
```

More browser engine internals and selector customization are documented in [docs/browser-workflow.md](docs/browser-workflow.md).
