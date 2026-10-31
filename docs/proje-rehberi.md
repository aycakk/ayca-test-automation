# Proje rehberi

Bu proje, MediFinder mobil uygulamasının **uçtan uca (E2E) testlerini** yapar. Uçtan uca test şu demek: uygulama gerçek bir cihazda açılır, bir kullanıcı gibi dokunulur, yazılır ve ekranda doğru şeyin göründüğü kontrol edilir. Bunu bir insan yerine **Maestro** adlı test aracı yapar. Testler bu Mac'te koşar, sonuçlar **Test Paneli**'nde görünür.

Uygulamanın kendi kodu bu projede değildir; ayrı bir repoda durur (**mf-mobile**). Bu proje o koda yalnız bakar: paket derlemek ve ekran metinlerini okumak için. mf-mobile'a hiçbir şey yazılmaz, commit atılmaz.

> Kısaca: mf-mobile'dan bir paket derlenir, cihaza kurulur, Maestro testleri koşar, sonuç panelde görünür.

## Büyük resim

Bir test koşusu baştan sona şöyle ilerler:

```
mf-mobile (uygulamanın kodu, yalnız okunur)
   │   Paketler › "Paketi hazırla": bir commit derlenir
   ▼
Paket kütüphanesi (bu Mac'te, build/ klasöründe)
   │   Çalıştırma formu: cihaz · platform · paket · ortam · hesap
   ▼
Cihaz: Android emülatörü, Android telefon ya da iOS simülatörü
   │   Maestro, maestro/flows içindeki testleri sırayla koşar
   ▼
Rapor (reports/ klasörü)  ──►  Test Paneli: Geçmiş, Senaryolar, Test planı
```

1. **Paket hazırlanır.** Geliştiricinin gönderdiği commit, Paketler sayfasından derlenir. Paket kütüphanede kalır; aynı commit bir daha derlenmez.
2. **Hesaplar eklenir.** Giriş yapan testler için Hesaplar sayfasına test hesapları eklenir.
3. **Test başlatılır.** Bir testin, bir alanın ya da bir test grubunun ▶ düğmesine basılır; açılan form nerede, hangi paketle ve hangi hesapla koşulacağını sorar.
4. **Koşu yapılır.** Cihaz hazırlanır, paket kurulur, testler koşar. Bu sırada panelin üstünde canlı ilerleme görünür.
5. **Sonuç okunur.** Her koşunun raporu `reports/` klasörüne yazılır ve Geçmiş'te görünür. Kalan bir test için ekran görüntüleri, adımlar ve hazır bir hata kaydı taslağı vardır.

## Test Paneli

Panel, bu Mac'te çalışan küçük bir web sayfasıdır: http://localhost:4747. **MF Test Paneli** uygulaması (Uygulamalar klasöründe) onu açar. Soldaki menüde şu sayfalar var:

| Sayfa | Ne işe yarar |
|---|---|
| **Genel bakış** | Test grupları. Her grup bir kart: ne kontrol ettiği, son sonucu ve ▶ düğmesi. Formdan geçmeyen düğmeler (Hepsini çalıştır, Dil ve Sunucu kontrolü) hangi paketle koşacaklarını kendileri söyler. |
| **Paketler** | Paket kütüphanesi. Commit yazıp paket hazırlarsın; paketler Android ve iOS diye, her birinde test ve canlı diye ayrılır. Altta mağaza paketleri: Google Play dahili test ve TestFlight. |
| **Hesaplar** | Giriş yapan testlerin hesapları: test ve canlı ortam için, role göre (hasta, hekim, kurum yöneticisi, kurum üyesi). Ekle, düzenle, şifre değiştir, sil. |
| **Test planı** | İki paketi karşılaştırır: kodda ne değişti, hangi testler koşulmalı, hangi manuel senaryolar denenmeli. Planı Claude çıkarır. |
| **Senaryolar** | Bütün testler ve yazılı senaryolar, uygulamanın alanlarına göre. Filtreler ve arama var; her testin ve alanın ▶ düğmesi buradadır. |
| **Geçmiş** | Panelden, Terminal'den ve gece turundan başlatılan bütün koşular; her birinin raporu. |
| **Rehber** | Bu sayfa. |

Menünün altındaki **Cihazlar** kutusu dört test cihazının durumunu gösterir. Yeşil nokta: açık ya da bağlı. Gri: kapalı ya da bağlı değil. Sarı: kurulum eksik. Turuncu: telefondaki uygulama canlı sunucuya bağlı.

### Test grupları (Genel bakış)

| Grup | Ne sorar | Yaklaşık süre |
|---|---|---|
| Smoke testi | Paket test edilmeye değer mi? | 3 dk |
| Regresyon testi | Eskiden çalışan bir şey bozuldu mu? | 9 dk |
| Hesaplı testler | Hesapla giriş yapan testler (hasta, hekim, kurum) | 15 dk |
| Bilinen hatalar | Açık hatalar düzeldi mi? | 2 dk |
| Dil kontrolü | Uygulama 16 dilde doğru metni gösteriyor mu? (yalnız iOS) | 6 dk |
| Sunucu kontrolü | Uygulamanın çağırdığı API uçları test ve canlıda var mı? | 2 dk |
| Canlı kontrol | Canlı sunucuda, veri yazmadan çalışan testler | 3 dk |

### Çalıştırma formu

Her testin, alanın ve test grubunun tek bir ▶ düğmesi var. Basınca beş soruluk bir form açılır; sorular sırayla kontrol edilir:

1. **Cihaz:** Simülatör mü (Android emülatörü ya da iOS simülatörü), fiziksel cihaz mı (telefon)?
2. **Platform:** Android mi, iOS mu? Altında seçilen cihazın adı ve durumu yazar.
3. **Paket:** Bilgisayarda derlenmiş mi (kütüphaneden), cihazda zaten kurulu olan mı?
4. **Ortam:** Test sunucusu (apiv3) mu, canlı sunucu (api) mı?
5. **Hesap:** Testler giriş yapıyorsa her rol için hangi hesap kullanılacak?

Bir adımda seçilebilecek bir şey yoksa sonraki adımlar "Önce 3. adımda paketi seç" gibi onu gösterir. En alttaki satır neyin koşacağını söyler; koşamıyorsa ilk eksiği ve onu çözecek düğmeyi gösterir ("Paketler'e git", "Hesaplar'a git"). Form son seçimini hatırlar.

## Klasörler

| Klasör ya da dosya | İçinde ne var | Ne zaman bakarsın |
|---|---|---|
| `maestro/flows/` | **Otomatik testler.** Her alt klasör uygulamanın bir alanıdır (ör. `auth` = giriş ve oturum); her `.yaml` dosyası bir testtir. | Bir testin ne yaptığını görmek için |
| `maestro/subflows/` | Testlerin **ortak adımları**: misafir olarak girmek, hesapla giriş yapmak, klavyeyi kapatmak, konum penceresini kapatmak gibi. Testler bunları çağırır. | Birçok testi etkileyen bir adım değişince |
| `maestro/language/` | Dil kontrolünün adımları | Dil kontrolüyle ilgili bir sorun olunca |
| `docs/test-cases/` | **Yazılı (manuel) senaryolar**, alan alan. Her senaryonun kimliği `TC-…` ile başlar: adımlar, beklenen sonuç, otomasyon durumu. | Elle test ederken ya da bir senaryonun neden otomatik olmadığını görmek için |
| `docs/bug-reports/` | **Hata kayıtları** (`BUG-…`) | Bulunan bir hatanın ayrıntısı için |
| `docs/test-plans/` | **Test planları**: iki paketin karşılaştırması | Yeni bir sürümü test ederken |
| `docs/templates/` | Hata kaydı, test raporu ve değişiklik raporu şablonları | Yeni bir kayıt yazarken |
| `docs/` (diğerleri) | Kılavuzlar ve haritalar; aşağıda "Belgeler" bölümünde | Bir konuyu derinlemesine okumak için |
| `scripts/` | **Komutlar (betikler)**: paket derleme, test koşma, cihaz hazırlama, panel. Panel de arka planda bunları çalıştırır. | Terminal'den bir şey yapmak için |
| `scripts/lib/` | Betiklerin ve panelin **ortak parçaları (modüller)** | Bir kuralın nerede yazdığını bulmak için |
| `scripts/tests/` | Bu projenin **kendi birim testleri** (uygulamanın değil, panelin ve betiklerin doğruluğu için) | Panelde ya da betiklerde bir şey değişince |
| `dashboard/` | **Test Paneli**: `server.mjs` sunucu, `public/` sayfanın kendisi (`app.js`, `style.css`, `index.html`) | Panelde bir şeyi değiştirmek için |
| `.claude/skills/` | **Claude'un becerileri**: senaryoyu otomatik teste çevirme, test planı çıkarma, hatayı Linear'a gönderme | Claude'un bu işleri nasıl yaptığını görmek için |
| `reports/` | **Koşu raporları**. Git'e girmez. | Bir koşunun bütün ayrıntısı için (panel bunları gösterir) |
| `build/` | **Bu Mac'e özel çıktılar**: paket kütüphanesi, derleme için uygulama kodunun bir kopyası (`app-src`), panelin koşu kayıtları, araçlar. Git'e girmez. | Bir paketin dosyalarını görmek için |
| `.env` | **Bu Mac'in ayarları**: platform, cihaz seri numaraları, mf-mobile'ın yeri, mağaza anahtarlarının yolları. Git'e girmez; anahtarların listesi `.env.example`'da. | Cihaz ya da ayar değişince |
| `AGENTS.md`, `CLAUDE.md` | Claude için proje talimatları (İngilizce) | Genelde bakman gerekmez |

### Repo dışında duranlar

| Yer | Ne | Neden dışarıda |
|---|---|---|
| `~/.config/mf-qa/accounts.json` | Test hesapları (Hesaplar sayfası yazar) | Şifreler proje klasöründe durmasın, klasör kopyalansa da gitmesin. Dosyayı yalnız sen okuyabilirsin. |
| mf-mobile | Uygulamanın kodu | Başka ekibin reposu; yalnız okunur |
| `~/.maestro` | Maestro'nun kendi kayıtları | Maestro'nun kendi alanı; koşudan sonra içindeki şifreler karartılır |

### Bir koşunun raporu

Her koşu `reports/<tarih>_<saat>-<ortam>-<ne koşuldu>/` klasörüne yazılır. İçinde:

- `report.html`: Maestro'nun raporu (tarayıcıda açılır).
- `summary.md`: kısa Türkçe özet.
- `maestro.log`: koşunun bütün çıktısı.
- `build-info.txt`: test edilen paketin sürümü ve commit'i.
- `target.txt`: koşunun nerede yapıldığı (cihaz, platform, paket kaynağı).
- `artifacts/`: her testin ekran görüntüleri, adımları ve cihaz kayıtları.

Panel bunları Geçmiş'te ve bir testin ayrıntısında zaten gösterir; dosyalara bakman gerekmez.

## Betikler (scripts/)

Panel her işi bu betiklerle yapar; aynılarını Terminal'den de çalıştırabilirsin. Kullanım ayrıntıları için [Kullanım kılavuzu](how-to-run.md).

| Betik | Ne yapar |
|---|---|
| **Test koşma** | |
| `run-ios-tests.sh` | Testleri koşar: paketi kurar, cihazı hazırlar, Maestro'yu çalıştırır, raporu yazar. Adı ilk Mac'ten kaldı (orada yalnız iOS vardı); Android'de de bu betik koşar. |
| `summarize-run.sh` | Bir koşunun kısa Türkçe özetini yazar |
| `language-tour.sh` | Dil kontrolü: uygulamayı her dilde açar, metinleri karşılaştırır |
| `api-readiness.sh` | Sunucu kontrolü: uygulamanın çağırdığı uçlar test ve canlı sunucuda var mı? |
| `nightly.sh` | Gece turu: bütün grupları sırayla koşar (bu Mac'te otomatik başlatma kurulu değil) |
| `maestro.sh`, `maestro-runner.sh` | Maestro'yu bu projenin ayarlarıyla çalıştırır; ikincisi gerçek iPhone için denenen alternatif |
| **Paket** | |
| `build-android.sh` | mf-mobile'dan Android paketi (APK) derler |
| `build-ios-sim.sh` | mf-mobile'dan iOS simülatörü paketi derler |
| `packages.sh` | Paket kütüphanesini yönetir: listeler, kullanıma alır, siler, telefondaki paketi okur |
| **Cihaz** | |
| `android-emulator.sh` | Android emülatörünü (MF_QA_Pixel) oluşturur, açar ve testlere hazırlar |
| `ios-simulator.sh` | iOS simülatörünü (MF QA iPhone 17) oluşturur ve açar |
| **Hesap** | |
| `accounts.sh` | Test hesaplarını koşulara verir; hangi rollerin hesabı olduğunu söyler (şifre göstermez) |
| **Panel** | |
| `dashboard.sh` | Paneli başlatır, durdurur, yeniden başlatır |
| `install-dashboard.sh` | "MF Test Paneli" uygulamasını kurar |
| `install-nightly.sh` | Gece turunu her gece 03:00'e kurar |
| **Analiz** | |
| `release-diff.sh` | İki commit arasında uygulamada neyin değiştiğini çıkarır |
| `affected-areas.mjs` | Değişiklikleri uygulamanın alanlarına eşler |
| `app-code.mjs` | Uygulamanın koduna salt okunur sorular sorar (sürüm, metinler, sürüm etiketleri) |
| `test-plan.mjs` | Test planı kayıtlarını yönetir; Claude plan çıkarırken kullanır |

## Modüller (scripts/lib/)

Modüller, birden çok yerin kullandığı kuralları tek bir yerde tutar. Panel de betikler de bunları kullanır.

| Modül | Neyi bilir |
|---|---|
| `platform.sh`, `platform.mjs` | Testlerin hangi platformda ve cihazda koştuğu; `.env`'i okur |
| `packages.sh` | Paket kütüphanesinin kuralları: paketler nerede durur, hangisi kullanımda, silinince yerine hangisi geçer |
| `accounts.mjs` | Test hesaplarının kuralları: dosya nerede, hangi hesap varsayılan, koşuya ne verilir. Şifreyi okuyan tek yer budur. |
| `store.mjs` | Google Play ve App Store Connect bağlantısı: mağaza paketlerini listeler, Play'den indirir |
| `cases.mjs` | Yazılı senaryoları okur: kimlik, rol, öncelik, otomasyon durumu |
| `plans.mjs` | Test planı kayıtları |
| `since.mjs` | Sürüm etiketleri: bir senaryonun anlattığı özellik hangi sürümde geldi |
| `texts.mjs` | Testlerin aradığı Türkçe metinleri uygulamanın metinleriyle karşılaştırır |
| `app.mjs` | Uygulamanın kodundan bir commit'e göre bilgi okur (sürüm, metinler) |
| `artifacts.sh` | Koşudan sonra raporu toparlar: şifreleri `********` yapar, büyük kayıtları sıkıştırır |
| `lock.sh` | Kilitler: aynı cihazda aynı anda tek koşu olur |

## Testler nasıl yazılır ve okunur

Bir test, `maestro/flows/<alan>/` içinde bir `.yaml` dosyasıdır. İçinde sırayla adımlar vardır: "şu metne dokun", "şunu yaz", "şu metin görünüyor mu?". Adımlar ekrandaki **Türkçe metinlere** göre yazılır; bu yüzden emülatörün ve telefondaki uygulamanın dili Türkçedir.

Her testin başında **etiketleri** vardır; etiket testin ne zaman ve nerede koşacağını söyler:

| Etiket | Anlamı |
|---|---|
| `smoke` | Hızlı kontrol: paket test edilmeye değer mi? |
| `regression` | Daha derin kontrol, test sunucusunda |
| `known-bug` | Bilinen bir hatanın doğru davranışını bekler; hata düzelene kadar kalır |
| `signed-in` | Hesapla giriş yapar; yanında `as-patient` (hasta), `as-practitioner` (hekim), `as-provider-admin` (kurum yöneticisi) ya da `as-provider-member` (kurum üyesi) rolü yazar |
| `prod-safe` | Canlı sunucuda da koşabilir: hiçbir veri yazmaz, sayaç değiştirmez |
| `android-only`, `ios-only` | Yalnız o platformda koşar |
| `deeplink` | Uygulamayı bir bağlantıyla açar |

Her otomatik testin bir **yazılı senaryosu** vardır (`docs/test-cases/`). Senaryodaki "Otomasyon:" satırı hangi testin onu kontrol ettiğini ya da neden henüz otomatik olmadığını söyler (ör. "Engel: test hesabı"). Panel bu satırı okur ve Senaryolar'da rozet olarak gösterir.

## Ortamlar ve cihazlar

**İki sunucu (ortam) var:**

- **Test sunucusu (apiv3):** testler burada serbestçe koşar, veri yazabilir. Geliştiricilerin TestFlight paketleri de buraya bağlanır.
- **Canlı sunucu (api):** gerçek kullanıcıların verisi buradadır. Burada yalnız veri yazmayan (`prod-safe`) testler koşar.

Her paket bu ikisinden birine bağlı derlenir: **test paketi** ya da **canlı test paketi**.

**Test cihazları:**

| Cihaz | Nedir | Durum |
|---|---|---|
| Android emülatörü | Bu Mac'te çalışan sanal telefon (MF_QA_Pixel, Android 16, Türkçe, konum İstanbul) | Kapalıysa koşu onu açar |
| Android telefon | USB ile bağlı gerçek telefon; üzerindeki Play Store paketiyle de koşulabilir | Bağlıyken kullanılır |
| iOS simülatörü | Bu Mac'te çalışan sanal iPhone (MF QA iPhone 17) | Her koşuda yeniden başlatılır |
| iPhone | Gerçek iPhone | Henüz hazır değil: maestro-runner denemesini bekliyor |

## Güvenlik ve gizlilik

- **Şifreler** yalnız Hesaplar sayfasında girilir ve repo dışında, yalnız senin okuyabildiğin bir dosyada durur. Panel kaydedilen şifreyi bir daha göstermez. Raporlarda ve Maestro'nun kayıtlarında şifreler `********` ile karartılır. Şifre ve e-posta sohbete yazılmaz.
- **mf-mobile** yalnız okunur: oraya dosya yazılmaz, commit atılmaz.
- **Canlı sunucuda** veri yazan hiçbir test koşmaz; betik bunu ayrıca kontrol eder.
- **Hiçbir şey dışarı gönderilmez:** projenin uzak bir reposu yoktur; commit'ler yalnız bu Mac'tedir.
- Mağaza anahtarları (Google Play ve App Store Connect) da repo dışında durur; `.env` yalnız yollarını tutar.

## Claude ile çalışmak

Claude bu projede üç beceriyle çalışır. İlk ikisi için panel hazır bir satır verir; onu sohbete yapıştırman yeter. Üçüncüsü için sohbette "BUG-… Linear'a aç" demen yeter:

- **/automate-case TC-…:** Yazılı bir senaryoyu otomatik teste çevirir. Testi yazar, üç kez üst üste geçene kadar dener, senaryoyu "Otomatik" yapar.
- **/test-plan <eski> <yeni>:** İki paket arasındaki kod farkını okur; hangi testlerin koşulacağını ve hangi manuel senaryoların deneneceğini çıkarır. İlerleme Test planı sayfasında görünür.
- **/linear-bug BUG-…:** Bir hata kaydını Linear'a gönderir.

Commit'ler senin adınla atılır ("Ayça Kayacalı"). Claude kod değiştirmeden önce soru sorabilir; sohbette her zaman Türkçe yazar.

## Sözlük

| Terim | Anlamı |
|---|---|
| E2E (uçtan uca) test | Uygulamayı baştan sona, bir kullanıcı gibi kullanan test |
| Maestro | Testleri cihazda çalıştıran araç |
| Flow (akış) | Bir otomatik test; bir `.yaml` dosyası |
| Subflow | Birçok testin kullandığı ortak adımlar |
| Senaryo (TC-…) | Yazılı test: adımlar ve beklenen sonuçlar |
| Paket | Uygulamanın cihaza kurulabilen hali: Android'de APK, iOS simülatöründe .app |
| Commit | Uygulama kodunun belirli bir anı; paket bir commit'ten derlenir |
| Kullanımdaki paket | Paketler'de "Kullan" ile seçilen paket. Formda hazır seçili gelir; formdan geçmeyen koşular (Hepsini çalıştır, Dil ve Sunucu kontrolü, gece turu, Terminal) onu kurar |
| Emülatör / simülatör | Bilgisayarda çalışan sanal telefon (Android'de emülatör, iOS'ta simülatör) |
| apiv3 / api | Test sunucusu / canlı sunucu |
| prod-safe | Canlıda koşabilen, veri yazmayan test |
| Smoke / regresyon | Hızlı kontrol / derin kontrol |
| OTA | Mağazaya uğramadan gelen uygulama güncellemesi; bu Mac'te derlenen paketlerde kapalıdır |
| Varsayılan hesap | Bir ortamda bir rolün ilk hesabı; formda hazır seçili gelir |

## Belgeler

| Belge | Ne anlatır |
|---|---|
| [Kullanım kılavuzu](how-to-run.md) | Panelin ve komutların ayrıntılı kullanımı |
| [Alanlar](areas.md) | Uygulamanın alanları ve hangi klasörde oldukları |
| [Uygulama haritası](app-map.md) | Uygulamanın ekranları, yolları ve riskli bölgeleri |
| [Kapsam](coverage.md) | Hangi ekranı hangi testin kontrol ettiği |
| [Senaryoların okunuşu](test-cases/README.md) | Yazılı senaryoların biçimi, öncelikler, otomasyon durumları |
| [Sürüm öncesi kontrol listesi](release-checklist.md) | Mağazaya göndermeden önce yapılacaklar |
| [Durum](STATUS.md) | Projenin bugünkü durumu (İngilizce) |
| [Kararlar](DECISIONS.md) | Neyin neden böyle yapıldığı, tarih sırasıyla (İngilizce) |
| [Sistem analizi](sistem-analizi.md) | Projenin ilk Mac'teki ilk hali ve nasıl çalıştığı |
