#!/usr/bin/env bash
# Keeps the test accounts for signed-in flows in the macOS Keychain, never in
# this repo. The run script passes them to Maestro as MAESTRO_<ROLE>_EMAIL and
# MAESTRO_<ROLE>_PASSWORD (roles in upper case, "-" as "_"), and a role's
# public username, when saved, as MAESTRO_<ROLE>_USERNAME.
#
# Usage: scripts/accounts.sh set <role>      asks for the e-mail and the password (typed, not shown)
#        scripts/accounts.sh username <role> <username>  saves the account's public username
#        scripts/accounts.sh list            shows which roles have an account
#        scripts/accounts.sh move <from> <to>  moves an account to another role
#        scripts/accounts.sh copy <from> <to>  saves the same account for a second role too
#        scripts/accounts.sh remove <role>
# Roles: patient, practitioner, provider-admin, provider-member
set -euo pipefail

SERVICE="ayca-test-automation"
ROLES="patient practitioner provider-admin provider-member"

valid_role() { [[ " $ROLES " == *" $1 "* ]] || { echo "Unknown role: $1 (use one of: $ROLES)" >&2; exit 1; }; }

case "${1:-}" in
  set)
    role="${2:?role missing}"
    valid_role "$role"
    read -r -p "E-posta ($role): " email
    security add-generic-password -U -s "$SERVICE" -a "$role-email" -l "MediFinder test hesabı ($role, e-posta)" -w "$email"
    echo "Şifre ($role), iki kez sorulacak:"
    # -w as the last option makes security ask for the password itself, so it never appears in a command line.
    security add-generic-password -U -s "$SERVICE" -a "$role-password" -l "MediFinder test hesabı ($role, şifre)" -w
    echo "Kaydedildi: $role"
    ;;
  username)
    # Not a secret: the account's public username, for flows that look the
    # account up, e.g. the patient writing to the practitioner. Kept here so the
    # repo holds no tester's name.
    role="${2:?role missing}"
    name="${3:?username missing}"
    valid_role "$role"
    security add-generic-password -U -s "$SERVICE" -a "$role-username" -l "MediFinder test hesabı ($role, kullanıcı adı)" -w "$name"
    echo "Kaydedildi: $role kullanıcı adı"
    ;;
  list)
    for role in $ROLES; do
      if security find-generic-password -s "$SERVICE" -a "$role-password" >/dev/null 2>&1; then
        username="$(security find-generic-password -s "$SERVICE" -a "$role-username" -w 2>/dev/null || true)"
        echo "$role: var ($(security find-generic-password -s "$SERVICE" -a "$role-email" -w 2>/dev/null)${username:+, @$username})"
      else
        echo "$role: yok"
      fi
    done
    ;;
  move|copy)
    # move: for an account whose role changed, e.g. a patient whose practitioner
    # page was approved. copy: for an account that holds two roles, e.g. a
    # practitioner who also manages a clinic. The password never appears in a
    # command line: it goes through a pipe, which security reads once setsid
    # has taken away its terminal (with a terminal it would ask for it instead).
    from="${2:?role missing}"
    to="${3:?role missing}"
    valid_role "$from"
    valid_role "$to"
    password="$(security find-generic-password -s "$SERVICE" -a "$from-password" -w 2>/dev/null)" ||
      { echo "No account for $from" >&2; exit 1; }
    email="$(security find-generic-password -s "$SERVICE" -a "$from-email" -w)"
    security add-generic-password -U -s "$SERVICE" -a "$to-email" -l "MediFinder test hesabı ($to, e-posta)" -w "$email"
    printf '%s\n%s\n' "$password" "$password" |
      python3 -c 'import os, sys; os.setsid(); os.execvp(sys.argv[1], sys.argv[1:])' \
        security add-generic-password -U -s "$SERVICE" -a "$to-password" -l "MediFinder test hesabı ($to, şifre)" -w >/dev/null 2>&1
    [[ "$(security find-generic-password -s "$SERVICE" -a "$to-password" -w 2>/dev/null)" == "$password" ]] ||
      { echo "Could not copy the password to $to; $from is kept." >&2; exit 1; }
    if [[ "$1" == copy ]]; then
      echo "Kopyalandı: $from → $to (iki rolde aynı hesap)"
    else
      # The username belongs to the account, so it moves with it; a copy keeps
      # none, because the second role may be another page (a clinic) of that account.
      if username="$(security find-generic-password -s "$SERVICE" -a "$from-username" -w 2>/dev/null)"; then
        security add-generic-password -U -s "$SERVICE" -a "$to-username" -l "MediFinder test hesabı ($to, kullanıcı adı)" -w "$username"
      fi
      security delete-generic-password -s "$SERVICE" -a "$from-email" >/dev/null 2>&1 || true
      security delete-generic-password -s "$SERVICE" -a "$from-password" >/dev/null 2>&1 || true
      security delete-generic-password -s "$SERVICE" -a "$from-username" >/dev/null 2>&1 || true
      echo "Taşındı: $from → $to"
    fi
    ;;
  remove)
    role="${2:?role missing}"
    valid_role "$role"
    security delete-generic-password -s "$SERVICE" -a "$role-email" >/dev/null 2>&1 || true
    security delete-generic-password -s "$SERVICE" -a "$role-password" >/dev/null 2>&1 || true
    security delete-generic-password -s "$SERVICE" -a "$role-username" >/dev/null 2>&1 || true
    echo "Silindi: $role"
    ;;
  export)
    # Used by the run scripts: prints export lines for the roles that have an account.
    for role in $ROLES; do
      if password="$(security find-generic-password -s "$SERVICE" -a "$role-password" -w 2>/dev/null)"; then
        var="$(printf '%s' "$role" | tr 'a-z-' 'A-Z_')"
        printf 'export MAESTRO_%s_EMAIL=%q\n' "$var" "$(security find-generic-password -s "$SERVICE" -a "$role-email" -w)"
        printf 'export MAESTRO_%s_PASSWORD=%q\n' "$var" "$password"
        if username="$(security find-generic-password -s "$SERVICE" -a "$role-username" -w 2>/dev/null)"; then
          printf 'export MAESTRO_%s_USERNAME=%q\n' "$var" "$username"
        fi
      fi
    done
    ;;
  *)
    sed -n '2,13p' "$0" >&2
    exit 1
    ;;
esac
