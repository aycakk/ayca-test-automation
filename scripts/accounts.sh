#!/usr/bin/env bash
# The test accounts for signed-in flows, per backend (test = apiv3, prod =
# api) and role, live outside the repo in ~/.config/mf-qa/accounts.json
# (ACCOUNTS_FILE in .env moves it), which only its owner can read; the
# dashboard's Hesaplar page adds, changes and removes them, and
# scripts/lib/accounts.mjs keeps the rules. A run gets each role's account as
#   MAESTRO_<ROLE>_EMAIL, MAESTRO_<ROLE>_PASSWORD and, when saved, MAESTRO_<ROLE>_USERNAME
# with the role in upper case and "-" as "_" (MAESTRO_PROVIDER_ADMIN_EMAIL);
# Maestro reads MAESTRO_* variables by itself. ACCOUNTS=<role>=<id>,… is the
# run form's choice; a role without one gets its first (default) account.
#
# Usage: scripts/accounts.sh list <test|prod>     which roles have an account (no values)
#        scripts/accounts.sh export <test|prod>   export lines for each role's account
# Roles: patient, practitioner, provider-admin, provider-member
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"

case "${1:-}:${2:-}" in
  list:test | list:prod | export:test | export:prod)
    exec node "$ROOT/scripts/lib/accounts.mjs" "$1" "$2"
    ;;
  *)
    sed -n '2,14p' "$0" >&2
    exit 1
    ;;
esac
