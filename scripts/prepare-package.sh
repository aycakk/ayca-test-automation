#!/usr/bin/env bash
# Gets a new package ready for testing, in the order a tester needs it: maps its
# changes since the package tested before to the app's areas (so the plan is
# there while it builds), builds it for the test backend and runs smoke. The
# dashboard's "Paket" box runs this and shows build/package/current.json.
#
# Usage: scripts/prepare-package.sh <commit> [previous-commit]
#   commit: the commit (or branch) the developers built the package from
#   previous-commit: where the changes are counted from (default: the package
#     prepared before this one, else the current test build)
set -euo pipefail

[[ -n "${1:-}" ]] || { echo "Usage: $0 <commit> [previous-commit]" >&2; exit 1; }
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
APP_REPO="${APP_REPO:-$HOME/Desktop/Projects/mf-mobile}"
DIR="$ROOT/build/package"
CURRENT="$DIR/current.json"
mkdir -p "$DIR"
g() { git -C "$APP_REPO" "$@"; }
resolve() { g rev-parse --verify --quiet "$1^{commit}" || g rev-parse --verify --quiet "origin/$1^{commit}"; }
# Sets one top-level field of current.json to a JSON value.
update() {
  node -e '
    const fs = require("fs");
    const [file, key, value] = process.argv.slice(1);
    const data = JSON.parse(fs.readFileSync(file, "utf8"));
    data[key] = JSON.parse(value);
    fs.writeFileSync(`${file}.tmp`, JSON.stringify(data, null, 2));
    fs.renameSync(`${file}.tmp`, file);
  ' "$CURRENT" "$1" "$2"
}

echo "== 1/3 Değişiklikler alanlara eşleniyor"
# The package's code must be in the app repo on this Mac. Without GitHub
# access the fetch fails and the local copy is used as it is.
# Its lines show in the dashboard's live card, so they are in Turkish.
if ! GIT_TERMINAL_PROMPT=0 g fetch --quiet origin 2>/dev/null; then
  echo "GitHub'dan çekilemedi; uygulama deposunun bu Mac'teki kopyası kullanılıyor (son çekilme $(g reflog -1 --date=format:'%Y-%m-%d %H:%M' --format=%gd | sed 's/.*{\(.*\)}/\1/'))."
fi
NEW="$(resolve "$1")" || { echo "$1 bu Mac'teki uygulama deposunda yok: önce $APP_REPO içine en son kodu çek (git pull), sonra yeniden hazırla." >&2; exit 1; }

# Where the changes are counted from, and why (shown in the dashboard): given
# here, the package prepared before, the current test build, or none at all.
PREVIOUS="${2:-}"
SOURCE=given
if [[ -z "$PREVIOUS" && -f "$CURRENT" ]]; then
  # Preparing the same package again keeps what it was compared with.
  read -r PREVIOUS SOURCE <<<"$(node -e '
    const p = JSON.parse(require("fs").readFileSync(process.argv[1], "utf8"));
    const same = p.commit.full === process.argv[2];
    console.log(same ? `${p.previous.full} ${p.previousSource ?? "package"}` : `${p.commit.full} package`);
  ' "$CURRENT" "$NEW")"
fi
if [[ -z "$PREVIOUS" ]]; then
  PREVIOUS="$(sed -n 's/^requested=//p' "$ROOT/build/ios-sim/test/build-info.txt" 2>/dev/null)"
  SOURCE=build
fi
[[ -n "$PREVIOUS" ]] || SOURCE=none
BASE="${PREVIOUS:-$NEW}"
PREVIOUS="$(resolve "$BASE")" || { echo "Önceki paket ($BASE) uygulama deposunda yok." >&2; exit 1; }

node "$ROOT/scripts/affected-areas.mjs" "$PREVIOUS" "$NEW" --json >"$CURRENT.tmp"
mv "$CURRENT.tmp" "$CURRENT"
update requested "$(node -e 'console.log(JSON.stringify(process.argv[1]))' "$1")"
# The dashboard tells a step still in progress from one a stopped run left behind by this pid.
update pid "$$"
update previousSource "\"$SOURCE\""
update preparedAt "\"$(date '+%Y-%m-%d %H:%M')\""
update build '{"status":"pending"}'
update smoke '{"status":"pending"}'
node "$ROOT/scripts/affected-areas.mjs" "$PREVIOUS" "$NEW"

echo "== 2/3 Test paketi derleniyor"
BUILT="$(sed -n 's/^commit=//p' "$ROOT/build/ios-sim/test/build-info.txt" 2>/dev/null)"
if [[ -n "$BUILT" && "$NEW" == "$BUILT"* ]]; then
  echo "Test paketi zaten ${NEW:0:8}; yeniden derlenmiyor."
  update build '{"status":"skipped"}'
else
  update build '{"status":"running"}'
  if ! "$ROOT/scripts/build-ios-sim.sh" test "$NEW"; then
    update build '{"status":"failed"}'
    exit 1
  fi
  update build "{\"status\":\"done\",\"at\":\"$(date '+%Y-%m-%d %H:%M')\"}"
fi

echo "== 3/3 Smoke"
update smoke '{"status":"running"}'
set +e
"$ROOT/scripts/run-ios-tests.sh" test smoke 2>&1 | tee "$DIR/smoke.log"
status="${PIPESTATUS[0]}"
set -e
REPORT="$(sed -n 's#^Report: .*/reports/##p' "$DIR/smoke.log" | tail -1)"
if [[ "$status" -eq 0 ]]; then result=passed; else result=failed; fi
update smoke "{\"status\":\"$result\",\"report\":\"$REPORT\"}"
exit "$status"
