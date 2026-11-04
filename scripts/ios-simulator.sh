#!/usr/bin/env bash
# The iOS test simulator "MF QA iPhone 17" (an iPhone 17 on the newest iOS
# runtime that supports that model, or on the version IOS_SIM_RUNTIME in .env
# names, e.g. 26.4; a runtime can be made for other devices only): creates it
# once with Turkish as its language and region,
# because the flows match the app's Turkish texts, and starts or stops it.
# scripts/run-ios-tests.sh and scripts/language-tour.sh find it by this name,
# restart it for every run and show it on screen on their own. The iOS twin of
# android-emulator.sh.
#
# Usage: scripts/ios-simulator.sh [create]   create it if needed (Turkish), leave it shut down
#        scripts/ios-simulator.sh start      create it if needed, boot it and show it (Device Hub; Simulator.app before Xcode 27)
#        scripts/ios-simulator.sh stop       shut it down
#        scripts/ios-simulator.sh status     exit 0 if it exists
#        scripts/ios-simulator.sh recreate   move it to IOS_SIM_RUNTIME: the old one stays
#                                            under another name, a new one is created
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
source "$ROOT/scripts/lib/platform.sh"
NAME="MF QA iPhone 17"
TYPE="com.apple.CoreSimulator.SimDeviceType.iPhone-17"
LANGUAGE="tr-TR"
LOCALE="tr_TR"

udid() { xcrun simctl list devices | grep -F "$NAME (" | grep -oE '[0-9A-F-]{36}' | sed -n 1p; }

# runtime: the newest available iOS runtime that supports $TYPE, or the newest
# of the version IOS_SIM_RUNTIME names (26 or 26.4): the users' phones are on
# iOS 26 while Xcode 27 brings iOS 27, whose simulator services keep crashing.
WANTED="${IOS_SIM_RUNTIME:-$(env_value IOS_SIM_RUNTIME)}"
runtime() {
  xcrun simctl list runtimes -j | node -e '
    const [type, wanted] = process.argv.slice(1);
    const runtimes = JSON.parse(require("fs").readFileSync(0, "utf8")).runtimes
      .filter(r => r.platform === "iOS" && r.isAvailable && (r.supportedDeviceTypes ?? []).some(t => t.identifier === type))
      .filter(r => !wanted || r.version === wanted || r.version.startsWith(`${wanted}.`))
      .sort((a, b) => a.version.localeCompare(b.version, undefined, { numeric: true }));
    if (runtimes.length) console.log(runtimes.at(-1).identifier);' "$TYPE" "$WANTED"
}

# create: prints the simulator's UDID, creating it first when it is missing.
# It runs inside $(…), where set -e does not stop it, so every step checks.
create() {
  local id rt
  id="$(udid)"
  if [[ -n "$id" ]]; then
    echo "$id"
    return 0
  fi
  rt="$(runtime)"
  if [[ -z "$rt" && -n "$WANTED" ]]; then
    echo "iOS $WANTED simülatörü kurulu değil (.env: IOS_SIM_RUNTIME): xcodebuild -downloadPlatform iOS -buildVersion $WANTED" >&2
    return 1
  fi
  [[ -n "$rt" ]] || { echo "Xcode'da iPhone 17'yi destekleyen bir iOS çalışma ortamı yok: Xcode > Settings > Components'tan iOS'u indir." >&2; return 1; }
  id="$(xcrun simctl create "$NAME" "$TYPE" "$rt")" || { echo "Simülatör oluşturulamadı." >&2; return 1; }
  [[ "$id" =~ ^[0-9A-F-]{36}$ ]] || { echo "Simülatör oluşturulamadı: $id" >&2; return 1; }
  # Language and region are the device's global preferences, written while it runs.
  xcrun simctl boot "$id" || return 1
  xcrun simctl bootstatus "$id" -b >/dev/null || return 1
  xcrun simctl spawn "$id" defaults write -g AppleLanguages -array "$LANGUAGE" || return 1
  xcrun simctl spawn "$id" defaults write -g AppleLocale -string "$LOCALE" || return 1
  xcrun simctl shutdown "$id" || return 1
  echo "Oluşturuldu: $NAME (${rt##*SimRuntime.}), dil ve bölge Türkçe" >&2
  echo "$id"
}

case "${1:-create}" in
  create)
    id="$(create)"
    echo "Hazır: $NAME ($id)"
    ;;
  start)
    id="$(create)"
    xcrun simctl boot "$id" 2>/dev/null || true
    xcrun simctl bootstatus "$id" -b >/dev/null
    ios_sim_show "$id"
    echo "Açık: $NAME ($id)"
    ;;
  stop)
    id="$(udid)"
    [[ -z "$id" ]] || xcrun simctl shutdown "$id" 2>/dev/null || true
    echo "Kapatıldı: $NAME"
    ;;
  status)
    [[ -n "$(udid)" ]]
    ;;
  recreate)
    # Nothing is deleted: the old simulator keeps its data under another name
    # (Xcode > Window > Devices and Simulators removes it).
    old="$(udid)"
    if [[ -n "$old" ]]; then
      xcrun simctl shutdown "$old" 2>/dev/null || true
      old_os="$(xcrun simctl list devices | awk -v id="$old" '/^-- /{rt=$0} index($0, id) {gsub(/^-- | --$/, "", rt); print rt; exit}')"
      # Not "$NAME (…": the scripts find the simulator by "$NAME (".
      xcrun simctl rename "$old" "$NAME eski ($old_os)"
      echo "Eski simülatör: \"$NAME eski ($old_os)\" adıyla duruyor."
    fi
    id="$(create)"
    echo "Hazır: $NAME ($id)"
    ;;
  *)
    sed -n '11,16p' "$0" >&2
    exit 1
    ;;
esac
