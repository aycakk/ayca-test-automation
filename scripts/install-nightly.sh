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

mkdir -p "$HOME/Applications" "$HOME/Library/LaunchAgents" "$ROOT/build/logs"

# try: a failing run must not leave an error dialog on screen at night.
osacompile -o "$APP" -e "
try
  with timeout of 10800 seconds
    do shell script \"/bin/bash \" & quoted form of \"$ROOT/scripts/nightly.sh\"
  end timeout
end try"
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
