# Topluluk

Kimlik öneki: `TC-TOPLULUK`. Topluluk sekmesi (Akış ve Reels, hikâyeler, kategori sekmeleri, sıralama), gönderi kartı, tepkiler, soru kartı ve hekim yanıtı, gönderi ayrıntısı ve yorumlar, Reels, gönderi oluşturma (tip seçimi, medya, kırpma, soru), misafir kapısı, takip, gönderi listeleri (Gönderilerim, Kaydedilenler, profil akışı). Gönderi bildirimleri ve bağlantıların gerçek cihaz tarafı: `notifications-deeplinks.md`. Okuma kuralları: `README.md`.

## Senaryo listesi

| Kimlik | Başlık | Öncelik | Otomasyon |
|---|---|---|---|
| TC-TOPLULUK-001 | Soru formunda "Daha fazla": tüm hizmetler ayrı ekranda, arama ve seçim | P1 | kısmen (Android) |
| TC-TOPLULUK-002 | Misafirin topluluk akışı: ilk görünüm, kategori sekmeleri ve sıralama | P1 | otomatik |
| TC-TOPLULUK-003 | Misafirde yazma işlemleri giriş penceresini açar | P1 | otomatik |
| TC-TOPLULUK-004 | Misafirde gönderi "⋯" menüsü: "Kullanıcıyı engelle" giriş istemeli | P1 | otomatik |
| TC-TOPLULUK-005 | Gönderi ayrıntısı ve yorumlar: okuma, sıralama, hekim yanıtları, bulunamayan gönderi | P1 | kısmen (Android) |
| TC-TOPLULUK-006 | Reels: akıştan geçiş, oynatma ve misafir kapısı | P2 | yazılabilir |
| TC-TOPLULUK-007 | Hastanın gönderi türü seçimi ve standart gönderi formu | P1 | otomatik |
| TC-TOPLULUK-008 | Soru formu sınırları ve paylaşım onayı | P1 | otomatik |
| TC-TOPLULUK-009 | Soruyu paylaşma: benzer sorular ve günlük soru sınırı | P1 | engelli: onay gerekli |
| TC-TOPLULUK-010 | Medya ekleme: sayı ve boyut sınırları, kırpma | P2 | engelli: test verisi |
| TC-TOPLULUK-011 | Kaydedilenler ve Gönderilerim | P2 | yazılabilir |
| TC-TOPLULUK-012 | Hekimde "Açık sorular" listesi ve yanıt formu | P2 | yazılabilir |

**Ortak ön koşullar**
- Test ortamı (apiv3): kullanımdaki test paketi. Emülatör `MF_QA_Pixel` (Türkçe).
- Akış, Reels ve sorular sunucudan gelir ve değişebilir; senaryolar belirli bir gönderi beklemez, ekranda ilk görüneni kullanır.
- Misafir senaryoları temiz başlar: uygulama verisi silinir, karşılama ekranında "Misafir olarak devam et" (TC-GIRIS-016). Misafir her şeyi okuyabilir; beğeni, kaydetme, yorum, takip ve "+" giriş penceresini açar.
- Hesap gerektiren senaryolar panelin Hesaplar sayfasındaki hasta ya da hekim hesabıyla koşulur. Şifre hiçbir yere yazılmaz.
- Gönderi oluşturma oturum ister. Gönderi, yorum ve yanıt paylaşılmaz; başkasının gönderisine tepki verilmez, kimse takip edilmez: bunlar test hesaplarımızın dışında görünen veri yazar (onay gerekli). Kaydetme yalnız hesabın kendisine görünür; senaryo kaydettiğini sonunda kaldırır.
- Alttan açılan pencerelerin (gönderi türü, "Akışını seç", "⋯" menüsü, giriş penceresi) içi iOS'ta Maestro'ya görünmüyor (`docs/testid-request.md` §1); bu senaryoların otomatik testi önce Android'de yazılır.

### TC-TOPLULUK-001 · Soru formunda "Daha fazla": tüm hizmetler ayrı ekranda, arama ve seçim

- **Durum:** Taslak (1.6.6 (40), `9ad24e77`): koddan yazıldı, ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Hasta · **İlgili risk:** #6, #7
- **Sürüm:** 1.6.6 (40) ve sonrası (`9ad24e77`): tüm hizmet listesi bu sürümde alttan açılan pencereden ayrı bir ekrana (`ComposeServiceCatalog`) taşındı (MF-5062); önceki pakette uzun liste kaydırılırken pencere beyazlayıp kendiliğinden kapanıyordu.
- **Ön koşul ve test verisi:** Hasta hesabıyla oturum. Topluluk sekmesi.
- **Teknik:** Hata tahmini: uzun listede hızlı kaydırma; durum geçişi: form → katalog → form.
- **Otomasyon:** Kısmen: `maestro/flows/community/question-service-catalog.yaml` (1–6), yalnız Android; gönderi paylaşılmaz. Engel: erişilebilirlik düzeltmesi (iOS'ta gönderi tipi penceresinin içi görünmüyor, kataloğu aşağı çekerek kapatma yalnız iOS'ta var); test verisi (7. adım: hekim kimliğinde fotoğraf ya da video gönderisi, cihazda medya gerekir).

**Adımlar**
1. Topluluk sekmesinde "+"ya dokun, soru türünü seç.
2. Hizmet çiplerinin sonundaki "Daha fazla"ya dokun.
3. Listeyi baştan sona hızlıca kaydır, sonra başa dön.
4. "Hizmet ara" kutusuna bir hizmet adının ilk harflerini yaz; sonra eşleşmeyen bir şey yaz.
5. Aramayı temizleyip listeden bir hizmet seç.
6. "Daha fazla"yı yeniden aç; liste tepedeyken ekranı aşağı çekerek kapat. Yeniden aç ve sağ üstteki kapatma düğmesiyle kapat. Android'de geri tuşunu da dene.
7. Fotoğraf ya da video gönderisi türünde (hekim/kurum kimliğinde) hizmet seçimini aç (doğrulanmalı).

**Beklenen sonuç**
- 2: Alttan tam sayfa "Servis seç" ekranı açılır; üstte "Hizmet ara" kutusu, altında bütün hizmetler, her satırın altında ana alanının adı.
- 3: Liste kesintisiz kayar; ekran beyazlamaz, kendiliğinden kapanmaz.
- 4: Liste yazılana göre süzülür; eşleşme yoksa "Eşleşen hizmet yok".
- 5: Ekran kapanır, soru formuna dönülür; seçilen hizmet çip satırının başında seçili görünür (adı uzunsa öneri çipleri tek satıra sığmaz, "Daha fazla"nın ardında kalır). Form metni silinmez.
- 6: Üç yol da ekranı kapatır, seçim değişmez. Önceden seçili hizmet katalogda listenin en üstünde ve işaretli durur. Liste aşağı kaydırılmışken aşağı çekmek ekranı kapatmaz, listeyi kaydırır.
- 7: Kendi hizmetleri kısa listesi eskisi gibi alttan açılan pencerede kalır; seçiliye yeniden dokununca seçim kalkar.

### TC-TOPLULUK-002 · Misafirin topluluk akışı: ilk görünüm, kategori sekmeleri ve sıralama

- **Öncelik:** P1 · **Rol:** Misafir · **İlgili risk:** #7
- **Ön koşul ve test verisi:** Temiz başlangıç, misafir olarak devam edildi. Test sunucusunda her kategoride en az bir gönderi var.
- **Teknik:** Ekran denetimi; durum geçişi: sekme → sekme → sıralama.
- **Otomasyon:** Otomatik: `maestro/flows/community/guest-feed-tabs-sort.yaml` (1–5), yalnız Android (iOS'ta "Akışını seç" penceresinin içi görünmüyor). Elle bakılacaklar: iskelet kartlar, videonun sessiz oynaması ve sekmeye dönünce listenin kaldığı yerden devam etmesi.

**Adımlar**
1. Alttaki "Topluluk" sekmesine dokun.
2. Akışı birkaç kart aşağı, sonra biraz yukarı kaydır.
3. "Soru-Cevap", "Deneyimler" ve "Öncesi & Sonrası" sekmelerine sırayla dokun; sonra en soldaki sekmeye dön.
4. Seçili olan en soldaki sekmeye (sıralamanın adını taşır) yeniden dokun ve "En yeni"yi seç.
5. Listeyi biraz aşağı kaydır ve alttaki "Topluluk" sekmesine yeniden dokun.

**Beklenen sonuç**
- 1: Üstte "Topluluk" başlığı ve sağında "+", altında "Akış" / "Reels" seçici ("Akış" seçili). Kategori sekmeleri: en soldaki sıralamanın adını taşır (varsayılan "Sana özel"; sunucu misafirde popülere düşerse "Popüler gönderiler"), sonra "Soru-Cevap", "Deneyimler", "Öncesi & Sonrası". Önce gri iskelet kartlar, sonra gönderi kartları gelir; "Henüz gönderi yok" ya da "Tekrar dene" çıkmaz. Hikâye şeridi görünmez (sunucuda ucu yok).
- 2: Aşağı kaydırınca üst blok ve alttaki sekme çubuğu gizlenir, kategori sekmeleri üstte kalır; yukarı kaydırınca geri gelir. Videolu kart ekranda durunca video sessiz oynar.
- 3: Her sekmede yalnız o türün kartları görünür (soru kartında "Soru", deneyimde "Deneyim", öncesi-sonrasında "Öncesi" / "Sonrası" etiketleri). En soldaki sekmeye dönünce liste kaldığı yerden devam eder.
- 4: Alttan "Akışını seç" penceresi açılır: "Sana özel", "Popüler", "En yeni". "En yeni" seçilince pencere kapanır, sekmenin adı "En yeni" olur ve liste yeniden yüklenir.
- 5: Liste en üste kayar; üst blok ve sekme çubuğu yeniden görünür. Liste zaten tepedeyken ikinci dokunuş bir şey değiştirmez, sıralama "En yeni" kalır (2026-11-06'da emülatörde görüldü).

### TC-TOPLULUK-003 · Misafirde yazma işlemleri giriş penceresini açar

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Misafir · **İlgili risk:** #7, #2
- **Ön koşul ve test verisi:** Misafir, Topluluk sekmesi açık. Akışta en az bir yorumlu gönderi var.
- **Teknik:** Karar tablosu: misafir × işlem (oluşturma, tepki, tepki seçici, kaydetme, yorum, takip, Reels oluşturma).
- **Otomasyon:** Otomatik: `maestro/flows/community/guest-write-actions-auth.yaml` (1–8), yalnız Android; hiçbir şey yazılmaz. Kaydet simgesinin değişmediği ekran görüntüsüyle bakılır. Gözlem (2026-11-06, `9ad24e77`): tepki seçicide etiket yok, adı yalnız parmak üstündeyken görünür; "{{count}} yorum" ayrıntıyı yorum kutusu odaklı açar ve giriş penceresi hemen gelir, klavye açılmaz.

**Adımlar**
1. Sağ üstteki "+"ya dokun; açılan pencereyi aşağı kaydırarak kapat.
2. İlk karttaki beğeni simgesine dokun; pencereyi kapat.
3. Aynı beğeni simgesine uzun bas; açılan tepki seçicide "Tebrikler"e dokun; pencereyi kapat.
4. Karttaki kaydet (yer imi) simgesine dokun; pencereyi kapat.
5. Karttaki "{{count}} yorum" yazısına dokun.
6. Gönderi ayrıntısında alttaki yorum kutusuna dokun; pencereyi kapat.
7. Ayrıntıda yazarın yanındaki "Takip Et"e dokun (görünüyorsa); pencereyi kapat ve geri dön.
8. "Reels"e geç, sağ üstteki "+"ya dokun; pencereyi kapat.

**Beklenen sonuç**
- 1, 2, 4, 6, 7, 8: Her birinde alttan giriş penceresi açılır ("Medifinder'a Hoş Geldiniz", "E-posta veya kullanıcı adı"). İşlem yapılmaz: gönderi türü seçimi açılmaz, beğeni sayısı ve kaydet simgesi değişmez, "Takip Et" yazısı aynı kalır. Pencere kapanınca aynı ekrana dönülür.
- 3: Tepki seçicisi açılır: "Beğendim", "Geçmiş olsun", "Başarılı", "Tebrikler", "Bilgilendirici" (doğrulanmalı: etiketler simgelerin altında mı). Seçim tepki eklemez, giriş penceresini açar.
- 5: Gönderi ayrıntısı açılır; klavye açılmaz, yorum kutusu misafire kapalıdır (kutu odaklanmak isterse giriş penceresi açılabilir, doğrulanmalı).

### TC-TOPLULUK-004 · Misafirde gönderi "⋯" menüsü: "Kullanıcıyı engelle" giriş istemeli

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Misafir · **İlgili risk:** #7, #6
- **Ön koşul ve test verisi:** Misafir, Topluluk sekmesi. Akışta yazarı kişisel kullanıcı olan (hekim ya da kurum olmayan) bir gönderi var.
- **Teknik:** Hata tahmini: korumasız yazma işlemi; karar tablosu: misafir × menü seçeneği.
- **Otomasyon:** Otomatik: `maestro/flows/community/guest-post-options-auth.yaml` (1–4), yalnız Android (iOS'ta giriş penceresinin içi görünmüyor); hiçbir şey yazılmaz. Gözlem (2026-11-06, `9ad24e77`): misafirde "⋯" menüyü hiç açmıyor, doğrudan giriş penceresi geliyor (`postOptionsStore.open` misafiri denetliyor); "Kullanıcıyı engelle" ve "Şikayet et" misafire hiç görünmüyor, engelleme isteği gitmiyor. Beklenen sonuç buna göre güncellendi.

**Adımlar**
1. Kullanıcı yazarlı bir kartın sağ üstündeki "⋯"ya dokun ve menüdeki seçeneklere bak.
2. "Kullanıcıyı engelle"ye dokun.
3. Aynı kartta "⋯" > "Şikayet et" (görünüyorsa) seçeneğine dokun.
4. Bir gönderinin ayrıntısını aç, başlıktaki "⋯"ya dokun.

**Beklenen sonuç**
- 1: Menü açılmaz; alttan giriş penceresi açılır. "Düzenle", "Sil", "Kullanıcıyı engelle" ve "Şikayet et" görünmez (2026-11-06'da emülatörde görüldü: `postOptionsStore.open` misafirde menü yerine giriş penceresini açıyor).
- 2–3: Menü açılmadığı için engelleme ve şikâyet misafirde yapılamaz; engelleme isteği gitmez, "Kullanıcı engellenemedi. Lütfen tekrar dene." uyarısı çıkmaz. Olası hata (gerilerse): menü misafire açılır ve "Kullanıcıyı engelle" oturumsuz istek gönderir (`PostOptionsSheetHost.tsx` seçenekleri misafiri ayrıca denetlemiyor).
- 4: Ayrıntıdaki menü de 1–3 ile aynı davranır.

### TC-TOPLULUK-005 · Gönderi ayrıntısı ve yorumlar: okuma, sıralama, hekim yanıtları, bulunamayan gönderi

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Misafir · **İlgili risk:** #7
- **Ön koşul ve test verisi:** Misafir. Akışta yorumlu bir gönderi ve en az bir hekim yanıtı almış bir soru var. Var olmayan bir gönderi kimliği (ör. 999999999).
- **Teknik:** Durum geçişi: akış → ayrıntı → akış; denklik sınıfları: gönderi, soru, var olmayan gönderi.
- **Otomasyon:** Kısmen: `maestro/flows/community/guest-post-detail-comments.yaml` (1–5), yalnız Android (iOS'ta "Sırala" penceresinin içi görünmüyor); yalnız okur. Elle bakılacaklar: "En eski"den sonra listenin gerçekten en eskiden başladığı (ekran görüntüsü; zamanlar çoğu kez aynı, "4 ay"), yorumsuz gönderideki "Henüz yorum yok. İlk yorumu sen yap!", kilitli sorudaki şerit ve "Henüz hekim yanıtı yok". Engel: test verisi (yorumsuz gönderi, yalnız hekimlere açık ve yanıtsız soru). Gözlem (2026-11-06, `9ad24e77`): ayrıntıda "Yorumlar" ile sayı ayrı yazılır; "Hekim yanıtı" etiketi ve "{{count}} hekim yanıtladı" bu sürümde görünmüyor: hekimin yorumu "Yorumlar"da "<ad> · Hekim", "Hekim Yanıtları"nda adın altında uzmanlığıyla çıkar. Beklenen sonuç buna göre güncellendi.

**Adımlar**
1. Yorumlu bir gönderi kartının metnine dokun.
2. Yorumların yanındaki sıralamaya dokun, "En eski"yi seç.
3. Geri dön; "Soru-Cevap" sekmesinde hekim yanıtı almış bir soruyu aç.
4. Yorum sekmeleri arasında geçiş yap.
5. Geri dön. Uygulama açıkken `medifinder://community/posts/999999999` bağlantısını aç.

**Beklenen sonuç**
- 1: Başlıkta "Paylaşım" yazan ayrıntı açılır: kartın tamamı ("Takip Et" ile), altında "Yorumlar" ve yorum sayısı, sağda sıralama ("En yeni"), yorumlar. Altta yorum kutusu "Yorumunu yaz…" ister. Hiç yorum yoksa "Henüz yorum yok. İlk yorumu sen yap!".
- 2: Alttan "Sırala" penceresi: "En yeni", "En eski", "En çok beğenilen". Seçimden sonra liste en eskiden başlar.
- 3: Akıştaki soru kartında "Doğrulanmış hekim yanıtı;" bloğu; ona dokununca ayrıntı açılır. Başlık "Soru - Cevap"; "Yorumlar" sekmesi seçili, hekimin yorumu "<ad> · Hekim" diye görünür.
- 4: "Hekim Yanıtları" ve "Yorumlar" sekmeleri kendi listesini gösterir; "Hekim Yanıtları"nda hekimin adının altında uzmanlığı yazar. Yorum kutusu soru sahibi olmayan için "Hekime yaz…" ister. Soru yalnız ilgili hizmeti veren hekimlere açıksa ve yorum kabul etmiyorsa kutunun yerine "Bu soruya yalnızca ilgili hizmeti veren hekimler cevap verebilir" şeridi çıkar; boş listede "Henüz hekim yanıtı yok" yazar ("İlk yorumu sen yap!" yazmaz).
- 5: Ayrıntı ekranı açılır ve "Bu gönderi artık mevcut değil" yazar; uygulama çökmez, geri tuşuyla akışa dönülür.

### TC-TOPLULUK-006 · Reels: akıştan geçiş, oynatma ve misafir kapısı

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** Misafir · **İlgili risk:** #7
- **Ön koşul ve test verisi:** Misafir, Topluluk sekmesi. Test sunucusunda en az iki reel var.
- **Teknik:** Durum geçişi: Akış → Reels → Akış.
- **Otomasyon:** Yazılabilir: misafir; yalnız okur. Videonun oynadığı ekran görüntüsüyle karşılaştırılır.

**Adımlar**
1. "Reels"e dokun (ya da akışı sola kaydır).
2. Bir sonraki reele geçmek için yukarı kaydır.
3. Sağdaki beğeni, yorum ve kaydet düğmelerine sırayla dokun; her açılan pencereyi kapat.
4. "Akış"a dön.

**Beklenen sonuç**
- 1: Reels tam ekran açılır; başlık ve "Akış" / "Reels" seçici videonun üstünde açık renkte kalır, kategori sekmeleri gizlenir, alttaki sekme çubuğu küçülür. Video kendiliğinden oynar.
- 2: Sonraki reel açılır ve oynar; önceki durur.
- 3: Beğeni ve kaydet giriş penceresini açar, sayılar değişmez. Yorum düğmesi yorumları açar (okuma serbest); yorum yazmaya çalışmak giriş penceresini açar (doğrulanmalı).
- 4: Akış kaldığı yerde görünür, kategori sekmeleri geri gelir; reel sesi ve oynatması durur.

### TC-TOPLULUK-007 · Hastanın gönderi türü seçimi ve standart gönderi formu

- **Öncelik:** P1 · **Rol:** Hasta · **İlgili risk:** #7, #6
- **Ön koşul ve test verisi:** Hasta hesabıyla oturum, Topluluk sekmesi.
- **Teknik:** Sınır değer analizi: başlık 0 / 1 / 150 / 151 karakter, açıklama 2000; durum geçişi: form → onay → vazgeç → çıkış.
- **Otomasyon:** Otomatik: `maestro/flows/community/post-type-standard-form.yaml` (1–8), yalnız Android (iOS'ta gönderi türü pencerelerinin içi görünmüyor); gönderi paylaşılmaz (onayda "Vazgeç", sonra "İptal Et" > "Vazgeç"). Android geri tuşu akışta yok: bilinen hata (BUG-004). Gözlem (2026-11-06, `9ad24e77`): seçim penceresinde "Gerçek soru ve deneyimler" alt başlığı yok (metin çeviri dosyasında var, hiçbir ekran kullanmıyor); tür değişince başlık ve açıklama korunuyor. Beklenen sonuç buna göre güncellendi.

**Adımlar**
1. "+"ya dokun.
2. "Gönderi paylaş"ı seç.
3. Hiçbir şey yazmadan alttaki düğmelere bak.
4. "Başlık" alanına 151 karakterlik bir metin yapıştır.
5. Başlığı tek harfe indir. "Açıklama" alanına kısa bir metin yaz.
6. "Toplulukta Paylaş"a dokun; açılan onayda "Vazgeç"e dokun.
7. Üstteki form başlığına ("Gönderi paylaş") dokun ve "Deneyim paylaş"ı seç.
8. "İptal Et"e dokun; çıkan soruda "Düzenlemeye devam"a, sonra yeniden "İptal Et" > "Vazgeç"e dokun.

**Beklenen sonuç**
- 1: Alttan "Ne paylaşmak istersin?" penceresi. "Toplulukta paylaş" grubunda: "Soru sor", "Gönderi paylaş", "Deneyim paylaş", "Video / Reel paylaş", "Öncesi - Sonrası ekle". Hekime özgü "Profilinde paylaş" grubu, "Vaka / süreç paylaş" ve "Soruları yanıtla" hastada yoktur.
- 2: "Gönderi paylaş" formu açılır: medya ekleme alanı, "Başlık" ("Gönderine başlık yazabilirsin..") ve "Açıklama" ("Gönderin hakkında açıklama yazabilirsin..") alanları; alanların sağ üstünde "0 / 150" ve "0 / 2000" sayaçları.
- 3: "İptal Et" etkin, "Toplulukta Paylaş" pasiftir (başlık zorunlu).
- 4: Alan 150 karakterde durur, sayaç "150 / 150".
- 5: "Toplulukta Paylaş" etkinleşir.
- 6: "Bu kimlikle paylaşılsın mı?" penceresi: "{{name}} olarak toplulukta paylaşıyorsun.", düğmeler "Vazgeç" ve "Evet, paylaş". "Vazgeç" pencereyi kapatır; hiçbir şey paylaşılmaz, form yerinde kalır.
- 7: Alttan "Gönderi tipi" penceresi açılır; seçimden sonra formun başlığı "Deneyim paylaş" olur, yazılan başlık ve açıklama korunur.
- 8: "Gönderi silinsin mi?" / "Değişikliklerin kaybolacak." sorulur. "Düzenlemeye devam" formu olduğu gibi bırakır; "Vazgeç" formu kapatır ve akışa döner. Android geri tuşu da aynı soruyu sormalıdır (soru formunda sormuyor: BUG-004).

### TC-TOPLULUK-008 · Soru formu sınırları ve paylaşım onayı

- **Öncelik:** P1 · **Rol:** Hasta · **İlgili risk:** #7
- **Ön koşul ve test verisi:** Hasta hesabıyla oturum. Topluluk "+" > "Soru sor".
- **Teknik:** Sınır değer analizi: soru 14 / 15 / 120 / 121 karakter, detay 79 / 80 karakter; karar tablosu: başlık × detay × hizmet.
- **Otomasyon:** Otomatik: `maestro/flows/community/question-form-limits.yaml` (1–7), yalnız Android (iOS'ta gönderi türü penceresinin içi görünmüyor); soru gönderilmez (onayda "Vazgeç", sonra "İptal Et" > "Vazgeç"). Metinler yapıştırılmaz, yazılır; 121. karakter yine kabul edilmez. Gözlem (2026-11-06, `9ad24e77`): "Kapatırsan herkes yanıtlayabilir…" açıklaması anahtar açıkken de hep görünür; beklenen sonuç buna göre güncellendi.

**Adımlar**
1. Formdaki alanlara ve düğmelere bak.
2. "Soru" alanına 14 karakter yaz; sonra 15'e tamamla.
3. "Detay" alanına 79 karakter yaz; sonra 80'e tamamla.
4. "Hangi hizmetle ilgili?" altından bir hizmet seç.
5. "Soru" alanına 121 karakter yapıştırmayı dene.
6. "Anonim sor"u aç; "Toplulukta Paylaş"a dokun, onayda "Vazgeç"e dokun.
7. "Yalnızca hekimler yanıtlayabilir" anahtarını kapat ve altındaki açıklamaya bak.

**Beklenen sonuç**
- 1: Başlık "Soru sor". Alanlar "Soru" ("Sorunuz") ve "Detay" ("Sorunuzla ilgili detaylar"), "Hangi hizmetle ilgili?" ve hizmet çipleri, "Yalnızca hekimler yanıtlayabilir" (açık), "Anonim sor" (kapalı). "Toplulukta Paylaş" pasif.
- 2: En az sınıra ulaşılana kadar sayaç asgariyi gösterir ("14 / 15"); 15'te "15 / 120" olur.
- 3: Aynı şekilde "79 / 80", sonra "80 / 5000".
- 4: Üç koşul da sağlanınca "Toplulukta Paylaş" etkinleşir; biri eksikken pasiftir.
- 5: Alan 120 karakterde durur.
- 6: "Anonim olarak paylaşılacak" notu çıkar. Onayda "Bu soru anonim olarak paylaşılacak; kimliğin görünmeyecek." yazar. "Vazgeç" sonrası form yerinde kalır, soru gönderilmez.
- 7: Anahtar kapanır. Altındaki "Kapatırsan herkes yanıtlayabilir, hekimlere bildirim gitmez." açıklaması (anahtar açıkken de görünen) yerinde durur.

### TC-TOPLULUK-009 · Soruyu paylaşma: benzer sorular ve günlük soru sınırı

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Hasta · **İlgili risk:** #7, #6
- **Ön koşul ve test verisi:** Hasta hesabıyla oturum. O gün bu hesapla hiç soru sorulmamış. Toplulukta var olan bir sorunun başlığı (benzer soru uyarısı için). Paylaşılan sorular test sonunda "⋯" > "Sil" ile silinir.
- **Teknik:** Durum geçişi: form → benzer sorular → yine de gönder; sınır değer analizi: günde 3 soru (3. ve 4. soru).
- **Otomasyon:** Engelli. Engel: onay gerekli (soru herkese açık toplulukta yayınlanır ve hekimlere bildirim gider).

**Adımlar**
1. Var olan bir sorunun başlığına çok benzeyen bir soru yaz (kurallara uygun detay ve hizmetle), "Toplulukta Paylaş" > "Evet, paylaş".
2. Açılan pencerede listelenen bir soruya dokun, sonra geri dön.
3. "Yine de gönder"e dokun.
4. Aynı gün toplam 3 soru gönderene kadar yeni sorular paylaş; sonra 4. soruyu göndermeyi dene.
5. Paylaşılan soruları sil.

**Beklenen sonuç**
- 1: Soru gönderilmez; alttan "Benzer sorular" penceresi: "Bu sorular sizinkine benziyor. İnceleyin ya da yine de gönderin.", her satırda "{{count}} cevap". Form silinmez.
- 2: Seçilen sorunun ayrıntısı açılır; dönünce form yerinde.
- 3: "Sorunuz gönderildi" uyarısı çıkar, form kapanır ve soru akışta görünür.
- 4: İlk üçü gönderilir. Dördüncüde "Günlük soru limiti" başlıklı uyarı ve sunucunun mesajı (yoksa "Günde 3 soru sorabilirsiniz. Lütfen daha sonra tekrar deneyin.") çıkar; form silinmez.
- 5: Silinen sorular akıştan kalkar.

### TC-TOPLULUK-010 · Medya ekleme: sayı ve boyut sınırları, kırpma

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** Hasta · **İlgili risk:** #7
- **Ön koşul ve test verisi:** Hasta hesabıyla oturum. Cihazın galerisinde: 5 küçük fotoğraf, 15 MB'tan büyük bir fotoğraf, 200 MB'tan küçük ve büyük birer video.
- **Teknik:** Sınır değer analizi: 4 / 5 medya, fotoğraf 15 MB'ın altı ve üstü, video 200 MB'ın altı ve üstü.
- **Otomasyon:** Engelli. Engel: test verisi (cihaz galerisine büyük dosyalar konmalı, sistem seçicisinde seçim yapılır). Gönderi paylaşılmaz.

**Adımlar**
1. "+" > "Gönderi paylaş"; medya alanına dokun ve bir fotoğraf seç.
2. Kırpma ekranında oranları ("LS", "1:1", "4:5", "3:4") dene, "Bitti"ye dokun.
3. Küçük resme dokunup kırpmayı yeniden aç, bu kez vazgeç.
4. Üç fotoğraf daha ekle (toplam 4), sonra beşinciyi eklemeyi dene.
5. Formu at, yeniden "Gönderi paylaş"ı aç; 15 MB'tan büyük fotoğrafı seç.
6. "Video / Reel paylaş"ta 200 MB'tan büyük videoyu, sonra küçük videoyu seç.
7. "Öncesi - Sonrası ekle"de yalnız "Öncesi"ne fotoğraf koy.
8. Formu "İptal Et" > "Vazgeç" ile kapat.

**Beklenen sonuç**
- 1–2: Seçimden sonra kırpma ekranı açılır; varsayılan oran "3:4". "Bitti" ile şeritte kırpılmış küçük resim görünür.
- 3: İlk seçimdeki kırpmada vazgeçilirse görsel taslaktan silinir; sonraki düzenlemede vazgeçmek görseli korur (doğrulanmalı).
- 4: Dört medyadan sonra "Medya limitine ulaşıldı" uyarısı; beşinci eklenmez.
- 5: "Görsel 15 MB sınırını aşıyor"; görsel eklenmez.
- 6: Büyük videoda "Video 200 MB sınırını aşıyor"; küçük video eklenir ("Video hazırlanıyor…" görünebilir). Reel en çok bir video alır.
- 7: "Toplulukta Paylaş" iki görsel de eklenene kadar pasif kalır.
- 8: Taslak silinir, hiçbir şey yüklenip paylaşılmaz.

### TC-TOPLULUK-011 · Kaydedilenler ve Gönderilerim

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** Hasta · **İlgili risk:** #7
- **Ön koşul ve test verisi:** Hasta hesabıyla oturum. Hesabın kendi gönderisi olup olmaması fark etmez (boş durum da beklenen sonuçtur).
- **Teknik:** Durum geçişi: kaydedilmedi → kaydedildi → listede → kaldırıldı.
- **Otomasyon:** Yazılabilir: hasta; kaydetme yalnız bu hesaba görünür ve senaryo sonunda geri alınır.

**Adımlar**
1. Topluluk akışında bir gönderinin kaydet simgesine dokun.
2. "Sen" sekmesi > "Sağlığım" > "Kaydedilenler"i aç, "Gönderiler" sekmesine geç.
3. Kaydedilen gönderiye dokun; ayrıntıda kaydet simgesine yeniden dokun ve geri dön.
4. Listeyi aşağı çekerek yenile.
5. "Sen" sekmesine dön ve "Gönderilerim"i aç.

**Beklenen sonuç**
- 1: Simge dolar (beklemeden); hata uyarısı çıkmaz.
- 2: "Kaydedilenler" ekranında "Profiller" ve "Gönderiler" sekmeleri; kaydedilen gönderi "Gönderiler"in başında.
- 3: Ayrıntı açılır; simge boşalır.
- 4: Gönderi listeden kalkar; başka kayıt yoksa "Henüz kaydedilmiş gönderi yok." yazar.
- 5: "Gönderilerim" başlıklı ekranda hesabın kendi gönderileri; yoksa "Gönderi bulunamadı". Yüklenemezse "Tekrar dene" görünür (doğrulanmalı: "Gönderiler yüklenemedi").

### TC-TOPLULUK-012 · Hekimde "Açık sorular" listesi ve yanıt formu

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** Hekim · **İlgili risk:** #7, #4
- **Ön koşul ve test verisi:** Hekim hesabıyla oturum, hekim kimliği etkin. Hekimin hizmet verdiği alanda yanıt bekleyen en az bir soru (yoksa boş durum beklenir).
- **Teknik:** Durum geçişi: liste → soru ayrıntısı → yanıt formu → vazgeç.
- **Otomasyon:** Yazılabilir: hekim; yanıt gönderilmez.

**Adımlar**
1. "Sen" sekmesi > "İşletmem" > "Açık sorular"ı aç (doğrulanmalı: yol).
2. Bir sorunun satırına dokun, sonra geri dön.
3. Bir sorudaki "Yanıtla"ya dokun; bir şey yazmadan formu kapat.
4. Topluluk sekmesinde "+"ya dokun ve seçeneklere bak.

**Beklenen sonuç**
- 1: "Açık sorular" ekranı: sorular, her satırda "{{count}} cevap" ve "Yanıtla"; anonim sorularda yazar "Anonim". Soru yoksa "Soru yok" / "Şu an cevap bekleyen soru yok.".
- 2: Soru ayrıntısı açılır; hekim bu soruyu yanıtlayabiliyorsa altta yorum kutusu ve "Cevapla" düğmesi görünür. Kutunun ipucu kodda soru sahibi olmayan herkese "Hekime yaz…" (hekimin kendisine de; doğrulanmalı: "Cevabınızı yazın" beklenirdi).
- 3: "Soruyu yanıtla" formu açılır; boş yanıtla gönderilemez ("Lütfen yanıtını yaz"). Form kapanınca hiçbir şey gönderilmez.
- 4: "Profilinde paylaş" ("Fotoğraf / Video ekle", "Öncesi - Sonrası ekle") ve "Toplulukta paylaş" ("Gönderi paylaş", "Vaka / süreç paylaş", "Soruları yanıtla", "Video / Reel paylaş", "Öncesi - Sonrası ekle") grupları. "Soru sor" hekimde yoktur.
