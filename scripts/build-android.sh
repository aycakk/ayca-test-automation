#!/usr/bin/env bash
# Builds MediFinder for Android (an APK for the emulator and phones) from the
# mf-mobile repo. The Android twin of build-ios-sim.sh.
#
# Usage: scripts/build-android.sh [test|prod] [commit]
#   test  -> .env      (apiv3.medifinder.com)
#   prod  -> .env.prod (api.medifinder.com)
#   commit: hash or branch name to build (default: the commit checked out in the app repo)
#
# The build runs in a private clone (build/app-src, shared with the iOS builds
# under the same lock), so the app repo's working copy is never touched. The
# APK is a release build signed with the app's debug key: the release key's
# passwords are never set here, so it cannot replace a Play Store install on a
# phone (that one has to be removed first) but installs on an emulator.
# Output, one package per environment and commit (scripts/packages.sh):
#   build/packages-android/<env>/<commit8>/MediFinder.apk and build-info.txt
# A package already in the library is not built again (FORCE=1 does); a new one
# goes into use (build/android/<env>) when its code is newer than the one in use.
# Progress lines are in Turkish: the dashboard shows them.
set -euo pipefail

ENV_NAME="${1:-test}"
case "$ENV_NAME" in
  test) ENVFILE=".env" ;;
  prod) ENVFILE=".env.prod" ;;
  *) echo "Usage: $0 [test|prod] [commit]" >&2; exit 1 ;;
esac

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PLATFORM=android
source "$ROOT/scripts/lib/packages.sh"
REQUESTED="${2:-$(git -C "$APP_REPO" rev-parse HEAD)}"
SRC="$ROOT/build/app-src"
LOG="$ROOT/build/logs/build-android-$ENV_NAME.log"
mkdir -p "$(dirname "$LOG")"

# The Android SDK from Homebrew (android-commandlinetools) and Java 17 for Gradle.
export ANDROID_HOME="${ANDROID_HOME:-/opt/homebrew/share/android-commandlinetools}"
export ANDROID_SDK_ROOT="$ANDROID_HOME"
export JAVA_HOME="${JAVA_HOME:-/opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home}"
[[ -d "$ANDROID_HOME/platforms" ]] || { echo "Android SDK yok: $ANDROID_HOME (sdkmanager ile platforms;android-36 kur)." >&2; exit 1; }
# Never pick up the release key: the build must stay debug-signed.
unset MEDIFINDER_RELEASE_STORE_FILE MEDIFINDER_RELEASE_STORE_PASSWORD MEDIFINDER_RELEASE_KEY_ALIAS MEDIFINDER_RELEASE_KEY_PASSWORD

# Builds share the private clone: one at a time.
source "$ROOT/scripts/lib/lock.sh"
acquire_lock "$ROOT/build/.build.lock" 3600

: >"$LOG"
trap 'echo "Derleme başarısız; ayrıntı: $LOG" >&2' ERR

# A commit the developers just pushed may not be in the app repo yet. Without
# GitHub access the fetch fails and the local copy is used as it is.
if ! GIT_TERMINAL_PROMPT=0 GIT_SSH_COMMAND="ssh -o BatchMode=yes" git -C "$APP_REPO" fetch --quiet origin 2>/dev/null; then
  echo "GitHub'dan çekilemedi; uygulama deposunun bu Mac'teki kopyası kullanılıyor."
fi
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
if [[ -f "$PACKAGE_DIR/$PACKAGE_FILE" && "${FORCE:-}" != 1 ]]; then
  echo "Bu paket zaten var: $(info_value "$PACKAGE_DIR" version) $COMMIT ($ENV_NAME). Yeniden derlemek için FORCE=1."
  [[ -n "$(in_use_id "$ENV_NAME")" ]] || use_package "$ENV_NAME" "$COMMIT"
  exit 0
fi
git -C "$SRC" checkout --quiet --force --detach "$FULL"
# Leftovers of an earlier build (patched manifest, QA env files) go first.
git -C "$SRC" checkout --quiet -- .
VERSION="$(package_version "$SRC" "$FULL")"
echo "Derleniyor: Android $ENV_NAME paketi ($ENVFILE) · ${VERSION:+$VERSION · }$COMMIT"

cd "$SRC"
echo "1/3 JavaScript bağımlılıkları (yarn install)"
COREPACK_ENABLE_DOWNLOAD_PROMPT=0 npx --yes corepack@0.36.0 yarn install --immutable >>"$LOG" 2>&1

echo "2/3 Test ayarları (analitik, push ve OTA kapalı)"
# Test runs must not count as real users (as in build-ios-sim.sh): AppsFlyer
# skips an empty key, Mixpanel gets a token no project has, and the app's own
# Facebook events are off. OneSignal gets an app id no project has too, not an
# empty one: without one the app skips OneSignal but still calls OneSignal.login
# at sign-in, which on Android shuts React Native down (BUG-003).
QA_ENVFILE=".env.qa-$ENV_NAME"
QA_ONESIGNAL_APP_ID="00000000-0000-4000-8000-000000000000"
{
  sed -E -e 's/^(APPSFLYER_DEV_KEY|APPSFLYER_IOS_APP_ID)=.*/\1=/' \
    -e 's/^MIXPANEL_PROJECT_TOKEN=.*/MIXPANEL_PROJECT_TOKEN=qa-disabled/' \
    -e '/^(ONESIGNAL_APP_ID|META_APP_EVENTS_ENABLED)=/d' "$ENVFILE"
  echo "ONESIGNAL_APP_ID=$QA_ONESIGNAL_APP_ID"
  echo "META_APP_EVENTS_ENABLED=false"
} >"$QA_ENVFILE"
# expo-updates would fetch the "production" channel's OTA update on launch and
# run that code instead of the built commit; Firebase Analytics, Crashlytics
# and the Facebook SDK have no env switch, only manifest flags. All set in the
# private clone's manifest, never in the app repo.
python3 - "android/app/src/main/AndroidManifest.xml" <<'PY'
import re, sys
path = sys.argv[1]
text = open(path, encoding='utf-8').read()
flags = {
    'expo.modules.updates.ENABLED': 'false',
    'firebase_analytics_collection_enabled': 'false',
    'firebase_crashlytics_collection_enabled': 'false',
    'com.facebook.sdk.AutoLogAppEventsEnabled': 'false',
    'com.facebook.sdk.AdvertiserIDCollectionEnabled': 'false',
}
# Libraries declare some of these flags in their own manifests (e.g.
# react-native-firebase sets analytics on), so ours must say it replaces theirs.
if 'xmlns:tools=' not in text:
    text = text.replace('<manifest ', '<manifest xmlns:tools="http://schemas.android.com/tools" ', 1)
for name, value in flags.items():
    pattern = re.compile(r'(<meta-data\s+android:name="%s"\s+android:value=")[^"]*(")' % re.escape(name))
    if pattern.search(text):
        text = pattern.sub(r'\g<1>%s\g<2>' % value, text)
    else:
        text = text.replace('</application>', '    <meta-data android:name="%s" android:value="%s" tools:replace="android:value"/>\n  </application>' % (name, value), 1)
open(path, 'w', encoding='utf-8').write(text)
PY

echo "3/3 Gradle derlemesi (release, arm64, debug anahtarıyla imzalı)"
# arm64 only: Apple silicon emulators and today's phones; a quarter of the build time.
(cd android && ENVFILE="$QA_ENVFILE" ./gradlew assembleRelease \
  -PreactNativeArchitectures=arm64-v8a --no-daemon >>"$LOG" 2>&1)
APK="android/app/build/outputs/apk/release/app-release.apk"
[[ -f "$APK" ]] || { echo "APK oluşmadı: $APK" >&2; exit 1; }
GRADLE_VERSION="$(sed -n 's#.*gradle-\([0-9.]*\)-.*#\1#p' android/gradle/wrapper/gradle-wrapper.properties)"

# Copied next to the library and moved in at once, so the library never
# lists a half-copied package.
TMP_DIR="$PACKAGES_DIR/$ENV_NAME/.$COMMIT.tmp"
rm -rf "$TMP_DIR"
mkdir -p "$TMP_DIR"
cp "$APK" "$TMP_DIR/$PACKAGE_FILE"
{
  echo "env=$ENV_NAME ($ENVFILE)"
  echo "commit=$COMMIT"
  echo "commit_full=$FULL"
  echo "version=$VERSION"
  echo "requested=$REQUESTED"
  echo "commit_date=$(git log -1 --format=%cd --date=format:'%Y-%m-%d %H:%M')"
  echo "gradle=Gradle $GRADLE_VERSION, JDK 17"
  echo "signing=debug key"
  echo "ota_updates=off"
  echo "analytics=off (Mixpanel, AppsFlyer, Firebase Analytics, Crashlytics, Facebook app events); push=off (OneSignal with an app id no project has)"
  echo "built_at=$(date '+%Y-%m-%d %H:%M')"
} >"$TMP_DIR/build-info.txt"
rm -rf "$PACKAGE_DIR"
mv "$TMP_DIR" "$PACKAGE_DIR"
echo "Bitti: build/packages-android/$ENV_NAME/$COMMIT"
use_if_newer "$ENV_NAME" "$COMMIT"
