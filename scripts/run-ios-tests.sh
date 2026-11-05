#!/usr/bin/env bash
# Installs a build of MediFinder and runs Maestro flows on a test device of the
# platform in use (scripts/lib/platform.sh, PLATFORM in .env): the dedicated
# iOS simulator, or an Android device, the emulator or the phone on USB
# (ANDROID_SERIAL, from the environment or .env).
#
# Usage: scripts/run-ios-tests.sh [test|prod|installed|phone] [tag|area[,area…]|flow.yaml|list.flows]
#   test (default): runs the flows with the given tag (default: smoke; "all" runs
#     every flow except known-bug ones), the flows of one or more areas (folders
#     in maestro/flows, e.g. community or messaging,profile; known bugs left
#     out), or one flow file
#   prod: runs only flows tagged "prod-safe" (read-only): all of them, those of
#     the areas given, or the one flow given if it carries that tag
#   installed (Android): the app as installed on ANDROID_SERIAL, e.g. a Play
#     Store internal-test build on the phone; nothing is installed. The backend
#     its build talks to is read from the APK and decides what may run: apiv3
#     as a test run, the live backend (or one that cannot be read) as a prod run
#   phone (Android): installed, on the phone (PHONE_SERIAL in .env)
#   list.flows: the flows it names, one path per line relative to maestro/flows
#     (the dashboard writes one for a test plan); the report is named after it
# REPEAT=<n> (1–9) runs the selected flows n times in a row on the device
# prepared once, into one report: /automate-case checks a new flow with
# REPEAT=3 instead of three runs that each reinstall the app.
# A run installs the app once; each flow then starts it as a new install
# (maestro/subflows/launch-clean.yaml) with only its data cleared, the same
# way on both platforms: on Android Maestro's clearState does that (pm clear),
# on the simulator a helper of the run (scripts/lib/sim-clear.mjs), because
# Maestro's clearState deletes and reinstalls the app there.
# When Maestro loses its driver on the device mid-run (iOS: "Device became
# unreachable", Android: "Device server died"), the flow it was running and
# every flow after it fail within seconds: the run then runs those flows once
# more in a new Maestro run, and their new results count instead
# (scripts/lib/rerun.mjs). Not on the iPhone, which runs maestro-runner.
# IOS_DEVICE=iphone (with PLATFORM=ios) runs on the paired iPhone through
# maestro-runner (scripts/maestro-runner.sh), with the MediFinder installed
# there from TestFlight as it is: nothing is installed, reset or restarted
# (KEEP_STATE=true), so only flows tagged iphone run (tried on the iPhone,
# they start from the app's own state), on the test backend TestFlight uses.
# IPHONE_TRY=1 lets flows without the tag run there too: to try them before
# tagging them.
# Signed-in flows also carry the role of the account they use (as-patient,
# as-practitioner, as-provider-admin, as-provider-member); runs leave out the
# flows whose role has no account for the backend (scripts/accounts.sh).
# ACCOUNTS=<role>=<id>,… picks the accounts (the dashboard's run form); a
# role without one signs in with its default account.
# The app installed is the package in use (build/ios-sim/<env> on iOS,
# build/android/<env> on Android), or the one PACKAGE=<commit|play-N> names
# from the package library (scripts/packages.sh). On the emulator it replaces
# whatever is there; on a phone only with REPLACE_APP=1 (the dashboard's run
# form asks first), as that removes the phone's own app, data included.
# Output: reports/<date>_<time>-<env>-<tag, area or flow name>/ with the HTML
# report, screenshots, logs, the build info of the app that was tested and the
# device it ran on (target.txt).
set -euo pipefail

ENV_NAME="${1:-test}"
TAG="${2:-smoke}"
REPEAT="${REPEAT:-1}"
[[ "$REPEAT" =~ ^[1-9]$ ]] || { echo "REPEAT must be a number from 1 to 9, not \"$REPEAT\"." >&2; exit 1; }
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
source "$ROOT/scripts/lib/platform.sh"
FLOW=""
AREA=""
FLOW_LIST=()
if [[ "$TAG" == *.flows ]]; then
  [[ -f "$TAG" ]] || { echo "No flow list at $TAG" >&2; exit 1; }
  while IFS= read -r line || [[ -n "$line" ]]; do
    [[ -n "$line" ]] || continue
    [[ -f "$ROOT/maestro/flows/$line" ]] || { echo "No flow at maestro/flows/$line" >&2; exit 1; }
    FLOW_LIST+=("$ROOT/maestro/flows/$line")
  done <"$TAG"
  [[ ${#FLOW_LIST[@]} -gt 0 ]] || { echo "No flows in $TAG" >&2; exit 1; }
  TAG="$(basename "$TAG" .flows)"
elif [[ "$TAG" == *.yaml ]]; then
  [[ -f "$TAG" ]] || { echo "No flow at $TAG" >&2; exit 1; }
  FLOW="$(cd "$(dirname "$TAG")" && pwd)/$(basename "$TAG")"
  TAG="$(basename "$FLOW" .yaml)"
elif [[ "$TAG" =~ ^[a-z0-9-]+(,[a-z0-9-]+)*$ ]]; then
  # Areas when every part names a folder in maestro/flows, a tag otherwise.
  AREA="$TAG"
  for area in ${TAG//,/ }; do
    [[ -d "$ROOT/maestro/flows/$area" ]] || AREA=""
  done
fi
AREA_DIRS=()
for area in ${AREA//,/ }; do AREA_DIRS+=("$ROOT/maestro/flows/$area"); done
has_tag() { grep -qE "^[[:space:]]*-[[:space:]]*$2[[:space:]]*\$" "$1"; }
flow_has_tag() { has_tag "$FLOW" "$1"; }
# The app already on the device: nothing is installed, and its backend decides
# what may run. The record of it (android_phone_package) is kept per device.
INSTALLED_RUN=""
if [[ "$ENV_NAME" == phone || "$ENV_NAME" == installed ]]; then
  [[ "$PLATFORM" == android ]] || { echo "Cihazdaki uygulamayla çalıştırma yalnız Android'de var." >&2; exit 1; }
  if [[ "$ENV_NAME" == phone ]]; then
    ANDROID_SERIAL="$(android_phone_serial)"
    [[ -n "$ANDROID_SERIAL" ]] || { echo "Bağlı telefon yok ya da birden çok: .env'e PHONE_SERIAL yaz (adb devices)." >&2; exit 1; }
  fi
  android_check_device
  DEVICE_DIR="$PACKAGES_DIR/phone/$ANDROID_SERIAL"
  android_phone_package "$DEVICE_DIR" || exit 1
  ENV_NAME="$(sed -n 's/^env=//p' "$DEVICE_DIR/build-info.txt" | tail -1)"
  echo "Cihazdaki uygulama: $(sed -n 's/^version=//p' "$DEVICE_DIR/build-info.txt"), sunucu $(sed -n 's/^api_url=//p' "$DEVICE_DIR/build-info.txt") ($ENV_NAME)."
  INSTALLED_RUN=1
fi
IPHONE=""
if [[ "${IOS_DEVICE:-}" == iphone ]]; then
  [[ "$PLATFORM" == ios ]] || { echo "IOS_DEVICE=iphone needs PLATFORM=ios." >&2; exit 1; }
  [[ "$ENV_NAME" == test ]] || { echo "iPhone'daki TestFlight sürümü test sunucusuna bağlı: iPhone'da yalnız test ortamında koşulur." >&2; exit 1; }
  IFS=$'\t' read -r DEVICE IPHONE_MODEL IPHONE_OS <<<"$(iphone_udid)"
  [[ -n "$DEVICE" ]] || { echo "iPhone bağlı değil: kabloyla bağla ve kilidini aç (birden çok iPhone varsa .env'e IPHONE_UDID yaz)." >&2; exit 1; }
  DEVICE_DIR="$PACKAGES_DIR/iphone/$DEVICE"
  iphone_app_info "$DEVICE_DIR" "$DEVICE" "$IPHONE_MODEL (iOS $IPHONE_OS)" || exit 1
  echo "iPhone'daki uygulama: $(sed -n 's/^version=//p' "$DEVICE_DIR/build-info.txt") (TestFlight), test sunucusu."
  INSTALLED_RUN=1
  IPHONE=1
fi

case "$ENV_NAME" in
  test) ;;
  prod) # never run flows that write data against production
    if [[ -n "$FLOW" ]] && ! flow_has_tag prod-safe; then
      echo "$(basename "$FLOW") is not tagged prod-safe, so it never runs against prod." >&2
      exit 1
    fi
    for file in ${FLOW_LIST[@]+"${FLOW_LIST[@]}"}; do
      has_tag "$file" prod-safe || { echo "$(basename "$file") is not tagged prod-safe, so it never runs against prod." >&2; exit 1; }
    done
    [[ -n "$FLOW" || -n "$AREA" || ${#FLOW_LIST[@]} -gt 0 ]] || TAG="prod-safe" ;;
  *) echo "Usage: $0 [test|prod] [tag|area[,area…]|flow.yaml|list.flows]" >&2; exit 1 ;;
esac

# A flow tagged android-only (e.g. Android's system back) never runs on iOS,
# and one tagged ios-only never runs on Android.
if [[ "$PLATFORM" == ios ]]; then PLATFORM_SKIP="android-only"; else PLATFORM_SKIP="ios-only"; fi
if [[ -n "$FLOW" ]] && flow_has_tag "$PLATFORM_SKIP"; then
  echo "$(basename "$FLOW") is tagged $PLATFORM_SKIP, so it does not run on $PLATFORM." >&2
  exit 1
fi
if [[ ${#FLOW_LIST[@]} -gt 0 ]]; then
  KEPT=()
  for file in "${FLOW_LIST[@]}"; do
    if has_tag "$file" "$PLATFORM_SKIP"; then echo "Left out $(basename "$file"): $PLATFORM_SKIP" >&2; else KEPT+=("$file"); fi
  done
  [[ ${#KEPT[@]} -gt 0 ]] || { echo "No listed flow runs on $PLATFORM." >&2; exit 1; }
  FLOW_LIST=("${KEPT[@]}")
fi
# On the iPhone only flows tagged iphone run: tried there, from the app's state.
if [[ -n "$IPHONE" && "${IPHONE_TRY:-}" != 1 ]]; then
  if [[ -n "$FLOW" ]] && ! flow_has_tag iphone; then
    echo "$(basename "$FLOW") iPhone'da koşamaz: iphone etiketi yok (iPhone'da henüz onaylanmadı ya da karşılama ekranıyla başlıyor)." >&2
    exit 1
  fi
  if [[ ${#FLOW_LIST[@]} -gt 0 ]]; then
    KEPT=()
    for file in "${FLOW_LIST[@]}"; do
      if has_tag "$file" iphone; then KEPT+=("$file"); else echo "Left out $(basename "$file"): not tagged iphone" >&2; fi
    done
    [[ ${#KEPT[@]} -gt 0 ]] || { echo "Listedeki testlerin hiçbiri iPhone'da koşamaz (iphone etiketi yok)." >&2; exit 1; }
    FLOW_LIST=("${KEPT[@]}")
  fi
fi

SIM_NAME="MF QA iPhone 17"
# Resolved once, so switching the package in use during a run changes nothing.
if [[ -n "$INSTALLED_RUN" ]]; then
  BUILD_DIR="$DEVICE_DIR"
elif [[ -n "${PACKAGE:-}" ]]; then
  BUILD_DIR="$("$ROOT/scripts/packages.sh" path "$ENV_NAME" "$PACKAGE")"
else
  BUILD_DIR="$(cd "$IN_USE_DIR/$ENV_NAME" 2>/dev/null && pwd -P)" || BUILD_DIR="$IN_USE_DIR/$ENV_NAME"
fi
APP="$BUILD_DIR/$PACKAGE_FILE"
# The app already on the device: nothing to install (the "installed" source, or
# the older scripts/packages.sh use-installed).
INSTALLED=""
if [[ -n "$INSTALLED_RUN" ]] || [[ "$PLATFORM" == android && "$(basename "$BUILD_DIR")" == installed ]]; then
  INSTALLED=1
elif [[ ! -e "$APP" ]]; then
  if [[ "$PLATFORM" == android ]]; then
    if [[ "$ENV_NAME" == prod ]]; then
      echo "No prod package for Android. The app on the phone (a Play Store build talks to the live backend) can be used as it is: scripts/packages.sh use-installed prod" >&2
    else
      echo "No test package for Android: it needs a build that talks to the test backend (apiv3). An app on the phone that does, e.g. from an internal track, can be used as it is: scripts/packages.sh use-installed test" >&2
    fi
  else
    echo "No build at $APP; run scripts/build-ios-sim.sh $ENV_NAME first." >&2
  fi
  exit 1
fi

# The backend's test accounts (scripts/accounts.sh: the dashboard's Hesaplar
# page, outside the repo), only for runs whose flows sign in: Maestro reads
# MAESTRO_* variables and copies them into its files.
signs_in() {
  local file
  if [[ -n "$FLOW" ]]; then flow_has_tag signed-in; return; fi
  if [[ ${#FLOW_LIST[@]} -gt 0 ]]; then
    for file in "${FLOW_LIST[@]}"; do has_tag "$file" signed-in && return 0; done
    return 1
  fi
  for file in "$ROOT"/maestro/flows/*/*.yaml; do
    [[ -f "$file" ]] || continue
    [[ -z "$AREA" || ",$AREA," == *",$(basename "$(dirname "$file")"),"* ]] || continue
    has_tag "$file" signed-in || continue
    [[ -n "$AREA" || "$TAG" == "all" ]] && return 0
    has_tag "$file" "$TAG" && return 0
  done
  return 1
}
if signs_in; then eval "$("$ROOT/scripts/accounts.sh" export "$ENV_NAME")"; fi

# The roles without a saved account: their flows are left out, and a run of
# one such flow stops here.
MISSING=""
for role in patient practitioner provider-admin provider-member; do
  password_var="MAESTRO_$(printf '%s' "$role" | tr 'a-z-' 'A-Z_')_PASSWORD"
  [[ -z "${!password_var:-}" ]] || continue
  MISSING="$MISSING,as-$role"
  if [[ -n "$FLOW" ]] && flow_has_tag "as-$role"; then
    echo "No $role account for the $ENV_NAME backend yet; add one on the dashboard's Hesaplar page." >&2
    exit 1
  fi
done
MISSING="${MISSING#,}"
# A listed flow whose account is missing is left out, like in an area run.
if [[ ${#FLOW_LIST[@]} -gt 0 && -n "$MISSING" ]]; then
  KEPT=()
  for file in "${FLOW_LIST[@]}"; do
    skip=""
    for tag in ${MISSING//,/ }; do has_tag "$file" "$tag" && skip="$tag"; done
    if [[ -n "$skip" ]]; then echo "Left out $(basename "$file"): no account for ${skip#as-}" >&2; else KEPT+=("$file"); fi
  done
  [[ ${#KEPT[@]} -gt 0 ]] || { echo "No listed flow has its account saved." >&2; exit 1; }
  FLOW_LIST=("${KEPT[@]}")
fi
if [[ "$MISSING" == "as-patient,as-practitioner,as-provider-admin,as-provider-member" ]]; then
  if [[ "$TAG" == "signed-in" ]]; then
    echo "No test accounts for the $ENV_NAME backend yet; add them on the dashboard's Hesaplar page." >&2
    exit 1
  fi
  MISSING="$MISSING,signed-in"
fi

# The flows this run would start, the same way Maestro picks them: by file, by
# list, or by folder and tags. None (e.g. a tag no flow carries yet) ends the
# run here, without touching the device.
selected_flows() {
  local file tag
  if [[ -n "$FLOW" ]]; then echo "$FLOW"; return; fi
  if [[ ${#FLOW_LIST[@]} -gt 0 ]]; then printf '%s\n' "${FLOW_LIST[@]}"; return; fi
  find "$ROOT/maestro/flows" -name '*.yaml' -type f | while IFS= read -r file; do
    if [[ -n "$AREA" ]]; then
      [[ ",$AREA," == *",$(basename "$(dirname "$file")"),"* ]] || continue
    fi
    if [[ "$ENV_NAME" == prod ]]; then
      has_tag "$file" prod-safe || continue
    else
      [[ -n "$AREA" || "$TAG" == all ]] || has_tag "$file" "$TAG" || continue
    fi
    [[ "$TAG" == known-bug ]] || ! has_tag "$file" known-bug || continue
    for tag in ${MISSING//,/ }; do has_tag "$file" "$tag" && continue 2; done
    has_tag "$file" "$PLATFORM_SKIP" && continue
    [[ -z "$IPHONE" || "${IPHONE_TRY:-}" == 1 ]] || has_tag "$file" iphone || continue
    echo "$file"
  done
}
if [[ -z "$(selected_flows)" ]]; then
  echo "Bu seçimde çalışacak flow yok ($ENV_NAME, $TAG): maestro/flows altında bu etikette ya da alanda test yok."
  exit 0
fi

# Runs share the test device: one at a time.
source "$ROOT/scripts/lib/lock.sh"
acquire_lock "$DEVICE_LOCK" 3600

# The simulator and the emulator go online through this Mac (check_backend); a
# phone has its own connection.
if [[ -z "$IPHONE" && ( "$PLATFORM" == ios || "${ANDROID_SERIAL:-}" == emulator-* ) ]]; then
  check_backend "$ENV_NAME" || exit 1
fi

RUN_DIR="$ROOT/reports/$(date '+%Y-%m-%d_%H%M')-$ENV_NAME-$TAG"

if [[ -n "$IPHONE" ]]; then
  # The iPhone's app as it is: nothing to restart or install.
  mkdir -p "$RUN_DIR"
  cp "$BUILD_DIR/build-info.txt" "$RUN_DIR/"
elif [[ "$PLATFORM" == ios ]]; then
  UDID="$(xcrun simctl list devices | grep -F "$SIM_NAME (" | grep -oE '[0-9A-F-]{36}' | sed -n 1p)"
  [[ -n "$UDID" ]] || { echo "Simulator \"$SIM_NAME\" not found." >&2; exit 1; }
  DEVICE="$UDID"
  # Restart the simulator for a clean state: system prompts left over from an
  # interrupted run (e.g. "“MediFinder” ile Açılsın mı?" after a deep link)
  # survive app reinstalls and would block every flow.
  xcrun simctl shutdown "$UDID" 2>/dev/null || true
  xcrun simctl boot "$UDID"
  xcrun simctl bootstatus "$UDID" -b >/dev/null
  ios_sim_show "$UDID"
  # The simulator defaults to Cupertino; the app's "near me" lists need a location in Turkey (Istanbul).
  xcrun simctl location "$UDID" set 41.0082,28.9784

  # Fresh install per run: no data, login or permission answers left from earlier runs.
  xcrun simctl uninstall "$UDID" "$APP_ID" 2>/dev/null || true
  xcrun simctl install "$UDID" "$APP"
  mkdir -p "$RUN_DIR"
  cp "$BUILD_DIR/build-info.txt" "$RUN_DIR/"
else
  # A real phone is not restarted: the run checks that it is reachable and
  # free, closes the app and starts from the home screen. Each flow clears the
  # app's data itself (launchApp clearState). A phone's location is its own; an
  # emulator gets Turkish and Istanbul (android_prepare_emulator).
  android_check_device
  android_prepare_emulator
  DEVICE="$ANDROID_SERIAL"
  android_adb shell am force-stop "$APP_ID"
  android_adb shell input keyevent KEYCODE_HOME
  mkdir -p "$RUN_DIR"
  if [[ -n "$INSTALLED" ]]; then
    # The app on one device is not a package for another: a Play Store app
    # registered on the phone must not stand for whatever the emulator holds.
    from_serial="$(sed -n 's/^serial=//p' "$BUILD_DIR/build-info.txt" | tail -1)"
    if [[ -n "$from_serial" && "$from_serial" != "$ANDROID_SERIAL" ]]; then
      echo "The $ENV_NAME package in use is the app on device $from_serial, but the tests run on $ANDROID_SERIAL. Use a package built for this device, or point ANDROID_SERIAL in .env at $from_serial." >&2
      exit 1
    fi
    # Its version as the phone has it now: the Play Store may have updated it
    # (an "installed" run has just read it, backend included).
    [[ -n "$INSTALLED_RUN" ]] || android_installed_info "$BUILD_DIR"
    cp "$BUILD_DIR/build-info.txt" "$RUN_DIR/"
  else
    # An emulator gets a fresh install, as the iOS simulator does; it also lets
    # a test package with a lower versionCode replace a live one, and a Google
    # Play build replace one of ours (another signature). A phone gets one only
    # when the run form said so (REPLACE_APP=1): it removes the phone's own app,
    # a Play Store build and its data included. Without -g: flows that check a
    # refused permission need it unanswered.
    if [[ "$ANDROID_SERIAL" == emulator-* || "${REPLACE_APP:-}" == 1 ]]; then
      android_adb uninstall "$APP_ID" >/dev/null 2>&1 || true
    fi
    # A Google Play build taken from a phone is a base APK and its splits.
    install_args=(install -r "$APP")
    if compgen -G "$BUILD_DIR/splits/*.apk" >/dev/null; then
      install_args=(install-multiple -r "$APP" "$BUILD_DIR"/splits/*.apk)
    fi
    if ! android_adb "${install_args[@]}" >"$RUN_DIR/install.log" 2>&1; then
      if grep -q INSTALL_FAILED_UPDATE_INCOMPATIBLE "$RUN_DIR/install.log"; then
        echo "Telefondaki uygulamanın imzası farklı (ör. Play Store sürümü). Panelin çalıştırma formunda telefonu ve bilgisayardaki paketi seçip onaylarsan o kaldırılır ve bu paket kurulur." >&2
      else
        cat "$RUN_DIR/install.log" >&2
      fi
      exit 1
    fi
    cp "$BUILD_DIR/build-info.txt" "$RUN_DIR/"
  fi
  android_set_app_locale
fi
# Where the run happened, for the dashboard's history and bug reports: the
# kind of device, its model and system, and whether the package came from the
# library or was on the device. The run's first line names it too.
if [[ -n "$IPHONE" ]]; then
  KIND=physical
  KIND_NAME="iPhone"
  MODEL="$IPHONE_MODEL"
  OS="iOS $IPHONE_OS"
elif [[ "$PLATFORM" == ios ]]; then
  KIND=simulator
  KIND_NAME="iOS simülatörü"
  MODEL="$SIM_NAME"
  # The simulator's runtime: the "-- iOS 27.0 --" heading above its line.
  OS="$(awk -v name="$SIM_NAME (" '/^-- /{runtime=$0} index($0, name) {gsub(/^-- | --$/, "", runtime); print runtime; exit}' <<<"$(xcrun simctl list devices 2>/dev/null)")"
elif [[ "$ANDROID_SERIAL" == emulator-* ]]; then
  KIND=simulator
  KIND_NAME="Android emülatörü"
  MODEL="$(android_adb shell getprop ro.boot.qemu.avd_name 2>/dev/null | tr -d '\r')"
  OS="Android $(android_adb shell getprop ro.build.version.release 2>/dev/null | tr -d '\r')"
else
  KIND=physical
  KIND_NAME="Android telefon"
  MODEL="$(android_adb shell getprop ro.product.model 2>/dev/null | tr -d '\r')"
  OS="Android $(android_adb shell getprop ro.build.version.release 2>/dev/null | tr -d '\r')"
fi
{
  echo "platform=$PLATFORM"
  echo "kind=$KIND"
  echo "model=$MODEL"
  echo "os=$OS"
  echo "serial=$DEVICE"
  if [[ -n "$INSTALLED" ]]; then echo "source=installed"; else echo "source=library"; fi
} >"$RUN_DIR/target.txt"
echo "Cihaz: $KIND_NAME \"$MODEL\" ($OS)"
# Right after a restart Maestro's driver may not answer yet, and every flow then
# fails within seconds; one hierarchy call starts it and waits until it is up.
[[ -n "$IPHONE" ]] || "$ROOT/scripts/maestro.sh" --device "$DEVICE" hierarchy >/dev/null 2>&1 || true

# Left out of "all" and area runs: known bugs (they fail until fixed) and the
# signed-in flows whose account is not saved.
SKIP="known-bug,$PLATFORM_SKIP${MISSING:+,$MISSING}"
if [[ -n "$FLOW" ]]; then
  TARGET=("$FLOW")
elif [[ ${#FLOW_LIST[@]} -gt 0 ]]; then
  TARGET=("${FLOW_LIST[@]}")
elif [[ -n "$AREA" && "$ENV_NAME" == prod ]]; then
  TARGET=("${AREA_DIRS[@]}" --include-tags prod-safe --exclude-tags "$SKIP")
elif [[ -n "$AREA" ]]; then
  TARGET=("${AREA_DIRS[@]}" --exclude-tags "$SKIP")
elif [[ "$TAG" == "all" ]]; then
  TARGET=("$ROOT/maestro" --exclude-tags "$SKIP")
else
  # A known bug can carry other tags too (signed-in, deeplink); it runs only
  # with the known-bug tag.
  EXCLUDE="$PLATFORM_SKIP${MISSING:+,$MISSING}"
  [[ "$TAG" == "known-bug" ]] || EXCLUDE="known-bug,$EXCLUDE"
  TARGET=("$ROOT/maestro" --include-tags "$TAG" --exclude-tags "$EXCLUDE")
fi

# report.html of a run made of several Maestro runs: a page linking each one's
# report, in the order they ran (a rerun's page after its own run's).
write_report_index() {
  local page name
  {
    echo "<!doctype html><meta charset=utf-8><title>MediFinder $PLATFORM_NAME ($ENV_NAME, $TAG)</title>"
    echo "<h1>MediFinder $PLATFORM_NAME ($ENV_NAME, $TAG)</h1><p>$1; raporları:</p><ol>"
    while IFS= read -r page; do
      name="$(basename "$page" .html)"
      echo "<li><a href=\"$name.html\">${name/-yeniden/: test sürücüsü koptuktan sonra yeniden koşulanlar}</a></li>"
    done < <(ls -tr "$RUN_DIR"/report-*.html 2>/dev/null)
    echo "</ol>"
  } >"$RUN_DIR/report.html"
}

# Marks the start, to find Maestro's own logs of this run in ~/.maestro/tests.
STARTED="$(mktemp)"
STARTED_MS="$(($(date +%s) * 1000))"
status=0
: >"$RUN_DIR/maestro.log"
# The test device going away while the flows run (the emulator closed, the
# simulator shut down, the phone unplugged): a line per change in
# device-events.txt, which scripts/lib/crashes.mjs reports with the crashes.
watch_device() {
  local last=up state
  while /bin/sleep 5; do
    # Ends with the run, also when the run ends early ($$: the run's own shell).
    kill -0 $$ 2>/dev/null || return 0
    # Not "| grep -q": under pipefail its early exit can fail the pipe and read as down.
    if [[ "$PLATFORM" == ios ]]; then
      if grep -qF "$DEVICE) (Booted)" <<<"$(xcrun simctl list devices 2>/dev/null)"; then state=up; else state=down; fi
    else
      if [[ "$(adb -s "$DEVICE" get-state 2>/dev/null)" == device ]]; then state=up; else state=down; fi
    fi
    if [[ "$state" != "$last" ]]; then
      echo "$(date +%H:%M:%S) $state" >>"$RUN_DIR/device-events.txt"
      last="$state"
    fi
  done
}
WATCH_PID=""
if [[ -z "$IPHONE" ]]; then
  watch_device &
  WATCH_PID=$!
fi

# Each Maestro run is marked first (ROUND_MARK), to find its own log in
# ~/.maestro/tests, and its output is also kept apart (ROUND_LOG).
ROUND_MARK="$(mktemp)"
ROUND_LOG="$(mktemp)"
RUN_FLOWS="$(mktemp)"
LOST_LIST="$(mktemp)"
RERUNS=0
MAESTRO_ENV=(-e APP_ID="$APP_ID" -e PLATFORM="$PLATFORM" -e APP_ENV="$ENV_NAME")
# A step before each Maestro run (a phone clears the app first).
BEFORE_RUN=""
# On the simulator the flows' clean launch (subflows/launch-clean.yaml) clears
# the app's data through this helper: Maestro's clearState would reinstall the
# app there, while on Android it only clears its data. One line per clear in
# sim-clear.log.
SIM_CLEAR_PID=""
if [[ "$PLATFORM" == ios && -z "$IPHONE" ]]; then
  ios_sim_start_clear_helper "$DEVICE" "$APP_ID" "$RUN_DIR/sim-clear.log" || exit 1
  MAESTRO_ENV+=(-e SIM_CLEAR_URL="$SIM_CLEAR_URL")
fi

# One Maestro run of the flows ($2…: files, folders, tag options) into the
# report page $1.
maestro_run() {
  local output="$1"
  shift
  if [[ -n "$BEFORE_RUN" ]]; then "$BEFORE_RUN" || return 1; fi
  touch "$ROUND_MARK"
  : >"$ROUND_LOG"
  "$ROOT/scripts/maestro.sh" --device "$DEVICE" test "$@" \
    --format HTML-DETAILED --output "$output" \
    --test-suite-name "MediFinder $PLATFORM_NAME ($ENV_NAME, $TAG)" \
    --test-output-dir "$RUN_DIR/artifacts" \
    "${MAESTRO_ENV[@]}" </dev/null 2>&1 | tee -a "$RUN_DIR/maestro.log" "$ROUND_LOG"
}

# The test device answering after Maestro lost its driver on it: the simulator
# booted again if it shut down, the emulator started again
# (android_check_device), a phone still free and unlocked.
device_ready() {
  if [[ "$PLATFORM" == ios ]]; then
    grep -qF "$DEVICE) (Booted)" <<<"$(xcrun simctl list devices 2>/dev/null)" && return 0
    echo "Simülatör kapanmış; yeniden açılıyor."
    xcrun simctl boot "$DEVICE" 2>/dev/null || true
    xcrun simctl bootstatus "$DEVICE" -b >/dev/null 2>&1 || return 1
    ios_sim_show "$DEVICE"
    xcrun simctl location "$DEVICE" set 41.0082,28.9784
  else
    android_check_device && android_prepare_emulator
  fi
}

# After a Maestro run of the files listed in $1: when Maestro lost its driver
# on the device during it, the flows it lost run once more in a new Maestro
# run, into the report page $2 (scripts/lib/rerun.mjs writes the run's log
# lines for it). Returns 1 when none was lost or the device did not come back;
# LOST is how many ran again, and RERUN_STATUS the new run's exit status.
rerun_lost() {
  local list="$1" output="$2" dir file lines logs=() files=()
  LOST=0
  while IFS= read -r dir; do
    [[ ! -f "$dir/maestro.log" ]] || logs+=("$dir/maestro.log")
  done < <(find "$HOME/.maestro/tests" -mindepth 1 -maxdepth 1 -newer "$ROUND_MARK" 2>/dev/null)
  [[ ${#logs[@]} -gt 0 ]] || return 1
  lines="$(node "$ROOT/scripts/lib/rerun.mjs" lost "$list" "$LOST_LIST" "${logs[@]}")" || return 1
  while IFS= read -r file; do files+=("$file"); done <"$LOST_LIST"
  [[ ${#files[@]} -gt 0 ]] || return 1
  if ! device_ready; then
    echo "Test sürücüsü koptu; cihaz geri gelmediği için ${#files[@]} test yeniden koşulamadı." | tee -a "$RUN_DIR/maestro.log"
    return 1
  fi
  LOST=${#files[@]}
  printf '%s\n' "$lines" | tee -a "$RUN_DIR/maestro.log"
  # As at the start: one hierarchy call brings Maestro's driver up before the flows.
  "$ROOT/scripts/maestro.sh" --device "$DEVICE" hierarchy >/dev/null 2>&1 || true
  RERUN_STATUS=0
  maestro_run "$output" "${files[@]}" || RERUN_STATUS=$?
}

# One Maestro run of the flows ($3…) into the report page $1, $2 listing their
# files, then the flows its driver lost once more (rerun_lost): the run passes
# when those were its only failures, every flow reported, and they pass now.
run_flows() {
  local output="$1" list="$2" run_status=0 failed reported
  shift 2
  maestro_run "$output" "$@" || run_status=$?
  failed="$(grep -c '^\[Failed\]' "$ROUND_LOG" || true)"
  reported="$(grep -cE '^\[(Passed|Failed)\]' "$ROUND_LOG" || true)"
  if rerun_lost "$list" "${output%.html}-yeniden.html"; then
    RERUNS=$((RERUNS + LOST))
    if [[ "$failed" -le "$LOST" && "$reported" -ge "$(grep -c . "$list")" ]]; then run_status=$RERUN_STATUS; fi
  fi
  return "$run_status"
}

if [[ -n "$IPHONE" ]]; then
  # maestro-runner on the iPhone, each repetition into its own folder; its
  # results become Maestro's lines (scripts/lib/runner.mjs), which the summary
  # and the dashboard read. Accounts go by name (-e KEY): their values stay off
  # the command line.
  FILES=()
  while IFS= read -r file; do FILES+=("$file"); done < <(selected_flows)
  ENV_ARGS=(-e APP_ID="$APP_ID" -e PLATFORM="$PLATFORM" -e APP_ENV="$ENV_NAME" -e KEEP_STATE=true)
  for var in $(compgen -v MAESTRO_ || true); do ENV_ARGS+=(-e "$var"); done
  for ((round = 1; round <= REPEAT; round++)); do
    [[ "$REPEAT" -eq 1 ]] || echo "Tekrar $round/$REPEAT" | tee -a "$RUN_DIR/maestro.log"
    echo "Waiting for flows to complete..." | tee -a "$RUN_DIR/maestro.log"
    out="$RUN_DIR/iphone-$(printf '%02d' "$round")"
    "$ROOT/scripts/maestro-runner.sh" --platform ios --device "$DEVICE" test "${ENV_ARGS[@]}" --output "$out" --flatten "${FILES[@]}" >"$out.log" 2>&1 || status=$?
    if ! node "$ROOT/scripts/lib/runner.mjs" lines "$out" | tee -a "$RUN_DIR/maestro.log"; then
      # No report: the runner stopped before the flows.
      if grep -q "the iPhone is locked" "$out.log"; then
        echo "iPhone kilitli: kilidini aç ve açık tut (Ayarlar › Ekran ve Parlaklık › Otomatik Kilit › Asla)." | tee -a "$RUN_DIR/maestro.log" >&2
      elif grep -q "does not trust your developer certificate" "$out.log"; then
        echo "iPhone test yardımcısına güvenmiyor: Ayarlar › Genel › VPN ve Cihaz Yönetimi'nde Apple Development kaydına Güven de." | tee -a "$RUN_DIR/maestro.log" >&2
      else
        grep -E "^Error|error:" "$out.log" | tail -3 | tee -a "$RUN_DIR/maestro.log" >&2 || true
      fi
      status=1
      break
    fi
  done
  # One page that links each repetition's report (maestro-runner's own HTML).
  {
    echo "<!doctype html><meta charset=utf-8><title>MediFinder iPhone ($ENV_NAME, $TAG)</title>"
    echo "<h1>MediFinder iPhone ($ENV_NAME, $TAG)</h1><p>iPhone'da TestFlight sürümüyle koşuldu; raporları:</p><ol>"
    for page in "$RUN_DIR"/iphone-*/report.html; do
      [[ -f "$page" ]] || continue
      echo "<li><a href=\"$(basename "$(dirname "$page")")/report.html\">$(basename "$(dirname "$page")")</a></li>"
    done
    echo "</ol>"
  } >"$RUN_DIR/report.html"
elif [[ "$PLATFORM" == android && "$ANDROID_SERIAL" != emulator-* ]]; then
  # A phone keeps its own system language, and a flow's clearState also drops
  # the app's own language (Android clears it with the app's data). So on a
  # phone the run clears the app and sets its language before each flow, and
  # the flows launch without clearing (KEEP_STATE, subflows/open-sign-in.yaml):
  # one Maestro run per flow, the same selection as below (selected_flows).
  clear_phone_app() {
    android_adb shell pm clear "$APP_ID" </dev/null >/dev/null
    android_set_app_locale </dev/null
  }
  BEFORE_RUN=clear_phone_app
  MAESTRO_ENV+=(-e KEEP_STATE=true)
  n=0
  for ((round = 1; round <= REPEAT; round++)); do
    [[ "$REPEAT" -eq 1 ]] || echo "Tekrar $round/$REPEAT" | tee -a "$RUN_DIR/maestro.log"
    while IFS= read -r file <&3; do
      n=$((n + 1))
      printf '%s\n' "$file" >"$RUN_FLOWS"
      run_flows "$RUN_DIR/report-$(printf '%02d' "$n").html" "$RUN_FLOWS" "$file" || status=$?
    done 3< <(selected_flows)
  done
  what="Telefonda her test ayrı koşuldu"
  [[ "$RERUNS" -eq 0 ]] || what="$what; test sürücüsü koptuğu için $RERUNS test yeniden koşuldu"
  write_report_index "$what"
else
  # The flows Maestro runs, as selected_flows finds them: those its driver
  # loses are looked up among them.
  selected_flows >"$RUN_FLOWS"
  for ((round = 1; round <= REPEAT; round++)); do
    output="$RUN_DIR/report.html"
    if [[ "$REPEAT" -gt 1 ]]; then
      output="$RUN_DIR/report-$(printf '%02d' "$round").html"
      echo "Tekrar $round/$REPEAT" | tee -a "$RUN_DIR/maestro.log"
    fi
    run_flows "$output" "$RUN_FLOWS" "${TARGET[@]}" || status=$?
  done
  # With a rerun, report.html becomes the page that links the run's report and the rerun's.
  if [[ "$RERUNS" -gt 0 && "$REPEAT" -eq 1 ]]; then
    [[ ! -f "$RUN_DIR/report.html" ]] || mv "$RUN_DIR/report.html" "$RUN_DIR/report-01.html"
    [[ ! -f "$RUN_DIR/report-yeniden.html" ]] || mv "$RUN_DIR/report-yeniden.html" "$RUN_DIR/report-01-yeniden.html"
  fi
  if [[ "$REPEAT" -gt 1 || "$RERUNS" -gt 0 ]]; then
    what="Testler $REPEAT kez arka arkaya koşuldu"
    [[ "$REPEAT" -gt 1 ]] || what="Testler koşuldu"
    [[ "$RERUNS" -eq 0 ]] || what="$what; test sürücüsü koptuğu için $RERUNS test yeniden koşuldu"
    write_report_index "$what"
  fi
fi

# wait takes the "Terminated" notice bash would otherwise print for it.
for pid in "$WATCH_PID" "$SIM_CLEAR_PID"; do
  [[ -n "$pid" ]] || continue
  kill "$pid" 2>/dev/null || true
  wait "$pid" 2>/dev/null || true
done
source "$ROOT/scripts/lib/artifacts.sh"
# shellcheck disable=SC2046 # Maestro's run folders are timestamps without spaces.
scrub_passwords "$RUN_DIR" $(find "$HOME/.maestro/tests" -mindepth 1 -maxdepth 1 -newer "$STARTED" 2>/dev/null)
# Maestro's own logs of this run: they say when its driver on the device went away.
MAESTRO_LOGS=()
while IFS= read -r dir; do
  [[ ! -f "$dir/maestro.log" ]] || MAESTRO_LOGS+=("$dir/maestro.log")
done < <(find "$HOME/.maestro/tests" -mindepth 1 -maxdepth 1 -newer "$STARTED" 2>/dev/null)
rm -f "$STARTED" "$ROUND_MARK" "$ROUND_LOG" "$RUN_FLOWS" "$LOST_LIST"
compress_device_logs "$RUN_DIR/artifacts"
# Real crashes apart from failed steps (the app's crashes, freezes and
# low-memory kills, the device going away): crashes.json and a full log of each
# in crashes/, which the summary and the dashboard show.
node "$ROOT/scripts/lib/crashes.mjs" collect "$RUN_DIR" "$APP_ID" "$STARTED_MS" ${MAESTRO_LOGS[@]+"${MAESTRO_LOGS[@]}"} | tee -a "$RUN_DIR/maestro.log" || echo "Could not look for crashes" >&2

WHAT="$TAG"
[[ -z "$FLOW" ]] || WHAT="$(basename "$FLOW")"
"$ROOT/scripts/summarize-run.sh" "$RUN_DIR" "$ENV_NAME" "$WHAT" || echo "Could not write summary.md" >&2
echo "Report: $RUN_DIR"
exit "$status"
