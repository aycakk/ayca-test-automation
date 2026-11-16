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
   │   Maestro, projects/medifinder/maestro/flows içindeki testleri sırayla koşar
   ▼
Rapor (reports/ klasörü)  ──►  Test Paneli: Geçmiş, Senaryolar, Test planı
```

1. **Paket hazırlanır.** Geliştiricinin gönderdiği commit, Paketler sayfasından derlenir. Paket kütüphanede kalır; aynı commit bir daha derlenmez.
2. **Hesaplar eklenir.** Giriş yapan testler için Hesaplar sayfasına test hesapları eklenir.
3. **Test başlatılır.** Bir testin, bir alanın ya da bir test grubunun ▶ düğmesine basılır; açılan form nerede, hangi paketle ve hangi hesapla koşulacağını sorar.
4. **Koşu yapılır.** Cihaz hazırlanır, paket bir kez kurulur, testler koşar. Her testten önce yalnız uygulamanın verisi silinir, uygulama kurulu kalır; Android emülatöründe ve iOS simülatöründe aynı. Bu sırada panelin üstünde canlı ilerleme görünür.
5. **Sonuç okunur.** Her koşunun raporu `reports/` klasörüne yazılır ve Geçmiş'te görünür. Kalan bir test için ekran görüntüleri, adımlar ve hazır bir hata kaydı taslağı vardır.

## Projeler

Panel dört projeyi test eder; kenar çubuğundaki **Proje** seçicisi hangisinin gösterileceğini seçer, seçim panel yeniden açılınca da korunur. Bir koşu, otomatikleştirme ya da plan taraması sürerken proje değiştirilemez. Her sayfa (Genel bakış, Paketler, Hesaplar, Test planı, Senaryolar, Geçmiş) seçili projeyi gösterir.

| Proje | Ne | Nerede | Bilmen gereken |
|---|---|---|---|
| **MediFinder** | Hasta, hekim ve kurum uygulaması | `projects/medifinder/test-cases/`, `projects/medifinder/maestro/flows/`, `reports/` | Panelin ilk projesi; bu rehberin geri kalanı onu anlatır. |
| **Dr Calendar** | Hekimin takvim uygulaması | `projects/doctorcalendar/`, `reports/doctorcalendar/` | Oturum yalnız MediFinder'daki hekimin "Takvimim"iyle açılır; uygulamanın verisi akışlar arasında silinmez. Play paketleri korumalı olduğu için cihazda kurulu uygulamayla koşulur. Emülatörü SW_QA_Redesign. |
| **7W** | Müşteri ve uzman uygulaması | `projects/sevenwright/`, `reports/sevenwright/` | Tek sunucusu `apiv3.sevenwright.com` uygulamanın canlı ortamıdır: gruplarda yalnız veri yazmayan (prod-safe) akışlar koşar. Senaryolar sayfasının altında geliştiricinin akışları salt okunur listelenir. |
| **MF ↔ DC** | İki uygulama arasındaki randevu zinciri | `projects/integration/`, `reports/integration/` | MediFinder'ın hesaplarını kullanır. MediFinder ve Dr Calendar'ın Genel bakış sayfasındaki "Bağlı projeler" kartından geçilir. |

- **Senaryo kimlikleri** projeyi söyler: `TC-DC-…` Dr Calendar, `TC-SER-…` 7W (Linear task numarasıyla), `TC-ENT-DC-…` MF ↔ DC, geri kalan `TC-…` MediFinder.
- **Hesaplar** projeye göre ayrı tutulur (aynı dosyada, `~/.config/mf-qa/accounts.json`); MF ↔ DC MediFinder'ınkileri kullanır.
- **Veri yazan akışlar** (`write` etiketi, ör. Dr Calendar'da hesabı dondurma) gruplarda ve alan koşularında koşmaz; tek başına koşulurken form uyarır.
- **Terminal'den** başka bir projeyi koşmak için komutun başına `PROJECT=<proje>` yazılır, ör. `PROJECT=doctorcalendar scripts/run-ios-tests.sh installed smoke`.

## Test Paneli

Panel, bu Mac'te çalışan küçük bir web sayfasıdır: http://localhost:4747. **Test Paneli** uygulaması (Uygulamalar klasöründe) onu açar. Soldaki menüde şu sayfalar var:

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
| Dil kontrolü | Uygulama 16 dilde doğru metni gösteriyor mu? (her zaman iOS simülatöründe, iOS test paketiyle) | 6 dk |
| Sunucu kontrolü | Uygulamanın çağırdığı API uçları test ve canlıda var mı? | 2 dk |
| Canlı kontrol | Canlı sunucuda, veri yazmadan çalışan testler | 3 dk |

### Çalıştırma formu

Her testin, alanın ve test grubunun tek bir ▶ düğmesi var. Basınca beş soruluk bir form açılır; sorular sırayla kontrol edilir:

1. **Cihaz:** Simülatör mü (Android emülatörü ya da iOS simülatörü), fiziksel cihaz mı (Android telefon ya da iPhone)?
2. **Platform:** Android mi, iOS mu? Altında seçilen cihazın adı ve durumu yazar.
3. **Paket:** Bilgisayarda derlenmiş mi (kütüphaneden), cihazda zaten kurulu olan mı? iPhone'da yalnız cihazdaki (TestFlight sürümü).
4. **Ortam:** Test sunucusu (apiv3) mu, canlı sunucu (api) mı?
5. **Hesap:** Testler giriş yapıyorsa her rol için hangi hesap kullanılacak?

Bir adımda seçilebilecek bir şey yoksa sonraki adımlar "Önce 3. adımda paketi seç" gibi onu gösterir. En alttaki satır neyin koşacağını söyler; koşamıyorsa ilk eksiği ve onu çözecek düğmeyi gösterir ("Paketler'e git", "Hesaplar'a git"). Form son seçimini hatırlar.

## Klasörler

| Klasör ya da dosya | İçinde ne var | Ne zaman bakarsın |
|---|---|---|
| `projects/medifinder/maestro/flows/` | **Otomatik testler.** Her alt klasör uygulamanın bir alanıdır (ör. `auth` = giriş ve oturum); her `.yaml` dosyası bir testtir. | Bir testin ne yaptığını görmek için |
| `projects/medifinder/maestro/subflows/` | Testlerin **ortak adımları**: misafir olarak girmek, hesapla giriş yapmak, klavyeyi kapatmak, konum penceresini kapatmak gibi. Testler bunları çağırır. | Birçok testi etkileyen bir adım değişince |
| `projects/medifinder/maestro/scripts/` | Testlerin çağırdığı **küçük JavaScript yardımcıları**: ekrandan kopyalanan bir metni parçalamak gibi (ör. `account-location.js`, "Hesap bilgileri"ndeki konumu şehir ve ülke diye ayırır; sayfa başvurusu testi formda hesabın kendi konumunu seçebilsin diye) ya da test sunucusundan koşu anında veri okumak (ör. `account-profile.js`, kendi test hekimimizin kullanıcı adını, adını ve ilk hizmetini okur; konsültasyon testleri talebi yalnız bizim hekimimize göndersin diye). | Bir testin ekrandan okuduğu bir değer yanlış çıkınca |
| `projects/medifinder/maestro/language/` | Dil kontrolünün adımları | Dil kontrolüyle ilgili bir sorun olunca |
| `projects/medifinder/test-cases/` | **Yazılı (manuel) senaryolar**, alan alan. Her senaryonun kimliği `TC-…` ile başlar: adımlar, beklenen sonuç, otomasyon durumu. | Elle test ederken ya da bir senaryonun neden otomatik olmadığını görmek için |
| `projects/medifinder/bug-reports/` | **Hata kayıtları** (`BUG-…`) | Bulunan bir hatanın ayrıntısı için |
| `projects/medifinder/test-plans/` | **Test planları**: iki paketin karşılaştırması | Yeni bir sürümü test ederken |
| `docs/templates/` | Hata kaydı, test raporu ve değişiklik raporu şablonları | Yeni bir kayıt yazarken |
| `docs/` (diğerleri) | Kılavuzlar ve haritalar; aşağıda "Belgeler" bölümünde | Bir konuyu derinlemesine okumak için |
| `scripts/` | **Komutlar (betikler)**: paket derleme, test koşma, cihaz hazırlama, panel. Panel de arka planda bunları çalıştırır. | Terminal'den bir şey yapmak için |
| `scripts/lib/` | Betiklerin ve panelin **ortak parçaları (modüller)** | Bir kuralın nerede yazdığını bulmak için |
| `scripts/tests/` | Bu projenin **kendi birim testleri** (uygulamanın değil, panelin ve betiklerin doğruluğu için) | Panelde ya da betiklerde bir şey değişince |
| `dashboard/` | **Test Paneli**: `server.mjs` sunucu, `public/` sayfanın kendisi (`app.js`, `style.css`, `index.html`) | Panelde bir şeyi değiştirmek için |
| `.claude/skills/` | **Claude'un becerileri**, her biri bir slash komutu: `/automate-case`, `/test-plan`, `/linear-bug`. Ayrıntısı aşağıda "Claude becerileri" bölümünde. | Claude'un bu işleri nasıl yaptığını görmek için |
| `Kurulum.command` | **Tek tık kurulum**: Finder'da çift tıklayınca bu Mac'e gereken her şeyi kurar (her kurulumdan önce sorar) | Projeyi yeni bir Mac'e taşıyınca ya da bir şey eksik görünce |
| `README.md` | Projenin kapısı: ne olduğu ve nasıl başlanacağı | Projeyi ilk açan biri için |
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

- `report.html`: koşunun Türkçe raporu (tarayıcıda açılır). Sonuç, cihaz ve paketin altında her test, ekran görüntüleri ve adımlarıyla yer alır; kalan testte kaldığı adım ve hata anının görüntüsü görünür.
- `maestro-report.html`: Maestro'nun kendi teknik raporu. Koşu birden çok Maestro oturumundan oluştuysa (tekrarlar, sürücü kopunca yeniden koşu) her birinin raporu ayrıdır (`maestro-report-01.html`, `-yeniden` ile biten); hepsi `report.html`'in sonundan açılır.
- `summary.md`: kısa Türkçe özet.
- `maestro.log`: koşunun bütün çıktısı.
- `build-info.txt`: test edilen paketin sürümü ve commit'i.
- `target.txt`: koşunun nerede yapıldığı (cihaz, platform, paket kaynağı).
- `artifacts/`: her testin ekran görüntüleri, adımları ve cihaz kayıtları.
- `crashes.json` ve `crashes/`: yalnız bir şey çöktüyse. Her olayın tam kaydı ayrı bir dosyadadır (aşağıda "Çökmeler").

Panel bunları Geçmiş'te ve bir testin ayrıntısında zaten gösterir; dosyalara bakman gerekmez.

### Çökmeler

Bir test kalabilir ama uygulama çökmemiştir: çoğu kalma ekranda beklenen bir yazının olmamasıdır. Koşu bitince test kalmalarından ayrı olarak gerçek olaylar da aranır:

- **Uygulama çöktü:** Uygulama kendi hatasıyla kapandı (Android'de "FATAL EXCEPTION", yerel kodda "Fatal signal"; iOS simülatöründe Mac'in tuttuğu çökme raporu).
- **Uygulama çöktü (React Native arayüzü kapandı):** Android'de uygulamanın içindeki bir modül hata fırlattı ve React Native uygulamanın bütün ekranlarını kapattı. Uygulama kapanmış görünmez; açılış logosunda ya da boş ekranda donar ve hiçbir şeye tepki vermez. Ayrıntıda hatanın mesajı yazar (ör. BUG-003'teki "Must call 'initWithContext' before 'login'").
- **Uygulama yanıt vermedi (ANR):** Uygulama donduğu için Android onu durdurdu.
- **Bellek yetmediği için kapatıldı:** Cihazda bellek kalmadığı için Android uygulamayı kapattı.
- **Cihaz koşu sırasında koptu:** Koşu sürerken emülatör ya da simülatör kapandı veya yanıt vermedi; 5 saniyede bir yoklanır.
- **Test sürücüsü koptu:** Cihaz ayakta ama Maestro'nun cihazdaki sürücüsü yanıt vermez oldu; o an koşan test ve ondan sonrakiler birkaç saniyede kalır. Koşu bu testleri bir kez daha koşar (aşağıda "Sürücü koparsa"). Olay, ilk nerede olduğunu ve kaç testin etkilendiğini, yeniden koşulduklarını da yazar.

Her olay hangi testte olduğunu söyler; testin adı olmayan olaylar (iOS'un çökme raporları, cihazın kopması) Maestro'nun günlüğündeki saatlere göre o an koşan teste bağlanır.

Testin kendi yaptığı yeniden başlatmalar sayılmaz: her testten önce uygulamanın verisi silinir ve uygulama yeniden açılır, bu bir çökme değildir.

**Simülatörün kendi çökmeleri:** iOS 27.0 simülatöründe simülatörün kendi servisleri (`AppIntentsLiveEntityService`, `intelligencetasksd`) koşu boyunca 10-20 saniyede bir çöküp yeniden başlıyor. Bu, Apple'ın kendi kodunda bir sorun; MediFinder'la ilgisi yok ve testleri bozmuyor. Mac'in çökme raporlarında görünür. Bunlar kırmızı sayılmaz; koşunun penceresinde ve özette ayrı, gri bir notta, her servis için kaç kez çöktüğüyle yazar. Aynı notta "MediFinder (uyarı raporu, kapanmadı)" da görünebilir: iOS, Apple'ın kendi kodunda bir yanlış kullanım gördüğünde süreci öldürmeden çökme biçiminde bir rapor yazar (raporda `is_simulated`). iOS 26.4'te parola kaydetme penceresi her açıldığında bir tane çıkıyor; uygulama çalışmaya devam ediyor, testler geçiyor.

Nerede görünür: Geçmiş'te koşunun satırında kırmızı "N çökme", koşu kartında sayısı, koşunun penceresinde "Çökmeler" bölümü (ne oldu, hangi testte, saat kaçta, hatanın ilk satırları). "Tam kayıt" bütün kaydı açar. "Claude için kopyala", Claude'a verebileceğin hazır bir satırı kopyalar (ör. "Bu çökmeyi incele: reports/…/crashes/1-crash.txt …"); Claude kaydı okuyup nedenini çıkarır. Sorun uygulamadaysa geliştiriciler için hata kaydı hazırlar; uygulamanın kodunu değiştirmez.

### Sürücü koparsa: yeniden koşu

Maestro, testleri cihazdaki kendi sürücüsüyle yürütür (iOS'ta simülatörde çalışan bir test uygulaması, Android'de cihazdaki bir servis). Sürücü koşunun ortasında yanıt vermez olursa o an koşan test ve ardından gelenlerin hepsi birkaç saniyede kalır; uygulamada bir sorun olmasa da koşu kırmızıya döner.

Bu olunca koşu, kopmanın kestiği testleri yeni bir Maestro oturumunda **bir kez daha** koşar. Maestro yeni oturumda sürücüyü yeniden kurar; simülatör kapandıysa yeniden açılır, emülatör kapandıysa yeniden başlatılır. Sonuçta o testlerin yeniden koşudaki sonucu sayılır: yeniden koşuda geçen test geçti, kalan test kaldı sayılır. Yeniden koşuda sürücü yine koparsa testler bir daha koşulmaz, kalmış sayılır.

Nerede görünür:

- **Koşu sürerken:** Panelde aşama "Test sürücüsü koptu: N test yeniden koşuluyor" olur. Konsolda (`maestro.log`) her yeniden koşulan test için bir `[Yeniden] <test adı>` satırı çıkar.
- **Özet:** Özette (`summary.md`) "Yeniden koşu" satırı ve "Yeniden koşulanlar" bölümü olur. Bölüm her testi yeniden koşudaki sonucuyla listeler.
- **Koşunun penceresi:** "N yeniden koşuldu" sayısı görünür ve bu testlerin yanında "yeniden koşuldu" etiketi olur. Bir testin ayrıntısı yeniden koşudaki denemeyi gösterir.
- **Çökmeler:** Kopmanın kendisi yine "Çökmeler"de durur: "… N test bundan etkilendi, yeniden koşuldu".
- **Rapor:** `report.html`'de testin iki denemesi de görünür (ilk koşu ve yeniden koşu). Maestro'nun yeniden koşu raporu `-yeniden` ile biter.

Bu yalnız simülatör, emülatör ve Android telefon koşularında olur. iPhone koşuları başka bir araçla (maestro-runner) yapıldığı için orada yeniden koşu yok.

## Betikler (scripts/)

Panel her işi bu betiklerle yapar; aynılarını Terminal'den de çalıştırabilirsin. Kullanım ayrıntıları için [Kullanım kılavuzu](how-to-run.md).

| Betik | Ne yapar |
|---|---|
| **Test koşma** | |
| `run-ios-tests.sh` | Testleri koşar: önce sunucuya ulaşılıyor mu bakar (internetsizse durur), paketi kurar, cihazı hazırlar, Maestro'yu çalıştırır, raporu yazar. Adı ilk Mac'ten kaldı (orada yalnız iOS vardı); Android'de de bu betik koşar. |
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
| `ios-simulator.sh` | iOS simülatörünü (MF QA iPhone 17) oluşturur, açar ve ekranını Device Hub'da gösterir |
| **Hesap** | |
| `accounts.sh` | Test hesaplarını koşulara verir; hangi rollerin hesabı olduğunu söyler (şifre göstermez) |
| **Kurulum** | |
| `setup.sh` | Kurulum: eksikleri sorarak kurar, kurulu olanlara dokunmaz (`Kurulum.command` bunu çalıştırır). `--check` ile yalnız kontrol eder |
| `doctor.sh` | Kurulum kontrolü: neyin kurulu (✓), neyin eksik (✗) olduğunu ve ne yapılacağını yazar; hiçbir şeyi değiştirmez |
| **Panel** | |
| `dashboard.sh` | Paneli başlatır, durdurur, yeniden başlatır |
| `install-dashboard.sh` | "Test Paneli" uygulamasını kurar |
| `install-nightly.sh` | Gece turunu her gece 03:00'e kurar |
| **Analiz** | |
| `release-diff.sh` | İki commit arasında uygulamada neyin değiştiğini çıkarır |
| `affected-areas.mjs` | Değişiklikleri uygulamanın alanlarına eşler |
| `app-code.mjs` | Uygulamanın koduna salt okunur sorular sorar (sürüm, metinler, sürüm etiketleri) |
| `test-plan.mjs` | Test planı kayıtlarını yönetir; Claude plan çıkarırken kullanır |
| **Claude** | |
| `claude.sh` | Bu Mac'teki Claude Code'u bulup çalıştırır (Claude uygulamasının getirdiği). Panelden otomasyon için bir kez giriş: `scripts/claude.sh auth login` |
| `automate.sh` | Panelin "Claude ile otomatikleştir" düğmesi: `/automate-case`i sohbet olmadan, arka planda çalıştırır |
| `automation.mjs` | Otomasyonun ilerleme kaydı: Claude her senaryonun adımını buraya yazar, panel gösterir |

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
| `automation.mjs` | Claude'un senaryo otomatikleştirme ilerlemesi: hangi senaryo sırada, hangi adımda, nasıl bitti |
| `since.mjs` | Sürüm etiketleri: bir senaryonun anlattığı özellik hangi sürümde geldi |
| `texts.mjs` | Testlerin aradığı Türkçe metinleri uygulamanın metinleriyle karşılaştırır |
| `app.mjs` | Uygulamanın kodundan bir commit'e göre bilgi okur (sürüm, metinler) |
| `artifacts.sh` | Koşudan sonra raporu toparlar: şifreleri `********` yapar, büyük kayıtları sıkıştırır |
| `crashes.mjs` | Koşudaki gerçek çökmeleri ayıklar: uygulama çökmesi, donma, bellek yüzünden kapatılma, cihazın kopması; testin kendi yeniden başlatmalarını saymaz |
| `rerun.mjs` | Maestro'nun sürücüsü koptuğunda kesilen testleri bulur; koşu bunları bir kez daha koşar. Özete ve panele son sonuçları verir |
| `runner.mjs` | iPhone koşularının sonuçlarını Maestro'nun satırlarına çevirir |
| `report-html.mjs` | Koşunun Türkçe raporunu (`report.html`) yazar: sonuç, cihaz, paket, her testin ekran görüntüleri ve adımları |
| `steps.mjs` | Bir testin Maestro kaydını Türkçe adımlara çevirir; panelin test penceresi ve rapor aynı sözleri kullanır |
| `runs.mjs` | Koşu klasörlerinin adlarının anlamı (test grubu, alan) ve özetin sonuç satırı; panel ve rapor ortak kullanır |
| `sim-clear.mjs` | iOS simülatöründe her testten önce uygulamanın verisini siler, uygulamayı silip yeniden kurmadan (Android'de bunu Maestro kendisi yapar). Dil kontrolünde de her dilden önce aynısını yapar. Koşu boyunca açık kalır; her silme raporun `sim-clear.log` dosyasında bir satırdır |
| `lock.sh` | Kilitler: aynı cihazda aynı anda tek koşu olur |
| `setup.sh` | Kurulumun listesi: proje bu Mac'te neye ihtiyaç duyar, her biri yerinde mi (Android SDK sürümlerini uygulamanın kendi dosyasından okur) |

## Testler nasıl yazılır ve okunur

Bir test, `projects/medifinder/maestro/flows/<alan>/` içinde bir `.yaml` dosyasıdır. İçinde sırayla adımlar vardır: "şu metne dokun", "şunu yaz", "şu metin görünüyor mu?". Adımlar ekrandaki **Türkçe metinlere** göre yazılır; bu yüzden emülatörün ve telefondaki uygulamanın dili Türkçedir.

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

Her otomatik testin bir **yazılı senaryosu** vardır (`projects/medifinder/test-cases/`). Senaryodaki "Otomasyon:" satırı hangi testin onu kontrol ettiğini ya da neden henüz otomatik olmadığını söyler (ör. "Engel: test hesabı"). Panel bu satırı okur ve Senaryolar'da rozet olarak gösterir.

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
| iOS simülatörü | Bu Mac'te çalışan sanal iPhone (MF QA iPhone 17, iOS 26.4: kullanıcıların telefonlarındaki sürüm); ekranı Xcode'un Device Hub uygulamasında görünür | Her koşuda yeniden başlatılır, Device Hub'da öne gelir |
| iPhone | Bu Mac'le eşleşmiş gerçek iPhone; TestFlight'tan kurulu MediFinder'la koşulur | Bağlı ve kilidi açıkken; yalnız `iphone` etiketli testler |

## Fiziksel iPhone'da otomatik test

Durum: çalışıyor (2026-11-02). Panelde çalıştırma formunda **Fiziksel › iOS › Cihazdaki › Test** seçilir; testler iPhone'da TestFlight'tan kurulu MediFinder'la koşar. Yalnız iPhone'da üç kez arka arkaya geçmiş testler (`iphone` etiketli) koşar; form kaçının koşacağını, kaçının atlandığını yazar. iPhone'da **elle** test de yapılır: TestFlight'taki test sürümünü kur, test planının manuel senaryolarını uygula, sonuçları panelde işaretle.

**Neden ek adım gerekiyor?** Apple, bilgisayarın iPhone'a doğrudan dokunmasına izin vermez. Test aracı iPhone'a küçük bir **test yardımcısı** uygulaması kurar; dokunmaları ve ekranı okumayı telefonun içinden o yapar (simülatörde ve Android'de de böyle bir yardımcı var, orada izin ya da imza gerekmiyor). iPhone yalnız imzalı uygulama çalıştırdığı için bu yardımcının bir geliştirici hesabıyla, yani bir **Team ID** ile imzalanması gerekir.

**Kurulum (bir kez, yapıldı)**

1. **Apple kimliğini Xcode'a ekle:** Xcode › Settings › Accounts › "+" › Apple ID. Böylece ücretsiz bir kişisel ekip (Personal Team) oluşur ve test yardımcısı onunla imzalanır; imza 7 günde bir kendiliğinden yenilenir. Şirketin Apple Developer ekibinin Team ID'si de olur, onu geliştiricilerden alırsın. Apple girişini yalnız sen yaparsın.
2. **iPhone'da UI otomasyonunu aç:** Ayarlar › Geliştirici altındaki UI otomasyonu anahtarı (İngilizcesi "Enable UI Automation"). Geliştirici Modu açık kalmalı.
3. **TestFlight'tan MediFinder'ın test sürümünü kur.** Uygulamanın dili Türkçe olsun: testler ekrandaki Türkçe yazılara bakar.
4. **İlk koşuda bir kez, sertifikaya güven:** test yardımcısı iPhone'a ilk kurulduğunda Ayarlar › Genel › VPN ve Cihaz Yönetimi'nde "Geliştirici Uygulaması" altındaki **Apple Development: …** kaydına dokun, **Güven**'e bas.
5. **İsteğe bağlı, tam yol için:** geliştiricilerden bu iPhone için imzalı bir IPA iste (Development ya da Ad Hoc; iPhone'un UDID'si Apple hesabına eklenerek hazırlanır). IPA'yla her test uygulamayı silip temiz kurabilir; TestFlight sürümüyle bu yapılamaz.

Ekip kimliği ve yardımcının kendi uygulama kimliği yerel `.env`'de (`IOS_TEAM_ID`, `IOS_AGENT_BUNDLE_ID`); `scripts/maestro-runner.sh` onları kendisi okur.

**Her koşuda**

- iPhone kabloyla bağlı ve **kilidi açık** olsun: Ayarlar › Ekran ve Parlaklık › Otomatik Kilit › Asla (Düşük Güç Modu bu ayarı 30 saniyeye çeker, koşu sırasında kapalı olsun). Panel kilitli iPhone'u görür: Cihazlar kutusunda "Bağlı · kilitli" yazar, formda iOS gri durur; kilidi açınca birkaç saniyede seçilebilir olur.
- Misafir testleri için uygulamada oturum kapalı olmalı. Açıksa test "Uygulamada oturum açık: bu misafir testi için önce uygulamadan çıkış yap" diye durur.
- Formda iOS gri duruyorsa üstüne gel: ilk eksiği yazar (bağlı değil, kilitli, Geliştirici Modu kapalı, MediFinder yok, `.env`'de ekip kimliği yok). Cihazlar kutusundaki iPhone satırına tıklamak bu bölümü açar.

**Nasıl koşar**

- Uygulama silinmez, sıfırlanmaz, yeniden kurulmaz: testler onu telefonda bulduğu hâliyle kullanır. Karşılama ekranıyla başlayan testler (giriş ve kayıt ekranları, bildirim izni) bu yüzden iPhone'da koşmaz; form bunları "karşılama ekranıyla başlıyor" diye ayrıca söyler, simülatörde koşarlar.
- Koşuyu maestro-runner yürütür. Her tekrarın raporu ayrı bir klasöre yazılır (`iphone-01/report.html`; adımlar ve ekran görüntüleri orada), koşunun `report.html`'i sonuçları listeler ve bunlara bağlantı verir; sonuçlar özetle ve Geçmiş'le aynı biçimde görünür; Geçmiş'te koşunun yanında "iPhone · cihazdaki" yazar.
- **Bir testi iPhone'a almak:** önce iPhone'da üç kez arka arkaya geçmeli. Terminal'den: `IPHONE_TRY=1 PLATFORM=ios IOS_DEVICE=iphone REPEAT=3 scripts/run-ios-tests.sh test projects/medifinder/maestro/flows/<alan>/<test>.yaml`. Geçerse testin etiketlerine `iphone` eklenir; o andan itibaren formda iPhone'da seçilebilir.
- **Sınırlar:** TestFlight sürümünde analitik, bildirimler ve OTA güncellemesi açıktır: koşular gerçek kullanıcı gibi sayılır, uygulamanın kodu derlendiği koddan farklı olabilir. Alttan açılan pencerelerin içi iOS'ta test aracına görünmez: testler yalnız pencerenin açıldığını kontrol eder, içini ekran görüntüsü gösterir.

**iPhone'da geçen testler:** Senaryolar sayfasında testin satırında telefon simgesi görünür (üstüne gelince "iPhone'da da koşar"); bir alanın penceresinde kaç tane olduğu "iPhone'da da" diye yazar. Durumu `docs/STATUS.md`'de.

## Yeni bir Mac'e kurulum ve taşıma

Proje başka bir Mac'e birkaç adımda taşınır; kurulumu `Kurulum.command` yapar.

**1. Projeyi taşı.** İki yol var:

- **Klasörü kopyala** (en kolayı): `ayca-test-automation` klasörünü AirDrop, USB bellek ya da paylaşılan bir klasörle yeni Mac'e kopyala. `build/` ve `reports/` gerekmez; büyükse dışarıda bırak. `.env` bu Mac'e özeldir; yeni Mac'te kurulum onu yeniden oluşturur.
- **git bundle**: eski Mac'te Terminal'de `git bundle create ~/Desktop/mf-qa.bundle --all` yaz; yeni Mac'te `git clone mf-qa.bundle ayca-test-automation`. Yalnız commit'lenmiş dosyalar gelir.

**2. Uygulamanın kodunu getir.** Testler paketleri mf-mobile'dan derler; yeni Mac'e mf-mobile'ı GitHub'dan klonla. Kurulum yerini sorar.

**3. Kurulum.command'a çift tıkla.** Terminal açılır ve kurulum adım adım ilerler. Her kurulumdan, lisanstan ve indirmeden önce sorar; kurulu olanı atlar, yeniden çalıştırmak güvenlidir.

| Adım | Ne yapar |
|---|---|
| Karantina | Klasör AirDrop ya da indirmeyle geldiyse macOS'un "internetten gelen" işaretini kaldırır (sorar) |
| Xcode komut satırı araçları | git ve python3 için; macOS'un kurulum penceresini açar |
| Homebrew | Gerisinin kurulduğu paket yöneticisi; Mac'in şifresini sorar |
| Araçlar | Node.js, Java 17, Maestro, Android SDK araçları, adb |
| Ayarlar | `.env`'i oluşturur, mf-mobile'ın yerini sorar; hesap dosyası varsa iznini yalnız sana açık yapar |
| Android SDK | Google'ın lisanslarını gösterir (sen kabul edersin); uygulamanın istediği SDK, NDK ve emülatör imajını indirir (birkaç GB) |
| Emülatör | MF_QA_Pixel'i oluşturup hazırlar (Türkçe, konum İstanbul; elle ya da Studio'dan kalan sahte konum her koşuda silinir) |
| Panel uygulaması | "Test Paneli"ni Uygulamalar'a kurar ve paneli açar |
| iOS (isteğe bağlı) | Xcode varsa: lisansı, iOS simülatör sürümü, CocoaPods ve MF QA iPhone 17 |
| Kontrol | Projenin kendi testlerini koşar ve son durumu listeler |

**4. Elle yapılacaklar** (kurulum bunları sana söyler):

- **Xcode** (yalnız iOS için): App Store'dan kurulur; Apple hesabı ister, kurulum bunu yapamaz.
- **Test hesapları**: panelin Hesaplar sayfasından yeniden ekle. Ya da eski Mac'teki `~/.config/mf-qa/accounts.json` dosyasını yeni Mac'te aynı yere koy. Dosyada şifreler var: yalnız kendine, AirDrop ile gönder.
- **Mağaza anahtarları** (isteğe bağlı): Google Play ve App Store Connect anahtar dosyaları; yollarını `.env`'e yaz.
- **Claude**: masaüstü uygulamasını kur, bu klasörü aç. /linear-bug için Linear bağlayıcısını bağla.
- **Panelin ilk açılışı**: macOS, "Test Paneli"nin Masaüstü klasörüne erişmesine izin ister; "İzin Ver" de.

**Ne durumda olduğunu görmek için** Terminal'de `scripts/doctor.sh` yaz: kurulu olanı ✓, eksiği ✗ ve ne yapılacağıyla listeler, hiçbir şeyi değiştirmez.

> Neden Docker değil? iOS simülatörü ve Xcode yalnız Mac'in kendisinde çalışır; Android emülatörü donanım hızlandırma ister ve Mac'teki Docker bunu veremez; USB'deki telefon da Docker'a geçmez. Docker yalnız paneli paketleyebilirdi; zor kısım cihazlar. Bu yüzden kurulum doğrudan Mac'e yapılır.

## Güvenlik ve gizlilik

- **Şifreler** yalnız Hesaplar sayfasında girilir ve repo dışında, yalnız senin okuyabildiğin bir dosyada durur. Panel kaydedilen şifreyi bir daha göstermez. Raporlarda ve Maestro'nun kayıtlarında şifreler `********` ile karartılır. Şifre ve e-posta sohbete yazılmaz.
- **mf-mobile** yalnız okunur: oraya dosya yazılmaz, commit atılmaz.
- **Canlı sunucuda** veri yazan hiçbir test koşmaz; betik bunu ayrıca kontrol eder.
- **Hiçbir şey dışarı gönderilmez:** projenin uzak bir reposu yoktur; commit'ler yalnız bu Mac'tedir.
- Mağaza anahtarları (Google Play ve App Store Connect) da repo dışında durur; `.env` yalnız yollarını tutar.

## Claude becerileri (slash komutları)

**Beceri**, Claude'a bu projeye özel bir işi baştan sona nasıl yapacağını anlatan bir talimat dosyasıdır. Bu projede üç beceri var; dosyaları `.claude/skills/<ad>/SKILL.md`. Her biri bir **slash komutuyla** başlar: sohbete `/` ile başlayan komutu ve yanına ne üzerinde çalışacağını yazarsın.

**Nasıl çalıştırılır:**

1. Claude'u bu proje klasöründe aç: Claude masaüstü uygulamasında Code sekmesi, klasör olarak `ayca-test-automation`. Beceriler yalnız bu klasörde açılan bir oturumda görünür.
2. Sohbete `/` yaz: açılan listede becerileri görürsün. Ya da komutu tam yaz, ör. `/automate-case TC-GIRIS-012`.
3. Panel bazı satırları hazır verir: Test planı sayfası `/test-plan` satırını, bir planın "Otomasyon sırası" kutusu da sıraya eklediğin senaryoların `/automate-case` satırını "kopyala" düğmesiyle panoya alır; sen sohbete yapıştırırsın.
4. Komutu bilmesen de olur: "TC-GIRIS-012'yi otomatikleştir" ya da "BUG-001'i Linear'a aç" dersen Claude doğru beceriyi kendisi seçer.

Uzun işlerde Claude adım adım ne yaptığını yazar; Test planı gibi işlerde ilerleme panelde de görünür. Bir şeyi değiştirmeden ya da veri yazmadan önce emin olmadığı her şeyi sorar. Commit'ler senin adınla atılır ("Ayça Kayacalı"). Sohbette her zaman Türkçe yazar.

### /automate-case: yazılı senaryoyu otomatik teste çevirir

| | |
|---|---|
| **Ne zaman** | Senaryolar'da durumu "Yazılabilir" olan bir senaryo (ya da "Kısmen", kalanı yazılabilir) otomatik olsun istediğinde |
| **Nasıl** | İki yol var. **Panelden:** senaryonun penceresinde "Claude ile otomatikleştir" ya da bir planın "Otomasyon sırası" kutusunda "Claude ile başlat"; Claude arka planda çalışır, sohbete yapıştırmak gerekmez. Bunun için bir kez Terminal'de `scripts/claude.sh auth login` ile Claude hesabına giriş yapılır. **Sohbetten:** `/automate-case TC-GIRIS-012`, birkaçı birden `/automate-case TC-GIRIS-012 TC-GIRIS-013`; "Otomasyon sırası" kutusu satırı hazır verir. İki yolda da her senaryonun adımı panelin en üstündeki kartta görünür. |
| **Ne yapar** | Senaryoyu ve uygulamanın o ekranının kodunu okur. Testi projenin akış klasörüne (MediFinder: `projects/medifinder/maestro/flows/<alan>/`) yazar ve etiketlerini koyar. Testi tek koşuda üç kez arka arkaya geçene kadar emülatörde koşar ve gerekirse düzeltir (cihaz bir kez hazırlanır). Senaryonun "Otomasyon:" satırını "Otomatik" yapar, kapsam ve durum belgelerini günceller. |
| **Neye ihtiyaç duyar** | Kullanımdaki bir test paketi; giriş yapan senaryolar için Hesaplar'da o rolün test ortamı hesabı; açılabilen bir emülatör |
| **Ne yapmaz** | E-postayla gelen kodu yazmaz (sana sorar); başkalarının görebileceği veriyi (teklif, gönderi, yorum, beğeni, ödeme) yazmadan önce izin ister; 112'yi aramaz, hesap silmez; şifre ve e-postayı test dosyalarına ya da sohbete yazmaz; commit atmaz. Panelden başlatıldığında soru soramaz: sorusunu karttaki listeye yazar ("Cevabını bekliyor"), o senaryoyu bırakıp sıradakine geçer |
| **Süre** | Senaryoya göre birkaç dakikadan yarım saate |

Uygulama yanlış davranırsa testi ona göre eğip bükmez: bir hata kaydı yazar (`projects/medifinder/bug-reports/`) ve testi "bilinen hata" olarak tutmayı sorar.

### /test-plan: iki paketi karşılaştırıp test planı çıkarır

| | |
|---|---|
| **Ne zaman** | Yeni bir commit ya da sürüm geldiğinde: neyin değiştiğini ve neyin test edilmesi gerektiğini öğrenmek için |
| **Nasıl** | Test planı sayfasında iki paketi seç ve "Claude ile tara"ya bas; sayfa `/test-plan <eski> <yeni>` satırını verir, kopyalayıp sohbete yapıştır. Doğrudan da yazabilirsin: `/test-plan 956a6bac d3c1e889` (iki paket de kütüphanede olmalı). |
| **Ne yapar** | Beş adımda çalışır, her adım sayfada görünür: 1. değişiklikleri okur, 2. değişen ekranları ve riskleri çıkarır, 3. koşulacak otomatik testleri seçer, 4. denenecek manuel senaryoları seçer (kapsanmayan yeni davranış için taslak senaryo yazar), 5. Türkçe raporu yazar ve sunucu kontrolünü yapar. |
| **Sonuç** | `projects/medifinder/test-plans/<eski>-<yeni>/` klasörü ve planın sayfası: otomatik testler tek tuşla koşulur, manuel senaryolara sonuç (geçti, kaldı, atlandı) işaretlenir, rapor okunur |
| **Süre** | Değişikliğin büyüklüğüne göre 10–60 dk |

Tarama yarıda kalırsa Claude notlarını plan klasörüne yazar; yeniden başlatınca kaldığı yerden devam eder.

### /linear-bug: hata kaydını Linear'a gönderir

| | |
|---|---|
| **Ne zaman** | `projects/medifinder/bug-reports/` içindeki bir hata kaydını geliştiricilere iletmek istediğinde. Claude yeni bir hata bulunca "Linear'a açayım mı?" diye de sorar. |
| **Nasıl** | `/linear-bug BUG-001`. Birkaçı birden: `/linear-bug BUG-001 BUG-002`. Ya da "BUG-001'i Linear'a aç". |
| **Neye ihtiyaç duyar** | Claude'da Linear bağlayıcısının bağlı olması. İlk seferde Claude bağlanma kartını gösterir; bağlamayı sen yaparsın. Ayarlar (çalışma alanı, takım, öncelik eşlemesi) `docs/linear.md`'de. |
| **Ne yapar** | Linear'da aynı numaralı bir iş var mı bakar; varsa yenisini açmaz, onu bağlar. Yoksa işi açar: başlık, açıklama, öncelik ve alan etiketi. Ekran görüntülerini, kişisel veriyi kırparak ekler. İşin numarasını kayda ve hata dizinine yazar. |
| **Ne yapmaz** | Şifre, e-posta, telefon ya da kişisel veri göndermez; Linear'daki işleri sen istemeden değiştirmez ya da kapatmaz |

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
| Build numarası | Sürümün yanında parantezdeki sayı, ör. 1.6.5 (245). Her mağaza kendi sayacını tutar: Android'de Google Play'in sürüm kodu (versionCode, `android/app/build.gradle`), iOS'ta TestFlight'ın build numarası (Xcode projesinde). Geliştiriciler ikisini aynı commit'lerde ayrı ayrı artırır; bu yüzden aynı commit'in Android ve iOS paketinde sürüm aynı, sayı farklıdır (ör. `d3c1e889`: Android 1.6.5 (245), iOS 1.6.5 (33)). Aynı kodu gösteren commit'tir. |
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
