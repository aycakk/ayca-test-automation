# Uçtan uca test planı: MediFinder 1.6.7 randevu ↔ DoctorCalendar

- **Paket:** MediFinder 1.6.7 (250), `0942703b` (önceki 1.6.6 (248), `9ad24e77`)
- **Hazırlanma:** 2026-11-07; sürüm raporu (`report.md`), uygulama kodu (`build/app-src`, `0942703b`), 5 Kasım DoctorCalendar E2E raporu ve cihazlardan okunan durumla.
- **Ortam:** test sunucusu (apiv3) ve ona bağlı DoctorCalendar ortamı. Canlıda koşulmaz.
- **Durum:** Taslak: cihazda henüz koşulmadı. "(doğrulanmalı)" işaretli her şey ilk koşuda gözlenir.

## 1. Amaç ve kapsam

1.6.7 ile MediFinder'a (MF) DoctorCalendar (DC) randevusu geldi: profilde randevu kartı, dört adımlı randevu penceresi (hizmet → tarih ve saat → onay → sonuç, 5 dakikalık saat kilidi), sunucudan gelen "Randevular" ekranı ve İşletmem > "Takvimim". Sürüm raporundaki taslaklar (TC-UZMAN-012…015, TC-PROFIL-013, TC-ROL-012) yalnız MF tarafına bakıyor. Bu plan zincirin iki ucunu birlikte sınar:

```
MF uygulaması (hasta) → MF API (apiv3) → DoctorCalendar → DC uygulaması (hekim)
        ↑                                                         │
        └──────── durum, saat, taşıma, iptal geri döner ──────────┘
```

Bakılacak sorular:

- Hekimin DC'deki kurulumu (vardiya, hizmet, fiyat, online) MF'deki randevu kartına doğru yansıyor mu?
- MF'den gönderilen talep DC'ye eksiksiz düşüyor mu (saat, hizmet, hasta bilgisi, talep no, kaynak)?
- Hekimin DC'de yaptığı onay, red, taşıma, iptal ve durum değişikliği MF'deki "Randevular"a ne zaman ve hangi rozetle dönüyor?
- İki taraf aynı saati aynı anda kullanamıyor mu (kilit, dolu saat, yarış)?

5 Kasım raporunun (`~/Downloads/DoctorCalendar_E2E_Test_2026-11-05/rapor.md`) web widget'ı ve web paneliyle bulduğu sorunlar mobilde yeniden denenir: **F1** aynı gün müsaitliği, **F2** onaydan sonra hastaya haber yok ve Randevularım yok, **F3** panelde e-posta, talep no ve kaynak etiketi eksik, **F5** "Define a service" adımı tamamlanmıyor, **F8** girişten sonra seçimlerin kaybolması, **F10** hatırlatma kutularının kapsamı, **F18** iptal edilen randevunun sayılması.

Kapsam dışı:

- Canlı sunucu: canlı ortam için kayıtlı hesap yok. `GET /practitioner/booking/appointments/` canlıda 404 (yayın engeli, `report.md` 6.8); yayından önce `scripts/api-readiness.sh` yeniden koşulur.
- iOS: randevu penceresi alttan açıldığı için iOS'ta içi görünmüyor (rapor 6.2). Önce Android.
- DC'nin kendi iç işlevleri (rapor, faturalama, ekip yönetimi): yalnız MF'ye etkisi olanlar.

## 2. Ortam, cihazlar ve hesaplar

### 2.1 Cihazlar (7 Kasım'da okunan durum)

| Cihaz | MediFinder | DoctorCalendar | Not |
|---|---|---|---|
| Telefon SM-A176U1 (`R5GL65T2LKF`), Android 16 | 1.6.7 (250), Play'den, `apiv3` ✓ | 1.0.2 (16), Play'den | DC'nin manifesti yalnız `www.doctorcalendar.com` ve `doctorcalendar://` bağlantılarını sahipleniyor: canlı DC'ye bağlı olabilir (doğrulanmalı). |
| Emülatör `emulator-5554`, Android 16 | 1.6.6 (248): **1.6.7'ye yükseltilmeli** (kütüphanede `build/packages-android/test/0942703b` var) | 1.0.1 (1), elle kurulmuş | DC'nin bağlı olduğu sunucu bilinmiyor (doğrulanmalı). |

### 2.1.1 Faz 0 sonuçları (2026-11-07)

- **Emülatör:** MF 1.6.7 (250) kütüphaneden kuruldu (`build/packages-android/test/0942703b`, debug imzalı, OTA kapalı, push kapalı). Telefondaki MF 1.6.7 (250) Play'den, `apiv3`.
- **DC uygulamalarının sunucusu:** iki paketin JS paketinde de API adresi `apiv3.doctorcalendar.com`. Bu adres MF test sunucusu `apiv3.medifinder.com` ile aynı IP'de (51.21.95.223); `api.doctorcalendar.com` diye bir adres yok. İki DC uygulaması da MF test sunucusunun yanındaki DC'ye bağlı: zincir tutarlı.
- **DC güncelleme kanalı:** telefondaki 1.0.2 `production` kanalından OTA alıyor (açılışta her seferinde denetler); bir OTA adresi değiştirebilir, her koşunun başında bir kez yeniden bakılır. Emülatördeki 1.0.1'de kanal başlığı yok.
- **DC bağlantısı:** telefondaki 1.0.2 yalnız `https://www.doctorcalendar.com/auth/mf` adresini sahipleniyor (MF'den giriş); 1.0.1'de böyle bir bağlantı yok. "Takvimim" bu adresi döndürürse telefonda DC uygulaması açılmalı, emülatörde tarayıcı.
- **DC'de açık oturum:** iki uygulama da "merve test deneme" (Damar Cerrahisi) hesabıyla açık, aynı veriyi gösteriyor (bugün 0 randevu, 0 bekleyen onay). Bu hesabın e-postası Hesaplar sayfasındaki beş test kaydının hiçbiriyle eşleşmiyor (e-posta yazdırılmadan karşılaştırıldı).
- **dev.doctorcalendar.com** Vercel girişinin (SSO) arkasında; adım 3'teki web paneli karşılaştırması ekip girişi olmadan yapılamaz. Sunucu kanıtı (aynı IP) bu adımın yerini tutar.
- **Telefondaki MF oturumu:** başta "Ayca Kurum" (@ayca-kurum) açıktı; çıkış yapıldı, tester hekim hesabıyla ("Ayça Ka", Göz Hastalıkları) giriş yaptı (2026-11-08). Hekim profili "İncelemede" (doğrulama sürüyor).
- **Açık:** adım 4 ("Takvimim"in host'u) hekim hesabıyla MF'de oturum açmayı ister; "Takvimim" hekimin DC hesabını açar ve telefondaki DC uygulamasının oturumunu o hekime geçirebilir.
- **Karar (2026-11-07):** DC tarafında Hesaplar > test > hekim ile devam edilir; DC uygulamasındaki "merve test deneme" oturumunun bu hekime geçmesi kabul edildi. Telefondaki MF'de hekim girişini tester yapar.
- **Adım 4 sonucu (2026-11-08, telefon, hekim):** İşletmem > "Takvimim" dokunuşu `https://dev.doctorcalendar.com/auth/mf?code=…` adresini döndürdü (test ortamında host `dev`, `www` değil). Telefondaki DC uygulaması bu host'u sahiplenmediği için adres Chrome'da açıldı; Chrome `vercel.com/login?next=/sso-api?url=…dev.doctorcalendar.com/auth/mf…` sayfasına yönlendi ("Log in to Vercel"). Yani test ortamında "Takvimim" hekimi DC'ye götürmüyor: Vercel ekip girişi olmayan hekim burada kalır. DC uygulamasındaki "merve test deneme" oturumu değişmedi. Kod (`useOpenDoctorCalendar`) adresi olduğu gibi açıyor; canlıda host `www` olacağı için bu durum test ortamına özgü görünüyor (geliştiriciye soru 6).
- **Sonuç:** Faz 1 ve DC uygulamasını hekimle kullanan bütün adımlar için hekimin DC'ye girmesinin başka bir yolu gerekiyor: (a) Vercel ekip girişiyle Chrome'da devam edip `/auth/mf` ile DC web paneline girmek (adres 60 sn geçerli, girişten sonra "Takvimim"e yeniden dokunulur), (b) hekimin DC uygulamasına doğrudan girişi, (c) ekipten `dev.doctorcalendar.com` için Vercel korumasının kaldırılması ya da paylaşılabilir bir atlama bağlantısı.
- **DC uygulamasına doğrudan giriş (2026-11-08, telefon):** tester kararıyla DC uygulamasında "merve test deneme" oturumundan çıkıldı. DC uygulaması girişi MediFinder hesabıyla yapıyor: önce uygulama içinde `dash.medifinder.com` sayfası (WebView; uygulamanın kodundaki tek MF adresi, açık bağlantı bu adresin IP'sine gidiyor), sonra DC'nin kendi "E-posta ile giriş" ekranı. Hekim hesabıyla giriş geçti. Ardından "Choose an institution / Choose the institution you're acting for to continue." ekranı geldi: hesabın yöneticisi olduğu beş kurum listeleniyor (hepsi "Manager"), hekimin kendi takvimi için bir seçenek yok. Hem hekim hem kurum yöneticisi olan hesapta DC uygulamasının hekimin kendi takvimine nasıl gireceği belirsiz (geliştiriciye soru 6).
- **"MediFinder ile giriş yap" (DC giriş ekranı):** aynı `dash.medifinder.com` panelini açar ve yine "Bir kurum seç" listesine düşer (beş kurum, "Yönetici"). Panel menüsünde "Ayça Ka · Specialist profile" seçilip "Kapat"a dokunulunca DC uygulaması giriş ekranında kalıyor: bu yol hekimin kendi takvimine girmiyor. Panelde bir kez yanlışlıkla "Ayca Pazartesi Test" bağlamı açıldı, sonra hekime dönüldü; kayıt değişmedi.
- **Hekimin DC uygulamasına girişi (geçici yol, 2026-11-08):** MF'de İşletmem > "Takvimim"e dokunulur; Chrome'da açılan Vercel adresindeki `dev.doctorcalendar.com/auth/mf?code=…` içindeki tek kullanımlık kod okunur ve 60 sn içinde DC uygulamasına kendi bağlantısıyla verilir: önce `adb shell am force-stop com.doctorcalendar.app`, sonra `adb shell am start -a android.intent.action.VIEW -d 'https://www.doctorcalendar.com/auth/mf?code=<kod>' -p com.doctorcalendar.app`. Uygulama açıkken bağlantı yalnız öne getiriyor, giriş yapmıyor; soğuk başlatmada giriş yapıyor. Kod sohbete ve dosyaya yazılmaz. Bu yol ürün akışı değildir, yalnız test ortamındaki Vercel engelini aşar.
- **Sonuç (Faz 0 bitti):** telefondaki DC uygulaması "Ayça Ka · Göz Hastalıkları" hesabıyla açık (Hesaplar > test > hekim). Başlangıç durumu: Hizmet Kataloğu 13 hizmet (ör. "Muayene" 30 dk Ücretsiz Aktif, "Kontrol" 20 dk, "Girişimsel İşlem" 45 dk, "Bıyık Ekimi"); Çalışma Saatleri "1 doktor 0 vardiya", bu hafta vardiya yok; Müsaitlik haftalık planda bütün günler "Kapalı, Randevu alınmıyor", 0 özel gün; bugün 0 randevu, 0 bekleyen onay. Faz 1 (E2E-DC-02) vardiya ve müsaitlik açılarak başlar.

### 2.1.2 Faz 1 notları (2026-11-08)

- **Hekim:** MF kullanıcı adı `ayca-ka` (MF profil `mf-11692`), DC takvim sahibi `7e91591f…`, DC kurumu `6278bbc3…`. Profildeki `calendar.places[0]`: `kind: individual`, `provider_username: aycahs`.
- **DC lokasyonu ve saat dilimi:** vardiya formunda lokasyon tek ve değiştirilemiyor: "Ayca Pazartesi Test" (hesabın yönettiği bir diyetetik kliniğinin adı). Takvimin saat dilimi `Asia/Kabul` (hekimin profil konumu "Bamyan, Afganistan"); DC'deki 09:00 = `04:30Z`. E2E-DC-13 bu saat dilimiyle koşulur.
- **Başlangıç kataloğu:** 13 hizmet, hepsi aktif, ücretsiz, klinikte. 10'u MF hizmetine eşli (`mf_service_slug` dolu: `beard-moustache-transplant`, `dental-implants`…), "Muayene", "Kontrol", "Girişimsel İşlem" eşsiz.
- **Online hizmet DC uygulamasından kurulamıyor:** "Hizmeti düzenle" formunda ad, tür (Muayene / Kontrol / İşlem), süre, taban ücret (TRY), randevu sonrası ara ve Aktif var; online ya da görüşme bağlantısı alanı yok. B hizmeti (online) ve E2E-DC-11 için DC web paneli ya da ekip gerekir.
- **A hizmeti:** yeni hizmet açılmadı; "Muayene" (`cafa9a98…`) 30 dk, taban ücret 500 TRY yapıldı (00:26). Temizlikte ücretsize döner.
- **Bulgu adayı (yeniden üretilmedi):** DC uygulamasında yalnız ücret değiştirilip kaydedilince hizmetin çeviri adları silindi. Önce `name: "Consultation"`, `name_translations` 15 dil (`tr: Muayene`, `de: Untersuchung`…); sonra `name: "Muayene"`, `name_translations: {"en": "Muayene"}`. MF'de Türkçe dışındaki dillerde ad "Muayene" görünür. Temiz bir hizmetle yeniden üretilip ekip sahibine sorulacak.
- **Kartın açılma süresi:** vardiyalar 00:23'te kaydedildi; randevu API'si (`/booking/services/`, `/availability/`) hemen 13 hizmet ve günde 18 boş saat döndürdü, ama profil API'si (`/profile/ayca-ka/`) `calendar: {linked: true, bookable: false, reason: "no_availability", places[0].has_availability: false}` döndürmeye devam etti. Dakikada bir izlendi: 00:32:50'de hâlâ `false`, 00:33:50'de `bookable: true`. Kart MF profilinde vardiya kaydından yaklaşık 10–11 dk sonra çıktı (profil tarafı önbellekli ya da periyodik hesaplanıyor gibi; ekibe sorulur, soru 2). E2E-DC-03'te "30 sn sonra" beklentisi profil kartı için değil, pencere içi hizmet ve saat listesi için geçerli.
- **Kart içeriği (misafir, emülatör, 00:35):** "Randevu için hizmet seç" / "Tarihi bir sonraki adımda seçersin"; "Muayene · 30 dakika · Klinikte · En erken 8 Kasım", "Kontrol · 20 dakika · Klinikte · En erken 8 Kasım"; "Tüm hizmetleri göster (13)"; seçimsiz pasif "Randevu al"; "Talebin kuruluşa iletilir; onaydan sonra randevun netleşir.". Kartta fiyat yok: kod fiyatı yalnız pencerenin son adımında (`ConfirmStep`) gösteriyor; DC'de boş ücret API'de `price_minor: null` gelir ve fiyat satırı hiç çıkmaz ("Ücretsiz" yalnız ücret 0 iken).
- **Randevu penceresi (hasta, telefon, 11:39 İstanbul = 13:09 Kabul):** hasta girişi telefondaki MF'de yapıldı (hekim oturumunun yerine). Kart hasta oturumunda misafirdekiyle aynı. "Muayene" seçilince "Randevu al" etkin; dokununca "Randevu talebi oluşturun" / "Ayça Ka", "Adım 2 / 3" (Hizmet seçimi · Tarih ve saat · Onay), "Tarih ve saat seçiniz". Gün şeridi "Bugün 8", "Pzt 9", "Sal 10" etkin; "Çar 11", "Per 12", "Cum 13" pasif. "Saatler kurumun yerel saatine göre gösteriliyor." notu var (telefon İstanbul, takvim Kabul). Saatler: bugün 15:30, 16:00, 16:30, 17:00, 17:30; Pzt ve Sal 09:00–17:30 arası 30 dk aralıkla 18 saat. Aynı andaki `/availability/` yanıtı (`Asia/Kabul`): 8 Kasım 5 saat 15:30–17:30, 9 ve 10 Kasım 18'er saat 09:00–17:30, 11–14 Kasım `closed`. MF ile API birebir aynı. Saat seçilmedi, "Devam et"e basılmadı (kilit Faz 2'de); pencere "Kapat" ile kapatıldı.
- **Aynı gün en erken saat:** 13:09 Kabul'da bugünün ilk boş saati 15:30. Arada 2 saatten fazla boşluk var; DC'de bir en az önceden bildirim süresi (≈2 sa, yarım saate yuvarlanarak) uygulanıyor gibi. DC uygulamasında bu ayarı görmedim; ekibe sorulur (soru 2). 5 Kasım F1'in (aynı gün) aksine mobil pencere bugüne saat sunuyor.
- **Muayene'nin MF eşlemesi:** `/booking/services/` yanıtında `mf_service_slug: ""`, `price_minor: 50000`, `currency: TRY`, `online_available: false`; "Kontrol"de `name: "Follow-up"`, 15 dilli `name_translations` duruyor (yalnız Muayene'ninki silinmiş, bulgu adayı).
- **Gözlem (bulgu değil, doğrulanacak):** telefonda 3 düğmeli gezinme açık. Profil ilk açıldığında "Randevu al" düğmesi (y 2165–2300) sistem gezinme çubuğunun (y ≈2205–2340) altında kalıyor; düğmenin alt yarısına dokunmak Ana ekran düğmesine gitti. Sayfa kaydırılınca sorun yok. Kullanıcının yaşayabileceği bir durum mu, ekran görüntüsüyle ayrıca bakılır.
- **E2E-DC-15 ön gözlemi (emülatör, misafir):** "Muayene" seçili iken "Randevu al" "Medifinder'a Hoş Geldiniz" giriş penceresini açtı; arkada "Muayene" seçili kaldı. Giriş bu cihazda tamamlanmadı; girişten sonra pencerenin açılıp açılmadığı E2E-DC-15'te bakılır.
- **E2E-DC-03 koşusu (12:23–, telefon: DC hekim, MF hasta).** B (online) olmadığı için fiyat, süre ve pasifleme "Muayene" üzerinde yapıldı; "Kontrol"e dokunulmadı (DC formu çeviri adlarını silebilir, bulgu adayı).
  - 12:25:05 DC'de Muayene 30→45 dk, 500→750 TRY. `/booking/services/` aynı anda `duration_min: 45`, `price_minor: 75000`. 30 sn sonra MF'de profil yeniden açılınca kart "45 dakika · Klinikte". Pencere ızgarası 45 dk: bugün 16:30, 17:15; Pzt ve Sal 09:00–17:15 arası 12 saat; API ile aynı.
  - 12:27:26 DC'de Muayene pasif (liste "Pasif"). API 12 hizmet. Açık profil ekranı eski veriyi gösterdi (Muayene seçili kaldı); profili kapatıp açınca kartta "Kontrol" ve "Girişimsel İşlem", "Tüm hizmetleri göster (12)", Muayene listede yok.
  - **Bulgu adayı (veri):** pencerenin "Hizmet seçimi" listesinde MF hizmetine eşli 10 hizmet İngilizce adla görünüyor ("Moustache Transplant", "Allurion Balloon", "Surgery & Soft Tissue Operations"…); DC uygulaması aynılarını Türkçe gösteriyor ("Bıyık Ekimi"). API'de bu 10 hizmetin `name` alanı İngilizce, `name_translations` tek dilli ve `tr` yok. Uygulama kodu tasarlandığı gibi (`serviceDisplayName`: `name_translations[dil] || name`). Sorun DC'nin MF'ye verdiği veride: eşli hizmetler için çeviri ya da slug'dan ad gelmiyor. Bu hizmetlere bu koşuda dokunulmadı, yani başlangıçtan beri böyle. Ekibe sorulur.
  - 12:31:07 DC'de Pazartesi vardiyası silindi (DC'de vardiyalar haftalık; silme bütün Pazartesileri kapatır, "Bu işlem geri alınamaz."). API'de 9 Kasım `closed`. MF penceresinde "Pzt 9" pasif, Bugün ve Sal etkin.
  - 12:32:42 Salı, 12:33:11 Pazar vardiyası silindi ("1 doktor 0 vardiya", "Bu hafta vardiya yok"). `/availability/` 31 günde 0 saat. Profil API'si aynı anda hâlâ `bookable: true`. MF'de profil yeniden açılınca kart duruyor, "En erken" etiketleri kalkmış; pencere "Tarih ve saat" adımında "Önümüzdeki haftalarda boş saat yok.", "Devam et" pasif.
  - Profil API'si 12:48:35'te `bookable: false, reason: no_availability` döndü (son vardiya silinişinden ~15 dk sonra). Profil yeniden açılınca randevu kartı tamamen kalktı; "Şu an online randevu alınamıyor." metni hiç görünmedi (kart `bookable: false` iken hiç çizilmiyor).
  - Geri alma: 12:50:48 Paz, Pzt, Sal 09:00–18:00 haftalık tek vardiya formuyla yeniden eklendi ("1 doktor 3 vardiya"); 12:51:56 Muayene aktif, 30 dk, 500 TRY. API hemen 13 hizmet; profil 13:03:19'da `bookable: true` (~12 dk).
- **Sürüm değişti (önemli):** telefondaki MF Play'den 12:45:13'te **1.6.7 (251)**'e güncellendi; E2E-DC-03'e kadar her şey 250'de koşuldu. Emülatör 250'de kaldı. 251'in kaynağı yerel depoda yok (son commit `0942703b`). 251'de kart değişmiş: hizmet seçilince kartın içinde aylık takvim açılıyor (randevu alınabilen günlerin altında nokta), altında "Randevu alınabilen günler işaretli. Bir gün seç, sonra Randevu al'a dokun." ve "Randevu al". Kartta seçilen gün pencerede seçili geliyor (9 Kasım → pencerede "Pzt 9" seçili). Faz 2'den itibaren telefon sonuçları 251'e aittir.
- **Gözlem (251):** karttaki takvimde bugün (8 Kasım) "bugün" etiketiyle vurgulu ama altında nokta yok, oysa API'de bugün 2 boş saat var (17:00, 17:30 Kabul) ve pencere bugünü etkin sunuyor. Bugünün randevu alınabilir olduğu takvimden anlaşılmıyor. Seçili gün (9) mavi çerçeveyle çiziliyor.
- **Faz 2 engeli: hasta hesabının telefonu doğrulanmamış.** 13:07:15 9 Kasım 10:00 seçilip "Devam et"e basıldı; onay adımı açıldı: "Talebinizi kontrol edin", "Ayca Ka olarak devam ediyorsunuz · Değiştir", uyarı "Randevu için telefon numaranızı doğrulayın. · Telefonu doğrula", özet "Muayene · 30 dakika", "9 Kasım 2026 · 10:00", "Klinikte", **"₺500,00"** (E2E-DC-02 fiyat beklentisi geçti), "Bu bir kesinleşmiş randevu değildir…". Kilit sayacı yok, "Talebi gönder" pasif. API'de 10:00 boş kaldı (`taken: []`). Kod: telefon doğrulanmamışsa kilit isteği hiç gönderilmiyor (`useBookingHold.ts:79`). E2E-DC-04, 05–09 ve 12 hasta telefonu doğrulanana kadar Engelli.
- **Engel kalktı (22:39):** hasta hesabında telefon yoktu; Sen > Ayarlar > Hesap bilgileri > Telefon numarası ile kurgusal bir ABD numarası (NANP 555-01xx, kimseye atanmaz) eklendi, dev OTP ile doğrulandı ("Güncellendi · Değişiklikleriniz kaydedildi."). Gerçek kişiye SMS gitmesin diye kurgu aralığı seçildi; İngiltere'nin kurgu aralığı (07700 900xxx) uygulamada "Geçerli bir telefon numarası girin." ile reddedildi (libphonenumber bu aralığı geçersiz sayıyor). Gözlemler: kod penceresi telefon için "… e-posta adresine gönderilen doğrulama kodunu gir." diyor (metin hatası adayı); kod 6 haneli. Onay adımında maskeli numara "+12 015 *** ** 23 · doğrulanmış": ABD numarası Türkiye gruplamasıyla bölünüyor (gözlem).
- **Saat:** Faz 2 8 Kasım 22:40 İstanbul'da başladı; Kabul'de tarih 9 Kasım 00:10. MF penceresi 9 Kasım'ı "Bugün" gösteriyor, kart takvimi "bugün" etiketini 8 Kasım'ın altına koyuyor (cihaz tarihi). DC ana sayfası ve takvimi de cihaz tarihini (8 Kasım) "Bugün" sayıyor.
- **E2E-DC-04 koşusu (22:41–22:47, MF 251 telefon):** 22:41:12 Muayene 9 Kasım 10:00 (Kabul) → "Devam et": onay adımı, "Bu saat sizin için 4:58 boyunca ayrıldı" (sayaç m:ss, duvar saatine göre doğru akıyor); API `taken` = 05:30Z. DC "Oluştur" > Tarih 9 Kasım > Saat seç: uygun saatler 07:30–16:00 ve **08:30 yok** (08:30 İstanbul = 10:00 Kabul = kilitli saat); DC takvim günlük görünümü kilidi göstermiyor ("0 randevu"). Süre dolumu 22:46:12: pencere "Tarih ve saat"e döndü, seçim düştü, "Devam et" pasif, `taken: []` (uyarı mesajı görüntüden önce kaybolmuştu, metni yakalanmadı). "Geri" 22:46:58 ve pencereyi aşağı çekerek kapatma 22:47:07: ikisinde de `taken` 3–4 sn içinde boşaldı.
- **DC saatleri cihaz saat diliminde gösteriyor (bulgu adayı, E2E-DC-13):** MF "Saatler kurumun yerel saatine göre gösteriliyor" ile 10:00 gösterirken DC "Oluştur" saat listesi, takvim ve randevu ayrıntısı aynı randevuyu 08:30–09:00 gösteriyor (cihaz İstanbul, kurum Asia/Kabul). DC ana sayfasında "Randevu · Bugün 1" sayacı ile aynı ekrandaki "Bugün randevun yok" listesi çelişiyor (sayaç Kabul tarihini, liste cihaz tarihini kullanıyor olabilir).
- **E2E-DC-05 koşusu:** 22:47:54 "Talebi gönder" → "Randevu talebiniz iletildi", "Kuruluş talebinizi değerlendirip en kısa sürede dönüş yapacak. Onaylandığında telefonla bilgilendirileceksiniz.", **#RND-21861262** (T1), "Yanıt bekliyor", Muayene · 30 dakika, 9 Kasım 2026 · 10:00, Klinikte, "Talep detaylarını telefon numaranıza gönderdik.". SMS kontrol edilemedi (kurgusal numara). API'de 05:30Z dolu. DC: "Bekleyen Onay 1" (karta dokunmak bekleyen listesini değil bugünün randevularını açıyor); takvimde 9 Kasım "08:30 Ayca Ka · Muayene"; ayrıntı ilk açılışta "Randevu · Onay Bekliyor", ad "Ayca Ka", telefon (kurgu no) ve **e-posta dolu** (F3 e-posta sorunu yok), 08:30–09:00 · 30 dk, Muayene, Klinik "Ayca Pazartesi Test". **RND numarası ayrıntıda yok; "MediFinder" kaynak etiketi yok**, geçmiş "Randevu oluşturuldu · Sistem" (F3'ün iki maddesi sürüyor, bulgu adayı). MF Sen panosu ve "Randevular" > Yaklaşan: "Muayene · Yanıt bekliyor · Ayça Ka · Göz Hastalıkları · 9 Kasım 2026 Pzt · 10:00 – 10:30", takvimde 9 işaretli; ancak **yer satırı "Ayça Ka, İzmir, Türkiye"** (hekim Bamyan'da, DC lokasyonu "Ayca Pazartesi Test"; İzmir hastanın konumu; bulgu adayı).
- **E2E-DC-06:** 22:51:55 DC "Randevuyu onayla": onay tek dokunuşla uygulandı, hasta bildirim seçeneği sorulmadı; geçmiş "Durum güncellendi · Ayça Ka". MF "Randevular" 22:52:07'de çıkıp girince hâlâ "Yanıt bekliyor". Dakikalık yoklamada 22:53–22:55 "Yanıt bekliyor", **22:56:14 "Onaylandı"** (onaydan ≈4 dk 20 sn sonra; liste 5 dk taze). Uygulama kapatılıp açılınca Sen panosu da "Onaylandı". **MF push'u geldi:** "Randevunuz onaylandı · Ayça Ka · 09.11.2026 10:00", gönderim 22:51:41 (onayla aynı anda). Plan 1.6.7'de randevu bildirimi beklemiyordu (251'de ya da sunucuda eklenmiş olabilir). Push "onaylandı" derken "Randevular" listesi 4 dk daha "Yanıt bekliyor" gösterdi: çelişki, bulgu adayı.
- **E2E-DC-07:** T2 **#RND-27228327** (9 Kasım 11:00, 22:57:51) ve T3 **#RND-02893519** (11:30, 22:59:03) gönderildi. DC'de "reddet" yok; bekleyen ayrıntısında yalnız "Hastaya mesaj gönder", "Randevuyu iptal et", "Randevuyu onayla". İptal penceresi "Randevu iptal edilsin mi? Hastaya iptal bilgisi gönderilir." diyor: bildirimi kapatma seçeneği ve iptal nedeni alanı yok (plandaki "History'de neden" adımı uygulanamıyor). T2 onaylanmadan iptal edildi (23:00:35); T3 onaylandı (23:01:19), sonra iptal edildi (23:01:44). İptal edilenler DC takviminde listede kalıyor ("3 randevu"), durumları satırda ayırt edilmiyor. Push'lar anında: T2 "Randevu talebiniz kabul edilmedi · 09.11.2026 11:00"; T3 "Randevunuz onaylandı" ve "Randevunuz iptal edildi · 09.11.2026 11:30". API'de 06:30Z ve 07:00Z hemen boşaldı; MF ızgarasında 11:00 ve 11:30 boş (5. adım geçti). MF "Randevular" 23:06 soğuk açılışta: **T2 ve T3 listede hiç yok**: ne "İptal edildi" rozeti ne "Geçmiş" bölümü var. Hasta iptali yalnız push'tan öğreniyor (plan T3 için "İptal edildi" bekliyordu; bulgu adayı ya da ürün sorusu).
- **E2E-DC-08 ve 09 DC mobilde uygulanamıyor:** onaylı randevu ayrıntısında yalnız "Hastaya mesaj gönder" ve "Randevuyu iptal et" var; tarih kartı ve "Onaylı" rozeti dokunuşa tepki vermiyor; günlük/haftalık listede uzun basma ve sürükle-bırak yok. Taşıma, geldi, odada, tamamlandı, gelinmedi DC web panelini gerektiriyor (`dev.doctorcalendar.com` Vercel girişine takılı, soru 6).
- **E2E-DC-10:** 23:05:04 DC "Oluştur": hasta seçicide MF talebinden oluşan "Ayca Ka" (kurgu no) kaydı; 9 Kasım 12:00 (İstanbul) Muayene. Randevu doğrudan "Onaylı". 30 sn sonra API'de 09:00Z (13:30 Kabul) dolu; MF ızgarasında 13:30 soluk. MF "Randevular" (23:06, soğuk açılış): "Muayene · Onaylandı · 9 Kasım 2026 Pzt · 13:30 – 14:00": **DC'de açılan randevu telefonu eşleşen hastanın listesine düşüyor** (soru 4 yanıtlandı). DC saat listesi tutarlı: onaylı 08:30 yok, iptal edilen 09:30 ve 10:00 yeniden listede.
- **E2E-DC-12 (tek cihazla 4. adım):** MF'de 9 Kasım 14:00 seçili beklerken DC'de 12:30 İstanbul (= 14:00 Kabul) randevusu açıldı (23:08:50); MF "Devam et" (23:09:14) → hata bildirimi "Bu saat artık uygun değil. Lütfen saatleri yenileyin."; seçim düştü, "Devam et" pasif, ızgara yenilendi ve 14:00 soluk; ham tarih listesi yok. 1–3. adımlar emülatörde hasta girişi bekliyor.
- **E2E-DC-15 (emülatör, 9 Kasım 09:07):** Hasta girişi "Randevu al" penceresinden yapıldı (giriş kullanıcı tarafından); giriş bitince randevu penceresi "Adım 2 / 3 · Tarih ve saat" adımında açıldı, "Geri" ile bakınca "Muayene" seçili kalmıştı (F8'in mobil karşılığı geçti; profil tamamlama ekranı çıkmadı). 9 Kasım 15:00 (Kabul) seçildi → onay adımında "doğrulanmış" telefonla devam, "Bu saat sizin için 4:58 boyunca ayrıldı"; "Talebi gönder" → "Randevu talebiniz iletildi", RND-94320978, "Yanıt bekliyor". API `taken` 10:30Z (= 15:00 Kabul) gösterdi. Telefon yeniden bağlanınca DC ana sayfada "13:30 · Ayca Ka · Muayene · Onay bekliyor" göründü (cihaz saati; = 15:00 Kabul, bkz. soru 9); 09:18'de DC'den iptal edildi, API `taken` boş. 2. adım (giriş yapmadan kapatma) koşulmadı: hesap zaten açıktı.
- **E2E-DC-12 (iki cihaz, 9 Kasım 09:15):** Telefon ve emülatörde aynı hasta, Muayene, 9 Kasım 16:00 (Kabul). Telefonda "Devam et" (09:15:41) → onay adımı, "4:58 boyunca ayrıldı"; API `taken` 11:30Z (= 16:00) gösterdi. Emülatörde "Devam et" (09:15:45) → "Bu saat artık uygun değil. Lütfen saatleri yenileyin."; seçim düştü, "Devam et" pasif, ~2 sn içinde 16:00 soluklaştı; ham tarih listesi yok. Telefonda pencere kapatıldı (09:16:08) → API `taken`'dan 11:30Z hemen düştü (kilit bırakıldı). Gözlem: emülatörde aynı pencerede gün değiştirip geri gelince 16:00 hâlâ soluktu; pencere kapatılıp yeniden açılınca seçilebilir oldu (pencere içinde saatler yeniden çekilmiyor). Gözlem: telefonda kart takviminde "bugün" (9) noktasız, oysa o gün boş saat var.
- **Sürüm eşitleme (9 Kasım 09:30–10:05):** emulator-5554'te MF 1.6.7 (250, debug imzalı, push kapalı) ve DC 1.0.1 (1) vardı; telefonda Play'den MF 1.6.7 (251) ve DC 1.0.2 (17; telefonda 9 Kasım 03:12'de güncellendi, yani 8 Kasım akşamki DC gözlemleri önceki DC sürümüyle). Yukarıdaki E2E-DC-12 ve E2E-DC-15 (09:07–09:16) emülatör adımları **MF 250** ile koşuldu. Play paketleri imza farkı yüzünden 5554'e üstten kurulamadı; kaldırılıp kurulunca Play lisans kontrolüne takıldı (imajda Play Store yok). Google Play imajlı yeni AVD **MF_QA_Play (emulator-5556)** kuruldu; MF ve DC Play internal test kanalından kuruldu, base.apk SHA-256 telefonla aynı. Bildirim izni verilmedi (push testleri telefonda). 5554'teki iki uygulama artık açılmıyor; hasta ve DC oturumları silindi.
- **E2E-DC-15 (emulator-5556, MF 251, 10:04):** Misafir → hekim profili → Muayene → 9 Kasım → "Randevu al" → "Medifinder'a Hoş Geldiniz" (1 geçti). Geri tuşuyla giriş yapmadan kapatıldı: randevu penceresi açılmadı, kartta Muayene ve 9 Kasım seçili kaldı, "Randevu al" çalışıyor (2 geçti). Kart takviminde "bugün" (9) yine noktasız (telefondaki gözlem ikinci cihazda da görüldü).
- **E2E-DC-15 3. adım (emulator-5556, MF 251, 10:08):** Kullanıcı girişi "Randevu al" ile açılan pencereden yaptı; giriş bitince randevu penceresi "Adım 2 / 3", "Bugün 9" seçili açıldı; "Geri" ile Muayene seçili görüldü (geçti, 250'deki sonuçla aynı).
- **E2E-DC-13 (emulator-5556, MF 251, cihaz Europe/London, 07:10 GMT):** MF yeniden açıldı; "Tarih ve saat" adımında "Saatler kurumun yerel saatine göre gösteriliyor." ve ızgara İstanbul saatindekiyle aynı (14:00–17:30 Kabul) (2 geçti). 9 Kasım 17:00 → **RND-05982344** (10:10:48 İstanbul), API `taken` 12:30Z (= 17:00 Kabul). MF "Randevular" (Londra saatinde): "9 Kasım 2026 Pzt, 17:00 – 17:30 · Yanıt bekliyor" (kurum saati, doğru); yer satırı yine "Ayça Ka, İzmir, Türkiye". **DC (telefon, İstanbul, DC 1.0.2) aynı talebi "15:30 – 16:00 · Onay bekliyor" gösteriyor**: MF'de seçilen duvar saatiyle aynı değil (3 kaldı; soru 9'daki saat dilimi bulgusu DC 1.0.2'de de sürüyor). 10:13'te DC'den iptal edildi, `taken` boş; emülatör saat dilimi İstanbul'a alındı.
- **E2E-DC-12 tekrarı (telefon + emulator-5556, ikisi de MF 251, 10:15):** 9 Kasım 16:30. Telefonda "Devam et" (10:15:40) → onay adımı, API `taken` 12:00Z (= 16:30). Emülatörde "Devam et" (10:15:44) → "Bu saat artık uygun değil. Lütfen saatleri yenileyin.", seçim düştü, 16:30 soluk (1–2 geçti). Telefonda pencere kapatıldı (10:15:47) → API `taken` boş (3 geçti). Gözlem: emülatörde pencere 2 sn sonra kapatılıp açılınca 16:30 hâlâ soluktu; 20 sn sonra açılınca seçilebilir (istemci önbelleği; bulgu değil).
- **E2E-DC-16 (emulator-5556, MF 251, 10:30):** Tester hekim hesabıyla girdi (kurum yöneticisi rolü bu hesabın kurum profilleriyle geliyor: Profil değiştir listesinde 8 kurum profili). "Ayca Pazartesi Test" (Diyetetik Kliniği) profiline geçildi. İşletmem > "Genel özellikler" ilk satırı "Takvimim" (1a geçti). Dokunuş (10:32:00) `https://dev.doctorcalendar.com/auth/mf?code=…` adresini Chrome'da açtı (hekimdekiyle aynı host; Chrome ilk açılış/koşul ekranında bırakıldı, koşullar kabul edilmedi; telefonda bu adres Vercel girişine gidiyordu). "Henüz bir DoctorCalendar hesabınız yok." çıkmadı: kurum profilinin DC hesabı var ya da sunucu yine adres dönüyor. Uçak modunda (10:32:25) MF tüm ekranı "İnternet bağlantısı yok · Lütfen internet bağlantınızı kontrol edip tekrar deneyin. · Tekrar dene" ile kapattı; "Takvimim"e özgü "DoctorCalendar'a şu an ulaşılamıyor…" mesajı bu yolla sınanamıyor (yalnız DC uç noktası erişilemezken görülür). Telefonda hasta olarak "Ayca Pazartesi Test" profili: "Randevu için hekim seç · Hizmeti ve tarihi sonraki adımlarda seçersin", hekim satırı "Ayça Ka"; seçilince takvim ve "Randevu al"; pencere başlığı "Ayça Ka · Ayca Pazartesi Test", onay özetinde "Kurum: Ayca Pazartesi Test" (3 geçti). Talep gönderilmedi, pencere kapatıldı, `taken` boş.
- **Tester gözlemi (9 Kasım 10:52, DC 1.0.2):** Tester'ın gönderdiği 10 Kasım 17:00 (Kabul) talebi MF "Randevular"da "17:00 – 17:30 · Yanıt bekliyor". DC "Bildirim Detayı · Onay bekleyen randevu" ekranı kendi içinde çelişiyor: metin "Ayca Ka MediFinder'dan 10 Kasım 2026 17:00 randevusu aldı." (kurum saati), "Tarih" satırı "10 Kasım · 15:30" (cihaz saati). Saat dilimi bulgusunun (soru 9) dördüncü örneği; bildirim metni doğru saati kullanıyor, ekran alanları cihaz saatini. Talep tester'ın; açık bırakıldı.
- **İptallerin "Randevular"da görünmesi (9 Kasım 10:57, telefon, MF 251):** liste artık "Yaklaşan" ve "Geçmiş" bölümlerinden oluşuyor. "Geçmiş"te saati geçmiş iptaller "İptal edildi" rozetiyle var (9 Kasım 10:00, 11:00, 11:30 Kabul; 11:00 kabul edilmemiş talep, o da "İptal edildi" yazıyor). 9 Kasım'da iptal edilen ama saati gelmemiş 13:30, 14:00, 15:00 ve 17:00 hiçbir bölümde yok. E2E-DC-07 bulgusu daraltıldı: iptal edilen randevu, saati geçene kadar listede görünmüyor.
- **Tester'ın iptali (9 Kasım 11:02):** tester 10 Kasım 17:00 talebini iptal etti; MF "Randevular"da "Yaklaşan" boş ("Yaklaşan randevu · Randevu aldığında burada listelenecek."), "Geçmiş"te de yok. B2 (iptaller saati geçene kadar görünmüyor) yedinci örnek.
- **"Randevular" takvimi (tester, 9 Kasım 11:05):** takvimde güne dokunulamıyor; vurgu hep "bugün"de, liste süzülmüyor. Kod (`screens/you/health/appointments/components/MonthCalendar.tsx`, 250 kaynağı): yalnız ay okları dokunulabilir, gün hücreleri değil; "bugün" `toKey(new Date())` ile cihaz tarihinden, noktalar `dateKeyInZone(starts_at, timezone)` ile kurum diliminden. Bulgu adayı (UX) ya da ürün kararı; geliştiriciye sorulur.
- **"Randevular" takvimi telefonda (9 Kasım 11:10, MF 251):** 10, 15 ve 9'a dokunuldu; takvim alanının görüntüleri dokunuş öncesiyle aynı (md5 eşit), liste değişmedi. UI ağacında dokunulabilir öğeler yalnız geri oku ve iki ay oku; gün hücreleri `clickable=false`. Bugün (9) noktasız, oysa "Geçmiş"te 9 Kasım'a ait üç randevu var: kodda `isToday ? bugün etiketi : isMarked ? nokta` (etiket noktanın yerini alıyor). Kart takvimindeki "bugün noktasız" gözleminin nedeni büyük olasılıkla aynı (251 kaynağı yerelde yok).
- **B2'nin nedeni (kod, 250 kaynağı):** "Randevular" `GET /practitioner/booking/appointments/` yanıtındaki `upcoming` ve `past` dizilerinden çiziliyor; ekran iki diziyi de durum süzmeden gösteriyor (`screens/you/health/appointments/index.tsx`). Saati gelmemiş iptallerin görünmemesi büyük olasılıkla sunucu tarafında (`upcoming` iptalleri dışarıda bırakıyor, `past` saati geçenleri alıyor). Profil kartı gecikmesiyle (B10, 10–15 dk) ilgisi yok: 13:30 ve 14:00 iptalleri 12 saat sonra da görünmüyordu. Hasta oturumuyla API yanıtı alınarak kesinleştirilecek. Yer satırı da sunucudan: `practice_name` + `address` (`AppointmentCard.tsx`) = "Ayça Ka" + "İzmir, Türkiye"; uygulama hasta konumunu kullanmıyor (soru 11 güncellendi).
- **Tester'ın ikinci denemesi (9 Kasım ~11:25):** 9 Kasım 15:00 (Kabul) Kontrol randevusu alındı ve iptal edildi. DC 9 Kasım listesinde "13:30 · Ayca Ka · Kontrol · İptal", ayrıntı "13:30–13:50 · 20 dk" (B1 yine). MF "Randevular" 11:28'de: "Yaklaşan" boş, "Geçmiş"te yalnız 10:00, 11:00, 11:30 (B2'nin sekizinci örneği). API `taken` boş.
- **Boş durum başlığı kesik (11:02, 11:28):** "Yaklaşan" boş kartında ekranda "Yaklaşan randevu" görünüyor; UI ağacı ve `tr.json` "Yaklaşan randevu yok". Son kelime çizilmiyor (bulgu adayı B12).
- **Tester'ın onayladığı randevu (9 Kasım 11:33, MF 251):** MF "Randevular" > Yaklaşan: "Follow-up · Onaylandı · 9 Kasım 2026 Pzt · 17:40 – 18:00". Onay MF'ye yansıdı. Başlık İngilizce: kart `service_name`'i olduğu gibi yazıyor (`AppointmentCard.tsx:83`); pencerede aynı hizmet "Kontrol" (bulgu adayı B13). Takvimde bugün (9) yine noktasız, oysa bugün yaklaşan randevu var (B6/B11 nedeninin gerçek randevuyla doğrulanması). Randevu tester'ın; açık bırakıldı.
- **Linear (9 Kasım 11:42, tester talimatıyla, Todo, atanmamış):** DOC-655 saat dilimi (B1), DOC-656 mobil ayrıntıda RND ve MediFinder işareti yok (B4, DOC-568 ile ilişkili), MF-5777 iptaller saati geçene kadar görünmüyor (B2), MF-5778 hizmet adları İngilizce (B5 + B13), MF-5779 Randevular takvimi dokunulamıyor ve bugün noktasız (B11). MF işleri MF-5674 ile ilişkilendirildi. 11:55'te MF-5780 maskeli telefonun Türkiye biçimiyle bölünmesi (B9; `bookingFormat.ts` `maskPhone` sabit 3+3 bölüyor) açıldı, Todo, atanmamış.
- **DC'ye kurum hesabıyla giriş (9 Kasım 12:38–12:44, emulator-5556, DC 1.0.2):** QA Test Kliniği kurum hesabıyla (tester kendi şifresini girdi) iki yol denendi. (1) "MediFinder ile giriş yap": DC içinde MediFinder giriş sayfası açıldı, giriş başarılı, ama DC'ye dönülmedi; pencere MediFinder panosunda ("Dashboard - MediFinder", QA Test Kliniği) kaldı. "Kapat" DC'nin "Hesabınıza giriş yapın" ekranına döndürdü, oturum yok; ikinci denemede doğrudan pano açıldı. (2) "E-posta ile giriş": aynı e-posta ve tester'ın teyit ettiği aynı şifreyle "E-posta veya şifre hatalı. Tekrar deneyin.". Giriş ekranında "DoctorCalendar'a MediFinder doktor hesabınızla erişebilirsiniz." yazıyor; 8 Kasım'da hekim hesabı e-posta ile girebilmişti. Bulgu adayı: DC, geçerli bir MediFinder kurum hesabını yanıltıcı "şifre hatalı" mesajıyla reddediyor ve "MediFinder ile giriş" kullanıcıyı açıklamasız MediFinder panosunda bırakıyor. Kurum hesabının DC'ye girmesinin beklenip beklenmediği geliştiriciye sorulmalı.
- **Aynı durum hekim hesabıyla (12:48, emulator-5556):** tester "MediFinder ile giriş yap" ile Ayça Kayacalı (@throughout6244, hekim, admin yetkili) hesabıyla girdi; pencere MediFinder yönetim panosunda ("Genel Bakış") kaldı, "Kapat" yine DC giriş ekranına döndü, oturum yok. "MediFinder ile giriş" yalnız kurum hesabında değil hekim hesabında da DC'ye dönmüyor (bulgu adayı güçlendi).
- **Ayça Kayacalı (Ortopedi, @throughout6244) takvimi açıldı (9 Kasım):** profil `linked: true, bookable: false, reason: no_availability`; DC'de "1 doktor 0 vardiya". DC'ye "Takvimim" tek kullanımlık kodu `www.doctorcalendar.com/auth/mf` bağlantısıyla aktarılarak girildi (ilk kodun 60 sn süresi doldu, ikincisi aynı saniyede aktarıldı). 12:54:45 Pzt–Cum 09:00–18:00 haftalık vardiya eklendi (Ana lokasyon); 9 hizmet zaten aktifti. Randevu API'si hemen 96 boş saat döndürdü; profil API'si 13:03:40'ta `bookable: true` (≈9 dk, B10 ile uyumlu). Tester kartı telefonda gördü.
- **Temizlik (23:10–23:13):** T1 (08:30), DC 12:00 ve DC 12:30 randevuları DC'de iptal edildi (iptal bildirimi kapatılamıyor; push test hesabına, SMS kurgusal numaraya). API'de 9–10 Kasım `taken: []`. Hasta hesabında kurgusal ABD numarası doğrulanmış olarak kaldı.

### 2.2 Roller ve yüzeyler

| Rol | Hesap | Yüzey | Ne yapar |
|---|---|---|---|
| Hasta | Hesaplar > test > hasta (varsayılan) | Telefonda MF | Kartı görür, talep gönderir, "Randevular"ı izler |
| Hasta (ikinci cihaz) | Aynı hasta hesabı | Emülatörde MF | Yarış ve misafir senaryoları |
| Hekim | Hesaplar > test > hekim (varsayılan) | DC uygulaması (faz 0'da dev'e bağlı olduğu bulunan cihazda) + MF İşletmem | Takvimi kurar; talepleri onaylar, reddeder, taşır, iptal eder |
| Kurum yöneticisi | Hesaplar > test > kurum yöneticisi | MF | "Takvimim" (DoctorCalendar girişi) |

- DC uygulamasına girişi tester yapar; şifre bu dosyaya, raporlara ve sohbete yazılmaz.
- Aynı hasta hesabı iki cihazda kullanılabilir: kodda hastanın kendi aktif kilidi de saati doldurur (`types.ts`, `BookingSlotTakenErrors`), yarış senaryosu bununla kurulur.
- Eksik: telefonu doğrulanmamış ikinci hasta hesabı (TC-UZMAN-014 adım 5 bu planda **Engelli**), kurum üyesi hesabı.

### 2.3 Koddan bilinenler (beklenenleri belirler)

| Konu | Kod ne diyor | Kaynak |
|---|---|---|
| Uçlar | Hizmetler `GET /practitioner/{username}/booking/services/`, müsaitlik `…/availability/` (en çok 31 gün), kilit `POST …/booking/holds/`, onay `POST /practitioner/booking/holds/{id}/`, bırakma `DELETE` aynı adres, Randevularım `GET /practitioner/booking/appointments/`. İstemci yalnız MF API'sini çağırır, MF DC'ye kendisi gider. | `src/services/api/booking/bookingService.ts`, `types.ts` |
| Kilit | 5 dakika; bırakılmazsa kendiliğinden düşer. Dolu saatte 409 `slot_taken` ve önerilen saatler. | `types.ts`, `hooks/useBookingHold.ts` |
| Talep durumu | MF'den gelen randevu her zaman `pending` başlar; okunabilir talep no `RND-…`. | `types.ts` (`BookingConfirmResponse`) |
| Rozetler | `pending` → "Yanıt bekliyor"; `confirmed`, `arrived`, `in_room` → "Onaylandı"; `completed` → "Tamamlandı"; `cancelled` → "İptal edildi"; `no_show` → "Gelinmedi". **Başka bir durumda rozet hiç çıkmaz.** | `you/health/appointments/…` (`appointmentStatusKey`) |
| Tazelik | Hizmet ve müsaitlik 30 sn taze sayılır. Randevularım uygulamanın genel 5 dk tazeliğini kullanır; ekranda çekerek yenileme yok, yalnız hata görünümünde "Tekrar dene". Talep gönderilince liste yenilenir. | `services/api/booking/hooks.ts`, `services/queryClient.ts`, `appointments/index.tsx` |
| Hasta iptali | Yanıtta `can_cancel`, `manage_token` var ama uygulamada iptal düğmesi yok: hasta iptali bu sürümde yok. | `types.ts`, kodda kullanım yok |
| Bildirim | 1.6.7'de randevuya ait bildirim türü yok: onay ya da iptalde MF içi bildirim beklenmez (F2 açık kalır). | `constants/notifications.ts`, `utils/notificationRouting.ts` |
| "Görüşmeye katıl" | Yalnız yaklaşan, online ve `meeting_url` dolu randevuda; `Linking.openURL` ile açılır. | `AppointmentCard.tsx` |
| "Takvimim" | Hekimde önce `calendar/status`; `blocked` ise sunucunun nedeni gösterilir. Sonra hekimde `POST /practitioner/calendar/open/`, hekim olmayan kurum yöneticisinde `POST /doctorcalendar/sign-in/`. Dönen adres tek kullanımlık ve 60 sn geçerli, `Linking.openURL` ile açılır (uygulama içi tarayıcı yok). | `booking/hooks/useOpenDoctorCalendar.ts` |

## 3. Ön koşullar ve durma kuralları

1. **DC uygulaması dev'e bağlı değilse dur.** Canlı DoctorCalendar'da randevu, vardiya ya da hizmet açılmaz. Ekipten dev'e bağlı DC paketi istenir (bölüm 8, soru 1).
2. **Hasta hesabının telefonu doğrulanmış ve ekibe ait olmalı.** Talep SMS'i ("Talep detaylarını telefon numaranıza gönderdik.") ve DC'nin hatırlatmaları oraya gider. Numara ekibe ait değilse SMS adımları atlanır, DC'de hatırlatma kutuları kapalı tutulur.
3. **DC'de bildirim kutuları her işlemde bilinçli seçilir** ("Text the patient", e-posta; 5 Kasım F10: kutular kapalıyken de hatırlatma kuyruğa alındı). Hangi kutunun açık olduğu sonuç tablosuna yazılır.
4. **Gerçek kayıt açan her işlem için koşudan önce bir kez onay alınır** (talep gönderme, onay, red, taşıma, iptal). Döngüyle ya da toplu talep açılmaz. Her talebin `RND-…` numarası bölüm 6'ya yazılır.
5. Emülatöre MF 1.6.7 kurulmadan faz 2'nin yarış senaryosuna geçilmez.
6. Bir bulgu raporlanmadan önce temiz bir başlangıçla yeniden üretilir ve ekip sahibine sorulur.

## 4. Senaryolar

Her senaryoda "MF" sütunu MediFinder uygulamasında, "DC" sütunu DoctorCalendar uygulamasında yapılanı söyler. DC tarafındaki adlar 5 Kasım web panelinin adlarıdır (Working Hours, Service Catalog, Create, History, Approve, Reschedule, Cancel); DC uygulamasındaki karşılıkları ilk koşuda doğrulanır ve buraya düzeltilir.

### Faz 0 · Hazırlık

#### E2E-DC-00 · Ortam doğrulama

- **Öncelik:** P0 (engelleyici) · **İlgili:** —
- **Amaç:** İki uygulamanın aynı ortamda (MF apiv3 ↔ dev DC) olduğunu kanıtlamak.

| # | Yüzey | Adım | Beklenen |
|---|---|---|---|
| 1 | Mac | Emülatörde MF'yi 1.6.7 test paketiyle güncelle (`scripts/packages.sh use test 0942703b`, sonra koşu betiğinin kurulumu ya da panelin Paketler sayfası). `scripts/packages.sh device emulator-5554` ile oku. | `1.6.7 (250)`, `env: test`, `api_url` apiv3. |
| 2 | DC (iki cihazda da) | Hekim hesabıyla DC uygulamasına giriş yap. | Giriş başarılı. Giriş reddedilirse o DC paketi büyük olasılıkla başka ortamda: not et. |
| 3 | Tarayıcı | dev.doctorcalendar.com'da aynı hekimle giriş yap; takvimini ve bekleyen taleplerini DC uygulamasındakiyle karşılaştır. | Aynı hekim, aynı takvim, aynı kayıtlar olan uygulama dev'e bağlıdır; planın DC tarafı o cihazda koşar. |
| 4 | MF (telefon, hekim) | İşletmem > "Takvimim"e dokun; açılan adresin host'unu not et (tarayıcıda açıldıysa adres çubuğundan). | Host `dev.` ile başlamalı (doğrulanmalı). |

- **Durma:** Hiçbir DC uygulaması dev'e bağlı değilse DC tarafı dev web paneliyle sürdürülür ve bu karar sonuç tablosuna yazılır ya da ekipten paket beklenir.

### Faz 1 · Hekim kurulumu (DC → MF)

#### E2E-DC-01 · "Takvimim" ile DoctorCalendar'a ilk geçiş

- **Öncelik:** P1 · **İlgili:** TC-ROL-012 (1, 2, 5), TC-ROL-003, TC-LEAD-001
- **Ön koşul:** Hekim hesabı MF'de, telefonda.

| # | Yüzey | Adım | Beklenen |
|---|---|---|---|
| 1 | MF | Sen > İşletmem; "Genel özellikler"in ilk satırlarına bak. | Hekimde ilk satır "Gönderilerim", ikinci "Takvimim" (dış bağlantı oku ↗); kurum yöneticisinde ilk satır "Takvimim". Kod hekimde "Gönderilerim"i listenin başına ekliyor (`src/app/screens/you/business/config.ts`); TC-ROL-012 adım 1'deki "ilk satır" beklentisi hekim için düzeltilmeli (2026-11-08 telefonda görüldü). |
| 2 | MF | "Takvimim"e dokun. | Uygulamadan çıkılır; takvim yoksa açılır. Adresin host'unu sahiplenen DC uygulaması kuruluysa o, değilse tarayıcı açılır. Telefondaki DC yalnız `www.doctorcalendar.com`'u sahiplendiği için dev adresi tarayıcıda açılabilir: hata değil, not. |
| 3 | DC / tarayıcı | Açılan sayfada hekimin kendi takvimine giriş yapılmış mı bak. | Ek şifre sormadan hekimin takvimi açılır (tek kullanımlık adres) (doğrulanmalı). |
| 4 | MF | Uygulamaya dön. | İşletmem açık kalır. |
| 5 | MF | "Takvimim"e art arda iki kez hızlıca dokun. | Tek geçiş olur. |
| 6 | Tarayıcı | 2. adımda açılan adresi 60 sn sonra yeni sekmede yeniden aç. | Adres ikinci kez giriş yaptırmaz (tek kullanımlık). |

#### E2E-DC-02 · DC'de vardiya ve hizmet kurulumu, MF'de randevu kartı

- **Öncelik:** P0 · **İlgili:** TC-UZMAN-012 (1–4), 5 Kasım AC-1, F4, F5
- **Ön koşul:** E2E-DC-01. Hasta hesabı telefonda MF'de.

| # | Yüzey | Adım | Beklenen |
|---|---|---|---|
| 1 | DC | Working Hours: bugün, yarın ve bir gün daha için vardiya (ör. 09:00–18:00). | Kaydedilir; takvimde boş saatler görünür. Gün adı ve tarih doğru (F4). |
| 2 | DC | Service Catalog: iki hizmet. A: klinikte, 30 dk, ücretli. B: online, 20 dk, ücretsiz; görüşme bağlantısı tanımlı. | İkisi aktif. Kurulum adımları tamamlanıyor (F5: "Define a service" 3/4'te kalmamalı). |
| 3 | MF (hasta) | Hekimin profilini aç; üst kartın altına kaydır. | "Randevu için hizmet seç" kartı. A ve B satırları: ad, "30 dakika" / "20 dakika", "Klinikte" / "Online", "En erken …" DC'deki ilk boş günle aynı. Kartta fiyat yok (kod gereği); fiyat pencerenin onay adımında: ücretli ise tutar, DC'de 0 girildiyse "Ücretsiz", boşsa satır yok. Kart vardiya kaydından ~10 dk sonra çıkabilir (2.1.2). |
| 4 | MF (hasta) | Hizmet seçmeden "Randevu al"a bak; A'yı seçip "Randevu al"a dokun. | Seçimsiz pasif. Seçince "Randevu talebi oluşturun" penceresi "Tarih ve saat" adımında, hekimin adıyla. |
| 5 | MF + DC | Gün şeridindeki boş günleri ve bir günün saat ızgarasını DC takvimindeki aynı günle karşılaştır. | Aynı günler açık, aynı saatler boş. Saatler hizmet süresine göre bölünmüş. |
| 6 | MF (hekim) | Hekim hesabıyla kendi profiline bak. | Randevu kartı görünmez. |

- **Kaydet:** Vardiya ve hizmet kaydından MF'de kartın görünmesine kadar geçen süre.

#### E2E-DC-03 · DC'deki değişikliklerin MF'ye yansıması

- **Öncelik:** P1 · **İlgili:** TC-UZMAN-012, TC-UZMAN-013 (2)
- **Ön koşul:** E2E-DC-02.

| # | Yüzey | Adım | Beklenen |
|---|---|---|---|
| 1 | DC | A'nın fiyatını ve süresini değiştir. | — |
| 2 | MF | 30 sn sonra profili kapatıp yeniden aç. | Kartta yeni fiyat ve süre; saat ızgarası yeni süreye göre. |
| 3 | DC | B'yi pasifle. | — |
| 4 | MF | Profili yeniden aç. | B kartta ve "Tüm hizmetleri göster"de yok. |
| 5 | DC | Yarınki vardiyayı sil. | — |
| 6 | MF | Pencerede A'nın "Tarih ve saat" adımını aç. | Yarın soluk (boş saat yok). |
| 7 | DC | Bütün vardiyaları kapat (ya da bütün hizmetleri pasifle). | — |
| 8 | MF | Profili yeniden aç. | "Şu an online randevu alınamıyor." ya da pencerede "Önümüzdeki haftalarda boş saat yok.". Kart hiç kaybolursa `calendar.bookable` değişmiştir: not et. |
| 9 | DC | Vardiyaları ve B'yi geri aç (E2E-DC-02 durumu). | MF kartı E2E-DC-02'deki gibi. |

### Faz 2 · Talep MF → DC → MF

#### E2E-DC-04 · Saat kilidi DC'de görünür mü

- **Öncelik:** P1 · **İlgili:** TC-UZMAN-014 (1–3)
- **Ön koşul:** E2E-DC-02. Hasta telefonda, hekim DC'de.

| # | Yüzey | Adım | Beklenen |
|---|---|---|---|
| 1 | MF | A için yarın bir saat seç, "Devam et"e dokun. | "Onay" adımı; "Bu saat sizin için 05:00 boyunca ayrıldı" geri sayar. |
| 2 | DC | Create ile aynı saate randevu açmayı dene; takvimde o saate bak. | Saat sunulmaz ya da tutulmuş görünür (doğrulanmalı: DC'nin kilidi nasıl gösterdiği bilinmiyor). |
| 3 | MF | "Geri"ye dokun. | "Tarih ve saat" adımı; saat yeniden seçilebilir. |
| 4 | DC | Aynı saate yeniden bak. | Saat boş. |
| 5 | MF | Saati yeniden seç, "Devam et", onay adımında 5 dk bekle. | "Saat ayırma süresi doldu. Lütfen saati yeniden seçin."; "Tarih ve saat" adımına dönülür, seçim düşer. |
| 6 | DC | Aynı saate bak. | Saat boş. |
| 7 | MF | Saati seç, "Devam et", sonra pencereyi aşağı çekerek kapat. | Pencere kapanır. |
| 8 | DC + MF | DC'de saate bak; MF'de pencereyi yeniden aç. | İki tarafta da saat boş (kapatma kilidi bırakır). |

#### E2E-DC-05 · Talep gönderme ve DC'ye düşmesi

- **Öncelik:** P0 · **İlgili:** TC-UZMAN-013, TC-PROFIL-013 (3), 5 Kasım AC-9, F3
- **Ön koşul:** E2E-DC-02. Onay alındı (bölüm 3, kural 4).

| # | Yüzey | Adım | Beklenen |
|---|---|---|---|
| 1 | MF | A, yarın bir saat, "Devam et". Onay adımını oku. | "Talebinizi kontrol edin"; hastanın adı ve maskeli doğrulanmış telefonu; özet: hizmet, tarih ve saat, görüşme türü, ücret. |
| 2 | MF | "Talebi gönder". | "Randevu talebiniz iletildi"; talep no `RND-…`, "Yanıt bekliyor". `RND` numarasını bölüm 6'ya yaz. |
| 3 | Telefon | SMS kutusuna bak. | "Talep detaylarını telefon numaranıza gönderdik." satırı doğruysa SMS gelir. Gelmezse bulgu adayı (rapor 7, soru 3). |
| 4 | DC | Bekleyen taleplere ve takvime bak. | Talep doğru gün ve saatte (kurum saat dilimi), doğru hizmet ve süreyle, onay bekliyor durumunda. |
| 5 | DC | Talebin ayrıntısını **ilk kez** aç. | Hasta adı ve telefonu MF hesabıyla aynı; e-posta dolu (F3: "No email address" olmamalı); talep no `RND-…` görünür (F3); "MediFinder" kaynak etiketi ilk açılışta görünür (F3). |
| 6 | MF | "Kapat"; Sen panosuna ve "Randevular" ekranına bak. | Sen panosunda yaklaşan randevu kartı; "Randevular"da "Yaklaşan" altında hizmet, "Yanıt bekliyor", hekim ve uzmanlık, yer, tarih ve saat; takvimde gün işaretli. |
| 7 | MF (emülatör) | Aynı hekimin aynı gününü aç. | Talep edilen saat dolu (soluk). |

#### E2E-DC-06 · Hekimin onayı MF'ye dönüyor

- **Öncelik:** P0 · **İlgili:** TC-PROFIL-013, 5 Kasım F2
- **Ön koşul:** E2E-DC-05'in talebi.

| # | Yüzey | Adım | Beklenen |
|---|---|---|---|
| 1 | DC | Talebi onayla (hasta bildirim kutularını not et). | DC'de onaylı. |
| 2 | MF | "Randevular" açıkken bekle; sonra geri çıkıp yeniden gir. | Kod: liste 5 dk taze sayılır, çekerek yenileme yok. Rozetin hemen değişmemesi beklenebilir; ne zaman "Onaylandı" olduğunu kaydet. |
| 3 | MF | 5 dk sonra "Randevular"a yeniden gir. | "Onaylandı". |
| 4 | MF | Uygulamayı kapatıp aç; Sen panosuna bak. | Panoda da "Onaylandı". |
| 5 | MF + telefon | Bildirimler sekmesine, push'a ve SMS'e bak. | 1.6.7'de randevu bildirim türü yok: MF'de bildirim beklenmez (F2 açık kalır, kaydet). DC hastaya SMS gönderdiyse içeriğini kaydet. |

- **Bulgu adayı:** Hasta, onayı görmek için ekrandan çıkıp 5 dk sonra dönmek ya da uygulamayı yeniden açmak zorunda. Ürün kararı mı, sorulur (bölüm 8).

#### E2E-DC-07 · Hekimin reddi ve iptali

- **Öncelik:** P1 · **İlgili:** TC-PROFIL-013, 5 Kasım AC-10, F16, F18
- **Ön koşul:** Onay alındı. İki yeni talep (A, farklı saatler).

| # | Yüzey | Adım | Beklenen |
|---|---|---|---|
| 1 | MF | İki talep gönder (T2, T3). `RND` numaralarını yaz. | İkisi "Yanıt bekliyor". |
| 2 | DC | T2'yi reddet (DC uygulamasında red varsa; yoksa onaylamadan iptal). | — |
| 3 | DC | T3'ü onayla, sonra nedenle iptal et. | DC'de iptal; History'de neden. Haftalık sayımlar iptali saymamalı (F18). |
| 4 | MF | 5 dk sonra "Randevular"a gir. | T3 "İptal edildi". T2 "İptal edildi" ya da listeden düşer. T2 rozetsiz görünürse sunucu tanınmayan bir durum gönderiyordur (ör. `declined`): bulgu adayı (bölüm 2.3, "Rozetler"). İptal edilen yaklaşan randevunun "Yaklaşan"da mı "Geçmiş"te mi durduğunu kaydet. |
| 5 | MF | A'nın "Tarih ve saat" adımında T2 ve T3'ün saatlerine bak. | İki saat yeniden boş. |

#### E2E-DC-08 · Hekimin randevuyu taşıması

- **Öncelik:** P1 · **İlgili:** TC-PROFIL-013, 5 Kasım AC-7
- **Ön koşul:** E2E-DC-06'nın onaylı randevusu.

| # | Yüzey | Adım | Beklenen |
|---|---|---|---|
| 1 | DC | Randevuyu başka gün ve saate taşı. | DC'de yeni saat. |
| 2 | MF | 5 dk sonra "Randevular". | Kartta yeni tarih ve saat; takvim işareti yeni günde. Rozet "Onaylandı" kalır (sunucu `rescheduled` gibi başka durum gönderirse rozetsiz: bulgu adayı). |
| 3 | MF | A'nın eski ve yeni gününe bak. | Eski saat boş, yeni saat dolu. |

#### E2E-DC-09 · Randevu durumları: geldi, tamamlandı, gelinmedi

- **Öncelik:** P1 · **İlgili:** TC-PROFIL-013 (3)
- **Ön koşul:** Bugün için iki onaylı randevu (E2E-DC-14 ya da, aynı gün alınamazsa, E2E-DC-10 ile DC'de açılmış).

| # | Yüzey | Adım | Beklenen |
|---|---|---|---|
| 1 | DC | Birinci randevuyu "geldi", sonra "odada" yap. | MF'de "Onaylandı" kalır (`arrived`, `in_room`). |
| 2 | DC | Birinciyi tamamla. | MF'de "Geçmiş" altında "Tamamlandı". |
| 3 | DC | İkinciyi "gelinmedi" yap. | MF'de "Gelinmedi". |
| 4 | MF | Sen panosuna bak. | Panoda yalnız yaklaşanlar (en çok 3): tamamlanan ve gelinmeyen panoda yok. |

#### E2E-DC-10 · DC'de açılan randevu MF'de

- **Öncelik:** P2 · **İlgili:** 5 Kasım AC-5, AC-8
- **Ön koşul:** Onay alındı.

| # | Yüzey | Adım | Beklenen |
|---|---|---|---|
| 1 | DC | Create ile yarın bir saate, hasta hesabının telefonu ve adıyla randevu aç. | DC'de randevu. |
| 2 | MF | A'nın yarınki ızgarasına bak (30 sn sonra yeniden aç). | Saat dolu. |
| 3 | MF | Hastanın "Randevular"ına bak (5 dk sonra). | Beklenen bilinmiyor: DC'de açılan randevu hastanın MF listesine düşüyor mu (bölüm 8, soru 4)? Sonucu kaydet. |

#### E2E-DC-11 · Online randevu ve "Görüşmeye katıl"

- **Öncelik:** P1 · **İlgili:** TC-UZMAN-013 (2), TC-PROFIL-013 (4), rapor 6.7
- **Ön koşul:** B aktif, görüşme bağlantısı tanımlı. Onay alındı. Gerçek cihaz (telefon).

| # | Yüzey | Adım | Beklenen |
|---|---|---|---|
| 1 | MF | B'yi seç; "Tarih ve saat"te "Online"a bak, bir saat seçip talebi gönder. | Onay ve sonuç adımında görüşme türü online. |
| 2 | DC | Talebi aç ve onayla. | DC'de görüşme türü online, görüşme bağlantısı var. |
| 3 | MF | 5 dk sonra "Randevular". | Kartta yer "Online", "Onaylandı", "Görüşmeye katıl". |
| 4 | MF | "Görüşmeye katıl"a dokun. | Bağlantı tarayıcıda ya da görüşme uygulamasında açılır; açılamazsa "Görüşme bağlantısı açılamadı.". |
| 5 | MF | Klinikte randevunun kartına bak. | "Görüşmeye katıl" yok. |

### Faz 3 · Sınırlar

#### E2E-DC-12 · Aynı saat için yarış

- **Öncelik:** P1 · **İlgili:** TC-UZMAN-014 (4)
- **Ön koşul:** Emülatörde MF 1.6.7, aynı hasta hesabı. Onay alındı.

| # | Yüzey | Adım | Beklenen |
|---|---|---|---|
| 1 | MF ×2 | Telefon ve emülatörde A, aynı gün ve aynı saat. Önce telefonda "Devam et". | Telefonda onay adımı (kilit). |
| 2 | MF (emülatör) | "Devam et". | Sunucunun mesajıyla hata bildirimi (409 `slot_taken`); seçim düşer, saatler yenilenir, saat dolu. Bildirimde ham tarih listesi yok. |
| 3 | MF (telefon) | Pencereyi kapat. | Kilit bırakılır. |
| 4 | MF (emülatör) + DC | Emülatör "Tarih ve saat" adımında bir saat seçili beklerken DC'de Create ile aynı saate randevu aç; sonra emülatörde "Devam et". | 2'deki gibi hata; saat dolu görünür. |

#### E2E-DC-13 · Saat dilimi

- **Öncelik:** P2 · **İlgili:** TC-UZMAN-013 (2), rapor 6.6
- **Ön koşul:** Emülatör. Bitince saat dilimi geri alınır.

| # | Yüzey | Adım | Beklenen |
|---|---|---|---|
| 1 | Emülatör | Sistem saat dilimini İstanbul dışına al (ör. Londra). MF'yi yeniden aç. | — |
| 2 | MF | A'nın "Tarih ve saat" adımı. | "Saatler kurumun yerel saatine göre gösteriliyor."; saatler DC'deki vardiyayla aynı duvar saatinde. |
| 3 | MF + DC | (Onay alındıysa) bir talep gönder; DC'de saatine bak. MF "Randevular"daki saatine bak. | DC'deki saat, MF'de seçilen duvar saatiyle aynı; "Randevular" kurum saatinde. |

#### E2E-DC-14 · Aynı gün randevusu

- **Öncelik:** P1 · **İlgili:** 5 Kasım F1, AC-4
- **Ön koşul:** Bugün için vardiya, şu andan sonra boş saat var.

| # | Yüzey | Adım | Beklenen |
|---|---|---|---|
| 1 | MF | A'nın gün şeridinde "Bugün"e bak. | Şu andan sonraki boş saatler var; geçmiş saatler yok. |
| 2 | DC | Bugünü takvimde ve Create'te aç. | MF ile aynı boş saatler. F1: takvim "free time" gösterip Create "No available times" diyorsa bulgu sürüyor. |
| 3 | MF + DC | (Onay alındıysa) bugüne talep gönder. | DC'de bugünün takviminde bekleyen talep. |

#### E2E-DC-15 · Misafirden girişe ve talebe

- **Öncelik:** P1 · **İlgili:** TC-UZMAN-012 (7), 5 Kasım F8, rapor 6.6
- **Ön koşul:** Emülatörde temiz başlangıç, misafir.

| # | Yüzey | Adım | Beklenen |
|---|---|---|---|
| 1 | MF | Misafir olarak hekimin profilinde A'yı seç, "Randevu al". | Giriş penceresi ("Medifinder'a Hoş Geldiniz"). |
| 2 | MF | Giriş yapmadan kapat. | Randevu penceresi açılmaz; kart çalışmaya devam eder. |
| 3 | MF | Yeniden "Randevu al"; hasta hesabıyla giriş yap. | Giriş bitince randevu penceresi aynı hizmetle açılır (F8'in mobil karşılığı: seçim kaybolmamalı). Girişte profil tamamlama ekranı çıkarsa pencere yanlış ekranda açılmamalı. |
| 4 | MF + DC | (Onay alındıysa) talebi gönder. | DC'ye düşer (E2E-DC-05, 4–5). |

#### E2E-DC-16 · Kurum yöneticisinin "Takvimim"i

- **Öncelik:** P2 · **İlgili:** TC-ROL-012 (3–4), TC-UZMAN-015
- **Ön koşul:** Kurum yöneticisi hesabı. (6 Kasım'da bu hesap girişte reddedildi; önce Hesaplar sayfasındaki kaydın düzeldiği denetlenir.)

| # | Yüzey | Adım | Beklenen |
|---|---|---|---|
| 1 | MF | Kurum yöneticisi olarak İşletmem; "Takvimim". | İlk satır; dokununca DoctorCalendar giriş sayfası açılır. Hesabı yoksa uygulamadan çıkılmaz: "Henüz bir DoctorCalendar hesabınız yok.". |
| 2 | MF | Sunucuya ulaşılamazken (uçak modu) dokun. | "DoctorCalendar'a şu an ulaşılamıyor. Lütfen tekrar deneyin." ya da "DoctorCalendar açılamadı.". |
| 3 | MF (hasta) | Hekim bu kurumdaysa kurumun profilinde randevu kartına bak. | TC-UZMAN-015: "Randevu için hekim seç", hekim satırı; akış E2E-DC-05 gibi, onayda "Kurum" satırı. Hekim kurumda değilse adım atlanır. |

#### E2E-DC-17 · Web widget'ı ile mobil uygulama (isteğe bağlı)

- **Öncelik:** P2 · **İlgili:** 5 Kasım AC-8, AC-9
- **Ön koşul:** Onay alındı. Tarayıcı.

| # | Yüzey | Adım | Beklenen |
|---|---|---|---|
| 1 | Web | dev.medifinder.com'da hekimin sayfasındaki widget'tan aynı hasta hesabıyla talep gönder. | Talep no. |
| 2 | MF | A'nın o günü; 5 dk sonra "Randevular". | Saat dolu; talep "Randevular"da "Yanıt bekliyor". |
| 3 | DC | Talebe bak. | E2E-DC-05, 4–5 ile aynı alanlar; web ve mobil talepleri arasında fark (e-posta, kaynak) varsa kaydet. |

## 5. Kanıt toplama

- Her adımda MF ve DC ekran görüntüsü; dosya adı senaryo ve adım kimliğiyle başlar (`E2E-DC-05-5_dc_talep_detay.png`). İki taraf aynı dakikada çekilir.
- Her talep için `RND-…` numarası, gönderme saati, DC'ye düşme ve MF'de durum değişme saatleri (gecikme ölçümü).
- MF tarafında ekran yapısı için taze `uiautomator dump` (ARTEMIS'in yardımcı ağacı önbellekli olabilir) ya da Maestro `inspect_screen`; hata görünümlerinde `adb -s <seri> logcat -d` çıktısı.
- Klavye açıkken kaydırma yapılmaz (kayan klavye yazı yazıp mesaj gönderebilir); yazmadan önce ekran denetlenir.
- Kanıtlar `reports/<tarih>_<saat>-e2e-doctorcalendar/` altına; repoya girmez.

## 6. Sonuç tablosu (koşuda doldurulur)

| Senaryo | Sonuç (Geçti / Kısmen / Kaldı / Engelli) | Cihaz | RND | Not / bulgu |
|---|---|---|---|---|
| E2E-DC-00 | Geçti (geçici yolla) | Telefon, emülatör | — | DC → `apiv3.doctorcalendar.com` (MF test sunucusuyla aynı IP). "Takvimim" `dev.doctorcalendar.com/auth/mf` döndürüyor, Chrome'da Vercel girişine takılıyor; DC uygulamasının MF girişi yalnız kurumları sunuyor. Hekim DC uygulamasına `/auth/mf` kodu `www` bağlantısıyla verilerek girdi (2.1.1). |
| E2E-DC-01 | Kısmen | Telefon | — | 1 geçti (hekimde "Takvimim" 2. satır, kodla uyumlu; plan düzeltildi). 2 geçti (`dev.doctorcalendar.com/auth/mf`, Chrome). 3 Engelli (Vercel girişi); DC uygulamasına kodla girildi, ek şifre sorulmadı. 4 geçti (Chrome'dan geri tuşuyla İşletmem açık; uygulama ikonuyla dönünce ana sayfa açıldı). 5 geçti (iki hızlı dokunuş, tek intent). 6 geçti: kullanılmış kod DC uygulamasında "Bağlantının süresi doldu – Bu giriş bağlantısı kullanılmış ya da süresi dolmuş." |
| E2E-DC-02 | Kısmen | Telefon (DC hekim, MF hasta), emülatör (MF misafir) | — | 1 geçti (Paz, Pzt, Sal 09:00–18:00 her hafta; Müsaitlik'e yansıdı). 2 kısmen (A = "Muayene" 500 TRY; B online DC uygulamasından kurulamıyor; çeviri adları silindi, bulgu adayı). 3 geçti: kart vardiyadan ~10–11 dk sonra çıktı, satırlar DC ile aynı, en erken 8 Kasım (misafir ve hasta). 4 geçti: seçimsiz "Randevu al" pasif; seçince pencere "Adım 2 / 3 · Tarih ve saat", "Ayça Ka". 5 geçti: Paz/Pzt/Sal etkin, Çar–Cum pasif; bugün 15:30–17:30, Pzt ve Sal 18'er saat, API ve DC vardiyasıyla aynı; saat dilimi notu var. 6 geçti (hekimin kendi profilinde kart yok). Fiyatın onay adımında görünmesi Faz 2'de (kilit gerekir). |
| E2E-DC-03 | Geçti | Telefon (DC hekim, MF hasta) | — | Vardiya ve hizmet değişiklikleri MF'ye yansıdı; son vardiya silinince kart ≈15 dk sonra kalktı, geri alınınca ≈12 dk sonra döndü (profil `bookable` gecikmesi, bulgu adayı). Eşli hizmetler pencerede İngilizce adla (bulgu adayı). Değişiklikler geri alındı. |
| E2E-DC-04 | Geçti | Telefon (MF 251), DC | — | Sayaç "4:58 boyunca ayrıldı"; DC Oluştur saat listesinde kilitli saat yok (DC takvim kilidi göstermiyor); süre dolunca "Tarih ve saat"e dönüş ve seçim düşüyor (uyarı metni yakalanmadı); "Geri" ve kapatma kilidi 3–4 sn içinde bırakıyor. Önce hasta telefonu doğrulandı (kurgusal ABD no, dev OTP). |
| E2E-DC-05 | Kısmen | Telefon, DC | RND-21861262 | 1, 2, 4, 6 geçti; 3 (SMS) kontrol edilemedi (kurgu no). 5 kısmen: ad, telefon, e-posta doğru; **RND ve "MediFinder" kaynak etiketi DC ayrıntısında yok** (F3 sürüyor). DC saati cihaz diliminde 08:30 (MF 10:00). MF kartında yer "Ayça Ka, İzmir, Türkiye" (hasta konumu da klinik konumu da İzmir; kaynak belirsiz, bkz. soru 11). 7 API ile doğrulandı (emülatör misafir). |
| E2E-DC-06 | Geçti | Telefon, DC | RND-21861262 | Onay 22:51:55; MF "Onaylandı" 22:56:14 (liste 5 dk taze); push "Randevunuz onaylandı" anında geldi (plan beklemiyordu); push ile liste 4 dk çelişti. DC onayda hasta bildirim seçeneği sormuyor. |
| E2E-DC-07 | Kısmen | Telefon, DC | RND-27228327, RND-02893519 | DC'de reddet yok (bekleyeni iptal = "Randevu talebiniz kabul edilmedi" push'u), iptalde neden alanı yok. Saatler boşaldı (5 geçti). **İptal edilen T2 ve T3 saatleri geçene kadar MF "Randevular"da hiç görünmedi**; saatleri geçince "Geçmiş"te "İptal edildi" olarak çıktı (T2 için de "Kabul edilmedi" değil "İptal edildi"). |
| E2E-DC-08 | Engelli | — | — | DC mobil uygulamasında taşıma yok; web paneli Vercel girişine takılı. |
| E2E-DC-09 | Engelli | — | — | DC mobilde geldi/odada/tamamlandı/gelinmedi yok; web paneli gerekiyor. |
| E2E-DC-10 | Geçti | Telefon, DC | — (DC kaynaklı) | DC randevusu doğrudan onaylı; MF ızgarasında saat dolu; hastanın MF "Randevular"ına "Onaylandı" olarak düşüyor. |
| E2E-DC-11 | Engelli | — | — | Online hizmet DC uygulamasından kurulamıyor. |
| E2E-DC-12 | Geçti | Telefon, emulator-5556 (MF 251 ×2), DC | — | 1–4 geçti; 1–3 MF 251 ile iki cihazda tekrarlandı (ilk koşu emülatörde MF 250 ile). 409 sonrası hata bildirimi, seçim düştü, saat soluk; telefon pencereyi kapatınca kilit API'de hemen bırakıldı. Gözlem: istemci saatleri kısa süre önbellekte tutuyor (aynı pencerede gün değiştirmek ya da 2 sn içinde yeniden açmak yenilemiyor). |
| E2E-DC-13 | Kısmen | Telefon; emulator-5556 (Londra) | RND-21861262, RND-05982344 | MF her yerde kurum saatinde: Londra saat diliminde de ızgara, sonuç ve Randevular 17:00 (1–2 geçti). **DC aynı talebi cihaz saatinde gösteriyor** (17:00 Kabul → 15:30; DC 1.0.2'de de sürüyor) (3 kaldı). DC ana sayfa sayaç çelişkisi ve kart takvimi "bugün" gözlemleri 8 Kasım koşusundan. |
| E2E-DC-14 | Kısmen | Telefon, DC | RND-21861262 | Kabul'de 9 Kasım "Bugün": geçmiş saat yok, boş saatler DC Oluştur listesiyle aynı (F1 görülmedi), bugüne talep DC takviminde. 8 Kasım 13:09 Kabul'da ilk saat 15:30 (≈2 sa önceden bildirim, soru 2). DC'nin "bugün"ü cihaz tarihi olduğu için DC tarafında "bugün" ayrımı yapılamadı. |
| E2E-DC-15 | Geçti | emulator-5556 (MF 251), emulator-5554 (MF 250), DC | RND-94320978 | 1–3 MF 251'de geçti (giriş penceresi; girişsiz kapatınca pencere açılmıyor, seçim korunuyor; girişten sonra pencere aynı hizmet ve günle 2. adımda açılıyor). 4: RND-94320978 (MF 250) DC'de "Onay bekliyor" (saat cihaz saatiyle). |
| E2E-DC-16 | Kısmen | emulator-5556 (kurum profili), telefon (hasta) | — | 1: "Takvimim" kurum profilinde ilk satır, dokununca `dev.doctorcalendar.com/auth/mf` Chrome'da açılıyor (Vercel engeli test ortamına özgü, soru 6). 2: uçak modunda uygulamanın genel "İnternet bağlantısı yok" ekranı çıkıyor; "Takvimim"e özgü hata sınanamadı. 3 geçti: kurum profilinde hekim seçimi ve onayda "Kurum" satırı. Hekim olmayan ayrı kurum yöneticisi hesabıyla denenmedi. |
| E2E-DC-17 | Koşulmadı | — | — | İsteğe bağlı. |
| TC-UZMAN-014 adım 5 | Engelli | — | — | Telefonu doğrulanmamış ikinci hasta hesabı yok |

## 7. Temizlik

- Açılan bütün randevular DC'de hasta bildirim kutuları kapalı iptal edilir; `RND` listesi bölüm 6'da kalır.
- Hekimin vardiyaları ve A, B hizmetleri sonraki koşular için bırakılır; burada listelenir: vardiya Paz, Pzt, Sal 09:00–18:00 her hafta, lokasyon "Ayca Pazartesi Test" (2026-11-08); "Muayene" taban ücret 500 TRY (öncesi ücretsiz; çeviri adları DC düzenlemesinde silindi, geri yüklenmesi ekipten istenir).
- Emülatörün saat dilimi İstanbul'a geri alınır; misafir senaryosundan sonra emülatördeki oturum kapatılır.
- 9 Kasım 09:18 durumu: RND-94320978 DC'den iptal edildi; E2E-DC-12'nin telefon kilidi pencere kapatılınca bırakıldı. API `taken` (9–10 Kasım) boş. Emülatörde hasta oturumu açık bırakıldı (kapatmak kullanıcıya kalır; yeniden giriş için şifre gerekir).
- 9 Kasım 10:13 durumu: RND-05982344 DC'den iptal edildi, `taken` boş. Testler artık **emulator-5556 (MF_QA_Play)** üzerinde: MF 251 ve DC 1.0.2 Play'den, hasta oturumu açık, bildirim izni yok, saat dilimi İstanbul. emulator-5554'te (MF_QA_Pixel) Play paketleri lisans kontrolüne takıldığı için iki uygulama da açılmıyor; eski debug build'e dönülmesi ya da AVD'nin kapatılması kullanıcının kararı.

## 8. Geliştiriciye sorular

1. Test sunucusu (apiv3) hangi DoctorCalendar ortamına bağlı? O ortama bağlı bir DC Android paketi var mı? (Play'deki 1.0.2 yalnız `www.doctorcalendar.com`'u açıyor.)
2. Bir hekimin profilinde randevu kartının çıkması (`calendar.bookable`) için hangi koşullar gerekiyor: vardiya, aktif hizmet, MF hizmet eşlemesi (`mf_service_slug`), başka? Aynı gün için en erken saat neye göre belirleniyor? 8 Kasım 13:09 Kabul'da ilk boş saat 15:30 geldi (≈2 sa en az önceden bildirim); bu süre DC'de nereden ayarlanıyor?
3. DC'de reddedilen ya da taşınan talep MF'ye hangi `status` ile geliyor? Uygulama yalnız `pending`, `confirmed`, `arrived`, `in_room`, `completed`, `cancelled`, `no_show` tanıyor; başkası rozetsiz görünür.
4. DC'de hekimin açtığı randevu, telefonu eşleşen hastanın MF "Randevular"ına düşmeli mi?
5. Onay, red, taşıma ve iptalde hastaya MF push'u ya da SMS'i gidecek mi? 1.6.7'de randevu bildirim türü yok ve "Randevular" 5 dk taze sayılıyor; hasta onayı nasıl öğrenecek?
6. Test ortamında "Takvimim" `dev.doctorcalendar.com/auth/mf?code=…` döndürüyor ve bu adres Vercel girişine (SSO) takılıyor; DC uygulaması da `dev` host'unu açmıyor. Test için Vercel koruması kaldırılabilir mi ya da paylaşılabilir bir atlama bağlantısı verilebilir mi? Hekim test sırasında DC uygulamasına hangi yolla girmeli? (2026-11-08 görüldü) Ayrıca DC uygulamasındaki "MediFinder ile giriş yap" hem hekim hem kurum yöneticisi olan hesapta yalnız kurumları ("Bir kurum seç") sunuyor; hekim kendi takvimine bu ekrandan nasıl girmeli?
7. Sonuç ekranındaki "Talep detaylarını telefon numaranıza gönderdik." satırı her talepte SMS gittiği anlamına mı geliyor? (`report.md` 7, soru 3)
8. `/practitioner/booking/appointments/` canlıya ne zaman açılacak? (`report.md` 7, soru 1)
9. DC mobil uygulaması randevu saatlerini cihazın saat diliminde gösteriyor (cihaz İstanbul iken Kabul kurumunun 10:00 randevusu 08:30). Kurum saat dilimi mi gösterilmeli? Ana sayfadaki "Bugün" sayacı ile listenin farklı günleri saydığı görüldü. (2026-11-08)
10. İptal edilen ya da kabul edilmeyen talepler MF "Randevular"dan tamamen düşüyor. Hastanın "İptal edildi" rozetli kaydı görmesi beklenmiyor mu?
11. MF randevu kartındaki yer satırı "Ayça Ka, İzmir, Türkiye" sunucudan geliyor (`practice_name` + `address`). Sunucu bu randevu için neden klinik adı ("Ayca Pazartesi Test") yerine hekim adını, hekim profilindeki Bamyan yerine İzmir'i gönderiyor? (Hasta profilinin konumu da İzmir.)
12. DC mobilde taşıma ve geldi/tamamlandı/gelinmedi işlemleri yok; iptalde neden alanı ve "hastaya bildirme" seçeneği yok. Bunlar yalnız web panelinde mi?
13. Onay push'u anında geliyor ama "Randevular" listesi 5 dk eski durumu gösteriyor; push'a dokununca ya da push gelince liste yenilenmeli mi?

- **Linear (9 Kasım 14:36, tester talimatıyla, Todo, atanmamış):** DOC-706 Bildirim Detayı'nda bildirim zamanı kurum saatiyle (Asia/Kabul) gösteriliyor; 14:27 İstanbul'da gelen 24 Kasım 09:00 talebinin bildirimi "15:57" yazıyor. DOC-655 ile ilişkilendirildi. DC 1.0.2 (18) DOC retest raporu: `doc-retest-b18.html`, yorum taslakları `doc-retest-b18-yorumlar.md`.

- **DOC retest, DC 1.0.2 (18), 9 Kasım 15:30:** DOC-639 "Geldi" randevudan ~60 dk önce açılıyor (15:05'te yok, 15:12'de var; 17:40 Kabul), randevu sonrası sınır yok (10:00 randevusunda 6,5 sa sonra var). Merve'nin 17 DOC işi: 13 düzeldi, DOC-544 tasarım kararı (değişmedi), DOC-526/527/528 test edilemedi (Roller ve Yetkiler ekranı test hekim hesaplarında yok). Bulgu adayı: Ayarlar > Dil penceresinde seçim sonrası seçili düğmenin yazısı kayboluyor. Rapor `doc-retest-b18-merve.html`, yorumlar `doc-retest-b18-merve-yorumlar.md`.

### DC 1.0.2 (20) ilk koşu (2026-11-11 17:30–17:45, emulator-5556 MF_QA_Play, hesap Ayça Ka)

- **Ortam:** DC 1.0.2 (20) Play internal test'ten (base.apk SHA-256 telefonla aynı). DC girişi `Takvimim` tek kullanımlık koduyla: kod emulator-5554'teki MF (254, Ayça Ka) oturumundan alındı, 5556'daki DC'ye `www.doctorcalendar.com/auth/mf` bağlantısıyla soğuk başlatmada verildi. emulator-5554'e adb ile kurulan DC 20 Play lisans kontrolüne takılıyor ("Something went wrong… Google Play"); o imajda Google hesabı yok. Paket farkı: `dc-1.0.2-20-diff.md`.
- **Giriş sonrası:** "Merhaba, Ayça Ka"; ana sayfada yeni "MediFinder · Bugün gelen 0" kartı. Klinik seçicide yalnız "Ayca Pazartesi Test" var; hekimin kendi takvimi seçenek değil (8 Kasım'da telefonda "Ayça Ka · Göz Hastalıkları" açılmıştı; soru 6 ile ilgili). Seçim değiştirilmedi.
- **Ayarlar > Medifinder:** "Bağlı" rozeti, "Hesabınız MediFinder'a bağlı…". Menü adı "Medifinder" (marka yazımı "MediFinder" değil; ekran içinde "MediFinder").
- **Profil birleştirme (bulgu adayı):** "1 alan farklı" → "Farkları gör": alan "Diller"; **önerilen ve seçili gelen değer DoctorCalendar'ın boş değeri** ("DoctorCalendar:" yanında hiçbir şey yok, `(boş)` etiketi de kullanılmıyor), karşısında MF'nin 14 dili. "Birleştir"e basılırsa MF'deki dil listesinin boşalması beklenir; basılmadı, "İptal Et". MF değeri satırı üçüncü satırda kesiliyor (metin taşması). Profil ekranından kaydettikten sonra fark kalmadı ve kart kayboldu; bu hesapta artık yeniden üretilemiyor.
- **Profil ve kanallar:** fotoğraf ve 14 dil MF'den geliyor (API `languages` 14 öğe, `biography` null ile tutarlı). Biyografiye "QA test bio DC 20" yazılıp kaydedildi → "Profil kaydedildi" (yerel uyarı, düğme "OK" İngilizce) → MF API `biography` hemen aynı metin ✓. Silinip kaydedildi → API `""` ✓ (eski değer `null` idi).
- **Kanallar:** tür listesi Telefon, WhatsApp, E-posta, Web sitesi, Instagram, Facebook, LinkedIn, YouTube, TikTok, X (Twitter), Telegram, Acil telefon. Boş değerle "Ekle" sessizce hiçbir şey yapmıyor (uyarı yok). Web sitesi `https://example.com` eklendi, satır "Web sitesi" etiketiyle göründü; satıra dokunmak doğrudan "Kanal silinsin mi? Web sitesi · https://example.com" açıyor (düzenleme yok), "SİL" → "Kanal eklenmemiş" ✓. MF herkese açık API'de `channels: {is_locked: true}`; kanalın MF'ye geçişi bu uçtan görülemedi.
- **Değerlendirmeler (bulgu adayı):** özet "4.5 · 1 Değerlendirme", beş yıldızın beşi dolu; 5–1 dağılımının hepsi 0; varsayılan filtre "4.0+ puan" ile liste "Henüz değerlendirme yok". MF API: `rating.overall 4.5, user_count 1`, `review_count 1`. Yani yorum özette sayılıyor ama listede ve dağılımda yok. "4.0+ puan" filtresine dokununca menü açılmıyor. Yorum görünmediği için "Bildir" akışı sınanamadı.
- **Ayarlar araması:** "Ekip", "Rol", "Klinik", "Davet" → "Ayar bulunamadı" ("Klinik ve bağlantılar" bölüm adı aranmıyor). Bu bağlamda Roller/ekip ekranı yok; **klinik bağlama, sahiplik devri, takvim açma sınanamadı** (kurum yöneticisi/sahibi DC hesabı gerekiyor).
- **Randevu formu (Takvim > +):** sekmeler Randevu, Görüşme, Etkinlik, Not. Randevu sekmesinde, daha saat seçilmeden kırmızı "Hastalar en erken 2 s sonrasına randevu alabilir; panelden bu kuralın dışında randevu veriyorsunuz." ("2 s" kısaltması belirsiz; uyarı bugün tarihinde saat seçilmeden çıkıyor, ileri tarihte davranış sınanmadı). "Başlık (isteğe bağlı)" alanı "Boş bırakılırsa hasta adı ve hizmet" ipucuyla var. Doktor alanı **"Uzm. Dr. Ayça Katest"** (hesap adı her yerde "Ayça Ka"; isim uyuşmazlığı adayı). "Hastaya SMS gönder" varsayılan işaretli, "Hastaya e-posta gönder" işaretsiz. Katılımcılar ve "Yalnızca ben görebilirim" Randevu ve Etkinlik sekmelerinde görünmüyor (tek üyeli bağlam olabilir). Form kaydedilmedi.
- **Sınanmadı (karar bekliyor):** iptalde "haber ver / verme" seçimi (hasta talebi + iptal gerekiyor, SMS/e-posta gidebilir), klinik bağlama ve davet (yönetici hesabı gerekiyor), takipler kartı, doktor notu.

### DC 1.0.2 (20) iptal ve hastaya haber verme (2026-11-12 10:39–10:52)

- **Cihazlar:** hasta = telefon R5GL65T2LKF, MF 1.6.7 (256), hasta "Ayca Ka" (@ayca-kahasta, Hesaplar > test > hasta; giriş tester tarafından), bildirim izni açık; hekim = emulator-5556, DC 1.0.2 (20), Ayça Ka. (emulator-5556'daki MF'de Ayça Kayacalı açık; telefonu doğrulanmadığı için onay adımında "Talebi gönder" pasifti, talep oradan gönderilmedi.)
- **Talep 1 · RND-72372087:** 15 Kasım 10:00 Muayene (10:42), onay adımında "+1 201 *** ** 23 · doğrulanmış", 4:48 kilit, "Randevu talebiniz iletildi · Yanıt bekliyor". DC Randevular'da "Onay bekliyor", kaynak "MediFinder"; ayrıntıda hasta e-postası, "Kaynak: MediFinder", "Talep numarası RND-72372087" (F3 eksikleri giderilmiş ✓). "Randevuyu onayla" (10:44) → hasta Randevular'da "Onaylandı" ✓. "Randevuyu iptal et" → yeni pencere "Randevu iptal edilsin mi? · Hastaya iptal mesajı gönderilsin mi?" (İptal et, haber verme / İptal et ve hastaya haber ver / Vazgeç) → **haber ver** (10:45:59) → "Randevu iptal edildi · Hastaya iptal mesajı gönderildi." ✓. Müsaitlik API'de 10:00 (05:30Z) yeniden boş ✓.
- **Talep 2 · RND-23838892:** 15 Kasım 10:30 (10:49), onaylandı, **haber verme** ile iptal (10:50) → "Hastaya mesaj gönderilmedi." ✓. 10:30 (06:00Z) yeniden boş ✓. DC listesinde ilk randevu "İptal", sayaç "1 randevu" (iptal edilen sayılmıyor; F18 düzelmiş görünüyor).
- **Hasta tarafı · uygulama içi bildirimler (bulgu adayı):** Gelen Kutusu > Bildirimler'de dört kayıt: 10:00 "Randevunuz onaylandı", 10:00 "Randevunuz iptal edildi", 10:30 "Randevunuz onaylandı", **10:30 "Randevunuz iptal edildi"**. Yani "İptal et, haber verme" seçilen randevu için de hastaya MF içinde iptal bildirimi düşüyor. Seçeneğin yalnız SMS/e-postayı mı yoksa tüm bildirimleri mi kapsadığı ekipçe netleşmeli (geliştiriciye soru).
- **Hasta tarafı · push (yeniden sınandı, 10:56–11:05):** ilk turda push gelmemesinin sebebi MF'nin telefonda önde açık olmasıydı (öndeyken sistem bildirimi gösterilmiyor; kayıtlar uygulama içi Bildirimler'e düşüyor). MF kapatılıp açıldı, talep gönderildikten sonra arka plana alındı: RND-13136938 (11:00) onay push'u ~4 sn'de "Randevunuz onaylandı · Uzm. Dr. Ayça Katest · 15.11.2026 11:00", "haber ver" ile iptal push'u anında "Randevunuz iptal edildi · …11:00" ✓. Grup özeti İngilizce: "MediFinder · 11 new messages".
- **"Haber verme" push'u da gönderiyor (bulgu adayı, iki kez görüldü):** 15 Kasım 11:30 talebi (11:02 gönderildi, talep no not edilmedi) onaylandı, **"İptal et, haber verme"** ile iptal edildi ("Hastaya mesaj gönderilmedi.") → hastanın telefonuna ~7 sn sonra **"Randevunuz iptal edildi · Uzm. Dr. Ayça Katest · 15.11.2026 11:30"** push'u geldi; uygulama içi Bildirimler'de de var. Seçenek push'u ve MF bildirimini durdurmuyor; yalnız SMS/e-postayı mı kapsıyor, ekip netleştirmeli.
- **Hasta tarafı · Randevular listesi (soru 13 yeniden görüldü):** iptalden ~3 dk sonra "Tümünü gör" dahil 10:00 randevusu "Onaylandı"; ~6 dk sonra listeden düştü. Aynı anda 10:30 randevusu (onaylanıp iptal edilmiş) **"Yanıt bekliyor"** görünüyor.
- **Hasta tarafı · metin:** randevu kartı başlıkları İngilizce: "Consultation" (Muayene), "Follow-up" (Kontrol); hizmet API'si (`/practitioner/ayca-ka/booking/services/`) adları İngilizce döndürüyor, profil kartında Türkçe. Hekim adı hastaya da "Uzm. Dr. Ayça Katest" (bildirim metinlerinde de) gidiyor; MF profil adı "Ayça Ka" (isim uyuşmazlığı adayı).
- **Diğer:** DC "Randevular" sekmesinin ekran başlığı "Hastalar". DC durum geçmişinde iki iptal aynı ("Randevu iptal edildi · Ayça Ka"); hastaya haber verilip verilmediği kayıtta yok. MF aramasında Ayça Ka "Bamyan, Afganistan", profilde ve randevu kartında "İzmir, Türkiye".
- **Temizlik:** dört randevu (10:00, 10:30, 11:00, 11:30) iptal, 15 Kasım saatleri boş (API 18 boş saat). Telefonda MF hasta hesabı açık; Sevenwright yeniden önde. DC listesi yeni talebi kendiliğinden göstermedi; gün değiştirince geldi.

### DC ↔ MF profil eşitlemesi (2026-11-12 11:40–11:49)

- **Cihazlar:** MF hekim = emulator-5554, MF 1.6.7 (254), Ayça Ka (kayacaliayca@gmail.com, @ayca-ka); DC = emulator-5556, DC 1.0.2 (20), Ayça Ka. Kontrol: MF API `/api/profile/ayca-ka/`.
- **Başlangıç:** biyografi `""`, 14 dil, kanallar `is_locked`, profil konumu "İzmir, Türkiye". MF › Ayarlar › Hesap bilgileri'nde hesap konumu **"Bamyan, Afganistan"** (aramada görünen konum bu; profil kartı "İzmir").
- **Fotoğraf (MF → DC) ✓:** avatar bugün (10:41 sonrası, test dışında) "GAME OVER" görseline değişmiş; API, MF ve DC aynı görseli gösteriyor.
- **DC → MF ✓:** DC'de biyografi "QA DC-MF bio 12 Kasim" + Sırpça çıkarıldı → kaydet (11:43:44) → API anında bio + 13 dil. MF uygulamasında profil önizleme ve Hakkında **eski kaldı** (Sırpça, bio yok); MF kapatılıp açılınca güncel ("Ayça Ka Hakkında · QA DC-MF bio 12 Kasim · 13 dil"). MF kendi profilini oturum boyunca önbellekten gösteriyor.
- **MF → DC ✓:** MF › Ayarlar › Bilgilerim › Biyografi "… MF-DC duzenleme" (11:45:28) → API anında; DC'de açık Profil ekranı eski metni gösterdi, ekrandan çıkıp girince güncel geldi.
- **Çakışma, ezilen değişiklik (bulgu adayı · yüksek):** DC Profil ekranı açıkken (biyografi "… MF-DC duzenleme") MF'den biyografi "… MF-DC duzenleme **v2**" yapıldı (API'de v2). Ardından DC'deki açık ekranda yalnız "Romence" silinip "Profili kaydet" → **"Profil kaydedildi"**, uyarı yok. API: biyografi yeniden "… MF-DC duzenleme" (**v2 kayboldu**), 12 dil. DC kaydı ekrandaki bütün profili gönderiyor; yeni sürümdeki "Siz düzenlerken başka biri bu kaydı değiştirdi…" koruması bu akışta çalışmadı. Kanıt: `dc-1.0.2-20-test/cakisma-*.jpg`.
- **Küçük:** DC Profil ekranında yazıp kaydetmeden geri çıkınca "kaydedilmemiş değişiklik" uyarısı yok, metin kayboluyor.
- **Geri alma:** DC'den Romence ve Sırpça eklendi, biyografi silindi, kaydedildi → API biyografi `""`, 14 dil başlangıçla birebir aynı.
- **Kanallar DC → MF ✓ (11:55):** DC'den Web sitesi `https://example.com/qa-ayca` eklendi → MF API'de hemen `channels.website` (herkese açık uçta maskeli `https://*******.com/*******`). MF › Profesyonel bilgiler › İletişim bilgileri ilk açılışta "Henüz iletişim bilgisi eklemedin" (önbellek), MF yeniden başlatılınca "Web sitesi · https://example.com/qa-ayca". Başka kullanıcı (emulator-5556 MF, Ayça Kayacalı) Ayça Ka profilinde "İletişim" › "Siteyi ziyaret et" gördü.
- **Kanallar MF → DC ✓ (11:59):** MF İletişim bilgileri'nde çöp kutusu → **onay sorulmadan** hemen silindi (DC'de silme onay penceresi var), API'den kalktı. DC'deki açık Profil ekranı uygulama öne gelince kanalı kendiliğinden kaldırdı ("Kanal eklenmemiş"): kanal listesi yenileniyor, biyografi/dil formu yenilenmiyor (çakışmanın kaynağı).
- **Başka kullanıcı görünümü ✓ (12:01):** DC'den biyografi "QA hasta gorunumu testi" → başka kullanıcının MF'sinde (uygulama yeniden açılınca) "Ayça Ka Hakkında · QA hasta gorunumu testi · 14 dil".
- **Telefon:** kilit ekranında kalıp kararıyor; hasta görünümü telefon yerine emulator-5556'daki MF'den kontrol edildi.
- **Son durum (12:02):** API biyografi `""`, 14 dil başlangıçla aynı, kanal yok.
- **Çakışma tekrarı, tester izledi (12:05–12:10) → 2/2:** DC'de biyografi "Tekrar A" kaydedildi, ekran açık bırakıldı. MF (yeniden açılarak) › Bilgilerim › Biyografi "Tekrar B" → API "Tekrar B". DC öne getirildi (ekran yenilenmedi, çıkılıp girilmedi): biyografi hâlâ "Tekrar A". Yalnız Romence silindi → "Profil kaydedildi" (12:08:37) → API "Tekrar A", 13 dil; MF Bilgilerim'de de "Tekrar A". Not: ekrandan çıkıp yeniden girilince DC güncel biyografiyi getiriyor; hata ekran açık kalıp başka alan değiştirilince oluşuyor. Geri alındı: biyografi `""`, 14 dil.
- **Karşılaştırma (yenilenmiş ekran, 12:10–12:12):** DC "Kontrol A" kaydedildi → MF "Kontrol B" (API "Kontrol B") → DC'de geri ok ile çıkıp "Profil ve kanallar"a yeniden girildi → ekran "Kontrol B" gösterdi → yalnız Romence silinip kaydedildi → API "Kontrol B" korundu, 13 dil ✓. Hata yalnız ekran yenilenmeden kaydedildiğinde oluşuyor. Geri alındı: biyografi `""`, 14 dil.

### Hekim adı "Ayça Katest" yeniden tespit (2026-11-12 12:20)

- **MF:** API `/api/profile/ayca-ka/` name "Ayça Ka" (first "Ayça", last "Ka"), `calendar.places[0].name` "Ayça Ka". MF › Bilgilerim › Ad soyad "Ayça Ka".
- **DC kullanıcı profili:** Ayarlar › Profili düzenle › Görünen Ad "Dr · Ayça Ka", klinik "Ayça Ka".
- **"Katest" görünen yerler:** randevu müsaitlik API'si `owners[0].display_name` "Uzm. Dr. Ayça Katest" (mf_profile_id mf-11692); DC › Çalışma Saatleri doktor satırı; DC randevu formu ve randevu ayrıntısı "Doktor"; hasta MF › Randevular kartı; hasta uygulama içi bildirimleri ve push metinleri ("Randevunuz onaylandı/iptal edildi · Uzm. Dr. Ayça Katest · …"). Unvan da farklı: DC profilinde "Dr", bu yerlerde "Uzm. Dr.".
- Kanıt: `dc-1.0.2-20-test/isim-*.jpg`, `hasta-liste-onaylandi.jpg`, `hasta-bildirimler.jpg`.

### Hasta Randevular listesi iptal sonrası (yeniden test, 2026-11-12 12:41–12:52)

- **Cihazlar:** hasta = telefon, MF 1.6.7 (256), Ayca Ka; DC = emulator-5556. Maestro telefon bağlantısı düştüğü için telefonda adımlar adb + uiautomator ile yürütüldü.
- **RND-42991907** 15 Kasım 12:00 Muayene (12:41:07) → DC onay (12:42:14) → hasta (MF yeniden açılarak) Sen kartı ve "Tümünü gör": **Onaylandı** → DC "İptal et ve hastaya haber ver" (12:43:55) → API'de 12:00 hemen boş.
- **İzleme (MF açık, Ana Sayfa › Sen arası geçilerek):** t+0 (12:44:26) Sen kartı Onaylandı / Tümünü gör Onaylandı; t+1 dk Onaylandı / Onaylandı; t+3 dk Onaylandı / Onaylandı; t+5 dk (12:49:25) Sen kartı **Onaylandı** / Tümünü gör kart yok; t+7 dk (12:51:25) ikisinde de kart yok; MF yeniden açılınca (12:52) kart yok.
- **Sonuç:** iptal edilen randevu ~5 dk "Tümünü gör"de, ~5–7 dk Sen kartında "Onaylandı" görünmeye devam ediyor; sonra "İptal edildi" yerine listeden tamamen düşüyor (MF-5777: saati gelmemiş iptal hiçbir bölümde görünmüyor). "Geçmiş"te yalnız saati geçmiş iptaller "İptal edildi" ile var. Takvimde 15 Kasım işareti iptalden 3 dk sonra hâlâ duruyordu.
- **Yan bulgu:** DC Randevular 15 Kasım listesinde iki ayrı "10:00 · İptal" satırı görünüyor (bu sabah 10:00'a tek talep açıldı); ayrıca bakılacak.
- **DOC-869 değişti:** 12:54'te randevu API'si `display_name` "Ayça Ka", DC › Çalışma Saatleri "Ayça Ka" (unvan yok). 12:21'de ikisi de "Uzm. Dr. Ayça Katest" idi. Hasta Randevular listesindeki 24 Kasım kartında da "Ayça Ka · Göz Hastalıkları". Unvanın tamamen düşmesi ayrıca doğrulanmalı.

### DOC-706 ve DOC-639 retest (DC 1.0.2 (20), emulator-5556, 2026-11-12 13:01–13:06 İstanbul)

- **Saat dilimleri:** cihaz Europe/Istanbul, takvim Asia/Kabul (+1:30).
- **DOC-706 ✓ düzeldi:** RND-42991907 talebi 12:41 İstanbul'da geldi. Bildirimler › "Randevu iptal edildi … 15 Kasım 2026 12:00" › Bildirim Detayı: zaman "12 Kasım 2026, 12:41" (cihaz saati; Kabul'a göre 14:11 olurdu). "Tarih 15 Kasım · 12:00" kurum saatinde. Yan gözlem: bildirim başlığı güncel durumu ("Randevu iptal edildi") gösteriyor ama metin hâlâ "…randevusu aldı." diyor.
- **DOC-639 kısmen:**
  - İleri tarih: 24 Kasım 09:00 onaylı (12 gün sonra) kart menüsünde yalnız "İptal et"; "Geldi" yok ✓.
  - Yakın saat: DC'den bugün 15:00 Kabul (RND-14386852, SMS/e-posta kapalı) oluşturuldu; 14:36 Kabul'da (24 dk önce) menüde "Geldi olarak işaretle" var, işaretlenince kart "Geldi" ✓.
  - Geçmiş: 10 Kasım 20:00 onaylı (≈42 sa önce) kart menüsünde hâlâ "Geldi olarak işaretle" ve "Gelmedi olarak işaretle" var ✗ (kabul kriteri "randevudan önce ve sonra 30–60 dk"). İşaretlenmedi.
  - Randevu ayrıntı ekranında durum eylemi yok; durum yalnız kart menüsünden değişiyor. Sunucu tarafı kural doğrulanmadı.
- **Temizlik:** RND-14386852 (bugün 15:00) "Geldi" durumunda bırakıldı.
