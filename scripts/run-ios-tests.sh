#!/usr/bin/env bash
# Installs a simulator build of MediFinder and runs Maestro flows on the
# dedicated test simulator.
#
# Usage: scripts/run-ios-tests.sh [test|prod] [tag|area[,area…]|flow.yaml|list.flows]
#   test (default): runs the flows with the given tag (default: smoke; "all" runs
#     every flow except known-bug ones), the flows of one or more areas (folders
#     in maestro/flows, e.g. community or messaging,profile; known bugs left
#     out), or one flow file
#   prod: runs only flows tagged "prod-safe" (read-only): all of them, those of
#     the areas given, or the one flow given if it carries that tag
#   list.flows: the flows it names, one path per line relative to maestro/flows
#     (the dashboard writes one for a test plan); the report is named after it
# Signed-in flows also carry the role of the account they use (as-patient,
# as-practitioner, as-provider-admin, as-provider-member); runs leave out the
# flows whose account is not saved (scripts/accounts.sh).
# The app installed is the package in use (build/ios-sim/<env>), or the one
# PACKAGE=<commit> names from the package library (scripts/packages.sh).
# Output: reports/<date>_<time>-<env>-<tag, area or flow name>/ with the HTML
# report, screenshots, logs and the build info of the app that was tested.
set -euo pipefail

ENV_NAME="${1:-test}"
TAG="${2:-smoke}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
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

SIM_NAME="MF QA iPhone 17"
BUNDLE_ID="com.medifinder.dev"
# Resolved once, so switching the package in use during a run changes nothing.
if [[ -n "${PACKAGE:-}" ]]; then
  BUILD_DIR="$("$ROOT/scripts/packages.sh" path "$ENV_NAME" "$PACKAGE")"
else
  BUILD_DIR="$(cd "$ROOT/build/ios-sim/$ENV_NAME" 2>/dev/null && pwd -P)" || BUILD_DIR="$ROOT/build/ios-sim/$ENV_NAME"
fi
APP="$BUILD_DIR/MediFinder.app"
[[ -d "$APP" ]] || { echo "No build at $APP; run scripts/build-ios-sim.sh $ENV_NAME first." >&2; exit 1; }

# Test accounts from the Keychain (scripts/accounts.sh), only for runs whose
# flows sign in: Maestro reads MAESTRO_* variables and copies them into its files.
signs_in() {
  local file
  if [[ -n "$FLOW" ]]; then flow_has_tag signed-in; return; fi
  if [[ ${#FLOW_LIST[@]} -gt 0 ]]; then
    for file in "${FLOW_LIST[@]}"; do has_tag "$file" signed-in && return 0; done
    return 1
  fi
  for file in "$ROOT"/maestro/flows/*/*.yaml; do
    [[ -z "$AREA" || ",$AREA," == *",$(basename "$(dirname "$file")"),"* ]] || continue
    has_tag "$file" signed-in || continue
    [[ -n "$AREA" || "$TAG" == "all" ]] && return 0
    has_tag "$file" "$TAG" && return 0
  done
  return 1
}
if signs_in; then eval "$("$ROOT/scripts/accounts.sh" export)"; fi

# The roles without a saved account: their flows are left out, and a run of
# one such flow stops here.
MISSING=""
for role in patient practitioner provider-admin provider-member; do
  password_var="MAESTRO_$(printf '%s' "$role" | tr 'a-z-' 'A-Z_')_PASSWORD"
  [[ -z "${!password_var:-}" ]] || continue
  MISSING="$MISSING,as-$role"
  if [[ -n "$FLOW" ]] && flow_has_tag "as-$role"; then
    echo "No $role test account yet; add one with: scripts/accounts.sh set $role" >&2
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
    echo "No test accounts yet; add one with: scripts/accounts.sh set <role>" >&2
    exit 1
  fi
  MISSING="$MISSING,signed-in"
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

# Left out of "all" and area runs: known bugs (they fail until fixed) and the
# signed-in flows whose account is not saved.
SKIP="known-bug${MISSING:+,$MISSING}"
if [[ -n "$FLOW" ]]; then
  TARGET=("$FLOW")
elif [[ ${#FLOW_LIST[@]} -gt 0 ]]; then
  TARGET=("${FLOW_LIST[@]}")
elif [[ -n "$AREA" && "$ENV_NAME" == prod ]]; then
  TARGET=("${AREA_DIRS[@]}" --include-tags prod-safe)
elif [[ -n "$AREA" ]]; then
  TARGET=("${AREA_DIRS[@]}" --exclude-tags "$SKIP")
elif [[ "$TAG" == "all" ]]; then
  TARGET=("$ROOT/maestro" --exclude-tags "$SKIP")
else
  # A known bug can carry other tags too (signed-in, deeplink); it runs only
  # with the known-bug tag.
  EXCLUDE="$MISSING"
  [[ "$TAG" == "known-bug" ]] || EXCLUDE="known-bug${EXCLUDE:+,$EXCLUDE}"
  TARGET=("$ROOT/maestro" --include-tags "$TAG" --exclude-tags "$EXCLUDE")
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
