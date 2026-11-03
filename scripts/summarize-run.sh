#!/usr/bin/env bash
# Writes a short Turkish summary (summary.md) of one test run, from Maestro's
# console output (maestro.log) and the build info in the run directory.
#
# Usage: scripts/summarize-run.sh <run-dir> <env> <tag or flow file name>
set -euo pipefail

RUN_DIR="$1"
ENV_NAME="$2"
TAG="$3"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
LOG="$RUN_DIR/maestro.log"
info() { sed -n "s/^$1=//p" "$RUN_DIR/build-info.txt"; }
# "messaging,profile" -> "Mesajlar, Uzman profili" from the table in docs/areas.md;
# fails unless every part is an area.
area_names() {
  local key name names=""
  for key in ${1//,/ }; do
    name="$(sed -n "s/^| \([^|]*\) | \`$key\` |.*/\1/p" "$ROOT/docs/areas.md")"
    [[ -n "$name" ]] || return 1
    names="${names:+$names, }$name"
  done
  printf '%s' "$names"
}

case "$ENV_NAME" in
  test) ENV_LABEL="test (apiv3.medifinder.com)" ;;
  prod) ENV_LABEL="canlı (api.medifinder.com)" ;;
  *) ENV_LABEL="$ENV_NAME" ;;
esac

PASSED="$(grep -c '^\[Passed\]' "$LOG" || true)"
FAILED="$(grep -c '^\[Failed\]' "$LOG" || true)"
TOTAL=$((PASSED + FAILED))
DURATION="$(sed -nE 's/^.*Flows? Passed in (.*)$/\1/p' "$LOG" | tail -1)"
FAILED_TITLE="Kalan testler"
PASSED_TITLE="Geçen testler"
if [[ "$TOTAL" -eq 0 ]]; then
  RESULT="Hiçbir test çalışmadı; ayrıntı maestro.log dosyasında"
elif [[ "$TAG" == "known-bug" ]]; then
  # Known-bug flows check the correct behaviour: a failure means the bug is
  # still there, a pass that it looks fixed: its tag becomes regression.
  FAILED_TITLE="Hâlâ var olan hatalar"
  PASSED_TITLE="Düzelmiş görünen hatalar (testin known-bug etiketini regression yapın)"
  if [[ "$PASSED" -eq 0 ]]; then
    RESULT="$FAILED/$TOTAL hata hâlâ var"
  else
    RESULT="$PASSED/$TOTAL hata düzelmiş görünüyor ($FAILED hâlâ var)"
  fi
elif [[ "$FAILED" -eq 0 ]]; then
  RESULT="$PASSED/$TOTAL geçti${DURATION:+, $DURATION}"
else
  RESULT="$FAILED/$TOTAL KALDI ($PASSED geçti)"
fi

# Maestro's English failure reasons, in Turkish.
translate() {
  sed -E \
    -e 's/^Assertion is false: (.*) is visible$/Ekranda beklenen öğe yok: \1/' \
    -e 's/^Assertion is false: (.*) is not visible$/Ekranda olmaması gereken öğe var: \1/' \
    -e 's/^Assertion is false: false is true$/Testin hata koşulu görüldü (adımı panelde, testin ayrıntısında)/' \
    -e 's/^Element not found: Text matching regex: (.*)$/Dokunulacak öğe bulunamadı: "\1"/' \
    -e 's/^Element not found: (.*)$/Öğe bulunamadı: \1/'
}

{
  echo "# Test özeti: $(basename "$RUN_DIR")"
  echo
  echo "| | |"
  echo "|---|---|"
  echo "| Sonuç | **$RESULT** |"
  echo "| Ortam | $ENV_LABEL |"
  if [[ "$TAG" == *.yaml ]]; then
    echo "| Test | \`$TAG\` |"
  elif [[ "$TAG" =~ ^plan-([0-9a-f]{8})-([0-9a-f]{8})$ ]]; then
    echo "| Test planı | \`${BASH_REMATCH[1]}\` → \`${BASH_REMATCH[2]}\` (docs/test-plans/${TAG#plan-}/) |"
  elif names="$(area_names "$TAG")"; then
    echo "| Alanlar | $names |"
  else
    echo "| Test grubu | $TAG |"
  fi
  if [[ -n "$(info source)" ]]; then
    # The app already on an Android phone or the iPhone (TestFlight): no
    # commit, its source instead.
    where="telefondaki uygulama"
    [[ "$(info source)" != TestFlight ]] || where="iPhone'daki uygulama"
    echo "| Paket | $(info version), $where ($(info source)), $(info device) |"
  else
    echo "| Paket | $(info version) commit \`$(info commit)\` ($(info commit_date)), $(info xcode)$(info gradle) |"
  fi
  [[ "${REPEAT:-1}" -le 1 ]] || echo "| Tekrar | $REPEAT kez arka arkaya, cihaz bir kez hazırlandı |"
  if compgen -G "$RUN_DIR/iphone-*/report.json" >/dev/null; then
    # maestro-runner's own report per repetition (run-ios-tests.sh on the iPhone).
    echo "| Rapor | \`report.html\`: her tekrarın raporuna bağlantı; ekran görüntüleri \`iphone-NN/\` klasörlerinde |"
  else
    echo "| Rapor | \`report.html\`; ekran görüntüleri \`artifacts/\` klasöründe |"
  fi
  if [[ "$FAILED" -gt 0 ]]; then
    echo
    echo "## $FAILED_TITLE"
    echo
    echo "| Test | Süre | Neden |"
    echo "|---|---|---|"
    sed -nE 's/^\[Failed\] (.*) \(([0-9hms ]+)\) \((.*)\)$/\1|\2|\3/p' "$LOG" |
      while IFS='|' read -r name took reason; do
        echo "| $name | $took | $(printf '%s\n' "$reason" | translate) |"
      done
  fi
  if [[ "$PASSED" -gt 0 ]]; then
    echo
    echo "## $PASSED_TITLE"
    echo
    sed -nE 's/^\[Passed\] (.*) \(([0-9hms ]+)\)$/- \1 (\2)/p' "$LOG"
  fi
} >"$RUN_DIR/summary.md"
