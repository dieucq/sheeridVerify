FROM node:22-bookworm-slim

ENV DEBIAN_FRONTEND=noninteractive \
    XDG_CACHE_HOME=/opt/camoufox-cache \
    DISPLAY=:1 \
    ONE_WEB_HOST=0.0.0.0 \
    ONE_WEB_PORT=8787 \
    ENABLE_XVFB=true \
    ENABLE_VNC=true \
    VNC_PORT=6080 \
    VNC_RESOLUTION=1366x768x24

WORKDIR /app

# Install runtime utilities, virtual display (Xvfb + Fluxbox), noVNC/x11vnc, and baseline fonts.
RUN apt-get update && apt-get install -y --no-install-recommends \
      ca-certificates \
      curl \
      dbus-x11 \
      fluxbox \
      fonts-dejavu-core \
      fonts-liberation \
      fonts-wqy-zenhei \
      novnc \
      tini \
      websockify \
      x11vnc \
      xvfb \
    && rm -rf /var/lib/apt/lists/*

# Install Node.js dependencies and Camoufox browser binary in a cacheable layer.
COPY package.json package-lock.json ./
COPY scripts ./scripts

RUN npm ci \
    && npx playwright-core install-deps firefox \
    && rm -rf /var/lib/apt/lists/*

ARG SKIP_BROWSER_INSTALL=false
RUN mkdir -p /opt/camoufox-cache /root/.camoufox /home/node/.camoufox \
    && if [ "$SKIP_BROWSER_INSTALL" != "true" ]; then npm run browser:install; fi \
    && chmod -R a+rX /opt/camoufox-cache

COPY . .

# Keep a pristine template outside /app/config so bind-mounted config dirs can auto-initialize.
RUN cp /app/config/sheerid.example.json /opt/sheerid.example.json \
    && chmod +x /app/docker/entrypoint.sh \
    && mkdir -p /app/.runs /app/documents

EXPOSE 8787 6080

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD curl -fsS "http://127.0.0.1:${ONE_WEB_PORT:-8787}/healthz" >/dev/null || exit 1

ENTRYPOINT ["/usr/bin/tini", "--", "/app/docker/entrypoint.sh"]
