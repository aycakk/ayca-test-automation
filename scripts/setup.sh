#!/usr/bin/env bash
# Sets this project up on a Mac, for the owner, in Turkish: installs what is
# missing of what the tests need (scripts/lib/setup.sh lists it), asking before
# every install, licence and download, and leaves alone what is in place, so
# it can run again at any time. Kurulum.command at the project root runs it on
# a double-click. Docker cannot do this job: the iOS simulator and the Android
# emulator need the Mac itself, and a phone on USB cannot reach a container.
#
# Usage: scripts/setup.sh           set up, asking first
#        scripts/setup.sh --check   only check, as scripts/doctor.sh; change nothing
set -uo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
source "$ROOT/scripts/lib/setup.sh"

[[ "${1:-}" != --check ]] || exec /bin/bash "$ROOT/scripts/doctor.sh"
[[ "$(uname -s)" == Darwin ]] || { echo "Bu kurulum yalnız macOS içindir." >&2; exit 1; }

step() { printf '\n▶ %s\n' "$1"; }
ok() { printf '  ✓ %s\n' "$1"; }
note() { printf '  %s\n' "$1"; }
# ask <question> [E|H]: yes on e/evet/y; the default answer is E unless H is given.
ask() {
  local answer default="${2:-E}"
  if [[ "$default" == E ]]; then printf '  %s [E/h] ' "$1"; else printf '  %s [e/H] ' "$1"; fi
  read -r answer || answer=""
  answer="$(printf '%s' "${answer:-$default}" | tr 'EHYN' 'ehyn')"
  [[ "$answer" == e* || "$answer" == y* ]]
}
stop() {
  note "$1"
  note "Eksiği tamamlayınca Kurulum.command'ı yeniden çalıştır; kurulu olanlara dokunmadan kaldığı yerden devam eder."
  exit 1
}

# set_env <key> <value>: the key's line in .env, written in place.
set_env() {
  if grep -q "^$1=" "$ROOT/.env"; then
    KEY="$1" VALUE="$2" perl -pi -e 's/^\Q$ENV{KEY}\E=.*$/$ENV{KEY}=$ENV{VALUE}/' "$ROOT/.env"
  else
    printf '%s=%s\n' "$1" "$2" >>"$ROOT/.env"
  fi
}

# A clone of mf-mobile in the usual places, for the question's default.
find_app_repo() {
  local dir
  for dir in "$HOME/Desktop/Projects/mf-mobile" "$HOME/Projects/mf-mobile" "$HOME/Developer/mf-mobile" "$HOME/Desktop/mf-mobile"; do
    [[ -f "$dir/android/app/build.gradle" ]] && { echo "$dir"; return; }
  done
  find "$HOME/Desktop" "$HOME/Projects" "$HOME/Developer" -maxdepth 4 -type d -name mf-mobile 2>/dev/null | sed -n 1p
}

echo "MediFinder test projesi kurulumu: $ROOT"
echo "Her kurulumdan, lisanstan ve indirmeden önce sorarım; kurulu olanlara dokunmam."

# A copy that came over AirDrop or a download carries macOS's quarantine mark,
# which stops a double-click on the project's .command and app.
if xattr -p com.apple.quarantine "$ROOT/Kurulum.command" >/dev/null 2>&1; then
  step "macOS karantina işareti"
  note "Klasör AirDrop ya da indirmeyle gelmiş; macOS dosyalarını \"internetten gelen\" diye işaretlemiş."
  if ask "Proje klasöründeki işaret kaldırılsın mı?"; then
    # git's own files are read-only and keep their mark, which does no harm.
    xattr -dr com.apple.quarantine "$ROOT" 2>/dev/null
    if xattr -p com.apple.quarantine "$ROOT/Kurulum.command" >/dev/null 2>&1; then note "Kaldırılamadı."; else ok "Kaldırıldı"; fi
  fi
fi

step "Xcode komut satırı araçları (git, python3)"
if has_clt; then
  ok "Kurulu"
else
  note "macOS bir kurulum penceresi açacak: \"Yükle\"ye bas. Bitince burada kendiliğinden devam ederim."
  ask "Pencere açılsın mı?" || stop "Bu araçlar olmadan devam edemem."
  xcode-select --install >/dev/null 2>&1 || true
  note "Bekliyorum…"
  for _ in $(seq 1 360); do
    has_clt && break
    sleep 10
  done
  has_clt || stop "Kurulum bitmedi."
  ok "Kuruldu"
fi

step "Homebrew (gerisi ondan kurulur)"
if has_brew; then
  ok "Kurulu"
else
  note "Homebrew'ün kendi kurulum betiği çalışır; Mac'in şifresini sorar."
  ask "Homebrew kurulsun mu?" || stop "Homebrew olmadan devam edemem."
  /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)" || stop "Homebrew kurulamadı."
  has_brew || stop "Homebrew bulunamadı: $BREW"
  ok "Kuruldu"
fi
eval "$("$BREW" shellenv)"
# New Terminal windows find brew's tools only with this line in ~/.zprofile.
if ! grep -qs 'brew shellenv' "$HOME/.zprofile"; then
  if ask "Terminal'in Homebrew araçlarını bulması için ~/.zprofile'a bir satır eklensin mi?"; then
    printf '\neval "$(%s shellenv)"\n' "$BREW" >>"$HOME/.zprofile" && ok "Eklendi"
  fi
fi

step "Araçlar: Node.js, Java 17, Maestro, Android SDK araçları, adb"
formulae=()
casks=()
has_node || formulae+=(node)
has_java17 || formulae+=(openjdk@17)
has_maestro || formulae+=(mobile-dev-inc/tap/maestro)
has_sdkmanager || casks+=(android-commandlinetools)
has_adb || casks+=(android-platform-tools)
if [[ ${#formulae[@]} -eq 0 && ${#casks[@]} -eq 0 ]]; then
  ok "Hepsi kurulu"
else
  note "Kurulacak: ${formulae[*]+${formulae[*]}} ${casks[*]+${casks[*]}}"
  ask "Homebrew ile kurulsun mu?" || stop "Bunlar olmadan testler koşmaz."
  if [[ ${#formulae[@]} -gt 0 ]]; then "$BREW" install "${formulae[@]}" || stop "Kurulamadı."; fi
  if [[ ${#casks[@]} -gt 0 ]]; then "$BREW" install --cask "${casks[@]}" || stop "Kurulamadı."; fi
  ok "Kuruldu"
fi

step "Bu Mac'in ayarları (.env) ve uygulamanın kodu (mf-mobile)"
if has_env; then
  ok ".env var"
else
  cp "$ROOT/.env.example" "$ROOT/.env" && set_env ANDROID_SERIAL emulator-5554 && ok ".env, .env.example'dan oluşturuldu (testler Android emülatöründe)"
fi
if has_app_repo; then
  ok "Uygulamanın kodu: $(app_repo)"
else
  note "Testler paketleri mf-mobile'ın kodundan derler; ona hiçbir şey yazılmaz. Bu Mac'te nerede?"
  guess="$(find_app_repo)"
  while :; do
    printf '  Klasörün yolu%s: ' "${guess:+ [$guess]}"
    read -r path || path="$guess"
    path="${path:-$guess}"
    path="${path/#\~/$HOME}"
    if [[ -n "$path" && -d "$path/.git" && -f "$path/android/app/build.gradle" ]]; then
      set_env APP_REPO "$path" && ok "Kaydedildi: $path"
      break
    fi
    [[ -n "$path" ]] || stop "mf-mobile'ı GitHub'dan bu Mac'e klonla, sonra yerini söyle."
    note "Orada mf-mobile yok (android/app/build.gradle bulunamadı). Boş bırakırsan çıkarım."
    guess=""
  done
fi
# The accounts file has passwords in it: readable by its owner only, also
# after a copy from another Mac.
accounts="$(setup_env_value ACCOUNTS_FILE)"
accounts="${accounts:-$HOME/.config/mf-qa/accounts.json}"
accounts="${accounts/#\~/$HOME}"
if [[ -f "$accounts" ]]; then
  chmod 600 "$accounts" && ok "Hesap dosyası var; izni yalnız sana açık"
else
  note "Hesap dosyası yok: hesapları panelin Hesaplar sayfasından eklersin ya da eski Mac'teki dosyayı taşırsın."
fi

step "Android SDK"
export JAVA_HOME="$JAVA17_HOME" ANDROID_HOME
if sdk_licensed; then
  ok "Lisanslar kabul edilmiş"
else
  note "Android SDK'yı kullanmak için Google'ın lisanslarını kabul etmen gerekiyor: her lisans ekranda çıkınca okuyup y yazarsın."
  ask "Lisanslar gösterilsin mi?" || stop "Lisanslar kabul edilmeden SDK paketleri kurulamaz."
  "$SDKMANAGER" --licenses
  sdk_licensed || stop "Lisanslar kabul edilmedi."
  ok "Kabul edildi"
fi
missing_packages=()
while IFS= read -r package; do
  [[ -z "$package" ]] || missing_packages+=("$package")
done <<<"$(sdk_missing)"
if [[ ${#missing_packages[@]} -eq 0 ]]; then
  ok "Paketler kurulu: $(sdk_wanted | tr '\n' ' ')"
else
  note "İndirilecek: ${missing_packages[*]} (birkaç GB; 10–20 dk)"
  ask "İndirilip kurulsun mu?" || stop "Bunlar olmadan Android paketi derlenemez, emülatör açılmaz."
  "$SDKMANAGER" --install "${missing_packages[@]}" || stop "SDK paketleri kurulamadı."
  ok "Kuruldu"
fi

step "Android emülatörü ($AVD_NAME)"
if has_avd; then
  ok "Var"
elif ask "Şimdi oluşturulup hazırlansın mı? (2–3 dk; penceresi açılır, dili Türkçe, konumu İstanbul yapılır)"; then
  "$ROOT/scripts/android-emulator.sh" start && ok "Hazır"
else
  note "İlk test koşusu onu kendisi oluşturur."
fi

step "MF Test Paneli uygulaması"
if has_dashboard_app; then
  ok "Kurulu"
else
  other="$(dashboard_app_root)"
  default=E
  if [[ -n "$other" ]]; then
    note "Kurulu uygulama başka bir klasörü açıyor: $other"
    default=H
  fi
  if ask "Uygulama bu klasör için kurulup panel açılsın mı?" "$default"; then
    "$ROOT/scripts/install-dashboard.sh" && ok "Kuruldu; panel açıldı"
  else
    note "Panel elle de açılır: scripts/dashboard.sh"
  fi
fi

step "iOS simülatörü (isteğe bağlı)"
if [[ -z "$(xcode_app)" ]]; then
  note "Xcode yok. iOS'ta da test koşmak istersen App Store'dan Xcode'u kur, sonra Kurulum.command'ı yeniden çalıştır."
elif ask "iOS simülatöründe de test koşacak mısın?"; then
  if ! has_xcode; then
    note "Xcode seçili değil; seçmek Mac'in şifresini ister."
    ask "Seçilsin mi?" && sudo xcode-select -s "$(xcode_app)/Contents/Developer"
  fi
  if has_xcode && ! xcode_licensed; then
    note "Xcode'un lisansını okuyup kabul etmen gerekiyor (sonunda agree yazarsın; Mac'in şifresi sorulur)."
    ask "Lisans gösterilsin mi?" && sudo xcodebuild -license
  fi
  if has_xcode && xcode_licensed; then
    if ! has_ios_runtime; then
      ask "iOS simülatör sürümü indirilsin mi? (birkaç GB)" && xcodebuild -downloadPlatform iOS
    fi
    if ! has_pod; then
      ask "CocoaPods kurulsun mu? (iOS paketi derlemek için)" && "$BREW" install cocoapods
    fi
    if ! has_ios_sim && has_ios_runtime; then "$ROOT/scripts/ios-simulator.sh" create; fi
    if has_ios_sim && has_pod; then ok "Hazır: $SIM_NAME"; else note "iOS için eksik kaldı; aşağıdaki listede görünür."; fi
  else
    note "Xcode lisansı kabul edilmeden iOS kurulamaz."
  fi
else
  note "Geçildi."
fi

step "Projenin kendi testleri"
mkdir -p "$ROOT/build/logs"
if node --test "$ROOT"/scripts/tests/*.test.mjs >"$ROOT/build/logs/setup-tests.log" 2>&1; then
  ok "Geçti: $(sed -n 's/^ℹ pass //p' "$ROOT/build/logs/setup-tests.log") test"
else
  note "Kalan test var: $ROOT/build/logs/setup-tests.log"
fi

step "Durum"
doctor_report
missing=$?
echo
if [[ "$missing" -eq 0 ]]; then
  echo "Kurulum tamam. Sıradakiler:"
  echo "  1. Panelin Hesaplar sayfasından test hesaplarını ekle (hesap dosyasını taşıdıysan gerek yok)."
  echo "  2. Paketler'den ilk test paketini hazırla: commit'i yaz, \"Paketi hazırla\"ya bas (ilk derleme 15–25 dk)."
  echo "  3. Claude'u bu klasörde aç: /automate-case, /test-plan ve /linear-bug burada çalışır (Rehber › Claude becerileri)."
else
  echo "$missing eksik kaldı; yukarıdaki → satırları ne yapılacağını söylüyor."
fi
exit "$missing"
