# Bildirimler, derin bağlantılar ve gerçek cihaz kontrolleri

Kimlik öneki: `TC-BILDIRIM`. Gerçek cihaz isteyen kontroller: push bildirimleri ve dokununca açılan ekran, bildirimle kimlik değişimi, universal link (https bağlantılarının uygulamayı açması), ilk açılıştaki bildirim izni, eski sürümün üzerine güncelleme, bağlantı yok katmanı. Ayrıca uygulama içi "Bildirimler" sekmesi, soğuk açılışta bağlantı kuyruğu, misafirken bağlantılar, eski biçimli bildirimler ve zorunlu güncelleme kapısı. Okuma kuralları: `README.md`.

Tırnak içindeki metinler Türkçe arayüzden (`src/i18n/tr.json`, `9ad24e77`), yönlendirme kuralları `src/utils/deeplink.ts`, `src/constants/share.ts`, `src/utils/notificationRouting.ts`, `src/utils/notificationIdentity.ts` ve `src/services/api/notification/` kodundan alındı.

## Senaryo listesi

| Kimlik | Başlık | Öncelik | Otomasyon |
|---|---|---|---|
| TC-BILDIRIM-001 | "Bildirimler" sekmesi: liste, bölümler, dokununca hedef ve okundu | P1 | kısmen |
| TC-BILDIRIM-002 | "Bildirimler": kaydırma, seçim modu ve toplu "Okundu" | P2 | engelli: test verisi |
| TC-BILDIRIM-003 | Bildirim izni hatırlatması: her 5. soğuk açılışta "Hiçbir şeyi kaçırmayın" | P2 | yazılabilir |
| TC-BILDIRIM-004 | Push: mesaj bildirimine dokununca sohbet açılır | P1 | engelli: gerçek cihaz, test hesabı |
| TC-BILDIRIM-005 | Push: kurum ya da kişisel olayda aktif kimlik değişir | P1 | engelli: gerçek cihaz, test verisi |
| TC-BILDIRIM-006 | Soğuk açılışta bağlantı kuyruğu: oturumsuz ilk açılışta gönderi bağlantısı | P1 | otomatik |
| TC-BILDIRIM-007 | Gerçek cihazda https bağlantıları uygulamayı açar | P1 | engelli: gerçek cihaz |
| TC-BILDIRIM-008 | Misafirken ve tanınmayan şema bağlantıları | P2 | yazılabilir |
| TC-BILDIRIM-009 | Zorunlu güncelleme kapısı | P1 | engelli: test verisi |
| TC-BILDIRIM-010 | Bağlantı yok katmanı: "İnternet bağlantısı yok" ve geri gelince kaybolması | P1 | yazılabilir |
| TC-BILDIRIM-011 | Eski biçimli push (`screen` alanı) | P2 | engelli: gerçek cihaz, test verisi |
| TC-BILDIRIM-012 | Yeni bildirim türleri ve alıcıya göre kimlik | P1 | engelli: test verisi, gerçek cihaz |

**Ortak ön koşullar**
- Test ortamı (apiv3). Push senaryoları (004, 005, 011) yalnız TestFlight ya da mağaza paketiyle, gerçek telefonda yapılır: kaynaktan derlenen paketlerde push kapalıdır. Telefonda uygulamanın bildirim izni açık olmalı.
- Şema bağlantıları (`medifinder://…`) Android'de `adb shell am start -a android.intent.action.VIEW -d "<bağlantı>"`, iOS simülatöründe `xcrun simctl openurl booted "<bağlantı>"` ile açılır (`README.md`, "Bağlantı açmak").
- https bağlantılarının uygulamayı açması (universal link / app link) web sunucusundaki doğrulama dosyalarına bağlıdır (iOS'ta `apple-app-site-association`, Android'de `assetlinks.json`). Android'de uygulamanın kabul ettiği yollar: `users`, `doctors`, `clinics`, `hospitals`, `community/posts`, `reset-password`, `login-link`, `team-invite`, `payment/result` (başında dil kodu olabilir).
- Aynı bağlantı 1,5 saniye içinde ikinci kez gelirse yok sayılır. Hedef ekran henüz hazır değilse (soğuk açılış, giriş yapılmamış) bağlantı kuyrukta bekler; yeni bağlantı eskisinin yerine geçer.
- Uygulama içi bildirim listesinden ve şeritten açılan hedeflerde kimlik değişmez; yalnız push'a dokunulunca gerekirse kimlik değişir.

### TC-BILDIRIM-001 · "Bildirimler" sekmesi: liste, bölümler, dokununca hedef ve okundu

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Hasta · **İlgili risk:** #9
- **Ön koşul ve test verisi:** Hasta hesabıyla giriş yapılmış. Hesapta bugün ve daha önce gelmiş, en az biri okunmamış bildirimler var (ör. bir "Yeni takipçi" bildirimi).
- **Teknik:** Ekran denetimi; durum geçişi: okunmamış → dokunuldu → okunmuş.
- **Otomasyon:** Kısmen: `maestro/flows/home/patient-home-top.yaml` zilin "Bildirimler" sekmesini açtığını kontrol eder (1). Kalanı engelli. Engel: test verisi (hasta hesabında okunmamış bildirim).

**Adımlar**
1. Ana Sayfa'da sağ üstteki bildirim ziline dokun.
2. Listeyi incele; bir "Yeni takipçi" satırı varsa sağındaki "Takip et"e dokun.
3. Okunmamış bir bildirime dokun.
4. Geri dön; aynı satıra ve sekmenin sayacına bak.
5. Listeyi aşağı çekerek yenile; sonra en alta kadar kaydır.
6. Android'de geri tuşuna bas.

**Beklenen sonuç**
- 1: Gelen kutusu "Bildirimler" sekmesi seçili açılır. Yüklenirken gri iskelet görünür. Bildirim yoksa "Henüz bildirim yok" ve "Bildirim aldığında burada göreceksin" yazar; yüklenemezse "Yüklenemedi", "Bu içerik yüklenirken bir sorun oluştu. Lütfen tekrar dene." ve "Tekrar dene" çıkar.
- 2: Bildirimler "Bugün" ve "Daha önce" başlıkları altında, yeniden eskiye sıralı. Her satırda kişi ya da kurum adı ve fotoğrafı, olayın metni (ör. "Yeni takipçi" için "{{username}} sizi takip etmeye başladı.") ve zaman var; ham anahtar (ör. `new_follower`) görünmez. "Takip et" dokununca "Takip ediliyor" olur. Kurum kimliğinde "Takip et" düğmesi çıkmaz.
- 3: Bildirimin hedefi açılır (ör. takipçinin profili, gönderi, talep). Hedefi olmayan bildirimde ekran değişmez ama satır okunmuş olur.
- 4: Satır okunmuş görünür. "Bildirimler" sekmesindeki sayı listede kalan okunmamış satır sayısıyla aynıdır; Ana Sayfa'daki zil noktası da buna uyar (MF-4116).
- 5: Yenilemede yeni gelenler listeye düşer. Aşağı kaydırdıkça eski bildirimler sayfa sayfa yüklenir; yüklenirken altta küçük gösterge döner.
- 6: Seçim modunda değilken geri tuşu "Mesajlar" sekmesine geçirir.

### TC-BILDIRIM-002 · "Bildirimler": kaydırma, seçim modu ve toplu "Okundu"

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** Hasta · **İlgili risk:** #9
- **Ön koşul ve test verisi:** Hasta hesabında en az dört okunmamış bildirim.
- **Teknik:** Durum geçişi: normal → seçim modu → normal; hata tahmini (Android geri tuşu).
- **Otomasyon:** Engelli. Engel: test verisi (hasta hesabında birden çok okunmamış bildirim).

**Adımlar**
1. İlk bildirimi sağa kaydır.
2. İkinci bildirimi sola kaydır.
3. Üçüncü bildirime uzun bas.
4. Dördüncü bildirime dokun.
5. "Tümünü seç"e dokun, sonra alttaki "Okundu olarak işaretle (n)" düğmesine dokun.
6. Yeniden bir bildirime uzun bas; Android'de geri tuşuna bas.
7. Seçim modundayken "İptal"e dokun.

**Beklenen sonuç**
- 1: Solda "Okundu" çıkar; tam açılınca bildirim okunmuş olur, sayaç düşer.
- 2: Sağda "Gizle" çıkar; tam açılınca bildirim listeden kalkar (onay sorulmaz).
- 3: Seçim modu açılır: üstteki başlık ve sekmeler yerine "İptal", "1 seçildi" ve "Tümünü seç"; altta "Okundu olarak işaretle (1)". Seçim modunda satırlar kaydırılamaz.
- 4: Bildirim açılmaz; seçime eklenir: "2 seçildi", "Okundu olarak işaretle (2)".
- 5: Yüklenmiş bütün bildirimler seçilir; düğmeye dokununca hepsi okunmuş olur ve seçim modu kapanır.
- 6: Doğru davranış: geri tuşu seçim modunu kapatır, sekmede kalınır. Olası hata: seçim modunda geri tuşu ele alınmıyor (`inbox/index.tsx` geri işleyicisi seçim modunda `false` dönüyor); uygulama bir önceki sekmeye ya da arka plana gidebilir, seçim modu açık kalabilir.
- 7: Seçim modu kapanır, başlık ve sekmeler geri gelir; hiçbir bildirim değişmez.

### TC-BILDIRIM-003 · Bildirim izni hatırlatması: her 5. soğuk açılışta "Hiçbir şeyi kaçırmayın"

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** Hasta · **İlgili risk:** #9
- **Ön koşul ve test verisi:** Hasta hesabıyla giriş yapılmış, uygulamanın bildirim izni kapalı (sistem ayarlarından). Sayaç cihazda tutulur; temiz kurulumdan ya da son hatırlatmadan sonra başlanır.
- **Teknik:** Sınır değer analizi: 4. ve 5. soğuk açılış; karar tablosu: izin var / yok × oturum var / misafir.
- **Otomasyon:** Yazılabilir: hasta, yalnız Android (izin `adb shell pm revoke` ile kapatılır; düğmeler `notification-prompt-allow`, `notification-prompt-later`). iOS'ta pencere içi görünmez: erişilebilirlik düzeltmesi. Kaynaktan derlenen pakette OneSignal'ın izni okuyabildiği doğrulanmalı.

**Adımlar**
1. Uygulamayı tamamen kapatıp 4 kez aç (her açılışta Ana Sayfa'nın gelmesini bekle).
2. Uygulamayı kapatıp 5. kez aç.
3. "Şimdi değil"e dokun.
4. Uygulamayı 5 kez daha kapatıp aç; 5.'de pencerede "Bildirimleri aç"a dokun.
5. Bildirim izni açıkken uygulamayı 5 kez daha kapatıp aç.
6. Çıkış yap, misafir olarak devam et; uygulamayı 5 kez kapatıp aç.

**Beklenen sonuç**
- 1: Hiçbirinde hatırlatma çıkmaz.
- 2: Ana Sayfa açıldıktan yaklaşık 1,2 saniye sonra alttan pencere açılır: "Hiçbir şeyi kaçırmayın", "Yeni mesajlar, konsültasyon yanıtları ve lead'lerden anında haberdar olmak için bildirimleri açın.", "Bildirimleri aç" ve "Şimdi değil".
- 3: Pencere kapanır, sistem izni sorulmaz.
- 4: Pencere kapandıktan sonra sistem izin sorusu çıkar; sistem artık soramıyorsa (izin daha önce reddedildiyse) uygulamanın Ayarlar sayfası açılır. İki pencere aynı anda görünmez.
- 5: Hatırlatma çıkmaz (izin varken sayaç sıfırlanır).
- 6: Misafire hatırlatma gösterilmez. Not: sayaç çıkışta sıfırlanmaz.
- Mağaza ya da TestFlight paketinin ilk kurulumunda (izin hiç sorulmamışken): karşılama ekranının üstüne sistemin bildirim izni sorusu düşer (misafir dahil herkese, yalnız ilk açılışta); reddedince uygulama karşılamada devam eder, kendi "Open Settings" uyarısı çıkmaz (doğrulanmalı).

### TC-BILDIRIM-004 · Push: mesaj bildirimine dokununca sohbet açılır

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Hasta · **İlgili risk:** #8, #9
- **Ön koşul ve test verisi:** Gerçek telefonda TestFlight ya da mağaza paketi, hasta hesabıyla giriş yapılmış, bildirim izni açık. İkinci bir test hesabı (başka cihazda ya da panelde) bu hastaya mesaj gönderebiliyor.
- **Teknik:** Durum geçişi: uygulama kapalı / arka planda / ön planda × push'a dokunma; hata tahmini (yalnız sohbet kimliği gelen yollar).
- **Otomasyon:** Engelli. Engel: gerçek cihaz (push, TestFlight ya da mağaza paketi); test hesabı (mesajı gönderecek ikinci test hesabı).

**Adımlar**
1. Uygulamayı tamamen kapat. İkinci hesaptan `Push testi 1` gönder; gelen push'a dokun.
2. Açılan sohbette `Push yanıtı` yaz ve gönder; ardından mikrofon simgesiyle kısa bir sesli mesaj gönder (gerçek cihaz).
3. Uygulamayı arka plana al. İkinci hesaptan `Push testi 2` gönder; push'a dokun.
4. Gelen kutusunda "Bildirimler" sekmesinde bu mesaja ait bir "Yeni mesaj" satırı varsa ona dokun.

**Beklenen sonuç**
- 1: Uygulama açılır ve doğrudan ikinci hesapla olan sohbet açılır; başlıkta gönderenin adı, listede `Push testi 1` görünür. Arada karşılama ya da ana sayfada takılı kalınmaz.
- 2: Yanıt ve sesli mesaj gider, sağda görünür; ikinci hesap ikisini de alır. Doğru davranış: push hangi yoldan gelirse gelsin sohbet mesajlarıyla yüklenir ve gönderim çalışır. Olası hata: push'ta gönderen kimliği (`sender_id`) yoksa ya da sohbet bildirim listesinden açılıyorsa ekran yalnız sohbet kimliğiyle açılıyor; `useThreadDetails` karşı tarafın kimliği olmadan sohbeti "bulunamadı" sayıp mesaj listesini boş bırakıyor, metin ve sesli mesaj gönderimi sessizce hiçbir şey yapmıyor.
- 3: Uygulama öne gelir ve aynı sohbet açılır (zaten açıksa yeni mesaj listede görünür).
- 4: Sohbet mesajlarıyla açılır, yazılan mesaj gider (yukarıdaki olası hata bu yolda da geçerli; satırın listede olup olmadığı doğrulanmalı).

### TC-BILDIRIM-005 · Push: kurum ya da kişisel olayda aktif kimlik değişir

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Kurum yöneticisi · **İlgili risk:** #4, #9
- **Ön koşul ve test verisi:** Gerçek telefonda TestFlight ya da mağaza paketi. Tek bir kurumun yöneticisi olan hesap. Ekipten olay push'u gönderme yolu: kuruma `wallet_credit_low` ("Kredi bakiyeniz azaldı"), kişisel hesaba `message` (alıcı `user`).
- **Teknik:** Karar tablosu: aktif kimlik (kişisel / kurum) × olayın alıcısı (kurum / kişisel) × yönetilen kurum sayısı (1 / 2+).
- **Otomasyon:** Engelli. Engel: gerçek cihaz (push); test verisi (olay push'u gönderme yolu).

**Adımlar**
1. Aktif kimliği kişisel hesap yap. Uygulamayı kapat; "Kredi bakiyeniz azaldı" push'unu gönder ve dokun.
2. Aktif kimlik kurumken kişisel hesaba bir mesaj push'u gönder ve dokun.
3. Aktif kimlik kurumken yine "Kredi bakiyeniz azaldı" push'unu gönder ve dokun.
4. (İki kurumu yöneten bir hesap varsa) kişisel kimlikteyken kurum push'una dokun.

**Beklenen sonuç**
- 1: Uygulama açılır, aktif kimlik yöneticisi olunan kuruma geçer ve kurumun Planım ekranı açılır. Soğuk açılışta üyelikler yüklenene kadar (en çok 5 saniye) beklenir; kimlik geçişi geri alınmaz.
- 2: Aktif kimlik kişisel hesaba geçer ve sohbet açılır.
- 3: Kimlik değişmez (zaten kurum), Planım açılır.
- 4: Hangi kurumun hedef olduğu bilinmediği için kimlik değiştirilmez; ekran aktif kimlikle açılır (doğrulanmalı: kişisel kimlikte Planım'ın ne gösterdiği).

### TC-BILDIRIM-006 · Soğuk açılışta bağlantı kuyruğu: oturumsuz ilk açılışta gönderi bağlantısı

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Misafir · **İlgili risk:** #9
- **Ön koşul ve test verisi:** Uygulama verisi silinmiş (karşılama ekranından başlanır). apiv3'te var olan bir topluluk gönderisinin kimliği (`<id>`) ve o gönderideki bir yorumun kimliği (`<yorumId>`).
- **Teknik:** Durum geçişi: uygulama kapalı → bağlantı → karşılama → misafir → hedef.
- **Otomasyon:** Otomatik: `maestro/flows/notifications/cold-start-post-link-queue.yaml` (1–5; gönderi, yorum ve hekim koşu anında test sunucusundan okunur; yalnız Android).

**Adımlar**
1. Uygulama kapalıyken `medifinder://community/posts/<id>` bağlantısını aç.
2. "Misafir olarak devam et"e dokun.
3. Geri dön.
4. Uygulama açıkken `medifinder://community/posts/<id>?comment=<yorumId>` bağlantısını aç.
5. `medifinder://users/<apiv3'teki hekim test hesabının kullanıcı adı>` bağlantısını aç.

**Beklenen sonuç**
- 1: Uygulama karşılama ekranıyla açılır (oturum yok); gönderi henüz açılmaz, bağlantı kaybolmaz.
- 2: Misafir ana sayfası yerine (ya da hemen üstünde) gönderi ayrıntısı açılır.
- 3: Misafir ana sayfasına dönülür.
- 4: Aynı gönderi açılır ve `<yorumId>` yorumu vurgulanmış olarak görünür.
- 5: Hekimin profili açılır.

### TC-BILDIRIM-007 · Gerçek cihazda https bağlantıları uygulamayı açar

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Hasta · **İlgili risk:** #9
- **Ön koşul ve test verisi:** Gerçek telefonda TestFlight ya da mağaza paketi, hasta hesabıyla giriş yapılmış. Notlar (iOS) ya da Keep / Mesajlar (Android) uygulamasına yapıştırılmış şu bağlantılar: `https://www.medifinder.com/tr/users/<kullanıcı adı>/`, `https://medifinder.com/community/posts/<id>/`, `https://www.medifinder.com/tr/doctors/<uzmanlık>/` (profil değil, listeleme sayfası), `https://www.medifinder.com/tr/atlas/`.
- **Teknik:** Denklik sınıfları: tanınan profil yolu, alan adı `www`'siz gönderi yolu, uygulamanın kabul edip çözemediği yol, uygulamanın kabul etmediği yol.
- **Otomasyon:** Engelli. Engel: gerçek cihaz (dışarıdan açılan https bağlantısı).

**Adımlar**
1. Notlar'da profil bağlantısına dokun.
2. Notlar'a dönüp gönderi bağlantısına dokun.
3. Notlar'a dönüp `doctors/<uzmanlık>/` bağlantısına dokun.
4. Notlar'a dönüp `atlas` bağlantısına dokun.

**Beklenen sonuç**
- 1: Tarayıcı değil uygulama açılır ve o kullanıcının profili görünür.
- 2: Uygulamada gönderi ayrıntısı açılır (`www`'siz alan adı da kabul edilir).
- 3: Uygulama açılır; gidecek uygulama ekranı olmadığı için sayfa uygulama içi tarayıcıda gösterilir (sistem tarayıcısına atılmaz, döngü olmaz). Not: iOS'ta bu yolu uygulamanın açıp açmadığı web'deki `apple-app-site-association` kapsamına bağlıdır (doğrulanmalı).
- 4: Android'de bu yol uygulamanın kabul ettiği yollarda olmadığı için bağlantı tarayıcıda açılır; iOS'ta kapsam web'e bağlıdır (doğrulanmalı). Uygulamada açılırsa uygulama içi tarayıcıda görünür.

### TC-BILDIRIM-008 · Misafirken ve tanınmayan şema bağlantıları

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** Misafir · **İlgili risk:** #9, #2
- **Ön koşul ve test verisi:** Misafir ana sayfası. Herhangi bir sayısal talep kimliği (ör. `123`).
- **Teknik:** Hata tahmini; karar tablosu: misafir × giriş isteyen hedef.
- **Otomasyon:** Yazılabilir: misafir; şema bağlantılarıyla, yalnız okur.

**Adımlar**
1. `medifinder://my-request/123` bağlantısını aç.
2. Geri dön. `medifinder://bilinmeyen/yol` bağlantısını aç.
3. `medifinder://community/posts/abc` bağlantısını aç.
4. Aynı gönderi bağlantısını (`medifinder://community/posts/<id>`) arka arkaya, 1 saniye içinde iki kez aç; sonra bir kez geri dön.

**Beklenen sonuç**
- 1: Doğru davranış: misafire giriş penceresi açılır ya da "Yüklenemedi" ve "Tekrar dene" gösterilir; boş ya da sonsuz yüklenen bir ekran kalmaz (doğrulanmalı). Olası hata: Talebim ekranında misafir kontrolü yok, giriş istemeden yetkisiz istek atıyor.
- 2: Hiçbir şey olmaz: uygulama bulunduğu ekranda kalır, hata ya da boş ekran çıkmaz.
- 3: Kimlik sayısal olmadığı için hiçbir ekran açılmaz; uygulama bulunduğu ekranda kalır.
- 4: Gönderi bir kez açılır; tek bir geri ile önceki ekrana dönülür (ikinci bağlantı yok sayılır).

### TC-BILDIRIM-009 · Zorunlu güncelleme kapısı

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Herkes · **İlgili risk:** #15
- **Ön koşul ve test verisi:** Paketin sürümü bilinir (bu kodda 1.6.6). Ekip apiv3'te `GET /app/version/` yanıtındaki `min_supported_version` ve `latest_version` değerlerini değiştirebiliyor. Senaryo bitince değerler eski hâline getirilir; aksi hâlde bu sürümün bütün test paketleri kilitlenir.
- **Teknik:** Sınır değer analizi: en düşük sürüm paketten bir alt (1.6.5), eşit (1.6.6), bir üst (1.6.7).
- **Otomasyon:** Engelli. Engel: test verisi (apiv3'te zorunlu güncelleme sürümünü değiştirme).

**Adımlar**
1. `min_supported_version` = 1.6.5 iken uygulamayı tamamen kapatıp aç.
2. `min_supported_version` = 1.6.6 iken kapatıp aç.
3. `min_supported_version` = 1.6.7, `latest_version` = 1.6.7 iken kapatıp aç.
4. Pencerenin dışına dokun; Android'de geri tuşuna bas.
5. "Şimdi güncelle"ye dokun.
6. Uygulamaya dön; `min_supported_version`'ı 1.6.5'e indir, uygulamayı arka plana alıp öne getir; sonra tamamen kapatıp aç.

**Beklenen sonuç**
- 1: Kapı çıkmaz.
- 2: Kapı çıkmaz (eşit sürüm desteklenir).
- 3: Uygulamanın üstüne kapatılamaz pencere gelir: "Güncelleme gerekli", "MediFinder'ı kullanmaya devam etmek için uygulamayı güncellemen gerekiyor.", "Yeni sürüm 1.6.7" ve "Şimdi güncelle". `latest_version` boşsa sürüm etiketi görünmez.
- 4: Pencere kapanmaz; arkadaki uygulamaya dokunulamaz.
- 5: Mağaza sayfası açılır (iOS'ta App Store, Android'de Play Store; uygulamanın mağaza sayfası). Sunucu bir `store_url` gönderiyorsa o adres açılmalı. Olası hata: `openStoreListing` sunucunun `store_url` alanını hiç kullanmıyor, her zaman koddaki sabit adresi açıyor.
- 6: Arka plandan dönüşte kapı yeniden kontrol edilmez, açık kalır; yalnız soğuk açılışta kontrol edilir. Kapatıp açınca kapı çıkmaz. Sunucuya ulaşılamazsa kapı hiç çıkmaz.

### TC-BILDIRIM-010 · Bağlantı yok katmanı: "İnternet bağlantısı yok" ve geri gelince kaybolması

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Misafir · **İlgili risk:** #15
- **Ön koşul ve test verisi:** Misafir ana sayfası, arama ekranı açık ve arama kutusunda bir metin yazılı.
- **Teknik:** Durum geçişi: çevrimiçi → çevrimdışı → yeniden deneme → çevrimiçi.
- **Otomasyon:** Yazılabilir: misafir, yalnız Android (uçak modu Maestro ile açılıp kapatılır); yalnız okur.

**Adımlar**
1. Uçak modunu aç.
2. "Tekrar dene"ye dokun.
3. Uçak modunu kapat ve birkaç saniye bekle.
4. (Proxy varsa) ağ açıkken `HEAD /health/` isteğini başarısız yap ve uygulamayı öne getir.
5. Uçak modu açıkken uygulamayı tamamen kapatıp aç; sonra uçak modunu kapat.

**Beklenen sonuç**
- 1: Birkaç saniye içinde bütün uygulamayı tam ekran bir katman kaplar: "İnternet bağlantısı yok", "Lütfen internet bağlantınızı kontrol edip tekrar deneyin." ve "Tekrar dene". Alttaki sekmeler de kapanır.
- 2: Düğme kısa süre "Kontrol ediliyor..." olur; bağlantı yoksa katman kalır.
- 3: Katman kendiliğinden kalkar; arama ekranı ve yazılan metin yerinde durur (uygulama yeniden başlamaz).
- 4: Katman "Sunucuya ulaşılamıyor" ve "Hizmet geçici olarak kullanılamıyor, bakımda olabiliriz. Lütfen biraz sonra tekrar deneyin." metniyle çıkar; kullanıcıya internetinin olmadığı söylenmez (doğrulanmalı).
- 5: Açılış ekranından sonra katman görünür; bağlantı gelince kaybolur ve ekran içeriği yüklenir (bölümlerde "Tekrar dene" kalmaz; kalırsa dokununca yüklenir).

### TC-BILDIRIM-011 · Eski biçimli push (`screen` alanı)

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** Hasta · **İlgili risk:** #9, #14
- **Ön koşul ve test verisi:** Gerçek telefonda TestFlight ya da mağaza paketi, hasta hesabıyla giriş yapılmış. Ekipten `event_key` taşımayan, yalnız `screen` / `params` alanlı push gönderme yolu.
- **Teknik:** Hata tahmini: eski ve ölü rotalar.
- **Otomasyon:** Engelli. Engel: gerçek cihaz (push); test verisi (eski biçimli push gönderme yolu).

**Adımlar**
1. `screen: "CommunityPostDetails"`, `params: {"postId": <id>}` olan push'a dokun.
2. `screen: "Consultations"` (eski, ölü konsültasyon ekranı) olan push'a dokun.
3. `screen: "OlmayanEkran"` olan push'a dokun.

**Beklenen sonuç**
- 1: Eski gönderi ekranı yerine yeni gönderi ayrıntısı açılır.
- 2: Ölü bir ekran açılmamalı; hiçbir yere gidilmez ya da güncel karşılığı açılır (doğrulanmalı: app-map §2.14'e göre eski konsültasyon ekranları push ile açılabiliyor).
- 3: Uygulama açılır ve bulunduğu ekranda kalır; çökme ya da boş ekran olmaz.

### TC-BILDIRIM-012 · Yeni bildirim türleri ve alıcıya göre kimlik

- **Durum:** Taslak (1.6.7 (250), `0942703b`): koddan yazıldı, ilk koşuda gözden geçirilecek.
- **Sürüm:** 1.6.6 (40) ve sonrası (`e1302fb3`): bu bildirim türleri ve alıcı alanı bu commit'le geldi.
- **Öncelik:** P1 · **Rol:** Hasta, hekim, kurum yöneticisi · **İlgili risk:** #9, #4
- **Ön koşul ve test verisi:** Her türden en az bir bildirim (test verisi): "Havuzda yeni lead" (tek lead'li ve toplu), "Kredi yüklendi", "Yeni beğeni", kurum tarafında "Ziyaret doğrulandı". Hekim hesabı ve kurum yöneticisi hesabı. Push adımları gerçek cihazda.
- **Teknik:** Karar tablosu: olay × alıcı tipi (`user` / `practitioner` / `provider`) × aktif kimlik.
- **Otomasyon:** Engelli. Engel: test verisi; gerçek cihaz (push adımları).

**Adımlar**
1. Bildirimler sekmesinde her yeni türün satırına bak.
2. Tek lead'li "Havuzda yeni lead"e dokun; sonra toplu olanına dokun.
3. Lead artık kapanmış ya da satılmışken "Havuzda yeni lead"e dokun.
4. "Kredi yüklendi"ye, "Yeni beğeni"ye ve "Ziyaret doğrulandı"ya dokun.
5. Gerçek cihazda, aktif kimlik kişiselken kuruma gelen bir push'a, aktif kimlik kurumken kişisel bir push'a dokun; hekim hesabında kişisel push'a dokun.

**Beklenen sonuç**
- 1: Başlık ve metinler: "Havuzda yeni lead" / "Hizmetlerinize uygun yeni bir lead havuzda.", "Kredi yüklendi" / "Bakiyenize kredi eklendi.", "Yeni beğeni" / "{{username}} gönderinizi beğendi.", "Ziyaret doğrulandı" / "Hastanın ziyareti doğrulandı.". Hiçbiri ham anahtar (`notifications.events…`) göstermez.
- 2: Tek lead'li bildirim Lead havuzunu açar ve o lead'in ayrıntı penceresi üstte açılır; toplu bildirim yalnız havuz listesini açar. Geri gelince pencere yeniden açılmaz.
- 3: Havuz listesi açılır, pencere açılmaz, hata gösterilmez.
- 4: "Kredi yüklendi" Planım'ı, "Yeni beğeni" gönderinin ayrıntısını, "Ziyaret doğrulandı" kurumun gelen konsültasyonlarını açar.
- 5: Push hangi kimliğe geldiyse (`recipient_type`) o kimliğe geçilir: kuruma gelen o kuruma (birden çok kurum yönetiliyorsa doğru kuruma), kişisele gelen kişisel kimliğe. Hekimde kişisel kimlik hekim kartıdır, düz kullanıcı değil. Alıcı alanı olmayan eski bildirimlerde eski kural sürer (TC-BILDIRIM-005).
