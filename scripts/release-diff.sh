#!/usr/bin/env bash
# Prints the raw facts about what changed in mf-mobile between two commits:
# commits, changed areas, screens, routes, API paths, Turkish UI texts,
# dependencies and native settings. Values of env files and Info.plist keys are
# never printed. Input for the test-plan skill (.claude/skills/test-plan).
#
# Usage: scripts/release-diff.sh <old-commit> <new-commit>
set -euo pipefail

[[ $# -eq 2 ]] || { echo "Usage: $0 <old-commit> <new-commit>" >&2; exit 1; }
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
source "$ROOT/scripts/lib/platform.sh"
g() { git -C "$APP_REPO" "$@"; }
OLD="$(g rev-parse --verify --quiet "$1^{commit}")" || { echo "Unknown commit: $1" >&2; exit 1; }
NEW="$(g rev-parse --verify --quiet "$2^{commit}")" || { echo "Unknown commit: $2" >&2; exit 1; }
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

# Writes a file as it was at a commit into $TMP (empty if it did not exist then).
snapshot() { g show "$1:$2" >"$TMP/$3" 2>/dev/null || : >"$TMP/$3"; }

echo "# mf-mobile changes: ${OLD:0:8} -> ${NEW:0:8}"
echo
g log -1 --date=format:'%Y-%m-%d %H:%M' --format='- Old: %h, %ad, %s' "$OLD"
g log -1 --date=format:'%Y-%m-%d %H:%M' --format='- New: %h, %ad, %s' "$NEW"
if g merge-base --is-ancestor "$OLD" "$NEW"; then
  echo "- The old commit is an ancestor of the new one."
else
  echo "- WARNING: the old commit is not an ancestor of the new one, so the commit list below misses work that exists only on the old side."
fi
echo "- Commits: $(g rev-list --count --no-merges "$OLD..$NEW") (+$(g rev-list --count --merges "$OLD..$NEW") merges), authors: $(g shortlog -sn --no-merges "$OLD..$NEW" </dev/null | wc -l | tr -d ' ')"
echo "- Diff:$(g diff --shortstat "$OLD" "$NEW")"

echo
echo "## Commits"
g log --no-merges --date=short --format='- %h %ad %an: %s' "$OLD..$NEW"

echo
echo "## Changed areas (files, +lines/-lines)"
g diff --numstat "$OLD" "$NEW" | awk -F'\t' '
  {
    p = $3; n = split(p, s, "/")
    if (p ~ /^src\/app\/screens\//) a = "screens/" s[4]
    else if (p ~ /^src\/components\//) a = "components/" s[3]
    else if (p ~ /^src\/services\/api\//) a = "api/" s[4]
    else if (p ~ /^src\/app\/navigation\//) a = "navigation"
    else if (p ~ /^src\/[^\/]+\//) a = s[2]
    else if (p ~ /^(ios|android|docs|scripts|patches)\//) a = s[1]
    else if (p ~ /^(package\.json|yarn\.lock)$/) a = "dependencies"
    else a = p
    files[a]++; add[a] += ($1 == "-" ? 0 : $1); del[a] += ($2 == "-" ? 0 : $2)
  }
  END { for (a in files) printf "%d\t%s\t+%d/-%d\n", files[a], a, add[a], del[a] }' |
  sort -rn | awk -F'\t' '{ printf "- %s: %s files, %s\n", $2, $1, $3 }'

echo
echo "## Screens, navigation and services added (A), deleted (D) or renamed (R)"
g diff --name-status -M --diff-filter=ADR "$OLD" "$NEW" -- src/app/screens src/app/navigation src/services |
  sed 's/^/- /'

echo
echo "## Navigation routes added (+) or removed (-)"
g diff -U0 "$OLD" "$NEW" -- src/app/navigation | awk '
  /^[+-][^+-]/ && match($0, /name="[A-Za-z0-9_]+"/) {
    route = substr($0, RSTART + 6, RLENGTH - 7); seen[route] = seen[route] substr($0, 1, 1)
  }
  END { for (r in seen) { s = seen[r]; if (s !~ /-/) print "+ " r; else if (s !~ /\+/) print "- " r } }' | sort

echo
echo "## API paths in service code added (+) or removed (-)"
g diff -U0 "$OLD" "$NEW" -- src/services | awk '
  /^[+-][^+-]/ {
    sign = substr($0, 1, 1); line = $0
    while (match(line, /["'\''`]\/[A-Za-z0-9_.\/{}$:-]+["'\''`]/)) {
      path = substr(line, RSTART + 1, RLENGTH - 2); seen[path] = seen[path] sign; line = substr(line, RSTART + RLENGTH)
    }
  }
  END { for (p in seen) { s = seen[p]; if (s !~ /-/) print "+ " p; else if (s !~ /\+/) print "- " p } }' | sort

echo
echo "## Turkish UI texts (src/i18n/tr.json)"
snapshot "$OLD" src/i18n/tr.json old-tr.json
snapshot "$NEW" src/i18n/tr.json new-tr.json
node -e '
const fs = require("fs");
const load = f => { const t = fs.readFileSync(f, "utf8"); return t ? JSON.parse(t) : {}; };
const flat = (o, p = "", out = {}) => {
  for (const [k, v] of Object.entries(o)) {
    const key = p ? p + "." + k : k;
    if (v && typeof v === "object") flat(v, key, out); else out[key] = String(v);
  }
  return out;
};
const a = flat(load(process.argv[1])), b = flat(load(process.argv[2]));
const short = s => JSON.stringify(s.length > 90 ? s.slice(0, 90) + "…" : s);
const added = Object.keys(b).filter(k => !(k in a));
const removed = Object.keys(a).filter(k => !(k in b));
const changed = Object.keys(b).filter(k => k in a && a[k] !== b[k]);
console.log(`- ${added.length} added, ${removed.length} removed, ${changed.length} changed`);
added.slice(0, 250).forEach(k => console.log(`+ ${k}: ${short(b[k])}`));
if (added.length > 250) console.log(`+ … ${added.length - 250} more`);
removed.slice(0, 100).forEach(k => console.log(`- ${k}`));
if (removed.length > 100) console.log(`- … ${removed.length - 100} more`);
changed.slice(0, 100).forEach(k => console.log(`~ ${k}: ${short(a[k])} -> ${short(b[k])}`));
if (changed.length > 100) console.log(`~ … ${changed.length - 100} more`);
' "$TMP/old-tr.json" "$TMP/new-tr.json"

echo
echo "## Dependencies (package.json)"
snapshot "$OLD" package.json old-package.json
snapshot "$NEW" package.json new-package.json
node -e '
const fs = require("fs");
const deps = f => { const t = fs.readFileSync(f, "utf8"); const p = t ? JSON.parse(t) : {}; return { ...p.dependencies, ...p.devDependencies }; };
const a = deps(process.argv[1]), b = deps(process.argv[2]);
const lines = [];
for (const k of Object.keys(b)) if (!(k in a)) lines.push(`+ ${k} ${b[k]}`); else if (a[k] !== b[k]) lines.push(`~ ${k} ${a[k]} -> ${b[k]}`);
for (const k of Object.keys(a)) if (!(k in b)) lines.push(`- ${k} ${a[k]}`);
console.log(lines.length ? lines.sort().join("\n") : "- no changes");
' "$TMP/old-package.json" "$TMP/new-package.json"

echo
echo "## Native and app config files"
g diff --name-status "$OLD" "$NEW" -- ios android app.json app.config.js eas.json | sed 's/^/- /'

echo
echo "## Info.plist keys (names only)"
snapshot "$OLD" ios/MediFinder/Info.plist old-info.plist
snapshot "$NEW" ios/MediFinder/Info.plist new-info.plist
for f in old-info new-info; do
  if [[ -s "$TMP/$f.plist" ]]; then plutil -convert json -o "$TMP/$f.json" "$TMP/$f.plist"; else echo "{}" >"$TMP/$f.json"; fi
done
node -e '
const fs = require("fs");
const a = JSON.parse(fs.readFileSync(process.argv[1], "utf8")), b = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const lines = [];
for (const k of Object.keys(b)) if (!(k in a)) lines.push(`+ ${k}`); else if (JSON.stringify(a[k]) !== JSON.stringify(b[k])) lines.push(`~ ${k} (value changed)`);
for (const k of Object.keys(a)) if (!(k in b)) lines.push(`- ${k}`);
console.log(lines.length ? lines.sort().join("\n") : "- no changes");
' "$TMP/old-info.json" "$TMP/new-info.json"

echo
echo "## Env files (names only)"
for env in .env .env.prod; do
  snapshot "$OLD" "$env" old-env
  snapshot "$NEW" "$env" new-env
  node -e '
const fs = require("fs");
const parse = f => Object.fromEntries(fs.readFileSync(f, "utf8").split("\n").filter(l => /^[A-Za-z_][A-Za-z0-9_]*=/.test(l)).map(l => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]));
const a = parse(process.argv[1]), b = parse(process.argv[2]);
const lines = [];
for (const k of Object.keys(b)) if (!(k in a)) lines.push(`+ ${k}`); else if (a[k] !== b[k]) lines.push(`~ ${k} (value changed)`);
for (const k of Object.keys(a)) if (!(k in b)) lines.push(`- ${k}`);
console.log(`- ${process.argv[3]}: ` + (lines.length ? lines.sort().join(", ") : "no changes"));
' "$TMP/old-env" "$TMP/new-env" "$env"
done
