# Ana sayfa

Kimlik öneki: `TC-ANASAYFA`. Alttaki ilk sekme "Ana Sayfa": üst kısım (misafirde "Giriş yap", üyede kimlik çipi ve bildirim zili), arama kutusu ve popüler arama çipleri, "Hızlı erişim" (Acil durum, Atlas, Listeler, Mesajlar), "Teklif al" kartı, "Yakınımdakiler", "Önerilen uzmanlar", "Alana göre keşfet", "Popüler destinasyonlar", "Topluluktan" ve üyede "Senin için". Ana sayfadaki "Giriş yap": TC-GIRIS-018. Açılan pencerelerin kendi senaryoları: acil durum `emergency.md`, teklif formu `my-request-quote.md`. Okuma kuralları: `README.md`.

Tırnak içindeki metinler Türkçe arayüzden (`src/i18n/tr.json`, `d3c1e889`), davranışlar `src/app/screens/home/` kodundan alındı; misafir ana sayfasının üst yarısı dil turunun ekran görüntüsüyle (iOS, 2026-10-31) karşılaştırıldı.

## Senaryo listesi

| Kimlik | Başlık | Öncelik | Otomasyon |
|---|---|---|---|
| TC-ANASAYFA-001 | Misafirin ana sayfası: ilk görünüm | P1 | yazılabilir |
| TC-ANASAYFA-002 | Arama kutusundan arama ekranına geçiş | P1 | yazılabilir |
| TC-ANASAYFA-003 | Popüler arama çipinden sonuçlara geçiş | P2 | yazılabilir |
| TC-ANASAYFA-004 | Hızlı erişim: "Acil durum" penceresi | P1 | yazılabilir |
| TC-ANASAYFA-005 | Hızlı erişim: "Atlas" ve "Listeler" sayfaları | P2 | yazılabilir |
| TC-ANASAYFA-006 | Misafirde "Mesajlar" kısayolu giriş penceresini açar | P1 | otomatik |
| TC-ANASAYFA-007 | "Teklif al": "Nasıl çalışır?" ve "Ücretsiz teklif al" | P1 | yazılabilir |
| TC-ANASAYFA-008 | Yakınımdakiler: konum izni ve kategori çipleri | P1 | yazılabilir |
| TC-ANASAYFA-009 | Yakınımdakiler kartından profile ve konsültasyon formuna geçiş | P2 | kısmen (1, 3, 4 otomatik) |
| TC-ANASAYFA-010 | Misafirde eczane kartındaki "Ara" giriş penceresini açar | P2 | yazılabilir |
| TC-ANASAYFA-011 | Üyede eczane kartındaki "Ara" telefon uygulamasını açar | P2 | engelli: onay gerekli, gerçek cihaz |
| TC-ANASAYFA-012 | Önerilen uzmanlar: meslek çipleri, kart ve "Tümünü gör" | P2 | yazılabilir |
| TC-ANASAYFA-013 | Alana göre keşfet: alan kartları ve "Keşfet" | P2 | yazılabilir |
| TC-ANASAYFA-014 | Popüler destinasyonlar ve Topluluktan | P2 | yazılabilir |
| TC-ANASAYFA-015 | Aşağı çekerek yenileme | P2 | yazılabilir |
| TC-ANASAYFA-016 | Hastanın ana sayfası: kimlik çipi, bildirimler ve "Senin için" | P1 | otomatik |
| TC-ANASAYFA-017 | Sağdan sola dilde (Arapça) ana sayfa | P2 | elle kalır |
| TC-ANASAYFA-018 | Yakınımdakiler: konum izni reddedilince "Konum izni gerekli" penceresi | P1 | otomatik (Android) |
| TC-ANASAYFA-019 | Yakınımdakiler: Ayarlar'dan izin verip uygulamaya dönünce konum alınır | P1 | elle kalır |
| TC-ANASAYFA-020 | Yakınımdakiler: cihazın konumu kapalıyken "Konumun alınamadı" penceresi | P1 | elle kalır |
| TC-ANASAYFA-021 | Yakınımdakiler: sekme sırası sonuca göre ve "Size en yakın" modu | P1 | yazılabilir |
| TC-ANASAYFA-022 | Yakınımdakiler: ilk çip "Tümü" seçili gelir, türler karışık ve yakına göre | P1 | yazılabilir |

**Ortak ön koşullar**
- Test ortamı (apiv3): kullanımdaki test paketi. Emülatör `MF_QA_Pixel` (Türkçe, konum İstanbul), iOS simülatörü "MF QA iPhone 17" ya da uygulama dili Türkçe olan telefon.
- Misafir senaryoları temiz başlar: uygulama verisi silinerek açılır, karşılama ekranında "Misafir olarak devam et"e dokunulur (TC-GIRIS-016).
- Kartlar (hastane, uzman, destinasyon, gönderi) ve popüler aramalar sunucudan gelir ve değişebilir. Senaryolar belirli bir ad beklemez; ekranda ilk görüneni kullanır.
- Bölümler ekrana yaklaştıkça yüklenir; yüklenirken kartların yerinde gri iskelet görünür. Bir bölüm yüklenemezse yerinde "Tekrar dene" çıkar; bu senaryolarda çıkmamalıdır.
- "Mesajlar" hem "Hızlı erişim"de hem alttaki sekmede var; adımlar hangisine dokunulacağını söyler.
- Acil durum penceresindeki arama düğmesine hiçbir koşulda dokunulmaz (`emergency.md`, güvenlik kuralı). Bir eczane ya da kurum telefonla aranmaz.

### TC-ANASAYFA-001 · Misafirin ana sayfası: ilk görünüm

- **Öncelik:** P1 · **Rol:** Misafir · **İlgili risk:** #11
- **Ön koşul ve test verisi:** Temiz başlangıç, misafir olarak devam edildi.
- **Teknik:** Ekran denetimi.
- **Otomasyon:** Yazılabilir: misafir; yalnız okur.

**Adımlar**
1. Ana sayfanın üst kısmına bak.
2. Sayfayı en alta kadar yavaş yavaş kaydır.

**Beklenen sonuç**
- 1: Solda "Medifinder'a" ve altında "Hoş geldin", sağda "Giriş yap" var. Altında "Doktor, klinik ya da tedavi ara" yazan arama kutusu, onun altında yana kayan popüler arama çipleri (ör. "Plastik Cerrahi"; sunucudan gelir, gelmezse şerit hiç görünmez). Sonra "Hızlı erişim" ve dört kutucuk: "Acil durum", "Atlas", "Listeler", "Mesajlar". Sonra "Teklif al", sağında "Nasıl çalışır?", altında "Yeni bir tedavi için teklif al" kartı ve kartta "Ücretsiz teklif al". Bildirim zili ve "Senin için" misafirde yoktur. Alttaki sekmelerde "Ana Sayfa" seçilidir.
- 2: Bölümler şu sırayla gelir: "Yakınımdakiler", "Önerilen uzmanlar", "Alana göre keşfet", "Popüler destinasyonlar", "Topluluktan". Her bölüm önce gri iskelet, sonra kartlarla görünür; hiçbirinde "Tekrar dene" çıkmaz.

### TC-ANASAYFA-002 · Arama kutusundan arama ekranına geçiş

- **Öncelik:** P1 · **Rol:** Misafir · **İlgili risk:** #11
- **Ön koşul ve test verisi:** Misafir ana sayfası.
- **Teknik:** Durum geçişi: ana sayfa → arama → ana sayfa.
- **Otomasyon:** Yazılabilir: misafir; yalnız okur, arama yapılmaz.

**Adımlar**
1. "Doktor, klinik ya da tedavi ara" kutusuna dokun.
2. Hiçbir şey yazmadan "Geri dön" okuna dokun.

**Beklenen sonuç**
- 1: Arama ekranı açılır; arama alanında "Doktor, klinik veya tedavi ara" yazar (ana sayfadakinde "ya da", burada "veya"), imleç alandadır ve klavye kendiliğinden açılır.
- 2: Ana sayfaya dönülür.

### TC-ANASAYFA-003 · Popüler arama çipinden sonuçlara geçiş

- **Öncelik:** P2 · **Rol:** Misafir · **İlgili risk:** #11
- **Ön koşul ve test verisi:** Misafir ana sayfası, arama kutusunun altında popüler arama çipleri var.
- **Teknik:** Durum geçişi: ana sayfa → sonuçlar → ana sayfa.
- **Otomasyon:** Yazılabilir: misafir; çipin metni koşuda ekrandan okunur.

**Adımlar**
1. İlk popüler arama çipinin metnini not et ve ona dokun.
2. Geri dön.

**Beklenen sonuç**
- 1: Arama sonuçları o çipin tedavisine ya da uzmanlığına göre süzülmüş açılır; çip bir kurum türüne aitse "Kurum", değilse "Uzman" sekmesi seçilidir (doğrulanmalı).
- 2: Ana sayfaya dönülür.

### TC-ANASAYFA-004 · Hızlı erişim: "Acil durum" penceresi

- **Öncelik:** P1 · **Rol:** Misafir · **İlgili risk:** #6
- **Ön koşul ve test verisi:** Misafir ana sayfası.
- **Teknik:** Durum geçişi: ana sayfa → pencere → ana sayfa.
- **Otomasyon:** Yazılabilir: misafir; pencerenin açıldığı ve kapandığı kontrol edilir, arama düğmesine dokunulmaz.

**Adımlar**
1. "Hızlı erişim"deki "Acil durum"a dokun.
2. Pencereyi aşağı kaydırarak kapat.

**Beklenen sonuç**
- 1: Alttan "Acil Yardım" penceresi açılır. İçeriği `emergency.md` senaryolarında; arama düğmesine dokunulmaz.
- 2: Pencere kapanır; ana sayfa dokunmalara yanıt verir (ör. arama kutusu açılır).

### TC-ANASAYFA-005 · Hızlı erişim: "Atlas" ve "Listeler" sayfaları

- **Öncelik:** P2 · **Rol:** Misafir
- **Ön koşul ve test verisi:** Misafir ana sayfası. Sayfalar test sunucusundan değil, medifinder.com web sitesinden gelir.
- **Teknik:** Durum geçişi: ana sayfa → uygulama içi tarayıcı → ana sayfa.
- **Otomasyon:** Yazılabilir: misafir; yalnız okur.

**Adımlar**
1. "Hızlı erişim"deki "Atlas"a dokun.
2. Sol üstteki kapatma (X) simgesine dokun.
3. "Listeler"e dokun.
4. Kapatma (X) simgesine dokun.

**Beklenen sonuç**
- 1: Uygulama içi tarayıcı açılır. Üstteki adres çubuğunda kilit simgesi ve "medifinder.com" yazar; sayfa sitenin Türkçe Atlas sayfasıdır (`medifinder.com/tr/atlas/`). Üstte "Atlas" başlığı yoktur, tarayıcı yalnız alan adını gösterir.
- 2: Ana sayfaya dönülür.
- 3: Aynı tarayıcıda sitenin Türkçe listeler sayfası açılır (`medifinder.com/tr/listeler/`).
- 4: Ana sayfaya dönülür.

### TC-ANASAYFA-006 · Misafirde "Mesajlar" kısayolu giriş penceresini açar

- **Öncelik:** P1 · **Rol:** Misafir · **İlgili risk:** #2
- **Ön koşul ve test verisi:** Misafir ana sayfası.
- **Teknik:** Yetki: misafir, giriş isteyen bir işleme dokunur.
- **Otomasyon:** Otomatik: `maestro/flows/home/guest-messages-shortcut-auth.yaml` (1–2). 2026-11-02'de emülatörde (Android 16, 1.6.6 (248)) 3/3 geçti; iOS'ta koşturulmadı.

**Adımlar**
1. "Hızlı erişim"deki "Mesajlar" kutucuğuna dokun (alttaki "Mesajlar" sekmesine değil).
2. Pencereyi aşağı kaydırarak kapat.

**Beklenen sonuç**
- 1: Mesajlar açılmaz; alttan giriş penceresi açılır: "Medifinder'a Hoş Geldiniz" ve "E-posta veya kullanıcı adı" görünür.
- 2: Pencere kapanır, misafir ana sayfası görünür.

### TC-ANASAYFA-007 · "Teklif al": "Nasıl çalışır?" ve "Ücretsiz teklif al"

- **Öncelik:** P1 · **Rol:** Misafir · **İlgili risk:** #14, #6
- **Ön koşul ve test verisi:** Misafir ana sayfası.
- **Teknik:** Durum geçişi: ana sayfa → pencere → ana sayfa.
- **Otomasyon:** Yazılabilir: misafir; teklif gönderilmez.

**Adımlar**
1. "Teklif al" başlığının sağındaki "Nasıl çalışır?"a dokun.
2. Pencereyi aşağı kaydırarak kapat.
3. Karttaki "Ücretsiz teklif al"a dokun.
4. Hiçbir şey seçmeden pencereyi kapat.

**Beklenen sonuç**
- 1: Alttan "Teklif nasıl çalışır?" penceresi açılır; üç adım anlatılır: "Ne istediğini yaz", "Teklifler gelsin", "Karşılaştır, seç". Altta "Ücretsiz teklif al" düğmesi var.
- 2: Pencere kapanır, ana sayfa yerindedir.
- 3: Alttan teklif penceresi açılır; ilk soru "Ne için teklif istiyorsun?", altında "Uzmanlık ara · örn. Saç ekimi, Diş, Göz" yazan arama alanı ve "Popüler" alanlar var. Formun devamı `my-request-quote.md` senaryolarında.
- 4: Pencere kapanır, teklif gönderilmez, ana sayfa yerindedir.

### TC-ANASAYFA-008 · Yakınımdakiler: konum izni ve kategori çipleri

- **Öncelik:** P1 · **Rol:** Misafir · **İlgili risk:** #11
- **Ön koşul ve test verisi:** Misafir ana sayfası, temiz kurulum: uygulamaya konum izni verilmemiş (izin açılışta sorulmaz). Cihazın konumu İstanbul.
- **Teknik:** Durum geçişi: konum izni yok → izin verildi; denklik sınıfları: dört kategori.
- **Otomasyon:** Yazılabilir: misafir; konum izni koşuda verilir.

**Adımlar**
1. "Yakınımdakiler" bölümüne kaydır.
2. "Konumu aç"a dokun, sistemin sorduğu konum iznini ver (uygulamayı kullanırken).
3. "Eczaneler", "Klinikler" ve "Doktorlar" çiplerine sırayla dokun.
4. Seçili çipe yeniden dokun.
5. Alt satırda bir alt kategori seç, sonra "Tümü"ye dokun.

**Beklenen sonuç**
- 1: Çipler "Hastaneler", "Eczaneler", "Klinikler", "Doktorlar" (adları sunucudan gelir); "Hastaneler" seçili. Çiplerin altında "Yakınındakileri görmek için konum izni ver" ve "Konumu aç" yazar. Kartlar konumu beklemeden gelir.
- 2: İzin verilince yazı ve düğme kaybolur; kartlar 50 km içindekilerle, en yakından başlayarak yenilenir ve liste boşalmaz. Hiç sonuç yoksa "50 km içinde sonuç bulunamadı" yazar.
- 3: Her çip kendi kartlarını getirir; kartın sağ üstünde türü yazar (ör. "Hastane"). Eczane kartlarında "Profil" ve "Ara", diğerlerinde "Profil" ve "Konsültasyon al" düğmeleri var. Alt kategorisi olan çip seçilince altında "Tümü" ile başlayan ikinci bir çip satırı açılır.
- 4: İkinci satır kapanır; yeniden dokununca açılır.
- 5: Kartlar seçilen alt kategoriye göre süzülür; "Tümü" hepsini geri getirir. Sonuç yoksa "50 km içinde sonuç bulunamadı" yazar.

### TC-ANASAYFA-009 · Yakınımdakiler kartından profile ve konsültasyon formuna geçiş

- **Öncelik:** P2 · **Rol:** Misafir · **İlgili risk:** #12, #14
- **Ön koşul ve test verisi:** Misafir ana sayfası; "Yakınımdakiler"de "Hastaneler" seçili, en az bir kart var.
- **Teknik:** Durum geçişi: kart → profil → ana sayfa; kart → form → ana sayfa.
- **Otomasyon:** Kısmen: `maestro/flows/quote/guest-consultation-entry-points.yaml` (1, 3, 4: ilk kartın formu, aynı kartın profilinde kartın adı; yalnız Android, TC-TEKLIF-013). Kalanı yazılabilir (2: dönüşte çipin seçili kalması). Profil açılışı görüntülenme sayar, bu yüzden canlıda koşmaz.

**Adımlar**
1. İlk kartın adını not et ve kartta "Profil"e dokun.
2. Geri dön.
3. Aynı kartta "Konsültasyon al"a dokun.
4. Hiçbir şey göndermeden geri dön.

**Beklenen sonuç**
- 1: O kurumun profili açılır; profilde kartın adı yazar.
- 2: Ana sayfaya dönülür; "Yakınımdakiler"de aynı çip seçili kalır (doğrulanmalı).
- 3: Misafire de giriş penceresi değil, "Talep Gönder" formu açılır; formda kurumun adı yazmaz, ilk adımda profil notu ("MediFinder, sizi mevcut en iyi kliniklerle eşleştirmek için ziyaret ettiğiniz profili referans olarak kullanacak.") ve "Sonraki Adım (1/2)" görünür (2026-11-11, 1.6.7 (250)).
- 4: Ana sayfaya dönülür, talep gönderilmez.

### TC-ANASAYFA-010 · Misafirde eczane kartındaki "Ara" giriş penceresini açar

- **Öncelik:** P2 · **Rol:** Misafir
- **Ön koşul ve test verisi:** Misafir ana sayfası; "Yakınımdakiler"de "Eczaneler" seçili, en az bir kart var.
- **Teknik:** Yetki: misafir, giriş isteyen bir işleme dokunur.
- **Otomasyon:** Yazılabilir: misafir; arama başlamaz.

**Adımlar**
1. Bir eczane kartında "Ara"ya dokun.
2. Pencereyi aşağı kaydırarak kapat.

**Beklenen sonuç**
- 1: Telefon uygulaması açılmaz; alttan giriş penceresi açılır ("Medifinder'a Hoş Geldiniz"). Misafire eczanenin numarası gizli gelir.
- 2: Pencere kapanır, ana sayfa yerindedir.

### TC-ANASAYFA-011 · Üyede eczane kartındaki "Ara" telefon uygulamasını açar

- **Öncelik:** P2 · **Rol:** Hasta
- **Ön koşul ve test verisi:** Hasta hesabıyla giriş yapılmış, gerçek telefon; "Yakınımdakiler"de "Eczaneler" seçili.
- **Teknik:** Durum geçişi: kart → telefon uygulaması → uygulama.
- **Otomasyon:** Engelli. Engel: onay gerekli (dokunuş eczanenin iletişim sayacına kayıt yazar); gerçek cihaz (simülatör arama yapamaz).

**Adımlar**
1. Bir eczane kartında "Ara"ya dokun.
2. Telefon uygulamasında arama düğmesine basmadan uygulamaya geri dön.

**Beklenen sonuç**
- 1: Düğme kısa süre yükleniyor görünür, sonra telefon uygulaması eczanenin numarasıyla açılır; arama kendiliğinden başlamaz (iPhone'da önce onay sorulur). Numarası olmayan eczanede düğme pasifleşir.
- 2: Uygulamaya, ana sayfaya dönülür.

### TC-ANASAYFA-012 · Önerilen uzmanlar: meslek çipleri, kart ve "Tümünü gör"

- **Öncelik:** P2 · **Rol:** Misafir · **İlgili risk:** #11, #12
- **Ön koşul ve test verisi:** Misafir ana sayfası.
- **Teknik:** Denklik sınıfları: "Tümü" ve dört meslek.
- **Otomasyon:** Yazılabilir: misafir; yalnız okur. Profil açılışı görüntülenme sayar, bu yüzden canlıda koşmaz.

**Adımlar**
1. "Önerilen uzmanlar"a kaydır, çiplere sırayla dokun.
2. "Tümü" seçiliyken "Tümünü gör"e dokun, sonra geri dön.
3. Bir meslek çipi seçiliyken "Tümünü gör"e dokun, sonra geri dön.
4. Bir uzman kartına dokun.

**Beklenen sonuç**
- 1: Çipler "Tümü" ile başlar, sonra dört meslek gelir: doktor, diş hekimi, psikolog, veteriner (adları sunucudan gelir). Her çip kendi uzmanlarını getirir, en çok 10 kart; uzman yoksa "Bu kategoride henüz sonuç yok" yazar.
- 2: Arama sonuçları "Uzman" sekmesinde, süzgeçsiz açılır.
- 3: Arama sonuçları "Uzman" sekmesinde, seçilen meslekle süzülmüş açılır (doğrulanmalı).
- 4: Uzmanın profili açılır.

### TC-ANASAYFA-013 · Alana göre keşfet: alan kartları ve "Keşfet"

- **Öncelik:** P2 · **Rol:** Misafir · **İlgili risk:** #11
- **Ön koşul ve test verisi:** Misafir ana sayfası.
- **Teknik:** Denklik sınıfları: kurum aramasına giden alanlar ve uzman aramasına giden alan ("Psikoterapi").
- **Otomasyon:** Yazılabilir: misafir; yalnız okur.

**Adımlar**
1. "Alana göre keşfet"e kaydır, kartları yana kaydırarak say.
2. "Diş tedavileri" kartında "Doktor ve klinikleri gör"e dokun, sonra geri dön.
3. "Psikoterapi" kartına dokun, sonra geri dön.
4. Başlığın sağındaki "Keşfet"e dokun.

**Beklenen sonuç**
- 1: Başlığın altında "Yakınında ya da dünyada." yazar. Altı kart var: "Estetik cerrahi", "Diş tedavileri", "Tüp bebek", "Psikoterapi", "Saç ekimi", "Göz tedavileri"; her birinde kısa açıklama (ör. "İmplant, ortodonti ve estetik diş") ve "Doktor ve klinikleri gör".
- 2: Arama sonuçları diş tedavilerine süzülmüş, "Kurum" sekmesinde açılır.
- 3: Arama sonuçları psikologlara süzülmüş, "Uzman" sekmesinde açılır.
- 4: Arama sonuçları süzgeçsiz, "Tümü" sekmesinde açılır. Ana sayfadan aramada "Tümü" sekmesinin açılmadığı bildirilmişti (risk #11, doğrulanmalı).

### TC-ANASAYFA-014 · Popüler destinasyonlar ve Topluluktan

- **Öncelik:** P2 · **Rol:** Misafir · **İlgili risk:** #11, #7
- **Ön koşul ve test verisi:** Misafir ana sayfası.
- **Teknik:** Durum geçişi: kart → sonuçlar ya da gönderi → ana sayfa.
- **Otomasyon:** Yazılabilir: misafir; yalnız okur.

**Adımlar**
1. "Popüler destinasyonlar"a kaydır, ilk karta dokun, sonra geri dön.
2. Aynı bölümde "Tümünü gör"e dokun, sonra geri dön.
3. "Topluluktan"a kaydır, ilk gönderiye dokun, sonra geri dön.
4. Aynı bölümde "Tümünü gör"e dokun.

**Beklenen sonuç**
- 1: Başlığın altında "Ülkelere göre öne çıkan tedaviler" yazar, kartlarda ülke adı var. Karta dokununca arama sonuçları o ülke ve tedaviye göre süzülmüş açılır (doğrulanmalı).
- 2: Arama sonuçları "Kurum" sekmesinde açılır.
- 3: Gönderinin ayrıntısı açılır; misafir okur, yorum yazmak giriş ister.
- 4: Alttaki "Topluluk" sekmesine geçilir.

### TC-ANASAYFA-015 · Aşağı çekerek yenileme

- **Öncelik:** P2 · **Rol:** Misafir
- **Ön koşul ve test verisi:** Misafir ana sayfası, sayfanın en üstü, bölümler yüklenmiş.
- **Teknik:** Durum geçişi: yüklü → yenileniyor → yüklü.
- **Otomasyon:** Yazılabilir: misafir; yalnız okur.

**Adımlar**
1. Sayfanın en üstünde ekranı aşağı çekip bırak.

**Beklenen sonuç**
- 1: Üstte yenileme göstergesi döner ve kaybolur. Bölümler yeniden yüklenir; ekran boşalmaz, "Tekrar dene" çıkmaz (doğrulanmalı: yenilenirken kartların gri iskelete dönüp dönmediği).

### TC-ANASAYFA-016 · Hastanın ana sayfası: kimlik çipi, bildirimler ve "Senin için"

- **Öncelik:** P1 · **Rol:** Hasta · **İlgili risk:** #4, #9
- **Ön koşul ve test verisi:** Test ortamında hasta hesabıyla giriş yapılmış (Hesaplar sayfası).
- **Teknik:** Rol karşılaştırması: misafir ve üye.
- **Otomasyon:** Otomatik: `maestro/flows/home/patient-home-top.yaml` (1–4). Hesap menüsünün satırlarını yalnız Android'de kontrol eder (iOS'ta alttan açılan pencerenin içi görünmez).

**Adımlar**
1. Ana sayfanın üst kısmına bak.
2. Sağ üstteki bildirim ziline dokun, sonra "Ana Sayfa" sekmesine dön.
3. Soldaki kimlik çipine dokun, açılan pencereyi kapat.
4. "Hızlı erişim"deki "Mesajlar"a dokun.

**Beklenen sonuç**
- 1: "Hoş geldin" ve "Giriş yap" yoktur; solda hesabın kimlik çipi, sağda "Bildirimler" zili var (okunmamış bildirim varsa zilde nokta). Hesabın ilacı ya da yanıt bekleyen teklifi varsa "Hızlı erişim"den önce "Senin için" bölümü çıkar (ör. "İlaç hatırlatıcın" ve "İlacı aldım", "Teklifin iletildi" ve "Teklifi aç"); hiçbiri yoksa bölüm hiç görünmez.
- 2: "Mesajlar" sekmesi "Bildirimler" bölümüyle açılır.
- 3: Alttan hesap menüsü açılır: en üstte hesabın kendi satırı, sonra "Profil değiştir", "Ayarlar", "Yardım ve destek", "Çıkış yap"; aşağı kaydırınca kapanır.
- 4: Giriş penceresi açılmaz; "Mesajlar" sekmesi mesaj listesiyle açılır.

### TC-ANASAYFA-017 · Sağdan sola dilde (Arapça) ana sayfa

- **Öncelik:** P2 · **Rol:** Misafir
- **Ön koşul ve test verisi:** Uygulama Arapça açılmış. iOS simülatöründe panelin "Dil kontrolü" bunu yapar ve ana sayfanın ekran görüntüsünü rapora koyar; telefonda uygulamanın dili Arapça seçilir.
- **Teknik:** Görsel denetim.
- **Otomasyon:** Elle kalır: hizalama, okların yönü ve çevirinin anlamı görsel yargıdır; Dil kontrolü ekran görüntüsünü alır.

**Adımlar**
1. Arapça ana sayfaya bak; çip şeritlerini ve kartları yana, sayfayı aşağı kaydır.

**Beklenen sonuç**
- 1: Düzen sağdan sola döner: başlıklar sağda, çip şeritleri ve kartlar sağdan başlar; "Nasıl çalışır?", "Ücretsiz teklif al" ve "Yakınımdakiler" çiplerindeki oklar sola bakar. Alttaki sekme adları doğru anlamdadır. 2026-10-31 dil turunun görüntüsünde oklar dönmemişti, popüler arama çipleri ekranın ortasından başlıyordu ve sekme adları yanlış anlamdaydı ("Ana Sayfa" için "بيت", ev; "Keşfet" için "يبحث", arıyor; "Topluluk" için "يٌطعم", besliyor). Hata kaydı henüz yazılmadı.

### TC-ANASAYFA-018 · Yakınımdakiler: konum izni reddedilince "Konum izni gerekli" penceresi

- **Öncelik:** P1 · **Rol:** Misafir · **İlgili risk:** #11
- **Sürüm:** 1.6.6 (40) ve sonrası (`219c80d0`): izin reddinde Ayarlar'a yönlendiren pencere bu sürümde geldi; önceki paketlerde "Konumu aç" reddedilince hiçbir şey olmuyordu. `510ef2c0`'dan beri pencere alttan açılıyor ve mesajı değişti (aşağıdaki metin bu sürümün).
- **Ön koşul ve test verisi:** Misafir ana sayfası, temiz kurulum: uygulamaya konum izni verilmemiş. Cihazın konumu açık.
- **Teknik:** Durum geçişi: izin yok → reddedildi → kalıcı reddedildi; hata tahmini: sistem diyaloğu göstermeden gelen ret.
- **Otomasyon:** Otomatik: `maestro/flows/home/nearby-location-denied.yaml` (1–5), yalnız Android. Adımlar ve metinler 2026-11-02'de emülatörde (Android 16, 1.6.6 (248)) doğrulandı, alttan açılan yeni pencereyle 2026-11-04'te yeniden (1.6.6 (248) `9ad24e77`, 3/3); iOS cümleleri doğrulanmadı.

**Adımlar**
1. "Yakınımdakiler" bölümüne kaydır, "Konumu aç"a dokun. Sistemin sorduğu konum izninde "İzin verme"ye dokun.
2. Açılan pencerede "İptal"e dokun.
3. "Konumu aç"a yeniden dokun; sistem yine sorarsa yine "İzin verme"ye dokun.
4. Pencerenin dışındaki karartılmış alana dokun.
5. "Konumu aç"a bir kez daha dokun. Android'de pencere açıkken sistemin geri tuşuna bas.

**Beklenen sonuç**
- 1: Alttan bir pencere açılır: başlık "Konum izni gerekli", altında "Yakınındaki yerleri gösterebilmemiz için Ayarlar'dan konum iznini aç.", düğmeler "Ayarları Aç" ve "İptal". iOS'ta pencere "İzin Verme"nin hemen ardından çıkar (doğrulanmalı).
- 2: Pencere kapanır. "Yakınındakileri görmek için konum izni ver" ve "Konumu aç" yerinde kalır; kartlar boşalmaz.
- 3: Aynı pencere yeniden açılır. Sistem artık sormuyorsa (Android'de ikinci retten sonra, iOS'ta ilk retten sonra) pencere sistem diyaloğu olmadan doğrudan çıkar; dokunuş hiçbir zaman sessiz kalmaz.
- 4: Pencere kapanır; pencerenin içindeki metne dokunmak onu kapatmaz.
- 5: Pencere açılır ve geri tuşuyla kapanır; uygulama ana sayfada kalır.

### TC-ANASAYFA-019 · Yakınımdakiler: Ayarlar'dan izin verip uygulamaya dönünce konum alınır

- **Durum:** Taslak (1.6.6, 219c80d0): koddan yazıldı, ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Misafir · **İlgili risk:** #11
- **Sürüm:** 1.6.6 (40) ve sonrası (`219c80d0`): "Ayarları Aç" ve dönüşte konumun yeniden denenmesi bu sürümde geldi.
- **Ön koşul ve test verisi:** TC-ANASAYFA-018'in 3. adımındaki durum: konum izni kalıcı reddedilmiş, cihazın konumu açık (İstanbul).
- **Teknik:** Durum geçişi: kalıcı ret → Ayarlar'da izin → uygulamaya dönüş.
- **Otomasyon:** Elle kalır: izin uygulamanın dışında, sistemin Ayarlar ekranında verilir; bu ekran cihaz üreticisine ve Android sürümüne göre değişir.

**Adımlar**
1. "Konumu aç"a dokun, açılan pencerede "Ayarları Aç"a dokun.
2. Ayarlar'da konum iznini "Yalnızca uygulama kullanılırken" yap, uygulamaya geri dön.
3. Adım 1'i yeniden yap; Ayarlar'da hiçbir şeyi değiştirmeden uygulamaya dön (bunun için önce izni Ayarlar'dan yeniden "İzin verme"ye çek).

**Beklenen sonuç**
- 1: Pencere kapanır, sistemin Ayarlar uygulamasında MediFinder'ın kendi sayfası (izinleri) açılır.
- 2: Uygulama ana sayfada açılır; "Yakınındakileri görmek için konum izni ver" ve "Konumu aç" birkaç saniye içinde kaybolur, kartlar 50 km içindekilerle, en yakından başlayarak yenilenir. Pencere yeniden çıkmaz.
- 3: Dönüşte pencere çıkmaz; "Konumu aç" yerinde kalır, kartlar boşalmaz.

### TC-ANASAYFA-020 · Yakınımdakiler: cihazın konumu kapalıyken "Konumun alınamadı" penceresi

- **Durum:** Taslak (1.6.6, 219c80d0): koddan yazıldı, ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Misafir · **İlgili risk:** #11
- **Sürüm:** 1.6.6 (40) ve sonrası (`219c80d0`): konum servisi denetimi ve "Konumun alınamadı" penceresi bu sürümde geldi.
- **Ön koşul ve test verisi:** Misafir ana sayfası. Cihazın konumu (Hızlı ayarlar > "Konum") kapalı. Uygulamaya konum izni verilmemiş.
- **Teknik:** Durum geçişi: izin var, servis kapalı → servis açıldı; platform farkı (Android ve iOS).
- **Otomasyon:** Elle kalır: cihazın konum servisi Android'in Ayarlar ekranında açılıp kapatılır; Google'ın "Konum doğruluğu" penceresinde "Etkinleştir"e otomatik testte dokunulmaz (`maestro/subflows/dismiss-location-settings.yaml`).

**Adımlar**
1. "Yakınımdakiler"de "Konumu aç"a dokun, sistemin sorduğu konum iznini ver (uygulamayı kullanırken).
2. Android: ardından çıkan Google penceresinde ("Konum doğruluğu" ya da cihazın konumunu açmayı soran pencere) "Hayır, teşekkürler"e dokun.
3. "Konumun alınamadı" penceresinde "Ayarları Aç"a dokun.
4. Açılan ekranda cihazın konumunu aç ("Konumu kullan"), uygulamaya geri dön.
5. iOS: Ayarlar > Gizlilik > Konum Servisleri kapalıyken adım 1'i yap, sonra açılan pencerede "Ayarları Aç"a dokun.

**Beklenen sonuç**
- 1: İzin verilince Android'de Google'ın cihaz konumunu açmayı soran penceresi çıkar.
- 2: Ekranın ortasında pencere açılır: başlık "Konumun alınamadı", altında "Konum servislerinin açık olduğundan emin olup tekrar dene.", düğmeler "Ayarları Aç" ve "İptal".
- 3: Android'de sistemin "Konum" ayar ekranı açılır (uygulamanın sayfası değil).
- 4: Uygulama ana sayfada açılır; "Konumu aç" satırı kaybolur, kartlar en yakından başlayarak yenilenir. Konum ilk açılışta 5 saniyeden geç gelirse satır kalabilir; "Konumu aç"a yeniden dokunmak "Konumun alınamadı" penceresini gereksiz yere açıyorsa olası hata (bkz. test planı `d3c1e889-219c80d0`).
- 5: iOS uygulamaya cihazın genel konum ekranını açtıramaz: "Konumun alınamadı" penceresi çıkar, "Ayarları Aç" MediFinder'ın kendi ayar sayfasını açar (doğrulanmalı). Kullanıcı Konum Servisleri'ni oradan kendisi bulmalıdır.

### TC-ANASAYFA-021 · Yakınımdakiler: sekme sırası sonuca göre ve "Size en yakın" modu

- **Durum:** Taslak (1.6.7 (250), `0942703b`): koddan yazıldı, ilk koşuda gözden geçirilecek.
- **Sürüm:** 1.6.7 (42) ve sonrası (`0942703b`): sekme düzeni bu sürümde geldi.
- **Öncelik:** P1 · **Rol:** Misafir · **İlgili risk:** #11
- **Ön koşul ve test verisi:** Misafir, konum izni verilmiş. Emülatörün konumu iki yerde denenir: İstanbul (her sekmede sonuç var) ve yakında az kurum olan bir yer (ör. Elazığ: 50 km içinde yalnız eczane).
- **Teknik:** Denklik sınıfları: dolu sekme sayısı ≥ 2 / < 2 / konum yok; durum geçişi: konum çözülüyor → düzen kararı.
- **Otomasyon:** Yazılabilir: misafir, emülatörün konumu `setLocation` ile değiştirilir; yalnız okur.

**Adımlar**
1. Konum İstanbul'dayken Ana Sayfa'yı aç, "Yakınımdakiler"e kaydır.
2. Konumu Elazığ'a al, uygulamayı yeniden aç ve bölüme kaydır.
3. Başka bir sekmeye dokun; sonra ilk sekmeye dön.
4. Konum izni yokken bölüme bak.

**Beklenen sonuç**
- 1: Başlık "Yakınımdakiler"; sekmeler varsayılan sırada: hastane, eczane, klinik, uzman (etiketler sunucudan gelir), ilk sekme seçili, kartlarda uzaklık görünür. Sonuç sayıları gelene kadar şerit puana göre listede kalır, boş sekme bir an bile görünmez.
- 2: Dolu sekme ikiden azsa başlık "Size en yakın" olur; yarıçap kalkar, kartlar en yakından sıralanır (uzaklık yazmaz; doğrulanmalı). İki ya da daha çok sekme doluysa boş sekmeler sona geçer ve ilk dolu sekme seçili gelir.
- 3: Dokunulan sekme seçili kalır; sıra yeniden hesaplansa da seçim değişmez.
- 4: Başlık "Yakınımdakiler", varsayılan sıra, liste puana göre (TC-ANASAYFA-008, 018).

### TC-ANASAYFA-022 · Yakınımdakiler: ilk çip "Tümü" seçili gelir, türler karışık ve yakına göre

- **Durum:** Taslak (1.6.7 (256), `a93674e7`): koddan yazıldı, ilk koşuda gözden geçirilecek.
- **Sürüm:** 1.6.7 (43) ve sonrası (`453cb782`): "Yakınımdakiler"e tüm türleri birleştiren "Tümü" çipi geldi (MF-5653). TC-ANASAYFA-008, -009 ve -021'in beklenen sonuçları bu yüzden güncellenmeli.
- **Öncelik:** P1 · **Rol:** Misafir · **İlgili risk:** #10
- **Ön koşul ve test verisi:** Konum izni verilmiş, cihaz İstanbul'da (emülatör). İkinci koşu: konum izni yok.
- **Teknik:** Denklik sınıfları: konum var/yok; çip seçimi.
- **Otomasyon:** Yazılabilir: misafir; yalnız okur.

**Adımlar**
1. Ana sayfada "Yakınımdakiler" bölümüne kaydır; çiplerin sırasına bak.
2. "Tümü" seçiliyken kartlara bak (tür, mesafe).
3. Başka bir çipe, sonra yeniden "Tümü"ye dokun.
4. Konum izni olmadan uygulamayı temiz başlatıp aynı bölüme bak.

**Beklenen sonuç**
- 1: İlk çip "Tümü" ve seçili gelir; alt kategori satırı yoktur.
- 2: Hastane, eczane, klinik ve doktor kartları karışık, en yakından uzağa sıralı; eczane kartında "Ara" düğmesi.
- 3: Seçim korunur; "Tümü"ye dönünce aynı liste gelir, başka sekmeye atlamaz.
- 4: Konumsuzken kartlar puana göre sıralanır (doğrulanmalı).
