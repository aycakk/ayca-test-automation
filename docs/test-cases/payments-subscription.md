# Ödeme, kredi ve abonelik

Kimlik öneki: `TC-ODEME`. Kredi paketi ve özel miktar, abonelik planları (ilk alım, yükseltme, düşürme, iptal), ödeme web görünümü, ödeme sonucu, yarım kalan ödeme, ödeme dönüş bağlantıları, Planım, işlem geçmişi ve plan limitleri. Liste sırası satın alma: `list-sales.md`. Lead satın alma: `lead-pool.md`. Okuma kuralları: `README.md`.

## Ödeme güvenlik kuralları

- Bu dosyadaki senaryolar **yalnız test ortamında** koşulur: TestFlight paketi ya da simülatör test paketi (apiv3). App Store paketiyle ya da `prod` simülatör paketiyle hiçbir ödeme adımı uygulanmaz.
- Yalnız Stripe'ın herkese açık test kartları kullanılır; gerçek kart bilgisi hiçbir senaryoda girilmez.
- Stripe sayfası açılınca ödemeden önce sayfada test modu etiketine bak ("Test mode" / "TEST MODE"). Etiket yoksa ödeme yapma, testi durdur ve geliştiriciye bildir.
- Ödeme sayfası uygulama içinde "Güvenli ödeme" başlıklı web görünümünde açılır; Stripe'ın kendi alanları dışında uygulama kart bilgisi istemez.

**Stripe test kartları** (son kullanma: gelecekte herhangi bir tarih, ör. 12/34; CVC: herhangi 3 hane; posta kodu: herhangi)

| Kart numarası | Sonuç |
|---|---|
| 4242 4242 4242 4242 | Başarılı ödeme |
| 4000 0027 6000 3184 | 3D Secure doğrulaması ister (Stripe'ın test penceresinde onayla ya da reddet) |
| 4000 0000 0000 0002 | Reddedilir (genel red) |
| 4000 0000 0000 9995 | Reddedilir (yetersiz bakiye) |
| 4000 0000 0000 0341 | Karta kaydolur ama sonraki tahsilatlar reddedilir (yenileme hatası için, TC-ODEME-011) |

**Ortak ön koşullar**
- Ödeme yüzeyi hekimde ve kişisel kimlikte `/…/user/*`, kurumda `/…/provider/*` uçlarını kullanır; bu yüzden ana senaryolar hem hekim hem kurum yöneticisiyle koşulur (denklik sınıfları).
- Kurum üyesi ödeme yüzeyine giremez (TC-ROL-005). Hastada plan ve kredi kartı yoktur (TC-ROL-002).
- Planım'a giriş: Sen → "Aktif plan" kartı, ya da İşletmem → plan kartındaki "Planı yönet".
- Her ödemeden önce ve sonra Planım'daki "Kalan kredi bakiyeniz" ve plan rozetini not et.

## Senaryo listesi

| Kimlik | Başlık | Öncelik | Otomasyon |
|---|---|---|---|
| TC-ODEME-001 | Hazır kredi paketi satın alma | P0 | engelli: onay gerekli, erişilebilirlik düzeltmesi |
| TC-ODEME-002 | Özel kredi miktarı: sınırlar ve tutar | P0 | engelli: erişilebilirlik düzeltmesi, onay gerekli |
| TC-ODEME-003 | Kart sonuçları: red ve 3D Secure | P1 | elle kalır |
| TC-ODEME-004 | Ödemeyi yarıda bırakma ve devam | P0 | engelli: onay gerekli, erişilebilirlik düzeltmesi, test verisi |
| TC-ODEME-005 | İlk abonelik alımı | P0 | engelli: onay gerekli, test verisi |
| TC-ODEME-006 | Plan yükseltme ve düşürme | P1 | engelli: test verisi, onay gerekli, erişilebilirlik düzeltmesi |
| TC-ODEME-007 | Planlı değişiklik varken yeni değişiklik | P2 | engelli: test verisi, gerçek cihaz |
| TC-ODEME-008 | Ücretsiz plana geçiş (iptal) | P1 | engelli: test verisi, onay gerekli, erişilebilirlik düzeltmesi |
| TC-ODEME-009 | Ödeme dönüş bağlantıları | P1 | yazılabilir |
| TC-ODEME-010 | Ödeme doğrulamasının gecikmesi | P2 | engelli: test verisi, onay gerekli |
| TC-ODEME-011 | Ödeme sorunu şeridi | P2 | engelli: test verisi, onay gerekli |
| TC-ODEME-012 | Çift dokunma ve tekrar deneme | P1 | engelli: onay gerekli, erişilebilirlik düzeltmesi |
| TC-ODEME-013 | Plan limiti uyarısı | P1 | engelli: onay gerekli |
| TC-ODEME-014 | İşlem geçmişi ve kredi kullanımı | P2 | engelli: test verisi |
| TC-ODEME-015 | Plan ve kredi ekranlarının metinleri | P2 | engelli: test verisi |

---

### TC-ODEME-001 · Hazır kredi paketi satın alma

- **Öncelik:** P0 · **Rol:** Hekim; kurum yöneticisi (iki ayrı koşu) · **İlgili risk:** #1
- **Ön koşul ve test verisi:** Test ortamı; test kartı 4242; başlangıç bakiyesi not edilmiş.
- **Teknik:** Denklik sınıfları: ödeme sahibi kullanıcı yüzeyi (hekim) ve kurum yüzeyi.
- **Otomasyon:** Engelli: Stripe sayfasının Maestro ile doldurulabilmesi ayrıca doğrulanmalı. Engel: onay gerekli (test kartıyla ödeme); erişilebilirlik düzeltmesi (3: sipariş özeti penceresi).

**Adımlar**
1. Planım → "Kredi satın al" bölümünde "Tüm paketler" (ya da "Kredi yükle").
2. "Kredi satın al" ekranında hazır bir paket seç.
3. "Sipariş özeti"nde paket adını ve "Toplam" tutarını not et → "{{amount}} öde".
4. "Güvenli ödeme" sayfasında test modu etiketini ve tutarı kontrol et; 4242 ile öde.
5. Sonuç ekranını izle; geri kaydırma jestini dene.
6. "Cüzdana dön".
7. Planım → "Son hareketler" → "Tümünü gör" → "Yüklemeler".

**Beklenen sonuç**
- 3: Satırlar "{{credits}} paketi", "Toplam"; altta "Ödeme Stripe üzerinden güvenle alınır." ve "Krediler ödeme sonrası bakiyene eklenir." "Şimdi değil" hiçbir şey başlatmaz.
- 4: Stripe'taki tutar "Toplam"la aynı.
- 5: Önce "Ödemen doğrulanıyor…" şeridi, kanıt gelince şerit kaybolur. Başlık "Ödemen tamamlandı", metin "{{credits}} kredi hesabına eklendi. Kredileri hemen kullanabilirsin." (kayıt henüz yoksa "Ödemen alındı. Krediler birkaç saniye içinde hesabına eklenir."). "Fatura e-postana gönderildi", "Faturayı gör". Geri jesti çalışmaz.
- Kurum kimliğinde ayrıca "Lead almaya başla" düğmesi vardır.
- 6: "Kalan kredi bakiyeniz" = önceki bakiye + paket kredisi (+ varsa bonus).
- 7: En üstte yeni "Kredi satın alındı" satırı.
- Fatura e-postası hesabın adresine gelir.

### TC-ODEME-002 · Özel kredi miktarı: sınırlar ve tutar

- **Sürüm:** 1.6.4 (11) ve sonrası (`34971c65`): kredi miktar indirimi bu sürümde geldi.
- **Öncelik:** P0 · **Rol:** Hekim; kurum yöneticisi · **İlgili risk:** #1
- **Ön koşul ve test verisi:** Sunucuda özel miktarlı bir kredi paketi. En az, en çok ve adım değerlerini geliştiriciden al; sunucu göndermezse uygulama en az 25, en çok 100000, adım 1 kullanır. İndirim kademeleri kartta "Miktar indirimi: {{tiers}}" satırında yazar (her öğe "{{credits}}+ kredi %{{percent}}").
- **Teknik:** Sınır değer analizi (en az, en çok, adım, indirim eşiği).
- **Otomasyon:** Engelli: 1 (miktar sınırları), sunucuda özel miktarlı paket varsa bugün yazılabilir. Engel: erişilebilirlik düzeltmesi (2: sipariş özeti penceresi); onay gerekli (3–4: ödeme).

**Adımlar**
1. "Kredi satın al" ekranında özel miktar alanına sırayla tablodaki değerleri yaz.

| # | Girdi (varsayılan sınırlarla) | Beklenen |
|---|---|---|
| 1 | boş | Hata metni yok; ödeme düğmesi pasif |
| 2 | `abc`, `12,5`, `-5` | "Tam sayı girin" |
| 3 | en az − 1 (24) | "En az {{min}} kredi" |
| 4 | en az (25) | Kabul |
| 5 | en çok (100000) | Kabul |
| 6 | en çok + 1 (100001) | "En fazla {{max}} kredi" |
| 7 | adım 1'den büyükse: en az + adım − 1 | "{{step}} ve katlarını girin" |
| 8 | ilk kademe eşiği − 1 (eşiğin en az yarısı) | İndirim yok; "{{missing}} kredi daha eklersen %{{percent}} indirim alırsın" |
| 9 | ilk kademe eşiği | "%{{percent}} indirim uygulandı · kredi başı {{price}} · {{saved}} tasarruf" |
| 10 | bir üst kademe eşiği | Daha yüksek oran uygulanır |

2. 9. satırın değeriyle devam et; "Sipariş özeti"ni oku.
3. "{{amount}} öde" → Stripe'ta tutarı karşılaştır → 4242 ile öde.
4. Planım'a dön.

**Beklenen sonuç**
- 1: Her satır tablodaki gibi.
- 2: Ek satırlar: "Birim fiyat" ("N × fiyat") ve "Miktar indirimi" ("%oran"); "Toplam" = N × kademe birim fiyatı.
- 3: Stripe tutarı "Toplam"la kuruşu kuruşuna aynı. Fark varsa yüksek önemli hata (ekran ile sunucu tutarı ayrışıyor).
- 4: Bakiye tam N kadar artar; Planım'daki küçük kartta "%{{percent}} miktar indirimi".
- Bonuslu bir hazır paket varsa kart "{{name}} paketiyle +{{bonus}} bonus kredi kazanırsın" önerir.
- 7. satır notu: kural "(değer − en az) adımın katı olmalı" şeklinde; en az değer adımın katı değilse kabul edilen değerler "katlarını girin" metnine uymaz (olası metin hatası).

### TC-ODEME-003 · Kart sonuçları: red ve 3D Secure

- **Öncelik:** P1 · **Rol:** Hekim · **İlgili risk:** #1
- **Ön koşul ve test verisi:** Test kartları 0002, 9995, 3184.
- **Teknik:** Denklik sınıfları: kart sonucu başarılı, reddedilen, doğrulama isteyen.
- **Otomasyon:** Elle kalır: 3D Secure penceresi bankanın sayfasıdır; red kartlarının hatasını da Stripe'ın sayfası gösterir.

**Adımlar**
1. Hazır bir kredi paketini 4000 0000 0000 0002 ile öde.
2. Aynı sayfada 4000 0000 0000 9995 ile dene.
3. 4000 0027 6000 3184 ile dene; açılan doğrulama penceresinde önce reddet, sonra yeni denemede onayla.

**Beklenen sonuç**
- 1–2: Hatayı Stripe sayfası kendisi gösterir; uygulama sonuç ekranına geçmez; kredi eklenmez. X ile çıkınca Planım (TC-ODEME-004).
- 3: Reddedilen doğrulama ödemeyi başarısız yapar; onaylanan doğrulama TC-ODEME-001'in 5. adımındaki sonuç ekranına gider ve kredi eklenir.

### TC-ODEME-004 · Ödemeyi yarıda bırakma ve devam

- **Öncelik:** P0 · **Rol:** Kurum yöneticisi; hekim · **İlgili risk:** #1
- **Ön koşul ve test verisi:** Free planda kurum (abonelik adımları için); test kartı 4242.
- **Teknik:** Durum geçişi: ödeme oturumu açık → yarım → devam edildi / başka planla değiştirildi / süresi geçti.
- **Otomasyon:** Engelli. Engel: onay gerekli (Stripe ödeme oturumları açar, 10'da öder); erişilebilirlik düzeltmesi (1, 3: sipariş özeti penceresi); test verisi (9: oturum süresini geliştirici kısaltır).

**Adımlar**
1. Kredi paketi → "öde" → Stripe sayfası açılınca sol üstteki X.
2. Planım'daki bakiyeye bak.
3. Kredi paketi → "öde" → Stripe sayfasındaki geri ya da iptal bağlantısına dokun.
4. Planlar → ücretli bir plan → "Planı seç" → Stripe açılınca X.
5. Sen sekmesine bak.
6. Şeritteki "Ödemeye devam et"e dokun ve X ile tekrar çık.
7. Planlar'ı aç; aynı plana bak.
8. Farklı bir ücretli planı seç, Stripe'ı X ile kapat, Sen'e dön.
9. Bekleyen oturumun süresi geçtikten sonra (Stripe oturumu uzun sürer; geliştirici kısaltabilir) Sen'e bak.
10. "Ödemeye devam et" ile aynı oturumu 4242 ile tamamla.

**Beklenen sonuç**
- 1: Uyarı ya da bildirim çıkmaz; Planım görünür; abonelik, cüzdan ve liste verileri tazelenir.
- 2: Bakiye değişmez.
- 3: Bildirim "Ödeme tamamlanmadı." / "Kaldığın yerden devam etmek için Sen sekmesindeki karta dokun." Kredi için Sen'de böyle bir kart yok (olası metin hatası; yalnız abonelikte kart var).
- 5: "Ödeme bekliyor" şeridi: "Bekliyor", "{{plan}} · {{interval}}", "Ödemeye devam et".
- 6: Aynı Stripe sayfası açılır (yeni oturum açılmaz).
- 7: Plan kartında "Ödemeye devam et" görünür (bekleyen oturum aynı plan ve aralıkta). Olası hata: sunucu bu kaydı mevcut abonelik olarak dönerse kart "Mevcut planın" diye kilitlenir (doğrulanmalı).
- 8: Eski oturum arka planda kapanır, şerit yeni planı gösterir.
- 9: "Ödeme oturumunun süresi geçti. Yeni bir plan seçin; eski işlem otomatik kapatılır." ve "Planlara git".
- 10: Abonelik aktifleşir (TC-ODEME-005), şerit kaybolur. Şeridin iptal düğmesi yoktur.

### TC-ODEME-005 · İlk abonelik alımı

- **Öncelik:** P0 · **Rol:** Kurum yöneticisi (Free plan); hekim (Free plan) · **İlgili risk:** #1
- **Ön koşul ve test verisi:** Free planda, kategorisi seçili kurum; test kartı 4242.
- **Teknik:** Durum geçişi: Free → ücretli aktif (ya da deneme).
- **Otomasyon:** Engelli. Engel: onay gerekli (test kartıyla ödeme, hesabın planı kalıcı değişir); test verisi (7: kategorisi seçilmemiş kurum).

**Adımlar**
1. İşletmem → "Abonelikler" (ya da Planım'daki "Daha yüksek planla daha fazlası" satırı) → "Planlar".
2. "Aylık" ve "Yıllık · %{{percent}} indirim" arasında geç; kartları oku.
3. Ücretli bir planda "Planı seç".
4. Stripe'ta test modu ve tutar → 4242 ile öde.
5. Sonuç ekranı → "Yeni planı gör".
6. Planım ve İşletmem'deki plan kartına bak; plana bağlı bir hakkı (ör. ekip koltuğu) kontrol et.
7. Kategorisi seçilmemiş bir kurumla 1. adımı tekrarla.

**Beklenen sonuç**
- 2: Rozetler "Mevcut plan", "ÜCRETSİZ", sunucu etiketi ya da "EN POPÜLER" / "EN KAPSAMLI"; fiyatlar aylık karşılık olarak " /aylık" ekiyle; Free kartında "Abonelik yok — lead kredisiyle çalışır"; altta "Fiyatlar, bulunduğun ülkeye ve kategorine göre belirlenir."
- 4: Stripe tutarı seçilen aralığın tutarıyla aynı.
- 5: "Planın yükseltildi" (deneme varsa "Deneme süren başladı") / "{{plan}} aktif. Yeni hakların kullanıma açıldı."
- 6: Planım'da "Aktif · Aylık" (ya da "Deneme") rozeti ve "{{date}} tarihinde yenilenir"; İşletmem kartında "Aylık plan" ve "{{date}} tarihinde yenilenir · {{count}} gün kaldı"; yeni haklar kullanılabilir.
- 7: "Planları görmek için işletme profilinde kategori seçin." ve "Kategori seç" (işletme türü ayarını açar).

### TC-ODEME-006 · Plan yükseltme ve düşürme

- **Öncelik:** P1 · **Rol:** Kurum yöneticisi (ücretli plan) · **İlgili risk:** #1
- **Ön koşul ve test verisi:** Ücretli plandaki kurum; ondan üst ve alt plan tanımlı.
- **Teknik:** Durum geçişi: aktif → (yükseltme) hemen yeni plan; aktif → (düşürme) dönem sonuna planlı değişiklik.
- **Otomasyon:** Engelli. Engel: test verisi (ücretli plandaki kurum); onay gerekli (plan değişikliği ödemesi); erişilebilirlik düzeltmesi (2, 4: plan değişikliği penceresi).

**Adımlar**
1. Planlar → üst plan → "Yükselt".
2. "Plan değişikliği" penceresini oku → "{{amount}} öde" (tutar 0 ise "Değişikliği onayla").
3. Bildirimi ve Planım'ı kontrol et.
4. Planlar → alt plan → "Planı düşür" → pencereyi oku → "Değişikliği onayla".
5. Planlar ve Planım'a bak.
6. Ayrı bir denemede pencerede "Şimdi değil".

**Beklenen sonuç**
- 2: "{{plan}} planına yükseltilsin mi?", "Değişiklik hemen geçerli olur."; satırlar "Yeni plan", "Kredi hakkı", "Geçerlilik", "Sonraki yenileme", "Bugün ödenecek"; dipnot "Planını dilediğin zaman değiştirebilir veya iptal edebilirsin."
- 3: "Plan güncellendi" (ödeme alınamazsa "Plan değişikliği ödemesi alınamadı"); Planım yeni planı gösterir.
- 4: "{{plan}} planına geçilsin mi?", "Değişiklik mevcut fatura döneminin sonunda geçerli olur." → "Plan değişikliği planlandı".
- 5: Planlar'da şerit "{{from}} → {{to}} geçişi {{date}} tarihinde uygulanacak."; hedef kart "Planlanan", diğer ücretli kartlar "Değişiklik bekliyor", Free kartı açık. Planım'da "{{from}} → {{to}} · {{date}}".
- 6: Hiçbir şey değişmez.

### TC-ODEME-007 · Planlı değişiklik varken yeni değişiklik

- **Öncelik:** P2 · **Rol:** Kurum yöneticisi · **İlgili risk:** #1
- **Ön koşul ve test verisi:** TC-ODEME-006'nın 4. adımından sonra planlı değişikliği olan kurum; aynı hesabın açık olduğu ikinci bir cihaz.
- **Teknik:** Durum geçişi: planlı değişiklik var → yeni değişiklik reddedilir.
- **Otomasyon:** Engelli. Engel: test verisi (planlı değişikliği olan ücretli kurum); gerçek cihaz (2: ikinci cihaz aynı anda).

**Adımlar**
1. Kilitli ("Değişiklik bekliyor") kartlara dokun.
2. İkinci cihazda, planlı değişiklik oluşmadan önce açılmış Planlar ekranından başka bir değişiklik dene.

**Beklenen sonuç**
- 1: Kartlar tepki vermez.
- 2: Bilgi bildirimi "Bekleyen plan değişikliği tamamlanmadan yeni değişiklik yapılamaz." ve ekran tazelenir.
- Not: ilk alımda gelen diğer 409 hatalarından sonra ekran tazelenmiyor (koddaki kontrol hiç çalışmıyor; olası hata). Ekran eski kalırsa bunu bu senaryoya bağla.

### TC-ODEME-008 · Ücretsiz plana geçiş (iptal)

- **Öncelik:** P1 · **Rol:** Kurum yöneticisi (ücretli plan) · **İlgili risk:** #1, #13
- **Ön koşul ve test verisi:** Ücretli plandaki kurum (test ortamı).
- **Teknik:** Durum geçişi: aktif → iptal emri verildi → (dönem sonu) Free.
- **Otomasyon:** Engelli. Engel: test verisi (ücretli plandaki kurum); onay gerekli (Stripe portalında abonelik iptali); erişilebilirlik düzeltmesi (2: iptal penceresi).

**Adımlar**
1. Planlar → Free kartında "Ücretsiz devam et".
2. Pencereyi oku → "İptale devam et".
3. "Abonelik yönetimi" web görünümünde (Stripe faturalama portalı, test) aboneliği iptal et, portalın geri bağlantısıyla dön.
4. Planım ve Planlar'a bak.
5. Ayarlar → "Hesap bilgileri" → "Hesabı sil" ekranındaki mesajı oku (silme!).

**Beklenen sonuç**
- 2: "İptal" çipi, "Aboneliğini iptal etmek istiyor musun?", "Mevcut dönemin sonuna kadar erişimin devam eder.", "Mevcut plan", "Erişim bitişi"; dipnot "İptal, Stripe faturalama portalında tamamlanır."
- 3: Portal dönüşünde Planım açılır.
- 4: Rozet "İptal edildi", "{{date}} tarihinde sona erer"; Planlar şeridi "Aboneliğin {{date}} tarihinde Free plana dönecek."
- 5: "Aboneliğin {{date}} tarihinde sona eriyor. Hesabını bu tarihten sonra silebilirsin."; "Aboneliği yönet" düğmesi yok (TC-PROFIL-015).
- Portal X ile kapatılırsa yalnız veriler tazelenir.

### TC-ODEME-009 · Ödeme dönüş bağlantıları

- **Öncelik:** P1 · **Rol:** Hekim; misafir; oturumsuz · **İlgili risk:** #1, #9
- **Ön koşul ve test verisi:** Bağlantılar simülatörde açılır (nasıl açılacağı: `README.md`, "Bağlantı açmak").
- **Teknik:** Denklik sınıfları: `status` değeri × oturum durumu.
- **Otomasyon:** Yazılabilir: hekim hesabıyla, misafirken ve karşılama ekranında şema bağlantılarıyla; yalnız okur.

**Adımlar**

| # | Bağlantı | Oturum | Beklenen |
|---|---|---|---|
| 1 | `medifinder://payment/result?status=cancel` | Hekim | "Ödeme tamamlanmadı." / "Kaldığın yerden devam etmek için Sen sekmesindeki karta dokun." |
| 2 | `medifinder://payment/result?status=return` | Hekim | Planım açılır, veriler tazelenir |
| 3 | `medifinder://payment/result?status=success` | Hekim | Planım açılır; veriler hemen, 5 sn ve 15 sn sonra tazelenir; sonuç ekranı açılmaz |
| 4 | `medifinder://payment/result?status=xyz` ve `status`'suz | Hekim | Başarı gibi davranır (olası hata: bilinmeyen değer başarı sayılıyor) |
| 5 | 3. satırdaki bağlantı 1,5 sn içinde iki kez | Hekim | İkincisi yok sayılır |
| 6 | `medifinder://payment/result?status=return` | Misafir | Planım açılır, içerik boş (doğrulanmalı: giriş istenmeli mi) |
| 7 | `medifinder://payment/result?status=cancel` | Oturumsuz (karşılama ekranı) | Bildirim hemen çıkar; hedef ekran giriş ya da misafir devamından sonra açılır |

**Beklenen sonuç**
- Her satır tablodaki gibi; uygulama çökmez, boş ekranda takılmaz.

### TC-ODEME-010 · Ödeme doğrulamasının gecikmesi

- **Öncelik:** P2 · **Rol:** Hekim · **İlgili risk:** #1
- **Ön koşul ve test verisi:** Geliştirici apiv3'te ödeme webhook'unu geciktirebilmeli; test kartı 4242.
- **Teknik:** Sınır değer analizi: 60 sn'lik doğrulama süresi; durum geçişi: doğrulanıyor → gecikti → (tekrar) doğrulandı.
- **Otomasyon:** Engelli. Engel: test verisi (geliştiricinin geciktirdiği ödeme webhook'u); onay gerekli (ödeme).

**Adımlar**
1. Webhook gecikmesi açıkken kredi satın al.
2. Sonuç ekranında 60 sn bekle.
3. "Tekrar dene"ye dokun; geliştirici webhook'u bıraksın.

**Beklenen sonuç**
- 2: 60 sn boyunca "Ödemen doğrulanıyor…" (3 sn'de bir yoklanır); ardından "Ödeme henüz doğrulanamadı. Birkaç saniye sonra tekrar dene; tutar çekildiyse haklar kısa süre içinde tanımlanır." ve "Tekrar dene".
- 3: 60 sn'lik yoklama yeniden başlar; webhook gelince şerit kaybolur, kredi eklenir.
- Olası hata: sonuç ekranı, webhook gelmeden önce son "Kredi satın alındı" hareketini zaman sınırı olmadan okuduğu için eski bir alımı gösterebilir. Gösterilen kredi miktarını bu alımla karşılaştır.

### TC-ODEME-011 · Ödeme sorunu şeridi

- **Öncelik:** P2 · **Rol:** Kurum yöneticisi · **İlgili risk:** #1, #5
- **Ön koşul ve test verisi:** Aboneliği ödeme sorunlu (`past_due` / `unpaid`) bir kurum: 4000 0000 0000 0341 kartıyla abone olup geliştiricinin Stripe test saatiyle yenilemeyi tetiklemesi.
- **Teknik:** Durum geçişi: aktif → ödeme alınamadı → (kart güncellendi / fatura ödendi) aktif.
- **Otomasyon:** Engelli. Engel: test verisi (ödeme sorunlu abonelik: 0341 kartı ve geliştiricinin Stripe test saati); onay gerekli (ödeme).

**Adımlar**
1. Planım'a bak.
2. Şeritteki düğmeye dokun ("Şimdi öde" ya da "Kartı güncelle"); 4242 ile öde ya da kartı değiştir.
3. İşletmem plan kartına bak; bir lead satın almayı dene.

**Beklenen sonuç**
- 1: "Ödeme alınamadı" (ya da sunucunun aşama metni); "Kart bilgilerini güncelleyerek aboneliğini koru." ya da "Erişimin {{date}} tarihine kadar sürer". Açık fatura varsa "Şimdi öde" (fatura web görünümünde), yoksa "Kartı güncelle" (faturalama portalı).
- 2: Ödeme sonrası şerit kalkar.
- 3: Sorun sürerken lead satın alma "Ödeme sorunu nedeniyle lead satın alma askıya alındı" ile engellenir. Olası hata: Planım rozeti bu durumda "Aktif" yazarken İşletmem kartı "Ödeme bekliyor" yazıyor.

### TC-ODEME-012 · Çift dokunma ve tekrar deneme

- **Öncelik:** P1 · **Rol:** Hekim · **İlgili risk:** #1, #6
- **Ön koşul ve test verisi:** Test kartı 4242. Geliştirici Stripe test panelinden ödeme sayısını kontrol edebilmeli.
- **Teknik:** Denklik sınıfları: tek dokunuş, çok hızlı çift dokunuş, aynı denemenin tekrarı.
- **Otomasyon:** Engelli. Engel: onay gerekli (ödeme ve ödeme oturumları); erişilebilirlik düzeltmesi (1: sipariş özeti penceresi).

**Adımlar**
1. "Sipariş özeti"nde "{{amount}} öde"ye çok hızlı iki kez dokun.
2. Stripe'ı X ile kapat; aynı paket ve aynı miktarla tekrar "öde".
3. Planlar'da "Planı seç"e çok hızlı iki kez dokun.
4. Stripe sayfasında ödemeyi gönderdikten hemen sonra uygulamayı arka plana al, 30 sn sonra dön.

**Beklenen sonuç**
- 1 ve 3: Tek bir ödeme sayfası açılır, pencereler üst üste binmez.
- 2: Aynı deneme için yeni tahsilat oluşmaz (doğrulanmalı: aynı oturum mu, yeni oturum mu açılıyor).
- 4: Ödeme tamamlanır ya da sonuç ekranı doğrulamaya devam eder; çift tahsilat olmaz.
- Stripe test panelinde her başarılı deneme için tek bir ödeme görünür. Hata durumunda metin sunucudan gelir ya da "Bir şeyler ters gitti. Lütfen tekrar deneyin."

### TC-ODEME-013 · Plan limiti uyarısı

- **Öncelik:** P1 · **Rol:** Kurum yöneticisi (Free ya da düşük plan) · **İlgili risk:** #1, #5
- **Ön koşul ve test verisi:** Limiti bilinen bir hak: vaka galerisi ya da medya sayısı, ekip koltuğu (geliştiriciden plan hak tablosu).
- **Teknik:** Sınır değer analizi: limit − 1, limit, limit + 1.
- **Otomasyon:** Engelli. Engel: onay gerekli (kurumun herkese açık medyasına yükler).

**Adımlar**
1. İşletmem → "Medya": limitin bir eksiğine kadar yükle, sonra bir tane daha, sonra bir tane daha.
2. Çıkan bildirimdeki "Abonelik al"a dokun.

**Beklenen sonuç**
- 1: Plan hakları yüklenirken yükleme düğmesi pasif; tek seferde en çok 10 seçim. Limit dolunca istek reddedilir ve "Plan limitine ulaşıldı" bildirimi çıkar: sunucunun metni ya da "Bu özellik için mevcut planının limitine ulaştın." Bildirim kendiliğinden kapanmaz.
- 2: "Planlar" açılır.

### TC-ODEME-014 · İşlem geçmişi ve kredi kullanımı

- **Öncelik:** P2 · **Rol:** Hekim · **İlgili risk:** #1
- **Ön koşul ve test verisi:** TC-ODEME-001 ve bir lead satın alma (TC-LEAD-002) yapılmış hesap; tercihen 20'den fazla hareket.
- **Teknik:** Denklik sınıfları: yükleme, harcama, plan ödemesi.
- **Otomasyon:** Engelli. Engel: test verisi (kredi ve lead alımı yapılmış, 20'den fazla hareketli hesap).

**Adımlar**
1. Planım → "Son hareketler" (en çok 5 satır) → "Tümünü gör".
2. "İşlem geçmişi"nde "Tümü / Yüklemeler / Harcamalar / Plan" filtrelerini sırayla seç; "Daha fazla göster".
3. Ay özetini oku.
4. Planım → "Kullanım detayı": dönemi hafta, ay, yıl arasında değiştir.

**Beklenen sonuç**
- 2: Kredi alımı "Yüklemeler"de, lead alımı "Harcamalar"da, abonelik ödemeleri "Plan"da. Sayfa başına 20 hareket.
- 3: "Yüklenen kredi", "Harcanan kredi", "Dönem sonu bakiye", "Toplam {{count}} hareket" yalnız yüklenmiş sayfalardan hesaplanır.
- 4: 14 günlük grafik ve kırılım. Hiç kullanım yoksa "Henüz kredi kullanımı yok".
- Boş geçmişte "Henüz hareket yok." ve "Kredi yükle".
- Olası hatalar: gün başlıkları UTC'ye göre gruplanıyor (gece yarısına yakın bir işlem yanlış güne düşebilir); kısmi hata metni "aşağı çekip tekrar deneyin" diyor ama bu ekranda aşağı çekerek yenileme yok.

### TC-ODEME-015 · Plan ve kredi ekranlarının metinleri

- **Öncelik:** P2 · **Rol:** Kurum yöneticisi · **İlgili risk:** #1
- **Ön koşul ve test verisi:** En az iki ücretli planı ve yıllık indirimi olan kurum.
- **Teknik:** Gözle kontrol (kod okunurken bulunan olası hatalar).
- **Otomasyon:** Engelli: 1 bugün yazılabilir, 3 (zayıf ağ) elle denenir. Engel: test verisi (2: ücretli plandaki kurum).

**Adımlar**
1. Planlar'da "Yıllık" sekmesindeki kart notlarını oku.
2. Yıllık sekmede mevcut plandan ucuz bir planın düğmesine bak.
3. Ağ zayıfken (simülatörde Network Link Conditioner, cihazda kötü bağlantı) Planlar'ı ve "Kredi satın al"ı aç.

**Beklenen sonuç**
- 1: "Yıllık ödemede · aylık {{amount}}" aylık karşılığı göstermeli. Olası hata: yıllık toplam gösteriliyor.
- 2: Ucuz plan "Planı düşür" demeli. Olası hata: etiket yalnız tutar karşılaştırdığı için "Yükselt" görünebilir.
- 3: Yükleme hatası anlaşılır bir hata olarak görünmeli. Olası hata: hata "Bu profil için henüz plan tanımlı değil." / "Henüz kredi paketi tanımlı değil." gibi boş durum metniyle gösteriliyor.
