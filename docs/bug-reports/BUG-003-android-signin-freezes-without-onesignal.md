# Hata kaydı: Android'de OneSignal anahtarı olmayan pakette girişten sonra uygulama açılış ekranında donuyor

| | |
|---|---|
| Önem | Orta |
| Öncelik | Sonraki sürümde (test paketlerimiz geçici çözümle çalışıyor; anahtarsız her derlemede giriş donuyor) |
| Paket | 1.6.6 (248), commit `9ad24e77` |
| Ortam | Test (apiv3) |
| Cihaz | Emülatör "MF_QA_Pixel" (Android 16) |
| Dil ve hesap | Türkçe; hasta |
| Sıklık | Her seferinde (3 denemede 3) |
| İlgili test | `maestro/flows/auth/signin-email-password.yaml`, `TC-GIRIS-013` |
| Linear | — |

## Adımlar

1. Android paketini `ONESIGNAL_APP_ID` boş olarak derle. Test paketlerimiz böyle derlenir (`scripts/build-android.sh`); anahtarı olmayan bir geliştirici derlemesi de aynıdır.
2. Uygulamayı aç, karşılama ekranında "Giriş / Kayıt"a dokun.
3. Hasta hesabının e-postasını ve şifresini yazıp "Giriş Yap"a dokun.

## Beklenen

Giriş tamamlanır ve ana sayfa hesapla açılır (TC-GIRIS-013). Uygulama, anahtar yokken OneSignal'ı bilerek başlatmıyor (`App.tsx`: "Missing app id; initialization skipped."); başlatılmamış OneSignal'a kullanıcı bağlamaya da çalışmamalı. Aynı commit'in iOS simülatör paketinde giriş çalışıyor (3 denemede 3).

## Gerçekleşen

"Giriş Yap"a dokunduktan yaklaşık 3 saniye sonra ekran açılış logosuna döner ve orada kalır. Uygulama kapanmaz, ama hiçbir dokunuşa tepki vermez; ancak kapatılıp yeniden açılınca kullanılabilir.

## Kanıt

- Cihaz kaydı (logcat), girişten hemen sonra:
  - `ReactHost{0}.handleHostException(message = "Must call 'initWithContext' before 'login'")`
  - ardından `ReactHost{0}.getOrCreateDestroyTask(): Starting React Native destruction`
  - Sonraki denemelerde mesaj `OneSignal initWithContext failed.`; sonuç aynı.
- Maestro raporu: `reports/2026-11-04_1350-test-signin-email-password/report.html` (3 tekrarın üçü de kaldı). Panelde koşunun "Çökmeler" bölümünde üç kayıt var ("Uygulama çöktü (React Native arayüzü kapandı)"), tam cihaz kayıtları `crashes/` klasöründe. Hata anının ekran görüntüsünde yalnız açılış logosu görünüyor.
- iOS'ta aynı test: `reports/2026-11-04_1358-test-signin-email-password/` (3/3 geçti).

## Notlar

- **Kod:** `src/store/authStore.ts`, `setSession` (satır 166 ve 168), oturum açılınca her durumda `OneSignal.login(String(me.id))` ve `OneSignal.User.addEmail(...)` çağırıyor; çıkışta (satır 237) `OneSignal.logout()` da öyle. `App.tsx` (satır 321–325) ise `ONESIGNAL_APP_ID` boşsa `OneSignal.initialize`'ı atlıyor.
- **Neden Android'de:** Android'deki OneSignal SDK'sı başlatılmadan çağrılınca istisna fırlatıyor. React Native'in yeni mimarisi (bridgeless) bunu kurtarılamaz sayıp React örneğini yok ediyor; süreç açık kaldığı için sistem bunu çökme olarak yazmıyor. iOS SDK'sı aynı çağrıda istisna fırlatmıyor.
- **Öneri:** `login`, `User.addEmail` ve `logout` çağrılarını, `initialize`'ı atlayan koşulun aynısıyla korumak. Örneğin anahtar yoksa ya da OneSignal başlatılmadıysa hiç çağrılmasınlar.
- **Kullanıcıya etkisi:** Mağaza paketinde anahtar dolu olduğu için kullanıcılar bunu görmüyor. Ancak `setSession`, `OneSignal.initialize`'dan önce çalışırsa (ör. kayıtlı oturumla açılışta) aynı donma kullanıcıda da görülebilir (doğrulanmalı).
- **Çıkış:** Anahtarsız pakette çıkış yapmak da aynı yoldan donabilir (doğrulanmalı).
- **Test paketlerimiz:** Test cihazlarının push kitlesine girmemesi için anahtarı boşaltıyordu (`scripts/build-android.sh`, `scripts/build-ios-sim.sh`). Bu yüzden Android'de hesapla giriş yapan hiçbir test geçemiyordu.
- **Geçici çözüm (2026-11-04):** Android test paketimiz artık OneSignal'a hiçbir projeye ait olmayan bir kimlik veriyor (`00000000-0000-4000-8000-000000000000`). OneSignal başlıyor; sunucusu bu kimliğin isteklerini 401/403 ile reddediyor ve tekrar denemiyor; izin penceresi çıkmıyor. Aynı commit'le yeniden derlenen paketle bu test 3 denemede 3 geçti, bütün Android testleri 23/23 geçti (`reports/2026-11-04_1419-test-signin-email-password/`, `reports/2026-11-04_1423-test-all/`). Reddedilen istekler test hesabının kimliğini ve e-postasını da taşıyor; mağaza sürümü gerçek kullanıcılar için aynısını gönderiyor. Hata, anahtarı olmayan derlemeler için açık kalıyor.
- **İlk görüldüğü:** 2026-11-04. Bu kurulumdaki ilk hesaplı test olan TC-GIRIS-013 yazılırken görüldü.
