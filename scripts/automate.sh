#!/usr/bin/env bash
# Automates written cases without the chat: the dashboard's "Claude ile
# otomatikleştir" runs the /automate-case skill here in Claude Code
# non-interactively (scripts/claude.sh). Claude reports each case's steps to
# build/automation-progress.json (scripts/automation.mjs), which the dashboard
# shows. Nobody can answer it meanwhile, so a question it would ask in the chat
# (an account to create, a yes before writing data others can see, an e-mailed
# code) is recorded there for the tester and the case waits; its final message,
# a Turkish report, ends this script's output. It never commits.
#
# Permissions: auto mode (Claude Code's safety check approves each step), and
# whatever would still need a person's yes is refused instead of waiting.
#
# Usage: scripts/automate.sh TC-<AREA>-<n> [TC-<AREA>-<n>…]
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
[[ $# -gt 0 ]] || { sed -n '14p' "$0" >&2; exit 1; }
for id in "$@"; do
  [[ "$id" =~ ^TC-[A-Z]+(-[A-Z]+)*-[0-9]+(-[0-9]+)?$ ]] || { echo "Geçersiz senaryo kimliği: $id" >&2; exit 1; }
done

CLAUDE="$ROOT/scripts/claude.sh"
"$CLAUDE" --path >/dev/null
if [[ "$("$CLAUDE" auth status 2>/dev/null || true)" != *'"loggedIn": true'* ]]; then
  echo "Claude Code'da oturum açık değil. Terminal'de bir kez şunu çalıştır, tarayıcıda Claude hesabınla gir: scripts/claude.sh auth login" >&2
  exit 1
fi

node scripts/automation.mjs start "$@" --by panel
trap 'node "$ROOT/scripts/automation.mjs" end >/dev/null 2>&1 || true' EXIT
echo "Claude otomatikleştiriyor: $*"

HEADLESS="$(cat <<'EOF'
You were started by the test dashboard (scripts/automate.sh), not from a chat, for the project in PROJECT (scripts/lib/projects.mjs info prints its folders): nobody reads or answers you until you finish, and your final message is shown on the dashboard.
Follow the automate-case skill for the ids given. Wherever it says to ask the tester (an account to create, a yes before writing data other people can see, an e-mailed code, closing Maestro Studio or an MCP that holds the device), do not wait: record the question with node scripts/automation.mjs ask <TC-id> "<the question, in Turkish>" and go on with the next id.
Never commit, push or rewrite git history, and never modify the app's source repository (the project's repo: APP_REPO, DC_REPO, SW_REPO): only read it with git show.
End with a short report in Turkish, one line per id: its flow and runs, or what it waits for.
EOF
)"

# Every test run Claude makes reports itself as a try of the case on a step
# (scripts/summarize-run.sh), so the dashboard shows the tries as they happen.
export MF_AUTOMATION_CASES="$*"

"$CLAUDE" -p "/automate-case $*" \
  --permission-mode auto \
  --permission-prompts none \
  --append-system-prompt "$HEADLESS" \
  --disallowedTools "Bash(git commit:*)" "Bash(git push:*)" "Bash(git reset:*)" "Bash(git rebase:*)" "Bash(git checkout:*)" "Bash(git clean:*)"
