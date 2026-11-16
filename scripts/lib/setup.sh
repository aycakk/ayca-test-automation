# Sourced by scripts/doctor.sh and scripts/setup.sh: what this project needs on
# a Mac, and whether it is there. The has_* checks print nothing and return 0
# when the thing is in place. Paths follow Homebrew's prefix, as the run
# scripts expect (/opt/homebrew on Apple Silicon); BREW_PREFIX, ANDROID_HOME
# and JAVA17_HOME move them (the tests point them at empty folders). Messages
# are Turkish: the owner reads them. Needs ROOT.

if [[ -z "${BREW_PREFIX:-}" ]]; then
  if [[ "$(uname -m)" == arm64 ]]; then BREW_PREFIX=/opt/homebrew; else BREW_PREFIX=/usr/local; fi
fi
BREW="$BREW_PREFIX/bin/brew"
ANDROID_HOME="${ANDROID_HOME:-$BREW_PREFIX/share/android-commandlinetools}"
JAVA17_HOME="${JAVA17_HOME:-$BREW_PREFIX/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home}"
SDKMANAGER="$ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager"
AVD_HOME="${ANDROID_AVD_HOME:-$HOME/.android/avd}"
AVD_NAME="MF_QA_Pixel"
SIM_NAME="MF QA iPhone 17"
DASHBOARD_APP="${DASHBOARD_APP:-/Applications/Test Paneli.app}"
# Its name until 2026-11-16: still opens the dashboard until reinstalled.
OLD_DASHBOARD_APP="${OLD_DASHBOARD_APP:-/Applications/MF Test Paneli.app}"
# The emulator's system image (scripts/android-emulator.sh) and the oldest Node
# the dashboard and the unit tests run on (node --test with a glob).
EMULATOR_IMAGE="system-images;android-36;google_apis;arm64-v8a"
NODE_MIN=22
export PATH="$BREW_PREFIX/bin:$PATH"

# A value of .env, without quotes (as scripts/lib/platform.sh reads it).
setup_env_value() {
  [[ -f "$ROOT/.env" ]] || return 0
  sed -n "s/^$1=//p" "$ROOT/.env" | tail -1 | sed -E "s/^['\"](.*)['\"]\$/\1/"
}

# The app under test (mf-mobile): APP_REPO in .env, else platform.sh's default.
app_repo() {
  local repo
  repo="$(setup_env_value APP_REPO)"
  repo="${repo/#\~/$HOME}"
  echo "${repo:-$HOME/Desktop/Projects/mf-mobile}"
}

has_arm64() { [[ "$(uname -m)" == arm64 ]]; }
has_clt() { xcode-select -p >/dev/null 2>&1; }
has_brew() { [[ -x "$BREW" ]]; }
node_version() { node --version 2>/dev/null | sed 's/^v//'; }
has_node() {
  local major
  major="$(node_version | cut -d. -f1)"
  [[ -n "$major" && "$major" -ge "$NODE_MIN" ]]
}
has_java17() { [[ -x "$JAVA17_HOME/bin/java" ]]; }
has_maestro() { command -v maestro >/dev/null 2>&1; }
has_sdkmanager() { [[ -x "$SDKMANAGER" ]]; }
has_adb() { command -v adb >/dev/null 2>&1; }
sdk_licensed() { [[ -f "$ANDROID_HOME/licenses/android-sdk-license" ]]; }
has_app_repo() { [[ -d "$(app_repo)/.git" && -f "$(app_repo)/android/app/build.gradle" ]]; }
has_env() { [[ -f "$ROOT/.env" ]]; }
has_avd() { [[ -d "$AVD_HOME/$AVD_NAME.avd" ]]; }

# sdk_wanted: the SDK packages the app's build and the emulator need; the
# versions come from the app's android/build.gradle, so a raise there is
# picked up (Gradle fetches anything else it needs, the licenses accepted).
sdk_wanted() {
  local gradle compile tools ndk
  gradle="$(app_repo)/android/build.gradle"
  compile="$(sed -nE 's/^[[:space:]]*compileSdkVersion[[:space:]]*=[[:space:]]*([0-9]+).*/\1/p' "$gradle" 2>/dev/null | sed -n 1p)"
  tools="$(sed -nE 's/^[[:space:]]*buildToolsVersion[[:space:]]*=[[:space:]]*"([^"]+)".*/\1/p' "$gradle" 2>/dev/null | sed -n 1p)"
  ndk="$(sed -nE 's/^[[:space:]]*ndkVersion[[:space:]]*=[[:space:]]*"([^"]+)".*/\1/p' "$gradle" 2>/dev/null | sed -n 1p)"
  printf '%s\n' "platform-tools" "emulator" "platforms;android-${compile:-36}" "build-tools;${tools:-36.0.0}" \
    "ndk;${ndk:-27.1.12297006}" "cmake;3.22.1" "$EMULATOR_IMAGE"
}
# sdk_missing: those not installed yet, one per line ("a;b;c" lives in a/b/c).
sdk_missing() {
  local package
  while IFS= read -r package; do
    [[ -d "$ANDROID_HOME/${package//;//}" ]] || echo "$package"
  done <<<"$(sdk_wanted)"
}

# The project folder the "Test Paneli" app opens; empty when not installed.
dashboard_app_root() {
  [[ -d "$DASHBOARD_APP" ]] || return 0
  osadecompile "$DASHBOARD_APP" 2>/dev/null | sed -nE 's#.*"(/[^"]*)/scripts/dashboard\.sh".*#\1#p' | sed -n 1p
}
has_dashboard_app() { [[ "$(dashboard_app_root)" == "$ROOT" ]]; }

has_xcode() { [[ "$(xcode-select -p 2>/dev/null)" == *.app/Contents/Developer ]]; }
# An Xcode in /Applications, selected or not (the command line tools may be).
xcode_app() { ls -d /Applications/Xcode*.app 2>/dev/null | sed -n 1p; }
xcode_licensed() { xcodebuild -license check >/dev/null 2>&1; }
has_ios_runtime() { [[ "$(xcrun simctl list runtimes 2>/dev/null)" == *iOS* ]]; }
has_pod() { command -v pod >/dev/null 2>&1; }
has_ios_sim() { [[ "$(xcrun simctl list devices 2>/dev/null)" == *"$SIM_NAME ("* ]]; }
has_claude() { [[ -d /Applications/Claude.app ]] || command -v claude >/dev/null 2>&1; }

# How many roles have an account on a backend (scripts/accounts.sh), never their values.
account_roles() { node "$ROOT/scripts/lib/accounts.mjs" list "$1" 2>/dev/null | grep -c ': var' || true; }

# doctor_report: the checklist, grouped; returns how many required things
# are missing (0: the Android tests can run here).
doctor_report() {
  local missing=0 packages
  line() { # <✓|✗|–> <text> [what to do]
    printf '  %s %s\n' "$1" "$2"
    [[ -z "${3:-}" ]] || printf '      → %s\n' "$3"
    [[ "$1" != "✗" ]] || missing=$((missing + 1))
  }
  echo "Temel"
  if has_arm64; then line ✓ "macOS $(sw_vers -productVersion 2>/dev/null), Apple Silicon"; else line – "macOS $(sw_vers -productVersion 2>/dev/null), Intel" "Emülatör imajı Apple Silicon için; Intel Mac'te emülatör çalışmaz, telefonla koşulur"; fi
  if has_clt; then line ✓ "Xcode komut satırı araçları (git, python3)"; else line ✗ "Xcode komut satırı araçları yok" "Kurulum.command kurar (macOS bir pencere açar)"; fi
  if has_brew; then line ✓ "Homebrew"; else line ✗ "Homebrew yok" "Kurulum.command kurar"; fi
  if has_node; then line ✓ "Node.js $(node_version)"; else line ✗ "Node.js $NODE_MIN ya da yenisi yok" "Kurulum.command kurar (brew install node)"; fi
  if has_java17; then line ✓ "Java 17"; else line ✗ "Java 17 yok" "Kurulum.command kurar (brew install openjdk@17)"; fi
  if has_maestro; then line ✓ "Maestro $(maestro --version 2>/dev/null | tail -1)"; else line ✗ "Maestro yok" "Kurulum.command kurar (brew install mobile-dev-inc/tap/maestro)"; fi
  echo "Android"
  if has_sdkmanager; then line ✓ "Android SDK araçları"; else line ✗ "Android SDK araçları yok" "Kurulum.command kurar (brew install --cask android-commandlinetools)"; fi
  if has_adb; then line ✓ "adb"; else line ✗ "adb yok" "Kurulum.command kurar (brew install --cask android-platform-tools)"; fi
  if sdk_licensed; then line ✓ "Android SDK lisansları kabul edilmiş"; else line ✗ "Android SDK lisansları kabul edilmemiş" "Kurulum.command lisansları gösterir; sen kabul edersin"; fi
  packages="$(sdk_missing | tr '\n' ' ')"
  if [[ -z "${packages// /}" ]]; then line ✓ "SDK paketleri (platform, build-tools, NDK, CMake, emülatör, sistem imajı)"; else line ✗ "Eksik SDK paketleri: $packages" "Kurulum.command kurar"; fi
  if has_avd; then line ✓ "Emülatör $AVD_NAME"; else line – "Emülatör $AVD_NAME henüz yok" "İlk koşu kendisi oluşturur ya da Kurulum.command şimdi oluşturur"; fi
  echo "Proje"
  if has_env; then line ✓ ".env (bu Mac'in ayarları)"; else line ✗ ".env yok" "Kurulum.command .env.example'dan oluşturur"; fi
  if has_app_repo; then line ✓ "Uygulamanın kodu: $(app_repo)"; else line ✗ "Uygulamanın kodu (mf-mobile) bulunamadı: $(app_repo)" "mf-mobile'ı GitHub'dan klonla, yerini Kurulum.command'a söyle"; fi
  # The other projects (projects/<id>/project.json): their definitions and source repos, optional.
  if has_node; then
    local projects_out
    if projects_out="$(node "$ROOT/scripts/lib/projects.mjs" list 2>&1)"; then
      line ✓ "Projeler: $(printf '%s\n' "$projects_out" | cut -f2 | paste -sd ',' - | sed 's/,/, /g')"
      local id repo
      while IFS=$'\t' read -r id _; do
        [[ "$id" != medifinder ]] || continue
        repo="$(node "$ROOT/scripts/lib/projects.mjs" info "$id" 2>/dev/null | node -e 'let d="";process.stdin.on("data",c=>d+=c).on("end",()=>{try{process.stdout.write(JSON.parse(d).repo.path??"")}catch{}})')"
        if [[ -z "$repo" || -d "$repo" ]]; then line ✓ "$id kaynağı: ${repo:-yok (gerekmez)}"; else line – "$id kaynağı bulunamadı: $repo" "Yalnız o projenin senaryolarını koddan yazarken gerekir"; fi
      done <<<"$projects_out"
    else
      line ✗ "Proje tanımları okunamadı" "$projects_out"
    fi
  fi
  if has_dashboard_app; then
    line ✓ "Test Paneli uygulaması"
  elif [[ -n "$(dashboard_app_root)" ]]; then
    line – "Test Paneli uygulaması başka bir klasörü açıyor: $(dashboard_app_root)" "Bu klasör için: scripts/install-dashboard.sh"
  else
    if [[ -d "$OLD_DASHBOARD_APP" ]]; then
      line – "Panel uygulaması eski adıyla (MF Test Paneli) kurulu" "Yeni adıyla kurmak için: scripts/install-dashboard.sh (eskisini kaldırır)"
    else
      line – "Test Paneli uygulaması kurulu değil" "Kurulum.command kurar; panel elle de açılır: scripts/dashboard.sh"
    fi
  fi
  if has_node; then
    local test prod
    test="$(account_roles test)"
    prod="$(account_roles prod)"
    if [[ "$test$prod" == 00 ]]; then
      line – "Test hesabı yok" "Panelin Hesaplar sayfasından ekle ya da eski Mac'teki hesap dosyasını taşı (Rehber › Yeni bir Mac'e kurulum)"
    else
      line ✓ "Test hesapları: test ortamında $test rol, canlıda $prod rol"
    fi
  fi
  echo "iOS (isteğe bağlı)"
  if has_xcode; then
    line ✓ "Xcode"
    if xcode_licensed; then line ✓ "Xcode lisansı"; else line – "Xcode lisansı kabul edilmemiş" "Kurulum.command açar: sudo xcodebuild -license"; fi
    if has_ios_runtime; then line ✓ "iOS simülatör sürümü"; else line – "iOS simülatör sürümü yok" "Kurulum.command indirir: xcodebuild -downloadPlatform iOS"; fi
    if has_pod; then line ✓ "CocoaPods"; else line – "CocoaPods yok" "Kurulum.command kurar (brew install cocoapods)"; fi
    if has_ios_sim; then line ✓ "iOS simülatörü $SIM_NAME"; else line – "iOS simülatörü $SIM_NAME yok" "Kurulum.command oluşturur: scripts/ios-simulator.sh create"; fi
  elif [[ -n "$(xcode_app)" ]]; then
    line – "Xcode kurulu ama seçili değil" "sudo xcode-select -s \"$(xcode_app)\" (Kurulum.command sorar)"
  else
    line – "Xcode yok" "iOS testleri için App Store'dan Xcode'u kur, sonra Kurulum.command'ı yeniden çalıştır"
  fi
  echo "Claude (isteğe bağlı)"
  if has_claude; then line ✓ "Claude"; else line – "Claude yok" "Becerileri kullanmak için Claude masaüstü uygulamasını kur ve bu klasörü aç"; fi
  return "$missing"
}
