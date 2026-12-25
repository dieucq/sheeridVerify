# Security Policy

> 🌐 **English** | [Tiếng Việt](SECURITY.vi.md)

## Deployment & Data Protection

- Always serve public deployments over **HTTPS** and set a unique, strong password via `ONE_WEB_PASSWORD`; never keep the default development password (`JenkinWoo`) on a public server.
- Only expose `ONE_WEB_ALLOW_INSECURE_HTTP=true` on localhost, private LANs, or trusted VPNs—never directly on the public Internet.
- Restrict access to authorized users and apply network-level restrictions (firewall, NPM Access List, SSH tunnels for noVNC) as needed. This application uses a shared access password and does not provide multi-tenant user isolation.
- Keep Node.js, npm dependencies, Docker base images, and Camoufox up to date, and run `npm test` after upgrades.
- Keep `config/*.local.json`, `.env`, `.env.web`, `documents/`, and `.runs/` private with strict file permissions, and never expose them as static web directories.

See [Docker Deployment Guide](docs/DOCKER.md) and [Linux Deployment Guide](docs/DEPLOYMENT.md) for secure configuration examples.

## Reporting a Vulnerability

If GitHub Private Vulnerability Reporting is enabled, report privately via **Security → Advisories → Report a vulnerability**. Otherwise, open an issue asking the maintainers for a private contact channel without disclosing exploit details or sensitive data publicly.

Include affected scope/versions, local mock reproduction steps, and suggested fixes. Never test unauthorized third-party systems or submit someone else's data to demonstrate an issue.
