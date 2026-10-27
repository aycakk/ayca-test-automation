#!/usr/bin/env bash
# The local test dashboard (dashboard/server.mjs) in the background.
#
# Usage: scripts/dashboard.sh          start it if needed and open it in the browser
#        scripts/dashboard.sh stop     stop it (and a run it started)
#        scripts/dashboard.sh status   exit 0 if it answers
#        scripts/dashboard.sh busy     exit 0 if a run it started is in progress
# The "MF Test Paneli" app (scripts/install-dashboard.sh) calls the same commands.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
URL="http://localhost:${PANEL_PORT:-4747}"
PID_FILE="$ROOT/build/panel/server.pid"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"

answers() { curl -fsS -o /dev/null --max-time 3 "$URL/api/state" 2>/dev/null; }

case "${1:-open}" in
  open)
    if ! answers; then
      mkdir -p "$ROOT/build/panel" "$ROOT/build/logs"
      nohup node "$ROOT/dashboard/server.mjs" >>"$ROOT/build/logs/dashboard.log" 2>&1 &
      echo $! >"$PID_FILE"
      # The first start from the app waits for macOS's Desktop access prompt.
      for _ in $(seq 1 120); do
        answers && break
        sleep 0.5
      done
    fi
    open "$URL"
    ;;
  stop)
    # Only a dashboard this script started; a stale pid may belong to another process now.
    pid="$(cat "$PID_FILE" 2>/dev/null || true)"
    if [[ -n "$pid" ]] && ps -p "$pid" -o command= | grep -q 'dashboard/server.mjs'; then
      kill "$pid"
    fi
    rm -f "$PID_FILE"
    ;;
  status) answers ;;
  busy) curl -fsS --max-time 3 "$URL/api/state" 2>/dev/null | grep -q '"active":true' ;;
  *) echo "Usage: $0 [open|stop|status|busy]" >&2; exit 1 ;;
esac
