#!/usr/bin/env bash
# Installs the nightly run: a small "MF Gece Testleri" app that runs
# scripts/nightly.sh, and a launchd agent that opens it every day at 03:00
# (or right after the Mac wakes, if it was asleep then). A bare launchd job
# cannot read ~/Desktop; the app can, once macOS asks and the user allows it.
#
# Usage: scripts/install-nightly.sh          install, then trigger the one-time permission prompt
#        scripts/install-nightly.sh remove   uninstall
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
LABEL="com.ayca-test-automation.nightly"
APP="$HOME/Applications/MF Gece Testleri.app"
PLIST="$HOME/Library/LaunchAgents/$LABEL.plist"

if [[ "${1:-}" == "remove" ]]; then
  launchctl bootout "gui/$(id -u)" "$PLIST" 2>/dev/null || true
  rm -f "$PLIST"
  rm -rf "$APP"
  echo "Removed $LABEL and $APP"
  exit 0
fi

mkdir -p "$HOME/Applications" "$HOME/Library/LaunchAgents" "$ROOT/build/logs" "$HOME/Library/Caches/ayca-test-automation"
PID_FILE="$HOME/Library/Caches/ayca-test-automation/nightly.pid"

# A stay-open app: it starts nightly.sh in the background, checks every 30 s
# whether it is still running and quits when it ends, so macOS never shows it
# as "not responding". It stays open for the whole run because macOS grants
# the Desktop access to the app, and the script runs on its behalf.
# osacompile ignores -s when it writes over an existing app, so start fresh.
rm -rf "$APP"
osacompile -s -o "$APP" -e "
on run
  do shell script \"/bin/bash \" & quoted form of \"$ROOT/scripts/nightly.sh\" & \" >/dev/null 2>&1 & echo \$! > \" & quoted form of \"$PID_FILE\"
end run
on idle
  try
    do shell script \"kill -0 \$(cat \" & quoted form of \"$PID_FILE\" & \")\"
    return 30
  on error
    quit
    return 1
  end try
end idle"
codesign --force --sign - "$APP"

cat >"$PLIST" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>$LABEL</string>
  <key>ProgramArguments</key>
  <array>
    <string>/usr/bin/open</string>
    <string>-g</string>
    <string>$APP</string>
  </array>
  <key>StartCalendarInterval</key>
  <dict>
    <key>Hour</key><integer>3</integer>
    <key>Minute</key><integer>0</integer>
  </dict>
  <key>StandardOutPath</key><string>$HOME/Library/Logs/$LABEL.log</string>
  <key>StandardErrorPath</key><string>$HOME/Library/Logs/$LABEL.log</string>
</dict>
</plist>
EOF
launchctl bootout "gui/$(id -u)" "$PLIST" 2>/dev/null || true
launchctl bootstrap "gui/$(id -u)" "$PLIST"

# First start: macOS asks whether the app may access the Desktop folder.
rm -f "$ROOT/build/logs/nightly-permission-check.log"
touch "$ROOT/build/.nightly-permission-check"
open -W "$APP"
if [[ -f "$ROOT/build/logs/nightly-permission-check.log" ]]; then
  echo "Installed. The nightly run starts every day at 03:00."
else
  echo "Installed, but the app could not read the project: allow \"MF Gece Testleri\" under System Settings > Privacy & Security > Files and Folders." >&2
  exit 1
fi
