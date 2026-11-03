#!/usr/bin/env bash
# Claude Code's command line for this project's tools: CLAUDE_BIN (environment
# or .env), else `claude` on PATH, else the newest one the Claude desktop app
# keeps in ~/Library/Application Support/Claude/claude-code/. The dashboard's
# automations run through it (scripts/automate.sh). It has its own sign-in,
# apart from the desktop app's, made once in the Terminal:
#   scripts/claude.sh auth login
#
# Usage: scripts/claude.sh <claude arguments…>
#        scripts/claude.sh --path   prints the program it runs
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
source "$ROOT/scripts/lib/platform.sh"

bin="${CLAUDE_BIN:-$(env_value CLAUDE_BIN)}"
bin="${bin/#\~/$HOME}"
[[ -n "$bin" ]] || bin="$(command -v claude || true)"
if [[ -z "$bin" ]]; then
  # Version folders sort as versions (2.1.295 before 2.1.309).
  bin="$(ls -d "$HOME/Library/Application Support/Claude/claude-code"/*/*/claude.app/Contents/MacOS/claude 2>/dev/null | sort -V | tail -1 || true)"
fi
[[ -n "$bin" && -x "$bin" ]] || {
  echo "Claude Code bulunamadı: Claude masaüstü uygulamasında Code sekmesini bir kez aç ya da .env'e CLAUDE_BIN yaz." >&2
  exit 127
}
if [[ "${1:-}" == --path ]]; then
  echo "$bin"
  exit 0
fi
exec "$bin" "$@"
