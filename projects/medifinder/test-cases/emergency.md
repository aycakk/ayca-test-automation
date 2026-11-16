# Acil durum penceresi

Kimlik öneki: `TC-ACIL`. Ana Sayfa > "Hızlı erişim" > "Acil durum" ile açılan "Acil Yardım" penceresi: ülkeye göre ambulans numarası, arama düğmesi, en yakın hastane ve eczane, konum izni. Okuma kuralları: `README.md`.

Tırnak içindeki metinler Türkçe arayüzden (`src/i18n/tr.json`, `9ad24e77`), numaralar ve davranışlar `src/app/screens/emergency/`, `src/constants/emergencyNumbers.ts` ve `src/hooks/useCurrentCountry.ts` kodundan alındı.

## Güvenlik kuralı

- **Gerçek bir telefonda "{{number}} Acil Çağrı" düğmesine hiçbir koşulda dokunulmaz.** Acil numaralar SIM'siz ve uçak modunda da aranabilir; deneme amaçlı arama gerçek bir acil hattı meşgul eder.
- Arama düğmesine otomasyonda hiç dokunulmaz.
- Gerçek cihazda yalnız düğmenin metni okunur (doğru numara mı).

## Senaryo listesi

| Kimlik | Başlık | Öncelik | Otomasyon |
|---|---|---|---|
| TC-ACIL-001 | Konum izni olmadan "Konum İznini Ver": ortak pencere ve izin sonrası satırlar | P1 | yazılabilir |
| TC-ACIL-002 | Ülkeye göre ambulans numarası ve konum yokken 112 | P1 | kısmen |
| TC-ACIL-003 | Konum izni varken: en yakın hastane ve eczane satırları | P1 | yazılabilir |
| TC-ACIL-004 | "En Yakın Eczaneler" ve "En Yakın Hastane": en yakına göre sonuçlar | P2 | yazılabilir |
| TC-ACIL-005 | Cihazın konumu kapalıyken "Konumun alınamadı" | P2 | elle kalır |
| TC-ACIL-006 | En yakın hastane araması başarısız olunca | P2 | elle kalır |
| TC-ACIL-007 | Pencereyi kapatma yolları ve yeniden açınca taze konum | P2 | yazılabilir |
| TC-ACIL-008 | iOS simülatöründe arama düğmesi: "Çağrı açılamadı" | P2 | elle kalır |
| TC-ACIL-009 | Acil penceresindeki "En yakın eczaneler/hastaneler" sonuçları yakına göre ve acil filtresiyle açılır | P0 | yazılabilir |

**Ortak ön koşullar**
- Test ortamı (apiv3): kullanımdaki test paketi. Emülatör `MF_QA_Pixel` (Türkçe, konum İstanbul).
- Pencere Ana Sayfa > "Hızlı erişim" > "Acil durum" ile açılır (TC-ANASAYFA-004). Arama düğmesine dokunulmaz (güvenlik kuralı).
- Numara ülkeden gelir: ülke yalnız konum izni varken cihazın konumundan (Google ters coğrafi kodlama) bulunur; izin yoksa ya da ülke bulunamazsa "112" gösterilir. Bulunan ülke uygulama açık kaldıkça 15 dakika bellekte tutulur; ülke değiştirilen senaryolarda uygulama her seferinde tamamen kapatılıp açılır.
- Örnek numaralar (`emergencyNumbers.ts`): Türkiye ve Almanya 112, Birleşik Krallık 999, ABD 911, Belçika 100, Avustralya 000. Emülatörde konum `adb emu geo fix <boylam> <enlem>` ile değiştirilir.
- "En yakın" satırları koordinat için her açılışta önbelleksiz, taze konum alır. Hastanede önce 50 km içinde acil servisi olan hastane aranır; yoksa yalnız yakınlığa göre sıralanır.

### TC-ACIL-001 · Konum izni olmadan "Konum İznini Ver": ortak pencere ve izin sonrası satırlar

- **Durum:** Taslak (1.6.6 (40), `9ad24e77`): koddan yazıldı, ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Misafir · **İlgili risk:** #6
- **Sürüm:** 1.6.6 (40) ve sonrası (`510ef2c0`): izin reddinde ortak "Konum izni gerekli" penceresi ve izin verilince satırların hemen gelmesi bu sürümde geldi; önceki pakette sistem uyarısı çıkıyordu.
- **Ön koşul ve test verisi:** Misafir ana sayfası, uygulamaya konum izni verilmemiş. Cihazın konumu açık.
- **Teknik:** Durum geçişi: izin yok → reddedildi → izin verildi; pencere üstüne pencere.
- **Otomasyon:** Yazılabilir: misafir, yalnız Android; arama düğmesine dokunulmaz.

**Adımlar**
1. "Acil durum"u aç; "Konum İznini Ver"e dokun. Sistemin sorduğu izinde "İzin verme"ye dokun.
2. Açılan pencerede "İptal"e dokun.
3. "Konum İznini Ver"e yeniden dokun; bu kez izni ver.
4. "En Yakın Hastane" satırına dokun.

**Beklenen sonuç**
- 1: "Acil Yardım" penceresinin üstüne alttan "Konum izni gerekli" penceresi açılır ("Yakınındaki yerleri gösterebilmemiz için Ayarlar'dan konum iznini aç.", "Ayarları Aç", "İptal").
- 2: Üstteki pencere kapanır; "Acil Yardım" penceresi açık ve yerinde kalır.
- 3: "Konum İznini Ver" düğmesi, pencere kapanmadan "En Yakın Hastane" ve "En Yakın Eczaneler" satırlarına döner; mesafe gelene kadar "En yakın aranıyor…" görünebilir.
- 4: Keşfet'te konuma göre en yakın hastaneler listelenir. Konum alınamazsa "Konumun alınamadı" penceresi çıkar.

### TC-ACIL-002 · Ülkeye göre ambulans numarası ve konum yokken 112

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Misafir · **İlgili risk:** #6
- **Ön koşul ve test verisi:** Uygulama verisi silinmiş, misafir olarak devam edilmiş; konum izni verilmemiş. Emülatör konumları: Londra (`-0.1276 51.5072`), New York (`-74.0060 40.7128`), Brüksel (`4.3517 50.8503`), İstanbul (`28.9784 41.0082`).
- **Teknik:** Denklik sınıfları: izin yok (yedek numara), farklı numaralı ülkeler; durum geçişi: pencere açıkken izin verilmesi.
- **Otomasyon:** Kısmen: `maestro/flows/emergency/emergency-number-by-country.yaml` (1, 2'de satırların gelmesi, 6; İstanbul'da). Engel: gerçek cihaz (uygulama Android'de yalnız yaklaşık konum istiyor; Android bunu uygulamaya en çok 10 dakikada bir, veri silinse de yeniler, bu yüzden emülatörde ülke değişimi geç gelir ve sonraki testlerin konumunu bozar: Londra, New York, Brüksel adımları elle, her ülke değişiminden sonra 10 dakika beklenerek).

**Adımlar**
1. Konumu Londra yap. "Acil durum"u aç; en üstteki kırmızı düğmenin metnine bak.
2. Pencerede "Konum İznini Ver"e dokun ve izni ver. Düğmenin metnine yeniden bak.
3. Pencereyi kapatıp yeniden aç.
4. Konumu New York yap; uygulamayı tamamen kapatıp aç, "Acil durum"u aç.
5. Konumu Brüksel yap; uygulamayı tamamen kapatıp aç, "Acil durum"u aç.
6. Konumu İstanbul yap; uygulamayı tamamen kapatıp aç, "Acil durum"u aç.

**Beklenen sonuç**
- 1: "Acil Yardım" penceresi açılır. Kırmızı düğmede "112 Acil Çağrı" ve altında "Doğrudan bağlan" yazar (izin olmadığı için ülke bilinmez, yedek numara). Altında "Konum İznini Ver" düğmesi var.
- 2: "Konum İznini Ver" yerine hastane ve eczane satırları gelir. Doğru davranış: ülke artık bilindiği için düğme "999 Acil Çağrı" olur. Bilinen hata (BUG-011): ülke yalnız pencere açılırken çözülüyor; düğme pencere kapatılıp açılana kadar "112 Acil Çağrı" kalıyor (emülatörde Londra'da görüldü).
- 3: Düğmede "999 Acil Çağrı" yazar.
- 4: Düğmede "911 Acil Çağrı" yazar.
- 5: Düğmede "100 Acil Çağrı" yazar.
- 6: Düğmede "112 Acil Çağrı" yazar.

### TC-ACIL-003 · Konum izni varken: en yakın hastane ve eczane satırları

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Hasta · **İlgili risk:** #6
- **Ön koşul ve test verisi:** Hasta hesabıyla giriş yapılmış, uygulamaya konum izni verilmiş, emülatör konumu İstanbul. apiv3'te İstanbul'da konumu olan hastane ve eczane kayıtları var.
- **Teknik:** Ekran denetimi; durum geçişi: aranıyor → sonuç / sonuç yok.
- **Otomasyon:** Kısmen: `maestro/flows/emergency/patient-nearest-facilities.yaml` (1; 2'de satırların aramayı bitirmesi, mesafe gelirse biçimi; İstanbul'da, hasta hesabıyla). Engel: gerçek cihaz (emülatör uygulamanın istediği doğrulukta taze konum vermiyor, satırlar "Yakında ara"da kalıyor: 2'deki kurum adı, kategori ve mesafe telefonda elle; 3 ve 4 konumu değiştirir, Android yaklaşık konumu uygulamaya geç verdiği için elle).

**Adımlar**
1. "Acil durum"u aç ve satırların yüklenmesini izle.
2. Satırlar yüklendikten sonra metinlerine bak.
3. Pencereyi kapat, konumu İstanbul'un yaklaşık 5 km ötesine al (ör. `29.0300 41.0500`), pencereyi yeniden aç.
4. Konumu yakınında kayıt olmayan bir yere al (ör. Atlantik Okyanusu, `-30.0000 30.0000`), uygulamayı kapatıp aç ve pencereyi aç.

**Beklenen sonuç**
- 1: Pencerede sırasıyla "Acil Yardım" başlığı, kırmızı "112 Acil Çağrı" düğmesi, "En Yakın Hastane" ve "En Yakın Eczaneler" satırları var; "Konum İznini Ver" yok. Yüklenirken satırların altında "En yakın aranıyor…" ve sağda dönen gösterge görünür.
- 2: Satır başlıkları en yakın hastanenin ve eczanenin adına dönüşür; altlarında kurumun kategorisi ve mesafe (ör. "Devlet Hastanesi · 1.2 km") yazar. Kurumun fotoğrafı varsa simgenin yerinde görünür, yüklenemezse simge kalır.
- 3: Satırlar yeni konuma göre yeniden aranır; mesafeler değişir (önceki sonuç önbellekten gösterilmez).
- 4: Sonuç gelmeyince başlıklar "En Yakın Hastane" ve "En Yakın Eczaneler" kalır, altlarında "Yakında ara" yazar. Numara bilinmeyen ülke için "112 Acil Çağrı" olur (doğrulanmalı).

### TC-ACIL-004 · "En Yakın Eczaneler" ve "En Yakın Hastane": en yakına göre sonuçlar

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** Misafir · **İlgili risk:** #6, #11
- **Ön koşul ve test verisi:** Misafir, konum izni verilmiş, emülatör konumu İstanbul.
- **Teknik:** Durum geçişi: ana sayfa → pencere → arama sonuçları → ana sayfa.
- **Otomasyon:** Yazılabilir: misafir, yalnız Android; yalnız okur.

**Adımlar**
1. "Acil durum"u aç; satırlar yüklenince "En Yakın Eczaneler" satırına dokun.
2. İlk birkaç sonucun mesafesine bak.
3. Geri dön.
4. "Acil durum"u yeniden aç; "En Yakın Hastane" satırına dokun.
5. Geri dön.

**Beklenen sonuç**
- 1: Pencere kapanır ve arama sonuçları kurum sekmesiyle, yalnız eczanelerle açılır; sıralama "En yakın"dır (doğrulanmalı: sıralama çipinin görünümü). Bu ilk arama sonuçları açılışında takip izni (ATT) sorusu çıkabilir (iOS).
- 2: Sonuçlar yakından uzağa sıralı; ilk sonuç penceredeki "En Yakın Eczaneler" satırındaki eczanedir.
- 3: Ana sayfaya dönülür; acil durum penceresi kapalıdır, ana sayfa dokunmalara yanıt verir.
- 4: Hastane sonuçları açılır. 50 km içinde acil servisi olan hastane varsa yalnız acil servisli hastaneler, yoksa bütün hastaneler yakınlığa göre listelenir. Olası hata (doğrulanmalı): ikinci durumda istek `has_emergency_service=false` ile gidiyor; sunucu bunu "acil servisi olmayanlar" diye süzerse acil servisli uzak hastaneler listeden düşer.
- 5: Ana sayfaya dönülür.

### TC-ACIL-005 · Cihazın konumu kapalıyken "Konumun alınamadı"

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** Misafir · **İlgili risk:** #6
- **Ön koşul ve test verisi:** Uygulamaya konum izni verilmiş ama cihazın konum servisi kapalı (Android: hızlı ayarlardan "Konum" kapalı; iOS: Ayarlar > Gizlilik > Konum Servisleri kapalı).
- **Teknik:** Hata tahmini; durum geçişi: servis kapalı → Ayarlar → servis açık.
- **Otomasyon:** Elle kalır: cihazın konum servisi ve sistem ayar ekranı elle yönetilir (TC-ANASAYFA-020 ile aynı).

**Adımlar**
1. "Acil durum"u aç.
2. "En Yakın Hastane" satırına dokun.
3. "Ayarları Aç"a dokun; konum servisini aç ve uygulamaya dön.
4. "Acil durum"u yeniden aç, satırlar yüklenince "En Yakın Hastane"ye dokun.

**Beklenen sonuç**
- 1: İzin olduğu için hastane ve eczane satırları görünür ama konum alınamadığından başlıklar "En Yakın Hastane" ve "En Yakın Eczaneler", altlarında "Yakında ara" yazar.
- 2: Acil durum penceresi kapanır; Android'de sistem önce konumu açmayı önerebilir (doğrulanmalı). Konum açılmazsa alttan "Konumun alınamadı" penceresi açılır: "Ayarlar'dan konum servislerini açıp tekrar dene.", "Ayarları Aç" ve "İptal".
- 3: Sistemin konum ayarları ekranı açılır (uygulamanın izin sayfası değil).
- 4: Satırlarda en yakın kurumların adı ve mesafesi görünür; dokununca hastane sonuçları açılır.

### TC-ACIL-006 · En yakın hastane araması başarısız olunca

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** Misafir · **İlgili risk:** #6
- **Ön koşul ve test verisi:** Konum izni verilmiş, emülatör konumu İstanbul. Proxy (Charles ya da mitmproxy) ile `GET /search/entities/` isteklerine 500 döndürülebiliyor. Uçak modu uygun değildir: o zaman bütün uygulamayı "İnternet bağlantısı yok" katmanı kaplar.
- **Teknik:** Hata tahmini.
- **Otomasyon:** Elle kalır: hata proxy ile üretilir.

**Adımlar**
1. Proxy kuralını aç; "Acil durum"u aç.
2. "En Yakın Hastane" satırına dokun.
3. Proxy kuralını kapat; "Acil durum"u yeniden aç ve "En Yakın Hastane"ye dokun.

**Beklenen sonuç**
- 1: Satırlar sonuç bulamaz; başlıklar "En Yakın Hastane" ve "En Yakın Eczaneler", altlarında "Yakında ara" yazar. Kırmızı arama düğmesi her durumda kullanılabilir kalır.
- 2: Doğru davranış: kullanıcı bir geri bildirim görür (hata mesajı) ya da yine de hastane sonuçları ekranı açılır ve orada hata/yeniden dene gösterilir; dokunuş boşa gitmez. Olası hata: acil servis ön kontrolü (`resolveHospitalEmergencyFilter`) hata yakalamadan bekleniyor; pencere kapanıyor ama hiçbir ekran açılmıyor ve hiçbir mesaj çıkmıyor.
- 3: Hastane sonuçları açılır.

### TC-ACIL-007 · Pencereyi kapatma yolları ve yeniden açınca taze konum

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** Misafir · **İlgili risk:** #6
- **Ön koşul ve test verisi:** Misafir ana sayfası, konum izni verilmiş.
- **Teknik:** Durum geçişi: pencere açık → kapalı (üç yol); hata tahmini (pencere katmanı kilitlenmesi).
- **Otomasyon:** Yazılabilir: misafir, yalnız Android; arama düğmesine dokunulmaz.

**Adımlar**
1. "Acil durum"u aç; karartılmış alana (pencerenin üstüne) dokun.
2. Yeniden aç; pencereyi aşağı kaydırarak kapat.
3. Yeniden aç; Android'de geri tuşuna bas.
4. "Acil durum"a hızlıca art arda üç kez dokun.
5. Pencereyi kapatıp ana sayfadaki arama kutusuna dokun.

**Beklenen sonuç**
- 1: Pencere kapanır.
- 2: Pencere kapanır.
- 3: Pencere kapanır, ana sayfada kalınır (doğrulanmalı: pencerenin kendi geri tuşu işleyicisi yok; uygulama arka plana giderse ya da önceki ekrana dönerse hata kaydı açılır).
- 4: Tek bir pencere açılır; üst üste binen ya da kapanmayan pencere olmaz.
- 5: Arama ekranı açılır; pencere kapandıktan sonra ana sayfa kilitlenmez. Her açılışta satırlar taze konumla yeniden aranır.

### TC-ACIL-008 · iOS simülatöründe arama düğmesi: "Çağrı açılamadı"

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** Misafir · **İlgili risk:** #6
- **Ön koşul ve test verisi:** **Yalnız iOS simülatörü** ("MF QA iPhone 17"). Gerçek telefonda ve Android emülatöründe bu senaryo koşulmaz (güvenlik kuralı; Android emülatöründe numara çeviriciye geçer).
- **Teknik:** Hata tahmini: arama açılamayan cihaz.
- **Otomasyon:** Elle kalır: arama düğmesine otomasyonda hiç dokunulmaz.

**Adımlar**
1. Simülatörde olduğunu (cihaz adının "Simulator" olduğunu) doğrula. "Acil durum"u aç ve kırmızı "112 Acil Çağrı" düğmesine dokun.
2. Uyarıdaki tek düğmeye dokun (sistem metni, "OK" ya da "Tamam").

**Beklenen sonuç**
- 1: Arama başlamaz; "Çağrı açılamadı" başlıklı ve "Telefon çeviricisini açıp yerel acil tıbbi numarayı elle arayın." metinli uyarı çıkar.
- 2: Uyarı kapanır; acil durum penceresi açık kalır (doğrulanmalı).

### TC-ACIL-009 · Acil penceresindeki "En yakın eczaneler/hastaneler" sonuçları yakına göre ve acil filtresiyle açılır

- **Durum:** Taslak (1.6.7 (256), `a93674e7`): koddan yazıldı, ilk koşuda gözden geçirilecek.
- **Sürüm:** 1.6.7 (45) ve sonrası (`a20f0b63`): sonuç ekranı yeniden yazıldı; kodda sıralama, konum ve acil servis parametreleri yeni ekrana taşınmıyor (olası hata).
- **Öncelik:** P0 · **Rol:** Misafir · **İlgili risk:** #11
- **Ön koşul ve test verisi:** Konum izni verilmiş, cihaz İstanbul'da (emülatör). Acil penceresi ana sayfadan açılır.
- **Teknik:** Hata tahmini: yeniden yazımda kaybolan rota parametreleri.
- **Otomasyon:** Yazılabilir: misafir; `maestro/flows/emergency/patient-nearest-facilities.yaml` ilk adımları kapsıyor, sıralama etiketi kontrolü eklenmeli.

**Adımlar**
1. Ana sayfada acil düğmesine dokun; "En yakın eczaneler" satırına dokun.
2. Sonuç ekranındaki sıralama etiketine, konum çipine ve ilk kartların mesafesine bak.
3. Geri dön; "En yakın hastaneler" ile aynısını yap.

**Beklenen sonuç**
- 1–2: Sonuçlar "En yakın" sıralamasıyla ve yalnız acil hizmeti olan kurumlarla açılır; ilk kartlar en yakın olanlardır, konum çipi bulunduğun yeri gösterir.
- Olası hata: kod okumasına göre sıralama "Önerilen" olarak açılıyor ve acil servis filtresi uygulanmıyor. Böyle görünürse hata kaydı açılır (ekran görüntüsüyle).
- 3: Hastaneler için de aynısı.
