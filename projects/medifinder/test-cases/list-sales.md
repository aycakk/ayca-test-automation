# Liste satışı (Top 5 / Top 10 sıra satın alma)

Kimlik öneki: `TC-LISTE`. Katalog, sıra ve paket seçimi, satın alma formu, 15 dakikalık rezervasyon, ödeme, "Liste sıralamalarım", otomatik yenileme ve paket değişikliği, sonraki dönem cevapları, hemen yükseltme, firmaya özel liste talepleri. Okuma kuralları: `README.md`.

## Senaryo listesi

| Kimlik | Başlık | Öncelik | Otomasyon |
|---|---|---|---|
| TC-LISTE-001 | Ödemesi alınmamış satışın ayrıntısı: "Tutar · Ödenmedi" ve süre etiketi | P1 | engelli: test hesabı, test verisi |
| TC-LISTE-002 | Ödeme başlatılamayınca ham sağlayıcı hatası yerine genel uyarı | P1 | engelli: test hesabı, test verisi |
| TC-LISTE-003 | Yeni satın almada önceki satışın dili taşınmaz | P1 | engelli: test hesabı, onay gerekli |
| TC-LISTE-004 | Liste sıralamalarım ve Planım'daki "Liste sıralamaları" bölümü | P2 | yazılabilir |
| TC-LISTE-005 | Katalog: arama, Top 5 / Top 10, boş sonuç ve firmaya özel liste bağlantısı | P1 | yazılabilir |
| TC-LISTE-006 | Sıra ve paket seçimi: dolu sıra, paket fiyatı ve satışın kapalı olması | P1 | engelli: test verisi |
| TC-LISTE-007 | Satın alma formu doğrulaması: zorunlu alanlar, kuruluş yılı ve sertifika | P1 | engelli: test verisi, erişilebilirlik düzeltmesi |
| TC-LISTE-008 | Sırayı Stripe test kartıyla satın alma ve "Sıranız aktif" | P0 | engelli: test verisi, onay gerekli, erişilebilirlik düzeltmesi |
| TC-LISTE-009 | 15 dakikalık rezervasyon: devam et, bırak, süre dolumu ve başka hesabın aynı sırası | P1 | engelli: test verisi, onay gerekli, erişilebilirlik düzeltmesi |
| TC-LISTE-010 | Aktif satışta otomatik yenileme, paket değişikliği ve hemen yükseltme | P1 | engelli: test verisi, onay gerekli, erişilebilirlik düzeltmesi |
| TC-LISTE-011 | Firmaya özel liste talebi gönderme ve talep durumu | P2 | engelli: onay gerekli, erişilebilirlik düzeltmesi |
| TC-LISTE-012 | Firmaya özel liste talebi: paket seçimi ve ödemeyle açılır, ödeme bırakılınca "Ödeme bekleniyor" | P1 | engelli: onay gerekli |

**Ortak ön koşullar**
- Test ortamı (apiv3): kullanımdaki test paketi. Emülatör `MF_QA_Pixel` (Türkçe).
- Hekim ya da kurum yöneticisi hesabı. Ödeme yalnız Stripe'ın test kartlarıyla ve Stripe sayfasında test modu etiketi görünürken yapılır (`payments-subscription.md`).
- Liste sırası 15 dakika rezerve edilir; yarıda bırakılan rezervasyon süresi dolunca kapanır.
- Hasta (kullanıcı) kimliği liste satışı ekranlarını kullanamaz (sunucu `LIST_SALE_BUYER_NOT_ELIGIBLE` döner). Kurum üyesi modunda İşletmem'deki "Listeler" satırı yetki bildirimi verir (TC-LEAD-002).
- Kategori, ülke, dil ve şehir seçimleri, paket değiştirme ve otomatik yenileme onayı alttan açılan pencerelerdir (`@gorhom/bottom-sheet`).
- Yeni senaryolar (004–011) koddan yazıldı (`src/app/screens/listSales/`, `src/services/api/listSales/`, `9ad24e77`).

### TC-LISTE-001 · Ödemesi alınmamış satışın ayrıntısı: "Tutar · Ödenmedi" ve süre etiketi

- **Durum:** Taslak (1.6.6 (40), `9ad24e77`): koddan yazıldı, ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Kurum yöneticisi, hekim · **İlgili risk:** #3
- **Sürüm:** 1.6.6 (40) ve sonrası (`9ad24e77`): ödenmemiş satışın "Ödenmedi" yazması ve süre etiketinin satışın durumundan gelmesi bu sürümde geldi (MF-5403).
- **Ön koşul ve test verisi:** "Liste sıralamalarım"da üç satış: ödemesi yapılmış aktif ve otomatik yenilenen bir satış; rezervasyonu süresi dolarak ya da ödemesi başarısız olarak kapanmış bir satış; ödeme bekleyen bir satış.
- **Teknik:** Karar tablosu: durum (aktif, ödeme bekliyor, ödemesiz kapandı) × otomatik yenileme (açık, kapalı).
- **Otomasyon:** Engelli. Engel: test hesabı (hekim ya da kurum yöneticisi hesabı yok); test verisi (ödemesiz kapanmış satış).

**Adımlar**
1. "Liste sıralamalarım"ı aç, ödenmiş aktif satışa dokun.
2. Geri dönüp ödemesiz kapanmış satışa dokun.
3. Ödeme bekleyen satışa dokun.
4. Aktif satışta otomatik yenilemeyi kapat ("Otomatik yenileme kapatılsın mı?" onayıyla), "Bu dönemin paketi" satırına yeniden bak.

**Beklenen sonuç**
- 1: "Bu dönemin paketi" satırı paket adı, süresi ve "Otomatik yenilenir" yazar (ör. "… · 3 ay · Otomatik yenilenir"); tutar satırının başlığı "Ödenen".
- 2: Tutar satırının başlığı "Tutar", altında "Ödenmedi". "Otomatik yenilenir" yazmaz, yalnız süre kalır.
- 3: Aynı: "Tutar" ve "Ödenmedi".
- 4: "Otomatik yenilenir" kalkar, süre kalır.

### TC-LISTE-002 · Ödeme başlatılamayınca ham sağlayıcı hatası yerine genel uyarı

- **Durum:** Taslak (1.6.6 (40), `9ad24e77`): koddan yazıldı, ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Kurum yöneticisi, hekim · **İlgili risk:** #1, #3
- **Sürüm:** 1.6.6 (40) ve sonrası (`9ad24e77`): ödeme başlatan akışlarda genel uyarı ve adres içeren sunucu metninin gizlenmesi bu sürümde geldi (MF-5248).
- **Ön koşul ve test verisi:** Ödemeyi başlatırken sağlayıcı hatası dönen bir durum; MF-5248'de vergi kodu eksik bir paketle görüldü ("Missing tax code. See https://docs.stripe.com/…"). Ekipten böyle bir paket ya da hatayı üretme yolu istenir.
- **Teknik:** Denklik sınıfları: tanınan hata kodu, tanınmayan hata, adres içeren hata metni; akış: satın alma formu, yükseltme/uzatma, talep teklifini satın alma, yenileme ayarı.
- **Otomasyon:** Engelli. Engel: test hesabı; test verisi (sağlayıcı hatası döndüren paket).

**Adımlar**
1. Hatalı pakette sıra seçip satın alma formunu doldur, ödemeye geç.
2. Aynı hatayı yükseltme ekranında dene.
3. Sıra dolu gibi tanınan bir hatayı dene (ör. başka hesapla aynı sırayı aynı anda almak).
4. Otomatik yenilemeyi değiştirirken sunucu hatası dönerse uyarıya bak (doğrulanmalı).

**Beklenen sonuç**
- 1–2: Altta hata bildirimi: "Ödeme başlatılamadı. Lütfen biraz sonra tekrar deneyin." İngilizce sağlayıcı metni ya da bir web adresi hiçbir yerde görünmez.
- 3: Tanınan hatanın kendi Türkçe metni görünür (genel uyarı değil); form gerekiyorsa bir önceki ekrana döner.
- 4: Ödeme başlatmayan aksiyonlarda sunucunun Türkçe metni görünebilir; adres içeren metin yerine "Bir hata oluştu" benzeri genel metin çıkar (doğrulanmalı).

### TC-LISTE-003 · Yeni satın almada önceki satışın dili taşınmaz

- **Durum:** Taslak (1.6.6 (40), `9ad24e77`): koddan yazıldı, ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Kurum yöneticisi, hekim · **İlgili risk:** #3
- **Sürüm:** 1.6.6 (40) ve sonrası (`9ad24e77`): önceki satışın dilinin forma taşınmaması bu sürümde geldi (MF-5251); önceki pakette yeni satış başka listenin diliyle kaydedilebiliyordu.
- **Ön koşul ve test verisi:** Daha önce Arapça listeden ([ar]) satış almış hesap. Türkçe ([tr]) bir listede boş sıra.
- **Teknik:** Hata tahmini: önceki kaydın değeri sessizce taşınır.
- **Otomasyon:** Engelli. Engel: test hesabı; onay gerekli (sıra rezervasyonu ve test ödemesi).

**Adımlar**
1. Türkçe listede bir sıra ve paket seçip satın alma formunu aç; önceki satıştan dolan alanlara bak.
2. Test kartıyla ödemeyi tamamla; "Liste sıralamalarım"da yeni satışın ayrıntısını aç.
3. Firmaya özel liste talebi formunu aç (doğrulanmalı).
4. Bir satışta sonraki dönem cevaplarını düzenleyip kaydet.

**Beklenen sonuç**
- 1: İletişim ve fatura bilgileri önceki satıştan dolar; dil alanı görünmez ya da boştur.
- 2: Satışın dili listenin dilidir ("Türkçe"), "Arapça" yazmaz.
- 3: Talep formunda dil kullanıcıya açıkça seçtirilir; önceden dolu gelmez.
- 4: Kayıt başarılı olur; satışın dili değişmez.

### TC-LISTE-004 · Liste sıralamalarım ve Planım'daki "Liste sıralamaları" bölümü

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** Kurum yöneticisi, hekim · **İlgili risk:** #3
- **Ön koşul ve test verisi:** Kayıtlı kurum yöneticisi ve hekim hesapları. Satış olup olmaması fark etmez; ikisinde de beklenen sonuç yazılı.
- **Teknik:** Denklik sınıfları: sekme (Tümü, Devam eden, Sona eren) × veri (var, yok).
- **Otomasyon:** Yazılabilir: kurum yöneticisi ve hekim; yalnız okur.

**Adımlar**
1. Planım'ı en alta kaydır; "Liste sıralamaları" bölümüne bak.
2. İşletmem > "Listeler"e dokun.
3. "Devam eden" ve "Sona eren" çiplerine sırayla dokun.
4. Üstteki talepler bağlantısına dokun, geri dön.
5. "Listede sıra satın al"a dokun.

**Beklenen sonuç**
- 1: Başlık "Liste sıralamaları"; satış yoksa "Henüz bir liste sıranız yok." ve "Hizmetleriniz için Top 5 ve Top 10 listelerinde öne çıkın."; altta "Listede sıra satın al". Satış varsa satırlarda liste adı, "{{n}}. sıra" ve "{{tarih}} tarihinde yenilenir" / "{{tarih}} tarihinde biter"; ödeme bekleyen satışta "Sıranız rezerve edildi" şeridi (TC-LISTE-009).
- 2: Başlık "Liste sıralamalarım"; üstte "{{n}} aktif sıra" (varsa "{{n}} ödeme bekliyor"), "Listede sıra satın al" ve "Firmaya özel liste iste". Satış yoksa "Henüz bir liste sıranız yok." ve "Satın aldığınız sıralar burada listelenir." Çipler "Tümü (n)", "Devam eden (n)", "Sona eren (n)".
- 3: Liste süzülür; boş sekmede "Devam eden bir liste sıranız yok." ya da "Sona eren bir liste sıranız yok."; öteki sekmede kayıt varsa "Diğer sekmede liste sıralarınız var."
- 4: "Talepler ({{n}})" "Firmaya özel liste talepleri"ni açar; talep yoksa "Liste talebiniz yok." ve "Gönderdiğiniz talepler burada listelenir."
- 5: "Listeler" kataloğu açılır.

### TC-LISTE-005 · Katalog: arama, Top 5 / Top 10, boş sonuç ve firmaya özel liste bağlantısı

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Kurum yöneticisi, hekim · **İlgili risk:** #3
- **Ön koşul ve test verisi:** Kayıtlı kurum yöneticisi hesabı. Satışta liste yoksa yalnız 1, 4 ve 5. adımlar koşulur.
- **Teknik:** Denklik sınıfları: filtre yok, boyut filtresi, eşleşmeyen arama.
- **Otomasyon:** Yazılabilir: kurum yöneticisi; yalnız okur. Kategori, ülke ve dil seçimi alttan açılan pencerededir, bu senaryoda kullanılmaz.

**Adımlar**
1. Planım > "Listede sıra satın al".
2. Kartlara bak.
3. "Top 5"e, sonra "Top 10"a, sonra "Tümü"ne dokun.
4. "Liste ara" kutusuna eşleşmeyecek bir metin yaz (ör. "zzqx").
5. Aramayı temizle, listenin en altına in; "Firmaya özel liste iste"ye dokun.

**Beklenen sonuç**
- 1: Başlık "Listeler"; "Liste ara" kutusu; çipler "Tümü", "Top 5", "Top 10", "Kategori", "Ülke", "Tüm diller". Satış geçici olarak kapalıysa en üstte "Liste satışı geçici olarak kapalı. Lütfen daha sonra tekrar deneyin."
- 2: Kartta liste adı, "Top {{n}}" ve "Boş sıra: {{n}}" ya da "Dolu".
- 3: Yalnız seçilen boyuttaki listeler kalır; "Tümü" hepsini geri getirir.
- 4: "Liste bulunamadı" ve "Bu filtrelere uyan liste yok." Bu durumda da "Firmaya özel liste iste" görünmeli. Olası hata: liste boşken katalog yalnız boş durum metnini gösteriyor; "Firmaya özel liste iste" bağlantısı ve satış kapalı uyarısı listenin üst ve alt bölümünde olduğu için hiç çizilmiyor (`src/app/screens/listSales/ListSalesCatalogScreen.tsx` 179–225; `QueryStateView` boşken içeriği çizmez). Ayrıca yalnız dil filtresi seçiliyken sonuç yoksa metin "Şu anda satışa açık liste yok." oluyor (aynı dosya 92: dil, filtre sayılmıyor).
- 5: Listenin sonunda "Firmaya özel liste iste" satırı; dokununca "Firmaya özel liste iste" formu açılır (TC-LISTE-011).

### TC-LISTE-006 · Sıra ve paket seçimi: dolu sıra, paket fiyatı ve satışın kapalı olması

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Kurum yöneticisi, hekim · **İlgili risk:** #3
- **Ön koşul ve test verisi:** Satışa açık, en az bir sırası dolu, en az bir sırası boş bir liste; satışı kapatılabilen (`checkout_enabled=false`) bir ortam ayarı ya da liste.
- **Teknik:** Karar tablosu: sıra (boş, dolu) × paket (seçili, seçilmemiş, mevcut değil) × satış (açık, kapalı).
- **Otomasyon:** Engelli. Engel: test verisi (satışa açık ve dolu sıralı liste, satış kapatma).

**Adımlar**
1. Katalogda listeye dokun.
2. Dolu bir sıraya dokun.
3. Boş bir sıra seç; paket seçmeden "Devam et"e bak.
4. Paketlere bak; bir paket seç.
5. Başka bir sıra seç; paket fiyatlarına bak.
6. Satış kapalıyken aynı listeyi aç.

**Beklenen sonuç**
- 1: Başlık "Sıra seç"; "Sıra" bölümünde "{{n}}. sıra" çipleri, altında "Dolu sıralar üstü çizili. Fiyat sıraya göre değişir."; "Paket" bölümü. Katalogda ilk boş sıra seçili gelir.
- 2: Dolu sıra üstü çizili ve pasiftir; seçilmez.
- 3: "Devam et" pasif.
- 4: Paket kartlarında süre ("{{n}} ay"), "Otomatik yenilenir" ya da "Tek seferlik" ve fiyat; fiyatı olmayan pakette "Mevcut değil". Paket seçilince "Devam et" açılır.
- 5: Fiyatlar sıraya göre değişir; seçili paket yeni sırada mevcut değilse seçim kalkar.
- 6: Üstte "Liste satışı geçici olarak kapalı. Lütfen daha sonra tekrar deneyin."; sıra ve paketler görünür ama "Devam et" pasiftir.

### TC-LISTE-007 · Satın alma formu doğrulaması: zorunlu alanlar, kuruluş yılı ve sertifika

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Kurum yöneticisi, hekim · **İlgili risk:** #3
- **Ön koşul ve test verisi:** Satışa açık liste ve boş sıra. Emülatörde dosya seçiciden seçilebilecek üç dosya: 10 MB'tan küçük PDF, 10 MB'tan büyük PDF, desteklenmeyen tür (ör. .txt ya da .heic). Form gönderilmez (ödeme başlatılmaz) ya da tüm alanlar doğruysa Stripe sayfası X ile kapatılır.
- **Teknik:** Sınır değer analizi: kuruluş yılı (3 hane, bu yıl 2026, gelecek yıl 2027), dosya boyutu (10 MB altı ve üstü); denklik sınıfları: e-posta (boş, geçersiz, geçerli), dosya türü.
- **Otomasyon:** Engelli. Engel: test verisi (satışa açık liste); erişilebilirlik düzeltmesi (konu, ülke ve şehir seçimi alttan açılan pencerede).

**Adımlar**
1. Sıra ve paket seçip "Devam et"; formun bölümlerine bak.
2. Önceden dolan alanları temizle, hiçbir alanı doldurmadan alttaki ödeme düğmesine dokun.
3. "Kuruluş yılı"na sırayla "201", "2027", "2026" yaz.
4. "İletişim e-postası"na "ornek@" yaz, sonra geçerli bir adres yaz.
5. "Sertifikalarım var"ı aç; ad girmeden düğmeye dokun.
6. "Sertifika ekle" ile 10 MB'tan büyük PDF'i, sonra desteklenmeyen türü seç.
7. 10 MB'tan küçük PDF'i ekle; yükleme sürerken düğmeye dokun.
8. Fatura bölümünde "Ülke" seçmeden "Şehir"e bak.

**Beklenen sonuç**
- 1: Başlık "Satın alma bilgileri"; "Seçiminiz" özeti (liste, "{{n}}. sıra", paket); bölümler "İletişim kişisi" ("Editörlerimiz ve satış ekibimiz listenizle ilgili bu kişiye ulaşır."), "Listedeki profiliniz", "Fatura bilgileri" ("Faturanızda görünür. Kart bilgileri Stripe'ta güvenle girilir."). Düğme "{{tutar}} öde" (tutar yoksa "Ödemeye geç"). Önceki satış varsa iletişim ve fatura alanları dolu gelir.
- 2: İstek atılmaz; "Lütfen işaretli alanları kontrol edin." bildirimi; "Öne çıkarılacak konular" altında "En az bir konu seçin.", "Kuruluş yılı" altında "4 haneli bir yıl girin.", ad, e-posta ve fatura zorunlularında (Unvan, E-posta, Adres, Şehir, Ülke) "Zorunlu alan."
- 3: "201": "4 haneli bir yıl girin."; "2027": "Yıl gelecekte olamaz."; "2026": hata kalkar.
- 4: "Geçerli bir e-posta adresi girin."; geçerli adreste hata kalkar.
- 5: "En az bir sertifika ekleyin."; ad girilip dosya eklenmeyince de geçerlidir (dosya opsiyonel).
- 6: Büyük dosyada "Dosya 10 MB'tan büyük.", desteklenmeyen türde "Yalnız PDF, JPG ya da PNG dosyaları kabul edilir."; dosya eklenmez. Alan altında "PDF, JPG ya da PNG, en çok 10 MB."
- 7: Yükleme sürerken "Yükleniyor…" ve gönderimde "Dosya yüklemesinin bitmesini bekleyin."; bitince "Dosya eklendi".
- 8: "Şehir" alanında "Önce ülke seçin"; ülke seçilince "Şehir seçin".

### TC-LISTE-008 · Sırayı Stripe test kartıyla satın alma ve "Sıranız aktif"

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P0 · **Rol:** Kurum yöneticisi, hekim · **İlgili risk:** #3, #1
- **Ön koşul ve test verisi:** Test ortamı; satışa açık liste ve boş sıra; hesabın bu listede sırası yok. Stripe test kartı (3D Secure istemeyen).
- **Teknik:** Durum geçişi: sıra seçildi → rezerve (`pending_payment`) → ödendi → aktif.
- **Otomasyon:** Engelli. Engel: test verisi (satışa açık liste); onay gerekli (sıra rezervasyonu ve test ödemesi); erişilebilirlik düzeltmesi (formdaki seçimler alttan açılan pencerede).

**Adımlar**
1. Sıra ve yinelenen bir paket seç, formu doğru doldur, "{{tutar}} öde"ye dokun.
2. Stripe sayfasında tutarı kontrol et, test kartıyla öde.
3. Sonuç ekranına bak, "Planıma dön"e dokun.
4. "Liste sıralamaları"ndaki yeni satışa dokun.
5. Kataloğa dön, aynı listeyi aç.

**Beklenen sonuç**
- 1: "Güvenli ödeme" başlıklı web görünümü açılır; sıra 15 dakika bu hesaba ayrılır. Düğmeye art arda dokunmak ikinci rezervasyon açmaz.
- 2: Stripe'taki tutar formdaki tutarla aynıdır. Ödeme bitince web görünümü kendiliğinden kapanır.
- 3: Satış henüz aktif değilse "Ödeme alındı", "Ödemeniz doğrulanıyor." ve "Sıranız birkaç saniye içinde aktifleşecek." ve üstte "Ödemen doğrulanıyor…" şeridi; aktifleşince "Sıranız aktif" ve "{{liste}} · {{n}}. sıra artık sizin." / "Profiliniz listede görünecek."; "Liste sıranız" başlığı. 60 saniyede aktifleşmezse şerit "Ödeme henüz doğrulanamadı…" ve "Tekrar dene" (TC-ODEME-005). "Planıma dön" Planım'ı açar; Planım'daki geri sonuç ekranına dönmez.
- 4: Durum "Aktif"; "Bu dönemin paketi" "{{paket}} · {{n}} ay · Otomatik yenilenir"; "Ödenen" ve tutar; "Faturalar" altında fatura (dokununca uygulama içi tarayıcıda açılır); satış kartında "{{tarih}} tarihinde yenilenir".
- 5: Satın alınan sıra artık dolu (üstü çizili) görünür; aynı listede ikinci sıra alınmak istenirse "Bu listede zaten bir sıranız var." (doğrulanmalı).

### TC-LISTE-009 · 15 dakikalık rezervasyon: devam et, bırak, süre dolumu ve başka hesabın aynı sırası

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Kurum yöneticisi, hekim · **İlgili risk:** #3, #1
- **Ön koşul ve test verisi:** Test ortamı; satışa açık liste ve boş sıra; kurum yöneticisi ve hekim hesabı (iki ayrı alıcı). Stripe test kartı.
- **Teknik:** Durum geçişi: rezerve → ödendi / bırakıldı / süresi doldu; sınır değer: 15 dakika.
- **Otomasyon:** Engelli. Engel: test verisi (satışa açık liste); onay gerekli (sıra rezervasyonu ve test ödemesi); erişilebilirlik düzeltmesi (formdaki seçimler alttan açılan pencerede).

**Adımlar**
1. Kurum yöneticisiyle sıra seç, formu doldur, "{{tutar}} öde"ye dokun; Stripe sayfası açılınca X ile kapat.
2. Planım'ın "Liste sıralamaları" bölümüne ve satışın ayrıntısına bak.
3. Hekim hesabıyla aynı listeyi aç, aynı sıraya bak. Sıra, rezervasyondan önce açılmış bir ekrandan seçilmişse "Devam et" ve formla ödemeyi dene.
4. Kurum yöneticisinde şeritteki "Öde"ye dokun, ödemeyi test kartıyla tamamla.
5. Yeni bir rezervasyon aç, X ile kapat; şeritteki "Bırak"a dokun.
6. Yeni bir rezervasyon aç, X ile kapat; 15 dakika bekle, ardından Planım'ı aşağı çekerek ya da yeniden açarak tazele.

**Beklenen sonuç**
- 1: Web görünümü kapanır; bilgi bildirimi çıkabilir ("Ödeme tamamlanmadı."). Satış "Ödeme bekleniyor" durumunda oluşur.
- 2: Şerit: "Sıranız rezerve edildi", "{{liste}} · {{n}}. sıra. Ödemeyi {{dk:ss}} içinde tamamlayın."; süre her saniye azalır; "Öde" ve "Bırak". Ayrıntıda tutar satırı "Tutar" / "Ödenmedi".
- 3: Sıra hekimde dolu (üstü çizili) görünür. Eski ekrandan denenirse "Bu sıra az önce alındı ya da rezerve edildi. Lütfen başka bir sıra seçin." bildirimi ve sıra seçimine geri dönülür; ödeme başlamaz.
- 4: Aynı Stripe oturumu açılır; ödeme sonrası satış aktif olur (TC-LISTE-008, 3).
- 5: "Rezervasyon bırakıldı." bildirimi; şerit kalkar, sıra yeniden boş görünür; satış ayrıntısında "Bitiş nedeni" "Rezervasyon bırakıldı".
- 6: Süre sıfıra inince şerit kendiliğinden kalkar; tazelemeden sonra satış "Sona erdi", "Bitiş nedeni" "Rezervasyon süresi doldu"; sıra yeniden boş. Süresi dolmuş satıştan ödeme açılmaz.

### TC-LISTE-010 · Aktif satışta otomatik yenileme, paket değişikliği ve hemen yükseltme

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Kurum yöneticisi, hekim · **İlgili risk:** #3
- **Ön koşul ve test verisi:** Aktif, otomatik yenilenen bir satış (ör. TC-LISTE-008 sonrası); listede daha uzun bir paket ve daha iyi bir boş sıra. 5. adımda ödeme yapılmaz, Stripe sayfası X ile kapatılır.
- **Teknik:** Durum geçişi: yenilenir ↔ yenilenmez; paket değişikliği planlandı ↔ geri alındı; karar tablosu: yükseltme hedefi (daha pahalı, daha ucuz ya da eşit).
- **Otomasyon:** Engelli. Engel: test verisi (aktif yinelenen satış); onay gerekli (satış ayarları değişir); erişilebilirlik düzeltmesi (onay ve paket penceresi alttan açılır).

**Adımlar**
1. Satışın ayrıntısında "Dönem" bölümüne bak; "Otomatik yenileme"yi kapat.
2. Onay penceresinde "Kapat"a dokun; sonra anahtarı yeniden aç.
3. "Paketi değiştir"e dokun, başka paketi seç, "Değişikliği kaydet"e dokun.
4. Planlanan değişikliği geri al.
5. "Hemen yükselt (sıra ya da paket)"e dokun; daha iyi bir sıra ya da daha uzun paket seç; ödeme ekranına geç ve X ile kapat.
6. Yükseltme ekranında daha ucuz ya da eşit bir hedef seç.

**Beklenen sonuç**
- 1: "Otomatik yenileme" açık, altında "{{tarih}} tarihinde otomatik yenilenir."; anahtar kapatılınca önce onay penceresi: "Otomatik yenileme kapatılsın mı?", "Sıranız {{tarih}} tarihine kadar kalır, sonra biter. Planlanmış paket değişikliği de iptal olur."
- 2: Kapatınca açıklama "{{tarih}} tarihinde biter; o zamana kadar sıranız korunur."; "Bu dönemin paketi"nden "Otomatik yenilenir" kalkar. Yeniden açınca onay sorulmaz, eski metin döner.
- 3: Pencerede "Paketi değiştir", "Değişiklik bu dönemin sonunda geçerli olur. Sıranız ve cevaplarınız aynı kalır; yeni dönem başında faturalanır.", mevcut pakette "Mevcut". Kayıttan sonra "Paket değişikliği planlandı."; ayrıntıda yeni paket satırı ve "Paket değişikliği bu dönemin sonunda geçerli olur."
- 4: "Planlanan değişiklik iptal edildi."; satır kalkar.
- 5: "Hemen yükselt"; "Hemen başka bir sıraya ve/veya daha uzun bir pakete geçin. …"; hesaplanırken "Fiyat hesaplanıyor…"; sonra "Tam fiyat", "Kullanılmayan gün kredisi" ("{{toplam}} günün {{n}} günü kullanılmadı"), "Şimdi ödenecek" ve "Kredi yalnız ilk ödemeye uygulanır. Yenilemeler tam fiyattan alınır." Stripe'taki tutar "Şimdi ödenecek" ile aynıdır; X ile kapatınca satış değişmez.
- 6: "Bu değişiklik şimdi ödeme gerektirmiyor", "Daha ucuz ya da eşit hedefler dönem sonunda geçerli olur. …" ve "Aboneliğe dön"; ödeme başlamaz.

### TC-LISTE-011 · Firmaya özel liste talebi gönderme ve talep durumu

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** Kurum yöneticisi, hekim · **İlgili risk:** #3
- **Ön koşul ve test verisi:** Test ortamı; kurum yöneticisi. Talep MediFinder ekibine düşer; ekip test talebi olduğundan haberdar edilir. Durum ilerletme adımı için ekipten panelden "İnceleniyor" ve "Liste hazır"a geçirme desteği.
- **Teknik:** Durum geçişi: Yeni → İnceleniyor → Liste hazır (sıra 3 gün ayrılır) / Reddedildi.
- **Otomasyon:** Engelli. Engel: onay gerekli (ekibe görünen talep açılır); erişilebilirlik düzeltmesi (kategori, ülke ve şehir seçimi alttan açılan pencerede).

**Adımlar**
1. Katalog sonundaki "Firmaya özel liste iste"ye dokun; ekrana bak.
2. Hiçbir şey seçmeden "Talep gönder"e dokun.
3. Kategori, ülke ve istenen sırayı seç, iletişim ve fatura alanlarını doldur, "Talep gönder"e dokun.
4. "Liste sıralamalarım" > "Talepler" > yeni talebe dokun.
5. Ekip talebi "Liste hazır"a geçirince talebi yeniden aç.
6. Kısa sürede art arda çok sayıda talep göndermeyi dene.

**Beklenen sonuç**
- 1: Başlık "Firmaya özel liste iste"; "Hangi listeyi ve hangi sırayı istediğinizi söyleyin. Listeyi kurar, sıranızı 3 gün ayırır ve paket seçmeniz için size haber veririz."; "Liste" bölümünde "Kategori", "Ülke", "Şehir (isteğe bağlı)", "İstenen sıra" ("Fiyat sıraya göre değişir; liste hazır olunca görürsünüz."), "Not (isteğe bağlı)".
- 2: "Lütfen işaretli alanları kontrol edin."; zorunlu alanlar işaretlenir, istek atılmaz.
- 3: "Talep gönderildi."; form kapanır ve talebin ayrıntısı ("Liste talebi") açılır; geri, formu değil önceki ekranı açar.
- 4: Başlık "Liste talebi"; durum "Yeni" ve "Talebinizi aldık."; "Talep tarihi".
- 5: Durum "Liste hazır" ve "Listeniz hazır. Paket seçip ödeyin."; "{{n}}. sıra size ayrıldı" ve "Sırayı korumak için {{tarih}} tarihine kadar paket seçip ödeyin." Fiyat yoksa "Fiyatlar henüz hazır değil."
- 6: Sınır aşılınca "Çok fazla istek. Lütfen biraz bekleyip tekrar deneyin."

### TC-LISTE-012 · Firmaya özel liste talebi: paket seçimi ve ödemeyle açılır, ödeme bırakılınca "Ödeme bekleniyor"

- **Durum:** Taslak (1.6.7 (256), `a93674e7`): koddan yazıldı, ilk koşuda gözden geçirilecek.
- **Sürüm:** 1.6.7 (44) ve sonrası (`ef343491`): özel liste talebi artık ödemeyle açılıyor (MF-5669). TC-LISTE-011 bu yüzden baştan yazılmalı; TC-LISTE-004, -008 ve -010 güncellenmeli.
- **Öncelik:** P1 · **Rol:** Kurum yöneticisi, Hekim · **İlgili risk:** #5
- **Ön koşul ve test verisi:** Test sunucusunda kurum yöneticisi hesabı. Stripe test kartı 4242 4242 4242 4242.
- **Teknik:** Durum geçişi: yeni → ödeme bekleniyor → yeni (ödendi) / ödenmedi.
- **Otomasyon:** Engelli. Engel: onay gerekli (Stripe test ödemesi ve yönetici paneli işlemi).

**Adımlar**
1. Liste kataloğunun sonundaki "Firmaya özel liste iste"ye dokun.
2. Hiçbir şey seçmeden "Devam et ve öde"ye dokun.
3. Kategori, ülke ve sıra seç; "Paket" bölümüne bak; sırayı değiştir.
4. Paket seç, "Devam et ve öde"; ödeme sayfasını X ile kapat.
5. "Bekleyen ödemeler"den ödemeyi tamamla.
6. "Liste sıralamalarım"daki satıra ve ayrıntısına bak.

**Beklenen sonuç**
- 1: Seçimden önce "Fiyatları görmek için kategori, ülke ve sıra seçin."; ipucu "Ödeme talep açılırken alınır. Talep reddedilirse ücret iade edilir.".
- 2: Dört alanda "Zorunlu alan." ve "Lütfen işaretli alanları kontrol edin.".
- 3: Paket kartları fiyatlarıyla gelir; satılamayan paket soluk; sıra değişince fiyatlar yenilenir, geçersiz seçim temizlenir. Paket yoksa "Bu sıra için satılabilir paket yok.".
- 4: "Liste talebi" ekranında "Ödeme bekleniyor" ve kapanış tarihi; "Bekleyen ödemeler" düğmesi.
- 5: Durum birkaç saniye içinde kendiliğinden değişir; ipucu "Ekibimiz listenizi hazırlıyor.".
- 6: Satır alt yazısı "Liste hazırlanıyor"; ayrıntıda "Listeniz hazırlanıyor · N. sıra"; otomatik yenileme ve yükseltme yok.
