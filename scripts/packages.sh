#!/usr/bin/env bash
# The package library: builds of any commit, kept side by side, per platform
# (build-ios-sim.sh makes the iOS ones; see scripts/lib/packages.sh), and on
# Android the Google Play builds taken from the store. The dashboard's Paketler
# page runs the same commands.
#
# Usage: scripts/packages.sh list
#        scripts/packages.sh use <test|prod> <commit|play-N> the package runs install
#        scripts/packages.sh use-installed <test|prod>     Android: the app on the phone, as it is
#        scripts/packages.sh phone                         Android: the phone and its app, as JSON (the dashboard)
#        scripts/packages.sh device <serial>               Android: the same for any device, e.g. the emulator
#        scripts/packages.sh from-phone                    Android: the phone's Google Play build into the library
#        scripts/packages.sh import-apk <apk> [source] [split.apk…] Android: a Google Play build into the library
#        scripts/packages.sh remove <test|prod> <commit|play-N> deletes one (the newest left takes over its use)
#        scripts/packages.sh path <test|prod> [commit|play-N] its folder (default: the one in use)
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
source "$ROOT/scripts/lib/packages.sh"

usage() {
  sed -n '7,15p' "$0" | sed 's/^# //' >&2
  exit 1
}
CMD="${1:-list}"
ENV_NAME="${2:-}"
case "$CMD" in
  list | phone | device | from-phone | import-apk) ;;
  *) [[ "$ENV_NAME" == test || "$ENV_NAME" == prod ]] || usage ;;
esac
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
        if [[ "$(basename "$dir")" == "$INSTALLED_ID" ]]; then
          [[ "$current" == "$INSTALLED_ID" ]] || continue
          found=1
          printf '* %-12s telefondaki uygulama (%s)\n' "$(info_value "$dir" version)" "$(info_value "$dir" source)"
          continue
        fi
        found=1
        id="$(basename "$dir")"
        mark="  "
        [[ "$id" != "$current" ]] || mark="* "
        if [[ "$id" =~ $STORE_ID ]]; then
          printf '%s%-12s %s  %s  alındı %s  %s\n' "$mark" "$(info_value "$dir" version)" "$id" \
            "$(info_value "$dir" source)" "$(info_value "$dir" built_at)" "$(du -sh "$dir" | cut -f1)"
          continue
        fi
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
  phone | device)
    # A device and the app installed on it, for the dashboard's run form (the
    # "installed" source): the phone, or the device whose serial is given.
    # Reading a new version pulls its APK (android_phone_package).
    [[ "$PLATFORM" == android ]] || { echo '{"connected":false}'; exit 0; }
    if [[ "$CMD" == phone ]]; then ANDROID_SERIAL="$(android_phone_serial)"; else ANDROID_SERIAL="${2:-}"; fi
    if [[ -z "$ANDROID_SERIAL" || "$(adb -s "$ANDROID_SERIAL" get-state 2>/dev/null)" != device ]]; then
      # The phone seen last, from the record of its app (its model and Android version).
      last="$(sed -n 's/^device=//p' "$PACKAGES_DIR/phone/${ANDROID_SERIAL:-none}/build-info.txt" 2>/dev/null | tail -1 || true)"
      printf '{"connected":false,"serial":"%s","device":"%s"}\n' "$ANDROID_SERIAL" "$last"
      exit 0
    fi
    dir="$PACKAGES_DIR/phone/$ANDROID_SERIAL"
    if ! android_phone_package "$dir" >/dev/null 2>&1; then
      printf '{"connected":true,"installed":false,"serial":"%s"}\n' "$ANDROID_SERIAL"
      exit 0
    fi
    node -e 'const o = { connected: true, installed: true };
      for (const line of require("fs").readFileSync(process.argv[1], "utf8").split("\n")) {
        const at = line.indexOf("=");
        if (at > 0) o[line.slice(0, at)] = line.slice(at + 1);
      }
      console.log(JSON.stringify(o));' "$dir/build-info.txt"
    ;;
  from-phone)
    phone_import
    ;;
  import-apk)
    [[ "$PLATFORM" == android ]] || { echo "APK yalnız Android'de alınır." >&2; exit 1; }
    [[ -f "${2:-}" ]] || usage
    store_import "${3:-Google Play}" "$2" "${@:4}"
    ;;
  use-installed)
    use_installed "$ENV_NAME"
    echo "Kullanımda: $ENV_NAME telefondaki uygulama, $(info_value "$PACKAGES_DIR/$ENV_NAME/$INSTALLED_ID" version)"
    ;;
  remove)
    [[ -n "${3:-}" ]] || usage
    dir="$(package_dir "$ENV_NAME" "$3")"
    # A run may be installing this very package.
    if [[ -d "$DEVICE_LOCK" ]]; then
      echo "Bir test çalışıyor; bitince sil." >&2
      exit 1
    fi
    id="$(basename "$dir")"
    current="$(in_use_id "$ENV_NAME")"
    rm -rf "$dir"
    echo "Silindi: $ENV_NAME $id"
    # The package in use: the newest one left takes its place, or none is in use.
    if [[ "$id" == "$current" ]]; then
      next="$(newest_package "$ENV_NAME")"
      if [[ -n "$next" ]]; then
        use_package "$ENV_NAME" "$next"
        echo "Kullanıma alındı: $(info_value "$PACKAGES_DIR/$ENV_NAME/$next" version) $next"
      else
        rm -f "$IN_USE_DIR/$ENV_NAME"
        echo "Kullanımda $ENV_NAME paketi kalmadı."
      fi
    fi
    ;;
  path)
    if [[ -n "${3:-}" ]]; then
      package_dir "$ENV_NAME" "$3"
    elif [[ -e "$IN_USE_DIR/$ENV_NAME" ]]; then
      (cd "$IN_USE_DIR/$ENV_NAME" && pwd -P)
    else
      echo "Kullanımda $ENV_NAME paketi yok." >&2
      exit 1
    fi
    ;;
  *) usage ;;
esac
