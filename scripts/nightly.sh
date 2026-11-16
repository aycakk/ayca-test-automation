#!/usr/bin/env bash
# Nightly run. launchd starts it at 03:00 through the "MF Gece Testleri" app
# (see scripts/install-nightly.sh): macOS lets an app, not a bare launchd job,
# read this project on the Desktop.
#
# Tests the packages in use (scripts/packages.sh), the ones the tester chose on
# the dashboard, and builds nothing itself: the smoke, regression, known-bug and
# signed-in suites and the language tour on the test package, the prod-safe
# flows on the live test package and the API readiness check on both backends.
# Writes reports/nightly/<date>_<time>.md (and latest.md) and shows a macOS
# notification. Always exits 0: results live in the summary, not the exit code.
set -uo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
# launchd starts jobs with a minimal PATH and no locale.
export PATH="/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin"
export LANG=en_US.UTF-8 LC_ALL=en_US.UTF-8

# The installer's first start only confirms that macOS granted Desktop access.
if [[ -f "$ROOT/build/.nightly-permission-check" ]]; then
  rm -f "$ROOT/build/.nightly-permission-check"
  echo "Desktop access ok: $(date '+%Y-%m-%d %H:%M')" >"$ROOT/build/logs/nightly-permission-check.log"
  exit 0
fi

STAMP="$(date '+%Y-%m-%d_%H%M')"
# The project in use's reports folder (scripts/lib/platform.sh, sourced again below).
OUT_DIR="$(source "$ROOT/scripts/lib/platform.sh" && printf '%s' "$REPORTS_DIR")/nightly"
SUMMARY="$OUT_DIR/$STAMP.md"
LOG="$ROOT/build/logs/nightly-$STAMP.log"
mkdir -p "$OUT_DIR" "$(dirname "$LOG")"
exec >>"$LOG" 2>&1
echo "== nightly $STAMP"

# One run at a time; keep the Mac awake until this script ends. A lock older
# than 4 hours belongs to a run that was killed.
LOCK="$ROOT/build/.nightly.lock"
find "$LOCK" -maxdepth 0 -mmin +240 -exec rmdir {} \; 2>/dev/null || true
if ! mkdir "$LOCK" 2>/dev/null; then
  echo "Another nightly run is in progress."
  exit 0
fi
trap 'rmdir "$LOCK"' EXIT
caffeinate -i -w $$ &

# The packages in use; a group whose package is missing is left out. On
# Android a package can be the app already on the phone (build-info.txt only).
source "$ROOT/scripts/lib/platform.sh"
package_line() { # <env>
  local info="$IN_USE_DIR/$1/build-info.txt" commit
  [[ -f "$info" ]] || { echo "yok"; return; }
  commit="$(sed -n 's/^commit=//p' "$info")"
  echo "$(sed -n 's/^version=//p' "$info") ${commit:+\`$commit\`}$(sed -n 's/^source=/telefondaki uygulama, /p' "$info")"
}
package_ok() { # <env>
  local serial
  [[ -e "$IN_USE_DIR/$1/$PACKAGE_FILE" ]] && return 0
  [[ "$PLATFORM" == android && -f "$IN_USE_DIR/$1/build-info.txt" ]] || return 1
  # The app on a device counts only on that device (see run-ios-tests.sh).
  serial="$(sed -n 's/^serial=//p' "$IN_USE_DIR/$1/build-info.txt")"
  [[ -z "$serial" || "$serial" == "$ANDROID_SERIAL" ]]
}
TEST_OK=0
PROD_OK=0
package_ok test && TEST_OK=1
package_ok prod && PROD_OK=1

# Runs one step (a script that ends with "Report: <dir>") and adds its
# summary.md to the nightly summary under <label>.
HEADLINE=""
SECTIONS=""
add_step() { # <label> <command...>
  local label="$1" output summary result
  shift
  output="$("$@")"
  printf '%s\n' "$output"
  summary="$(printf '%s\n' "$output" | sed -n 's/^Report: //p' | tail -1)/summary.md"
  result="$(sed -nE 's/^\| Sonuç \| \*\*(.*)\*\* \|$/\1/p' "$summary" 2>/dev/null)"
  HEADLINE="$HEADLINE $label: ${result:-sonuç yok} ·"
  SECTIONS="$SECTIONS$(sed -E 's/^(#+) /#\1 /' "$summary" 2>/dev/null)"$'\n\n'
}

if [[ "$TEST_OK" -eq 1 ]]; then
  add_step "Smoke" "$ROOT/scripts/run-ios-tests.sh" test smoke
  add_step "Regresyon" "$ROOT/scripts/run-ios-tests.sh" test regression
  # Known bugs: these flows fail until the bug is fixed (see summarize-run.sh).
  add_step "Bilinen hatalar" "$ROOT/scripts/run-ios-tests.sh" test known-bug
  # Signed-in flows only once a test account is saved (scripts/accounts.sh);
  # the run leaves out the flows of roles without one.
  if [[ "$("$ROOT/scripts/accounts.sh" list test)" == *": var"* ]]; then
    add_step "Hesaplı" "$ROOT/scripts/run-ios-tests.sh" test signed-in
  fi
fi
# The language tour sets the app's language with iOS launch arguments, so it
# runs on the iOS simulator, whatever PLATFORM says, once an iOS test package
# is in use.
if [[ -e "$ROOT/build/ios-sim/test/MediFinder.app" ]]; then
  add_step "Dil" env PLATFORM=ios "$ROOT/scripts/language-tour.sh" test
fi
if [[ "$PROD_OK" -eq 1 ]]; then
  add_step "Canlı" "$ROOT/scripts/run-ios-tests.sh" prod
fi
add_step "Sunucu" "$ROOT/scripts/api-readiness.sh"

{
  echo "# Gece testleri: $STAMP"
  echo
  echo "| | |"
  echo "|---|---|"
  echo "| Paketler | Test: $(package_line test) · Canlı test: $(package_line prod) |"
  echo "| Özet |${HEADLINE% ·} |"
  echo
  printf '%s' "$SECTIONS"
} >"$SUMMARY"
cp "$SUMMARY" "$OUT_DIR/latest.md"

osascript -e "display notification \"${HEADLINE% ·}\" with title \"MediFinder gece testleri\"" || true
echo "== done: $SUMMARY"
exit 0
