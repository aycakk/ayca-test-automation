# Testleri çalıştırma

Bu belge, MediFinder testlerinin bu Mac'te nasıl derlenip çalıştırıldığını anlatır. En kolay yol test paneli; aşağıdaki komutlar da aynı işi Terminal'den yapar ve proje klasöründe (`ayca-test-automation`) çalıştırılır.

## Bu Mac: Android telefon

Proje ilk Mac'te iOS simülatöründe kuruldu. Bu Mac'te testler USB ile bağlı Android telefonda (Samsung SM-A176U1) çalışıyor. Hangi cihazın kullanılacağını proje kökündeki `.env` dosyası söyler; bu dosya git'e girmez, örneği `.env.example`'da:

| Anahtar | Ne işe yarar |
|---|---|
| `PLATFORM` | `android` (telefon) ya da `ios` (simülatör) |
| `ANDROID_SERIAL` | Telefonun seri numarası (`adb devices` listesindeki) |
| `APP_REPO` | Uygulama reposunun (mf-mobile) bu Mac'teki yeri |
| `MAESTRO_<ROL>_EMAIL`, `_PASSWORD`, `_USERNAME` | Test hesapları (aşağıda "Test hesapları") |

`.env`'i değiştirdikten sonra paneli yeniden başlat: `scripts/dashboard.sh restart`.

**Bir çalıştırmadan önce telefonda:**
- Telefon kabloyla bağlı, USB hata ayıklama açık ve ekran kilidi açık olmalı. Çalıştırma bunları kontrol eder ve eksik olanı söyleyip durur.
- Telefonu başka bir Maestro kullanmamalı: **Maestro Studio** ya da telefona bağlı bir Claude oturumunun Maestro aracı açıkken her test bir saniyede "Device server died" diye kalır. Çalıştırma bunu görürse başlamadan durur; o programı kapatıp yeniden başlat.
- Uygulamanın dili her çalıştırmada Türkçe yapılır (Ayarlar > Uygulamalar > MediFinder > Dil ile aynı ayar). Telefonun kendi dili değişmez. Testler Türkçe yazılarla öğe bulur.
- Her test uygulamanın verisini siler: telefondaki MediFinder'da açık bir oturum varsa kapanır. Android, veriyle birlikte uygulamanın dil ayarını da sildiği için telefonda testler tek tek koşar: her testten önce script uygulamanın verisini siler ve dilini Türkçe yapar (emülatörde gerekmez, sistem dili Türkçe).
- Konum telefonun kendi konumudur; simülatördeki gibi İstanbul'a ayarlanamaz.

**Emülatör (sanal telefon):** telefon kullanılmadığında testler `MF_QA_Pixel` emülatöründe koşar (Pixel 7, Android 16). Açmak için:

```bash
scripts/android-emulator.sh
```

Emülatör ekranda bir pencere olarak açılır. Sistem dili Türkçe, konumu açık ve İstanbul'dadır. Testleri ona yönlendirmek için `.env`'de `ANDROID_SERIAL=emulator-5554` yazar; telefona dönmek için telefonun seri numarası yazılır. Kapatmak: `scripts/android-emulator.sh stop`.

**Paket:** test sunucusuna (apiv3) bağlanan Android paketi kaynak koddan derlenir:

```bash
scripts/build-android.sh test <commit>
```

İlk derleme yaklaşık 25 dakika, sonrakiler birkaç dakika sürer. Paket `build/packages-android/<test|prod>/<commit>/MediFinder.apk` olarak kütüphanede kalır. Analitik, push ve OTA güncellemeleri kapalıdır. Şirketin imza anahtarıyla değil, debug anahtarıyla imzalanır; bu yüzden Play Store'dan kurulu uygulamanın üzerine kurulamaz, emülatöre sorunsuz kurulur.

**Çalıştırma formu.** Her testin satırında, her alanda ve Genel bakış'taki test gruplarında tek bir ▶ var; tıklayınca bir form açılır. Form son seçimini hatırlar; aynı koşuyu tekrarlamak ▶ ve Çalıştır demektir. Sorular sırayla kontrol edilir ve her soru yalnız kendi konusuna bakar: Platform cihazın hazır olup olmadığına, Paket o platformun kütüphanesinde paket olup olmadığına, Ortam o ortam için paket olup olmadığına. Şu an seçilemeyen bir seçenek gri görünür, üstüne gelince nedeni yazar. Bir soruda koşabilecek seçenek yoksa sonraki soruların seçenekleri "Önce 3. adımda paketi seç" gibi o soruyu gösterir.

| Soru | Seçenekler |
|---|---|
| 1 Cihaz | **Simülatör** ya da **Fiziksel** (USB'deki telefon, `PHONE_SERIAL`, ya da bu Mac'le eşleşmiş iPhone) |
| 2 Platform | **Android** ya da **iOS**. iOS simülatörde ya da fiziksel iPhone'da koşar. iPhone bağlı değilse, kilitliyse, Geliştirici Modu kapalıysa, üzerinde MediFinder yoksa ya da kurulumu eksikse (Rehber'in "Fiziksel iPhone'da otomatik test" bölümü) iOS gri durur ve ilk eksiği yazar; kilit açılınca birkaç saniyede seçilebilir olur. Altında seçilen cihaz ve durumu bir kez yazar: Android emülatörü `MF_QA_Pixel` (kapalıysa "koşu açar (1–2 dk)"), iOS'ta "MF QA iPhone 17" (her koşu yeniden başlatır ve paketi temiz kurar), iPhone'un modeli ("bağlı: kilidi açık kalmalı") ya da telefon |
| 3 Paket | **Bilgisayarda derlenmiş**: o platformun kütüphanesinden, kullanımdaki paket hazır seçili gelir, istersen bu koşu için başkasını seçersin; platformun kütüphanesi boşsa seçilemez. **Cihazdaki**: cihazda kurulu uygulama olduğu gibi kullanılır, hiçbir şey kurulmaz (Android'de ve iPhone'da; iOS simülatörü her koşuda paketi temiz kurar). iPhone'da yalnız bu seçilir: TestFlight'tan kurulu MediFinder |
| 4 Ortam | **Test** (apiv3) ya da **Canlı** (api). Canlıda yalnız veri yazmayan (`prod-safe`) testler koşar. iPhone'daki TestFlight sürümü test sunucusuna bağlı: orada yalnız Test |
| 5 Hesap | Yalnız seçilen testler giriş yapıyorsa: her rol için o ortamın hesaplarından biri (Hesaplar sayfası). Son kullandığın, yoksa varsayılan hazır seçili gelir |

Formun altında bir özet cümle yazar: nerede, hangi paketle, hangi sunucuda kaç test koşacak; canlıda atlanan ve hesap gerektirdiği için atlanan testlerin sayısı üstündeki notlarda görünür. Koşu başlayamıyorsa özetin yerinde sıradaki ilk eksik yazar (ör. "Kütüphanede Android paketi yok: Paketler'den hazırla."); eksik bir paketse yanındaki **Paketler'e git** formu kapatır ve Paketler'i o platform ve ortam seçili açar. Hiçbir seçeneği koşamayan soruda form, paket hazırlanınca koşabilecek seçeneği seçili gösterir (ör. Canlı kontrol'de Canlı). Bazı kurallar:

- **Cihazdaki paket**te ortam seçilmez: uygulamanın hangi sunucuya bağlı olduğu paketin içinden okunur ve form onu gösterir. Geliştiricinin her derlemesinde değişebildiği için varsayılmaz: cihazda yeni bir sürüm görüldüğünde paketi (APK) bir kez Mac'e alınır, içindeki sunucu adresi okunur ve paket silinir. `apiv3` ise bütün testler, `api` ise ya da adres okunamazsa yalnız veri yazmayan testler çalışır.
- **Telefonda cihazdaki paket**: her test uygulamanın verisini siler, telefondaki MediFinder oturumu kapanır. Form bunu uyarı olarak gösterir.
- **Telefonda bilgisayarda derlenmiş paket**: telefondaki MediFinder (Play Store sürümü ve verisi dahil) kaldırılır, bu paket kurulur. Form bir onay kutusu ister; işaretlenmeden Çalıştır açılmaz. Play sürümüne dönmek için onu Play'den yeniden kur.
- **iPhone'da**: TestFlight'tan kurulu MediFinder silinmez, sıfırlanmaz; testler uygulamanın o anki durumundan başlar. Misafir testleri için uygulamada oturum kapalı olmalı; açıksa test "Uygulamada oturum açık" diye durur. Yalnız iPhone'da üç kez arka arkaya geçmiş, `iphone` etiketli testler koşar. Form atlananları nedeniyle yazar: karşılama ekranıyla ("Giriş / Kayıt") başlayan testler, yani giriş ve kayıt ekranı testleri, iPhone'da hiç koşamaz, çünkü uygulama sıfırlanamadığı için o ekran açılmaz; bunlar iOS simülatöründe koşar. Diğerleri iPhone'da henüz onaylanmamıştır (orada üç kez arka arkaya geçmemiştir). Koşu boyunca iPhone'un kilidi açık kalmalı.
- **Test grupları** kendi ortamında koşar: Smoke, Regresyon, Hesaplı testler ve Bilinen hatalar test sunucusunda, Canlı kontrol canlı sunucuda. Cihazdaki uygulama başka sunucuya bağlıysa form "Cihazdaki"yi kapatır ve nedenini yazar.
- Geçmiş'te her koşunun yanında cihazı yazar ("Emülatör", "Telefon · cihazdaki", iOS'ta "Simülatör" ya da "iPhone · cihazdaki").

Terminal'den aynısı: `scripts/run-ios-tests.sh test|prod|installed <alan|etiket|test.yaml>`. Cihaz `ANDROID_SERIAL` ile seçilir (ör. `ANDROID_SERIAL=R5GL65T2LKF scripts/run-ios-tests.sh installed auth`); `phone`, telefondaki uygulamanın kısa yoludur. Telefona kütüphaneden paket kurmak yalnız `REPLACE_APP=1` ile olur. iOS simülatöründe: `PLATFORM=ios scripts/run-ios-tests.sh test auth`. iPhone'da: `PLATFORM=ios IOS_DEVICE=iphone scripts/run-ios-tests.sh test home` (yalnız `iphone` etiketli testler; etiketsiz bir testi orada denemek için başına `IPHONE_TRY=1`).

**maestro-runner:** aynı Maestro testlerini fiziksel iPhone'da koşturan, Maestro uyumlu koşucu (`scripts/maestro-runner.sh`, kullanım istatistiği göndermez). iPhone koşuları bununla yapılır: her tekrarın kendi raporu `iphone-01/report.html` gibi bir klasöre yazılır, sonuçları Maestro'nun satırlarına çevrilir (`scripts/lib/runner.mjs`), özet ve panel onları okur.

**Dil turu** yalnızca iOS'ta var: dili iOS açılış ayarlarıyla değiştiriyor.

## Test paneli

Uygulamalar klasöründeki **Test Paneli**'ni aç (Spotlight'ta "Test Paneli" yazmak yeterli). Panel tarayıcıda `http://localhost:4747` adresinde açılır. Terminal'den açmak için: `scripts/dashboard.sh`.

- **Güncelleme**: panelin kodu değişince açık sayfa birkaç saniye içinde kendini yeniler; bir pencere açıksa o kapanınca yenilenir. ⌘R gerekmez (bu özellik gelmeden önce açılmış bir sayfayı bir kez elle yenilemek gerekir).
- **İpuçları**: bir düğmenin, etiketin, sayının ya da simgenin üstüne gelince ne olduğu ve ne yaptığı hemen yazar. Basılamayan bir düğmede nedenini söyler (ör. "Bir çalıştırma sürüyor; bitince sil").
- **Rehber** (menünün en altı): projenin Türkçe rehberi, `docs/proje-rehberi.md`. Panelin sayfaları, klasörler, betikler, modüller, ortamlar ve cihazlar, güvenlik ve bir sözlük. Sağdaki "Bu belgede" listesi bölümlere atlar. Rehberdeki bir belge bağlantısı (ör. bu kılavuz) aynı sayfada açılır; "← Proje rehberi" geri getirir.
- **Yerleşim**: solda menü (Genel bakış, Paketler, Hesaplar, Test planı, Senaryolar, Geçmiş, Rehber), sağda seçili sayfa. Dar pencerede menü sayfanın üstüne geçer. Simülatörün durumu ve kullanımdaki test paketi (sürümü ve commit'i) menünün altındadır; pakete tıklamak Paketler'i açar.
- **Cihazlar** (menünün altı): iki grup, her grupta iOS ve Android. Her satırda cihazın durumu ve işletim sistemi sürümü yazar (ör. "Kapalı · iOS 27.0", "Bağlı · Android 16"); cihaz bağlı değilken son görüldüğü sürüm kalır. **Simülatör**: iOS simülatör ("MF QA iPhone 17") ve Android emülatör (MF_QA_Pixel; tıklayınca Paketler açılır). **Fiziksel**: bu Mac'le eşleşmiş iPhone ve Android telefon; bağlıyken ikinci satırda üzerindeki MediFinder'ın sürümü (iPhone'da build numarasıyla, telefonda bağlı olduğu sunucuyla, ör. "1.6.5 (245) · canlı sunucu"). Hangisinde koşulacağını çalıştırma formu sorar. Nokta yeşilse cihaz açık ya da bağlı, griyse kapalı ya da bağlı değil, sarıysa kurulum eksik ya da cihaz meşgul (ör. iPhone kilitli, ya da cihazı Maestro Studio veya bir MCP sunucusu kullanıyor: satırda "başka bir Maestro'da" yazar, formda o cihaz seçilemez; kapatınca birkaç saniyede düzelir), turuncuysa telefondaki uygulama canlı sunucuya bağlı. Başlığın yanındaki ⓘ düğmesine tıklayınca bu renkleri ve testlerin hangi cihazda nasıl koştuğunu açıklayan bir pencere açılır (üstüne gelince bir şey göstermez); bir satırın üstüne gelince ayrıntısı (model, paketler, son bağlantı) ve eksiğin nasıl giderileceği yazar. Kutunun altında yalnız bir iş sürerken bir rozet çıkar: "Test çalışıyor" ya da gece turu, Terminal koşusu ya da derleme için "Meşgul".
- **Kullanımdaki paketler**: her platformda bir test paketi (test sunucusu apiv3, TestFlight paketleri gibi) ve bir canlı test paketi (canlı sunucu api, mağazadaki uygulama gibi). Paketler sayfasında "Kullan" ile seçilir. Çalıştırma formunda hazır seçili gelir; formdan geçmeyen düğmeler (Hepsini çalıştır, Dil kontrolü, Sunucu kontrolü), gece turu ve Terminal onu kurar. Bu düğmeler hangi paketle koşacaklarını kendileri söyler: Hepsini çalıştır sorusunda, Dil ve Sunucu kontrolü ▶ düğmesinin ipucunda.
- **Paketler**: paket kütüphanesi, iki bölüm.
  - **Derlenen paketler** ("Bu Mac'te koddan derlenir, burada saklanır · mağaza paketi değildir"; ⓘ mağaza paketlerinden farkını açıklar: hata ayıklama anahtarıyla imzalı, OTA güncellemesi almaz, analitik ve bildirimler kapalı). Commit'i yaz, platformu (Android APK ya da iOS simülatör uygulaması) ve ortamı (Test paketi ya da Canlı test paketi) seç, "Paketi hazırla"ya bas: paket derlenir (birkaç dakika; ilk derleme Android'de 15–25, iOS'ta 20–40 dk) ve kütüphanede kalır. Aynı commit, platform ve ortamla hazırlanmış paket yeniden derlenmez. Paketler platforma göre ayrılır, `.env`'deki platform üstte: **Android** (emülatöre ya da telefona kurulur) ve **iOS** (iOS simülatörüne kurulur), her birinde iki grup, Test paketleri ve Canlı test paketleri. Her satırda sürüm ve build numarası (ör. 1.6.5 (19)), commit, kod tarihi, derlenme zamanı ve boyut. Kullanımdaki paket her platform ve ortam için ayrıdır. "Kullan" o paketi kullanıma alır, çöp kutusu siler. Kullanımdaki paket de silinir: yerine aynı platform ve ortamdaki en yeni paket kullanıma geçer, başka paket yoksa o platform ve ortam için paket kalmaz (silmeden önceki soru hangisinin olacağını söyler). Bir çalıştırma sürerken silinmez. Yeni hazırlanan paket, kodu kullanımdakinden yeniyse kendiliğinden kullanıma geçer; karşılaştırma için hazırlanan eski bir paket kullanımdakini değiştirmez.
  - **Mağaza paketleri**: geliştiricilerin Google Play'e ve TestFlight'a yüklediği paketler (ⓘ ayrıntıyı ve bağlanma adımlarını açıklar). Bir mağaza bağlı değilse kartında "Bağlı değil" ve eksik olan yazar.
    - **Google Play · dahili test**: dahili test kanalındaki sürümler (ad, sürüm kodu, durum); her sürümde **İndir**, Play'in o sürüm için ürettiği, Play'in anahtarıyla imzalı APK'ları kütüphaneye alır. Sunucusu paketin içinden okunur (apiv3 test, api canlı); alınan paket kartın altında "Kullan" ve çöp kutusuyla durur ve kullanıma alınınca emülatörde koşar. Play paketleri dahili test dahil her kanalda **korumalı** dağıtır: korumalı paket yalnız Play'in kurduğu cihazda açılır. Bu yüzden İndir korumasız sürümü alır, telefondaki paket ise kopyalanmaz ("Play korumalı") ve çalıştırma formunda Fiziksel › Cihazdaki ile telefonda koşar. "Telefondan al" yalnız telefonda korumasız bir paket varken çıkar.
    - **TestFlight**: son build'ler (sürüm ve build numarası, yükleme ve bitiş tarihi, durum). İndirilemez: Apple TestFlight paketini indirmeye izin vermez; paket yalnız cihazdaki TestFlight uygulamasıyla kurulur ve simülatörde çalışmaz.
    - **OTA**: mağaza paketleri her açılışta "production" kanalından OTA güncellemesi arar; geliştiriciler o kanala güncelleme yayınlarsa uygulama derlendiği koddan farklı kod çalıştırır. Satırdaki "OTA: production" bunu söyler; derlenen paketlerde OTA kapalıdır.
    - **Bağlamak için**: Google Play'de Play Console yöneticisi bir servis hesabı açar ve Play Console › Kullanıcılar ve izinler'de ona MediFinder için izin verir; hesabın JSON anahtar dosyasının yolunu `.env`'de `PLAY_SERVICE_ACCOUNT_JSON`'a yaz. TestFlight'ta App Store Connect yöneticisi Kullanıcılar ve Erişim › Entegrasyonlar'da bir API anahtarı oluşturur; `.env`'e `ASC_ISSUER_ID`, `ASC_KEY_ID` ve `.p8` dosyasının yolunu `ASC_KEY_FILE`'a yaz. Anahtar dosyaları repo dışında kalır (ör. `~/.config/mf-qa/`); sonra kartın yenile düğmesine bas.
- **Test planı**: iki paketin karşılaştırmasını Claude yapar; panel isteği kaydeder, ilerlemeyi ve sonucu gösterir. Her plan `projects/medifinder/test-plans/<önceki>-<yeni>/` klasöründe kalır (biçimi `projects/medifinder/test-plans/README.md`'de).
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
  - **Hepsini çalıştır** (Paket kontrolü başlığının yanında): gece turunun aynısı, bütün grupları kullanımdaki paketlerde sırayla çalıştırır (~30 dk). Başlamadan önceki soru hangi paketlerle koşacağını ve neyin atlanacağını söyler (ör. canlı test paketi yoksa Canlı kontrol, test ortamında hesap yoksa Hesaplı testler). Yanında son turun sonucu durur.
- **Çalışırken**: üstte bir kart açılır. Kartta aşama, geçen ve kalan test sayıları ile "Durdur" düğmesi vardır; konsol satırları katlanmış durur. Sekme başlığı da ilerlemeyi gösterir.
- **Geçmiş**: Terminal'den ve gece turundan başlatılanlar dahil bütün çalıştırmalar, en yenisi üstte. Her gece turu (ya da "Hepsini çalıştır" ile başlatılan tur) tek satırdır: ay simgesi, saat ve grupların sonuçları. Satıra tıklayınca turun özeti açılır: grup koşuları tıklanabilir satırlar olarak ve hangi paketlerin test edildiği. Soldaki ok, turun grup koşularını satırın altında açar. Her çalıştırmanın satırında test ettiği paketin sürümü yazar. Koşuda uygulama çöktüyse, donduysa, bellek yüzünden kapatıldıysa ya da cihaz koptuysa satırda kırmızı "N çökme" çıkar; koşunun penceresindeki "Çökmeler" bölümü her olayın testini, saatini ve hatanın ilk satırlarını gösterir, "Tam kayıt" ve "Claude için kopyala" ile (Rehber, "Çökmeler"). Özette de ayrı bir "Çökmeler" bölümü olur. Maestro'nun test sürücüsü cihazda koparsa koşu, kopmanın kestiği testleri yeni bir Maestro oturumunda bir kez daha koşar ve onların yeniden koşudaki sonucunu sayar; koşunun penceresinde bu testlerin yanında "yeniden koşuldu" yazar (Rehber, "Sürücü koparsa: yeniden koşu").
- **Senaryolar**: bütün senaryolar, otomatik ve manuel. Bir özellik sonradan geldiyse satırında sürüm çipi görünür (ör. "1.6.4 (11)+"): daha eski paketlerde o senaryo yoktur. Filtre ve arama boşken uygulamanın her alanı (Giriş, Arama, Topluluk, Ödeme…) bir karttır: karttaki her nokta bir otomatik test, rengi son sonucu; altında otomatik test ve manuel senaryo sayısı. ▶ alanın testlerini çalıştırır. Karta tıklayınca alanın otomatik testleri, "Canlıda çalıştır" ve alanın manuel senaryoları açılır; manuel senaryolarda her senaryo bir satırdır (öncelik, numara, başlık, otomasyon durumu), tıklayınca nasıl test edileceği açılır, dosyanın tamamı altta katlı durur.
- **Filtreler** (Senaryolar'ın üstü): bir filtre ya da arama seçince kartların yerine senaryolar alanlara göre gruplu tek bir liste olarak çıkar; "Filtreleri temizle" kartları geri getirir. Seçimler panel yeniden açılınca da kalır.
  - **Tür**: Tümü, Otomatik, Manuel; her birinin yanında kaç senaryo olduğu yazar.
  - **Rol**: Tümü, Misafir, Hasta, Hekim, Kurum yöneticisi, Kurum üyesi. Misafir, giriş yapmayan testlerdir; bir testin rolü `as-<rol>` etiketinden, bir manuel senaryonun rolü "Rol:" satırından gelir (iki rollü bir senaryo iki çipte de görünür). Bir rolün bütün testleri etiketiyle de çalışır: `scripts/run-ios-tests.sh test as-practitioner`.
  - **Öncelik** (P0, P1, P2) ve **Otomasyon** (Yazılabilir, Kısmen, Engelli, Manuel kalır, Otomatik): yalnız manuel senaryolarda vardır; biri seçiliyken otomatik testler listede görünmez. Örneğin "Yazılabilir" otomatik testi bugün yazılabilecek bütün senaryoları gösterir; + ile otomasyon sırasına eklenirler.
  - **Senaryo ara**: bir testin adından ya da dosya adından, bir manuel senaryonun numarasından (ör. TC-MESAJ-002) ya da başlığından bir parça yaz.
- Listede otomatik satırlarda son sonuç ve çalıştırma düğmeleri, manuel satırlarda öncelik, otomasyon durumu ve + vardır. Testin adına tıklamak son çalıştırmasındaki ayrıntısını açar; manuel senaryoya tıklamak nasıl test edileceğini. Mavi ▶ testi test ortamında, turuncu düğme canlıda çalıştırır (turuncu düğme yalnızca veri yazmayan testlerde görünür); grup başlığındaki ▶ o alanın bütün otomatik testlerini çalıştırır, filtreler bunu etkilemez. `projects/medifinder/maestro/flows/` altına eklenen yeni test ve `projects/medifinder/test-cases/` altına yazılan yeni senaryo burada kendiliğinden görünür.
- **Gece turu**: her gece 03:00'te kendiliğinden çalışır ve Geçmiş'te bir satır olarak görünür. Kullanımdaki iki paketi test eder; kendisi paket derlemez.
- **Test ayrıntısı** (bir çalıştırmanın içindeki teste ya da Senaryolar'da bir testin adına tıklayınca): testin adımları Türkçe, her adımın süresi ve durumu; ekran görüntüleri çekildikleri adımda, kaldığı adım hata anıyla. Uygulamanın ağ istekleri (başarısız olanlar saat, kod ve ait oldukları adımla; adres bulunabildiyse adresiyle), varsa çökme izi, okunur Maestro kaydı ve ham günlükler (simülatör günlüğü sıkıştırılmış iner). Kanıt olarak hepsi `reports/<çalıştırma>/artifacts/` altında durur; "Klasörü aç" o testin klasörünü açar.
- **Sonuç penceresi**: önce kalan testler, hata anının ekran görüntüsüyle ve "Hata kaydını kopyala" düğmesiyle (şablonu o testin adımları, paketi ve kanıtıyla doldurur; önemi ve sıklığı sen seçersin); sonra geçenler. Bütün ekran görüntüleri ve tüm özet katlanmış durur. "Adım adım rapor" Maestro'nun ayrıntılı raporunu, "Klasörü aç" dosyaları (hata kaydına eklemek için) açar.
- Aynı anda tek çalıştırma olur. Simülatör başka bir işteyse (ör. gece turu) panel sorar; onaylarsan yeni çalıştırma sıraya girer.
- Test Paneli açık kaldıkça panel çalışır; Dock'taki simgesine tıklamak sayfayı yeniden açar. Uygulamayı kapatınca panel de kapanır; o sırada bir test çalışıyorsa önce sorar.
- İlk açılışta macOS, uygulamanın Masaüstü klasörüne erişmesine izin isteyebilir; "İzin Ver" demek yeterli. Yeniden kurmak ya da kaldırmak için: `scripts/install-dashboard.sh` ya da `scripts/install-dashboard.sh remove`.

Geliştiricilere iletilecek hatalar `projects/medifinder/bug-reports/` klasöründe, her biri ayrı dosyada (dizin `README.md`; şablon `docs/templates/bug-report.md`). Otomasyonun henüz ulaşamadığı akışlar için yazılı manuel senaryolar `projects/medifinder/test-cases/` klasöründe (nasıl okunacağı `README.md`'de); hangi ekranın nasıl test edildiği `docs/coverage.md` tablosunda.

## Kurulu olanlar

Yeni bir Mac'te her şeyi `Kurulum.command` kurar (Finder'da çift tık); ne durumda olduğunu `scripts/doctor.sh` listeler. Taşıma adımları: Rehber › "Yeni bir Mac'e kurulum ve taşıma".

Bu Mac (Android):
- Maestro 2.12 ve Java 17 (Homebrew ile), adb
- Xcode 27.1 ve iOS simülatörü "MF QA iPhone 17" (iPhone 17, iOS 26.4; dil ve bölge Türkçe). Oluşturmak ya da açmak için `scripts/ios-simulator.sh` (`create`, `start`, `stop`). Sürümü `.env`'deki `IOS_SIM_RUNTIME` seçer (bu Mac'te `26.4`, kullanıcıların telefonlarındaki iOS 26); boşsa kurulu en yeni sürüm. Başka bir sürüme geçmek için önce o sürümü indir (`xcodebuild -downloadPlatform iOS -buildVersion 26.4`), sonra `scripts/ios-simulator.sh recreate`: eski simülatör silinmez, "MF QA iPhone 17 eski (iOS 27.0)" gibi bir adla kalır. iOS 26.4'e 2026-11-04'te geçildi: iOS 27.0 simülatörünün kendi servisleri sürekli çöküyordu. Xcode 27'de Simulator uygulaması yok: simülatörün ekranı Xcode'un **Device Hub** uygulamasında görünür, koşular ve `start` bu simülatörün kendi penceresini orada açıp öne getirir. Xcode'daki iOS 27.1 ortamı yalnız iPhone Duo'yu desteklediği için script iPhone 17'yi destekleyen en yeni ortamı seçer.
- Uygulama reposu: `.env`'deki `APP_REPO`

İlk Mac (iOS):
- Xcode 27.1 (`/Applications/Xcode-27.1.0.app`). Uygulama yalnızca bununla derleniyor; Mac'in varsayılan Xcode'u 26.2 olarak kaldı ve diğer projeler onu kullanıyor.
- Java 17, CocoaPods ve Maestro 2.12 (Homebrew ile kuruldu)
- Test simülatörü: "MF QA iPhone 17" (iOS 26.4, dil ve bölge Türkçe)
- Uygulama reposu: `~/Desktop/Projects/mf-mobile`

## 1. Uygulamayı derle (iOS)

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
- `scripts/packages.sh remove test a0c347b3`: siler. Kullanımdaki paketse yerine kütüphanedeki en yeni paket kullanıma geçer; başka paket yoksa kullanımda paket kalmaz.
- Bir çalıştırma kullanımdaki yerine başka bir paketi kurabilir: `PACKAGE=a0c347b3 scripts/run-ios-tests.sh test onboarding`.

Paketlerde mağazasız güncelleme (OTA) kapalıdır. Böylece test edilen kod her zaman derlenen commit'in kodudur.

## 2. Testleri çalıştır

```bash
scripts/run-ios-tests.sh test smoke
```

- İlk kelime ortamdır (`test` ya da `prod`). İkincisi neyin çalışacağıdır:
  - bir test grubu (etiket): `smoke`, `regression`, `known-bug`, `deeplink`; `all` bilinen hata testleri dışındaki bütün testler,
  - bir ya da birkaç alan: `scripts/run-ios-tests.sh test community` o alanın, `scripts/run-ios-tests.sh test messaging,profile` iki alanın testlerini tek çalıştırmada koşar (bilinen hatalar hariç),
  - ya da tek bir test dosyası: `scripts/run-ios-tests.sh test projects/medifinder/maestro/flows/community/deeplink-post.yaml`.
- Giriş gerektiren her test, hangi rolün hesabıyla çalıştığını etiketle söyler (`as-patient`, `as-practitioner` …); iki hesapla çalışan mesaj testi ikisini de taşır. Rollerden birinin hesabı kayıtlı değilse çalıştırmalar o testi atlar; tek başına çalıştırılırsa hangi hesabın gerektiğini söyleyip durur.
- `prod` ile her zaman yalnızca `prod-safe` etiketli, veri yazmayan testler çalışır (alan verilirse o alanınkiler; tek test verilirse o test ancak bu etiketi taşıyorsa). Canlıda mesaj, talep, gönderi ya da ödeme oluşturan test çalışmaz.
- Her çalıştırmada simülatör yeniden başlatılır, ekranı Device Hub penceresinde öne gelir (Xcode 27; önceki Xcode'larda Simulator uygulamasında), uygulama silinip yeniden kurulur. Testler temiz bir başlangıçla, önceki çalıştırmadan kalan oturum, izin ya da sistem penceresi olmadan başlar.
- Uygulama çalıştırmanın başında bir kez kurulur. Her testten önce yalnız verisi silinir, uygulama kurulu kalır; test onu ilk kez açılmış gibi bulur. Android emülatöründe ve iOS simülatöründe aynıdır. iOS'ta bu silmeyi Maestro yapmaz, çünkü Maestro orada uygulamayı her testte silip yeniden kurar. Silmeyi çalıştırmanın kendi yardımcısı yapar (`scripts/lib/sim-clear.mjs`); her silme raporun `sim-clear.log` dosyasında bir satırdır.
- Simülatörün konumu İstanbul'a ayarlanır, böylece "Yakınımdakiler" listeleri dolu gelir.
- Çalıştırma cihaza dokunmadan önce bu Mac'in ortamın sunucusuna (test: apiv3.medifinder.com, canlı: api.medifinder.com) ulaşıp ulaşmadığını dener. Ulaşamazsa (internet yok ya da sunucu yanıt vermiyor) durur ve nedenini yazar: simülatör ve emülatör Mac'in bağlantısını kullanır, internetsiz bir koşuda uygulama "İnternet bağlantısı yok" ekranını gösterir ve her test bu yüzden kalır. Telefonda bu deneme yapılmaz, telefonun kendi bağlantısı vardır.
- Konsolun ilk satırı testlerin koştuğu cihazı yazar, ör. `Cihaz: iOS simülatörü "MF QA iPhone 17" (iOS 27.0)`.

## 3. Sonuçlara bak

Her çalıştırma `reports/<tarih>_<saat>-<ortam>-<etiket>/` klasörünü oluşturur:

- `report.html`: koşunun Türkçe raporu. Üstte sonuç, cihaz ve paket; altında her test, ekran görüntüleri ve adımlarıyla (paneldeki test penceresiyle aynı sözlerle). Kalan testin adımları açık gelir, kaldığı adım kırmızıdır ve hata anının görüntüsü yanındadır. Görüntüye dokununca tam boyu açılır. Rapor görüntüleri klasörden aldığı için klasörle birlikte paylaşılır.
- `maestro-report.html`: Maestro'nun kendi teknik raporu (İngilizce, görüntüsüz). Tekrarlı koşuda her tekrarınki ayrı (`maestro-report-01.html`…); `report.html`'in sonundan da açılır.
- `artifacts/`: ekran görüntüleri ve kayıtlar; kalan testlerde hata anının ekran görüntüsü. Simülatörün sistem günlüğü yer kaplamasın diye sıkıştırılır (`device-simulator.log.gz`; okumak için `zless`). Test hesabı şifreleri bu dosyalarda `********` olarak görünür.
- `build-info.txt`: test edilen paketin commit'i ve derlenme bilgisi

## Test grupları (etiketler)

| Etiket | Anlamı |
|---|---|
| `smoke` | Paketin test edilmeye değer olup olmadığını gösteren hızlı temel kontrol |
| `regression` | Riskli alanlara daha derin bakan testler; yalnızca test ortamında çalışır |
| `prod-safe` | Canlı ortamda da çalışabilir. Sunucunun kaydettiği hiçbir şeyi tetiklemez: mesaj, talep, gönderi ve ödemenin yanında arama da yapmaz (popüler aramaları etkiler), profil de açmaz (profil görüntülenme sayısını artırır) |
| `known-bug` | Bilinen hatalar. Test doğru davranışı bekler, bu yüzden hata düzelene kadar kalır. Geçerse hata düzelmiş görünüyordur: testin etiketi `regression` yapılır, test kendi alan klasöründe kalır. Başka etiketleri de olsa (ör. `signed-in`, `deeplink`) yalnızca bu grupta çalışır |
| `signed-in` | Test hesabıyla giriş yapar. Yanında hesabın rolü de yazar: `as-patient` (hasta), `as-practitioner` (hekim), `as-provider-admin` (kurum yöneticisi), `as-provider-member` (kurum üyesi). O rolün hesabı `.env`'de yoksa çalışmaz |
| `deeplink` | Derin bağlantı testleri. Farklı alanlarda dururlar; hepsi birlikte `scripts/run-ios-tests.sh test deeplink` ile çalışır (bilinen hata olan bağlantı testi hariç) |

## Testler alanlara göre düzenli

Her test, uygulamanın ilgili alanının klasöründe durur: `projects/medifinder/maestro/flows/<alan>/`. Testin grubu (smoke, regresyon, bilinen hata) klasörden değil etiketinden gelir; aynı test hem "Topluluk" alanında durur hem smoke grubunda çalışır. Alanların listesi, manuel senaryo dosyaları ve uygulama kodundaki karşılıkları `docs/areas.md`'de.

Yeni test yazarken önce alanını seç (klasör), sonra etiketlerini ekle. Bir alanın testleri `scripts/run-ios-tests.sh test <alan>` ile ya da panelde Senaryolar sayfasından birlikte çalışır.

Her alanın testleri panelde Senaryolar sayfasında görünür; `projects/medifinder/maestro/flows/` altına eklenen yeni test orada kendiliğinden çıkar.

## Sunucu hazırlık kontrolü

```bash
scripts/api-readiness.sh
```

Uygulamanın kodundaki API uçlarını çıkarır ve her birinin test ve canlı sunucuda var olup olmadığına bakar. Her uca token'sız bir OPTIONS isteği gönderir; ucun kodu çalışmaz, hiçbir şey kaydedilmez. Varsayılan olarak test paketinin commit'ini kullanır; başka bir commit için: `scripts/api-readiness.sh <hash>`.

Raporda en önemli bölüm **"Canlıda olmayan uçlar"**: o commit canlıya çıkarsa çağrısı boşa gidecek uçlar. Yayından önce bu liste boş olmalı ya da geliştiriciler sunucu güncellemesini teyit etmeli. Sonuç: `reports/<tarih>_<saat>-api-readiness/summary.md`.

## Test hesapları (giriş gerektiren testler)

Test hesapları panelin **Hesaplar** sayfasında, ortama göre ayrı tutulur: **Test ortamı** (apiv3) ve **Canlı ortam** (api), her birinde dört rol: hasta, hekim (onaylı), kurum yöneticisi, kurum üyesi. Bir hesap açtığında (uygulamanın Kayıt Ol ekranından ya da ekipten) ortamın kartındaki **Hesap ekle**'ye bas; rolü seç, e-postayı ve şifreyi yaz. Kullanıcı adı ve not isteğe bağlıdır: kullanıcı adı, hesabı adıyla arayan testler (ör. mesaj testi) ve kullanıcı adıyla giriş için; not, çalıştırma formunda hesabın yanında görünür.

- **Nerede durur:** bu Mac'te, repo dışında `~/.config/mf-qa/accounts.json` dosyasında. Dosyayı yalnız senin kullanıcın okuyabilir; git'e girmez, proje klasörü kopyalansa da gitmez. Başka bir yer için `.env`'e `ACCOUNTS_FILE=` yaz.
- **Şifre:** kaydedildikten sonra panelde bir daha gösterilmez; satırda yalnız ne zaman kaydedildiği yazar. Değiştirmek için **Düzenle**'de yeni şifreyi yaz; boş bırakırsan aynı kalır. Ortam ve rol düzenlenmez; yanlışsa hesabı sil ve doğrusunu ekle.
- **Varsayılan:** bir ortamda bir rolün ilk hesabı varsayılandır. Çalıştırma formunda hazır seçili gelir; formdan geçmeyen koşular (gece turu, test planı, Terminal) onu kullanır. Başkasını **Varsayılan yap** ile öne alırsın.
- **Koşularda:** çalıştırma formu, seçilen testler giriş yapıyorsa 5. adımda her rol için o ortamın hesaplarından birini sordurur (son kullandığın hazır seçili gelir). Koşu hesabı Maestro'ya `MAESTRO_<ROL>_EMAIL`, `_PASSWORD` ve `_USERNAME` olarak verir. Bir rolün o ortamda hesabı yoksa o rolün testleri atlanır; hiçbir test koşamıyorsa form **Hesaplar'a git** der.

Hangi rollerin hesabı olduğunu Terminal'den görmek için (değerler gösterilmez):

```bash
scripts/accounts.sh list test
```

Şifreler raporlarda ve Maestro kayıtlarında `********` olarak görünür; sohbete ve repoya yazılmaz. Hekim onayı hesabın kendisini hekim yapar, hasta görünümü kalmaz; hasta testleri için ayrı bir hesap gerekir. Aynı hesap iki rolde kullanılacaksa (ör. kliniği de yöneten hekim) her rol için ayrı ekle.

Hesap yazıldıktan sonra `scripts/run-ios-tests.sh test signed-in` giriş gerektiren testleri çalıştırır: yalnızca hesabı dolu rollerinkini. Gece turu da onları kendiliğinden ekler.

## Dil turu

```bash
PLATFORM=ios scripts/language-tour.sh test
```

Panelde Genel bakış › **Dil kontrolü**. Dili iOS'un açılış ayarıyla değiştirdiği için her zaman iOS simülatöründe ("MF QA iPhone 17") ve kullanımdaki iOS test paketiyle koşar; testler Android'de koşan bu Mac'te de. iOS test paketi yoksa düğme gri durur ve nedenini söyler; gece turu ve Hepsini çalıştır da onu iOS test paketi varsa koşar. Uygulamayı 16 dilin her birinde açar. Uygulama turun başında bir kez kurulur, her dilden önce yalnız verisi silinir; çalıştırmalardaki gibi. Karşılama ekranının ve ana sayfa sekmesinin o dilin metinleriyle geldiğini, uygulamanın kendi çeviri dosyalarına bakarak kontrol eder. Her dil için iki ekran görüntüsü alır. Taşan ya da kesilen metinlere ve Arapçada sağdan sola düzene bu görüntülerden bakılır. Sonuç: `reports/<tarih>_<saat>-test-language-tour/summary.md`. Simülatörün kendi dili değişmez, Türkçe kalır.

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

1. Geliştiriciden paketin commit hash'ini al. O kod bu Mac'teki uygulama deposunda olmalı (`.env`'deki `APP_REPO`); hazırlarken GitHub'dan çekmeyi dener.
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
7. Mağazaya göndermeden önce: Paketler'de aynı commit'i **Canlı test paketi** olarak hazırla ve Genel bakış'ta **Canlı kontrol**'ü çalıştır. Canlı test paketinde yalnızca veri yazmayan testler çalışır, çünkü canlı sunucuda gerçek kullanıcıların verisi var.
8. `docs/release-checklist.md` listesini sırayla uygula: manuel senaryolar, keşif testi, TestFlight paketini telefonda deneme.
9. Sonucu `docs/templates/test-report.md` şablonuyla yaz ve `docs/test-reports/` klasörüne kaydet. Kararı kimin verdiği ve neyin test edilemediği raporda mutlaka yer alsın. Elle oturumların ekran görüntüleri `reports/manual/<tarih>-<konu>/` klasörüne gider.

## Senaryoyu Claude'a otomatikleştirmek

Yazılabilir bir senaryonun otomatik testini Claude yazar (`/automate-case`, Rehber › "Claude becerileri"). İki yolu var:

- **Panelden, tek tıkla:** senaryonun penceresinde **Claude ile otomatikleştir**, ya da bir test planındaki "Otomasyon sırası" kutusunda **Claude ile başlat**. Panel Claude Code'u arka planda başlatır (`scripts/automate.sh`); sohbete bir şey yapıştırmazsın. Claude testi yazar, emülatörde üç kez koşturur, senaryoyu ve kapsamı günceller; commit atmaz. Çalışırken başka bir çalıştırma başlamaz (cihaz tek). "Durdur" onu da durdurur.
- **Sohbetten:** `/automate-case TC-…` satırını Claude Code'a yapıştır.

İki yolda da ilerleme panelin en üstündeki kartta görünür: her senaryo için "Sırada", "Yazılıyor" ve o anki adım ("4/5 Üç kez koşturuluyor"), sonunda "Otomatik" (testin adıyla), "Cevabını bekliyor" (sorusuyla), "Atlandı" ya da "Yazılamadı" (nedeniyle). Panelden başlatılan Claude soru soramaz: bir hesap, bir onay ya da e-posta kodu gerekirse o senaryoyu bırakır, sorusunu listeye yazar ve sıradakine geçer. Bitince Türkçe raporu kartın "Claude'un raporu" bölümündedir.

**Bir kez yapılır:** panelin başlattığı Claude Code, Claude uygulamasının içindekiyle aynıdır ama kendi girişi vardır. Terminal'de proje klasöründe bir kez `scripts/claude.sh auth login` çalıştır ve açılan tarayıcıda Claude hesabınla gir. Giriş yokken düğme pasiftir ve üstüne gelince bunu söyler. Panelden çalışan Claude, Claude Code'un otomatik izin denetimiyle çalışır; onay gerektirecek bir adımı beklemez, yapmaz. Senin Claude kullanımından düşer.

## Test yazarken

- Testler `projects/medifinder/maestro/flows/<grup>/` altında YAML dosyalarıdır. Dosya adı İngilizce, `name:` alanı Türkçedir.
- Birden çok testte tekrar eden adımlar `projects/medifinder/maestro/subflows/` altındadır. Örneğin `allow-notifications.yaml`, ilk açılışta çıkan bildirim izni penceresini kapatır; `open-deeplink.yaml` bir bağlantıyı açar.
- Test verisini sunucudan o an okuyan küçük JavaScript dosyaları `projects/medifinder/maestro/scripts/` altına konur (ör. bağlantı testleri için uygun bir gönderiyi seçen bir yardımcı). Sabit bir gönderi numarası yazmak yerine böyle seçmek, gönderi silinince testin boş yere kalmasını önler.
- Ekrandaki bir öğenin Maestro'da nasıl bulunacağını görmek için `scripts/maestro.sh studio` komutunu çalıştır. Tarayıcıda açılan ekranda öğeye tıklayınca ilgili komut gösterilir. Studio açıkken telefonda test çalışmaz: işin bitince kapat.
- Yeni bir test üç kez arka arkaya geçmeli: `REPEAT=3 scripts/run-ios-tests.sh test projects/medifinder/maestro/flows/<alan>/<test>.yaml` cihazı bir kez hazırlar, testi üç kez koşar ve tek rapor yazar (`report-01.html`…, özetinde "Tekrar" satırı). Her tekrar uygulamayı yine temiz açar; üç ayrı koşudan hızlıdır, çünkü uygulama bir kez kurulur.
- Testler iki platformda da çalışacak şekilde yazılır: `appId: ${APP_ID}`, yalnız bir platformda gereken adımlar `when: platform: Android` (ya da `iOS`) koşuluyla. Klavyeyi kapatmak için `hideKeyboard` değil `subflows/dismiss-keyboard.yaml` kullanılır: Android'de `hideKeyboard` geri tuşuna basar ve klavye zaten kapalıysa ekrandan çıkar.
- Uygulamada henüz `testID` yok. Öğeler ekrandaki Türkçe yazılarla bulunuyor, bu yüzden simülatörün dili ve telefondaki uygulamanın dili Türkçe kalmalı (çalıştırma telefonda bunu kendisi ayarlar). Uygulamadaki bir yazı değişirse ilgili test de güncellenmeli.
