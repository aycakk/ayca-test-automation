# Sourced by the scripts that build, list or run packages. The package library:
# build/packages/<env>/<id>/ holds MediFinder.app and build-info.txt, <id> being
# the first 8 characters of the commit. build/ios-sim/<env> is a link to the
# package in use, the one runs install unless they name another.
# Needs ROOT. Messages are in Turkish: the dashboard shows them.

PACKAGES_DIR="$ROOT/build/packages"
APP_REPO="${APP_REPO:-$HOME/Desktop/Projects/mf-mobile}"

# package_version <repo> <commit>: the version TestFlight shows, "1.6.5 (19)":
# the app target's MARKETING_VERSION (a helper target stays at 1.0) and the
# build number the app's build script bumps (as in scripts/affected-areas.mjs).
package_version() {
  local pbxproj version build
  pbxproj="$(git -C "$1" show "$2:ios/MediFinder.xcodeproj/project.pbxproj" 2>/dev/null)" || return 0
  version="$(printf '%s\n' "$pbxproj" | sed -n 's/.*MARKETING_VERSION = \([^;]*\);.*/\1/p' | sort -V | tail -1)"
  build="$(printf '%s\n' "$pbxproj" | sed -n 's/.*MEDIFINDER_BUILD_NUMBER = \([0-9]*\);.*/\1/p' | sed -n 1p)"
  [[ -n "$version" ]] || return 0
  if [[ -n "$build" ]]; then echo "$version ($build)"; else echo "$version"; fi
}

# info_value <package dir> <key>: one line of its build-info.txt.
info_value() {
  sed -n "s/^$2=//p" "$1/build-info.txt" 2>/dev/null | sed -n 1p
}

# in_use_id <env>: the id of the package in use, empty when there is none.
in_use_id() {
  local link="$ROOT/build/ios-sim/$1"
  if [[ -L "$link" ]]; then basename "$(readlink "$link")"; fi
}

# package_dir <env> <commit>: the folder of the package whose commit starts
# with <commit>; fails when there is none or more than one.
package_dir() {
  local env="$1" want="${2:0:8}" found="" dir
  [[ "$want" =~ ^[0-9a-f]{4,8}$ ]] || { echo "Geçersiz commit: $2" >&2; return 1; }
  for dir in "$PACKAGES_DIR/$env/$want"*; do
    [[ -f "$dir/build-info.txt" ]] || continue
    [[ -z "$found" ]] || { echo "$2 birden çok pakete uyuyor; daha uzun yaz." >&2; return 1; }
    found="$dir"
  done
  [[ -n "$found" ]] || { echo "$1 için $2 paketi yok." >&2; return 1; }
  echo "$found"
}

# migrate_in_use <env>: before the library, build/ios-sim/<env> held the build
# itself. It moves into the library and becomes the link to it.
migrate_in_use() {
  local env="$1" old="$ROOT/build/ios-sim/$1" commit full id
  [[ -d "$old" && ! -L "$old" && -f "$old/build-info.txt" ]] || return 0
  commit="$(info_value "$old" commit)"
  full="$(git -C "$APP_REPO" rev-parse --verify --quiet "$commit^{commit}")" || full="$commit"
  id="${full:0:8}"
  grep -q '^commit_full=' "$old/build-info.txt" || echo "commit_full=$full" >>"$old/build-info.txt"
  grep -q '^version=' "$old/build-info.txt" || echo "version=$(package_version "$APP_REPO" "$full")" >>"$old/build-info.txt"
  mkdir -p "$PACKAGES_DIR/$env"
  if [[ -e "$PACKAGES_DIR/$env/$id" ]]; then
    rm -rf "$old"
  else
    mv "$old" "$PACKAGES_DIR/$env/$id"
  fi
  ln -s "../packages/$env/$id" "$old"
}

# use_package <env> <commit>: makes that package the one runs install.
use_package() {
  local dir
  migrate_in_use "$1"
  dir="$(package_dir "$1" "$2")" || return 1
  mkdir -p "$ROOT/build/ios-sim"
  ln -sfn "../packages/$1/$(basename "$dir")" "$ROOT/build/ios-sim/$1"
}

# use_if_newer <env> <commit>: a new package goes into use when there is none
# yet or its code is newer than the one in use, so preparing an older package
# for a comparison leaves the one in use alone.
use_if_newer() {
  local env="$1" dir id current
  dir="$(package_dir "$env" "$2")" || return 1
  id="$(basename "$dir")"
  current="$(in_use_id "$env")"
  if [[ "$current" == "$id" ]]; then
    echo "Bu paket zaten kullanımda."
    return 0
  fi
  if [[ -n "$current" && -f "$PACKAGES_DIR/$env/$current/build-info.txt" ]] &&
    [[ ! "$(info_value "$dir" commit_date)" > "$(info_value "$PACKAGES_DIR/$env/$current" commit_date)" ]]; then
    echo "Kullanımdaki paket değişmedi: $(info_value "$PACKAGES_DIR/$env/$current" version) $current bundan yeni."
    return 0
  fi
  use_package "$env" "$id"
  echo "Kullanıma alındı: $(info_value "$dir" version) $id"
}
