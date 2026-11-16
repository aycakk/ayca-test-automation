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
# "messaging,profile" -> "Mesajlar, Uzman profili", the areas of the project in
# use (PROJECT; projects/<id>/project.json); fails unless every part is an area.
area_names() {
  ROOT="$ROOT" node --input-type=module -e '
    const { areaNames, projectOf } = await import(`${process.env.ROOT}/scripts/lib/projects.mjs`);
    const names = areaNames(projectOf(process.env.ROOT));
    const keys = process.argv[1].split(",");
    if (!keys.every(key => names[key])) process.exit(1);
    process.stdout.write(keys.map(key => names[key]).join(", "));
  ' "$1"
}
# The project's test plans folder, relative to the repo.
plans_rel() { ROOT="$ROOT" node --input-type=module -e 'const { projectDir, projectOf } = await import(`${process.env.ROOT}/scripts/lib/projects.mjs`); const path = await import("node:path"); process.stdout.write(path.relative(process.env.ROOT, projectDir(process.env.ROOT, projectOf(process.env.ROOT), "plans")))'; }
# The project's backends (projects/<id>/project.json).
backend_of() { ROOT="$ROOT" node --input-type=module -e 'const { projectOf } = await import(`${process.env.ROOT}/scripts/lib/projects.mjs`); process.stdout.write(projectOf(process.env.ROOT).backends?.[process.argv[1]] ?? "?")' "$1"; }

case "$ENV_NAME" in
  test) ENV_LABEL="test ($(backend_of test))" ;;
  prod) ENV_LABEL="canlı ($(backend_of prod))" ;;
  *) ENV_LABEL="$ENV_NAME" ;;
esac

# The run's results: Maestro's [Passed] and [Failed] lines, without the
# failures of the flows run again after Maestro lost its driver on the device
# (scripts/lib/rerun.mjs; run-ios-tests.sh writes a [Yeniden] line for each).
RESULTS="$(node "$ROOT/scripts/lib/rerun.mjs" results "$LOG" 2>/dev/null || grep -E '^\[(Passed|Failed)\]' "$LOG" || true)"
RERUN="$(grep -c '^\[Yeniden\]' "$LOG" || true)"
PASSED="$(grep -c '^\[Passed\]' <<<"$RESULTS" || true)"
# The app's crashes and the device going away (scripts/lib/crashes.mjs, which
# run-ios-tests.sh runs first): apart from failed steps, with their own section.
CRASHES="$(node "$ROOT/scripts/lib/crashes.mjs" count "$RUN_DIR" 2>/dev/null || echo 0)"
FAILED="$(grep -c '^\[Failed\]' <<<"$RESULTS" || true)"
TOTAL=$((PASSED + FAILED))
# After a rerun the last "Passed in" is the time of the rerun alone.
DURATION=""
[[ "$RERUN" -gt 0 ]] || DURATION="$(sed -nE 's/^.*Flows? Passed in (.*)$/\1/p' "$LOG" | tail -1)"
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
    echo "| Test planı | \`${BASH_REMATCH[1]}\` → \`${BASH_REMATCH[2]}\` ($(plans_rel)/${TAG#plan-}/) |"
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
  [[ "$CRASHES" -eq 0 ]] || echo "| Çökme | **$CRASHES**: test kalmalarından ayrı, aşağıda |"
  [[ "$RERUN" -eq 0 ]] || echo "| Yeniden koşu | **$RERUN** test: Maestro'nun test sürücüsü cihazda koptu, bu testler yeni bir oturumda bir kez daha koşuldu; sonuçları o koşudan, ayrıntı aşağıda |"
  if compgen -G "$RUN_DIR/iphone-*/report.json" >/dev/null; then
    # maestro-runner's own report per repetition (run-ios-tests.sh on the iPhone).
    echo "| Rapor | \`report.html\`: testlerin sonuçları; adımlar ve ekran görüntüleri her tekrarın iPhone raporunda (\`iphone-NN/report.html\`) |"
  else
    echo "| Rapor | \`report.html\`: her testin adımları ve ekran görüntüleri; Maestro'nun teknik raporu \`maestro-report.html\` |"
  fi
  if [[ "$FAILED" -gt 0 ]]; then
    echo
    echo "## $FAILED_TITLE"
    echo
    echo "| Test | Süre | Neden |"
    echo "|---|---|---|"
    # Maestro writes no reason when the device or its driver went away mid-run.
    sed -nE -e 's/^\[Failed\] (.*) \(([0-9hms ]+)\) \((.*)\)$/\1|\2|\3/p' -e 't' -e 's/^\[Failed\] (.*) \(([0-9hms ]+)\)$/\1|\2|/p' <<<"$RESULTS" |
      while IFS='|' read -r name took reason; do
        if [[ -z "$reason" ]]; then
          echo "| $name | $took | Maestro neden yazmadı: cihaz ya da test sürücüsü koptuysa \"Çökmeler\"de, yoksa maestro.log'da |"
        else
          echo "| $name | $took | $(printf '%s\n' "$reason" | translate) |"
        fi
      done
  fi
  # Prints nothing when nothing crashed; the simulator's own crashes come as a note.
  node "$ROOT/scripts/lib/crashes.mjs" markdown "$RUN_DIR" 2>/dev/null || true
  # The flows run again after Maestro lost its driver, each with its new result.
  node "$ROOT/scripts/lib/rerun.mjs" markdown "$LOG" 2>/dev/null || true
  if [[ "$PASSED" -gt 0 ]]; then
    echo
    echo "## $PASSED_TITLE"
    echo
    sed -nE 's/^\[Passed\] (.*) \(([0-9hms ]+)\)$/- \1 (\2)/p' <<<"$RESULTS"
  fi
} >"$RUN_DIR/summary.md"

# A run made while /automate-case writes a flow is one of its tries, which the
# dashboard lists under the case (scripts/automation.mjs attempt).
if [[ -n "${AUTOMATION_CASE:-}${MF_AUTOMATION_CASES:-}" ]]; then
  node "$ROOT/scripts/automation.mjs" attempt "$RUN_DIR" >/dev/null 2>&1 || true
fi
