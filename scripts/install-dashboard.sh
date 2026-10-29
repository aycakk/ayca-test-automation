#!/usr/bin/env bash
# Installs "MF Test Paneli" in /Applications: opening it starts the local test
# dashboard and shows it in the browser; clicking its Dock icon shows the page
# again. Like the nightly app it stays open while the dashboard runs, because
# macOS grants the app the Desktop access the test scripts need. Quitting it
# stops the dashboard and a run it started (it asks first while a test runs).
# The work itself is in scripts/dashboard.sh.
#
# Usage: scripts/install-dashboard.sh          install and open
#        scripts/install-dashboard.sh remove   uninstall
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
APP="/Applications/MF Test Paneli.app"
# Where it was installed before 2026-10-29; moved so that Finder's Applications
# folder shows it. An install or a remove clears that copy too.
OLD_APP="$HOME/Applications/MF Test Paneli.app"

# quit_app: quits a running copy (it stops the dashboard on its way out) and
# waits for it to go; "is running" never launches the app just to quit it.
quit_app() {
  osascript -e 'if application "MF Test Paneli" is running then tell application "MF Test Paneli" to quit' 2>/dev/null || true
  for _ in $(seq 1 20); do
    pgrep -f "MF Test Paneli.app/Contents/MacOS/applet" >/dev/null || return 0
    sleep 0.5
  done
}

if [[ "${1:-}" == "remove" ]]; then
  quit_app
  rm -rf "$APP" "$OLD_APP"
  echo "Removed $APP"
  exit 0
fi

quit_app
rm -rf "$OLD_APP"
# osacompile ignores -s when it writes over an existing app, so start fresh.
rm -rf "$APP"
osacompile -s -o "$APP" -e "
on panel(command)
  do shell script \"/bin/bash \" & quoted form of \"$ROOT/scripts/dashboard.sh\" & \" \" & command
end panel

on run
  my panel(\"open\")
end run

on reopen
  my panel(\"open\")
end reopen

on idle
  try
    my panel(\"status\")
    return 30
  on error
    quit
    return 1
  end try
end idle

on quit
  set testRunning to false
  try
    my panel(\"busy\")
    set testRunning to true
  end try
  if testRunning then
    -- Vazgeç raises a cancel error here, which keeps the app open.
    display dialog \"Bir test çalışıyor. Paneli kapatırsan test de durur.\" buttons {\"Vazgeç\", \"Durdur ve kapat\"} default button \"Vazgeç\" cancel button \"Vazgeç\" with icon caution with title \"MF Test Paneli\"
  end if
  try
    my panel(\"stop\")
  end try
  continue quit
end quit"
codesign --force --sign - "$APP"
echo "Installed $APP"
open "$APP"
