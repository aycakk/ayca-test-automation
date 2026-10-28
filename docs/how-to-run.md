# Testleri çalıştırma (iOS)

Bu belge, MediFinder testlerinin bu Mac'te nasıl derlenip çalıştırıldığını anlatır. En kolay yol test paneli; aşağıdaki komutlar da aynı işi Terminal'den yapar ve proje klasöründe (`ayca-test-automation`) çalıştırılır.

## Test paneli

Uygulamalar klasöründeki **MF Test Paneli**'ni aç (Spotlight'ta "MF Test Paneli" yazmak yeterli). Panel tarayıcıda `http://localhost:4747` adresinde açılır. Terminal'den açmak için: `scripts/dashboard.sh`.

- **İpuçları**: bir düğmenin, etiketin, sayının ya da simgenin üstüne gelince ne olduğu ve ne yaptığı hemen yazar. Basılamayan bir düğmede nedenini söyler (ör. "Kullanımdaki paket silinemez; önce başka bir paketi kullan").
- **Yerleşim**: solda menü (Genel bakış, Paketler, Test planı, Senaryolar, Geçmiş), sağda seçili sayfa. Dar pencerede menü sayfanın üstüne geçer. Simülatörün durumu ve kullanımdaki test paketi (sürümü ve commit'i) menünün altındadır; pakete tıklamak Paketler'i açar.
- **Kullanımdaki paketler** (Genel bakış'ın en üstü): testlerin simülatöre kurduğu iki paket. Test paketi test sunucusuna (apiv3) bağlanır, TestFlight paketleri gibi; canlı test paketi canlı sunucuya (api), App Store'daki uygulama gibi. Açılır listeden kütüphanedeki başka bir paketi seçince Genel bakış'taki gruplar, Senaryolar ve gece turu o paketi kurar.
- **Paketler**: paket kütüphanesi. Commit'i yaz, ortamı seç (Test paketi ya da Canlı test paketi), "Paketi hazırla"ya bas: paket derlenir (birkaç dakika, ilk derleme 15–25 dk) ve kütüphanede kalır. Aynı commit ve ortamla hazırlanmış paket yeniden derlenmez. İki grup var, Test paketleri ve Canlı test paketleri; her satırda sürüm ve build numarası (ör. 1.6.5 (19)), commit, kod tarihi, derlenme zamanı ve boyut. "Kullan" o paketi kullanıma alır, çöp kutusu siler (kullanımdaki silinemez). Yeni hazırlanan paket, kodu kullanımdakinden yeniyse kendiliğinden kullanıma geçer; karşılaştırma için hazırlanan eski bir paket kullanımdakini değiştirmez.
- **Test planı**: iki paketin karşılaştırmasını Claude yapar; panel isteği kaydeder, ilerlemeyi ve sonucu gösterir. Her plan `docs/test-plans/<önceki>-<yeni>/` klasöründe kalır (biçimi `docs/test-plans/README.md`'de).
  - **İstemek**: "Önceki paket" ile "Test edilecek paket"i seç, **Claude ile tara**'ya bas. Panel planı açar ve `/test-plan <önceki> <yeni>` satırını verir; satırı Claude Code'a yapıştır. Aynı iki paket için plan zaten varsa panel uyarır: **Kaydı aç** onu yeni sekmede açar, yeniden taratmana gerek kalmaz. Bir plan beklerken ya da taranırken yenisi istenemez; Claude başlamadan "İptal" isteği geri alır.
  - **Tarama sürerken**: kartta "Claude tarıyor" ve Claude'un o anki adımı yazar (ör. "3/5 Otomatik senaryolar seçiliyor"); kenar çubuğunda da görünür. Claude 20 dakika yazmazsa kart "Claude bir süredir yazmadı" der; satırı yeniden yapıştırabilir ya da iptal edebilirsin.
  - **Plan**: özet, değişikliğin büyüklüğü, etkilenen alanlar, riskler ve düzeldiği söylenen hatalar; "Raporun tamamı" Claude'un Türkçe raporunu açar. Her planın kendi adresi vardır (`/?plan=<önceki>-<yeni>`).
  - **Otomatik senaryolar**: Claude'un seçtiği testler, nedenleriyle ve bu plandaki son sonuçlarıyla; planın manuel senaryolarından otomatikleştirilenler de buraya geçer. **Koşulmayanları çalıştır** yalnızca bu planda henüz koşulmamış testleri test edilecek pakette çalıştırır; **Kalanları yeniden çalıştır** son koşuda kalanları. Test edilecek paket canlı test paketiyse yalnızca veri yazmayan testler çalışır. Testler en yeni pakete göre yazılır; eski bir pakette olmayan bir ekranı ya da metni arayan testleri Claude plandan ayırır. Onlar listenin altında **Bu pakette koşamaz** başlığıyla, nedenleriyle gri görünür ve hiç çalışmaz; kapsadıkları adımları manuel senaryolarla dene.
  - **Manuel senaryolar**: öncelik gruplarında (P0 en üstte), her biri neden listede olduğuyla; Claude'un bu tarama için yazdıklarında "Yeni" etiketi var. Test edilen pakette henüz olmayan özelliklerin senaryoları en altta "Bu pakette yok" başlığıyla gri görünür ve sayılmaz. Satırdaki ✓ ✗ – düğmeleri sonucu (Geçti, Kaldı, Atlandı) tarihiyle kaydeder; senaryoya tıklayınca nasıl test edileceği açılır, sonucu not ekleyerek oradan da yazarsın. Kalan bir senaryoda "Hata kaydı için Claude'a ver" satırı çıkar.
  - **Otomasyon sırası**: otomatik testi bugün yazılabilen senaryoların yanında + var; sıranın komutunu (`/automate-case …`) Claude'a yapıştırınca testleri Claude yazar, bu pakette sınar ve senaryo planın otomatik tarafına geçer.
  - **Koşular**: planın bütün koşuları, tarih, paket ve kimin başlattığıyla (panel ya da Claude). Geçmiş'te de "Test planı: 1.6.2 (1) → 1.6.3 (5)" gibi görünürler.
  - **Test planları** listesi: bütün planlar, durumlarıyla, otomatik ve manuel ilerlemeleriyle.
- **Test grupları** (Genel bakış, kullanımdaki paketlerin altı): her grup bir kart; adının altında hangi soruyu cevapladığı yazar, altta son sonucu (ör. ✓ 18/18) ve ne zaman koştuğu. ▶ grubu başlatır; karta tıklamak son sonucu açar. İki bölüm var:
  - **Paket kontrolü**, yeni bir pakette sırayla: Smoke testi ("Paket test edilmeye değer mi?"), Regresyon testi ("Eskiden çalışan bozuldu mu?"), Hesaplı testler (hasta, hekim, klinik hesaplarıyla), Bilinen hatalar ("Açık hatalar düzeldi mi?").
  - **Ek kontroller**, gerektiğinde: Dil kontrolü (16 dilde ekran metinleri), Sunucu kontrolü (API uçları test ve canlıda var mı?), Canlı kontrol (canlı sunucuda, veri yazmadan; mağazaya göndermeden önce).
  - **Hepsini çalıştır** (Paket kontrolü başlığının yanında): gece turunun aynısı, bütün grupları kullanımdaki paketlerde sırayla çalıştırır (~30 dk). Yanında son turun sonucu durur.
- **Çalışırken**: üstte bir kart açılır. Kartta aşama, geçen ve kalan test sayıları ile "Durdur" düğmesi vardır; konsol satırları katlanmış durur. Sekme başlığı da ilerlemeyi gösterir.
- **Geçmiş**: Terminal'den ve gece turundan başlatılanlar dahil bütün çalıştırmalar, en yenisi üstte. Her gece turu (ya da "Hepsini çalıştır" ile başlatılan tur) tek satırdır: ay simgesi, saat ve grupların sonuçları. Satıra tıklayınca turun özeti açılır: grup koşuları tıklanabilir satırlar olarak ve hangi paketlerin test edildiği. Soldaki ok, turun grup koşularını satırın altında açar. Her çalıştırmanın satırında test ettiği paketin sürümü yazar.
- **Senaryolar**: bütün senaryolar, otomatik ve manuel. Bir özellik sonradan geldiyse satırında sürüm çipi görünür (ör. "1.6.4 (11)+"): daha eski paketlerde o senaryo yoktur. Filtre ve arama boşken uygulamanın her alanı (Giriş, Arama, Topluluk, Ödeme…) bir karttır: karttaki her nokta bir otomatik test, rengi son sonucu; altında otomatik test ve manuel senaryo sayısı. ▶ alanın testlerini çalıştırır. Karta tıklayınca alanın otomatik testleri, "Canlıda çalıştır" ve alanın manuel senaryoları açılır; manuel senaryolarda her senaryo bir satırdır (öncelik, numara, başlık, otomasyon durumu), tıklayınca nasıl test edileceği açılır, dosyanın tamamı altta katlı durur.
- **Filtreler** (Senaryolar'ın üstü): bir filtre ya da arama seçince kartların yerine senaryolar alanlara göre gruplu tek bir liste olarak çıkar; "Filtreleri temizle" kartları geri getirir. Seçimler panel yeniden açılınca da kalır.
  - **Tür**: Tümü, Otomatik, Manuel; her birinin yanında kaç senaryo olduğu yazar.
  - **Rol**: Tümü, Misafir, Hasta, Hekim, Kurum yöneticisi, Kurum üyesi. Misafir, giriş yapmayan testlerdir; bir testin rolü `as-<rol>` etiketinden, bir manuel senaryonun rolü "Rol:" satırından gelir (iki rollü bir senaryo iki çipte de görünür). Bir rolün bütün testleri etiketiyle de çalışır: `scripts/run-ios-tests.sh test as-practitioner`.
  - **Öncelik** (P0, P1, P2) ve **Otomasyon** (Yazılabilir, Kısmen, Engelli, Manuel kalır, Otomatik): yalnız manuel senaryolarda vardır; biri seçiliyken otomatik testler listede görünmez. Örneğin "Yazılabilir" otomatik testi bugün yazılabilecek bütün senaryoları gösterir; + ile otomasyon sırasına eklenirler.
  - **Senaryo ara**: bir testin adından ya da dosya adından, bir manuel senaryonun numarasından (ör. TC-MESAJ-002) ya da başlığından bir parça yaz.
- Listede otomatik satırlarda son sonuç ve çalıştırma düğmeleri, manuel satırlarda öncelik, otomasyon durumu ve + vardır. Testin adına tıklamak son çalıştırmasındaki ayrıntısını açar; manuel senaryoya tıklamak nasıl test edileceğini. Mavi ▶ testi test ortamında, turuncu düğme canlıda çalıştırır (turuncu düğme yalnızca veri yazmayan testlerde görünür); grup başlığındaki ▶ o alanın bütün otomatik testlerini çalıştırır, filtreler bunu etkilemez. `maestro/flows/` altına eklenen yeni test ve `docs/test-cases/` altına yazılan yeni senaryo burada kendiliğinden görünür.
- **Gece turu**: her gece 03:00'te kendiliğinden çalışır ve Geçmiş'te bir satır olarak görünür. Kullanımdaki iki paketi test eder; kendisi paket derlemez.
- **Test ayrıntısı** (bir çalıştırmanın içindeki teste ya da Senaryolar'da bir testin adına tıklayınca): testin adımları Türkçe, her adımın süresi ve durumu; ekran görüntüleri çekildikleri adımda, kaldığı adım hata anıyla. Uygulamanın ağ istekleri (başarısız olanlar saat, kod ve ait oldukları adımla; adres bulunabildiyse adresiyle), varsa çökme izi, okunur Maestro kaydı ve ham günlükler (simülatör günlüğü sıkıştırılmış iner). Kanıt olarak hepsi `reports/<çalıştırma>/artifacts/` altında durur; "Klasörü aç" o testin klasörünü açar.
- **Sonuç penceresi**: önce kalan testler, hata anının ekran görüntüsüyle ve "Hata kaydını kopyala" düğmesiyle (şablonu o testin adımları, paketi ve kanıtıyla doldurur; önemi ve sıklığı sen seçersin); sonra geçenler. Bütün ekran görüntüleri ve tüm özet katlanmış durur. "Adım adım rapor" Maestro'nun ayrıntılı raporunu, "Klasörü aç" dosyaları (hata kaydına eklemek için) açar.
- Aynı anda tek çalıştırma olur. Simülatör başka bir işteyse (ör. gece turu) panel sorar; onaylarsan yeni çalıştırma sıraya girer.
- MF Test Paneli açık kaldıkça panel çalışır; Dock'taki simgesine tıklamak sayfayı yeniden açar. Uygulamayı kapatınca panel de kapanır; o sırada bir test çalışıyorsa önce sorar.
- İlk açılışta macOS, uygulamanın Masaüstü klasörüne erişmesine izin isteyebilir; "İzin Ver" demek yeterli. Yeniden kurmak ya da kaldırmak için: `scripts/install-dashboard.sh` ya da `scripts/install-dashboard.sh remove`.

Geliştiricilere iletilecek hatalar `docs/bug-reports/` klasöründe, her biri ayrı dosyada (dizin `README.md`; şablon `docs/templates/bug-report.md`). Otomasyonun henüz ulaşamadığı akışlar için yazılı manuel senaryolar `docs/test-cases/` klasöründe (nasıl okunacağı `README.md`'de); hangi ekranın nasıl test edildiği `docs/coverage.md` tablosunda.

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

Derleme uygulama reposunun ayrı bir kopyasında (`build/app-src`) yapılır, `mf-mobile` klasörüne dokunulmaz. İlk derleme 15–25 dakika sürer, sonrakiler birkaç dakika. Her paket kütüphanede kendi klasöründe kalır: `build/packages/<ortam>/<commit>/`. Yanındaki `build-info.txt` dosyası paketin sürümünü, commit'ini, hangi Xcode ile ve ne zaman derlendiğini gösterir. Kütüphanede zaten olan paket yeniden derlenmez (`FORCE=1` ile derlenir).

Testler kullanımdaki paketi kurar (`build/ios-sim/<ortam>` o pakete bir bağlantıdır). Yeni paket, kodu kullanımdakinden yeniyse kendiliğinden kullanıma geçer. Kütüphane Terminal'den de yönetilir:

```bash
scripts/packages.sh list
```

- `scripts/packages.sh use test a0c347b3`: o paketi kullanıma alır.
- `scripts/packages.sh remove test a0c347b3`: siler (kullanımdaki silinemez).
- Bir çalıştırma kullanımdaki yerine başka bir paketi kurabilir: `PACKAGE=a0c347b3 scripts/run-ios-tests.sh test onboarding`.

Paketlerde mağazasız güncelleme (OTA) kapalıdır. Böylece test edilen kod her zaman derlenen commit'in kodudur.

## 2. Testleri çalıştır

```bash
scripts/run-ios-tests.sh test smoke
```

- İlk kelime ortamdır (`test` ya da `prod`). İkincisi neyin çalışacağıdır:
  - bir test grubu (etiket): `smoke`, `regression`, `known-bug`, `deeplink`; `all` bilinen hata testleri dışındaki bütün testler,
  - bir ya da birkaç alan: `scripts/run-ios-tests.sh test community` o alanın, `scripts/run-ios-tests.sh test messaging,profile` iki alanın testlerini tek çalıştırmada koşar (bilinen hatalar hariç),
  - ya da tek bir test dosyası: `scripts/run-ios-tests.sh test maestro/flows/community/deeplink-post.yaml`.
- Giriş gerektiren her test, hangi rolün hesabıyla çalıştığını etiketle söyler (`as-patient`, `as-practitioner` …); iki hesapla çalışan mesaj testi ikisini de taşır. Rollerden birinin hesabı kayıtlı değilse çalıştırmalar o testi atlar; tek başına çalıştırılırsa hangi hesabın gerektiğini söyleyip durur.
- `prod` ile her zaman yalnızca `prod-safe` etiketli, veri yazmayan testler çalışır (alan verilirse o alanınkiler; tek test verilirse o test ancak bu etiketi taşıyorsa). Canlıda mesaj, talep, gönderi ya da ödeme oluşturan test çalışmaz.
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
| `known-bug` | Bilinen hatalar. Test doğru davranışı bekler, bu yüzden hata düzelene kadar kalır. Geçerse hata düzelmiş görünüyordur: testin etiketi `regression` yapılır, test kendi alan klasöründe kalır. Başka etiketleri de olsa (ör. `signed-in`, `deeplink`) yalnızca bu grupta çalışır |
| `signed-in` | Test hesabıyla giriş yapar. Yanında hesabın rolü de yazar: `as-patient` (hasta), `as-practitioner` (hekim), `as-provider-admin` (kurum yöneticisi), `as-provider-member` (kurum üyesi). O rolün hesabı Anahtar Zinciri'nde yoksa çalışmaz |
| `deeplink` | Derin bağlantı testleri. Farklı alanlarda dururlar; hepsi birlikte `scripts/run-ios-tests.sh test deeplink` ile çalışır (bilinen hata olan bağlantı testi hariç) |

## Testler alanlara göre düzenli

Her test, uygulamanın ilgili alanının klasöründe durur: `maestro/flows/<alan>/`. Testin grubu (smoke, regresyon, bilinen hata) klasörden değil etiketinden gelir; aynı test hem "Topluluk" alanında durur hem smoke grubunda çalışır. Alanların listesi, manuel senaryo dosyaları ve uygulama kodundaki karşılıkları `docs/areas.md`'de.

Yeni test yazarken önce alanını seç (klasör), sonra etiketlerini ekle. Bir alanın testleri `scripts/run-ios-tests.sh test <alan>` ile ya da panelde Senaryolar sayfasından birlikte çalışır.

### Açılış (`maestro/flows/onboarding/`)

| Dosya | Ne kontrol ediyor | Grup | Canlıda |
|---|---|---|---|
| `app-launch.yaml` | Uygulama açılıyor, karşılama ekranı görünüyor | Smoke | Evet |

### Giriş ve oturum (`maestro/flows/auth/`)

| Dosya | Ne kontrol ediyor | Grup | Canlıda |
|---|---|---|---|
| `deeplink-login-link-invalid.yaml` | Geçersiz giriş bağlantısı "Giriş yapılamadı" uyarısı ve giriş ekranına dönüş düğmesi gösteriyor | Regresyon | Hayır |
| `deeplink-reset-password.yaml` | Şifre sıfırlama bağlantısı "Şifre Sıfırla" ekranını açıyor (uydurma kodla; form gönderilmez) | Regresyon | Hayır |
| `forgot-password-screen.yaml` | "Şifreni mi unuttun?" ekranı açılıyor ve yazılan e-postayı taşıyor; bağlantı istenmez | Regresyon | Evet |
| `guest-auth-guard.yaml` | Misafir "Sen" sekmesine dokununca giriş penceresi açılıyor | Smoke | Evet |
| `patient-sign-in.yaml` | Hasta hesabıyla giriş yapılıyor; Sen sekmesi kişisel paneli açıyor, İşletmem yok; uygulama yeniden açılınca oturum sürüyor (hasta hesabı) | Girişli | Hayır |
| `patient-sign-out.yaml` | "Çıkış yap" penceresinde "Vazgeç" oturumu koruyor; "Çıkış yap" misafire döndürüyor (üstte "Giriş yap", Sen giriş istiyor); uygulama yeniden açılınca da misafir (hasta hesabı) | Girişli | Hayır |
| `register-tab.yaml` | Kayıt Ol sekmesi e-postayla hesap oluşturma formunu gösteriyor; form gönderilmez | Regresyon | Evet |
| `sign-in-screen.yaml` | Giriş ve kayıt ekranı açılıyor | Smoke | Evet |
| `signin-empty-form.yaml` | Boş formla giriş denenince zorunlu alan uyarısı çıkıyor | Regresyon | Evet |
| `signin-username-length-message.yaml` | 50 karakteri aşan kullanıcı adında uyarı "en fazla 50 karakter" demeli (bugün "150" diyor) | Bilinen hata | Hayır |
| `signin-wrong-password.yaml` | Hatalı şifreyle giriş yapılamıyor, hata mesajı çıkıyor (`example.com` adresiyle, yalnızca test ortamında) | Regresyon | Hayır |

### Ana sayfa (`maestro/flows/home/`)

| Dosya | Ne kontrol ediyor | Grup | Canlıda |
|---|---|---|---|
| `guest-home.yaml` | Misafir ana sayfası: arama kutusu, hızlı erişim, yakınımdakiler, alt sekmeler, önerilen uzmanlar | Smoke | Evet |
| `location-denied.yaml` | Konum izni verilmeyince ana sayfa izin istiyor ve yine de liste gösteriyor | Regresyon | Hayır |

### Arama ve keşif (`maestro/flows/search/`)

| Dosya | Ne kontrol ediyor | Grup | Canlıda |
|---|---|---|---|
| `explore-category.yaml` | Keşfet'te Doktor kategorisi en yakın uzmanları listeliyor | Regresyon | Hayır |
| `explore-tab.yaml` | Keşfet: kategoriler, popüler aramalar, ülkeler | Smoke | Evet |
| `search-empty-state.yaml` | Sonuç olmayan aramada "Sonuç bulunamadı" mesajı çıkıyor | Regresyon | Hayır |
| `search-result-tabs.yaml` | Uzmanlar, Kuruluşlar ve Gönderiler sekmeleri dolu geliyor | Regresyon | Hayır |
| `search-to-profile.yaml` | "diş" araması sonuç veriyor, ilk uzmanın profili açılıyor | Smoke | Hayır |
| `search-turkish-i.yaml` | "İstanbul", "istanbul" ve "ISTANBUL" aramaları aynı sayıda sonuç veriyor (Türkçedeki İ/ı sorunu) | Regresyon | Hayır |

### Uzman profili (`maestro/flows/profile/`)

| Dosya | Ne kontrol ediyor | Grup | Canlıda |
|---|---|---|---|
| `profile-tabs-and-guard.yaml` | Profilin Hakkında, Medya ve Akış sekmeleri açılıyor; misafir "Takip et"e basınca giriş penceresi çıkıyor | Regresyon | Hayır |

### Topluluk (`maestro/flows/community/`)

| Dosya | Ne kontrol ediyor | Grup | Canlıda |
|---|---|---|---|
| `community-create-guard.yaml` | Misafir toplulukta "+" ile gönderi eklemek isteyince giriş penceresi açılıyor | Regresyon | Hayır |
| `community-feed-filters.yaml` | Topluluk filtreleri (Soru-Cevap, Deneyimler, Öncesi & Sonrası) yalnızca kendi türündeki gönderileri gösteriyor | Regresyon | Hayır |
| `community-post-detail.yaml` | Akıştaki gönderinin ayrıntısı açılıyor; misafir yorum kutusuna dokununca giriş penceresi açılıyor | Regresyon | Hayır |
| `community-tab.yaml` | Topluluk akışı misafire açılıyor | Smoke | Hayır |
| `deeplink-post-mixed-media.yaml` | Fotoğraf ve video karışık bir gönderi de bağlantıyla açılıyor (bir kez "Bu gönderi artık mevcut değil" hatası görüldü, sonra tekrarlanmadı) | Regresyon | Hayır |
| `deeplink-post.yaml` | Paylaşılan gönderi bağlantısı gönderiyi açıyor. Gönderiyi test sunucusundan o an seçer (tek fotoğraflı, sade başlıklı) | Regresyon | Hayır |

### Teklif ve Talebim (`maestro/flows/quote/`)

| Dosya | Ne kontrol ediyor | Grup | Canlıda |
|---|---|---|---|
| `deeplink-my-request-other-patient.yaml` | Hasta başkasının talep bağlantısını açınca "Talep bulunamadı – Bu talep bu hesaba ait değil ya da artık yok." görüyor, "Tekrar dene" yok (hasta hesabı) | Girişli, bağlantı | Hayır |
| `deeplink-my-request-guest.yaml` | Misafir "Talebim" bağlantısını açınca giriş penceresi çıkmalı (bugün yalnızca başlığı olan boş bir ekran açılıyor) | Bilinen hata | Hayır |
| `quote-sheet.yaml` | "Ücretsiz teklif al" formu açılıyor, gönderilmiyor | Smoke | Evet |

### Mesajlar (`maestro/flows/messaging/`)

| Dosya | Ne kontrol ediyor | Grup | Canlıda |
|---|---|---|---|
| `patient-inbox.yaml` | Hastanın gelen kutusu ("Henüz mesaj yok"), "+" ile yeni sohbet ekranı, olmayan bir kişi için "Kullanıcı bulunamadı" ve geri dönüş; mesaj gönderilmez (hasta hesabı) | Girişli | Hayır |
| `patient-practitioner-message.yaml` | Hasta, kendi hekim hesabımızı kullanıcı adıyla bulup mesaj gönderiyor; hekimde okunmamış sayaçları çıkıyor, sohbeti açınca sıfırlanıyor. Hasta mesajı siliyor ("İptal" önce), hekimde mesaj duruyor (BUG-028), hekim sohbeti siliyor; iki gelen kutusu da boş kalıyor, mesajlar sunucuda gizli duruyor (BUG-030). Hasta ve hekim hesaplarıyla, kullanıcı adları kayıtlı olmalı; her çalıştırmada hekim hesabına bir mesaj gider | Girişli | Hayır |

### Acil durum (`maestro/flows/emergency/`)

| Dosya | Ne kontrol ediyor | Grup | Canlıda |
|---|---|---|---|
| `emergency-sheet.yaml` | Acil durum penceresi açılıyor (112'ye asla dokunulmaz) | Smoke | Evet |

### Roller ve ekip (`maestro/flows/roles/`)

| Dosya | Ne kontrol ediyor | Grup | Canlıda |
|---|---|---|---|
| `deeplink-team-invite-invalid.yaml` | Geçersiz ekip daveti bağlantısı "Bu davet linki geçerli değil." uyarısı gösteriyor | Regresyon | Hayır |
| `practitioner-business-menu.yaml` | Hekimin Sen sekmesi plan ve kredi gösteriyor; İşletmem satırları, ayarlar ve Planım'daki "Liste sıralamaları" doğru (TC-ROL-003; hekim hesabı) | Girişli | Hayır |
| `practitioner-cannot-reapply.yaml` | Onaylı hekim yeniden "Bağımsız hekim" seçemiyor: kart "Zaten bağımsız hekim profiliniz var." diyor; hiçbir şey gönderilmez (hekim hesabı) | Girişli | Hayır |
| `provider-admin-business-menu.yaml` | Kurum yöneticisi klinik kimliğine geçiyor: onay yazısı yok; İşletmem'de "Ekip" var, "Gönderilerim" ve "Gelen davetler" yok; Ekip ekranında koltuk bilgisi, "Üye davet et" ve "Üyeleri yönet" var. Davet gönderilmez (TC-ROL-004; kurum yöneticisi hesabı) | Girişli | Hayır |
| `practitioner-atlas-articles-message.yaml` | İşletmem'de "Atlas Makaleleri" kredi mesajı göstermemeli (bugün "Kredi satın alma çok yakında" diyor, BUG-024; hekim hesabı) | Bilinen hata | Hayır |

### Hesap ve ayarlar (`maestro/flows/account/`)

| Dosya | Ne kontrol ediyor | Grup | Canlıda |
|---|---|---|---|
| `patient-settings.yaml` | Hastanın Ayarlar menüsü ("Profesyonel bilgiler" yok), Hesap bilgileri, Bilgilerim ("Biyografi" yok), Uygulama ayarları; hiçbir şey değiştirilmez, "Hesabı sil"e dokunulmaz (hasta hesabı) | Girişli | Hayır |
| `patient-you-panel.yaml` | Hastanın Sen panosu ("Ana" rozeti, profil tamamlama, boş Konsültasyonlar, İlaçlar ve Randevular), Sağlığım menüsü ve boş konsültasyon listesi (hasta hesabı) | Girişli | Hayır |

Derin bağlantı testleri bağlantıyı simülatörde açar ve iOS'un "“MediFinder” ile Açılsın mı?" sorusuna "Aç" der (`maestro/subflows/open-deeplink.yaml`). Bildirimden ya da e-postadan gelen bağlantıların gerçek cihazda denenmesi manuel senaryolarda kalır.

Alttan açılan pencerelerin (giriş, teklif, acil durum) içi şu an telefonun erişilebilirlik altyapısına kapalı. Bu yüzden testler yalnızca pencerenin açıldığını kontrol edebiliyor, içerik ekran görüntüsünde görülüyor. Ayrıntı ve geliştiricilerden istenen düzeltme: `docs/testid-request.md`.

## Sunucu hazırlık kontrolü

```bash
scripts/api-readiness.sh
```

Uygulamanın kodundaki API uçlarını çıkarır ve her birinin test ve canlı sunucuda var olup olmadığına bakar. Her uca token'sız bir OPTIONS isteği gönderir; ucun kodu çalışmaz, hiçbir şey kaydedilmez. Varsayılan olarak test paketinin commit'ini kullanır; başka bir commit için: `scripts/api-readiness.sh <hash>`.

Raporda en önemli bölüm **"Canlıda olmayan uçlar"**: o commit canlıya çıkarsa çağrısı boşa gidecek uçlar. Yayından önce bu liste boş olmalı ya da geliştiriciler sunucu güncellemesini teyit etmeli. Sonuç: `reports/<tarih>_<saat>-api-readiness/summary.md`.

## Test hesapları (giriş gerektiren testler)

Test hesabı açtığında (uygulamanın Kayıt Ol ekranından ya da ekipten), hesabı bu Mac'in Anahtar Zinciri'ne rolüyle kaydet:

```bash
scripts/accounts.sh set patient
```

E-posta ve şifre sorulur; şifre yazılırken görünmez. Hesap repoya, rapora ya da sohbete girmez. Roller: `patient` (hasta), `practitioner` (onaylı hekim), `provider-admin` (kurum yöneticisi), `provider-member` (kurum üyesi). Kayıtlı hesapları görmek için `scripts/accounts.sh list`.

Mesaj testi gibi bir hesabı adıyla arayan testler için hesabın herkese açık kullanıcı adını da kaydet (gizli değil, ama test edenin adını taşıdığı için repoya yazılmaz): `scripts/accounts.sh username practitioner <kullanıcı adı>` ve `scripts/accounts.sh username patient <kullanıcı adı>`. `list` kayıtlı kullanıcı adlarını da gösterir.

Bir hesabın rolü değişirse (ör. hasta hesabının hekim başvurusu onaylandı) şifreyi yeniden yazmadan taşı: `scripts/accounts.sh move patient practitioner`. Aynı hesap iki rolde de kullanılacaksa (ör. kliniği de yöneten hekim) kopyala: `scripts/accounts.sh copy practitioner provider-admin`. Hekim onayı hesabın kendisini hekim yapar, hasta görünümü kalmaz; hasta testleri için ayrı bir hesap gerekir.

Hesap kaydedildikten sonra `scripts/run-ios-tests.sh test signed-in` giriş gerektiren testleri çalıştırır: yalnızca hesabı kayıtlı rollerinkini. Gece turu da onları kendiliğinden ekler.

## Dil turu

```bash
scripts/language-tour.sh test
```

Uygulamayı 16 dilin her birinde açar. Karşılama ekranının ve ana sayfa sekmesinin o dilin metinleriyle geldiğini, uygulamanın kendi çeviri dosyalarına bakarak kontrol eder. Her dil için iki ekran görüntüsü alır. Taşan ya da kesilen metinlere ve Arapçada sağdan sola düzene bu görüntülerden bakılır. Sonuç: `reports/<tarih>_<saat>-test-language-tour/summary.md`. Simülatörün kendi dili değişmez, Türkçe kalır.

## Gece çalıştırması

- Her gün 03:00'te kendiliğinden çalışır. Mac o saatte kapalı ya da uykudaysa açıldığında çalışır. Mac çalışma boyunca uyumaz.
- Sırası: kullanımdaki test paketinde smoke, regresyon, bilinen hatalar, giriş gerektiren testler (test hesabı kayıtlıysa) ve dil turu; kullanımdaki canlı test paketinde okuma testleri; son olarak sunucu hazırlık kontrolü. Kendisi paket derlemez: yeni bir paketi Paketler'den hazırla ya da kullanıma al. Özetin başında hangi paketlerin test edildiği yazar.
- Özetteki "Bilinen hatalar" satırı ters okunur: "2/2 hata hâlâ var" beklenen durumdur. "hata düzelmiş görünüyor" yazıyorsa ilgili testin `known-bug` etiketini `regression` yap.
- Sonuç: `reports/nightly/latest.md` (her gecenin özeti ayrıca tarihli dosyada). Bittiğinde Mac'te bir bildirim çıkar.
- Elle başlatmak için: `bash scripts/nightly.sh`. Başka bir çalıştırma sürüyorsa sırasını bekler.
- Kaldırmak için: `scripts/install-nightly.sh remove`. Yeniden kurmak için: `scripts/install-nightly.sh`.
- Çalıştıran "MF Gece Testleri" uygulamasıdır (`~/Applications`). macOS yalnızca ona Masaüstü klasörüne erişim izni verdi.
- Tur sürerken Dock'ta "MF Gece Testleri" simgesi görünür ve tur bitince kendiliğinden kapanır. Zorla kapatma; kapatırsan tur yarıda kalır.
- Uygulama yeniden kurulursa (`scripts/install-nightly.sh`) macOS Masaüstü iznini yeniden sorar; İzin Ver'e basmak yeterli.

## Yeni bir paket geldiğinde

1. Geliştiriciden paketin commit hash'ini al. O kod bu Mac'teki uygulama deposunda olmalı (`~/Desktop/Projects/mf-mobile`); hazırlarken GitHub'dan çekmeyi dener.
2. Panelde **Paketler**'de commit'i yaz, **Test paketi**'ni seç, **Paketi hazırla**'ya bas (Terminal'den: `scripts/build-ios-sim.sh test <commit>`). Paket derlenir ve kütüphanede kalır; kodu kullanımdakinden yeniyse kullanıma geçer.
3. Genel bakış'ta **Smoke testi**'ni çalıştır. Smoke kalırsa dur: paket test edilmeye değmez, geliştiriciye geri gönder.
4. **Test planı**'nda önceki paketi (en son test ettiğin) ve yeni paketi seç, **Claude ile tara**'ya bas ve verilen `/test-plan <eski> <yeni>` satırını Claude'a yapıştır. Claude iki paketin kod farkını okur, adımlarını panele yazar ve planı çıkarır:
   - kodu değişen ekranlara dokunan otomatik testler, nedenleriyle,
   - koşulacak manuel senaryolar, numaralarıyla, gerekçeleriyle ve öncelik sırasıyla,
   - düzeltildiği söylenen hataların yeniden denenmesi, riskler ve canlıda eksik API uçları,
   - hiçbir senaryonun kapsamadığı yeni davranışlar için yeni senaryolar ("Durum: Taslak" satırıyla; ilk koşuda gözden geçirilir).

   Ham değişiklik listesini kendin görmek istersen: `scripts/release-diff.sh <eski> <yeni>`; kural tabanlı hızlı bir alan eşlemesi için `node scripts/affected-areas.mjs <eski> <yeni>`.
5. Planda **Koşulmayanları çalıştır**'a bas: planın otomatik testleri yeni pakette tek çalıştırmada koşar ve sonuçları plana yazılır. Büyüklük Büyük ise Genel bakış'ta "Hepsini çalıştır"ı da çalıştır.
6. Manuel senaryoları P0'dan başlayarak aç, uygula ve sonucunu (Geçti, Kaldı, Atlandı) işaretle. Otomatik testi yazılabilecek olanları + ile sıraya ekle; sıranın komutunu Claude'a yapıştırınca testleri Claude yazar ve plana ekler.
8. Mağazaya göndermeden önce: Paketler'de aynı commit'i **Canlı test paketi** olarak hazırla ve Genel bakış'ta **Canlı kontrol**'ü çalıştır. Canlı test paketinde yalnızca veri yazmayan testler çalışır, çünkü canlı sunucuda gerçek kullanıcıların verisi var.
9. `docs/release-checklist.md` listesini sırayla uygula: manuel senaryolar, keşif testi, TestFlight paketini telefonda deneme.
10. Sonucu `docs/templates/test-report.md` şablonuyla yaz ve `docs/test-reports/` klasörüne kaydet. Kararı kimin verdiği ve neyin test edilemediği raporda mutlaka yer alsın. Elle oturumların ekran görüntüleri `reports/manual/<tarih>-<konu>/` klasörüne gider.

## Test yazarken

- Testler `maestro/flows/<grup>/` altında YAML dosyalarıdır. Dosya adı İngilizce, `name:` alanı Türkçedir.
- Birden çok testte tekrar eden adımlar `maestro/subflows/` altındadır. Örneğin `allow-notifications.yaml`, ilk açılışta çıkan bildirim izni penceresini kapatır; `open-deeplink.yaml` bir bağlantıyı açar.
- Test verisini sunucudan o an okuyan küçük JavaScript dosyaları `maestro/scripts/` altındadır (ör. `find-test-post.js` bağlantı testleri için uygun bir gönderi seçer). Sabit bir gönderi numarası yazmak yerine böyle seçmek, gönderi silinince testin boş yere kalmasını önler.
- Ekrandaki bir öğenin Maestro'da nasıl bulunacağını görmek için `scripts/maestro.sh studio` komutunu çalıştır. Tarayıcıda açılan ekranda öğeye tıklayınca ilgili komut gösterilir.
- Uygulamada henüz `testID` yok. Öğeler ekrandaki Türkçe yazılarla bulunuyor, bu yüzden simülatörün dili Türkçe kalmalı. Uygulamadaki bir yazı değişirse ilgili test de güncellenmeli.
