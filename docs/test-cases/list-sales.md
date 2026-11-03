# Liste satışı (Top 5 / Top 10 sıra satın alma)

Kimlik öneki: `TC-LISTE`. Katalog, sıra ve paket seçimi, satın alma formu, 15 dakikalık rezervasyon, ödeme, "Liste sıralamalarım", otomatik yenileme ve paket değişikliği, sonraki dönem cevapları, hemen yükseltme, firmaya özel liste talepleri. Okuma kuralları: `README.md`.

## Senaryo listesi

| Kimlik | Başlık | Öncelik | Otomasyon |
|---|---|---|---|
| TC-LISTE-001 | Ödemesi alınmamış satışın ayrıntısı: "Tutar · Ödenmedi" ve süre etiketi | P1 | engelli: test hesabı, test verisi |
| TC-LISTE-002 | Ödeme başlatılamayınca ham sağlayıcı hatası yerine genel uyarı | P1 | engelli: test hesabı, test verisi |
| TC-LISTE-003 | Yeni satın almada önceki satışın dili taşınmaz | P1 | engelli: test hesabı, onay gerekli |

**Ortak ön koşullar**
- Test ortamı (apiv3): kullanımdaki test paketi. Emülatör `MF_QA_Pixel` (Türkçe).
- Hekim ya da kurum yöneticisi hesabı. Ödeme yalnız Stripe'ın test kartlarıyla ve Stripe sayfasında test modu etiketi görünürken yapılır (`payments-subscription.md`).
- Liste sırası 15 dakika rezerve edilir; yarıda bırakılan rezervasyon süresi dolunca kapanır.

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
