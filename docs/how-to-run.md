# Testleri çalıştırma (iOS)

Bu belge, MediFinder testlerinin bu Mac'te nasıl derlenip çalıştırıldığını anlatır. Komutlar proje klasöründe (`ayca-test-automation`) çalıştırılır.

## Kurulu olanlar

- Xcode 27.1 (`/Applications/Xcode-27.1.0.app`). Uygulama yalnızca bununla derleniyor; Mac'in varsayılan Xcode'u 26.2 olarak kaldı ve diğer projeler onu kullanıyor.
- Java 17, CocoaPods ve Maestro 2.12 (Homebrew ile kuruldu)
- Test simülatörü: "MF QA iPhone 17" (iOS 26.3, dil ve bölge Türkçe)
- Uygulama reposu: `~/Desktop/Projects/mf-mobile`

## 1. Uygulamayı derle

```bash
scripts/build-ios-sim.sh test
```

- `test`: test ortamı (apiv3.medifinder.com). TestFlight paketleri de bu ortamı kullanır.
- `prod`: canlı ortam (api.medifinder.com). App Store paketleri bu ortamı kullanır.
- İkinci olarak bir commit hash'i ya da dal adı verilirse o commit derlenir: `scripts/build-ios-sim.sh test 9992edf8`. Verilmezse uygulama reposunda o an hangi commit varsa o derlenir.

Derleme uygulama reposunun ayrı bir kopyasında (`build/app-src`) yapılır, `mf-mobile` klasörüne dokunulmaz. İlk derleme 15–25 dakika sürer, sonrakiler daha kısa. Paket `build/ios-sim/<ortam>/` klasörüne çıkar. Yanındaki `build-info.txt` dosyası paketin hangi commit'ten, hangi Xcode ile, ne zaman derlendiğini gösterir.

Paketlerde mağazasız güncelleme (OTA) kapalıdır. Böylece test edilen kod her zaman derlenen commit'in kodudur.

## 2. Testleri çalıştır

```bash
scripts/run-ios-tests.sh test smoke
```

- İlk kelime ortamdır (`test` ya da `prod`), ikincisi test grubudur (etiket). `all` yazılırsa bütün testler çalışır.
- `prod` ile her zaman yalnızca `prod-safe` etiketli, veri yazmayan testler çalışır. Canlıda mesaj, talep, gönderi ya da ödeme oluşturan test çalışmaz.
- Her çalıştırmada uygulama silinip yeniden kurulur. Testler temiz bir başlangıçla, önceki çalıştırmadan kalan oturum ya da izin olmadan başlar.
- Simülatörün konumu İstanbul'a ayarlanır, böylece "Yakınımdakiler" listeleri dolu gelir.

## 3. Sonuçlara bak

Her çalıştırma `reports/<tarih>_<saat>-<ortam>-<etiket>/` klasörünü oluşturur:

- `report.html`: hangi testin geçtiği, hangisinin kaldığı ve adım adım ayrıntılar
- `artifacts/`: ekran görüntüleri ve kayıtlar; kalan testlerde hata anının ekran görüntüsü
- `build-info.txt`: test edilen paketin commit'i ve derlenme bilgisi

## Test grupları (etiketler)

| Etiket | Anlamı |
|---|---|
| `smoke` | Paketin test edilmeye değer olup olmadığını gösteren hızlı temel kontrol |
| `regression` | Riskli alanlara daha derin bakan testler; yalnızca test ortamında çalışır |
| `prod-safe` | Canlı ortamda da çalışabilir. Sunucunun kaydettiği hiçbir şeyi tetiklemez: mesaj, talep, gönderi ve ödemenin yanında arama da yapmaz (popüler aramaları etkiler), profil de açmaz (profil görüntülenme sayısını artırır) |

## Şu anki testler

| Dosya (`maestro/flows/smoke/`) | Ne kontrol ediyor | Canlıda |
|---|---|---|
| `app-launch.yaml` | Uygulama açılıyor, karşılama ekranı görünüyor | Evet |
| `guest-home.yaml` | Misafir ana sayfası: arama kutusu, hızlı erişim, yakınımdakiler, alt sekmeler, önerilen uzmanlar | Evet |
| `sign-in-screen.yaml` | Giriş ve kayıt ekranı açılıyor | Evet |
| `guest-auth-guard.yaml` | Misafir "Sen" sekmesine dokununca giriş penceresi açılıyor | Evet |
| `explore-tab.yaml` | Keşfet: kategoriler, popüler aramalar, ülkeler | Evet |
| `emergency-sheet.yaml` | Acil durum penceresi açılıyor (112'ye asla dokunulmaz) | Evet |
| `quote-sheet.yaml` | "Ücretsiz teklif al" formu açılıyor, gönderilmiyor | Evet |
| `search-to-profile.yaml` | "diş" araması sonuç veriyor, ilk uzmanın profili açılıyor | Hayır |
| `community-tab.yaml` | Topluluk akışı misafire açılıyor | Hayır |

Regresyon testleri (`maestro/flows/regression/`, komut: `scripts/run-ios-tests.sh test regression`):

| Dosya | Ne kontrol ediyor |
|---|---|
| `search-turkish-i.yaml` | "İstanbul", "istanbul" ve "ISTANBUL" aramaları aynı sayıda sonuç veriyor (Türkçedeki İ/ı sorunu) |
| `search-empty-state.yaml` | Sonuç olmayan aramada "Sonuç bulunamadı" mesajı çıkıyor |
| `search-result-tabs.yaml` | Uzmanlar, Kuruluşlar ve Gönderiler sekmeleri dolu geliyor |
| `profile-tabs-and-guard.yaml` | Profilin Hakkında, Medya ve Akış sekmeleri açılıyor; misafir "Takip et"e basınca giriş penceresi çıkıyor |
| `explore-category.yaml` | Keşfet'te Doktor kategorisi en yakın uzmanları listeliyor |
| `location-denied.yaml` | Konum izni verilmeyince ana sayfa izin istiyor ve yine de liste gösteriyor |
| `signin-empty-form.yaml` | Boş formla giriş denenince zorunlu alan uyarısı çıkıyor (canlıda da çalışır) |
| `signin-wrong-password.yaml` | Hatalı şifreyle giriş yapılamıyor, hata mesajı çıkıyor (`example.com` adresiyle, yalnızca test ortamında) |
| `forgot-password-screen.yaml` | "Şifreni mi unuttun?" ekranı açılıyor ve yazılan e-postayı taşıyor; bağlantı istenmez (canlıda da çalışır) |
| `register-tab.yaml` | Kayıt Ol sekmesi e-postayla hesap oluşturma formunu gösteriyor; form gönderilmez (canlıda da çalışır) |

Alttan açılan pencerelerin (giriş, teklif, acil durum) içi şu an telefonun erişilebilirlik altyapısına kapalı. Bu yüzden testler yalnızca pencerenin açıldığını kontrol edebiliyor, içerik ekran görüntüsünde görülüyor. Ayrıntı ve geliştiricilerden istenen düzeltme: `docs/testid-request.md`.

## Sunucu hazırlık kontrolü

```bash
scripts/api-readiness.sh
```

Uygulamanın kodundaki API uçlarını çıkarır ve her birinin test ve canlı sunucuda var olup olmadığına bakar. Her uca token'sız bir OPTIONS isteği gönderir; ucun kodu çalışmaz, hiçbir şey kaydedilmez. Varsayılan olarak test paketinin commit'ini kullanır; başka bir commit için: `scripts/api-readiness.sh <hash>`.

Raporda en önemli bölüm **"Canlıda olmayan uçlar"**: o commit canlıya çıkarsa çağrısı boşa gidecek uçlar. Yayından önce bu liste boş olmalı ya da geliştiriciler sunucu güncellemesini teyit etmeli. Sonuç: `reports/<tarih>_<saat>-api-readiness/summary.md`.

## Test hesapları (giriş gerektiren testler)

Ekip apiv3'te test hesabı verdiğinde, hesabı bu Mac'in Anahtar Zinciri'ne kaydet:

```bash
scripts/accounts.sh set patient
```

E-posta ve şifre sorulur; şifre yazılırken görünmez. Hesap repoya, rapora ya da sohbete girmez. Roller: `patient`, `practitioner`, `provider-admin`, `provider-member`. Kayıtlı hesapları görmek için `scripts/accounts.sh list`. Hesap kaydedildikten sonra `scripts/run-ios-tests.sh test signed-in` giriş gerektiren testleri çalıştırır; gece turu da onları kendiliğinden ekler.

## Dil turu

```bash
scripts/language-tour.sh test
```

Uygulamayı 16 dilin her birinde açar. Karşılama ekranının ve ana sayfa sekmesinin o dilin metinleriyle geldiğini, uygulamanın kendi çeviri dosyalarına bakarak kontrol eder. Her dil için iki ekran görüntüsü alır. Taşan ya da kesilen metinlere ve Arapçada sağdan sola düzene bu görüntülerden bakılır. Sonuç: `reports/<tarih>_<saat>-test-language-tour/summary.md`. Simülatörün kendi dili değişmez, Türkçe kalır.

## Gece çalıştırması

- Her gün 03:00'te kendiliğinden çalışır. Mac o saatte kapalı ya da uykudaysa açıldığında çalışır. Mac çalışma boyunca uyumaz.
- Sırası: GitHub'dan yeni kodu çekmeyi dener (bu Mac'in repo erişimi gelene kadar çekemez), kod değiştiyse iki paketi yeniden derler, ardından smoke, regresyon, giriş gerektiren testler (test hesabı kayıtlıysa) ve dil turu (test ortamı), canlıda okuma testleri ve son olarak sunucu hazırlık kontrolünü çalıştırır.
- Sonuç: `reports/nightly/latest.md` (her gecenin özeti ayrıca tarihli dosyada). Bittiğinde Mac'te bir bildirim çıkar.
- Elle başlatmak için: `bash scripts/nightly.sh`. Başka bir çalıştırma sürüyorsa sırasını bekler.
- Kaldırmak için: `scripts/install-nightly.sh remove`. Yeniden kurmak için: `scripts/install-nightly.sh`.
- Çalıştıran "MF Gece Testleri" uygulamasıdır (`~/Applications`). macOS yalnızca ona Masaüstü klasörüne erişim izni verdi.
- Tur sürerken Dock'ta "MF Gece Testleri" simgesi görünür ve tur bitince kendiliğinden kapanır. Zorla kapatma; kapatırsan tur yarıda kalır.
- Uygulama yeniden kurulursa (`scripts/install-nightly.sh`) macOS Masaüstü iznini yeniden sorar; İzin Ver'e basmak yeterli.

## Yeni bir paket geldiğinde

1. Geliştiriciden paketin commit hash'ini al.
2. Claude'a `/release-report <canlıdaki-hash> <yeni-hash>` yaz. Sürüm etki raporu `docs/releases/` altına yazılır. Ham değişiklik listesini kendin görmek istersen: `scripts/release-diff.sh <eski> <yeni>`.
3. `docs/release-checklist.md` listesini sırayla uygula: derle, otomatik testleri çalıştır, raporun önerdiği elle testleri yap, TestFlight paketini telefonda dene.
4. Sonucu `docs/templates/test-report.md` şablonuyla yaz. Kararı kimin verdiği ve neyin test edilemediği raporda mutlaka yer alsın.

## Test yazarken

- Testler `maestro/flows/<grup>/` altında YAML dosyalarıdır. Dosya adı İngilizce, `name:` alanı Türkçedir.
- Birden çok testte tekrar eden adımlar `maestro/subflows/` altındadır. Örneğin `allow-notifications.yaml`, ilk açılışta çıkan bildirim izni penceresini kapatır.
- Ekrandaki bir öğenin Maestro'da nasıl bulunacağını görmek için `scripts/maestro.sh studio` komutunu çalıştır. Tarayıcıda açılan ekranda öğeye tıklayınca ilgili komut gösterilir.
- Uygulamada henüz `testID` yok. Öğeler ekrandaki Türkçe yazılarla bulunuyor, bu yüzden simülatörün dili Türkçe kalmalı. Uygulamadaki bir yazı değişirse ilgili test de güncellenmeli.
