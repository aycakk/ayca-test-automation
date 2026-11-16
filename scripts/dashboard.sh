#!/usr/bin/env bash
# The local test dashboard (dashboard/server.mjs) in the background.
#
# Usage: scripts/dashboard.sh          start it if needed and open it in the browser
#        scripts/dashboard.sh stop     stop it (and a run it started)
#        scripts/dashboard.sh status   exit 0 if it answers
#        scripts/dashboard.sh busy     exit 0 if a run it started is in progress
#        scripts/dashboard.sh restart  load new server code: refuses during a run,
#                                      opens no browser tab
# The "Test Paneli" app (scripts/install-dashboard.sh; "MF Test Paneli" before
# 2026-11-16) calls the same commands.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
URL="http://localhost:${PANEL_PORT:-4747}"
PID_FILE="$ROOT/build/panel/server.pid"
# Left by restart: the next open starts the server but opens no browser tab.
QUIET_FILE="$ROOT/build/panel/quiet-open"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"

answers() { curl -fsS -o /dev/null --max-time 3 "$URL/api/state" 2>/dev/null; }
# A run the dashboard started is going (its state's run.active); other parts of
# the state have an "active" of their own, e.g. Claude automating cases.
busy() {
  curl -fsS --max-time 3 "$URL/api/state" 2>/dev/null |
    node -e 'let s = ""; process.stdin.on("data", d => (s += d)).on("end", () => { try { process.exit(JSON.parse(s).run?.active ? 0 : 1); } catch { process.exit(1); } });'
}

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
    if [[ -f "$QUIET_FILE" ]]; then
      rm -f "$QUIET_FILE"
    else
      open "$URL"
    fi
    ;;
  restart)
    if busy; then
      echo "Bir test çalışıyor; bitince yeniden başlat." >&2
      exit 1
    fi
    mkdir -p "$ROOT/build/panel"
    touch "$QUIET_FILE"
    # The Test Paneli app holds the Desktop access, so it restarts the server
    # when it is open (under its old name "MF Test Paneli" until reinstalled).
    app=""
    for name in "Test Paneli" "MF Test Paneli"; do
      if pgrep -f "/$name.app/Contents/MacOS" >/dev/null; then app="$name"; break; fi
    done
    if [[ -n "$app" ]]; then
      osascript -e "quit app \"$app\""
      for _ in $(seq 1 20); do
        answers || break
        sleep 0.5
      done
      # The app may still be quitting after its server stopped; opening it then
      # fails (LaunchServices error -600), so wait for it to be gone, and try twice.
      for _ in $(seq 1 20); do
        pgrep -f "/$app.app/Contents/MacOS" >/dev/null || break
        sleep 0.5
      done
      open -a "$app" || { sleep 2; open -a "$app"; }
    else
      "$0" stop
      "$0" open
    fi
    for _ in $(seq 1 60); do
      answers && break
      sleep 0.5
    done
    answers && echo "Panel yeniden başladı: $URL"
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
  busy) busy ;;
  *) echo "Usage: $0 [open|stop|status|busy|restart]" >&2; exit 1 ;;
esac
