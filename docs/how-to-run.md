# Testleri çalıştırma (iOS)

Bu belge, MediFinder testlerinin bu Mac'te nasıl derlenip çalıştırıldığını anlatır. En kolay yol test paneli; aşağıdaki komutlar da aynı işi Terminal'den yapar ve proje klasöründe (`ayca-test-automation`) çalıştırılır.

## Test paneli

Uygulamalar klasöründeki **MF Test Paneli**'ni aç (Spotlight'ta "MF Test Paneli" yazmak yeterli). Panel tarayıcıda `http://localhost:4747` adresinde açılır. Terminal'den açmak için: `scripts/dashboard.sh`.

- **Kutucuklar**: her test grubu bir kutucuk. Son sonucu (ör. ✓ 18/18) ve ne zaman koştuğunu gösterir. ▶ grubu başlatır; kutucuğa tıklamak son sonucu açar. "Canlı okuma" canlı sunucuda yalnızca veri yazmayan testleri çalıştırır, "Hepsi" gece turunun aynısıdır.
- **Çalışırken**: üstte bir kart açılır. Kartta aşama, geçen ve kalan test sayıları ile "Durdur" düğmesi vardır; konsol satırları katlanmış durur. Sekme başlığı da ilerlemeyi gösterir.
- **Geçmiş**: Terminal'den ve gece turundan başlatılanlar dahil bütün çalıştırmalar.
- **Testler**: `maestro/flows/` altındaki her test; yanında son sonucu. Testin adına tıklamak, son çalıştırmasındaki ayrıntısını açar. Mavi ▶ testi test ortamında, turuncu düğme canlıda çalıştırır (turuncu düğme yalnızca veri yazmayan testlerde görünür). Bu klasöre eklenen yeni test burada kendiliğinden görünür.
- **Gece turu** ve **Paketler**: son gece özetleri, test ve canlı paketlerinin commit'i. Yeni paket geldiğinde commit hash'ini yazıp "Derle"ye bas.
- **Test ayrıntısı** (bir çalıştırmanın içindeki teste ya da Testler sekmesindeki ada tıklayınca): testin adımları Türkçe, her adımın süresi ve durumu; ekran görüntüleri çekildikleri adımda, kaldığı adım hata anıyla. Uygulamanın ağ istekleri (başarısız olanlar saat, kod ve ait oldukları adımla; adres bulunabildiyse adresiyle), varsa çökme izi, okunur Maestro kaydı ve ham günlükler (simülatör günlüğü sıkıştırılmış iner). Kanıt olarak hepsi `reports/<çalıştırma>/artifacts/` altında durur; "Klasörü aç" o testin klasörünü açar.
- **Sonuç penceresi**: önce kalan testler, hata anının ekran görüntüsüyle ve "Hata kaydını kopyala" düğmesiyle (şablonu o testin adımları, paketi ve kanıtıyla doldurur; önemi ve sıklığı sen seçersin); sonra geçenler. Bütün ekran görüntüleri ve tüm özet katlanmış durur. "Adım adım rapor" Maestro'nun ayrıntılı raporunu, "Klasörü aç" dosyaları (hata kaydına eklemek için) açar.
- Aynı anda tek çalıştırma olur. Simülatör başka bir işteyse (ör. gece turu) panel sorar; onaylarsan yeni çalıştırma sıraya girer.
- MF Test Paneli açık kaldıkça panel çalışır; Dock'taki simgesine tıklamak sayfayı yeniden açar. Uygulamayı kapatınca panel de kapanır; o sırada bir test çalışıyorsa önce sorar.
- İlk açılışta macOS, uygulamanın Masaüstü klasörüne erişmesine izin isteyebilir; "İzin Ver" demek yeterli. Yeniden kurmak ya da kaldırmak için: `scripts/install-dashboard.sh` ya da `scripts/install-dashboard.sh remove`.

Geliştiricilere iletilecek hatalar `docs/bug-reports/` klasöründe, her biri ayrı dosyada (dizin `README.md`; şablon `docs/templates/bug-report.md`). Otomasyonun henüz ulaşamadığı akışlar için yazılı elle senaryolar `docs/test-cases/` klasöründe (nasıl okunacağı `README.md`'de); hangi ekranın nasıl test edildiği `docs/coverage.md` tablosunda.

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

- İlk kelime ortamdır (`test` ya da `prod`), ikincisi test grubudur (etiket). `all` yazılırsa bilinen hata testleri dışındaki bütün testler çalışır.
- İkinci kelime bir test dosyası da olabilir; o zaman yalnızca o test çalışır: `scripts/run-ios-tests.sh test maestro/flows/regression/deeplink-post.yaml`. Canlıda tek test ancak `prod-safe` etiketliyse çalışır.
- `prod` ile her zaman yalnızca `prod-safe` etiketli, veri yazmayan testler çalışır. Canlıda mesaj, talep, gönderi ya da ödeme oluşturan test çalışmaz.
- Her çalıştırmada simülatör yeniden başlatılır, uygulama silinip yeniden kurulur. Testler temiz bir başlangıçla, önceki çalıştırmadan kalan oturum, izin ya da sistem penceresi olmadan başlar.
- Simülatörün konumu İstanbul'a ayarlanır, böylece "Yakınımdakiler" listeleri dolu gelir.

## 3. Sonuçlara bak

Her çalıştırma `reports/<tarih>_<saat>-<ortam>-<etiket>/` klasörünü oluşturur:

- `report.html`: hangi testin geçtiği, hangisinin kaldığı ve adım adım ayrıntılar
- `artifacts/`: ekran görüntüleri ve kayıtlar; kalan testlerde hata anının ekran görüntüsü. Simülatörün sistem günlüğü yer kaplamasın diye sıkıştırılır (`device-simulator.log.gz`; okumak için `zless`). Test hesabı şifreleri bu dosyalarda `********` olarak görünür.
- `build-info.txt`: test edilen paketin commit'i ve derlenme bilgisi

## Test grupları (etiketler)

| Etiket | Anlamı |
|---|---|
| `smoke` | Paketin test edilmeye değer olup olmadığını gösteren hızlı temel kontrol |
| `regression` | Riskli alanlara daha derin bakan testler; yalnızca test ortamında çalışır |
| `prod-safe` | Canlı ortamda da çalışabilir. Sunucunun kaydettiği hiçbir şeyi tetiklemez: mesaj, talep, gönderi ve ödemenin yanında arama da yapmaz (popüler aramaları etkiler), profil de açmaz (profil görüntülenme sayısını artırır) |
| `known-bug` | Bilinen hatalar. Test doğru davranışı bekler, bu yüzden hata düzelene kadar kalır. Geçerse hata düzelmiş görünüyordur: test `regression/` klasörüne taşınır |
| `signed-in` | Test hesabı gerektirir; Anahtar Zinciri'nde hesap yoksa çalışmaz |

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
| `deeplink-reset-password.yaml` | Şifre sıfırlama bağlantısı "Şifre Sıfırla" ekranını açıyor (uydurma kodla; form gönderilmez) |
| `deeplink-login-link-invalid.yaml` | Geçersiz giriş bağlantısı "Giriş yapılamadı" uyarısı ve giriş ekranına dönüş düğmesi gösteriyor |
| `deeplink-team-invite-invalid.yaml` | Geçersiz ekip daveti bağlantısı "Bu davet linki geçerli değil." uyarısı gösteriyor |
| `deeplink-post.yaml` | Paylaşılan gönderi bağlantısı gönderiyi açıyor. Gönderiyi test sunucusundan o an seçer (tek fotoğraflı, sade başlıklı) |
| `deeplink-post-mixed-media.yaml` | Fotoğraf ve video karışık bir gönderi de bağlantıyla açılıyor (bir kez "Bu gönderi artık mevcut değil" hatası görüldü, sonra tekrarlanmadı) |
| `community-feed-filters.yaml` | Topluluk filtreleri (Soru-Cevap, Deneyimler, Öncesi & Sonrası) yalnızca kendi türündeki gönderileri gösteriyor |
| `community-create-guard.yaml` | Misafir toplulukta "+" ile gönderi eklemek isteyince giriş penceresi açılıyor |
| `community-post-detail.yaml` | Akıştaki gönderinin ayrıntısı açılıyor; misafir yorum kutusuna dokununca giriş penceresi açılıyor |

Bilinen hata testleri (`maestro/flows/known-bugs/`, komut: `scripts/run-ios-tests.sh test known-bug`). Bunlar bugün kalır; kaldıkları sürece hata hâlâ vardır:

| Dosya | Beklenen doğru davranış |
|---|---|
| `deeplink-my-request-guest.yaml` | Misafir "Talebim" bağlantısını açınca giriş penceresi çıkmalı (bugün yalnızca başlığı olan boş bir ekran açılıyor) |
| `signin-username-length-message.yaml` | 50 karakteri aşan kullanıcı adında uyarı "en fazla 50 karakter" demeli (bugün "150" diyor) |

Derin bağlantı testleri bağlantıyı simülatörde açar ve iOS'un "“MediFinder” ile Açılsın mı?" sorusuna "Aç" der (`maestro/subflows/open-deeplink.yaml`). Bildirimden ya da e-postadan gelen bağlantıların gerçek cihazda denenmesi elle senaryolarda kalır.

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
- Sırası: GitHub'dan yeni kodu çekmeyi dener (bu Mac'in repo erişimi gelene kadar çekemez), kod değiştiyse iki paketi yeniden derler, ardından smoke, regresyon, bilinen hatalar, giriş gerektiren testler (test hesabı kayıtlıysa) ve dil turu (test ortamı), canlıda okuma testleri ve son olarak sunucu hazırlık kontrolünü çalıştırır.
- Özetteki "Bilinen hatalar" satırı ters okunur: "2/2 hata hâlâ var" beklenen durumdur. "hata düzelmiş görünüyor" yazıyorsa ilgili testi `regression/` klasörüne taşı.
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
- Birden çok testte tekrar eden adımlar `maestro/subflows/` altındadır. Örneğin `allow-notifications.yaml`, ilk açılışta çıkan bildirim izni penceresini kapatır; `open-deeplink.yaml` bir bağlantıyı açar.
- Test verisini sunucudan o an okuyan küçük JavaScript dosyaları `maestro/scripts/` altındadır (ör. `find-test-post.js` bağlantı testleri için uygun bir gönderi seçer). Sabit bir gönderi numarası yazmak yerine böyle seçmek, gönderi silinince testin boş yere kalmasını önler.
- Ekrandaki bir öğenin Maestro'da nasıl bulunacağını görmek için `scripts/maestro.sh studio` komutunu çalıştır. Tarayıcıda açılan ekranda öğeye tıklayınca ilgili komut gösterilir.
- Uygulamada henüz `testID` yok. Öğeler ekrandaki Türkçe yazılarla bulunuyor, bu yüzden simülatörün dili Türkçe kalmalı. Uygulamadaki bir yazı değişirse ilgili test de güncellenmeli.
