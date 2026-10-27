#!/usr/bin/env bash
# Installs "MF Test Paneli" in ~/Applications: opening it starts the local test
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
APP="$HOME/Applications/MF Test Paneli.app"

if [[ "${1:-}" == "remove" ]]; then
  osascript -e 'tell application "MF Test Paneli" to quit' 2>/dev/null || true
  rm -rf "$APP"
  echo "Removed $APP"
  exit 0
fi

mkdir -p "$HOME/Applications"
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
