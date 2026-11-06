#!/usr/bin/env bash
# Opens the app in each of its languages (iOS launch arguments; the simulator's
# own language stays Turkish) and checks that the welcome screen and the home
# tab show that language's texts from the app's translation files. Screenshots
# of both screens go to the report for a human look at layout, overflowing text
# and right-to-left (Arabic).
#
# The app is installed once for the tour, as for a run: before each language
# only its data is cleared, through the helper the runs use
# (ios_sim_start_clear_helper in scripts/lib/platform.sh), since Maestro's
# clearState would delete and reinstall the app on the simulator.
#
# Usage: scripts/language-tour.sh [test|prod]
# Output: reports/<date>_<time>-<env>-language-tour/ with summary.md, report.html
# (each language's screenshots, scripts/lib/report-html.mjs) and artifacts/
set -euo pipefail

ENV_NAME="${1:-test}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
source "$ROOT/scripts/lib/platform.sh"
if [[ "$PLATFORM" != ios ]]; then
  echo "Dil turu iOS simülatöründe koşar (dili iOS açılış argümanlarıyla değiştiriyor): PLATFORM=ios scripts/language-tour.sh"
  exit 0
fi
SIM_NAME="MF QA iPhone 17"
BUNDLE_ID="$APP_ID"
# The package in use, resolved once (see scripts/packages.sh).
BUILD_DIR="$(cd "$IN_USE_DIR/$ENV_NAME" 2>/dev/null && pwd -P)" || BUILD_DIR="$IN_USE_DIR/$ENV_NAME"
APP="$BUILD_DIR/$PACKAGE_FILE"
SRC="$ROOT/build/app-src"
[[ -d "$APP" ]] || { echo "No build at $APP; run scripts/build-ios-sim.sh $ENV_NAME first." >&2; exit 1; }
COMMIT="$(sed -n 's/^commit_full=//p' "$BUILD_DIR/build-info.txt")"
[[ -n "$COMMIT" ]] || COMMIT="$(sed -n 's/^requested=//p' "$BUILD_DIR/build-info.txt")"

source "$ROOT/scripts/lib/lock.sh"
acquire_lock "$ROOT/build/.simulator.lock" 3600
check_backend "$ENV_NAME" || exit 1

UDID="$(xcrun simctl list devices | grep -F "$SIM_NAME (" | grep -oE '[0-9A-F-]{36}' | sed -n 1p)"
# Restart the simulator for a clean state (see run-ios-tests.sh).
xcrun simctl shutdown "$UDID" 2>/dev/null || true
xcrun simctl boot "$UDID"
xcrun simctl bootstatus "$UDID" -b >/dev/null
ios_sim_show "$UDID"
echo "Cihaz: iOS simülatörü \"$SIM_NAME\""
xcrun simctl location "$UDID" set 41.0082,28.9784
xcrun simctl uninstall "$UDID" "$BUNDLE_ID" 2>/dev/null || true
xcrun simctl install "$UDID" "$APP"
# Start Maestro's driver before the first language (see run-ios-tests.sh).
"$ROOT/scripts/maestro.sh" --device "$UDID" hierarchy >/dev/null 2>&1 || true

RUN_DIR="$ROOT/reports/$(date '+%Y-%m-%d_%H%M')-$ENV_NAME-language-tour"
mkdir -p "$RUN_DIR"
cp "$BUILD_DIR/build-info.txt" "$RUN_DIR/"
TMP="$(mktemp -d)"
SIM_CLEAR_PID=""
cleanup() {
  # wait takes the "Terminated" notice bash would otherwise print for the helper.
  if [[ -n "$SIM_CLEAR_PID" ]]; then
    kill "$SIM_CLEAR_PID" 2>/dev/null || true
    wait "$SIM_CLEAR_PID" 2>/dev/null || true
  fi
  rm -rf "$TMP"
  rmdir "$ROOT/build/.simulator.lock" 2>/dev/null
}
trap cleanup EXIT
ios_sim_start_clear_helper "$UDID" "$BUNDLE_ID" "$RUN_DIR/sim-clear.log" || exit 1

# Translation files and the language list exactly as they were in the built commit.
git -C "$SRC" show "$COMMIT:src/i18n/languages.ts" >"$TMP/languages.ts"
for lang in $(sed -n '/APP_LANGUAGE_CODES = \[/,/\]/p' "$TMP/languages.ts" | grep -oE "'[a-z]{2}'" | tr -d "'"); do
  git -C "$SRC" show "$COMMIT:src/i18n/$lang.json" >"$TMP/$lang.json"
done

# Prints "<code>\t<locale>\t<apple language>\t<sign-in regex>\t<guest regex>\t<home tab regex>\t<note>" per language.
node -e '
const fs = require("fs"), dir = process.argv[1];
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const get = (j, p) => p.split(".").reduce((o, k) => (o ? o[k] : undefined), j);
const load = l => JSON.parse(fs.readFileSync(`${dir}/${l}.json`, "utf8"));
const locale = { ar: "ar_SA", de: "de_DE", en: "en_US", es: "es_ES", fr: "fr_FR", hi: "hi_IN", it: "it_IT", ja: "ja_JP",
  ko: "ko_KR", pl: "pl_PL", pt: "pt_PT", ro: "ro_RO", ru: "ru_RU", sr: "sr_RS", tr: "tr_TR", zh: "zh_CN" };
const apple = { zh: "zh-Hans" };
const keys = {
  signin: "screens.AuthNavigator.SignIn.actions.loginOrRegister",
  guest: "screens.AuthNavigator.Onboarding.continueAsGuest",
  home: ["screens.MainTabNavigator.Explore.label", "tabs.home"],
};
const en = load("en");
for (const lang of fs.readdirSync(dir).filter(f => f.endsWith(".json")).map(f => f.slice(0, -5)).sort()) {
  const j = load(lang);
  const signin = get(j, keys.signin), guest = get(j, keys.guest);
  const homes = [...new Set(keys.home.map(k => get(j, k)).filter(Boolean))];
  const notes = [];
  if (!signin || !guest || !homes.length) notes.push("çeviri anahtarı eksik");
  if (lang !== "en" && (signin === get(en, keys.signin) || guest === get(en, keys.guest))) notes.push("İngilizce kalmış metin var");
  if (lang === "ar") notes.push("sağdan sola düzeni ekran görüntüsünde kontrol edin");
  console.log([lang, locale[lang] || lang, apple[lang] || lang, esc(signin || "?"), esc(guest || "?"),
    homes.map(esc).join("|") || "?", notes.join("; ")].join("\t"));
}
' "$TMP" >"$TMP/plan.tsv"

PASS=0
FAIL=0
ROWS=""
while IFS=$'\t' read -r lang locale apple signin guest home note; do
  if "$ROOT/scripts/maestro.sh" --device "$UDID" test "$ROOT/maestro/language/welcome.yaml" \
    -e APP_ID="$BUNDLE_ID" -e SIM_CLEAR_URL="$SIM_CLEAR_URL" \
    -e LANG_CODE="$apple" -e LOCALE="$locale" -e SIGNIN_TEXT="$signin" -e GUEST_TEXT="$guest" -e HOME_TAB_TEXT="$home" \
    --test-output-dir "$RUN_DIR/artifacts/$lang" >"$RUN_DIR/maestro-$lang.log" 2>&1; then
    result="geçti"; PASS=$((PASS + 1))
  else
    result="**KALDI**"; FAIL=$((FAIL + 1))
  fi
  echo "$lang: $result"
  ROWS="$ROWS| $lang | $result | ${note:-} |"$'\n'
done <"$TMP/plan.tsv"
source "$ROOT/scripts/lib/artifacts.sh"
compress_device_logs "$RUN_DIR/artifacts"

{
  echo "# Dil turu: $(basename "$RUN_DIR")"
  echo
  echo "| | |"
  echo "|---|---|"
  echo "| Sonuç | **$PASS/$((PASS + FAIL)) dil geçti** |"
  echo "| Ortam | $ENV_NAME |"
  echo "| Paket | commit \`${COMMIT:0:8}\` |"
  echo "| Rapor | \`report.html\`: her dilin karşılama ve ana sayfa görüntüsü (\`artifacts/<dil>/\`) |"
  echo
  echo "| Dil | Sonuç | Not |"
  echo "|---|---|---|"
  printf '%s' "$ROWS"
} >"$RUN_DIR/summary.md"
node "$ROOT/scripts/lib/report-html.mjs" "$RUN_DIR" || echo "Could not write report.html" >&2
echo "Report: $RUN_DIR"
[[ "$FAIL" -eq 0 ]]
