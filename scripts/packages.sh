#!/usr/bin/env bash
# The package library: simulator builds of any commit, kept side by side
# (build-ios-sim.sh makes them; see scripts/lib/packages.sh). The dashboard's
# Paketler page runs the same commands.
#
# Usage: scripts/packages.sh list
#        scripts/packages.sh use <test|prod> <commit>      the package runs install
#        scripts/packages.sh remove <test|prod> <commit>   deletes one not in use
#        scripts/packages.sh path <test|prod> [commit]     its folder (default: the one in use)
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
source "$ROOT/scripts/lib/packages.sh"

usage() {
  sed -n '6,9p' "$0" | sed 's/^# //' >&2
  exit 1
}
CMD="${1:-list}"
ENV_NAME="${2:-}"
if [[ "$CMD" != list ]]; then
  [[ "$ENV_NAME" == test || "$ENV_NAME" == prod ]] || usage
fi
migrate_in_use test
migrate_in_use prod

case "$CMD" in
  list)
    for env in test prod; do
      if [[ "$env" == test ]]; then echo "Test paketleri (apiv3)"; else echo "Canlı test paketleri (api)"; fi
      current="$(in_use_id "$env")"
      found=0
      for dir in "$PACKAGES_DIR/$env"/*; do
        [[ -f "$dir/build-info.txt" ]] || continue
        found=1
        id="$(basename "$dir")"
        mark="  "
        [[ "$id" != "$current" ]] || mark="* "
        printf '%s%-12s %s  kod %s  derlendi %s  %s\n' "$mark" "$(info_value "$dir" version)" "$id" \
          "$(info_value "$dir" commit_date)" "$(info_value "$dir" built_at)" "$(du -sh "$dir" | cut -f1)"
      done
      [[ "$found" -eq 1 ]] || echo "  (yok)"
    done
    echo "* kullanımda"
    ;;
  use)
    [[ -n "${3:-}" ]] || usage
    use_package "$ENV_NAME" "$3"
    echo "Kullanımda: $ENV_NAME $(in_use_id "$ENV_NAME")"
    ;;
  remove)
    [[ -n "${3:-}" ]] || usage
    dir="$(package_dir "$ENV_NAME" "$3")"
    if [[ "$(basename "$dir")" == "$(in_use_id "$ENV_NAME")" ]]; then
      echo "Kullanımdaki paket silinemez; önce başka bir paketi kullanıma al." >&2
      exit 1
    fi
    # A run may be installing this very package.
    if [[ -d "$ROOT/build/.simulator.lock" ]]; then
      echo "Bir test çalışıyor; bitince sil." >&2
      exit 1
    fi
    rm -rf "$dir"
    echo "Silindi: $ENV_NAME $(basename "$dir")"
    ;;
  path)
    if [[ -n "${3:-}" ]]; then
      package_dir "$ENV_NAME" "$3"
    elif [[ -e "$ROOT/build/ios-sim/$ENV_NAME" ]]; then
      (cd "$ROOT/build/ios-sim/$ENV_NAME" && pwd -P)
    else
      echo "Kullanımda $ENV_NAME paketi yok." >&2
      exit 1
    fi
    ;;
  *) usage ;;
esac
