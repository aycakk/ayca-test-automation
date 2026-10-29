#!/usr/bin/env bash
# Builds MediFinder for the iOS Simulator from the mf-mobile repo.
#
# Usage: scripts/build-ios-sim.sh [test|prod] [commit]
#   test  -> .env      (apiv3.medifinder.com, what TestFlight builds use)
#   prod  -> .env.prod (api.medifinder.com, what App Store builds use)
#   commit: hash or branch name to build (default: the commit checked out in the app repo)
#
# The build runs in a private clone (build/app-src), so the app repo's working
# copy is never touched. Output, one package per environment and commit (the
# package library, see scripts/packages.sh):
#   build/packages/<env>/<commit8>/MediFinder.app and build-info.txt
# A package that is already in the library is not built again (FORCE=1 does).
# A new package goes into use (build/ios-sim/<env>) when its code is newer than
# the one in use. Progress lines are in Turkish: the dashboard shows them.
set -euo pipefail

ENV_NAME="${1:-test}"
case "$ENV_NAME" in
  test) ENVFILE=".env" ;;
  prod) ENVFILE=".env.prod" ;;
  *) echo "Usage: $0 [test|prod] [commit]" >&2; exit 1 ;;
esac

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
# iOS builds go to the iOS library, whatever platform .env picks for runs.
if [[ "${PLATFORM:-}" == android || ( -z "${PLATFORM:-}" && "$(sed -n 's/^PLATFORM=//p' "$ROOT/.env" 2>/dev/null | tail -1)" == android ) ]]; then
  echo "Bu Mac'te testler Android'de çalışıyor (.env: PLATFORM=android). iOS paketi derlemek için: PLATFORM=ios scripts/build-ios-sim.sh $ENV_NAME; Android paketi için: scripts/build-android.sh $ENV_NAME" >&2
  exit 1
fi
PLATFORM=ios
source "$ROOT/scripts/lib/packages.sh"
REQUESTED="${2:-$(git -C "$APP_REPO" rev-parse HEAD)}"
SRC="$ROOT/build/app-src"
DERIVED_DATA="$ROOT/build/derived-data/$ENV_NAME"
LOG="$ROOT/build/logs/build-ios-$ENV_NAME.log"
mkdir -p "$(dirname "$LOG")"

# Builds share the private clone: one at a time.
source "$ROOT/scripts/lib/lock.sh"
acquire_lock "$ROOT/build/.build.lock" 3600

: >"$LOG"
trap 'echo "Derleme başarısız; ayrıntı: $LOG" >&2' ERR

# CocoaPods crashes on a non-UTF-8 locale.
export LANG=en_US.UTF-8 LC_ALL=en_US.UTF-8

# The app needs a newer toolchain than the Mac's default Xcode, so build with
# the newest Xcode in /Applications without changing the default (xcode-select).
if [[ -z "${DEVELOPER_DIR:-}" ]]; then
  NEWEST_APP=""
  NEWEST_VERSION="0"
  for app in /Applications/Xcode*.app; do
    version="$(/usr/libexec/PlistBuddy -c 'Print :CFBundleShortVersionString' "$app/Contents/Info.plist" 2>/dev/null || echo 0)"
    if [[ "$version" != "$NEWEST_VERSION" && "$(printf '%s\n' "$version" "$NEWEST_VERSION" | sort -V | tail -1)" == "$version" ]]; then
      NEWEST_APP="$app"
      NEWEST_VERSION="$version"
    fi
  done
  export DEVELOPER_DIR="$NEWEST_APP/Contents/Developer"
fi
# sed instead of head: head exits early and pipefail would turn the SIGPIPE into a failure.
XCODE_VERSION="$(xcodebuild -version | sed -n 1p)"

# Derived data from another Xcode version only causes confusing failures.
if [[ -f "$DERIVED_DATA/.xcode-version" && "$(cat "$DERIVED_DATA/.xcode-version")" != "$XCODE_VERSION" ]]; then
  rm -rf "$DERIVED_DATA"
fi

# react-native-config reads /tmp/envfile before ENVFILE; a leftover one would pick the wrong backend.
if [[ -f /tmp/envfile ]]; then
  echo "/tmp/envfile exists and would override ENVFILE; remove it first." >&2
  exit 1
fi

# A commit the developers just pushed may not be in the app repo yet. Without
# GitHub access the fetch fails and the local copy is used as it is.
if ! GIT_TERMINAL_PROMPT=0 GIT_SSH_COMMAND="ssh -o BatchMode=yes" git -C "$APP_REPO" fetch --quiet origin 2>/dev/null; then
  echo "GitHub'dan çekilemedi; uygulama deposunun bu Mac'teki kopyası kullanılıyor."
fi

# The private clone also carries the GitHub branches the app repo has fetched
# (as github/<branch>), so any commit from any branch can be built.
if [[ ! -d "$SRC/.git" ]]; then
  git clone --quiet --no-checkout "$APP_REPO" "$SRC"
fi
git -C "$SRC" fetch --quiet origin '+refs/heads/*:refs/remotes/origin/*' '+refs/remotes/origin/*:refs/remotes/github/*'
REF="$REQUESTED"
for candidate in "origin/$REQUESTED" "github/$REQUESTED"; do
  if git -C "$SRC" rev-parse --quiet --verify "$candidate^{commit}" >/dev/null; then
    REF="$candidate"
    break
  fi
done
FULL="$(git -C "$SRC" rev-parse --verify --quiet "$REF^{commit}")" || {
  echo "$REQUESTED uygulama deposunda yok: commit'i kontrol et ya da mf-mobile'a en son kodu çek." >&2
  exit 1
}
COMMIT="${FULL:0:8}"
PACKAGE_DIR="$PACKAGES_DIR/$ENV_NAME/$COMMIT"
migrate_in_use "$ENV_NAME"
if [[ -d "$PACKAGE_DIR/MediFinder.app" && "${FORCE:-}" != 1 ]]; then
  echo "Bu paket zaten var: $(info_value "$PACKAGE_DIR" version) $COMMIT ($ENV_NAME). Yeniden derlemek için FORCE=1."
  [[ -n "$(in_use_id "$ENV_NAME")" ]] || use_package "$ENV_NAME" "$COMMIT"
  exit 0
fi
git -C "$SRC" checkout --quiet --force --detach "$FULL"
VERSION="$(package_version "$SRC" "$FULL")"
echo "Derleniyor: $ENV_NAME paketi ($ENVFILE) · ${VERSION:+$VERSION · }$COMMIT · $XCODE_VERSION"

cd "$SRC"
echo "1/3 JavaScript bağımlılıkları (yarn install)"
# Node 25 no longer bundles Corepack, and a global Corepack install would clash
# with the existing global pnpm, so run the pinned Yarn 4 through npx.
COREPACK_ENABLE_DOWNLOAD_PROMPT=0 npx --yes corepack@0.36.0 yarn install --immutable >>"$LOG" 2>&1

echo "2/3 iOS bağımlılıkları (pod install)"
(cd ios && pod install) >>"$LOG" 2>&1

# Test runs must not count as real users in the company's analytics or push
# audience. The app skips AppsFlyer and OneSignal when their keys are empty (and
# then shows no push prompt on launch). An empty Mixpanel token crashes the app
# on launch (the library rejects it before the app's own check), so Mixpanel
# gets a token that no project has and its servers drop the events.
# META_APP_EVENTS_ENABLED=false stops the app's own Facebook events.
QA_ENVFILE=".env.qa-$ENV_NAME"
{
  sed -E -e 's/^(APPSFLYER_DEV_KEY|APPSFLYER_IOS_APP_ID|ONESIGNAL_APP_ID)=.*/\1=/' \
    -e 's/^MIXPANEL_PROJECT_TOKEN=.*/MIXPANEL_PROJECT_TOKEN=qa-disabled/' \
    -e '/^META_APP_EVENTS_ENABLED=/d' "$ENVFILE"
  echo "META_APP_EVENTS_ENABLED=false"
} >"$QA_ENVFILE"

echo "3/3 Xcode derlemesi (Release, simülatör, arm64)"
mkdir -p "$DERIVED_DATA"
echo "$XCODE_VERSION" >"$DERIVED_DATA/.xcode-version"
ENVFILE="$QA_ENVFILE" xcodebuild \
  -workspace ios/MediFinder.xcworkspace \
  -scheme MediFinder \
  -configuration Release \
  -sdk iphonesimulator \
  -destination 'generic/platform=iOS Simulator' \
  -derivedDataPath "$DERIVED_DATA" \
  ARCHS=arm64 \
  build >>"$LOG" 2>&1

APP="$DERIVED_DATA/Build/Products/Release-iphonesimulator/MediFinder.app"

# Run the bundle that was built: expo-updates would otherwise fetch the
# "production" channel's OTA update on launch and run that code instead.
EXPO_PLIST="$(find "$APP" -maxdepth 2 -name Expo.plist -print -quit)"
if [[ -n "$EXPO_PLIST" ]]; then
  /usr/libexec/PlistBuddy -c "Set :EXUpdatesEnabled false" "$EXPO_PLIST"
else
  echo "Warning: Expo.plist not found; OTA updates stay enabled." >&2
fi

# Firebase Analytics, Crashlytics and the Facebook SDK have no env switch in
# the app; their Info.plist flags turn collection off.
for key in FIREBASE_ANALYTICS_COLLECTION_ENABLED FirebaseCrashlyticsCollectionEnabled \
  FacebookAutoLogAppEventsEnabled FacebookAdvertiserIDCollectionEnabled; do
  /usr/libexec/PlistBuddy -c "Delete :$key" "$APP/Info.plist" 2>/dev/null || true
  /usr/libexec/PlistBuddy -c "Add :$key bool false" "$APP/Info.plist"
done
codesign --force --sign - --preserve-metadata=identifier,entitlements,flags --timestamp=none "$APP" >>"$LOG" 2>&1

# Copied next to the library and moved in at once, so the library never
# lists a half-copied package.
TMP_DIR="$PACKAGES_DIR/$ENV_NAME/.$COMMIT.tmp"
rm -rf "$TMP_DIR"
mkdir -p "$TMP_DIR"
cp -R "$APP" "$TMP_DIR/"
{
  echo "env=$ENV_NAME ($ENVFILE)"
  echo "commit=$COMMIT"
  echo "commit_full=$FULL"
  echo "version=$VERSION"
  echo "requested=$REQUESTED"
  echo "commit_date=$(git log -1 --format=%cd --date=format:'%Y-%m-%d %H:%M')"
  echo "xcode=$XCODE_VERSION"
  echo "ota_updates=off"
  echo "analytics=off (Mixpanel, AppsFlyer, Firebase Analytics, Crashlytics, Facebook app events); push=off (OneSignal)"
  echo "built_at=$(date '+%Y-%m-%d %H:%M')"
} >"$TMP_DIR/build-info.txt"
rm -rf "$PACKAGE_DIR"
mv "$TMP_DIR" "$PACKAGE_DIR"
echo "Bitti: build/packages/$ENV_NAME/$COMMIT"
use_if_newer "$ENV_NAME" "$COMMIT"
