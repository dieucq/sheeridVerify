# Browser Workflow Technical Reference

> 🌐 **English** | [Tiếng Việt](browser-workflow.vi.md)

> **Note:** This document explains the internal Camoufox browser automation adapter (callable directly via `runAutomation`). For current CLI, Web Workbench, and Docker usage, see the root [README.md](../README.md) and [docs/DOCKER.md](DOCKER.md).

## Camoufox Automation Overview

Node.js ESM implementation built on `camoufox` and `playwright-core`, separating browser session/form helpers (`src/browser/`) from business adapters (`src/apps/sheerid/`).

- Requires **Node.js >= 22.15**.
- Install browser binary with `npm run browser:install`. A Windows ZIP extraction patch is included in `scripts/install-browser.js` for Camoufox `0.5.9`.

### School & Country Matching

- `data.country` is required (e.g., `United States` or `US`), as the school input remains disabled until a country is selected.
- `organization.name` is typed into the search field; `organization.optionText` should contain the full dropdown label including city/state (e.g., `Marshall University Huntington, WV`).
- School matching requires a unique exact match (accounting for comma/whitespace differences between dropdown text blocks and the selected input value). It never arbitrarily picks the first dropdown result; multiple campus matches report `AMBIGUOUS_OPTION`.

### Preflight Status Check

Before launching Camoufox, `verificationId` is extracted from the URL and queried via `GET https://my.sheerid.com/rest/v2/verification/{verificationId}`:

| API Step / Result | Behavior |
| --- | --- |
| `collectStudentPersonalInfo` (no errors) | Validates form fields, launches Camoufox, fills form (and submits once in submit mode) |
| `success` | Records `verified`, does not open browser |
| `docUpload` / `sso` / `emailLoop` / `pending` | Reports required next step or routes to document workflow without opening browser |
| `error` or non-empty `errorIds` | Records `rejected` and error codes, does not open browser |
| Other steps | Records `not_actionable`, does not open browser |

Headed mode keeps the browser open by default (`browser.keepOpen: true`) until closed or interrupted (`Ctrl+C`), except in submit mode when handing off to `docUpload` or finishing cleanly. Headless mode (`browser.headless: true`) requires `keepOpen: false`.

### Fresh Session & Fingerprint per Run

Each run spawns a fresh Camoufox process and calls `NewContext()` without persistent user profiles, saved cookies, `storageState`, or fixed fingerprint presets (`browser_identity_created` / `FRESH_CONTEXT`). Note that browser sessions are independent of SheerID verification sessions: reusing the same `verificationId` always refers to the same server-side verification record.

### Randomized Interaction Delays

Default typing and wait intervals (configurable under top-level `interaction` in `config/sheerid.local.json`):

```json
{
  "interaction": {
    "keyDelayMs": { "min": 40, "max": 120 },
    "fieldDelayMs": { "min": 500, "max": 1200 },
    "submitDelayMs": { "min": 1000, "max": 2000 }
  }
}
```

Values are integer milliseconds (`0 <= min <= max`; max `1000` for `keyDelayMs`, `10000` for others). Set `min` and `max` to `0` to disable a specific delay.

### Dynamic Form Readiness & Selectors

Execution order: `preflight` → validate input → navigate → `wait_ready` (up to `timeouts.readyMs`, default `120000` ms) → select country → wait for school input → search & select school → fill name, birth date, email → wait for submit button (`timeouts.humanMs`, default `180000` ms; retries inline human-check retry button up to 3 times; never solves interactive CAPTCHAs).

DOM selectors live in `src/apps/sheerid/selectors.js` and can be overridden per field in JSON:

```json
{
  "selectors": {
    "firstName": ["input[name='firstName']"],
    "submit": ["form#student-form button[type='submit']"]
  }
}
```

### Run Safety, Locks & Artifacts

- Final JSON prints to `stdout`; structured event logs go to `stderr`.
- `.runs/<runId>.json` stores status/stage/error codes only (no PII, links, screenshots, or HAR/traces).
- Before any remote submit click, `submission_unknown` is persisted atomically to prevent ambiguous crash states.
- SHA-256 `.lock` files keyed by `verificationId` prevent concurrent processes sharing `.runs/` from acting on the same verification session.

## Extending with New Application Adapters

```text
src/
  cli.js            CLI arguments, signal handling, exit codes
  index.js          Library exports
  core/             Config validation, errors, logger, storage, runner
  browser/          Camoufox lifecycle & generic form helpers
  apps/
    registry.js     Application adapter registry
    sheerid/        SheerID validation, form selectors, and API client
```

Add `src/apps/<app>/index.js` and register it in `src/apps/registry.js`:

```javascript
export const application = {
  validate(config) {},
  identity(config) { return 'application:session-key'; },
  async preflight({ config, signal, log }) {
    return { proceed: true };
  },
  validateInput(config) {},
  async waitUntilReady({ page, config, signal }) {},
  async fill({ page, config, log, signal }) {},
  async submit({ page, config, markSubmissionAttempted }) {
    await markSubmissionAttempted();
    return { status: 'pending', code: 'AWAITING_REVIEW' };
  },
};
```

Direct library invocation:

```javascript
import { loadConfig, runAutomation } from './src/index.js';
const config = await loadConfig('config/sheerid.local.json');
const result = await runAutomation(config, { submit: true });
```
