# Mesajlaşma

Kimlik öneki: `TC-MESAJ`. Gelen kutusu, birebir sohbet (metin, fotoğraf, video, belge, ses), mesaj ve sohbet silme, sohbet içi arama, yeni sohbet, PDF önizleme, gerçek zamanlı bildirim şeridi, kurum gelen kutusu ve konsültasyon, lead, Talebim girişleri. Mesaj bildirimleri (push): `notifications-deeplinks.md`. Okuma kuralları: `README.md`.

Tırnak içindeki metinler Türkçe arayüzden (`src/i18n/tr.json`, `9ad24e77`), sınırlar ve davranışlar `src/app/screens/inbox/`, `src/app/screens/you/business/messages/`, `src/services/api/message/` ve `src/app/realtime/` kodundan alındı.

## Senaryo listesi

| Kimlik | Başlık | Öncelik | Otomasyon |
|---|---|---|---|
| TC-MESAJ-001 | Gelen kutusu: sohbet listesi ve sohbetin açılması | P1 | engelli: test verisi |
| TC-MESAJ-002 | Yeni sohbet: kişi arama, "Kullanıcı bulunamadı" ve sohbet ekranına geçiş | P1 | yazılabilir |
| TC-MESAJ-003 | Metin mesajı gönderme ve 1000 karakter sınırı | P1 | engelli: test hesabı |
| TC-MESAJ-004 | Gönderim ve yükleme hatası: "Gönderilemedi", "Tekrar dene" | P1 | elle kalır |
| TC-MESAJ-005 | Fotoğraf, video ve belge ekleme: boyut ve biçim sınırları, PDF önizleme | P1 | engelli: test hesabı |
| TC-MESAJ-006 | Sesli mesaj: mikrofon izni, kayıt, iptal ve gönderim | P2 | engelli: gerçek cihaz, test hesabı |
| TC-MESAJ-007 | Kendi mesajını silme ve vazgeçme | P2 | engelli: test hesabı |
| TC-MESAJ-008 | Sohbet içinde arama | P2 | engelli: test verisi |
| TC-MESAJ-009 | Gelen kutusunda kaydırma: "Okundu" ve "Sil" | P2 | engelli: test hesabı |
| TC-MESAJ-010 | Gerçek zamanlı: yeni mesaj şeridi, "yazıyor…" ve "Görüldü" | P1 | engelli: test hesabı, gerçek cihaz |
| TC-MESAJ-011 | Kurum yöneticisi: İşletmem > "Mesajlar" ve kurum adına sohbet | P1 | yazılabilir |
| TC-MESAJ-012 | Kurum üyesi kimliğinde sohbet: kendi mesajları sağda görünür | P1 | engelli: test hesabı |

**Ortak ön koşullar**
- Test ortamı (apiv3): kullanımdaki test paketi. Emülatör `MF_QA_Pixel` (Türkçe), iOS simülatörü "MF QA iPhone 17" ya da uygulama dili Türkçe olan telefon.
- Gelen kutusuna alttaki "Mesajlar" sekmesinden ya da Ana Sayfa > "Hızlı erişim" > "Mesajlar"dan girilir; misafirde bunun yerine giriş penceresi açılır (TC-ANASAYFA-006).
- Mesaj yalnız kendi test hesaplarımız arasında gönderilir. Gerçek bir kliniğe, hekime ya da kullanıcıya mesaj gönderilmez; bir profilde "Mesaj"a dokunmak bile sunucuda o kişiyle boş bir sohbet açar (`/messages/threads/resolve/`). Canlıda (App Store paketi) mesaj gönderilmez.
- Medya sınırları (`messagingMediaRules.ts`): görsel 10 MB, video 100 MB, ses 20 MB, belge 30 MB. Kabul edilen biçimler: JPEG, PNG, WebP, HEIC/HEIF; MP4, MOV, M4V, WebM; M4A, MP3, WAV, OGG, WebM ses; PDF, DOC, DOCX. Arşivden bir seferde en çok 5 öğe seçilir.
- Mesaj kutusu en çok 1000 karakter alır.

### TC-MESAJ-001 · Gelen kutusu: sohbet listesi ve sohbetin açılması

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Hasta · **İlgili risk:** #8
- **Ön koşul ve test verisi:** Hasta hesabıyla giriş yapılmış. Hesapta en az bir sohbet var (son mesajı metin olan).
- **Teknik:** Ekran denetimi; durum geçişi: liste → sohbet → liste.
- **Otomasyon:** Engelli. Engel: test verisi (hasta hesabında en az bir sohbet, yoksa ancak ikinci bir hesapla mesajlaşarak üretilir).

**Adımlar**
1. Alttaki "Mesajlar" sekmesine dokun.
2. Listedeki ilk sohbet satırına bak.
3. Satıra dokun.
4. Sol üstteki geri okuna dokun.
5. "Bildirimler" sekmesine geç, sonra alttaki "Ana Sayfa" sekmesine ve yeniden "Mesajlar" sekmesine dokun.

**Beklenen sonuç**
- 1: Üstte "Gelen Kutusu" başlığı ve altında "Mesajlar" ile "Bildirimler" sekmeleri var; "Mesajlar" seçili. Yüklenirken satırların yerinde gri iskelet görünür. Sağ altta "+" düğmesi var. Hesapta hiç sohbet yoksa ortada "Henüz mesaj yok" ve "Sohbet başlatmak için + simgesine dokun" yazar.
- 2: Satırda karşı tarafın fotoğrafı ve adı, son mesajın saati, son mesajın tek satırlık önizlemesi ve sohbetin kaynağını gösteren bir rozet var: "Mesaj", "Konsültasyon" ya da "Lead". Son mesaj yalnız ek ise önizleme "📷 Bir görsel gönderildi", "📎 Bir ek gönderildi" ya da "🎤 Sesli mesaj gönderildi" olur. Okunmamış sohbette okunmamış sayısı görünür ve "Mesajlar" sekmesinde sayaç vardır.
- 3: Sohbet açılır: başlıkta karşı tarafın adı ve fotoğrafı, altta "Mesaj yaz" kutusu, kutunun solunda "+" ve içinde mikrofon simgesi var. En yeni mesaj en altta. Sohbetin okunmamış sayısı düşer.
- 4: Gelen kutusuna dönülür; açılan sohbetin okunmamış sayısı artık görünmez, sekme sayacı buna göre azalır.
- 5: Gelen kutusu her girişte "Mesajlar" sekmesiyle açılır (çıkarken "Bildirimler" seçili kalmaz).

### TC-MESAJ-002 · Yeni sohbet: kişi arama, "Kullanıcı bulunamadı" ve sohbet ekranına geçiş

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Hasta · **İlgili risk:** #8
- **Ön koşul ve test verisi:** Hasta hesabıyla giriş yapılmış. Aranacak kişi olarak apiv3'teki kayıtlı hekim test hesabının kullanıcı adı. Mesaj gönderilmez.
- **Teknik:** Denklik sınıfları: eşleşmeyen arama, eşleşen arama, boşluktan oluşan arama.
- **Otomasyon:** Yazılabilir: hasta; yalnız okur, mesaj gönderilmez.

**Adımlar**
1. Gelen kutusunda sağ alttaki "+" düğmesine dokun.
2. Arama alanına `zzqxw` yaz ve bekle.
3. Alanı temizle (sağdaki temizle simgesi), yalnız iki boşluk yaz.
4. Alanı temizleyip hekim test hesabının kullanıcı adını yaz.
5. Çıkan hekime dokun.
6. Hiçbir şey yazmadan geri okuna dokun.

**Beklenen sonuç**
- 1: "Yeni mesaj gönder" ekranı açılır; arama alanında "Kullanıcı ara" yazar, imleç alandadır ve klavye açılır.
- 2: Yazmayı bıraktıktan yaklaşık 300 ms sonra arama yapılır; aranırken alanda yükleniyor göstergesi döner, sonra ortada "Kullanıcı bulunamadı" yazar.
- 3: Arama yapılmaz; ne liste ne de "Kullanıcı bulunamadı" görünür.
- 4: Hekim listede adı ve fotoğrafıyla görünür.
- 5: Sohbet ekranı açılır; başlıkta hekimin adı var. Daha önce yazışılmadıysa mesaj listesi boştur, "Mesaj yaz" kutusu kullanılabilir.
- 6: "Yeni mesaj gönder" ekranına değil, doğrudan gelen kutusuna dönülür (ekran yerine geçmişti). Mesaj gönderilmediği için gelen kutusuna bu hekimle yeni bir boş sohbet satırı eklenmez.

### TC-MESAJ-003 · Metin mesajı gönderme ve 1000 karakter sınırı

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Hasta · **İlgili risk:** #8
- **Ön koşul ve test verisi:** Hasta hesabıyla, ikinci bir test hesabıyla açılmış sohbet (TC-MESAJ-002 ile). Panoda 999, 1000 ve 1001 karakterlik üç hazır metin (ör. `a` tekrarı, sonu `#999`, `#1000`, `#1001` işaretli).
- **Teknik:** Sınır değer analizi: 999 / 1000 / 1001 karakter; boş ve yalnız boşluk.
- **Otomasyon:** Engelli. Engel: test hesabı (mesajlaşılacak ikinci test hesabı).

**Adımlar**
1. "Mesaj yaz" kutusuna yalnız üç boşluk yaz.
2. Kutuyu temizle, `Merhaba, bu bir test mesajıdır.` yaz ve gönder düğmesine dokun.
3. 999 karakterlik metni yapıştır ve gönder.
4. 1000 karakterlik metni yapıştır ve gönder.
5. 1001 karakterlik metni yapıştır.
6. Geri dönüp gelen kutusundaki bu sohbetin satırına bak.

**Beklenen sonuç**
- 1: Gönder düğmesi çıkmaz; kutunun içinde mikrofon simgesi kalır.
- 2: Yazmaya başlayınca mikrofon kaybolur, kutunun sağında gönder düğmesi çıkar. Gönderilince metin sağda (kendi balonun) en altta görünür, kutu boşalır, klavye açık kalır. Gönderim sürerken gönder düğmesinde dönen gösterge vardır.
- 3: Mesaj tam olarak gider; balonun sonunda `#999` görünür.
- 4: Mesaj tam olarak gider; balonun sonunda `#1000` görünür.
- 5: Kutuya yalnız ilk 1000 karakter girer; sondaki `1` (ya da `#1001` işaretinin son karakteri) kutuda yoktur. Hata mesajı çıkmaz.
- 6: Satırın önizlemesi son gönderilen metnin başıdır, saati şimdiki saattir ve rozet "Mesaj"tır. Karşı tarafın hesabında (ikinci hesapla giriş yapılınca) aynı mesajlar solda, eksiksiz görünür.

### TC-MESAJ-004 · Gönderim ve yükleme hatası: "Gönderilemedi", "Tekrar dene"

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Hasta · **İlgili risk:** #8
- **Ön koşul ve test verisi:** TC-MESAJ-003'teki sohbet. İstekleri bozabilen bir proxy (ör. Charles ya da mitmproxy) ile `POST /messages/send/` ve `POST /media/upload/` isteklerine 500 döndürülebiliyor. Bağlantıyı tamamen kesmek bu senaryo için uygun değildir: o zaman bütün uygulamayı "İnternet bağlantısı yok" katmanı kaplar (TC-BILDIRIM-010).
- **Teknik:** Hata tahmini.
- **Otomasyon:** Elle kalır: hata proxy ile üretilir.

**Adımlar**
1. Proxy'de `POST /messages/send/` için 500 döndürmeyi aç. `Hata denemesi 1` yazıp gönder.
2. Proxy kuralını kapat; balondaki "Tekrar dene"ye dokun.
3. Kuralı yeniden aç, `Hata denemesi 2` gönder. Kuralı kapat; bu kez başarısız balona uzun bas ve açılan pencerede "Sil"e dokun.
4. Proxy'de `POST /media/upload/` için 500 döndürmeyi aç. "+" > "Fotoğraf ve Video" ile küçük bir fotoğraf seç.
5. Kutuya `açıklama` yaz ve gönder düğmesine dokun.

**Beklenen sonuç**
- 1: Mesaj kaybolmaz: sağda kendi balonun olarak kalır, altında "Gönderilemedi" ve "Tekrar dene" yazar. Kutu boşalmıştır ama metin balonda durduğu için yeniden yazmak gerekmez.
- 2: Başarısız balon kalkar, aynı metin yeniden gönderilir ve normal balon olarak görünür. Karşı tarafta bir kez görünür.
- 3: "Mesajı Sil" penceresi açılır; "Sil"den sonra başarısız balon yalnız cihazdan kalkar ("Mesaj silinemedi" çıkmaz, sunucuya silme isteği gitmez).
- 4: Fotoğraf kutunun üstünde önizleme olarak görünür; yükleme başarısız olunca kutunun üstünde kırmızı "{{fileName}} yüklenemedi" yazar (dosya adıyla).
- 5: Doğru davranış: yüklenemeyen öğe gönderilemeyeceği için kullanıcıya yeniden yükleme ya da öğeyi kaldırma yolu gösterilir ve yazılan açıklama silinmez. Olası hata: kutu boşalıyor (açıklama kayboluyor), kırmızı "Lütfen tüm medyaların yüklenmesinin tamamlanmasını bekleyin." yazıyor; yüklenemeyen öğe önizlemede kaldığı ve yeniden yüklenmediği için her gönderim denemesi aynı uyarıyı veriyor. Öğe sağ üstteki ✕ ile kaldırılmadan mesaj gönderilemiyor.

### TC-MESAJ-005 · Fotoğraf, video ve belge ekleme: boyut ve biçim sınırları, PDF önizleme

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Hasta · **İlgili risk:** #8
- **Ön koşul ve test verisi:** TC-MESAJ-003'teki sohbet. Cihazın galerisinde: 9,9 MB ve 10,1 MB JPEG, bir GIF, kısa (100 MB altı) bir MP4. Dosyalar uygulamasında küçük bir PDF ve bir DOCX. Android'de dosyalar `adb push` ile konur.
- **Teknik:** Sınır değer analizi (görselde 10 MB'ın altı ve üstü); denklik sınıfları (geçerli görsel, geçersiz biçim, video, PDF, DOCX).
- **Otomasyon:** Engelli. Kamera adımı yoktur, kamera için gerçek cihaz gerekir. Engel: test hesabı (mesajlaşılacak ikinci test hesabı).

**Adımlar**
1. Kutunun solundaki "+"ya dokun.
2. "Fotoğraf ve Video"ya dokun, 10,1 MB'lık JPEG'i seç.
3. "+" > "Fotoğraf ve Video" ile GIF'i seç.
4. "+" > "Fotoğraf ve Video" ile 9,9 MB'lık JPEG'i ve MP4'ü birlikte seç; yüklenmeleri bitince gönder düğmesine dokun.
5. "+" > "Belge" ile PDF'i seç ve gönder.
6. Gönderilen PDF balonuna dokun; açılan ekranda sol üstteki geri düğmesine dokun.
7. "+" > "Belge" ile DOCX'i seç, gönder ve balonuna dokun.

**Beklenen sonuç**
- 1: Kutunun üstünde üç seçenekli menü açılır: "Kamera", "Fotoğraf ve Video", "Belge"; "+" 45 derece döner.
- 2: Dosya eklenmez; kutunun üstünde kırmızı "Bu dosya göndermek için çok büyük." yazar.
- 3: Dosya eklenmez; kırmızı "Geçersiz dosya formatı." yazar.
- 4: İki öğe önizleme şeridinde görünür; yüklenirken "+" ve gönder düğmesi pasiftir, gönder düğmesinde dönen gösterge vardır. Gönderilince fotoğraf ve video sağda balon olarak görünür; önizleme şeridi kapanır. Gelen kutusu satırının önizlemesi "📷 Bir görsel gönderildi" olur (doğrulanmalı: ilk ek videoysa "📎 Bir ek gönderildi").
- 5: Sağda belge balonu çıkar: "Belge" (ya da dosya adı) ve "Açmak için dokun".
- 6: PDF önizleme ekranı açılır, belge görünür; geri düğmesi sohbete döndürür.
- 7: DOCX önizleme ekranında değil, uygulama içi tarayıcıda (ya da sistemin açabildiği uygulamada) açılır (doğrulanmalı).

### TC-MESAJ-006 · Sesli mesaj: mikrofon izni, kayıt, iptal ve gönderim

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** Hasta · **İlgili risk:** #8
- **Ön koşul ve test verisi:** Gerçek telefonda, uygulamaya mikrofon izni verilmemiş. TC-MESAJ-003'teki sohbet gelen kutusundan açılmış.
- **Teknik:** Durum geçişi: izin yok → reddedildi → izin var → kayıt → iptal / gönder.
- **Otomasyon:** Engelli. Engel: gerçek cihaz (mikrofon); test hesabı (mesajlaşılacak ikinci test hesabı).

**Adımlar**
1. Kutu boşken içindeki mikrofon simgesine dokun; sistemin izin sorusunda reddet.
2. Ayarlar'dan mikrofon iznini ver, sohbete dön, mikrofon simgesine yeniden dokun.
3. 3 saniye konuş, soldaki çöp kutusu simgesine dokun.
4. Mikrofona yeniden dokun, 5 saniye konuş, sağdaki gönder düğmesine dokun.
5. Gönderilen ses balonundaki oynat düğmesine dokun.

**Beklenen sonuç**
- 1: Kayıt başlamaz; kutunun üstünde kırmızı "Sesli mesaj için mikrofon izni gerekli." yazar.
- 2: Kayıt hemen başlar: kutunun yerinde solda çöp kutusu, ortada kırmızı nokta ve akan süre, sağda gönder düğmesi görünür.
- 3: Kayıt iptal edilir, normal kutu geri gelir; hiçbir şey gönderilmez.
- 4: Sağda ses balonu çıkar, süresi yaklaşık 0:05'tir. Gelen kutusu satırının önizlemesi "🎤 Sesli mesaj gönderildi" olur. Yükleme hatasında kırmızı "Sesli mesaj gönderilemedi" yazar.
- 5: Ses çalar; oynatma ilerlemesi balonda görünür.

### TC-MESAJ-007 · Kendi mesajını silme ve vazgeçme

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** Hasta · **İlgili risk:** #8
- **Ön koşul ve test verisi:** TC-MESAJ-003'teki sohbette hem kendi mesajın hem karşı tarafın en az bir mesajı var.
- **Teknik:** Karar tablosu: kendi / karşı tarafın mesajı × "İptal" / "Sil".
- **Otomasyon:** Engelli. iOS'ta "Mesajı Sil" penceresinin düğmeleri ayrı seçilemiyor (`docs/testid-request.md` §2), Android'de sorun yok. Engel: test hesabı (mesajlaşılacak ikinci test hesabı).

**Adımlar**
1. Karşı tarafın bir mesajına uzun bas.
2. Kendi son mesajına uzun bas; açılan pencerede "İptal"e dokun.
3. Aynı mesaja yeniden uzun bas; "Sil"e dokun.
4. Gelen kutusuna dönüp bu sohbetin satırına bak; ikinci hesapla aynı sohbete gir.

**Beklenen sonuç**
- 1: Hiçbir şey olmaz; silme penceresi açılmaz.
- 2: "Mesajı Sil" penceresi açılır: "Bu mesajı silmek istediğinizden emin misiniz?", "İptal" ve kırmızı "Sil". "İptal"den sonra pencere kapanır, mesaj yerinde kalır.
- 3: Mesaj kısa bir solma ile listeden kalkar. Hata olursa kutunun üstünde "Mesaj silinemedi" yazar ve mesaj geri gelir.
- 4: Satırın önizlemesi artık silinen mesajı göstermez (bir önceki mesaja döner, doğrulanmalı). Karşı tarafta da mesaj görünmez.

### TC-MESAJ-008 · Sohbet içinde arama

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** Hasta · **İlgili risk:** #8
- **Ön koşul ve test verisi:** Hasta hesabında, içinde bilinen bir kelime (ör. `Merhaba`) geçen birkaç mesajlı bir sohbet.
- **Teknik:** Denklik sınıfları: eşleşen kelime, eşleşmeyen kelime, boş arama.
- **Otomasyon:** Engelli. Engel: test verisi (hasta hesabında bilinen metinli bir sohbet).

**Adımlar**
1. Sohbeti aç, başlıktaki büyüteç simgesine dokun.
2. `Merhaba` yaz.
3. Aramayı `zzqxw` olarak değiştir.
4. Aramayı kapat (büyüteç ya da kapatma simgesi).
5. Gelen kutusunda yeni açılmış, henüz hiç mesajı olmayan bir sohbette (TC-MESAJ-002, 5. adım) aramayı aç ve `a` yaz.

**Beklenen sonuç**
- 1: Başlıktaki ad yerine "Mesaj ara" yazan arama alanı açılır.
- 2: Yaklaşık 300 ms sonra arama yapılır; alanın sağında kısa süre yükleniyor göstergesi döner. Listede yalnız `Merhaba` geçen mesajlar kalır.
- 3: Listede ortada "Mesaj bulunamadı." yazar. İstek hata verirse "Arama başarısız." yazar.
- 4: Arama alanı kapanır, başlıkta ad yeniden görünür ve bütün mesajlar geri gelir.
- 5: "Mesaj bulunamadı." yazar; sohbet henüz sunucuda olmadığı için istek gitmez.

### TC-MESAJ-009 · Gelen kutusunda kaydırma: "Okundu" ve "Sil"

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** Hasta · **İlgili risk:** #8, #9
- **Ön koşul ve test verisi:** Hasta hesabında, ikinci test hesabından gelmiş okunmamış mesajlı bir sohbet ve silinebilecek ikinci bir sohbet.
- **Teknik:** Durum geçişi: okunmamış → okunmuş; sohbet var → silindi.
- **Otomasyon:** Engelli. Engel: test hesabı (okunmamış mesajı gönderecek ikinci test hesabı).

**Adımlar**
1. Okunmamış sohbetin satırını sağa kaydır.
2. Silinecek sohbetin satırını sola kaydır, çıkan "Sil"e dokun.
3. Listeyi aşağı çekerek yenile.
4. İkinci hesaptan bu hesaba silinen sohbete yeni bir mesaj gönder; gelen kutusuna bak.

**Beklenen sonuç**
- 1: Satırın solunda "Okundu" çıkar; tam açılınca sohbet okunmuş işaretlenir, okunmamış sayısı ve "Mesajlar" sekmesindeki sayaç düşer, satır kapanır.
- 2: Satırın sağında kırmızı "Sil" çıkar; dokununca satır hemen listeden kalkar. Onay sorulmaz ve geri alma yoktur (ürün kararı mı, doğrulanmalı). Silme sunucuda başarısız olursa satır geri gelir.
- 3: Silinen sohbet geri gelmez; okunmuş sohbet okunmuş kalır.
- 4: Sohbet yeni mesajla listeye yeniden gelir (eski mesajların görünüp görünmediği doğrulanmalı).

### TC-MESAJ-010 · Gerçek zamanlı: yeni mesaj şeridi, "yazıyor…" ve "Görüldü"

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Hasta · **İlgili risk:** #8
- **Ön koşul ve test verisi:** İki cihaz aynı anda: A'da hasta hesabı, B'de ikinci test hesabı; aralarında bir sohbet var. İki uygulama da ön planda.
- **Teknik:** Durum geçişi: sohbet kapalı → şerit → sohbet açık; karar tablosu: şerit çıkar / çıkmaz.
- **Otomasyon:** Engelli. Engel: test hesabı (ikinci test hesabı); gerçek cihaz (iki cihaz aynı anda).

**Adımlar**
1. A ana sayfadayken B'den `Gerçek zamanlı 1` gönder.
2. Şerit görünürken (4 saniye içinde) B'den `Gerçek zamanlı 2` gönder.
3. A'da şeride dokun.
4. A sohbet açıkken B'den `Gerçek zamanlı 3` gönder.
5. B'de kutuya yazmaya başla ama gönderme.
6. A'dan `Görüldü denemesi` gönder; B'de sohbeti aç, sonra A'ya bak.
7. A'da B'nin kendi gönderdiği mesajlar için şerit çıkıp çıkmadığına bak (A'dan B'ye gönderirken).

**Beklenen sonuç**
- 1: A'da üstte 4 saniyelik bir şerit çıkar: başlıkta B'nin adı (ad yoksa "Yeni mesaj"), altında `Gerçek zamanlı 1`. "Mesajlar" sekmesindeki sayaç artar.
- 2: Yeni şerit açılmaz; aynı şerit "2 yeni mesaj" olarak güncellenir.
- 3: B ile sohbet açılır; iki mesaj da listededir.
- 4: Şerit çıkmaz; mesaj sohbete doğrudan düşer ve okunmuş işaretlenir (sekme sayacı artmaz).
- 5: A'nın sohbet başlığında ve listenin en altında "yazıyor…" görünür; B yazmayı bırakınca kaybolur.
- 6: B sohbeti açınca A'da son mesajın altında "Görüldü" yazar.
- 7: Kişi kendi gönderdiği mesaj için şerit görmez. Uygulama arka plandayken şerit çıkmaz (orada push devreye girer, TC-BILDIRIM-004).

### TC-MESAJ-011 · Kurum yöneticisi: İşletmem > "Mesajlar" ve kurum adına sohbet

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Kurum yöneticisi · **İlgili risk:** #4, #8
- **Ön koşul ve test verisi:** Kurum yöneticisi hesabıyla giriş yapılmış, aktif kimlik kurum. Kurumun sohbeti varsa adımlar 4–5 de koşulur; mesaj gönderilmez.
- **Teknik:** Ekran denetimi; denklik sınıfları: eşleşen ve eşleşmeyen arama.
- **Otomasyon:** Yazılabilir: kurum yöneticisi; yalnız okur, mesaj gönderilmez.

**Adımlar**
1. "Sen" sekmesinde "İşletmem" panelinde "Mesajlar"a dokun.
2. Arama alanına `zzqxw` yaz.
3. Aramayı temizle.
4. Listede bir sohbetin karşı tarafının adının ilk birkaç harfini yaz.
5. Çıkan sohbete dokun ve mesajlara bak.

**Beklenen sonuç**
- 1: "Mesajlar" başlıklı ekran açılır; arama alanında "Hızlı ara..." yazar. Yüklenirken gri iskelet satırlar görünür. Sohbet yoksa "Henüz mesaj yok" ve "Hastalarınızdan gelen mesajlar burada görünecek." yazar. Liste yüklenemezse "Bir şeyler ters gitti" ve "Yenilemek için aşağı çek ve tekrar dene." yazar.
- 2: "Sonuç bulunamadı" ve "Aramanla eşleşen bir sohbet yok." yazar; arama istek atmaz, yüklenmiş liste içinde süzer.
- 3: Bütün sohbetler (ya da boş durum) geri gelir.
- 4: Yalnız adı, kullanıcı adı ya da son mesajı yazılanı içeren sohbetler kalır (büyük/küçük harf fark etmez).
- 5: Sohbet kurumun adına açılır: kurumun gönderdiği mesajlar sağda, hastanınkiler solda. Gelen kutusundaki "Mesajlar" sekmesi de aynı kurum sohbetlerini gösterir (iki liste aynı kaynaktan gelir).

### TC-MESAJ-012 · Kurum üyesi kimliğinde sohbet: kendi mesajları sağda görünür

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Kurum üyesi · **İlgili risk:** #4, #8
- **Ön koşul ve test verisi:** Bir kuruma üye (yönetici olmayan) hekim hesabı; aktif kimlik o kurum. Hesabın kişisel gelen kutusunda, kendi gönderdiği ve karşı tarafın gönderdiği mesajları olan bir sohbet (ikinci bir test hesabıyla).
- **Teknik:** Karar tablosu: kimlik (kişisel / kurum üyesi / kurum yöneticisi) × mesajın sahibi.
- **Otomasyon:** Engelli. Engel: test hesabı (kurum üyesi hesabı ve mesajlaşılacak ikinci test hesabı).

**Adımlar**
1. "Sen" sekmesinde "İşletmem" panelinde "Mesajlar"a dokun.
2. Alttaki "Mesajlar" sekmesini aç ve sohbete gir.
3. `Üye kimliğiyle test` yaz ve gönder.
4. Kimliği kişisel hesaba çevirip aynı sohbete gir.

**Beklenen sonuç**
- 1: Üye kurum mesajlarını yönetemez; ekran açılmaz, yetki uyarısı çıkar (doğrulanmalı: uyarının metni).
- 2: Üye modunda kişisel gelen kutusu görünür (kurumun gelen kutusu değil). Sohbette hesabın kendi gönderdiği mesajlar sağda, karşı tarafınkiler solda ve avatarlıdır. Olası hata: sohbet ekranı "benim mesajım" kararını aktif kimliğin kurum kimliğiyle veriyor, gelen kutusu ise üyede kişisel kimliği kullanıyor; kendi mesajları solda, karşı tarafın avatarıyla görünüyor olabilir.
- 3: Mesaj kişisel hesap adına gider ve sağda görünür; "Görüldü" bilgisi doğru mesajın altındadır.
- 4: Aynı sohbet aynı mesajlarla, kendi mesajları sağda görünür.
