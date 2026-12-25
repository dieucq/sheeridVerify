# Contributing

> 🌐 **English** | [Tiếng Việt](CONTRIBUTING.vi.md)

Contributions to **sheeridVerify** are welcome—especially improvements to educational examples, config validation, error handling, task queuing, Docker support, tests, and documentation. Please read the [Intended Use & Disclaimer](DISCLAIMER.md) before contributing.

## Development Setup

Requires **Node.js >= 22.15** and `npm`. From the repository root:

```bash
npm ci
npm run browser:install
npm test
```

`npm run browser:install` downloads Camoufox for your platform and requires network access and disk space. Browser-dependent tests are skipped when Camoufox is not installed; changes to Web UI or browser automation should be verified with Camoufox installed (or via `docker compose run --rm sheerid-verify npm test`).

Tests must use local pages, mock endpoints, and synthetic test data—never live verification endpoints or real personal documents. See [README](README.md) for local setup, [Docker Guide](docs/DOCKER.md) for container setup, and [Deployment Guide](docs/DEPLOYMENT.md) for Linux/systemd deployment.

## Reporting Issues

Include your OS, Node.js version, reproduction steps, expected vs. actual behavior, and sanitized error messages. Specify whether you are running locally, in Docker, or remotely. Never paste personal configs, real verification links, documents, passwords, proxy credentials, or session cookies.

Report security vulnerabilities privately per [SECURITY.md](SECURITY.md) rather than in public issues.

## Submitting Changes

1. Create a feature branch focused on a single change.
2. Follow the existing ES Modules (`type: "module"`) style; update sample configs and docs whenever options change.
3. Run `npm test` and cover state transitions, authentication, and remote writes where applicable.
4. Run `git diff --check` before committing and verify no local configs, documents, or `.runs/` artifacts are tracked.
5. Clearly describe the problem, new behavior, verification steps, and known limitations in your Pull Request.

Contributions that forge documents, impersonate identities, bypass eligibility checks, or enable unauthorized access will not be accepted. All contributions are licensed under the project's [ISC License](LICENSE).
