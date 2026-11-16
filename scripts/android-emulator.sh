#!/usr/bin/env bash
# The Android test emulator "MF_QA_Pixel" (a Pixel 7 on Android 16, arm64, with
# Google APIs): creates it once, starts it in the background and prepares it as
# the runs expect (Turkish system language, location on at Istanbul; see
# android_prepare_emulator in scripts/lib/platform.sh). The emulator window
# shows on the Mac's screen. Set ANDROID_SERIAL=emulator-5554 in .env to run
# the tests on it.
#
# Usage: scripts/android-emulator.sh [start]   create if needed, start, prepare
#        scripts/android-emulator.sh stop      shut it down
#        scripts/android-emulator.sh status    exit 0 if it is up
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
export ANDROID_HOME="${ANDROID_HOME:-/opt/homebrew/share/android-commandlinetools}"
export JAVA_HOME="${JAVA_HOME:-/opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home}"
# Another project's emulator: EMULATOR_AVD and EMULATOR_SERIAL (scripts/lib/
# platform.sh passes its definition's platforms.android.avd and serial); it
# is started on that serial's port and never created here.
AVD="${EMULATOR_AVD:-MF_QA_Pixel}"
IMAGE="system-images;android-36;google_apis;arm64-v8a"
SERIAL="${EMULATOR_SERIAL:-emulator-5554}"
CONFIG="$HOME/.android/avd/$AVD.avd/config.ini"
LOG="$ROOT/build/logs/emulator.log"

up() { [[ "$(adb -s "$SERIAL" shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" == 1 ]]; }

create() {
  [[ -f "$CONFIG" ]] && return 0
  [[ "$AVD" == MF_QA_Pixel ]] || { echo "Emülatör $AVD yok: Android Studio'da oluştur." >&2; exit 1; }
  [[ -d "$ANDROID_HOME/system-images/android-36/google_apis/arm64-v8a" ]] ||
    { echo "Sistem imajı yok: sdkmanager \"$IMAGE\" ile kur." >&2; exit 1; }
  echo no | "$ANDROID_HOME/cmdline-tools/latest/bin/avdmanager" create avd -n "$AVD" -k "$IMAGE" -d pixel_7 >/dev/null
  # A React Native app needs more than the default 2 GB; the host GPU draws faster.
  sed -i '' 's/^hw.ramSize=.*/hw.ramSize=4G/' "$CONFIG"
  grep -q '^hw.gpu.enabled' "$CONFIG" && sed -i '' 's/^hw.gpu.enabled=.*/hw.gpu.enabled=yes/' "$CONFIG" || echo 'hw.gpu.enabled=yes' >>"$CONFIG"
  grep -q '^hw.gpu.mode' "$CONFIG" && sed -i '' 's/^hw.gpu.mode=.*/hw.gpu.mode=host/' "$CONFIG" || echo 'hw.gpu.mode=host' >>"$CONFIG"
  echo "Oluşturuldu: $AVD"
}

case "${1:-start}" in
  start)
    create
    if ! up; then
      mkdir -p "$(dirname "$LOG")"
      port=()
      [[ -z "${EMULATOR_SERIAL:-}" ]] || port=(-port "${SERIAL#emulator-}")
      nohup "$ANDROID_HOME/emulator/emulator" -avd "$AVD" ${port[@]+"${port[@]}"} -no-snapshot-save -no-boot-anim -gpu host >>"$LOG" 2>&1 &
      echo "Emülatör açılıyor…"
      for _ in $(seq 1 90); do
        up && break
        sleep 2
      done
      up || { echo "Emülatör 3 dakikada açılmadı; ayrıntı: $LOG" >&2; exit 1; }
    fi
    ANDROID_SERIAL="$SERIAL" PLATFORM=android
    source "$ROOT/scripts/lib/platform.sh"
    android_prepare_emulator
    echo "Hazır: $AVD ($SERIAL), dil $(adb -s "$SERIAL" shell getprop persist.sys.locale | tr -d '\r'), konum İstanbul"
    ;;
  stop)
    adb -s "$SERIAL" emu kill >/dev/null 2>&1 || true
    echo "Kapatıldı: $AVD"
    ;;
  status)
    up
    ;;
  *)
    sed -n '9,11p' "$0" >&2
    exit 1
    ;;
esac
