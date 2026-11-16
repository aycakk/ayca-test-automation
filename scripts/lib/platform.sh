# Sourced by the scripts that build, install or run the app: which device the
# tests run on. Needs ROOT. scripts/lib/platform.mjs holds the same facts for
# the dashboard and the Node tools.
#
# PLATFORM (ios or android), ANDROID_SERIAL and APP_REPO come from the
# environment, else from the gitignored .env at the project root (.env.example
# lists the keys). Only these keys are read here (the test accounts live
# elsewhere: scripts/accounts.sh).

# env_value <key>: the key's value in .env, without quotes; empty when unset.
env_value() {
  [[ -f "$ROOT/.env" ]] || return 0
  sed -n "s/^$1=//p" "$ROOT/.env" | tail -1 | sed -E "s/^['\"](.*)['\"]\$/\1/"
}

# The app under test: PROJECT from the environment or .env (default
# medifinder) names its definition, projects/<id>/project.json, which
# scripts/lib/projects.mjs reads for the dashboard and the Node tools.
PROJECT="${PROJECT:-$(env_value PROJECT)}"
PROJECT="${PROJECT:-medifinder}"
# The definitions belong to the code: read from this checkout, whatever ROOT
# a caller sets for its data (as scripts/lib/projects.mjs does).
PROJECT_FILE="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)/projects/$PROJECT/project.json"
[[ -f "$PROJECT_FILE" ]] || { echo "Bilinmeyen proje \"$PROJECT\": $PROJECT_FILE yok." >&2; exit 1; }

# project_value <key.path>: a value of the definition (plutil reads JSON);
# empty when it has none.
project_value() { plutil -extract "$1" raw -o - "$PROJECT_FILE" 2>/dev/null || true; }
PROJECT_NAME="$(project_value name)"
# Its account roles (roles[].key), in the definition's order.
PROJECT_ROLES=""
while role_key="$(plutil -extract "roles.$(wc -w <<<"$PROJECT_ROLES" | tr -d ' ').key" raw -o - "$PROJECT_FILE" 2>/dev/null)"; do
  PROJECT_ROLES="${PROJECT_ROLES:+$PROJECT_ROLES }$role_key"
done
unset role_key
# Its flows (FLOWS_DIR; the Maestro workspace with config.yaml is the folder
# above), and where runs write their reports.
FLOWS_DIR="$ROOT/$(project_value paths.flows)"
MAESTRO_DIR="$(dirname "$FLOWS_DIR")"
REPORTS_DIR="$ROOT/$(project_value paths.reports)"
# keepAppData: the app's data stays between the flows of a run (no clearing,
# no fresh install on the emulator): Dr Calendar signs in only through
# MediFinder, so its flows start from the session a setup flow opened.
KEEP_APP_DATA="$(project_value keepAppData)"
[[ "$KEEP_APP_DATA" == true ]] || KEEP_APP_DATA=""

# The app's source on this Mac (mf-mobile for MediFinder): the variable the
# definition names (APP_REPO for MediFinder) from the environment or .env,
# else the definition's default. The scripts read it as APP_REPO.
REPO_KEY="$(project_value repo.envKey)"
APP_REPO="${REPO_KEY:+${!REPO_KEY:-$(env_value "$REPO_KEY")}}"
APP_REPO="${APP_REPO:-$(project_value repo.default)}"
APP_REPO="${APP_REPO/#\~/$HOME}"

PLATFORM="${PLATFORM:-$(env_value PLATFORM)}"
PLATFORM="${PLATFORM:-ios}"
# One device per Mac: runs and the language tour take turns through this lock,
# whatever the platform (the dashboard watches it under its old name).
DEVICE_LOCK="$ROOT/build/.simulator.lock"

case "$PLATFORM" in
  ios) PLATFORM_NAME="iOS" ;;
  android)
    PLATFORM_NAME="Android"
    # A run's own device (the panel's target) first, then the project's
    # emulator (platforms.android.serial), then .env.
    ANDROID_SERIAL="${ANDROID_SERIAL:-$(project_value platforms.android.serial)}"
    ANDROID_SERIAL="${ANDROID_SERIAL:-$(env_value ANDROID_SERIAL)}"
    ;;
  *)
    echo "PLATFORM must be ios or android, not \"$PLATFORM\"." >&2
    exit 1
    ;;
esac
# The app on this platform, from the definition (platforms.<platform>): its id,
# the package library (scripts/lib/packages.sh) and the links to the packages
# in use (e.g. build/ios-sim/<env> → build/packages/<env>/<id>), the package's
# file name and, on Android, the app's own language: the flows match its
# texts, while the phone keeps its system language.
APP_ID="$(project_value "platforms.$PLATFORM.appId")"
[[ -n "$APP_ID" ]] || { echo "$PROJECT için $PLATFORM_NAME tanımlı değil ($PROJECT_FILE)." >&2; exit 1; }
PACKAGES_DIR="$ROOT/$(project_value "platforms.$PLATFORM.packagesDir")"
IN_USE_DIR="$ROOT/$(project_value "platforms.$PLATFORM.inUseDir")"
PACKAGE_FILE="$(project_value "platforms.$PLATFORM.packageFile")"
APP_LOCALE="$(project_value "platforms.$PLATFORM.appLocale")"

# ── Android ──────────────────────────────────────────────────────────────

android_adb() { adb -s "$ANDROID_SERIAL" "$@"; }

# android_check_device: the phone is connected, authorized and unlocked, and no
# other Maestro (Maestro Studio, an MCP server) holds it: with one, every flow
# of the CLI fails within a second with "Device server died".
android_check_device() {
  local state
  [[ -n "$ANDROID_SERIAL" ]] || { echo "ANDROID_SERIAL yok: .env'e telefonun seri numarasını yaz (adb devices)." >&2; return 1; }
  state="$(adb -s "$ANDROID_SERIAL" get-state 2>/dev/null || true)"
  # The test emulator is ours to start (scripts/android-emulator.sh).
  if [[ "$state" != device && "$ANDROID_SERIAL" == emulator-* && -x "$ROOT/scripts/android-emulator.sh" ]]; then
    echo "Emülatör kapalı; açılıyor (1-2 dakika)."
    # The project's own emulator when it names one (platforms.android.avd and serial).
    if [[ -n "$(project_value platforms.android.serial)" ]]; then
      EMULATOR_AVD="$(project_value platforms.android.avd)" EMULATOR_SERIAL="$ANDROID_SERIAL" "$ROOT/scripts/android-emulator.sh" start >&2 || true
    else
      "$ROOT/scripts/android-emulator.sh" start >&2 || true
    fi
    state="$(adb -s "$ANDROID_SERIAL" get-state 2>/dev/null || true)"
  fi
  case "$state" in
    device) ;;
    unauthorized) echo "Telefon USB hata ayıklama izni bekliyor: telefondaki pencerede \"İzin ver\"e dokun." >&2; return 1 ;;
    *)
      if [[ "$ANDROID_SERIAL" == emulator-* ]]; then
        echo "Emülatör ($ANDROID_SERIAL) açılamadı: scripts/android-emulator.sh ile aç." >&2
      else
        echo "Telefon ($ANDROID_SERIAL) bağlı değil: kabloyu ve USB hata ayıklamayı kontrol et." >&2
      fi
      return 1
      ;;
  esac
  # Not "| grep -q": under pipefail its early exit can fail the pipe and hide a locked screen.
  if grep -q 'isKeyguardShowing=true' <<<"$(android_adb shell dumpsys window 2>/dev/null)"; then
    echo "Telefonun ekran kilidi açık değil: kilidi açıp yeniden başlat." >&2
    return 1
  fi
  android_check_maestro_free
}

# android_check_maestro_free: ~/.maestro/sessions has one line per Maestro
# session, "ANDROID_<serial>_<uuid>=<heartbeat in ms>", refreshed every few
# seconds while it lives. A fresh one for this phone means it is taken.
android_check_maestro_free() {
  local file="$HOME/.maestro/sessions" now line beat
  [[ -f "$file" ]] || return 0
  now="$(($(date +%s) * 1000))"
  # Maestro writes the last line without a newline, which read skips unless asked.
  while IFS= read -r line || [[ -n "$line" ]]; do
    [[ "$line" == "ANDROID_${ANDROID_SERIAL}_"*=* ]] || continue
    beat="${line##*=}"
    [[ "$beat" =~ ^[0-9]+$ ]] || continue
    if ((now - beat < 30000)); then
      echo "Telefonu başka bir Maestro kullanıyor (Maestro Studio ya da bir MCP sunucusu). Onu kapatıp yeniden başlat." >&2
      return 1
    fi
  done <"$file"
}

# android_set_app_locale: sets the app's own language (Android 13+), the same as
# Settings > Apps > MediFinder > Language, and checks that it took.
android_set_app_locale() {
  android_adb shell cmd locale set-app-locales "$APP_ID" --locales "$APP_LOCALE" >/dev/null
  if ! android_adb shell cmd locale get-app-locales "$APP_ID" | grep -q "\[$APP_LOCALE\]"; then
    echo "Uygulamanın dili $APP_LOCALE yapılamadı." >&2
    return 1
  fi
}

# android_prepare_emulator: an emulator (serial emulator-*) is ours to set up,
# unlike a phone. Its system language becomes Turkish once: the app takes its
# language from the system when it has none of its own, and the app's own
# language (android_set_app_locale) does not survive a flow's clearState.
# Location is on and at Istanbul, as on the iOS simulator: "near me" lists fill,
# and Google's location settings dialog does not cover the app.
android_prepare_emulator() {
  local i
  [[ "$ANDROID_SERIAL" == emulator-* ]] || return 0
  # An emulator another project's tests also use (platforms.android.prepareEmulator
  # false) keeps its own language and location.
  [[ "$(project_value platforms.android.prepareEmulator)" != false ]] || return 0
  if [[ "$(android_adb shell getprop persist.sys.locale | tr -d '\r')" != "$APP_LOCALE" ]]; then
    echo "Emülatörün dili $APP_LOCALE yapılıyor (bir kez)."
    android_adb root >/dev/null 2>&1 || true
    sleep 2
    android_adb wait-for-device
    android_adb shell "setprop persist.sys.locale $APP_LOCALE; setprop ctl.restart zygote"
    sleep 5
    for i in $(seq 1 60); do
      android_adb shell service check package 2>/dev/null | grep -q found &&
        android_adb shell dumpsys window 2>/dev/null | grep -q mCurrentFocus && break
      sleep 3
    done
    sleep 10
  fi
  android_adb shell cmd location set-location-enabled true
  # A mock location left by Maestro's setLocation (a hand or Studio run)
  # overrides the emulator's own GPS until removed: the app then sees that
  # place, or no fresh fix at all ("Yakında ara" in the emergency window).
  android_adb shell appops set com.android.shell android:mock_location allow >/dev/null 2>&1 || true
  for i in gps network fused; do
    android_adb shell cmd location providers remove-test-provider "$i" >/dev/null 2>&1 || true
  done
  android_adb shell appops set com.android.shell android:mock_location default >/dev/null 2>&1 || true
  android_adb emu geo fix 28.9784 41.0082 >/dev/null
}

# android_phone_serial: the phone the "Telefonda" runs use: PHONE_SERIAL from
# the environment or .env, else the one physical device adb sees (emulators
# are left out); empty when there is none or more than one.
android_phone_serial() {
  local serial="${PHONE_SERIAL:-$(env_value PHONE_SERIAL)}"
  if [[ -z "$serial" ]]; then
    serial="$(adb devices 2>/dev/null | awk 'NR > 1 && $2 == "device" && $1 !~ /^emulator-/ { print $1 }')"
    [[ "$(printf '%s\n' "$serial" | grep -c .)" -eq 1 ]] || serial=""
  fi
  printf '%s' "$serial"
}

# android_aapt: the newest aapt2 of the Android SDK, which reads APKs.
android_aapt() {
  ls -d "${ANDROID_HOME:-/opt/homebrew/share/android-commandlinetools}"/build-tools/*/aapt2 2>/dev/null | sort -V | tail -1
}

# apk_api_url <apk>: the backend the APK talks to, react-native-config's API_URL
# resource (MediFinder); for a project whose definition says backendFrom
# "bundle" (an Expo app), the first of its backends named in the JS bundle;
# empty when it cannot be read.
apk_api_url() {
  local aapt host
  if [[ "$(project_value backendFrom)" == bundle ]]; then
    for host in "$(project_value backends.test)" "$(project_value backends.prod)"; do
      [[ -n "$host" ]] || continue
      # grep reads the whole bundle (-c, not -q): an early exit would fail the
      # pipe under pipefail.
      if [[ "$(unzip -p "$1" assets/index.android.bundle 2>/dev/null | LC_ALL=C grep -acF "$host" || true)" -gt 0 ]]; then
        echo "https://$host"
        return 0
      fi
    done
    return 0
  fi
  aapt="$(android_aapt)"
  [[ -n "$aapt" ]] || return 0
  "$aapt" dump resources "$1" 2>/dev/null | grep -A1 -E 'string/API_URL\b' | grep -oE '"https?://[^"]+"' | tr -d '"' | sed -n 1p
}

# backend_env <url>: a host with the test backend's first label (apiv3 for
# MediFinder, backends.test in the definition) is the test backend; any other,
# or an address that cannot be read, counts as prod, so a run never writes
# data on a backend it cannot name.
backend_env() {
  local host test_label
  host="$(printf '%s' "$1" | sed -E 's#^https?://([^/:]+).*#\1#')"
  test_label="$(project_value backends.test)"
  test_label="${test_label%%.*}"
  if [[ -n "$test_label" && "$host" == "$test_label".* ]]; then echo test; else echo prod; fi
}

# apk_ota <apk>: the expo-updates channel the build asks for an OTA update on
# every launch (the store builds: "production"), so the code it runs may be
# newer than the code it was built from; "off" when updates are disabled, as in
# our own builds (build-android.sh).
apk_ota() {
  local aapt tree channel
  aapt="$(android_aapt)"
  [[ -n "$aapt" ]] || return 0
  # Searched through here-strings: under pipefail, grep -q at the end of a pipe
  # can stop the writer early (SIGPIPE) and fail the whole pipe.
  tree="$("$aapt" dump xmltree --file AndroidManifest.xml "$1" 2>/dev/null)"
  if ! grep -q '"expo.modules.updates.EXPO_UPDATE_URL"' <<<"$tree" ||
    grep -A1 '"expo.modules.updates.ENABLED"' <<<"$tree" | grep -qE ':value\([^)]*\)=("false"|false)'; then
    echo off
    return 0
  fi
  channel="$(grep -A1 '"expo.modules.updates.UPDATES_CONFIGURATION_REQUEST_HEADERS_KEY"' <<<"$tree" | grep -oE 'expo-channel-name":"[^"]+' | sed 's/.*"//' | sed -n 1p)"
  echo "${channel:-on}"
}

# apk_protected <apk>: "yes" when Google Play's automatic protection is in the
# APK (its com.pairip components): Play delivers such builds on every track,
# internal testing included, and they refuse to open unless Google Play
# installed them, so a copy never runs on the emulator. "no" otherwise.
apk_protected() {
  local aapt
  aapt="$(android_aapt)"
  [[ -n "$aapt" ]] || return 0
  if grep -q 'com\.pairip\.' <<<"$("$aapt" dump xmltree --file AndroidManifest.xml "$1" 2>/dev/null)"; then echo yes; else echo no; fi
}

# android_phone_package <dir>: the app as installed on the phone (ANDROID_SERIAL),
# e.g. a Play Store internal-test build, described in <dir>/build-info.txt
# together with the backend its build talks to and its OTA channel. The
# developers' builds point at either backend and that changes from build to
# build, so it is read from the APK itself (apk_api_url, backend_env), once per
# installed version (versionCode and update time), with its OTA channel and
# whether Play's protection keeps it on the phone (apk_protected). The APK is
# pulled to a temporary folder and deleted.
android_phone_package() {
  local dir="$1" dump key apk tmp url="" ota="" protected=""
  dump="$(android_adb shell dumpsys package "$APP_ID")"
  key="$(printf '%s\n' "$dump" | sed -nE 's/^ *versionCode=([0-9]+).*/\1/p' | sed -n 1p)/$(printf '%s\n' "$dump" | sed -n 's/^ *lastUpdateTime=//p' | sed -n 1p | tr -d '\r')"
  if [[ -f "$dir/build-info.txt" && "$(sed -n 's/^checked=//p' "$dir/build-info.txt")" == "$key" &&
    "$(sed -n 's/^serial=//p' "$dir/build-info.txt")" == "$ANDROID_SERIAL" ]] && grep -q '^protected=' "$dir/build-info.txt"; then
    return 0
  fi
  android_installed_info "$dir" || return 1
  apk="$(android_adb shell pm path "$APP_ID" | tr -d '\r' | sed -n 's/^package://p' | grep '/base\.apk$' | sed -n 1p)"
  tmp="$(mktemp -d)"
  if [[ -n "$apk" ]] && android_adb pull "$apk" "$tmp/base.apk" >/dev/null 2>&1; then
    url="$(apk_api_url "$tmp/base.apk")"
    ota="$(apk_ota "$tmp/base.apk")"
    protected="$(apk_protected "$tmp/base.apk")"
  fi
  rm -rf "$tmp"
  {
    echo "env=$(backend_env "$url")"
    echo "api_url=${url:-okunamadı}"
    echo "ota=${ota:-?}"
    echo "protected=${protected:-?}"
    echo "checked=$key"
  } >>"$dir/build-info.txt"
}

# android_installed_info <dir>: writes build-info.txt for the app installed on
# the phone (from the Play Store, or any build without a package): its version
# and where it came from. It has no commit.
android_installed_info() {
  local dump name code installer updated
  dump="$(android_adb shell dumpsys package "$APP_ID")"
  name="$(printf '%s\n' "$dump" | sed -n 's/^ *versionName=//p' | sed -n 1p | tr -d '\r')"
  [[ -n "$name" ]] || { echo "$APP_ID telefonda kurulu değil." >&2; return 1; }
  code="$(printf '%s\n' "$dump" | sed -nE 's/^ *versionCode=([0-9]+).*/\1/p' | sed -n 1p)"
  installer="$(printf '%s\n' "$dump" | sed -n 's/^ *installerPackageName=//p' | sed -n 1p | tr -d '\r')"
  # An app installed over adb has no installer ("null").
  [[ "$installer" != null ]] || installer=""
  updated="$(printf '%s\n' "$dump" | sed -n 's/^ *lastUpdateTime=//p' | sed -n 1p | tr -d '\r')"
  mkdir -p "$1"
  {
    echo "version=$name ($code)"
    echo "commit="
    echo "commit_date=$updated"
    echo "built_at=$updated"
    if [[ "$installer" == com.android.vending ]]; then echo "source=Play Store"; else echo "source=${installer:-adb}"; fi
    echo "device=$(android_adb shell getprop ro.product.model | tr -d '\r') (Android $(android_adb shell getprop ro.build.version.release | tr -d '\r'))"
    echo "serial=$ANDROID_SERIAL"
  } >"$1/build-info.txt"
}

# ── iOS simulator ────────────────────────────────────────────────────────

# ios_sim_show <udid>: puts the booted simulator's screen on the Mac's screen.
# simctl boots it without a window, and a run nobody can see looks as if it
# went to another device. Xcode 27 shows simulators in Device Hub: this link
# opens the device's own window there (the same one again on the next run; it
# follows the device through a restart) and brings it forward. Device Hub's
# main window (manage/open) is not used: it shows whichever device was last
# picked in it and boots that one too. Earlier Xcodes have Simulator.app
# instead. On a Mac without a screen session nothing opens, and the run goes on.
ios_sim_show() {
  open "devices://device/open?id=$1" 2>/dev/null ||
    open -a Simulator --args -CurrentDeviceUDID "$1" 2>/dev/null || true
}

# ios_sim_start_clear_helper <udid> <bundle-id> <log>: starts
# scripts/lib/sim-clear.mjs, which clears the app's data on the simulator for
# the flows' clean launches (Maestro's clearState would delete and reinstall
# the app there), for as long as the calling script runs. Sets SIM_CLEAR_URL,
# its address for the flows, and SIM_CLEAR_PID; one line per clear in <log>.
# Not called in $(…): the helper stops when this shell's process ends.
ios_sim_start_clear_helper() {
  local out
  out="$(mktemp)"
  node "$ROOT/scripts/lib/sim-clear.mjs" "$1" "$2" $$ >"$out" 2>>"$3" &
  SIM_CLEAR_PID=$!
  for _ in {1..50}; do
    [[ ! -s "$out" ]] || break
    /bin/sleep 0.1
  done
  SIM_CLEAR_URL="$(head -1 "$out")"
  rm -f "$out"
  [[ "$SIM_CLEAR_URL" == http://127.0.0.1:* ]] || { echo "The simulator's clear helper did not start ($3)." >&2; return 1; }
}

# ── iPhone ───────────────────────────────────────────────────────────────

# iphone_udid: the paired iPhone connected to this Mac as "<udid>\t<model>\t<iOS
# version>" (IPHONE_UDID from the environment or .env picks one of several);
# nothing when none is.
iphone_udid() {
  local list wanted
  wanted="${IPHONE_UDID:-$(env_value IPHONE_UDID)}"
  list="$(mktemp)"
  xcrun devicectl list devices --json-output "$list" >/dev/null 2>&1 || true
  node -e '
    let devices = [];
    try { devices = JSON.parse(require("fs").readFileSync(process.argv[1], "utf8")).result?.devices ?? []; } catch {}
    const phones = devices.filter(d => d.hardwareProperties?.platform === "iOS" && d.hardwareProperties?.reality === "physical" && d.connectionProperties?.tunnelState === "connected");
    const phone = process.argv[2] ? phones.find(d => d.hardwareProperties?.udid === process.argv[2]) : phones.length === 1 ? phones[0] : null;
    if (phone) console.log([phone.hardwareProperties.udid, phone.hardwareProperties.marketingName ?? "iPhone", phone.deviceProperties?.osVersionNumber ?? ""].join("\t"));
  ' "$list" "$wanted"
  rm -f "$list"
}

# iphone_app_info <dir> <udid> <device>: build-info.txt for the MediFinder
# installed on the iPhone from TestFlight, with its version. TestFlight builds
# talk to the test backend (apiv3), and an app on a phone has no commit.
iphone_app_info() {
  local apps
  apps="$(mktemp)"
  xcrun devicectl device info apps --device "$2" --bundle-id "$APP_ID" --json-output "$apps" >/dev/null 2>&1 || true
  mkdir -p "$1"
  if ! node -e '
    let app = null;
    try { app = JSON.parse(require("fs").readFileSync(process.argv[1], "utf8")).result?.apps?.[0] ?? null; } catch {}
    if (!app) process.exit(1);
    console.log(["env=test", `version=${app.version ?? app.bundleShortVersion ?? "?"} (${app.bundleVersion ?? "?"})`, "source=TestFlight", `device=${process.argv[3]}`, `serial=${process.argv[2]}`].join("\n"));
  ' "$apps" "$2" "$3" >"$1/build-info.txt"; then
    rm -f "$apps"
    echo "iPhone'da $PROJECT_NAME kurulu değil: TestFlight'tan kur." >&2
    return 1
  fi
  rm -f "$apps"
}

# ── Backend ──────────────────────────────────────────────────────────────

# backend_host <env>: the backend the packages of that environment talk to
# (the app's .env and .env.prod).
backend_host() { if [[ "$1" == prod ]]; then project_value backends.prod; else project_value backends.test; fi; }

# check_backend <env>: whether this Mac reaches the environment's backend
# (any HTTP answer counts; tried twice, 10 s each), and why not when it does
# not. The simulator and the emulator go online through the Mac: without it the
# app shows "İnternet bağlantısı yok" and every flow fails for a reason outside
# the app, so a run checks first and stops before it touches the device.
check_backend() {
  local host try
  host="$(backend_host "$1")"
  for try in 1 2; do
    curl -s -o /dev/null --max-time 10 "https://$host/" && return 0
    [[ "$try" == 2 ]] || sleep 5
  done
  echo "Bu Mac $host sunucusuna ulaşamıyor: internet bağlantısı yok ya da sunucu yanıt vermiyor. Simülatör ve emülatör Mac'in bağlantısını kullanır; bağlantı gelince yeniden çalıştır." >&2
  return 1
}
