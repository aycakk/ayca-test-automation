#!/usr/bin/env bash
# Checks that the API endpoints the app calls exist on the test and prod
# backends. The classic failure is an app release that calls an endpoint the
# production backend does not serve yet.
#
# Endpoints come from the app's service code at a commit. Each one is probed with
# an OPTIONS request without a token, which never runs the endpoint's logic:
# 404 means the route is missing; 2xx, 400, 401, 403 and 405 mean it exists.
#
# Usage: scripts/api-readiness.sh [commit]   (default: the commit of the test package in use)
# Output: reports/<date>_<time>-api-readiness/ with summary.md and results.tsv
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
# Read-only git commands (show, archive) on the app repo; its working copy is not touched.
source "$ROOT/scripts/lib/platform.sh"
SRC="$APP_REPO"
INFO="$IN_USE_DIR/test/build-info.txt"
COMMIT="${1:-$(sed -n 's/^commit_full=//p' "$INFO" 2>/dev/null)}"
[[ -n "$COMMIT" ]] || COMMIT="$(sed -n 's/^requested=//p' "$INFO" 2>/dev/null)"
# No test package with a commit (e.g. Android with the phone's own app): the
# code checked out in the app repo.
[[ -n "$COMMIT" ]] || COMMIT=HEAD
COMMIT="$(git -C "$SRC" rev-parse --verify "$COMMIT^{commit}")"
RUN_DIR="$ROOT/reports/$(date '+%Y-%m-%d_%H%M')-api-readiness"
mkdir -p "$RUN_DIR"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

# Backends as the built commit configures them (addresses only; no other values).
api_url() { git -C "$SRC" show "$COMMIT:$1" | sed -n 's/^API_URL=//p' | tr -d '"' | sed 's#/*$##'; }
TEST_BASE="$(api_url .env)"
PROD_BASE="$(api_url .env.prod)"

# Endpoints called through the app's API client, with ${...} parts replaced by 0.
git -C "$SRC" archive "$COMMIT" src | tar -x -C "$TMP"
node -e '
const fs = require("fs"), path = require("path");
const found = new Map();
const add = (p, method, file) => {
  p = p.replace(/\$\{[^}]*\}/g, "0").replace(/\?.*$/, "");
  if (!p.startsWith("/") || p.startsWith("//")) return;
  const e = found.get(p) || { methods: new Set(), file };
  e.methods.add(method); found.set(p, e);
};
(function walk(dir) {
  for (const name of fs.readdirSync(dir)) {
    const f = path.join(dir, name);
    if (fs.statSync(f).isDirectory()) { if (!/^__(tests|mocks)__$/.test(name)) walk(f); continue; }
    if (!/\.(ts|tsx|js)$/.test(name)) continue;
    const text = fs.readFileSync(f, "utf8"), rel = path.relative(process.argv[1], f);
    const call = /\b(?!externalClient)(\w*[cC]lient)\.(get|post|put|patch|delete)\s*(?:<[^()]*?>)?\(\s*([`'"'"'"])(\/[^`'"'"'"]*?)\3/gs;
    for (const m of text.matchAll(call)) add(m[4], m[2].toUpperCase(), rel);
    const absolute = /\$\{CONSTANTS\.API_URL\}(\/[^`'"'"'"]*?)[`'"'"'"]/g;
    for (const m of text.matchAll(absolute)) add(m[1], "?", rel);
  }
})(path.join(process.argv[1], "src"));
for (const [p, e] of [...found].sort()) console.log([p, [...e.methods].sort().join(","), e.file].join("\t"));
' "$TMP" >"$TMP/endpoints.tsv"

classify() {
  case "$1" in
    2??|400|401|403|405|415|422) echo "var" ;;
    404) echo "yok" ;;
    3??) echo "yönlendirme" ;;
    429) echo "hız sınırı" ;;
    5??) echo "sunucu hatası" ;;
    000) echo "ulaşılamadı" ;;
    *) echo "diğer" ;;
  esac
}
probe() {
  curl -s -o /dev/null -w '%{http_code}' -X OPTIONS -m 10 -A "MediFinder-QA-readiness-check" "$1" || true
}

: >"$RUN_DIR/results.tsv"
while IFS=$'\t' read -r endpoint methods file; do
  test_code="$(probe "$TEST_BASE$endpoint")"
  prod_code="$(probe "$PROD_BASE$endpoint")"
  printf '%s\t%s\t%s\t%s\t%s\t%s\t%s\n' "$endpoint" "$methods" "$test_code" "$(classify "$test_code")" \
    "$prod_code" "$(classify "$prod_code")" "$file" >>"$RUN_DIR/results.tsv"
  sleep 0.05
done <"$TMP/endpoints.tsv"

TOTAL="$(wc -l <"$RUN_DIR/results.tsv" | tr -d ' ')"
section() { # <title> <awk condition>
  local rows
  rows="$(awk -F'\t' "$2"' { printf "| `%s` | %s | %s (%s) | %s (%s) | `%s` |\n", $1, $2, $4, $3, $6, $5, $7 }' "$RUN_DIR/results.tsv")"
  [[ -n "$rows" ]] || return 0
  echo
  echo "## $1 ($(printf '%s\n' "$rows" | wc -l | tr -d ' '))"
  echo
  echo "| Uç | Yöntem | Test | Canlı | Kaynak |"
  echo "|---|---|---|---|---|"
  printf '%s\n' "$rows"
}
count() { awk -F'\t' "$1"' { n++ } END { print n + 0 }' "$RUN_DIR/results.tsv"; }
# Paths with an id placeholder (/0/) may answer 404 only because record 0 does not exist.
BOTH_PLAIN='$4 == "yok" && $6 == "yok" && $1 !~ /\/0(\/|$)/'
BOTH_ID='$4 == "yok" && $6 == "yok" && $1 ~ /\/0(\/|$)/'
MISSING_PROD="$(count '$6 == "yok" && $4 != "yok"')"
MISSING_TEST="$(count '$4 == "yok" && $6 != "yok"')"
MISSING_BOTH="$(count "$BOTH_PLAIN")"
MISSING_BOTH_ID="$(count "$BOTH_ID")"
OTHER="$(count '($4 != "var" && $4 != "yok") || ($6 != "var" && $6 != "yok")')"
if [[ $((MISSING_PROD + MISSING_TEST + MISSING_BOTH + MISSING_BOTH_ID + OTHER)) -eq 0 ]]; then
  RESULT="$TOTAL uç iki sunucuda da var"
else
  RESULT="$TOTAL uç; canlıda eksik $MISSING_PROD, testte eksik $MISSING_TEST, ikisinde eksik $MISSING_BOTH (+$MISSING_BOTH_ID kimlikli yol), belirsiz $OTHER"
fi

{
  echo "# API hazırlık kontrolü: $(basename "$RUN_DIR")"
  echo
  echo "| | |"
  echo "|---|---|"
  echo "| Sonuç | **$RESULT** |"
  echo "| Kod | commit \`${COMMIT:0:8}\` (uygulamanın servis kodundan çıkarılan uçlar) |"
  echo "| Test sunucusu | $TEST_BASE |"
  echo "| Canlı sunucu | $PROD_BASE |"
  echo "| Yöntem | Her uca token'sız OPTIONS isteği; ucun kodu çalışmaz. 404 = uç yok; 2xx, 400, 401, 403, 405 = uç var. Yoldaki değişkenlerin yerine 0 kondu |"
  echo "| Kapsam | Servis kodunda doğrudan yazılan uçlar; adresi değişkenlerle kurulan çağrılar sayılmadı |"
  section "Canlıda olmayan uçlar (testte var): bu kodla yayına çıkılırsa bozulur" '$6 == "yok" && $4 != "yok"'
  section "İki sunucuda da olmayan uçlar: uygulama boşuna çağırıyor ya da özellik çalışmıyor olabilir" "$BOTH_PLAIN"
  section "Kimlik içeren yollarda 404: 0 numaralı kayıt olmadığı için de olabilir (doğrulanmalı)" "$BOTH_ID"
  section "Testte olmayan uçlar (canlıda var)" '$4 == "yok" && $6 != "yok"'
  section "Belirsiz yanıtlar (yönlendirme, sunucu hatası, ulaşılamadı)" '($4 != "var" && $4 != "yok") || ($6 != "var" && $6 != "yok")'
} >"$RUN_DIR/summary.md"
echo "Report: $RUN_DIR"
