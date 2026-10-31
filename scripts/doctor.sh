#!/usr/bin/env bash
# What this Mac has of what the project needs, for the owner, in Turkish:
# ✓ in place, ✗ missing (with what to do), – optional and missing. Changes
# nothing. scripts/setup.sh (Kurulum.command) installs what is missing.
#
# Usage: scripts/doctor.sh    exit 0 when everything the Android tests need is in place
set -uo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
source "$ROOT/scripts/lib/setup.sh"

echo "Kurulum kontrolü: $ROOT"
echo
doctor_report
missing=$?
echo
if [[ "$missing" -eq 0 ]]; then
  echo "Sonuç: Android testleri için gereken her şey kurulu."
else
  echo "Sonuç: $missing eksik var. Kurmak için Kurulum.command'a çift tıkla (ya da: scripts/setup.sh)."
fi
exit "$missing"
