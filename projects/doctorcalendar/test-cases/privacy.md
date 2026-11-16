# Gizlilik: sağlık verisi analitik ve reklam SDK'larına gitmiyor

Kimlik öneki: `TC-DC-GIZLILIK`. Uygulamadaki analitik, reklam ve çökme raporlama SDK'larının envanteri; randevu, hasta ve not akışlarında uygulamanın hangi sunuculara ne gönderdiğinin ağ izleyiciyle denetimi; mağaza gizlilik etiketleriyle karşılaştırma.

Senaryolar dc-mobile `origin/dev` commit `e12b821` (12 Kasım 2026) kodundan yazıldı. Envanter `package.json`, `app.json`, `eas.json`, `android/app/build.gradle`, `android/app/src/main/AndroidManifest.xml` ve `src/` taramasından; dış adresler `src/lib/env.ts`, `src/api/client.ts`, `src/features/auth/medifinder.ts`, `src/features/auth/sections/medifinder-web-sheet.tsx`, `src/features/settings/queries.ts`, `src/features/reports/queries.ts` ve `Linking.openURL` çağrılarından alındı. Gereksinim: Linear DOC-681.

**Koddaki durum (`e12b821`):** Uygulamada analitik, reklam ya da çökme raporlama SDK'sı yok. `package.json`'da Firebase, Google Analytics, Crashlytics, Sentry, Amplitude, Segment, PostHog, Mixpanel, OneSignal, Facebook SDK, AppsFlyer, Adjust, Google Mobile Ads ya da `expo-tracking-transparency` bulunmuyor; `src/`'de olay gönderen kod yok; Android bildiriminde bu SDK'ların anahtarı yok. Uygulamanın kendiliğinden konuştuğu sunucular:
- `apiv3.doctorcalendar.com`: uygulamanın kendi API'si (birinci taraf; hasta verisi burada olağan).
- `u.expo.dev`: `expo-updates`, her açılışta OTA güncelleme denetimi (`EXPO_UPDATES_CHECK_ON_LAUNCH: ALWAYS`).
- Görsel adresleri (`expo-image`): profil ve MediFinder fotoğraflarının sunucuları (doğrulanmalı: hangi alan adları).

Kullanıcı bir şeye dokununca açılanlar: "MediFinder ile giriş"te `dash.medifinder.com` sayfası uygulamanın içindeki WebView'de; Google Takvim bağlantısında Google'ın giriş sayfası (dış tarayıcı); görüşme linki, ICS takvim linki, Randevu Sayfası linki ve Raporlar CSV'si sistemin paylaşım ya da tarayıcısıyla.

## Güvenlik kuralı

- Testler yalnız apiv3'teki test hasta kartlarıyla yapılır; gerçek hasta adı, telefonu ya da notu kullanılmaz. Randevu kaydı test hastasının numarasına SMS ya da e-posta gönderebilir: test hastası ekibin kendi numarasıyla açılır.
- Ağ kayıtları (mitmproxy dosyaları) token ve oturum çerezi içerir: rapora yalnız host listesi ve ilgili alan adları yazılır; kayıt dosyası paylaşılmaz ve test bitince silinir.
- Test bitince emülatörün vekil (proxy) ayarı mutlaka kaldırılır: `adb shell settings put global http_proxy :0`. Açık kalan vekil, mitmproxy kapanınca uygulamanın bütün isteklerini düşürür.
- Ortak `dolu` hesabında oluşturulan test randevuları test sonunda iptal edilir.

## Senaryo listesi

| Kimlik | Başlık | Linear | Öncelik | Otomasyon |
|---|---|---|---|---|
| TC-DC-GIZLILIK-001 | SDK envanteri: pakette analitik, reklam ya da çökme SDK'sı yok | DOC-681 | P1 | elle kalır |
| TC-DC-GIZLILIK-002 | Açılış, giriş ve sekmeler: uygulamanın bağlandığı sunucular | DOC-681 | P1 | elle kalır |
| TC-DC-GIZLILIK-003 | Randevu oluştur, düzenle, iptal et: üçüncü tarafa hasta verisi gitmez | DOC-681 | P0 | elle kalır |
| TC-DC-GIZLILIK-004 | Hasta kartı, arama ve not: ekran görüntüleme olayı ve hasta adı dışarı gitmez | DOC-681 | P1 | elle kalır |
| TC-DC-GIZLILIK-005 | OTA güncelleme isteği yalnız teknik alan taşır | DOC-681 | P2 | elle kalır |
| TC-DC-GIZLILIK-006 | "MediFinder ile giriş" WebView'i: MediFinder sayfasının üçüncü taraf istekleri | DOC-681 | P2 | elle kalır |
| TC-DC-GIZLILIK-007 | Kullanıcının başlattığı dış bağlantılar ve paylaşım | DOC-681 | P2 | elle kalır |
| TC-DC-GIZLILIK-008 | Mağaza gizlilik etiketleri SDK ve olay tablosuyla uyumlu | DOC-681 | P2 | elle kalır |

**Ortak ön koşullar**
- Play paketi 1.0.2 (21), Android emülatörde. API `apiv3.doctorcalendar.com`. Bir hekim hesabıyla giriş yapılmış (`doctorcalendar://dev-login` yalnız geliştirme paketlerinde çalışır; Play paketinde giriş ekranından girilir).
- testID'ler `e12b821`'de var; Play paketinin taşıyıp taşımadığı (doğrulanmalı). Bu dosyadaki senaryolar ağ izleyici gerektirdiği için elle koşulur; Maestro ağ trafiğini okumaz. Arayüz adımları için var olan flow'lar sürücü olarak kullanılabilir (randevu: `appointment-new-patient.yaml`, `appointment-contact-role.yaml`; hasta: `patient-edit.yaml`, `patient-notes.yaml`), ama onlar da `dev-login` ile girdiği için Play paketinde giriş adımı elle yapılır.
- Ağ izleyici: Mac'te mitmproxy, emülatörde `adb shell settings put global http_proxy <Mac-IP>:8080`. Play (yayın) paketi kullanıcı sertifikasına güvenmez (paket ağ güvenliği yapılandırması taşımıyor): mitmproxy şifreli içeriği açmaya çalışırsa uygulamanın istekleri düşer. Bu yüzden host düzeyi denetim TLS geçirme moduyla yapılır: `mitmproxy --ignore-hosts '.*'` (her bağlantının hedef alan adı görünür, içerik görünmez). Beklenmeyen bir üçüncü taraf alan adı çıkarsa içeriğini görmek için geliştirme paketi ya da sistem sertifikası kurulabilen bir emülatör gerekir (doğrulanmalı).
- Emülatörün kendi Google hizmetleri (Play Hizmetleri, `*.googleapis.com`, `connectivitycheck.gstatic.com`) uygulamadan bağımsız trafik üretir. Uygulamaya ait olanı ayırmak için her senaryodan önce mitmproxy kaydı temizlenir ve yalnız uygulama ön plandayken oluşan bağlantılar değerlendirilir; gerekirse emülatörde arka plan Google hesap eşitlemesi kapatılır.
- Test hastası: adı ve soyadı ayırt edilebilir bir test değeri (ör. "Gizlilik Testhasta"), ekibin kendi telefonu, not "GIZLILIK-NOT-123", hizmet adı ayırt edilebilir olan bir hizmet. Bu değerler mitmproxy'de aranır.

### TC-DC-GIZLILIK-001 · SDK envanteri: pakette analitik, reklam ya da çökme SDK'sı yok

- **Linear:** `DOC-681`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Play'den indirilen 1.0.2 (21) APK'sı (Mac'te). dc-mobile deposunun Play paketine denk gelen commit'i (doğrulanmalı: hangi commit).
- **Teknik:** Denetim listesi (statik inceleme).
- **Otomasyon:** Elle kalır: paket ve kod incelemesi. Komutlar: `unzip -p base.apk 'classes*.dex' | LC_ALL=C grep -a -c <paket-yolu>` (ör. `firebase/analytics`, `gms/measurement`, `crashlytics`, `io/sentry`, `onesignal`, `facebook/appevents`, `mixpanel`, `appsflyer`, `adjust/sdk`, `gms/ads`); `package.json` ve `app.json` okunur.

**Adımlar**
1. `package.json` bağımlılıklarını ve `app.json` eklentilerini oku.
2. APK'nın dex dosyalarında analitik, reklam ve çökme SDK'larının paket yollarını ara.
3. APK'daki `AndroidManifest.xml`'de bu SDK'ların `meta-data` anahtarlarını (ör. `com.google.firebase`, `com.google.android.gms.ads`, `io.sentry`) ara.
4. Bulunanları "SDK, platform, amaç, giden veri" tablosu olarak DOC-681'e eklenmek üzere yaz.

**Beklenen sonuç**
- 1: Analitik, reklam ya da çökme raporlama paketi yok. Ağa çıkan modüller yalnız `expo-updates`, `expo-image`, `react-native-webview` ve sistem bağlantıları (`expo-linking`, `expo-sharing`).
- 2: Arananların hiçbiri yok. ("amplitude" ve "segment" geçen sınıflar Android'in animasyon ve metin sınıflarıdır, SDK değildir.)
- 3: Bu SDK'lara ait anahtar yok; yalnız `expo.modules.updates.*` anahtarları var.
- 4: Tablo hazır: analitik ve reklam SDK'sı yok; tek üçüncü taraf otomatik istek Expo güncelleme sunucusu (TC-DC-GIZLILIK-005).

### TC-DC-GIZLILIK-002 · Açılış, giriş ve sekmeler: uygulamanın bağlandığı sunucular

- **Linear:** `DOC-681`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** mitmproxy TLS geçirme modunda, emülatör vekili ayarlı. Uygulama tamamen kapalı.
- **Teknik:** Durum geçişi: soğuk açılış → giriş → sekmeler arası gezinti.
- **Otomasyon:** Elle kalır: ağ izleyici gerekir. Arayüz adımları için seçiciler: `id: tab-index`, `id: tab-appointments`, `id: tab-more`, `id: more-reports`, `id: more-settings`; geliştirici flow'u `smoke.yaml` (girişi `dev-login` ile yaptığı için Play paketinde giriş elle).

**Adımlar**
1. mitmproxy kaydını temizle; uygulamayı aç.
2. E-postayla giriş yap.
3. Ana Sayfa, Randevular, Takvim, Mesajlar ve Daha Fazla sekmelerini sırayla aç; Daha Fazla > Raporlar ve Ayarlar'ı aç.
4. Uygulamayı arka plana al, 1 dakika bekle, öne getir.
5. Kayıttaki alan adlarını listele.

**Beklenen sonuç**
- 1: Açılışta `u.expo.dev` (güncelleme denetimi) ve `apiv3.doctorcalendar.com` bağlantıları görünür.
- 2: Giriş isteği yalnız `apiv3.doctorcalendar.com`'a gider.
- 3: Yeni bağlantılar yalnız `apiv3.doctorcalendar.com` ve görsel sunucularıdır (doğrulanmalı: alan adları).
- 4: Arka planda ya da öne gelişte analitik, reklam ya da çökme raporlama alan adına (ör. `app-measurement.com`, `firebaselogging`, `sentry.io`, `api.amplitude.com`, `graph.facebook.com`, `doubleclick.net`) bağlantı yoktur.
- 5: Liste rapora yazılır; beklenmeyen üçüncü taraf alan adı varsa senaryo kalır ve içeriği ayrıca incelenir.

### TC-DC-GIZLILIK-003 · Randevu oluştur, düzenle, iptal et: üçüncü tarafa hasta verisi gitmez

- **Linear:** `DOC-681`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P0 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Ortak ön koşullardaki test hastası, not ve hizmet. mitmproxy açık, kayıt temiz.
- **Teknik:** Durum geçişi: oluşturuldu → düzenlendi → iptal edildi; her adımda ağ kaydı denetimi.
- **Otomasyon:** Elle kalır: ağ izleyici gerekir (DOC-681 kabul ölçütü). Arayüz sürücüsü olarak seçiciler: `id: tab-appointments`, `id: appointments-add`, `id: appointment-form-new-patient`, `id: patient-new-first-name`, `id: patient-new-last-name`, `id: patient-new-phone`, `id: patient-new-footer-primary`, `id: appointment-form-date`, `id: appointment-form-time`, `id: appointment-form-time-sheet-start`, `id: appointment-form-time-sheet-apply`, `id: appointment-form-footer-primary`; detay `doctorcalendar://appointments/<id>`, `id: appointment-detail-screen`. Geliştirici flow'ları `appointment-new-patient.yaml`, `appointment-contact-role.yaml` (sürücü olarak).

**Adımlar**
1. Randevular > "+" ile test hastasına, ayırt edilebilir hizmetle ve "GIZLILIK-NOT-123" notuyla bir randevu oluştur.
2. Randevuyu aç; saatini ve notunu değiştirip kaydet.
3. Randevuyu iptal et.
4. Kayıtta `apiv3.doctorcalendar.com` dışındaki bütün bağlantıları listele.
5. İçerik görülebilen bir ortamda (geliştirme paketi) aynı adımları yinele ve üçüncü taraf isteklerde test değerlerini ara: hasta adı, soyadı, telefon, hizmet adı, not.

**Beklenen sonuç**
- 1: Randevu kaydedilir. Yeni bağlantılar yalnız `apiv3.doctorcalendar.com`'adır.
- 2: Değişiklik kaydedilir; üçüncü taraf bağlantı yoktur.
- 3: İptal edilir; üçüncü taraf bağlantı yoktur.
- 4: Liste boştur ya da yalnız `u.expo.dev` ve görsel sunucuları içerir.
- 5: Hiçbir üçüncü taraf istekte hasta adı, hizmet adı, not ya da telefon geçmez.

### TC-DC-GIZLILIK-004 · Hasta kartı, arama ve not: ekran görüntüleme olayı ve hasta adı dışarı gitmez

- **Linear:** `DOC-681`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Test hastası. mitmproxy açık, kayıt temiz.
- **Teknik:** Denetim listesi: hasta verisi gösteren her ekran için ağ kaydı.
- **Otomasyon:** Elle kalır: ağ izleyici gerekir. Sürücü seçiciler: `doctorcalendar://patients/<id>`, `id: patient-profile-screen`, `id: patient-profile-card-link`, `id: patient-edit-first-name`, `id: patient-edit-footer-primary`, `id: patient-profile-notes-add`, `id: patient-profile-notes-sheet-title`, `id: patient-profile-notes-sheet-body`, `id: patient-profile-notes-sheet-save`. Geliştirici flow'ları `patient-edit.yaml`, `patient-notes.yaml` (sürücü olarak).

**Adımlar**
1. Aramada test hastasının adını ara; hasta kartını aç.
2. Hastanın klinik öyküsünü aç.
3. Hasta bilgilerini düzenle (ilçeyi değiştir) ve kaydet.
4. "GIZLILIK-NOT-123" başlıklı bir hasta notu ekle, sonra sil.
5. Kayıttaki üçüncü taraf bağlantıları listele.

**Beklenen sonuç**
- 1: Arama ve kart istekleri yalnız `apiv3.doctorcalendar.com`'a gider; ekran görüntüleme olayı gönderen bir bağlantı yoktur.
- 2: Aynı.
- 3: Aynı.
- 4: Aynı.
- 5: Liste boştur ya da yalnız `u.expo.dev` ve görsel sunucuları içerir; hiçbirinin adresinde (yol ya da sorgu) hasta adı geçmez.

### TC-DC-GIZLILIK-005 · OTA güncelleme isteği yalnız teknik alan taşır

- **Linear:** `DOC-681`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** İçeriği görülebilen ortam (geliştirme paketi ya da sistem sertifikalı emülatör; doğrulanmalı: geliştirme paketi güncelleme denetimi yapıyor mu). mitmproxy açık.
- **Teknik:** Denetim listesi.
- **Otomasyon:** Elle kalır: ağ izleyici ve içerik okuma gerekir.

**Adımlar**
1. Uygulamayı tamamen kapatıp aç.
2. `u.expo.dev` isteğinin adresini ve başlıklarını oku.

**Beklenen sonuç**
- 1: Açılışta `u.expo.dev`'e bir istek gider.
- 2: İstek yalnız teknik alanlar taşır (platform, çalışma zamanı sürümü, kanal, güncelleme kimliği gibi `expo-*` başlıklar). Hesap, hasta ya da randevu bilgisi yoktur.

### TC-DC-GIZLILIK-006 · "MediFinder ile giriş" WebView'i: MediFinder sayfasının üçüncü taraf istekleri

- **Linear:** `DOC-681`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** misafir/oturumsuz
- **Ön koşul ve test verisi:** Oturum kapalı. mitmproxy TLS geçirme modunda.
- **Teknik:** Denetim listesi.
- **Otomasyon:** Elle kalır: ağ izleyici gerekir. Giriş ekranında testID yok; sürücü seçici `text: "MediFinder ile giriş yap"`.

**Adımlar**
1. Giriş ekranında "MediFinder ile giriş yap"a dokun; sayfa yüklensin.
2. Sayfayı kapat (girişi tamamlama).
3. Kayıttaki bağlantıları listele.

**Beklenen sonuç**
- 1: Uygulamanın içinde `dash.medifinder.com` giriş sayfası açılır.
- 2: Giriş ekranına dönülür.
- 3: `dash.medifinder.com` ve sayfanın yüklediği alan adları görünür. Sayfa MediFinder'ın kendi analitik araçlarını yüklüyorsa (ör. Google Tag Manager) bu DoctorCalendar uygulamasının değil, MediFinder web sayfasının trafiğidir; liste MediFinder'ın ayrı gizlilik işine iletilir. Bu sayfaya DoctorCalendar'dan hasta verisi gönderilmez: adres yalnız `intent=doctorcalendar` taşır (doğrulanmalı: mağaza etiketinde WebView içeriğinin nasıl sayılacağı).

### TC-DC-GIZLILIK-007 · Kullanıcının başlattığı dış bağlantılar ve paylaşım

- **Linear:** `DOC-681`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Görüşme linki olan bir test randevusu; Raporlar'da veri. mitmproxy açık.
- **Teknik:** Denklik sınıfları: tarayıcıda açılan bağlantı, paylaşım penceresi, dosya paylaşımı.
- **Otomasyon:** Elle kalır: sistem tarayıcısı ve paylaşım penceresi uygulamanın dışında. Sürücü seçiciler: `doctorcalendar://settings/calendars`, `id: calendars-provider-google-connect` (geliştirici flow'u `calendars-google-connect.yaml`, Google giriş sayfasında durur); `id: more-reports`.

**Adımlar**
1. Ayarlar > Bağlı Takvimler'de Google için "Bağla"ya dokun; Google sayfası açılınca geri dön.
2. Raporlar'da CSV dışa aktarmayı başlat; paylaşım penceresini kapat (hiçbir uygulamaya gönderme).
3. Bir randevunun görüşme linkine dokun; tarayıcıyı kapat.
4. Kayıttaki bağlantıları ve tarayıcıya giden adresleri incele.

**Beklenen sonuç**
- 1: Google'ın giriş sayfası tarayıcıda açılır; adres yalnız OAuth alanlarını taşır, hasta bilgisi taşımaz.
- 2: Paylaşım penceresi açılır; dosya kullanıcı bir hedef seçmeden hiçbir yere gitmez (CSV hasta verisi içerebilir; paylaşım kullanıcının kararıdır).
- 3: Görüşme adresi tarayıcıda açılır; adreste hasta adı geçmez (doğrulanmalı: görüşme linkinin biçimi).
- 4: Bu bağlantılar yalnız kullanıcının dokunuşuyla oluşur; arka planda kendiliğinden üçüncü taraf istek yoktur.

### TC-DC-GIZLILIK-008 · Mağaza gizlilik etiketleri SDK ve olay tablosuyla uyumlu

- **Linear:** `DOC-681`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** TC-DC-GIZLILIK-001 tablosu. Google Play "Veri güvenliği" ve App Store "Uygulama Gizliliği" bölümlerine okuma erişimi (geliştirici ekibinden).
- **Teknik:** Karşılaştırma tablosu.
- **Otomasyon:** Elle kalır: mağaza konsolu incelemesi.

**Adımlar**
1. Google Play'deki "Veri güvenliği" bölümünü oku.
2. App Store'daki "Uygulama Gizliliği" etiketini oku.
3. İkisini SDK tablosuyla ve TC-DC-GIZLILIK-002 / 003 host listesiyle karşılaştır.

**Beklenen sonuç**
- 1: Sağlık verisi ve kişisel bilgiler "uygulamanın işlevi için" toplanan veri olarak beyan edilir; "analitik" ya da "reklam" amacıyla paylaşılan veri yoktur.
- 2: "Sizi izlemek için kullanılan veri" ve "Size bağlı veri"de analitik ya da reklam amaçlı sağlık verisi yoktur.
- 3: Etiketler tabloyla uyumludur; uyumsuzluk varsa (ör. etiket analitik beyan ediyor ama SDK yok, ya da tersi) rapora yazılır.

## Kapsam dışı not

- Android'de `allowBackup="true"`: uygulamanın yerel deposu (MMKV; çevrimdışı değişiklik kuyruğu burada tutuluyor) Google'ın otomatik yedeğine girebilir; yedek kuralları yalnız `expo-secure-store` anahtarlarını dışarıda bırakıyor (doğrulanmalı). Bu bir SDK değil; KVKK açısından ayrıca değerlendirilmeli.
