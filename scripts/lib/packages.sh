# Sourced by the scripts that build, list or run packages. The package library,
# per platform (scripts/lib/platform.sh): $PACKAGES_DIR/<env>/<id>/ holds the
# app ($PACKAGE_FILE) and build-info.txt, <id> being the first 8 characters of
# the commit. $IN_USE_DIR/<env> is a link to the package in use, the one runs
# install unless they name another. On Android the package in use can also be
# the app already on the phone (<id> "installed": build-info.txt only), and the
# library also keeps Google Play builds taken from the store (<id>
# "play-<versionCode>", store_import), which have no commit.
# Needs ROOT. Messages are in Turkish: the dashboard shows them.

source "$ROOT/scripts/lib/platform.sh"
INSTALLED_ID="installed"
STORE_ID='^play-[0-9]+$'

# package_version <repo> <commit>: the version the store shows. iOS, as
# TestFlight, "1.6.5 (19)": the app target's MARKETING_VERSION (a helper target
# stays at 1.0) and the build number the app's build script bumps (as in
# scripts/affected-areas.mjs). Android, as the Play Store, "1.6.5 (235)":
# versionName and versionCode of android/app/build.gradle.
package_version() {
  local pbxproj version build gradle
  if [[ "$PLATFORM" == android ]]; then
    gradle="$(git -C "$1" show "$2:android/app/build.gradle" 2>/dev/null)" || return 0
    version="$(printf '%s\n' "$gradle" | sed -nE 's/^[[:space:]]*versionName[[:space:]]+"([^"]+)".*/\1/p' | sed -n 1p)"
    build="$(printf '%s\n' "$gradle" | sed -nE 's/^[[:space:]]*versionCode[[:space:]]+([0-9]+).*/\1/p' | sed -n 1p)"
    [[ -n "$version" ]] || return 0
    if [[ -n "$build" ]]; then echo "$version ($build)"; else echo "$version"; fi
    return 0
  fi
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
  local link="$IN_USE_DIR/$1"
  if [[ -L "$link" ]]; then basename "$(readlink "$link")"; fi
}

# package_dir <env> <commit>: the folder of the package whose commit starts
# with <commit>, or of the store package <commit> names (play-<versionCode>);
# fails when there is none or more than one.
package_dir() {
  local env="$1" want="${2:0:8}" found="" dir
  if [[ "$2" =~ $STORE_ID ]]; then
    [[ -f "$PACKAGES_DIR/$env/$2/build-info.txt" ]] || { echo "$1 için $2 paketi yok." >&2; return 1; }
    echo "$PACKAGES_DIR/$env/$2"
    return 0
  fi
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
  local env="$1" old="$IN_USE_DIR/$1" commit full id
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
  ln -s "../$(basename "$PACKAGES_DIR")/$env/$id" "$old"
}

# use_package <env> <commit>: makes that package the one runs install.
use_package() {
  local dir
  migrate_in_use "$1"
  dir="$(package_dir "$1" "$2")" || return 1
  mkdir -p "$IN_USE_DIR"
  ln -sfn "../$(basename "$PACKAGES_DIR")/$1/$(basename "$dir")" "$IN_USE_DIR/$1"
}

# newest_package <env>: the id of the newest package of the library for <env>,
# in the dashboard's order (newest code first, then Google Play builds, the one
# taken last first); empty when there is none. The app on the phone
# ($INSTALLED_ID) is not a package of the library.
newest_package() {
  local dir id
  for dir in "$PACKAGES_DIR/$1"/*; do
    id="$(basename "$dir")"
    [[ "$id" =~ ^[0-9a-f]{8}$ || "$id" =~ $STORE_ID ]] || continue
    [[ -f "$dir/build-info.txt" && -e "$dir/$PACKAGE_FILE" ]] || continue
    printf '%s\t%s\t%s\n' "$(info_value "$dir" commit_date)" "$(info_value "$dir" built_at)" "$id"
  done | LC_ALL=C sort -r | sed -n 1p | cut -f3
}

# use_installed <env>: Android only. The app already on the phone (e.g. from the
# Play Store) becomes the package in use: runs then install nothing and record
# its version. It has no commit, so test plans cannot pick it.
use_installed() {
  local dir="$PACKAGES_DIR/$1/$INSTALLED_ID"
  [[ "$PLATFORM" == android ]] || { echo "Telefondaki uygulama yalnız Android'de paket olarak kullanılabilir." >&2; return 1; }
  android_installed_info "$dir" || return 1
  mkdir -p "$IN_USE_DIR"
  ln -sfn "../$(basename "$PACKAGES_DIR")/$1/$INSTALLED_ID" "$IN_USE_DIR/$1"
}

# store_import <source> <apk> [split.apk…]: Android only. Adds a Google Play
# build (Play's unprotected APKs, or a phone's base APK with its splits) to the
# library as $PACKAGES_DIR/<env>/play-<versionCode>/: the base APK as
# $PACKAGE_FILE, the splits in splits/, and build-info.txt with its version,
# where it came from, the backend it talks to and its OTA channel. <env> is that
# backend (backend_env), as for the phone's own runs. It does not go into use
# by itself, and a version already in the library is not taken again. A build
# with Play's protection is refused: it would not open on the emulator.
store_import() {
  local source="$1" apk="$2" aapt badging code name url env id dir tmp split
  shift 2
  aapt="$(android_aapt)"
  [[ -n "$aapt" ]] || { echo "aapt2 yok: Android SDK'nın build-tools paketi gerekli." >&2; return 1; }
  badging="$("$aapt" dump badging "$apk" 2>/dev/null | sed -n 1p)"
  [[ "$(printf '%s' "$badging" | sed -nE "s/^package: name='([^']+)'.*/\1/p")" == "$APP_ID" ]] || { echo "Bu APK MediFinder ($APP_ID) değil." >&2; return 1; }
  if [[ "$(apk_protected "$apk")" == yes ]]; then
    echo "Bu paket Google Play korumalı: Play dışında, emülatörde açılmaz. Play'in korumasız sürümü Google Play bağlantısıyla indirilir." >&2
    return 1
  fi
  code="$(printf '%s' "$badging" | sed -nE "s/.* versionCode='([0-9]+)'.*/\1/p")"
  name="$(printf '%s' "$badging" | sed -nE "s/.* versionName='([^']+)'.*/\1/p")"
  url="$(apk_api_url "$apk")"
  env="$(backend_env "$url")"
  id="play-$code"
  dir="$PACKAGES_DIR/$env/$id"
  if [[ -f "$dir/build-info.txt" ]]; then
    echo "Zaten kütüphanede: $name ($code)"
    return 0
  fi
  # Copied beside the library first, so a cut-off copy never shows up in it.
  tmp="$PACKAGES_DIR/$env/.$id.partial"
  rm -rf "$tmp"
  mkdir -p "$tmp"
  cp "$apk" "$tmp/$PACKAGE_FILE"
  for split in "$@"; do
    mkdir -p "$tmp/splits"
    cp "$split" "$tmp/splits/"
  done
  {
    echo "version=$name ($code)"
    echo "commit="
    echo "commit_date="
    echo "built_at=$(date '+%Y-%m-%d %H:%M:%S')"
    echo "source=$source"
    echo "store=play"
    echo "env=$env"
    echo "api_url=${url:-okunamadı}"
    echo "ota=$(apk_ota "$apk")"
  } >"$tmp/build-info.txt"
  mv "$tmp" "$dir"
  if [[ "$env" == test ]]; then
    echo "Kütüphaneye alındı: $name ($code), test sunucusu"
  else
    echo "Kütüphaneye alındı: $name ($code), canlı sunucu"
  fi
}

# phone_import: Android only. Copies the Google Play build installed on the
# phone (PHONE_SERIAL) into the library, base and split APKs (store_import), so
# the emulator can run the same build. Only reads the phone.
phone_import() {
  local installer tmp apk splits=()
  [[ "$PLATFORM" == android ]] || { echo "Telefondaki paket yalnız Android'de alınır." >&2; return 1; }
  ANDROID_SERIAL="$(android_phone_serial)"
  [[ -n "$ANDROID_SERIAL" && "$(adb -s "$ANDROID_SERIAL" get-state 2>/dev/null)" == device ]] || { echo "Telefon bağlı değil: kabloyu ve USB hata ayıklamayı kontrol et." >&2; return 1; }
  installer="$(android_adb shell dumpsys package "$APP_ID" | sed -n 's/^ *installerPackageName=//p' | sed -n 1p | tr -d '\r')"
  [[ -n "$installer" ]] || { echo "Telefonda MediFinder kurulu değil." >&2; return 1; }
  [[ "$installer" == com.android.vending ]] || { echo "Telefondaki MediFinder Google Play'den kurulmamış; yalnız Play'den kurulan paket alınır." >&2; return 1; }
  tmp="$(mktemp -d)"
  while IFS= read -r apk; do
    [[ -n "$apk" ]] || continue
    android_adb pull "$apk" "$tmp/" >/dev/null 2>&1 || { rm -rf "$tmp"; echo "Telefondan alınamadı: $(basename "$apk")" >&2; return 1; }
  done < <(android_adb shell pm path "$APP_ID" | tr -d '\r' | sed -n 's/^package://p')
  [[ -f "$tmp/base.apk" ]] || { rm -rf "$tmp"; echo "Telefondaki paketin base.apk'sı alınamadı." >&2; return 1; }
  for apk in "$tmp"/split_*.apk; do
    if [[ -f "$apk" ]]; then splits+=("$apk"); fi
  done
  store_import "Google Play (telefondan)" "$tmp/base.apk" ${splits[@]+"${splits[@]}"} || { rm -rf "$tmp"; return 1; }
  rm -rf "$tmp"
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
