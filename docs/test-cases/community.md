# Topluluk

Kimlik öneki: `TC-TOPLULUK`. Topluluk sekmesi (Akış ve Reels, hikâyeler, kategori sekmeleri, sıralama), gönderi kartı, tepkiler, soru kartı ve hekim yanıtı, gönderi ayrıntısı ve yorumlar, Reels, gönderi oluşturma (tip seçimi, medya, kırpma, soru), misafir kapısı, takip, gönderi listeleri (Gönderilerim, Kaydedilenler, profil akışı). Gönderi bildirimleri ve bağlantıların gerçek cihaz tarafı: `notifications-deeplinks.md`. Okuma kuralları: `README.md`.

**Sürüm:** 1.6.3 (3) ve sonrası (`71ac4a78`): Topluluk v3 bu sürümde geldi; dosyadaki bütün senaryolar için geçerli.

Bu dosyanın senaryoları 1.6.3 (5) (`1e573e01`) test planı taramasında koddan taslak olarak yazıldı. Metinler 1.6.5 (19) (`9992edf8`) ile karşılaştırıldı: 225 Topluluk metni aynı. Farklı olanlar senaryolarda "1.6.5'te" diye belirtildi.

**Ortak ön koşullar**
- Test ortamı (apiv3). Misafir için temiz kurulum → "Misafir olarak devam et"; girişli adımlar için hasta ve hekim test hesapları.
- Okuma (akış, ayrıntı, yorum listesi) herkese açıktır. Yazma (tepki, kaydetme, yorum, paylaşma, takip) misafirde giriş penceresini açar (`src/app/screens/community/hooks/useCommunityGate.ts`).
- Yazan adımlar test sunucusunda herkesin gördüğü veri üretir. Yalnız kendi test hesaplarımızın gönderilerinde ya da o iş için açılan test gönderisinde yapılır. Sonunda geri alınır: tepki kaldırılır, yorum ve gönderi silinir. Canlıda yapılmaz.
- Hikâyeler (`/community/stories/`), tepki özeti ve en iyi hekim yanıtı sunucudan gelir. Geliştirme modundaki örnek veriler simülatör paketinde kapalıdır. Bu bölümler boşsa önce sunucuda veri olup olmadığına bak.
- Gönderi ayrıntısı iki ekrandır. Topluluk akışından ve soru paylaşımından açılan yeni ayrıntının (`CommunityPostDetailV3`) başlığı "Paylaşım" ya da "Soru - Cevap"tır. Ana sayfa, gönderi listeleri ve paylaşılan bağlantı 1.6.3'te eski ayrıntıyı (`CommunityPostDetails`) açar.
- Medya sınırları (`src/components/createPost/config.ts`): görsel en fazla 15 MB, video en fazla 200 MB. Sayı sınırı tipe göre: gönderi, deneyim, vaka ve soru 4, video 1, Öncesi - Sonrası 2 fotoğraf, profil galerisi 10.
- Soru kuralları (`src/constants/community.ts`): başlık 15–120 karakter, ayrıntı en az 80 karakter, hizmet seçimi zorunlu, günde en fazla 3 soru.
- **Medya test seti** (simülatörün ya da cihazın Fotoğraflar uygulamasına önceden konur): 14 MB ve 16 MB JPEG; 190 MB ve 210 MB MP4; aynı boyda 5 fotoğraf; bir dikey (9:16) ve bir yatay (16:9) fotoğraf.

## Senaryo listesi

| Kimlik | Başlık | Öncelik | Otomasyon |
|---|---|---|---|
| TC-TOPLULUK-001 | Topluluk sekmesi: Akış, Reels ve hikâyeler | P0 | kısmen otomatik; kalanı yazılabilir |
| TC-TOPLULUK-002 | Kategori sekmeleri ve "Akışını seç" | P1 | kısmen otomatik; engel: erişilebilirlik düzeltmesi |
| TC-TOPLULUK-003 | Gönderi kartı: metin, medya ve rozetler | P1 | engelli: erişilebilirlik düzeltmesi |
| TC-TOPLULUK-004 | Tepkiler: seçici, özet ve geri alma | P0 | engelli: erişilebilirlik düzeltmesi, onay gerekli |
| TC-TOPLULUK-005 | Soru kartı ve doğrulanmış hekim yanıtı | P1 | yazılabilir (3 hariç) |
| TC-TOPLULUK-006 | Yeni ayrıntı: yorumlar, hekim yanıtları, sıralama | P0 | kısmen otomatik; engel: erişilebilirlik düzeltmesi, onay gerekli |
| TC-TOPLULUK-007 | Farklı girişlerden açılan gönderi ayrıntısı | P1 | kısmen otomatik; kalanı yazılabilir |
| TC-TOPLULUK-008 | Reels: tam ekran video, küçülen sekme çubuğu, yorumlar | P1 | engelli: erişilebilirlik düzeltmesi, onay gerekli |
| TC-TOPLULUK-009 | Gönderi oluşturma: tip seçimi ve paylaşım | P0 | engelli: erişilebilirlik düzeltmesi, onay gerekli |
| TC-TOPLULUK-010 | Medya ekleme, kırpma ve sınırlar | P1 | yazılabilir |
| TC-TOPLULUK-011 | Soru sorma: hizmet, yalnız hekimler, anonim | P1 | yazılabilir (paylaşma adımı onay ister) |
| TC-TOPLULUK-012 | Vazgeçme ve yükleme ilerlemesi | P2 | yazılabilir (paylaşma adımı onay ister) |
| TC-TOPLULUK-013 | Misafir kapısı: okuma açık, yazma girişe gider | P0 | kısmen otomatik; engel: erişilebilirlik düzeltmesi |
| TC-TOPLULUK-014 | Takip: Takip Et, istek ve takipten çıkma | P1 | yazılabilir |
| TC-TOPLULUK-015 | Gönderi listeleri: Gönderilerim, Kaydedilenler, profil | P1 | yazılabilir (kart düğmeleri hariç) |
| TC-TOPLULUK-016 | Silinmiş ya da bulunamayan gönderi | P2 | yazılabilir |
| TC-TOPLULUK-017 | iOS'ta görsel netliği ve bellek | P2 | elle kalır |

---

### TC-TOPLULUK-001 · Topluluk sekmesi: Akış, Reels ve hikâyeler

- **Durum:** Taslak (1.6.3 (5), 1e573e01): koddan yazıldı, ilk koşuda gözden geçirilecek.
- **Öncelik:** P0 · **Rol:** Misafir; hasta · **İlgili risk:** #7
- **Ön koşul ve test verisi:** Temiz kurulum (misafir); hasta test hesabı.
- **Teknik:** Durum geçişi: Akış → Reels → Akış.
- **Otomasyon:** Kısmen: `maestro/flows/community/community-tab.yaml` (1: sekmenin, "Akış" ve "Reels"in açıldığı). Kalanı yazılabilir.

**Adımlar**
1. Misafir olarak alt sekme çubuğundaki "Topluluk"a dokun.
2. En üstteki hikâye şeridine bak.
3. Akışı aşağı kaydır, sonra en üstte aşağı çekip yenile.
4. "Reels"e dokun, sonra "Akış"a dön.
5. Hasta hesabıyla 1–4'ü tekrarla.

**Beklenen sonuç**
- 1: Üstte "Akış" / "Reels" seçici, sağda "+" düğmesi; altında kategori sekmeleri: "Sana özel ▾", "Soru-Cevap", "Deneyimler", "Öncesi & Sonrası". Kartlar yüklenirken iskelet kartlar görünür (doğrulanmalı).
- 2: Hastada ilk halka "Hikâyen". Kendi hikâyesi varsa halkası renklidir. Diğer hikâyeler sunucudan gelir; misafirde şeridin görünüp görünmediğini not et (doğrulanmalı).
- 3: Kaydırdıkça yeni kartlar yüklenir; yenileyince liste tazelenir. Hata olursa "Bir şeyler ters gitti. Yenilemek için aşağı çekin.", gönderi yoksa "Henüz gönderi yok".
- 4: Reels tam ekran açılır; alt sekme çubuğu etiketsiz küçük bir hapa döner. "Akış"a dönünce çubuk normale döner ve liste kaldığı yerden sürer (doğrulanmalı).
- 5: 1–4 aynı. Kartlardaki tepki ve kaydetme işaretleri hesabın kendi seçimlerini gösterir.

### TC-TOPLULUK-002 · Kategori sekmeleri ve "Akışını seç"

- **Durum:** Taslak (1.6.3 (5), 1e573e01): koddan yazıldı, ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Misafir; hasta · **İlgili risk:** #7
- **Ön koşul ve test verisi:** Akışta her türden (soru, deneyim, öncesi-sonrası) gönderi.
- **Teknik:** Denklik sınıfları: her kategori ve her sıralama bir sınıf.
- **Otomasyon:** Kısmen: `maestro/flows/community/community-feed-filters.yaml` (2). Engel: erişilebilirlik düzeltmesi (3–4: "Akışını seç" alttan açılan pencere).

**Adımlar**
1. "Topluluk"ta "Sana özel" seçiliyken akışa bak.
2. Sırayla "Soru-Cevap", "Deneyimler", "Öncesi & Sonrası"ya dokun.
3. "Sana özel"e dön; seçiliyken bir kez daha dokun.
4. "Popüler"i seç. Pencereyi yeniden açıp "En yeni"yi seç.
5. Uygulamayı kapatıp yeniden aç.

**Beklenen sonuç**
- 1: Karışık türde gönderiler.
- 2: Her sekmede yalnız o türün kartları: "Soru", "Deneyim", "Öncesi" / "Sonrası" rozetli.
- 3: "Akışını seç" penceresi açılır: "Sana özel", "Popüler", "En yeni"; seçili olan işaretli.
- 4: İlk sekmenin adı seçilen sıralamayı gösterir (ör. "Popüler ▾") ve akış o sıraya göre yenilenir. "En yeni"de en son paylaşılan gönderi en üstte.
- 5: Seçimin korunup korunmadığını not et (doğrulanmalı).
- 1.6.5'te misafirde ilk sekme "Sana özel" yerine "Popüler gönderiler" gösterir (`community.feed.sort.forYouFallback`).

### TC-TOPLULUK-003 · Gönderi kartı: metin, medya ve rozetler

- **Durum:** Taslak (1.6.3 (5), 1e573e01): koddan yazıldı, ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Misafir · **İlgili risk:** #7
- **Ön koşul ve test verisi:** Akışta uzun metinli, tek fotoğraflı, çok fotoğraflı ve videolu gönderiler; hekimin yazdığı bir gönderi ve anonim bir soru.
- **Teknik:** Denklik sınıfları: metin, tek görsel, çoklu görsel, video; kullanıcı, hekim, anonim yazar.
- **Otomasyon:** Engelli. Engel: erişilebilirlik düzeltmesi (1, 2, 4: kart tek erişilebilirlik öğesi, içindeki "Devamını gör", görseller ve yazar adı ayrı seçilemiyor, `docs/testid-request.md` §2).

**Adımlar**
1. Uzun metinli bir kartta "Devamını gör"e dokun.
2. Tek fotoğraflı ve çok fotoğraflı kartlara bak; çok fotoğraflıda yana kaydır.
3. Videolu kartı ekranın ortasına getir, sonra kaydırıp geç.
4. Kartta yazarın adına dokun.
5. Hekimin yazdığı karta ve anonim bir soruya bak.

**Beklenen sonuç**
- 1: Metnin tamamı açılır (kartta mı, ayrıntıda mı açıldığını not et; doğrulanmalı).
- 2: Görseller bozulmadan, kartın oranında görünür; çoklu görselde sayfa göstergesi.
- 3: Görünür video sessiz ve kendiliğinden oynar, ekrandan çıkınca durur.
- 4: Yazarın profili açılır.
- 5: Hekimin adının yanında "Uzman"; anonim soruda ad yerine "Anonim".

### TC-TOPLULUK-004 · Tepkiler: seçici, özet ve geri alma

- **Durum:** Taslak (1.6.3 (5), 1e573e01): koddan yazıldı, ilk koşuda gözden geçirilecek.
- **Öncelik:** P0 · **Rol:** Misafir; hasta · **İlgili risk:** #7
- **Ön koşul ve test verisi:** Kendi hekim test hesabımızın akışta görünen bir gönderisi.
- **Teknik:** Durum geçişi: tepki yok → varsayılan tepki → başka tepki → tepki yok.
- **Otomasyon:** Engelli. Engel: erişilebilirlik düzeltmesi (1–5: kartın tepki düğmesi ayrı seçilemiyor, `docs/testid-request.md` §2); onay gerekli (2–6: tepki herkesin gördüğü sayaca yazılır).

**Adımlar**
1. Misafir: karttaki tepki düğmesine dokun.
2. Hasta: aynı karttaki tepki düğmesine bir kez dokun.
3. Yeniden dokun.
4. Düğmeye basılı tut (yarım saniyeden uzun).
5. "Geçmiş olsun"u seç; sonra yeniden basılı tutup "Tebrikler"i seç.
6. Kartın ayrıntısını açıp geri dön; uygulamayı kapatıp aç. Sonunda tepkiyi kaldır.

**Beklenen sonuç**
- 1: Giriş penceresi açılır; tepki yazılmaz.
- 2: Varsayılan tepki ("Beğendim") seçilir, sayaç bir artar. Özet satırı "{{count}} kişi faydalı buldu" (doğrulanmalı).
- 3: Tepki kalkar, sayaç eski değerine iner.
- 4: Seçici açılır: "Beğendim", "Geçmiş olsun", "Başarılı", "Tebrikler", "Bilgilendirici".
- 5: Düğmede seçilen tepkinin simgesi; tür değişince sayaç artmaz.
- 6: Seçim akışta, ayrıntıda ve yeniden açılışta aynı.
- 1.6.5'te özet tepki türüne göre yazılır (ör. "{{count}} kişi geçmiş olsun dedi", "{{count}} kişi tebrik etti").

### TC-TOPLULUK-005 · Soru kartı ve doğrulanmış hekim yanıtı

- **Durum:** Taslak (1.6.3 (5), 1e573e01): koddan yazıldı, ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Misafir · **İlgili risk:** #7
- **Ön koşul ve test verisi:** Test sunucusunda en az iki hekimin yanıtladığı bir soru (yoksa engel: test verisi).
- **Teknik:** Denklik sınıfları: yanıtsız soru, tek yanıtlı soru, çok yanıtlı soru.
- **Otomasyon:** Yazılabilir: misafirle 1, 2 ve 4, kartın etiketinden okur. 3 kartın içindeki bağlantıyı ister (erişilebilirlik düzeltmesi).

**Adımlar**
1. "Soru-Cevap" sekmesinde hekimlerin yanıtladığı bir soruyu bul.
2. Karttaki yanıt bölümüne bak.
3. "+{{count}} yanıtı gör"e dokun.
4. Yanıtsız bir soruya bak.

**Beklenen sonuç**
- 1: Kartta "{{count}} hekim yanıtladı".
- 2: "Doğrulanmış hekim yanıtı;" başlığı altında bir hekimin yanıtı, adı ve "Uzman" etiketi.
- 3: "Soru - Cevap" başlıklı ayrıntı açılır; "Hekim Yanıtları" sekmesinde bütün yanıtlar (hangi sekmenin seçili açıldığını not et; doğrulanmalı).
- 4: Yanıt bölümü görünmez.

### TC-TOPLULUK-006 · Yeni ayrıntı: yorumlar, hekim yanıtları, sıralama

- **Durum:** Taslak (1.6.3 (5), 1e573e01): koddan yazıldı, ilk koşuda gözden geçirilecek.
- **Öncelik:** P0 · **Rol:** Misafir; hasta; hekim · **İlgili risk:** #7
- **Ön koşul ve test verisi:** Kendi hekim test hesabımızın bir gönderisi; başka birinin sorusu; hastanın kendi sorusu (TC-TOPLULUK-011'de açılan); yorumsuz bir gönderi.
- **Teknik:** Denklik sınıfları: gönderi ve soru; gönderi sahibi ve başkası.
- **Otomasyon:** Kısmen: `maestro/flows/community/community-post-detail.yaml` (1, 4). Engel: erişilebilirlik düzeltmesi (3: "Sırala" alttan açılan pencere); onay gerekli (5–6: yorum yazar).

**Adımlar**
1. Misafir: "Topluluk" akışında bir gönderiye dokun.
2. Akışta bir soruya dokun.
3. "Sırala"ya dokun; "En yeni", "En eski" ve "En çok beğenilen"i dene.
4. Misafir: "Yorumunu yaz…" alanına dokun.
5. Hasta: hekimimizin gönderisine yorum yaz ve gönder. Bir yorumda "Yanıtla"ya dokunup yanıt yaz.
6. Hasta: başkasının sorusunu aç, yazma alanına bak. Sonra kendi sorusunu açıp yazma alanına bak.
7. Yorumsuz bir gönderiyi aç.
8. Sonunda yazdığın yorumları sil.

**Beklenen sonuç**
- 1: "Paylaşım" başlıklı ayrıntı: gönderi, tepki ve yorum sayısı, "Yorumlar" başlığı ve "Yorumunu yaz…" alanı.
- 2: "Soru - Cevap" başlığı; "Yorumlar" ve "Hekim Yanıtları" sekmeleri, sayılarıyla.
- 3: "Sırala" penceresi açılır; seçilen sıraya göre liste yenilenir.
- 4: Giriş penceresi açılır.
- 5: Yorum listede görünür, yorum sayısı artar. "Yanıtla" alanı "@kullanıcıadı " ile doldurur; yanıt o yorumun altında.
- 6: Başkasının sorusunda alan "Hekime yaz…", kendi sorusunda "Yorumunu yaz…".
- 7: "Henüz yorum yok. İlk yorumu sen yap!"
- 8: Yorumlar silinir, sayı eski değerine iner.

### TC-TOPLULUK-007 · Farklı girişlerden açılan gönderi ayrıntısı

- **Durum:** Taslak (1.6.3 (5), 1e573e01): koddan yazıldı, ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Misafir; hasta · **İlgili risk:** #7
- **Ön koşul ve test verisi:** Hasta test hesabında en az bir gönderi ve bir kaydedilmiş gönderi; ana sayfada Topluluk bölümü; paylaşılmış bir gönderi bağlantısı (gönderide paylaş → bağlantıyı kopyala).
- **Teknik:** Denklik sınıfları: her giriş noktası bir sınıf.
- **Otomasyon:** Kısmen: `maestro/flows/community/deeplink-post.yaml` ve `maestro/flows/community/deeplink-post-mixed-media.yaml` (4: bağlantıyla açılış). Kalanı yazılabilir.

**Adımlar**
1. "Topluluk" akışından bir gönderi aç; başlığı ve bölümleri not et.
2. Ana sayfanın Topluluk bölümünden bir gönderi aç.
3. Hasta: Sen → "Gönderilerim"den ve "Kaydedilenler"den birer gönderi aç. Bir uzmanın profilindeki gönderilerden birini aç.
4. Paylaşılmış gönderi bağlantısını aç (`README.md` "Bağlantı açmak").
5. Ana sayfada videolu bir gönderiye dokun.

**Beklenen sonuç**
- 1: Yeni ayrıntı ("Paylaşım" ya da "Soru - Cevap").
- 2–4: 1.6.3'te bu girişler eski ayrıntı ekranını açar (`home/index.tsx`, `components/post/PostList.tsx`, `src/utils/deeplink.ts`). Görünüm 1'den farklı olabilir; her girişte doğru gönderi, tepkileri ve yorumları yüklenmeli. Farkı ekran görüntüsüyle not et.
- 5: 1.6.3'te ana sayfadaki video Reels'i açmıyor (1.6.2'de açıyordu): kart sessiz oynar, dokununca ayrıntı açılır (doğrulanmalı).

### TC-TOPLULUK-008 · Reels: tam ekran video, küçülen sekme çubuğu, yorumlar

- **Durum:** Taslak (1.6.3 (5), 1e573e01): koddan yazıldı, ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Misafir; hasta · **İlgili risk:** #7
- **Ön koşul ve test verisi:** Reels'te en az üç video; kendi hekim test hesabımızın bir videosu.
- **Teknik:** Karar tablosu: misafir ve hasta × tepki, yorum, kaydet, paylaş, takip.
- **Otomasyon:** Engelli. Engel: erişilebilirlik düzeltmesi (4: yorumlar alttan açılan pencere); onay gerekli (3: tepki ve kaydetme).

**Adımlar**
1. "Topluluk" → "Reels".
2. Yukarı kaydırarak sonraki videolara geç.
3. Misafir: tepki, yorum, kaydet ve paylaş düğmelerine dokun. Hasta: hekimimizin videosuna tepki ver ve kaydet, sonra ikisini geri al.
4. Hasta: yorum düğmesine dokun.
5. Hasta: paylaş düğmesine dokun.
6. Misafir: yazarın adına, sonra "Takip Et"e dokun.

**Beklenen sonuç**
- 1: Video tam ekran oynar; alt sekme çubuğu etiketsiz küçük bir hapa döner. Altta yazar, açıklama ("devamını gör") ve düğmeler.
- 2: Her video baştan oynar, öncekinin sesi kesilir.
- 3: Misafirde her düğme giriş penceresini açar. Hastada durum değişir ve geri alınabilir.
- 4: "Yorumlar ({{count}})" penceresi; yorum yoksa "Henüz yorum yok. İlk yorumu sen yap!"
- 5: iOS paylaşım sayfası açılır. Paylaşılan bağlantı aynı gönderiyi açar (TC-TOPLULUK-007, 4).
- 6: Yazarın profili açılır; "Takip Et" misafirde giriş penceresini açar.

### TC-TOPLULUK-009 · Gönderi oluşturma: tip seçimi ve paylaşım

- **Durum:** Taslak (1.6.3 (5), 1e573e01): koddan yazıldı, ilk koşuda gözden geçirilecek.
- **Öncelik:** P0 · **Rol:** Hasta; hekim · **İlgili risk:** #7
- **Ön koşul ve test verisi:** Hasta ve hekim test hesapları; medya test setinden bir fotoğraf.
- **Teknik:** Karar tablosu: hasta ve hekim × paylaşım seçenekleri; durum geçişi: taslak → paylaşıldı → düzenlendi → silindi.
- **Otomasyon:** Engelli. Engel: erişilebilirlik düzeltmesi (1, 4: "Ne paylaşmak istersin?" ve "Gönderi tipi" alttan açılan pencereler); onay gerekli (5–7: herkese görünen gönderi yazar).

**Adımlar**
1. Hasta: "Topluluk"ta sağ üstteki "+" düğmesine dokun.
2. "Gönderi paylaş"ı seç.
3. "Başlık"ı boş bırakıp "Toplulukta Paylaş"a dokun.
4. Sayfanın başlığına dokunup tipi değiştir, sonra "Gönderi paylaş"a dön.
5. "Başlık" ve "Açıklama"yı doldur; sayaçlara bak. "Toplulukta Paylaş"a dokun.
6. Hekim: "+" → seçeneklere bak. "Profilinde paylaş" altından "Fotoğraf / Video ekle"yi seç, bir fotoğraf ekle, "Profilimde paylaş"a dokun.
7. Kendi gönderinde "⋯" → "Düzenle": başlığı değiştir, "Kaydet". Sonra "⋯" → "Sil" ve onayla.

**Beklenen sonuç**
- 1: "Ne paylaşmak istersin?" penceresi. Hastada "Toplulukta paylaş" altında "Soru sor", "Gönderi paylaş", "Deneyim paylaş", "Video / Reel paylaş", "Öncesi - Sonrası ekle".
- 2: Tam sayfa oluşturma ekranı; başlığında seçilen tip ("Gönderi paylaş"; doğrulanmalı). Alanlar "Başlık" ("Gönderine başlık yazabilirsin..") ve "Açıklama" ("Gönderin hakkında açıklama yazabilirsin.."); altta "İptal Et" ve "Toplulukta Paylaş".
- 3: "Lütfen bir başlık gir"; gönderi paylaşılmaz.
- 4: "Gönderi tipi" penceresi açılır; seçilen tipe geçilir. Yazılanların korunup korunmadığını not et (doğrulanmalı).
- 5: Başlık sayacı 150'de, açıklama sayacı 2000'de durur. Paylaşınca "Toplulukta paylaşıldı"; gönderi akışta görünür. Medyalı gönderide işlenirken "Gönderiniz yükleniyor…" kartı çıkabilir.
- 6: Hekimde iki grup: "Profilinde paylaş" ("Fotoğraf / Video ekle", "Öncesi - Sonrası ekle") ve "Toplulukta paylaş" ("Gönderi paylaş", "Vaka / süreç paylaş", "Soruları yanıtla", "Video / Reel paylaş", "Öncesi - Sonrası ekle"). Profil paylaşımında "Profiline eklendi"; fotoğraf hekimin profil galerisinde.
- 7: "Gönderiyi düzenle" sayfası; "Kaydet" → "Gönderi güncellendi". "Bu gönderi silinsin mi?" onayından sonra gönderi akıştan kalkar.
- 1.6.5'te paylaşmadan önce "Bu kimlikle paylaşılsın mı?" onayı çıkar ("Evet, paylaş" / "Vazgeç").

### TC-TOPLULUK-010 · Medya ekleme, kırpma ve sınırlar

- **Durum:** Taslak (1.6.3 (5), 1e573e01): koddan yazıldı, ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Hasta · **İlgili risk:** #7
- **Ön koşul ve test verisi:** Medya test seti; "Gönderi paylaş" sayfası açık.
- **Teknik:** Sınır değer analizi (15 MB, 200 MB, tipe göre medya sayısı) ve denklik sınıfları (fotoğraf, video, oran).
- **Otomasyon:** Yazılabilir: hasta hesabıyla; test dosyaları simülatörün Fotoğraflar'ına önceden konur, paylaşmadan çıkar.

**Adımlar**

| # | İşlem | Beklenen |
|---|---|---|
| 1 | "Fotoğraf / video ekle" → 14 MB JPEG | Eklenir; kırpma ekranı açılır (doğrulanmalı) |
| 2 | 16 MB JPEG | "Görsel 15 MB sınırını aşıyor"; eklenmez |
| 3 | 190 MB MP4 | Eklenir; şeritte küçük resmi ve "Video" etiketi |
| 4 | 210 MB MP4 | "Video 200 MB sınırını aşıyor"; eklenmez |
| 5 | 4 medya ekliyken yeniden "+" | "Medya limitine ulaşıldı" |
| 6 | Kırpmada "LS", "1:1", "4:5" ve "3:4"ü dene, iki parmakla yakınlaştır, "Bitti" | Varsayılan oran 3:4; önizleme seçilen oranda; şeritte kırpılmış görsel |
| 7 | Şeritteki bir medyayı kaldır | Kalkar; yeniden eklenebilir |
| 8 | "Öncesi - Sonrası ekle"de iki kutuya birer fotoğraf ekle | "Öncesi" ve "Sonrası" kutuları dolar; video seçilemez |

**Beklenen sonuç**
- Tablodaki gibi. Kırpılan görsel sıkıştırılmadan JPEG olarak saklanır; bulanıklaşmamalı.

### TC-TOPLULUK-011 · Soru sorma: hizmet, yalnız hekimler, anonim

- **Durum:** Taslak (1.6.3 (5), 1e573e01): koddan yazıldı, ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Hasta · **İlgili risk:** #7
- **Ön koşul ve test verisi:** Hasta test hesabı; o gün 3'ten az soru sormuş. 14, 15, 120 ve 121 karakterlik başlıklar; 79 ve 80 karakterlik ayrıntılar.
- **Teknik:** Sınır değer analizi (başlık 15–120, ayrıntı 80) ve karar tablosu (yalnız hekimler × anonim).
- **Otomasyon:** Yazılabilir: hasta hesabıyla 1–5, paylaşmadan çıkar; 6 soru paylaşır (onay gerekli).

**Adımlar**
1. "+" → "Soru sor".
2. 14 karakterlik başlık, 80 karakterlik ayrıntı yaz, hizmet seçmeden paylaşmayı dene.
3. Başlığı 15 karakter yap, ayrıntıyı 79 karaktere indir, paylaşmayı dene. 121 karakter yapıştırmayı dene.
4. "Hangi hizmetle ilgili?" altından bir hizmet seç ("Daha fazla" ile arama da dene).
5. "Yalnızca hekimler yanıtlayabilir"i kapat ve aç; "Anonim sor"u aç.
6. Geçerli bir soruyla "Toplulukta Paylaş"a dokun. Benzer sorular çıkarsa "Yine de gönder". Sonunda soruyu sil.

**Beklenen sonuç**
- 1: "Soru sor" sayfası; alanlar "Soru" ("Sorunuz"), "Detay" ("Sorunuzla ilgili detaylar"), "Hangi hizmetle ilgili?".
- 2: "Başlık 15-120 karakter arasında olmalı." ve "Sorunuzun ilgili olduğu hizmeti seçin."
- 3: "Soru metni en az 80 karakter olmalı."; başlık alanı 120 karakterden fazlasını kabul etmez.
- 4: Seçilen hizmet işaretli; "Servis seç" penceresinde "Hizmet ara" ile arama, eşleşme yoksa "Eşleşen hizmet yok".
- 5: Kapatınca "Kapatırsan herkes yanıtlayabilir, hekimlere bildirim gitmez."; anonim açıkken "Anonim olarak paylaşılacak". İkisinin de varsayılan durumunu not et (doğrulanmalı).
- 6: Benzer soru varsa "Benzer sorular" penceresi. Paylaşınca "Sorunuz gönderildi" ve sorunun "Soru - Cevap" ayrıntısı açılır; anonimse adın yerine "Anonim". Günün 4. sorusunda "Günlük soru limiti".

### TC-TOPLULUK-012 · Vazgeçme ve yükleme ilerlemesi

- **Durum:** Taslak (1.6.3 (5), 1e573e01): koddan yazıldı, ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** Hasta · **İlgili risk:** #7
- **Ön koşul ve test verisi:** Medya test setinden üç fotoğraf ve 190 MB MP4.
- **Teknik:** Durum geçişi: boş → taslak → vazgeçildi; taslak → yükleniyor → paylaşıldı.
- **Otomasyon:** Yazılabilir: hasta hesabıyla 1–3, paylaşmadan çıkar; 4 gönderi paylaşır (onay gerekli).

**Adımlar**
1. "Gönderi paylaş"ta başlık yaz, "İptal Et"e dokun.
2. "Düzenlemeye devam"a dokun.
3. Geri okuna dokun, "Vazgeç"e dokun. "+" ile sayfayı yeniden aç.
4. Üç fotoğraf ve videoyla bir gönderi paylaş; yükleme sürerken düğmeye bak. Sonunda gönderiyi sil.

**Beklenen sonuç**
- 1: "Gönderi silinsin mi?" / "Değişikliklerin kaybolacak." ile "Düzenlemeye devam" ve "Vazgeç".
- 2: Yazılanlar yerinde.
- 3: Sayfa kapanır; yeniden açınca alanlar boş.
- 4: Düğme "Yükleniyor {{done}}/{{total}}…" ile sayar; bitince gönderi paylaşılır. Yükleme biterken geri çıkmanın ne yaptığını not et (doğrulanmalı).

### TC-TOPLULUK-013 · Misafir kapısı: okuma açık, yazma girişe gider

- **Durum:** Taslak (1.6.3 (5), 1e573e01): koddan yazıldı, ilk koşuda gözden geçirilecek.
- **Öncelik:** P0 · **Rol:** Misafir · **İlgili risk:** #7, #2
- **Ön koşul ve test verisi:** Temiz kurulum → "Misafir olarak devam et".
- **Teknik:** Karar tablosu: misafir × işlem.
- **Otomasyon:** Kısmen: `maestro/flows/community/community-create-guard.yaml` (2) ve `maestro/flows/community/community-post-detail.yaml` (1, 5). Engel: erişilebilirlik düzeltmesi (3, 4, 6–8: kartın içindeki düğmeler ayrı seçilemiyor, `docs/testid-request.md` §2. 9 doğrulanmalı).

**Adımlar**

| # | İşlem | Beklenen |
|---|---|---|
| 1 | Akışı kaydırmak, ayrıntıyı açmak, yorumları okumak | Açık |
| 2 | "+" | Giriş penceresi |
| 3 | Tepki: dokunmak ve basılı tutmak | Giriş penceresi |
| 4 | Kaydet | Giriş penceresi |
| 5 | "Yorumunu yaz…" | Giriş penceresi |
| 6 | Paylaş | Giriş penceresi |
| 7 | "Takip Et" | Giriş penceresi |
| 8 | Kartın "⋯" menüsü ("Şikayet et", "Kullanıcıyı engelle") | Giriş penceresi. Olası hata: menü misafirde korumasız (risk #7) |
| 9 | Reels'te tepki, yorum, kaydet, paylaş | Giriş penceresi |

**Beklenen sonuç**
- Tablodaki gibi; hiçbir yazma işlemi sunucuya gitmez.
- Giriş penceresinden giriş yapınca işlem kendiliğinden yapılmaz; kullanıcı yeniden dokunur (bilinen davranış, risk #2).

### TC-TOPLULUK-014 · Takip: Takip Et, istek ve takipten çıkma

- **Durum:** Taslak (1.6.3 (5), 1e573e01): koddan yazıldı, ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Hasta · **İlgili risk:** #7
- **Ön koşul ve test verisi:** Hasta ve hekim test hesapları; hasta hekimi takip etmiyor. Adım 4 için gizli hesaplı bir test kullanıcısı (yoksa atlanır).
- **Teknik:** Durum geçişi: takip edilmiyor → takip ediliyor → takip edilmiyor; gizli hesapta istek gönderildi.
- **Otomasyon:** Yazılabilir: hasta hesabı kendi hekim hesabımızı ayrıntı ekranında ya da profilde takip eder, sonunda takipten çıkar. Kartın içindeki "Takip Et" ayrı seçilemiyor.

**Adımlar**
1. Hasta: hekimimizin bir gönderisinde (akışta ya da ayrıntıda) "Takip Et"e dokun.
2. Hekimin başka bir kartına, Reels'teki videosuna ve profiline bak.
3. Takipten çık ("Takip ediliyor"a dokun).
4. Gizli hesaplı kullanıcıda "Takip Et"e dokun.

**Beklenen sonuç**
- 1: Düğme "Takip ediliyor" olur.
- 2: Her yerde "Takip ediliyor"; profilde takipçi sayısı bir artar.
- 3: "Takip Et"e döner; sayı eski değerine iner. Onay sorulup sorulmadığını not et (doğrulanmalı).
- 4: "İstek gönderildi".

### TC-TOPLULUK-015 · Gönderi listeleri: Gönderilerim, Kaydedilenler, profil

- **Durum:** Taslak (1.6.3 (5), 1e573e01): koddan yazıldı, ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Hasta; hekim · **İlgili risk:** #7
- **Ön koşul ve test verisi:** Hasta hesabında en az bir gönderi; hekimin profilinde gönderiler.
- **Teknik:** Denklik sınıfları: her liste bir sınıf; boş ve dolu liste.
- **Otomasyon:** Yazılabilir: hasta hesabıyla listelerin açılması ve kartın ayrıntıya gitmesi (1, 3, 4'ün açma kısmı). Tepki, kaydetme ve kaydı kaldırma kartın içindeki düğmeleri ister (erişilebilirlik düzeltmesi).

**Adımlar**
1. Hasta: Sen → "Gönderilerim".
2. Akışta bir gönderiyi kaydet; Sen → "Kaydedilenler".
3. Bir hekimin profilinde gönderiler sekmesine, bir kullanıcının profilinde gönderilerine bak.
4. Listelerde bir karta tepki ver ve geri al; bir kartı aç.
5. "Kaydedilenler"de kaydı kaldır.

**Beklenen sonuç**
- 1: Kendi gönderileri akıştaki yeni kart görünümüyle.
- 2: Kaydedilen gönderi listede.
- 3: Yeni kartlar; aşağı kaydırınca devamı yüklenir.
- 4: Kartlar akıştakiyle aynı çalışır; dokununca 1.6.3'te eski ayrıntı açılır (TC-TOPLULUK-007).
- 5: Gönderi listeden düşer (hemen mi, yenileyince mi düştüğünü not et; doğrulanmalı).

### TC-TOPLULUK-016 · Silinmiş ya da bulunamayan gönderi

- **Durum:** Taslak (1.6.3 (5), 1e573e01): koddan yazıldı, ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** Misafir; hasta · **İlgili risk:** #7
- **Ön koşul ve test verisi:** Silinebilecek bir test gönderisi (TC-TOPLULUK-009'da açılan); var olmayan bir gönderi kimliğiyle paylaşım bağlantısı.
- **Teknik:** Denklik sınıfları: silinmiş gönderi, hiç olmamış gönderi.
- **Otomasyon:** Yazılabilir: misafirle 2, var olmayan bir kimlikle bağlantı açar; 1 gönderi siler (onay gerekli).

**Adımlar**
1. Test gönderisini bir cihazda açık bırak; başka cihazda sil. Açık ayrıntıyı aşağı çekip yenile.
2. Var olmayan bir gönderi kimliğiyle bağlantı aç.

**Beklenen sonuç**
- 1: "Bu gönderi artık mevcut değil".
- 2: Aynı mesaj ya da anlaşılır bir hata; boş ekran ya da çökme olmamalı. 1.6.3'te bağlantı eski ayrıntıyı açar; ne gösterdiğini not et (doğrulanmalı).

### TC-TOPLULUK-017 · iOS'ta görsel netliği ve bellek

- **Durum:** Taslak (1.6.3 (5), 1e573e01): koddan yazıldı, ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** Misafir · **İlgili risk:** #7
- **Ön koşul ve test verisi:** Gerçek iPhone'da TestFlight paketi; akışta görselli çok sayıda gönderi.
- **Teknik:** Keşif testi.
- **Otomasyon:** Elle kalır: görsel netlik yargısı; bellek davranışı gerçek cihazda gözlenir.

**Adımlar**
1. Akışta hızla 100'den fazla görselli kart kaydır.
2. Bir fotoğrafı tam ekran açıp en çok yakınlaştır.
3. Uygulamayı arka plana al, birkaç başka uygulama aç, geri dön.

**Beklenen sonuç**
- 1: Kaydırma takılmaz; uygulama kapanmaz.
- 2: Görsel bulanık değil. 1.6.3 iOS'ta görselleri ekranın piksel boyutuna göre (en az 1080 piksel tabanıyla) en fazla iki kat çözünürlükte açar (`ios/MediFinder/AppDelegate.swift`). Bu yüzden en çok yakınlaştırmada biraz yumuşama olabilir; belirgin bulanıklıkta ekran görüntüsü al.
- 3: Görseller yeniden yüklenir; boş kare kalmaz.
