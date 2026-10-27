#!/usr/bin/env bash
# Installs a simulator build of MediFinder and runs Maestro flows on the
# dedicated test simulator.
#
# Usage: scripts/run-ios-tests.sh [test|prod] [tag]
#   test (default): runs the flows with the given tag (default: smoke; "all" runs every flow)
#   prod: runs only flows tagged "prod-safe" (read-only), whatever the tag argument
# Output: reports/<date>_<time>-<env>-<tag>/ with the HTML report, screenshots,
# logs and the build info of the app that was tested.
set -euo pipefail

ENV_NAME="${1:-test}"
TAG="${2:-smoke}"
case "$ENV_NAME" in
  test) ;;
  prod) TAG="prod-safe" ;; # never run flows that write data against production
  *) echo "Usage: $0 [test|prod] [tag]" >&2; exit 1 ;;
esac

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SIM_NAME="MF QA iPhone 17"
BUNDLE_ID="com.medifinder.dev"
BUILD_DIR="$ROOT/build/ios-sim/$ENV_NAME"
APP="$BUILD_DIR/MediFinder.app"
[[ -d "$APP" ]] || { echo "No build at $APP; run scripts/build-ios-sim.sh $ENV_NAME first." >&2; exit 1; }

# Test accounts from the Keychain (scripts/accounts.sh); Maestro reads MAESTRO_* variables.
eval "$("$ROOT/scripts/accounts.sh" export)"
if [[ "$TAG" == "signed-in" && -z "${MAESTRO_PATIENT_PASSWORD:-}" ]]; then
  echo "No test accounts yet; add one with: scripts/accounts.sh set patient" >&2
  exit 1
fi

# Runs share the test simulator: one at a time.
source "$ROOT/scripts/lib/lock.sh"
acquire_lock "$ROOT/build/.simulator.lock" 3600

UDID="$(xcrun simctl list devices | grep -F "$SIM_NAME (" | grep -oE '[0-9A-F-]{36}' | sed -n 1p)"
[[ -n "$UDID" ]] || { echo "Simulator \"$SIM_NAME\" not found." >&2; exit 1; }
xcrun simctl boot "$UDID" 2>/dev/null || true
xcrun simctl bootstatus "$UDID" -b >/dev/null
# The simulator defaults to Cupertino; the app's "near me" lists need a location in Turkey (Istanbul).
xcrun simctl location "$UDID" set 41.0082,28.9784

# Fresh install per run: no data, login or permission answers left from earlier runs.
xcrun simctl uninstall "$UDID" "$BUNDLE_ID" 2>/dev/null || true
xcrun simctl install "$UDID" "$APP"

RUN_DIR="$ROOT/reports/$(date '+%Y-%m-%d_%H%M')-$ENV_NAME-$TAG"
mkdir -p "$RUN_DIR"
cp "$BUILD_DIR/build-info.txt" "$RUN_DIR/"

TAG_ARGS=()
[[ "$TAG" == "all" ]] || TAG_ARGS=(--include-tags "$TAG")

status=0
# ${arr[@]+...}: macOS's bash 3.2 treats an empty array as unbound under set -u.
"$ROOT/scripts/maestro.sh" --device "$UDID" test "$ROOT/maestro" ${TAG_ARGS[@]+"${TAG_ARGS[@]}"} \
  --format HTML-DETAILED --output "$RUN_DIR/report.html" \
  --test-suite-name "MediFinder iOS ($ENV_NAME, $TAG)" \
  --test-output-dir "$RUN_DIR/artifacts" \
  -e APP_ENV="$ENV_NAME" 2>&1 | tee "$RUN_DIR/maestro.log" || status=$?

"$ROOT/scripts/summarize-run.sh" "$RUN_DIR" "$ENV_NAME" "$TAG" || echo "Could not write summary.md" >&2
echo "Report: $RUN_DIR"
exit "$status"
