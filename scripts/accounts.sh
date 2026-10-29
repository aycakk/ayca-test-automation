#!/usr/bin/env bash
# The test accounts for signed-in flows live in the gitignored .env at the
# project root, never in a tracked file. Each role has
#   MAESTRO_<ROLE>_EMAIL, MAESTRO_<ROLE>_PASSWORD and, optionally,
#   MAESTRO_<ROLE>_USERNAME (the account's public username)
# with the role in upper case and "-" as "_" (MAESTRO_PROVIDER_ADMIN_EMAIL).
# The run script passes them to Maestro, which reads MAESTRO_* variables by
# itself; .env.example lists the keys.
#
# Usage: scripts/accounts.sh list     shows which roles have an account (no values)
#        scripts/accounts.sh export   prints export lines for the roles that have one
# Roles: patient, practitioner, provider-admin, provider-member
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
ENV_FILE="$ROOT/.env"
ROLES="patient practitioner provider-admin provider-member"

var_of() { printf 'MAESTRO_%s_%s' "$(printf '%s' "$1" | tr 'a-z-' 'A-Z_')" "$2"; }

# value <key>: the key's value in .env, without surrounding quotes.
value() {
  [[ -f "$ENV_FILE" ]] || return 0
  sed -n "s/^$1=//p" "$ENV_FILE" | tail -1 | sed -E "s/^['\"](.*)['\"]\$/\1/"
}

case "${1:-}" in
  list)
    for role in $ROLES; do
      if [[ -n "$(value "$(var_of "$role" PASSWORD)")" && -n "$(value "$(var_of "$role" EMAIL)")" ]]; then
        username="$(value "$(var_of "$role" USERNAME)")"
        echo "$role: var${username:+ (kullanıcı adı kayıtlı)}"
      else
        echo "$role: yok"
      fi
    done
    ;;
  export)
    for role in $ROLES; do
      password="$(value "$(var_of "$role" PASSWORD)")"
      email="$(value "$(var_of "$role" EMAIL)")"
      [[ -n "$password" && -n "$email" ]] || continue
      printf 'export %s=%q\n' "$(var_of "$role" EMAIL)" "$email"
      printf 'export %s=%q\n' "$(var_of "$role" PASSWORD)" "$password"
      username="$(value "$(var_of "$role" USERNAME)")"
      [[ -z "$username" ]] || printf 'export %s=%q\n' "$(var_of "$role" USERNAME)" "$username"
    done
    ;;
  set | username | move | copy | remove)
    echo "Hesaplar artık .env dosyasında: $ENV_FILE" >&2
    echo "Anahtarlar .env.example'da; dosyayı bir metin düzenleyicide aç ve $(var_of "${2:-patient}" EMAIL) / $(var_of "${2:-patient}" PASSWORD) satırlarını doldur." >&2
    exit 1
    ;;
  *)
    sed -n '2,13p' "$0" >&2
    exit 1
    ;;
esac
