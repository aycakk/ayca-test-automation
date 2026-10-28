# Liste satışı (Top 5 / Top 10 sıra satın alma)

Kimlik öneki: `TC-LISTE`. Katalog, sıra ve paket seçimi, satın alma formu, 15 dakikalık rezervasyon, ödeme, "Liste sıralamalarım", otomatik yenileme ve paket değişikliği, sonraki dönem cevapları, hemen yükseltme, firmaya özel liste talepleri. Okuma kuralları: `README.md`.

**Sürüm:** 1.6.3 (8) ve sonrası (`67e597e2`): Liste satışı bu sürümde geldi; dosyadaki bütün senaryolar için geçerli.

**Ortak ön koşullar**
- Ödeme kuralları `payments-subscription.md`'deki gibidir: yalnız test ortamı (apiv3), yalnız Stripe test kartı, Stripe sayfasında test modu etiketi görülmeden ödeme yapılmaz.
- Liste satışı yalnız hekim ve kurum yöneticisine açıktır (`useCanQueryListSales`). Hasta ve kurum üyesinde bölüm görünmez.
- Giriş: Planım → "Liste sıralamaları" → "Listede sıra satın al".
- Test verisi: apiv3'te satışa açık (`checkout_enabled`), fiyatlı en az bir liste ve boş sıra; 1 MB civarı PDF sertifika; durum ilerletmeleri için panel ya da geliştirici desteği.
- Satış durumları: "Ödeme bekleniyor" (`pending_payment`), "Aktif", "Sona erdi", "İptal edildi", "İade edildi".

## Senaryo listesi

| Kimlik | Başlık | Öncelik | Otomasyon |
|---|---|---|---|
| TC-LISTE-001 | Katalogdan sıra satın alma | P0 | engelli: test verisi, onay gerekli |
| TC-LISTE-002 | Satın alma formu doğrulamaları | P1 | engelli: test verisi |
| TC-LISTE-003 | Rezervasyon: öde, bırak, süre dolumu | P0 | engelli: test verisi, onay gerekli |
| TC-LISTE-004 | Aynı sıra için yarış ve aynı listede ikinci sıra | P1 | engelli: gerçek cihaz, test verisi, onay gerekli |
| TC-LISTE-005 | Kimliğe göre görünürlük | P1 | kısmen otomatik; kalanı yazılabilir; engel: test hesabı |
| TC-LISTE-006 | Otomatik yenileme ve paket değişikliği | P1 | engelli: test verisi, erişilebilirlik düzeltmesi |
| TC-LISTE-007 | Sonraki dönem cevapları | P2 | engelli: test verisi |
| TC-LISTE-008 | Hemen yükseltme | P1 | engelli: test verisi, onay gerekli |
| TC-LISTE-009 | Firmaya özel liste talebi ve durumları | P1 | engelli: onay gerekli, test verisi |
| TC-LISTE-010 | Hazır talepten satın alma | P1 | engelli: test verisi, onay gerekli |
| TC-LISTE-011 | Satışın kapalı olması | P2 | engelli: test verisi |
| TC-LISTE-012 | Sona eren ve iade edilen satışlar | P2 | engelli: test verisi |

---

### TC-LISTE-001 · Katalogdan sıra satın alma

- **Öncelik:** P0 · **Rol:** Hekim; kurum yöneticisi (iki ayrı koşu) · **İlgili risk:** #3, #1
- **Ön koşul ve test verisi:** Boş sırası olan bir liste; PDF sertifika; test kartı 4242.
- **Teknik:** Durum geçişi: sıra boş → rezerve ("Ödeme bekleniyor") → "Aktif".
- **Otomasyon:** Engelli. Engel: test verisi (satışa açık liste ve boş sıra); onay gerekli (test kartıyla ödeme, alınan sıra listede herkese görünür).

**Adımlar**
1. Planım → "Liste sıralamaları" → "Listede sıra satın al".
2. "Listeler"de "Liste ara" ile ara; "Top 5", "Top 10", "Kategori", "Ülke" ve dil çiplerini dene; "Tümü" ile temizle.
3. "Boş sıra: {{n}}" yazan bir listeye dokun.
4. "Sıra seç"te dolu bir sıraya dokunmayı dene; boş bir sıra ve bir paket seç → "Devam et".
5. "Satın alma bilgileri": iletişim kişisi, en az bir konu, kuruluş yılı, "Sertifikalarım var" açıkken sertifika adı ve PDF, fatura bilgileri (Unvan, E-posta, Ülke, Şehir, Adres) → "{{amount}} öde".
6. Stripe'ta test modu ve tutar → 4242 ile öde.
7. Sonuç ekranı → "Planıma dön".
8. Planım → "Liste sıralamaları"; "Liste sıralamalarım" → "Devam eden".
9. Kataloğa dön, aynı listeyi aç.

**Beklenen sonuç**
- 2: Arama 400 ms sonra çalışır; sayfa başına 20 liste; "Tümü" boyut, kategori ve ülkeyi temizler, dili temizlemez. Sonuç yoksa "Liste bulunamadı" / "Bu filtrelere uyan liste yok."
- 4: Dolu sıralar üstü çizili ve pasif ("Dolu sıralar üstü çizili. Fiyat sıraya göre değişir."); fiyatı olmayan paket "Mevcut değil"; paket seçilmeden "Devam et" pasif.
- 6: Stripe tutarı formdaki tutarla aynı.
- 7: "Ödeme alındı" / "Ödemeniz doğrulanıyor. Sıranız birkaç saniye içinde aktifleşecek." → "Sıranız aktif" / "{{list}} · {{rank}}. sıra artık sizin. Profiliniz listede görünecek."
- 8: Satış "Aktif"; "{{date}} tarihinde otomatik yenilenir."
- 9: Satın alınan sıra "Dolu" (üstü çizili).

### TC-LISTE-002 · Satın alma formu doğrulamaları

- **Öncelik:** P1 · **Rol:** Hekim · **İlgili risk:** #3
- **Ön koşul ve test verisi:** TC-LISTE-001'in 4. adımına kadar; dosyalar: 9,9 MB PDF, 10,1 MB PDF, DOCX, HEIC. (Sınır 10 × 1024 × 1024 = 10.485.760 bayt; tam sınırda bir dosya hazırsa onu da dene.)
- **Teknik:** Sınır değer analizi (uzunluklar, yıl, dosya boyutu) ve denklik sınıfları (dosya türleri, boş alanlar).
- **Otomasyon:** Engelli: hatalı satırlar ödeme sayfası açılmadan denenir. Engel: test verisi (satışa açık liste ve boş sıra).

**Adımlar**
Her satırda alanı değiştir ve "{{amount}} öde"ye dokun.

| # | Alan | Değer | Beklenen |
|---|---|---|---|
| 1 | İletişim adı | boş | "Zorunlu alan." |
| 2 | İletişim adı | 120 karakter | Kabul; 121. karakter yazılamaz |
| 3 | İletişim e-postası | `ali@` | "Geçerli bir e-posta adresi girin." |
| 4 | Telefon | 32 karakter | Kabul; 33. yazılamaz (alan isteğe bağlı) |
| 5 | Öne çıkarılacak konular | hiçbiri | "En az bir konu seçin." |
| 6 | Diğer konu (opsiyonel) | 255 karakter | Kabul; 256. yazılamaz |
| 7 | Kuruluş yılı | `999` | "4 haneli bir yıl girin." |
| 8 | Kuruluş yılı | bu yıl (2026) | Kabul |
| 9 | Kuruluş yılı | gelecek yıl (2027) | "Yıl gelecekte olamaz." |
| 10 | Kuruluş yılı | `0000` | Kabul ediliyor (olası hata: alt sınır yok) |
| 11 | "Sertifikalarım var" açık | hiç sertifika satırı | "En az bir sertifika ekleyin." |
| 12 | Sertifika adı | boş | "Her sertifika için bir ad girin." |
| 13 | Sertifika dosyası | 9,9 MB PDF | Kabul ("Dosya eklendi") |
| 14 | Sertifika dosyası | 10,1 MB PDF | "Dosya 10 MB'tan büyük." |
| 15 | Sertifika dosyası | DOCX ya da HEIC | "Yalnız PDF, JPG ya da PNG dosyaları kabul edilir." |
| 16 | Sertifika dosyası | yükleme sürerken öde | "Dosya yüklemesinin bitmesini bekleyin." |
| 17 | Fatura: Unvan, Ülke, Şehir, Adres | boş | "Zorunlu alan." |
| 18 | Fatura e-postası | `abc` | Kabul ediliyor (olası hata: biçim kontrolü yok) |

**Beklenen sonuç**
- Hatalı satırlarda ödeme sayfası açılmaz ve "Lütfen işaretli alanları kontrol edin." bildirimi çıkar.
- Sunucu alan hatası dönerse (geliştiriciyle denenebilir) metin ilgili alanın altına iner.

### TC-LISTE-003 · Rezervasyon: öde, bırak, süre dolumu

- **Öncelik:** P0 · **Rol:** Hekim; ikinci bir hekim ya da kurum hesabı (gözlemci) · **İlgili risk:** #3, #1
- **Ön koşul ve test verisi:** Boş sırası olan liste; test kartı 4242. Süre dolumu için sunucunun rezervasyon süresi (varsayılan 15 dk; geliştirici kısaltabilir).
- **Teknik:** Durum geçişi (boş → rezerve → aktif | bırakıldı | süresi doldu) ve sınır değer analizi (rezervasyon süresinin son saniyeleri).
- **Otomasyon:** Engelli. Engel: test verisi (satışa açık liste ve boş sıra); onay gerekli (rezervasyon ve ödeme, rezerve sıra başkalarına dolu görünür).

**Adımlar**
1. TC-LISTE-001'in 5. adımına kadar git → "{{amount}} öde" → Stripe açılınca X.
2. Planım'daki şeride bak; bir dakika bekle.
3. Gözlemci hesapla aynı listenin "Sıra seç" ekranına bak.
4. Şeritteki "Öde" → Stripe → 4242.
5. Yeni bir sırayı rezerve et → şeritte "Bırak".
6. Yeni bir sırayı rezerve et → süre dolana kadar bekle; ardından şeridin ve sıranın durumuna bak.
7. Yeni bir rezervasyonda sürenin son 30 saniyesinde "Öde".

**Beklenen sonuç**
- 2: "Sıranız rezerve edildi" / "{{list}} · {{rank}}. sıra. Ödemeyi {{time}} içinde tamamlayın."; geri sayım dakika:saniye biçiminde saniyede bir azalır.
- 3: Rezerve sıra boş görünmez.
- 4: Sıra aktifleşir (TC-LISTE-001, 7. adım); şerit kaybolur.
- 5: Onay sorulmadan "Rezervasyon bırakıldı."; sıra yeniden boş görünür.
- 6: Süre bitince şerit kaybolur, sıra boşalır; satış "Ödeme bekleniyor"dan çıkar (bitiş nedeni rezervasyon süresinin dolması; hangi duruma geçtiği doğrulanmalı).
- 7: Ödeme ya tamamlanır ya da anlaşılır bir hatayla reddedilir; para çekilip sıra verilmemesi yüksek önemli hatadır (doğrulanmalı).

### TC-LISTE-004 · Aynı sıra için yarış ve aynı listede ikinci sıra

- **Öncelik:** P1 · **Rol:** İki hekim ya da kurum hesabı, iki cihaz · **İlgili risk:** #3
- **Ön koşul ve test verisi:** Aynı listede aynı boş sıra; iki cihazda formun son adımı açık.
- **Teknik:** Denklik sınıfları: sırayı ilk alan, ikinci gelen; aynı listede ikinci alım.
- **Otomasyon:** Engelli. Engel: gerçek cihaz (iki cihaz aynı anda); test verisi (aynı boş sıra); onay gerekli (ödeme).

**Adımlar**
1. A ve B aynı sırayı seçip forma gelir.
2. A "{{amount}} öde"ye basar (Stripe açılınca bekler).
3. B "{{amount}} öde"ye basar.
4. A ödemeyi tamamlar. A aynı listede başka bir sıra almaya çalışır.

**Beklenen sonuç**
- 3: B'ye "Bu sıra az önce alındı ya da rezerve edildi. Lütfen başka bir sıra seçin." çıkar ve sıra seçimine geri döner.
- 4: A'ya "Bu listede zaten bir sıranız var." çıkar.

### TC-LISTE-005 · Kimliğe göre görünürlük

- **Öncelik:** P1 · **Rol:** Hasta, hekim, kurum yöneticisi, kurum üyesi · **İlgili risk:** #3, #4
- **Ön koşul ve test verisi:** Dört rol hesabı.
- **Teknik:** Karar tablosu: kimlik × liste satışı yüzeyi.
- **Otomasyon:** Kısmen: `maestro/flows/roles/practitioner-business-menu.yaml` hekimin Planım'ında "Liste sıralamaları" bölümünü kontrol eder (hekim satırı). Kalanı yazılabilir (hasta ve kurum yöneticisi satırları, kataloğun açılması). Engel: test hesabı (kurum üyesi satırı).

**Adımlar**

| Kimlik | Nasıl bakılır | Beklenen |
|---|---|---|
| Hasta | `medifinder://payment/result?status=return` ile Planım | "Liste sıralamaları" bölümü yok; liste istekleri atılmaz |
| Hekim | Sen → "Aktif plan" → Planım | Bölüm var, katalog açılır |
| Kurum yöneticisi | Aynı | Bölüm var |
| Kurum üyesi | Sen → "Aktif plan" | Üye uyarısı; Planım açılmaz |

**Beklenen sonuç**
- Tablodaki gibi. Hasta kimliğinde hesap silme ekranından gelinen "Liste aboneliğini yönet" boş bir ekrana gidiyor (olası hata; TC-PROFIL-015).

### TC-LISTE-006 · Otomatik yenileme ve paket değişikliği

- **Öncelik:** P1 · **Rol:** Hekim · **İlgili risk:** #3
- **Ön koşul ve test verisi:** TC-LISTE-001 ile alınmış aktif, yinelenen bir satış.
- **Teknik:** Durum geçişi: otomatik yenileme açık ↔ kapalı; paket değişikliği yok → planlı → iptal.
- **Otomasyon:** Engelli. Engel: test verisi (aktif, yinelenen liste satışı); erişilebilirlik düzeltmesi (4–5: paket değişikliği penceresi).

**Adımlar**
1. "Liste sıralamalarım" → satış → detay ("Liste sırası").
2. Otomatik yenilemeyi kapat; açılan pencerede "Kapat".
3. Otomatik yenilemeyi yeniden aç.
4. "Paketi değiştir" → farklı bir paket → "Değişikliği kaydet".
5. "Paketi değiştir" → "Mevcut" pakete dön → "Değişikliği kaydet".
6. "Faturalar"dan bir faturayı aç; sertifikayı "Dosyayı aç" ile aç.

**Beklenen sonuç**
- 2: "Otomatik yenileme kapatılsın mı?" / "Sıranız {{date}} tarihine kadar kalır, sonra biter. Planlanmış paket değişikliği de iptal olur."; ardından "{{date}} tarihinde biter; o zamana kadar sıranız korunur."
- 3: Onay sorulmaz; "{{date}} tarihinde otomatik yenilenir."
- 4: "Değişiklik bu dönemin sonunda geçerli olur…" açıklaması; "Paket değişikliği planlandı."; "Sonraki dönem paketi" ve "Sonraki dönem fiyatı: {{amount}}" görünür.
- 5: "Planlanan değişiklik iptal edildi."
- 6: Fatura uygulama içi tarayıcıda, sertifika işletim sisteminin görüntüleyicisinde açılır; açılamazsa "Dosya açılamadı."
- Otomatik yenileme kapalıyken "Sonraki dönem paketi" görünmez.

### TC-LISTE-007 · Sonraki dönem cevapları

- **Öncelik:** P2 · **Rol:** Hekim · **İlgili risk:** #3
- **Ön koşul ve test verisi:** Aktif satış; geliştirici yenileme dönemini yaklaştırabilmeli.
- **Teknik:** Sınır değer analizi: güncelleme penceresinin dışı, içi, kapanış anı.
- **Otomasyon:** Engelli. Engel: test verisi (aktif satış, geliştiricinin yaklaştırdığı yenileme dönemi).

**Adımlar**
1. Pencere dışında satış detayına bak.
2. Pencere açılınca "Sonraki dönem cevaplarını güncelle" → konuları değiştir → "Cevapları kaydet".
3. Ekranı açık bırak; pencere kapandıktan sonra tekrar kaydet.

**Beklenen sonuç**
- 1: "Cevaplarınızı {{date}} tarihinden itibaren güncelleyebilirsiniz."
- 2: "Cevaplar kaydedildi."; detayda "Sonraki dönem cevapları kaydedildi; yenilemede geçerli olur." Fatura alanları bu ekranda yoktur.
- 3: "Cevaplar yalnız yenileme döneminde güncellenebilir."

### TC-LISTE-008 · Hemen yükseltme

- **Öncelik:** P1 · **Rol:** Hekim · **İlgili risk:** #3, #1
- **Ön koşul ve test verisi:** Aktif, yinelenen satış; aynı listede daha üst boş sıra ya da daha büyük paket; test kartı 4242.
- **Teknik:** Durum geçişi: eski satış aktif → (yükseltme ödendi) eski satış "Sona erdi", yeni satış "Aktif".
- **Otomasyon:** Engelli. Engel: test verisi (aktif, yinelenen satış ve üst boş sıra ya da büyük paket); onay gerekli (yükseltme ödemesi).

**Adımlar**
1. Satış detayı → "Hemen yükselt (sıra ya da paket)".
2. Üst sıra ya da büyük paket seç; teklif satırlarını oku.
3. Öde (Stripe tutarını karşılaştır) → 4242.
4. "Liste sıralamalarım"da iki satışa bak; yeni satışta "Yükseltildiği satış" → "Öncekini aç".
5. Tek seferliğe geçiş ve ödeme gerektirmeyen bir değişiklik dene; aktif olmayan bir satışta ekranı aç.

**Beklenen sonuç**
- 2: "Tam fiyat", "Kullanılmayan gün kredisi", "Şimdi ödenecek"; tek seferliğe geçişte "Yeni bitiş tarihi". Tek seferlik paketler sıra değişince "Yalnız aynı sırada" ve pasif.
- 3: Stripe tutarı "Şimdi ödenecek" ile aynı.
- 4: Eski satış "Sona erdi" (yükseltildi), yeni satış "Aktif".
- 5: Ödeme gerektirmeyen değişiklikte "Bu değişiklik şimdi ödeme gerektirmiyor" ve "Aboneliğe dön"; aktif olmayan satışta "Yükseltme yapılamıyor" / "Yalnız aktif abonelik paketleri hemen yükseltilebilir."

### TC-LISTE-009 · Firmaya özel liste talebi ve durumları

- **Öncelik:** P1 · **Rol:** Hekim · **İlgili risk:** #3
- **Ön koşul ve test verisi:** Panelden talep durumunu ilerletebilecek geliştirici desteği; iki ayrı talep (biri reddedilecek, biri tamamlanacak).
- **Teknik:** Durum geçişi: "Yeni" → "İnceleniyor" → "Liste hazır" → "Ödemeye geçildi" → tamamlandı; ya da reddedildi.
- **Otomasyon:** Engelli. Engel: onay gerekli (talep MediFinder ekibine gider); test verisi (3–4: talep durumlarını geliştirici ilerletir).

**Adımlar**
1. Kataloğun sonundaki "Firmaya özel liste iste" → Kategori, Ülke, sıra (1–10); isteğe bağlı Şehir, Not, Liste dili → "Talep gönder".
2. Talep detayını ve talep listesini oku.
3. Geliştirici talebi sırayla ilerletsin; her durumda detay ve listedeki etiketi oku.
4. Birinci talebi reddettir, ikincisini tamamlat.
5. Kısa sürede art arda birkaç talep göndermeyi dene.

**Beklenen sonuç**
- 1: "Talep gönderildi." ve talep detayı.
- 3: "Yeni" / "Talebinizi aldık."; "İnceleniyor" / "Ekibimiz talebinizi inceliyor ve listeyi kuruyor."; "Liste hazır" / "Listeniz hazır. Paket seçip ödeyin."; "Ödemeye geçildi" / "Ödemeye geçtiniz. Satın alma üzerinden tamamlayın."
- 4: Reddedilen talep "Reddedildi" / "Bu talep kabul edilmedi." göstermeli; tamamlanan talep tamamlandığını göstermeli. **Bilinen metin hatası:** çeviride iki durum ters bağlanmış (`screens.listSales.requests.status` ve `statusHint`: `rejected` = "Tamamlandı" / "Sıranız aktif.", `completed` = "Reddedildi" / "Bu talep kabul edilmedi."). Rozet renkleri doğru, metinler ters. İngilizce ve Almanca çeviride de aynı.
- 5: "Çok fazla istek. Lütfen biraz bekleyip tekrar deneyin."
- Talep yokken liste "Liste talebiniz yok."

### TC-LISTE-010 · Hazır talepten satın alma

- **Öncelik:** P1 · **Rol:** Hekim · **İlgili risk:** #3, #1
- **Ön koşul ve test verisi:** "Liste hazır" durumunda bir talep (TC-LISTE-009); test kartı 4242.
- **Teknik:** Durum geçişi: liste hazır (sıra 3 gün ayrılı) → ödendi; ayrılma süresi geçti → satın alınamaz.
- **Otomasyon:** Engelli. Engel: test verisi ("Liste hazır" durumunda talep); onay gerekli (ödeme).

**Adımlar**
1. Talep detayından listeye geç.
2. Ayrılan sırayı ve bir paketi seç → "Devam et" → öde.
3. Ayrı bir talepte, detayda başka bir sıra seçip fiyatına bak, sonra öde.
4. Ayrılma süresi geçmiş bir talepte satın almayı dene.

**Beklenen sonuç**
- 1: Şerit "{{rank}}. sıra size ayrıldı" / "Sırayı korumak için {{date}} tarihine kadar paket seçip ödeyin."
- 2: Form adımı atlanır (talepte fatura bilgisi yoksa talep detayına dönülür); ödeme sonrası satış aktif.
- 3: Olası hata: ekran seçilen sıranın fiyatını gösteriyor ama satın alma ayrılan sırayı alıyor. Ödenen tutar ve alınan sıra aynı olmalı (doğrulanmalı).
- 4: Satın alma açılmaz; fiyat yoksa "Fiyatlar henüz hazır değil."

### TC-LISTE-011 · Satışın kapalı olması

- **Öncelik:** P2 · **Rol:** Hekim · **İlgili risk:** #3
- **Ön koşul ve test verisi:** Geliştirici apiv3'te satışı kapatır (`checkout_enabled=false`), test sonunda açar.
- **Teknik:** Denklik sınıfları: satış açık, kapalı.
- **Otomasyon:** Engelli. Engel: test verisi (geliştiricinin apiv3'te satışı kapatması).

**Adımlar**
1. Kataloğu ve bir listenin "Sıra seç" ekranını aç.
2. Açık bir formdan ödemeye geçmeyi dene.

**Beklenen sonuç**
- 1: "Liste satışı geçici olarak kapalı. Lütfen daha sonra tekrar deneyin."; "Devam et" pasif.
- 2: Aynı metin; ödeme sayfası açılmaz.
- Katalog boşken ya da yüklenemezken satış kapalı uyarısı ve "Firmaya özel liste iste" görünmüyor (olası hata).

### TC-LISTE-012 · Sona eren ve iade edilen satışlar

- **Öncelik:** P2 · **Rol:** Hekim · **İlgili risk:** #3
- **Ön koşul ve test verisi:** Sona ermiş, iptal edilmiş ve iade edilmiş birer satış (geliştirici desteği).
- **Teknik:** Denklik sınıfları: satış durumu.
- **Otomasyon:** Engelli: 2 bugün yazılabilir. Engel: test verisi (sona ermiş, iptal edilmiş ve iade edilmiş satışlar).

**Adımlar**
1. "Liste sıralamalarım" → "Sona eren" sekmesi; her satışın detayını aç.
2. "Devam eden" sekmesi boşken ona geç.

**Beklenen sonuç**
- 1: Etiketler "Sona erdi", "İptal edildi", "İade edildi"; detayda "Bitiş nedeni" satırı; iadeler "İadeler" bölümünde. Otomatik yenileme ve "Hemen yükselt" görünmez.
- 2: "Devam eden bir liste sıranız yok." ve diğer sekmede satış varsa "Diğer sekmede liste sıralarınız var."
