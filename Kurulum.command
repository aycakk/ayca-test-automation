#!/bin/bash
# Double-click in Finder: sets this project up on this Mac in a Terminal
# window (scripts/setup.sh), asking before each install. Safe to run again.
cd "$(dirname "$0")" || exit 1
/bin/bash scripts/setup.sh "$@"
status=$?
echo
read -r -p "Pencereyi kapatmak için Enter'a bas. " _ || true
exit "$status"
