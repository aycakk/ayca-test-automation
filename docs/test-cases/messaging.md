# Mesajlaşma

Kimlik öneki: `TC-MESAJ`. Gelen kutusu, birebir sohbet (metin, fotoğraf, video, belge, ses), mesaj ve sohbet silme, sohbet içi arama, yeni sohbet, PDF önizleme, gerçek zamanlı bildirim şeridi, kurum gelen kutusu ve konsültasyon, lead, Talebim girişleri. Mesaj bildirimleri (push): `notifications-deeplinks.md`. Okuma kuralları: `README.md`.

**Ortak ön koşullar**
- Test ortamı (apiv3). İki hesap gerekir: gönderen (genelde hasta) ve alan (hekim ya da kurum); ikisi ayrı cihazda ya da biri simülatörde biri gerçek cihazda açık.
- Sohbet başlatma: uzman ya da kurum profili → "İletişim" → "Direkt mesaj gönder"; kullanıcı profilinde "Mesaj"; Gelen Kutusu → "+".
- Medya sınırları kodda MiB cinsinden ve "büyüktür" karşılaştırmasıyla uygulanır (`src/services/api/message/messagingMediaRules.ts`): sınıra eşit dosya kabul edilir, bir bayt fazlası reddedilir.

| Tür | İzin verilen biçimler | En büyük boyut |
|---|---|---|
| Görsel | JPEG, PNG, WEBP, HEIC, HEIF (GIF yok) | 10 MB = 10.485.760 bayt |
| Video | MP4, MOV, M4V, WEBM | 100 MB = 104.857.600 bayt |
| Ses | MP3, M4A, MP4 ses, WAV, WEBM, OGG | 20 MB = 20.971.520 bayt |
| Belge | PDF, DOC, DOCX | 30 MB = 31.457.280 bayt |

**Medya test seti** (her sürümde aynı dosyalar; test cihazının Fotoğraflar ve Dosyalar uygulamasına önceden konur): 9 MB ve 11 MB JPEG; 95 MB ve 105 MB MP4; 29 MB ve 31 MB PDF; bir GIF; bir DOCX; bir HEIC. Tam sınırda dosya hazırlanabiliyorsa (ör. 10.485.760 baytlık JPEG) o da eklenir.

## Senaryo listesi

| Kimlik | Başlık | Öncelik | Otomasyon |
|---|---|---|---|
| TC-MESAJ-001 | Profilden sohbet başlatma ve metin mesajı | P0 | kısmen otomatik; engel: erişilebilirlik düzeltmesi, gerçek cihaz |
| TC-MESAJ-002 | Metin uzunluğu sınırları | P1 | yazılabilir |
| TC-MESAJ-003 | Fotoğraf, video ve belge gönderme | P0 | yazılabilir |
| TC-MESAJ-004 | Medya boyut ve tür sınırları | P1 | yazılabilir |
| TC-MESAJ-005 | Sesli mesaj | P1 | engelli: gerçek cihaz |
| TC-MESAJ-006 | Kamerayla fotoğraf | P2 | engelli: gerçek cihaz |
| TC-MESAJ-007 | Mesaj silme | P1 | kısmen otomatik; kalanı yazılabilir |
| TC-MESAJ-008 | Gelen kutusu: okundu ve sohbet silme | P1 | kısmen otomatik; kalanı yazılabilir |
| TC-MESAJ-009 | Gönderilemeyen mesaj | P1 | engelli: erişilebilirlik düzeltmesi |
| TC-MESAJ-010 | Yalnız sohbet kimliğiyle açılan sohbet | P1 | engelli: test verisi |
| TC-MESAJ-011 | Sohbet içi arama | P2 | yazılabilir |
| TC-MESAJ-012 | Yeni sohbet ekranı | P1 | kısmen otomatik; kalanı yazılabilir |
| TC-MESAJ-013 | PDF ve belge önizleme | P2 | yazılabilir |
| TC-MESAJ-014 | Gerçek zamanlı bildirim şeridi | P1 | engelli: gerçek cihaz |
| TC-MESAJ-015 | Kurum gelen kutusu | P1 | yazılabilir |
| TC-MESAJ-016 | Konsültasyon, lead ve Talebim'den sohbet | P1 | engelli: test verisi, erişilebilirlik düzeltmesi |
| TC-MESAJ-017 | Arka plandan dönünce yeni mesajlar | P2 | engelli: gerçek cihaz |

---

### TC-MESAJ-001 · Profilden sohbet başlatma ve metin mesajı

- **Öncelik:** P0 · **Rol:** Hasta (gönderen); hekim (alan) · **İlgili risk:** #8
- **Ön koşul ve test verisi:** Hasta ve hekim test hesapları, iki cihaz; aralarında daha önce sohbet yok.
- **Teknik:** Durum geçişi: sohbet yok → açıldı → okunmamış → okundu ("Görüldü").
- **Otomasyon:** Kısmen: `maestro/flows/messaging/patient-practitioner-message.yaml` (1–3, 6), adım 1'i profil yerine Gelen Kutusu → "+" aramasıyla yapar. Engel: erişilebilirlik düzeltmesi (1: profilin "İletişim" penceresi, BUG-006); gerçek cihaz (4–5: iki tarafın aynı anda açık olması).

**Adımlar**
1. Hasta: hekimin profilini aç → "İletişim" → "Direkt mesaj gönder".
2. "Mesaj yaz" alanına bir metin yaz, gönder.
3. Hekim: alt sekmedeki "Mesajlar" rozetine ve "Gelen Kutusu"ndaki "Mesajlar (n)" sayacına bak; sohbeti aç.
4. Hasta sohbeti açık tutarken hekim yazmaya başlasın, sonra yanıt göndersin.
5. Hasta: kendi son mesajının altına bak.
6. İki tarafta sohbeti kapatıp yeniden aç.

**Beklenen sonuç**
- 1: Sohbet ekranı hekimin adıyla açılır.
- 2: Mesaj balonu sağda görünür.
- 3: Hekimde okunmamış sohbet sayısı 1; satırda okunmamış rozeti ve avatarda kırmızı nokta; açınca sayaç sıfırlanır.
- 4: Hastanın sohbet başlığında "yazıyor…" görünür (en geç 6 sn'de söner); yanıt sayfa yenilenmeden gelir.
- 5: Hekim mesajı okuyunca hastanın son mesajının altında "Görüldü".
- 6: Geçmiş korunur. "Görüldü" yeniden açılışta yeni bir okuma olayı gelene kadar görünmez (bilinen davranış).

**Gözlenen (2026-10-27, `9992edf8`, hasta ve hekim test hesapları):** 1, 2, 3 ve 6 beklendiği gibi. "Direkt mesaj gönder" sohbeti hekimin adıyla açıyor; balon sağda ve "Az önce" ile görünüyor. Hekimde alt sekme "1 okunmamış sohbet, Mesajlar", Gelen Kutusu'nda "Mesajlar (1)" yazıyor; satırda kırmızı nokta ve okunmamış mesaj sayısı var. Sohbet açılıp kapanınca üçü de sıfırlanıyor. Ek bulgular: mesajdaki 10 ve 11 haneli sayılar ve telefon numaraları iki tarafta da "***" oluyor (BUG-029); profilin "İletişim" penceresi, giriş yapmış kullanıcıya hekimin e-posta adresini açık gösteriyor (BUG-027). 4 ve 5 koşulmadı.

### TC-MESAJ-002 · Metin uzunluğu sınırları

- **Öncelik:** P1 · **Rol:** Hasta · **İlgili risk:** #8
- **Ön koşul ve test verisi:** Açık bir sohbet; 999, 1000 ve 1001 karakterlik hazır metinler.
- **Teknik:** Sınır değer analizi (1000 karakter) ve denklik sınıfları (yalnız boşluk, emoji).
- **Otomasyon:** Yazılabilir: kendi hasta ve hekim hesaplarımız arasında yazar, sonunda mesajları ve sohbeti siler.

**Adımlar**
1. 999 karakter yapıştır, gönder. 1000 karakter yapıştır, gönder. 1001 karakter yapıştırmayı dene.
2. Yalnız boşluk yaz.
3. Başında ve sonunda boşluk olan bir metin gönder.
4. Emojili bir metin gönder (ör. 500 emoji).
5. Klavyedeki Return tuşuna bas.

**Beklenen sonuç**
- 1: 999 ve 1000 gönderilir; alan 1000. karakterden sonrasını kabul etmez.
- 2: Gönder düğmesi görünmez.
- 3: Boşluklar kırpılarak gönderilir.
- 4: Gönderilir; emojinin kaç karakter sayıldığını not et (doğrulanmalı).
- 5: Return yeni satır açmaz, mesajı gönderir.

### TC-MESAJ-003 · Fotoğraf, video ve belge gönderme

- **Öncelik:** P0 · **Rol:** Hasta; hekim · **İlgili risk:** #8
- **Ön koşul ve test verisi:** Medya test setinden 9 MB JPEG, 95 MB MP4, 29 MB PDF ve bir DOCX.
- **Teknik:** Denklik sınıfları: görsel, video, belge.
- **Otomasyon:** Yazılabilir: kendi iki hesabımız arasında; test dosyaları simülatörün Fotoğraflar ve Dosyalar'ına önceden konur, sonunda mesajlar ve sohbet silinir.

**Adımlar**
1. Sohbette "+" → galeriden JPEG'i seç, gönder.
2. Videoyu seç, gönder.
3. Belge seçiciden PDF'i ve DOCX'i seç, gönder.
4. Medya yüklenirken metin yazıp göndermeyi dene.
5. Karşı tarafta her balona dokun.

**Beklenen sonuç**
- 1–3: Her dosya yüklenir ve balonda görünür; karşı taraf görür.
- 4: "Lütfen tüm medyaların yüklenmesinin tamamlanmasını bekleyin." Olası hata: yazılan metin bu sırada siliniyor; ilerleme "Yükleniyor... 0%"da kalıyor.
- 5: Fotoğraf ve video açılır; PDF "PDF yükleniyor..." ile önizlemede, DOCX uygulama içi tarayıcıda açılır.

### TC-MESAJ-004 · Medya boyut ve tür sınırları

- **Öncelik:** P1 · **Rol:** Hasta · **İlgili risk:** #8
- **Ön koşul ve test verisi:** Medya test setinin tamamı.
- **Teknik:** Sınır değer analizi (sınırın altı, sınır, üstü) ve denklik sınıfları (izinli ve izinsiz biçim).
- **Otomasyon:** Yazılabilir: hasta hesabıyla, kendi hekimimizle sohbette; test dosyaları simülatöre önceden konur, mesaj gönderilmez.

**Adımlar**

| # | Dosya | Beklenen |
|---|---|---|
| 1 | 9 MB JPEG | Eklenir |
| 2 | Tam 10.485.760 baytlık JPEG (varsa) | Eklenir |
| 3 | 11 MB JPEG | "Bu dosya göndermek için çok büyük." |
| 4 | 95 MB MP4 / 105 MB MP4 | Eklenir / reddedilir (aynı metin) |
| 5 | 29 MB PDF / 31 MB PDF | Eklenir / reddedilir |
| 6 | GIF | "Geçersiz dosya formatı." |
| 7 | HEIC fotoğraf | Eklenir |
| 8 | Galeriden 6 fotoğraf aynı anda | Sistem seçicisi en çok 5 seçime izin verir |
| 9 | 5 fotoğraf ekle, sonra 5 tane daha ekle | Seçimler birikir; toplam üst sınır yok (doğrulanmalı: sunucu ne diyor) |
| 10 | Biri geçerli biri büyük iki dosyayı birlikte seç | Geçerli olan eklenir; hata yalnız sonuncu reddedilen için görünür |

**Beklenen sonuç**
- Hata metinleri bildirim olarak değil, mesaj alanının üstünde kırmızı satır olarak görünür ve alana dokununca kalkar.
- Reddedilen dosya için sunucuya yükleme başlamaz.

### TC-MESAJ-005 · Sesli mesaj

- **Öncelik:** P1 · **Rol:** Hasta; hekim · **İlgili risk:** #8
- **Ön koşul ve test verisi:** Mikrofon izni hiç sorulmamış kurulum; gerçek cihaz önerilir (simülatör Mac'in mikrofonunu kullanır).
- **Teknik:** Sınır değer analizi (en kısa kayıt 1 sn) ve durum geçişi (izin sorulmadı → verildi / reddedildi).
- **Otomasyon:** Engelli. Engel: gerçek cihaz (mikrofonla kayıt).

**Adımlar**
1. Mesaj alanı ve ek boşken mikrofon simgesine dokun; izin penceresinde izin ver.
2. Yarım saniye sonra gönder simgesine dokun.
3. Yeni kayıtta 5 sn konuş, çöp kutusuna dokun.
4. Yeni kayıtta 10 sn konuş, gönder.
5. Karşı tarafta sesi oynat.
6. Ayrı bir kurulumda mikrofon iznini reddet ve mikrofona dokun.

**Beklenen sonuç**
- 1: Mikrofon yalnız alan ve ek boşken görünür. Kayıt başlar; sayaç "00:00"dan başlayıp "dk:sn:salise" biçiminde ilerler.
- 2: Kayıt 1 sn dolana kadar sürer, sonra gönderilir.
- 3: Kayıt gönderilmez.
- 4–5: Ses balonu iki tarafta oynatılır.
- 6: "Sesli mesaj için mikrofon izni gerekli." Ayarlar'a yönlendirme yok.
- Ses yüklemesi başarısız olursa "Sesli mesaj gönderilemedi"; gönderme isteği başarısız olursa hiçbir şey görünmüyor (olası hata). En uzun kayıt süresi kodda yok; yalnız 20 MB sınırı var.

### TC-MESAJ-006 · Kamerayla fotoğraf

- **Öncelik:** P2 · **Rol:** Hasta · **İlgili risk:** #8
- **Ön koşul ve test verisi:** Gerçek iPhone; kamera izni hiç sorulmamış kurulum.
- **Teknik:** Durum geçişi: kamera izni sorulmadı → verildi / reddedildi.
- **Otomasyon:** Engelli. Engel: gerçek cihaz (kamera).

**Adımlar**
1. Sohbette "+" → kamera; izin ver; fotoğraf çek, gönder.
2. Ayrı kurulumda izni reddet ve kamerayı tekrar seç.

**Beklenen sonuç**
- 1: Yalnız fotoğraf çekilebilir (video yok); fotoğraf gönderilir.
- 2: Bir açıklama görünmeli. Olası hata: iOS'ta izin reddinde hiçbir şey olmuyor, metin çıkmıyor ("Fotoğraf çekmek için kamera izni gerekli." yalnız Android'de).
- İzin metni "profil fotoğrafı" diyor ama kamera yalnız mesajlarda kullanılıyor (bulgu, uygulama haritası §4).

### TC-MESAJ-007 · Mesaj silme

- **Öncelik:** P1 · **Rol:** Hasta; hekim · **İlgili risk:** #8
- **Ön koşul ve test verisi:** İki tarafın da mesaj gönderdiği bir sohbet.
- **Teknik:** Denklik sınıfları: kendi mesajı, karşı tarafın mesajı.
- **Otomasyon:** Kısmen: `maestro/flows/messaging/patient-practitioner-message.yaml` (1, 2, 4), hasta kendi mesajını siler, sonra hekim tarafına bakılır. Kalanı yazılabilir (3: hekim yanıt yazar, hasta o mesaja uzun basar).

**Adımlar**
1. Kendi mesajına uzun bas → "Mesajı Sil" / "Bu mesajı silmek istediğinizden emin misiniz?" → "İptal".
2. Tekrar → "Sil".
3. Karşı tarafın mesajına uzun bas.
4. Karşı tarafın cihazında sohbete bak.

**Beklenen sonuç**
- 1: Mesaj kalır.
- 2: Mesaj kısa bir animasyonla kalkar; başarı bildirimi yok. Hata olursa "Mesaj silinemedi" ve liste yeniden yüklenir.
- 3: Silme menüsü açılmaz.
- 4: Karşı tarafta mesajın durup durmadığını yaz (sunucu sözleşmesi "benim için sil"; doğrulanmalı: ürün beklentisi ne).

**Gözlenen (2026-10-27, `9992edf8`, hasta ve hekim test hesapları):** 1 ve 2 beklendiği gibi. 4: Mesaj yalnızca silen hastadan kalkıyor; hekim görmeye devam ediyor ve pencere bunu söylemiyor (BUG-028). Hastanın sohbette başka mesajı kalmayınca sohbet hastanın gelen kutusundan da çıkıyor, uygulama yeniden açılınca da yok. 3 koşulmadı.

### TC-MESAJ-008 · Gelen kutusu: okundu ve sohbet silme

- **Öncelik:** P1 · **Rol:** Hekim · **İlgili risk:** #8
- **Ön koşul ve test verisi:** En az üç sohbet; ikisi okunmamış.
- **Teknik:** Durum geçişi: okunmamış → okundu; sohbet var → silindi.
- **Otomasyon:** Kısmen: `maestro/flows/messaging/patient-inbox.yaml` boş gelen kutusunu, `maestro/flows/messaging/patient-practitioner-message.yaml` okunmamış sayaçlarının okuyunca sıfırlanmasını ve 2'yi kontrol eder. Kalanı yazılabilir (1, 3, 4: kendi iki hesabımız arasında).

**Adımlar**
1. "Gelen Kutusu" → "Mesajlar" sekmesinde okunmamış bir satırı sağa kaydır ("Okundu").
2. Bir satırı sola kaydır → "Sil".
3. Silinen sohbetin karşı tarafı yeni bir mesaj göndersin.
4. Bildirimler sekmesine geç, başka bir ekrana git, Gelen Kutusu'na dön.

**Beklenen sonuç**
- 1: Satır okundu olur; "Mesajlar (n)" ve alt bar rozeti 1 azalır (sayaç okunmamış sohbet sayısıdır, mesaj sayısı değil).
- 2: Onay sorulmadan satır kalkar (yalnız silen için). Hata olursa satır sessizce geri gelir.
- 3: Sohbet yeni mesajla listeye geri gelir (doğrulanmalı).
- 4: Ekran her dönüşte "Mesajlar" sekmesiyle açılır.
- Liste boşken "Henüz mesaj yok" / "Sohbet başlatmak için + simgesine dokun". Gelen kutusunda arama yoktur.

**Gözlenen (2026-10-27, `9992edf8`, hasta ve hekim test hesapları):** 2 beklendiği gibi: satır onay sorulmadan kalkıyor, liste boşsa "Henüz mesaj yok". 3: Sohbet yeni mesajla listeye geri geliyor, ama silinmeden önceki mesajlarıyla birlikte (BUG-030). 1 ve 4 koşulmadı.

### TC-MESAJ-009 · Gönderilemeyen mesaj

- **Öncelik:** P1 · **Rol:** Hasta; onu engelleyen bir kullanıcı · **İlgili risk:** #8
- **Ön koşul ve test verisi:** B kullanıcısı A'yı engellemiş (Ayarlar'dan ya da profilden); A ile B arasında eski bir sohbet.
- **Teknik:** Denklik sınıfları: gönderimi sunucunun reddettiği durumlar.
- **Otomasyon:** Engelli: hekim hastayı engeller, sonunda engeli kaldırır. Engel: erişilebilirlik düzeltmesi (engelleme profilin ⋯ penceresinde).

**Adımlar**
1. A, B ile olan sohbete bir metin yazıp gönderir.
2. A bir fotoğraf gönderir.

**Beklenen sonuç**
- Doğru davranış: mesaj gönderilemediğinde açık bir hata ve metnin korunması ya da "yeniden dene".
- Olası hata (kodda kesin): istek başarısız olursa alan temizlenir, ne hata ne yeniden dene gösterilir; medya da temizlenir. Sonucu ekran görüntüsüyle kaydet.
- Uygulama engelleme kontrolünü istemcide yapmıyor; sunucunun yanıtını not et.

### TC-MESAJ-010 · Yalnız sohbet kimliğiyle açılan sohbet

- **Öncelik:** P1 · **Rol:** Hekim · **İlgili risk:** #8, #9
- **Ön koşul ve test verisi:** Gönderen kimliği taşımayan bir mesaj bildirimi ya da sohbet kimliği taşıyan bir bildirim satırı (geliştirici test bildirimi gönderir); ya da göreli `/messages/<id>/` bağlantısı taşıyan bir bildirim.
- **Teknik:** Denklik sınıfları: sohbete karşı taraf kimliğiyle ve yalnız sohbet kimliğiyle giriş.
- **Otomasyon:** Engelli. Engel: test verisi (yalnız sohbet kimliği taşıyan bildirim, geliştirici gönderir).

**Adımlar**
1. Bildirime ya da bildirim satırına dokun.
2. Sohbete bak; bir mesaj göndermeyi dene.

**Beklenen sonuç**
- Doğru davranış: sohbet geçmişi ve karşı tarafın adı görünür, mesaj gönderilebilir.
- Olası hata (kodda kesin): bu girişte sohbet boş kalıyor, başlıkta "Kullanıcı" yazıyor ve metin, medya ya da ses sessizce gönderilmiyor.

### TC-MESAJ-011 · Sohbet içi arama

- **Öncelik:** P2 · **Rol:** Hasta · **İlgili risk:** #8
- **Ön koşul ve test verisi:** 60'tan fazla mesajı olan bir sohbet; aynı kelime 50'den fazla mesajda geçiyor.
- **Teknik:** Sınır değer analizi (en çok 50 sonuç) ve denklik sınıfları (var olan, olmayan kelime).
- **Otomasyon:** Yazılabilir: kendi iki hesabımız arasında; 50'den fazla eşleşen mesajı test kendisi yazar.

**Adımlar**
1. Sohbet başlığından aramayı aç → "Mesaj ara" → bir harf yaz.
2. 50'den fazla mesajda geçen kelimeyi ara.
3. Olmayan bir kelime ara.

**Beklenen sonuç**
- 1: 300 ms sonra arama başlar ("Aranıyor..").
- 2: Yalnız ilk 50 sonuç gelir (sayfalama yok; bilgi).
- 3: "Mesaj bulunamadı."; hata olursa "Arama başarısız."
- Yeni (henüz mesajı olmayan) sohbette arama isteği atılmaz.

### TC-MESAJ-012 · Yeni sohbet ekranı

- **Öncelik:** P1 · **Rol:** Hasta · **İlgili risk:** #8
- **Ön koşul ve test verisi:** Arama ile bulunabilecek bir test kullanıcısı.
- **Teknik:** Denklik sınıfları: bulunan, bulunmayan kullanıcı; ağ hatası.
- **Otomasyon:** Kısmen: `maestro/flows/messaging/patient-inbox.yaml` (1, 3, 4), `maestro/flows/messaging/patient-practitioner-message.yaml` (2). Kalanı yazılabilir (5: kendi kullanıcı adıyla arama).

**Adımlar**
1. Gelen Kutusu → "+" → "Yeni mesaj gönder".
2. "Kullanıcı ara"ya bir harf, sonra kullanıcının adını yaz; sonuca dokun.
3. Geri dön.
4. Olmayan bir ad ara.
5. Kendi adını ara.

**Beklenen sonuç**
- 2: Arama kutusu kendiliğinden odaklanır; sonuçlar 300 ms sonra gelir; dokununca sohbet açılır.
- 3: Gelen Kutusu'na dönülür (yeni sohbet ekranı geçmişte kalmaz).
- 4: "Kullanıcı bulunamadı". Ağ hatasında da aynı metin görünüyor (olası metin hatası).
- 5: Kendin listede çıkıyorsan dokun ve sonucu yaz (sonuçlar kullanıcının kendisini elemiyor; sunucu davranışı doğrulanmalı).

**Gözlenen (2026-10-27, `9992edf8`, hasta ve hekim test hesapları):** 2: Sonuç satırı "<ad>, @<kullanıcı adı>" biçiminde; arama, yazılanla başlayan bütün kullanıcı adlarını listeliyor ve dokununca sohbet açılıyor. 5: Kişi kendini de listede görüyor. Hasta, hekimin kullanıcı adıyla arayınca kendi hesabı da çıktı, çünkü onun kullanıcı adı da aynı harflerle başlıyor. Kendi satırına dokunulmadı.

### TC-MESAJ-013 · PDF ve belge önizleme

- **Öncelik:** P2 · **Rol:** Hekim · **İlgili risk:** #8
- **Ön koşul ve test verisi:** Sohbette bir PDF ve bir DOCX eki; bozuk bir PDF.
- **Teknik:** Denklik sınıfları: geçerli PDF, bozuk PDF, Word belgesi.
- **Otomasyon:** Yazılabilir: kendi iki hesabımız arasında; PDF, DOCX ve bozuk PDF'i test gönderir (TC-MESAJ-003'ün test dosyaları).

**Adımlar**
1. PDF balonuna dokun.
2. Bozuk PDF'e dokun → "Tekrar Dene".
3. DOCX balonuna dokun.

**Beklenen sonuç**
- 1: "PDF yükleniyor..." → belge görünür.
- 2: "PDF görüntülenemiyor"; altında işletim sisteminin ham hata metni (çevrilmemiş) ya da "PDF açılamadı."
- 3: Uygulama içi tarayıcıda açılır.

### TC-MESAJ-014 · Gerçek zamanlı bildirim şeridi

- **Öncelik:** P1 · **Rol:** Hasta; hekim · **İlgili risk:** #8
- **Ön koşul ve test verisi:** İki hesap, iki cihaz; alıcının uygulaması önde ve başka bir ekranda.
- **Teknik:** Durum geçişi (şerit görünür → birleşir → kaybolur) ve sınır değer analizi (4 sn'lik birleştirme penceresi).
- **Otomasyon:** Engelli. Engel: gerçek cihaz (iki cihaz aynı anda: alıcının uygulaması öndeyken gönderen yazar).

**Adımlar**
1. Alıcı Ana Sayfa'dayken gönderen bir mesaj atsın.
2. Gönderen 4 sn içinde aynı sohbetten iki mesaj daha atsın.
3. Şeride dokun.
4. Alıcı o sohbetin içindeyken gönderen mesaj atsın.
5. Alıcı Gelen Kutusu > "Bildirimler" sekmesindeyken bir bildirim gelsin (ör. takip).

**Beklenen sonuç**
- 1: Üstte gönderenin adıyla şerit 4 sn görünür.
- 2: Şerit "{{count}} yeni mesaj" olarak birleşir, süre yeniden başlar.
- 3: İlgili sohbet açılır.
- 4: Şerit çıkmaz.
- 5: Bildirim şeridi çıkmaz (sekme açık).
- Uygulama arka plandayken soket kapanır; o sırada gelen mesajlar push ile gelir (TC-BILDIRIM-002).

### TC-MESAJ-015 · Kurum gelen kutusu

- **Öncelik:** P1 · **Rol:** Kurum yöneticisi; hasta · **İlgili risk:** #8, #4
- **Ön koşul ve test verisi:** Hastanın kurum profiline "Direkt mesaj gönder" ile yazdığı bir mesaj.
- **Teknik:** Karar tablosu: kimlik (kişisel / kurum yöneticisi / kurum üyesi) × gelen kutusu kapsamı.
- **Otomasyon:** Yazılabilir: hasta "Yeni sohbet başlat" ile kuruma yazar, 1–4 kurum yöneticisi hesabıyla, sonunda iki gelen kutusu da boşaltılır; 5 kurum üyesi hesabını bekler.

**Adımlar**
1. Kurum yöneticisi kurum kimliğinde İşletmem → "Mesajlar".
2. "Hızlı ara..." alanına hastanın adının bir kısmını yaz.
3. Bir sohbeti sola kaydırıp "Sil".
4. Aynı hesabın kişisel kimliğine geçip Mesajlar sekmesine bak.
5. Kurum üyesi hesabıyla İşletmem → "Mesajlar".

**Beklenen sonuç**
- 1: Hastanın kuruma yazdığı sohbet görünür. Boşsa "Henüz mesaj yok" / "Hastalarınızdan gelen mesajlar burada görünecek."
- 2: Yüklü liste ad, kullanıcı adı ve son mesaja göre anında süzülür; eşleşme yoksa "Sonuç bulunamadı" / "Aramanla eşleşen bir sohbet yok."
- 3: Onay sorulmadan kalkar; hata olursa sessizce geri gelir (hata metni yok).
- 4: Kurum sohbeti kişisel kutuda görünmez.
- 5: Üye uyarısı.

### TC-MESAJ-016 · Konsültasyon, lead ve Talebim'den sohbet

- **Öncelik:** P1 · **Rol:** Hasta; hekim; kurum yöneticisi · **İlgili risk:** #8, #14
- **Ön koşul ve test verisi:** Onaylanmış bir konsültasyon, satın alınmış bir lead, teklifli bir Talebim (TC-TEKLIF-014).
- **Teknik:** Denklik sınıfları: sohbetin açıldığı kaynak.
- **Otomasyon:** Engelli. Engel: test verisi (onaylı konsültasyon, satın alınmış lead, teklifli talep); erişilebilirlik düzeltmesi (5: profilin "İletişim" penceresi).

**Adımlar**
1. Hasta: Sağlığım → "Konsültasyonlar" → onaylı talepte "Mesajlara Git".
2. Hekim: lead kartında "Mesaj gönder" (TC-LEAD-008).
3. Hasta: Talebim → bir teklif kartında "Mesaj gönder".
4. Gelen Kutusu satırlarının rozetlerine bak.
5. Misafirken bir profilde "Direkt mesaj gönder".

**Beklenen sonuç**
- 1–3: Doğru karşı tarafla sohbet açılır; mesaj karşı tarafa ulaşır.
- 4: Rozetler "Konsültasyon", "Lead" ya da "Mesaj".
- 5: Giriş penceresi açılır, istek gitmez.
- Sohbet açılamazsa "Sohbet açılamadı. Lütfen tekrar deneyin."
- Sohbet, mesaj yazılmadan da listeye düşebilir (açma işlemi sohbeti oluşturuyor). Böyle boş bir satırın gelen kutusunu bozmadığını kontrol et (olası hata: son mesajı olmayan satır çökme riski taşıyor).

### TC-MESAJ-017 · Arka plandan dönünce yeni mesajlar

- **Öncelik:** P2 · **Rol:** Hasta; hekim · **İlgili risk:** #8
- **Ön koşul ve test verisi:** İki hesap, iki cihaz.
- **Teknik:** Durum geçişi: uygulama önde → arka planda → önde.
- **Otomasyon:** Engelli. Engel: gerçek cihaz (iki cihaz aynı anda: alıcı arka plandayken gönderen yazar).

**Adımlar**
1. Alıcı bir sohbeti açık bırakıp uygulamayı arka plana alsın.
2. Gönderen o sohbete iki mesaj atsın.
3. Alıcı push'a dokunmadan uygulamayı uygulama değiştiriciden öne getirsin.

**Beklenen sonuç**
- 3: Yeni iki mesaj sohbette görünmeli. Olası hata: açık sohbet arka plandan dönüşte tazelenmiyor; mesajlar görünmezse ekran görüntüsü al ve sohbetten çıkıp girince göründüğünü not et.
