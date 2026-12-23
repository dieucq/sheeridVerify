#!/usr/bin/env bash
set -euo pipefail

is_true() {
  case "${1:-}" in
    1|true|TRUE|True|yes|YES|Yes) return 0 ;;
    *) return 1 ;;
  esac
}

# Ensure Firefox/Camoufox Linux app dir exists so startup never stalls on a missing HOME/.camoufox.
mkdir -p "${HOME:-/root}/.camoufox"

# If custom command arguments were passed (e.g., `npm test`, `node src/cli.js ...`), execute directly.
if [ "$#" -gt 0 ]; then
  exec "$@"
fi

CONFIG_PATH="${ONE_WEB_CONFIG:-/app/config/sheerid.local.json}"
if [ ! -f "$CONFIG_PATH" ]; then
  mkdir -p "$(dirname "$CONFIG_PATH")" 2>/dev/null || true
  if [ -w "$(dirname "$CONFIG_PATH")" ] && [ -f /opt/sheerid.example.json ]; then
    cp /opt/sheerid.example.json "$CONFIG_PATH"
    echo "[docker] Created default config at $CONFIG_PATH from sheerid.example.json." >&2
    echo "[docker] Please edit country, organization, emailDomain, and document before running jobs." >&2
  else
    echo "[docker] Warning: config file $CONFIG_PATH does not exist." >&2
  fi
fi

PIDS=()
NODE_PID=""

cleanup() {
  local exit_code=$?
  if [ -n "$NODE_PID" ] && kill -0 "$NODE_PID" 2>/dev/null; then
    kill -TERM "$NODE_PID" 2>/dev/null || true
    wait "$NODE_PID" 2>/dev/null || true
  fi
  for pid in "${PIDS[@]}"; do
    if kill -0 "$pid" 2>/dev/null; then
      kill -TERM "$pid" 2>/dev/null || true
    fi
  done
  rm -f /tmp/vncpasswd 2>/dev/null || true
  exit "$exit_code"
}

trap cleanup SIGTERM SIGINT

DISPLAY_VALUE="${DISPLAY:-:1}"
export DISPLAY="$DISPLAY_VALUE"
DISPLAY_NUM="${DISPLAY_VALUE#:}"
DISPLAY_NUM="${DISPLAY_NUM%%.*}"

if is_true "${ENABLE_VNC:-true}" || is_true "${ENABLE_XVFB:-true}"; then
  rm -f "/tmp/.X${DISPLAY_NUM}-lock" "/tmp/.X11-unix/X${DISPLAY_NUM}" 2>/dev/null || true
  Xvfb "$DISPLAY" -screen 0 "${VNC_RESOLUTION:-1366x768x24}" -ac +extension GLX +render -noreset >/tmp/xvfb.log 2>&1 &
  PIDS+=("$!")

  for _ in $(seq 1 50); do
    if [ -S "/tmp/.X11-unix/X${DISPLAY_NUM}" ]; then
      break
    fi
    sleep 0.2
  done

  if [ ! -S "/tmp/.X11-unix/X${DISPLAY_NUM}" ]; then
    echo "[docker] Failed to start Xvfb on display $DISPLAY." >&2
    cat /tmp/xvfb.log >&2 || true
    exit 1
  fi

  fluxbox >/tmp/fluxbox.log 2>&1 &
  PIDS+=("$!")
fi

if is_true "${ENABLE_VNC:-true}"; then
  VNC_PASS="${VNC_PASSWORD:-${ONE_WEB_PASSWORD:-}}"
  X11VNC_ARGS=(-display "$DISPLAY" -rfbport 5900 -listen 127.0.0.1 -forever -shared -noxdamage -quiet)

  if [ -n "$VNC_PASS" ]; then
    x11vnc -storepasswd "$VNC_PASS" /tmp/vncpasswd >/dev/null 2>&1
    chmod 600 /tmp/vncpasswd
    X11VNC_ARGS+=(-rfbauth /tmp/vncpasswd)
  elif is_true "${VNC_ALLOW_NO_PASSWORD:-false}"; then
    echo "[docker] Warning: noVNC started WITHOUT a password (VNC_ALLOW_NO_PASSWORD=true)." >&2
    X11VNC_ARGS+=(-nopw)
  else
    x11vnc -storepasswd "JenkinWoo" /tmp/vncpasswd >/dev/null 2>&1
    chmod 600 /tmp/vncpasswd
    X11VNC_ARGS+=(-rfbauth /tmp/vncpasswd)
    echo "[docker] Warning: VNC_PASSWORD not set; using default password. Set VNC_PASSWORD before exposing noVNC." >&2
  fi

  x11vnc "${X11VNC_ARGS[@]}" >/tmp/x11vnc.log 2>&1 &
  PIDS+=("$!")

  websockify --web=/usr/share/novnc/ "${VNC_PORT:-6080}" 127.0.0.1:5900 >/tmp/websockify.log 2>&1 &
  PIDS+=("$!")

  echo "[docker] noVNC enabled on port ${VNC_PORT:-6080} (open /vnc.html)." >&2
fi

node /app/src/web/server.js --port "${ONE_WEB_PORT:-8787}" &
NODE_PID=$!

wait "$NODE_PID"
STATUS=$?
NODE_PID=""
exit "$STATUS"
