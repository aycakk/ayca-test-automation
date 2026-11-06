# Açılış

Kimlik öneki: `TC-ACILIS`. Uygulamanın açılışı: açılış ekranı (splash) ve OTA güncellemesi, açılış dilinin seçimi (cihaz dili, kayıtlı tercih, hesap dili), karşılama ekranının dört tanıtım sayfası, misafir oturumunun yeniden açılışta korunması. Açılışta çıkan bildirim izni hatırlatması, zorunlu güncelleme kapısı ve bağlantı yok katmanı: `notifications-deeplinks.md` (TC-BILDIRIM-003, 009, 010). Karşılama ekranındaki "Giriş / Kayıt" ve "Misafir olarak devam et" düğmeleri, giriş, kayıt ve oturumlu kullanıcının oturumunun korunması: `auth-session.md` (TC-GIRIS-016, 017, 021). Uygulama içinden dil değiştirme: `profile-settings.md`. Push ve dışarıdan açılan bağlantılar: `notifications-deeplinks.md`. Okuma kuralları: `README.md`.

Tırnak içindeki metinler Türkçe arayüzden (`src/i18n/tr.json`, `9ad24e77`), davranışlar `App.tsx`, `src/app/screens/onboarding/`, `src/app/screens/auth/onboarding/`, `src/i18n/` ve `src/components/` kodundan alındı. Bütün senaryolar taslaktır.

## Senaryo listesi

| Kimlik | Başlık | Öncelik | Otomasyon |
|---|---|---|---|
| TC-ACILIS-001 | Karşılama ekranının dört tanıtım sayfası | P2 | yazılabilir |
| TC-ACILIS-002 | Açılış dili: desteklenen cihaz dili ve desteklenmeyen dilde İngilizce | P1 | kısmen (iOS) |
| TC-ACILIS-003 | Oturumlu açılışta hesabın dili cihaz dilinin önüne geçer | P2 | yazılabilir |
| TC-ACILIS-004 | Misafir yeniden açılışta karşılamaya dönmez; yarım kalan giriş misafire düşer | P2 | yazılabilir |
| TC-ACILIS-005 | Açılışta OTA güncellemesi: "Güncelleniyor…" ve yüzde | P2 | engelli: gerçek cihaz, test verisi |

**Ortak ön koşullar**
- Test ortamı (apiv3): kullanımdaki test paketi. Emülatör `MF_QA_Pixel` (Türkçe), iOS simülatörü "MF QA iPhone 17" ya da telefon.
- "Temiz başlangıç": uygulama verisi silinir (ya da uygulama silinip yeniden kurulur) ve uygulama açılır. İlk açılışta karşılama ekranı gelir.
- Kaynaktan derlenen test paketlerinde OneSignal (push ve bildirim izni), analitik ve OTA kapalıdır: bu kısımlar yalnız TestFlight ve mağaza paketlerinde denenir (`README.md`, Ortam ve güvenlik kuralları).
- Karşılama ekranındaki resim ilk açılışta yaklaşık 4,4 sn oynar; düğmelere animasyon bittikten sonra dokunulur (BUG-007).
- Hesap gerektiren senaryolar panelin Hesaplar sayfasındaki hasta hesabıyla koşulur. Şifre hiçbir yere yazılmaz.
- iOS'ta açılış dili Maestro'nun `launchApp` argümanlarıyla (`AppleLanguages`, `AppleLocale`) verilir (`maestro/language/welcome.yaml`); Android emülatöründe dil cihaz ayarlarından değişir.

### TC-ACILIS-001 · Karşılama ekranının dört tanıtım sayfası

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** Misafir · **İlgili risk:** #2
- **Ön koşul ve test verisi:** Temiz başlangıç, cihaz dili Türkçe.
- **Teknik:** Ekran denetimi; durum geçişi: 1. sayfa → 4. sayfa → 1. sayfa.
- **Otomasyon:** Yazılabilir: oturumsuz; yalnız okur. Sayfa başlıkları iki satıra bölündüğü için metinler parça parça aranır.

**Adımlar**
1. Karşılama ekranına bak (animasyon bitene kadar bekle).
2. Sola kaydırarak 2., 3. ve 4. sayfaya geç; her birinde başlığa ve alttaki sayfa noktalarına bak.
3. 2. sayfadaki kategori çiplerinden birine dokun.
4. Sağa kaydırarak ilk sayfaya dön.

**Beklenen sonuç**
- 1: Başlık "Tedavi, hizmet veya" / "uzman arayın" (ikinci kısım vurgu renginde), altında "Güvenilir uzmanlara, dünyanın her yerinden ulaşın". En altta "Giriş / Kayıt" düğmesi ve "Misafir olarak devam et" / "Hesap açmadan Medifinder’ı keşfet". Sayfa noktalarından ilki etkin.
- 2: Sayfalar sırayla: "Dünyanın her yerinden" / "sağlık uzmanlarına ulaşın" ("Sonuçları uzmanlık, konum ve daha fazlasına göre filtreleyin"), "Sağlık uzmanları ile" / "bağlantı kurun" ("Profilleri ve yorumları keşfedin ve anında iletişime geçin"), "Sağlık topluluğuna" / "katılın" ("Sorular sorun ve gerçek deneyimlerden öğrenin"). Kategori çipleri ("Doktor", "Diş Hekimi", "Diyetisyen", "Psikolog", "Hemşire", "Hastane"…) ve öne çıkan profil kartları görünür; kartlar sunucudan gelir, istek hata verirse kartlar sessizce boş kalır (sayfa yine açılır). Etkin nokta sayfayla birlikte ilerler; alttaki düğmeler her sayfada aynı yerde.
- 3: Çipler tanıtım görselidir; dokunmak hiçbir ekran açmaz.
- 4: İlk sayfa ve ilk nokta yeniden etkin.

### TC-ACILIS-002 · Açılış dili: desteklenen cihaz dili ve desteklenmeyen dilde İngilizce

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Misafir · **İlgili risk:** #15
- **Ön koşul ve test verisi:** Temiz başlangıç. Diller: Almanca (desteklenen), Felemenkçe ya da İsveççe (desteklenmeyen), Türkçe.
- **Teknik:** Denklik sınıfları: desteklenen dil, desteklenmeyen dil, kayıtlı tercih; durum geçişi: cihaz dili değişir → yeniden açılış.
- **Otomasyon:** Kısmen: `maestro/flows/onboarding/startup-language-device.yaml` (1, 2 ve Türkçeye temiz dönüş; yalnız iOS, cihaz dili açılış argümanıyla) ve `maestro/language/welcome.yaml` (`scripts/language-tour.sh`, iOS; desteklenen 16 dilde karşılama ve ana sayfa metinleri, 1). 3 misafirle yapılamıyor: misafirin Sen sekmesi giriş penceresini açar, ayarlara ulaşılmaz; kayıtlı tercih ancak hasta hesabının uygulama dilini İngilizce yapıp geri alarak denenir. 4 (ilk karede dil değişmemesi) gözle bakılır. Engel: onay gerekli (3: hasta hesabının uygulama dilini değiştirip geri almak).

**Adımlar**
1. Cihaz dilini Almanca yapıp uygulamayı temiz başlat; karşılama ekranına bak.
2. Cihaz dilini Felemenkçe yapıp uygulamayı temiz başlat.
3. Cihaz dilini Türkçe yapıp temiz başlat; misafir olarak devam et; uygulama içinden dili İngilizce yap (Sen > Ayarlar > uygulama dili, doğrulanmalı: yol). Sonra cihaz dilini Almanca yapıp uygulamayı verisini silmeden yeniden aç.
4. Uygulama açılırken açılış ekranından sonraki ilk kareye bak.

**Beklenen sonuç**
- 1: Karşılama Almanca: "Anmelden / Registrieren", "Als Gast fortfahren".
- 2: Desteklenmeyen dilde İngilizce: "Sign In / Register", "Continue as guest".
- 3: Kayıtlı tercih cihaz dilinin önüne geçer: uygulama İngilizce açılır.
- 4: İlk ekran baştan doğru dilde çizilir; metin önce bir dilde görünüp sonra değişmez (dil açılış ekranında çözülür).

### TC-ACILIS-003 · Oturumlu açılışta hesabın dili cihaz dilinin önüne geçer

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** Hasta · **İlgili risk:** #15, #2
- **Ön koşul ve test verisi:** Hasta hesabının uygulama dili Türkçe (hesap tercihi `preferred_language_mobile`). Hasta hesabıyla oturum açık.
- **Teknik:** Karar tablosu: hesap dili × cihaz dili × kayıtlı tercih.
- **Otomasyon:** Yazılabilir: hasta, iOS'ta açılış dili argümanıyla; hesabın dili değiştirilmez.

**Adımlar**
1. Uygulamayı kapat. Cihaz dilini İngilizce yap ve uygulamayı verisini silmeden aç.
2. Ana sayfaya ve alttaki sekmelere bak.
3. Hesaptan çık ve uygulamayı yeniden aç.

**Beklenen sonuç**
- 1–2: Uygulama hesabın dilinde, Türkçe açılır (alttaki ilk sekme "Ana Sayfa"); İngilizce bir ilk kare görünmez. Sunucu yanıtı gecikirse (açılışta en çok yaklaşık 1,2 sn beklenir) uygulama yerel dille açılabilir ve hesap dili bir sonraki açılışta oturur (doğrulanmalı).
- 3: Çıkıştan sonra misafir ana sayfası açılır; dil cihazda kayıtlı son dildir (Türkçe kalır; doğrulanmalı: çıkışta yerel tercih silinmiyor).

### TC-ACILIS-004 · Misafir yeniden açılışta karşılamaya dönmez; yarım kalan giriş misafire düşer

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** Misafir · **İlgili risk:** #2
- **Ön koşul ve test verisi:** Temiz başlangıç.
- **Teknik:** Durum geçişi: ilk açılış → misafir → yeniden açılış; ilk açılış → giriş ekranı → uygulama kapatıldı → yeniden açılış.
- **Otomasyon:** Yazılabilir: misafir; uygulama verisi silinmeden kapatılıp açılır (`stopApp` / `launchApp`, `clearState` yok).

**Adımlar**
1. Karşılamada "Misafir olarak devam et"e dokun. Uygulamayı kapat (verisini silmeden) ve yeniden aç.
2. Temiz başlat. Karşılamada "Giriş / Kayıt"a dokun; giriş ekranı açıkken uygulamayı kapat ve yeniden aç.
3. Misafir ana sayfasında üstteki "Giriş yap"a dokun, giriş penceresi açıkken uygulamayı kapat ve yeniden aç.

**Beklenen sonuç**
- 1: Doğrudan misafir ana sayfası açılır ("Ana Sayfa" sekmesi, üstte "Giriş yap"); karşılama ekranı gelmez.
- 2: Karşılama ekranı yeniden gelir (temiz kurulumda giriş ekranına girmek misafirliği başlatmaz; doğrulanmalı). Uygulama hiçbir durumda geri dönülemeyen bir giriş ekranında açılmaz.
- 3: Misafir ana sayfası açılır; giriş penceresi kendiliğinden açılmaz.

### TC-ACILIS-005 · Açılışta OTA güncellemesi: "Güncelleniyor…" ve yüzde

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** Herkes · **İlgili risk:** #15
- **Ön koşul ve test verisi:** TestFlight ya da mağaza paketi (test paketinde OTA kapalı). Ekip, paketin kanalına yeni bir OTA güncellemesi yayınlamış ve cihaz onu henüz almamış.
- **Teknik:** Durum geçişi: açılış → indirme → yeniden yükleme → uygulama.
- **Otomasyon:** Engelli. Engel: gerçek cihaz (OTA yalnız mağaza ve TestFlight paketinde); test verisi (yayınlanmış bir OTA güncellemesi).

**Adımlar**
1. Uygulamayı kapatıp aç ve açılış ekranını izle.
2. Güncelleme yokken uygulamayı yeniden aç.

**Beklenen sonuç**
- 1: Beyaz zeminde ortada logo; logo yerinden oynamadan ekranın altında bir ilerleme çubuğu ve "Güncelleniyor… {{n}}%" görünür, yüzde artar. İndirme bitince uygulama yeniden yüklenir ve yeni sürümle açılır; açılış ekranında takılı kalmaz.
- 2: Açılış ekranı sistemin açılış ekranıyla aynıdır (yalnız logo; çubuk, yazı ya da dönen simge yok) ve uygulama doğrudan açılır. Karanlık modda da açılış zemini beyazdır.
