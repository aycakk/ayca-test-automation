#!/usr/bin/env bash
# Installs a simulator build of MediFinder and runs Maestro flows on the
# dedicated test simulator.
#
# Usage: scripts/run-ios-tests.sh [test|prod] [tag|area|flow.yaml]
#   test (default): runs the flows with the given tag (default: smoke; "all" runs
#     every flow except known-bug ones), the flows of an area (a folder in
#     maestro/flows, e.g. community; its known bugs left out), or one flow file
#   prod: runs only flows tagged "prod-safe" (read-only): all of them, those of
#     the area given, or the one flow given if it carries that tag
# Flows tagged signed-in are left out of "all" and area runs while no test
# account is saved (scripts/accounts.sh).
# Output: reports/<date>_<time>-<env>-<tag, area or flow name>/ with the HTML
# report, screenshots, logs and the build info of the app that was tested.
set -euo pipefail

ENV_NAME="${1:-test}"
TAG="${2:-smoke}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
FLOW=""
AREA=""
if [[ "$TAG" == *.yaml ]]; then
  [[ -f "$TAG" ]] || { echo "No flow at $TAG" >&2; exit 1; }
  FLOW="$(cd "$(dirname "$TAG")" && pwd)/$(basename "$TAG")"
  TAG="$(basename "$FLOW" .yaml)"
elif [[ "$TAG" =~ ^[a-z0-9-]+$ && -d "$ROOT/maestro/flows/$TAG" ]]; then
  AREA="$TAG"
fi
flow_has_tag() { grep -qE "^[[:space:]]*-[[:space:]]*$1[[:space:]]*\$" "$FLOW"; }
case "$ENV_NAME" in
  test) ;;
  prod) # never run flows that write data against production
    if [[ -n "$FLOW" ]] && ! flow_has_tag prod-safe; then
      echo "$(basename "$FLOW") is not tagged prod-safe, so it never runs against prod." >&2
      exit 1
    fi
    [[ -n "$FLOW" || -n "$AREA" ]] || TAG="prod-safe" ;;
  *) echo "Usage: $0 [test|prod] [tag|area|flow.yaml]" >&2; exit 1 ;;
esac

SIM_NAME="MF QA iPhone 17"
BUNDLE_ID="com.medifinder.dev"
BUILD_DIR="$ROOT/build/ios-sim/$ENV_NAME"
APP="$BUILD_DIR/MediFinder.app"
[[ -d "$APP" ]] || { echo "No build at $APP; run scripts/build-ios-sim.sh $ENV_NAME first." >&2; exit 1; }

# Test accounts from the Keychain (scripts/accounts.sh), only for runs that sign
# in: Maestro reads MAESTRO_* variables and copies them into its files.
NEEDS_ACCOUNT=false
if [[ "$TAG" == "signed-in" || "$TAG" == "all" ]] ||
  { [[ -n "$FLOW" ]] && flow_has_tag signed-in; } ||
  { [[ -n "$AREA" ]] && grep -lqE '^[[:space:]]*-[[:space:]]*signed-in[[:space:]]*$' "$ROOT/maestro/flows/$AREA"/*.yaml; }; then
  NEEDS_ACCOUNT=true
fi
if [[ "$NEEDS_ACCOUNT" == true ]]; then
  eval "$("$ROOT/scripts/accounts.sh" export)"
  if [[ "$TAG" != "all" && -z "$AREA" && -z "${MAESTRO_PATIENT_PASSWORD:-}" ]]; then
    echo "No test accounts yet; add one with: scripts/accounts.sh set patient" >&2
    exit 1
  fi
fi

# Runs share the test simulator: one at a time.
source "$ROOT/scripts/lib/lock.sh"
acquire_lock "$ROOT/build/.simulator.lock" 3600

UDID="$(xcrun simctl list devices | grep -F "$SIM_NAME (" | grep -oE '[0-9A-F-]{36}' | sed -n 1p)"
[[ -n "$UDID" ]] || { echo "Simulator \"$SIM_NAME\" not found." >&2; exit 1; }
# Restart the simulator for a clean state: system prompts left over from an
# interrupted run (e.g. "“MediFinder” ile Açılsın mı?" after a deep link)
# survive app reinstalls and would block every flow.
xcrun simctl shutdown "$UDID" 2>/dev/null || true
xcrun simctl boot "$UDID"
xcrun simctl bootstatus "$UDID" -b >/dev/null
# The simulator defaults to Cupertino; the app's "near me" lists need a location in Turkey (Istanbul).
xcrun simctl location "$UDID" set 41.0082,28.9784

# Fresh install per run: no data, login or permission answers left from earlier runs.
xcrun simctl uninstall "$UDID" "$BUNDLE_ID" 2>/dev/null || true
xcrun simctl install "$UDID" "$APP"
# Right after a restart Maestro's driver may not answer yet, and every flow then
# fails within seconds; one hierarchy call starts it and waits until it is up.
"$ROOT/scripts/maestro.sh" --device "$UDID" hierarchy >/dev/null 2>&1 || true

RUN_DIR="$ROOT/reports/$(date '+%Y-%m-%d_%H%M')-$ENV_NAME-$TAG"
mkdir -p "$RUN_DIR"
cp "$BUILD_DIR/build-info.txt" "$RUN_DIR/"

# Left out of "all" and area runs: known bugs (they fail until fixed) and,
# without a test account, signed-in flows.
SKIP="known-bug"
[[ -n "${MAESTRO_PATIENT_PASSWORD:-}" ]] || SKIP="$SKIP,signed-in"
if [[ -n "$FLOW" ]]; then
  TARGET=("$FLOW")
elif [[ -n "$AREA" && "$ENV_NAME" == prod ]]; then
  TARGET=("$ROOT/maestro/flows/$AREA" --include-tags prod-safe)
elif [[ -n "$AREA" ]]; then
  TARGET=("$ROOT/maestro/flows/$AREA" --exclude-tags "$SKIP")
elif [[ "$TAG" == "all" ]]; then
  TARGET=("$ROOT/maestro" --exclude-tags "$SKIP")
else
  TARGET=("$ROOT/maestro" --include-tags "$TAG")
fi

# Marks the start, to find Maestro's own logs of this run in ~/.maestro/tests.
STARTED="$(mktemp)"
status=0
"$ROOT/scripts/maestro.sh" --device "$UDID" test "${TARGET[@]}" \
  --format HTML-DETAILED --output "$RUN_DIR/report.html" \
  --test-suite-name "MediFinder iOS ($ENV_NAME, $TAG)" \
  --test-output-dir "$RUN_DIR/artifacts" \
  -e APP_ENV="$ENV_NAME" 2>&1 | tee "$RUN_DIR/maestro.log" || status=$?

source "$ROOT/scripts/lib/artifacts.sh"
# shellcheck disable=SC2046 # Maestro's run folders are timestamps without spaces.
scrub_passwords "$RUN_DIR" $(find "$HOME/.maestro/tests" -mindepth 1 -maxdepth 1 -newer "$STARTED" 2>/dev/null)
rm -f "$STARTED"
compress_device_logs "$RUN_DIR/artifacts"

WHAT="$TAG"
[[ -z "$FLOW" ]] || WHAT="$(basename "$FLOW")"
"$ROOT/scripts/summarize-run.sh" "$RUN_DIR" "$ENV_NAME" "$WHAT" || echo "Could not write summary.md" >&2
echo "Report: $RUN_DIR"
exit "$status"
