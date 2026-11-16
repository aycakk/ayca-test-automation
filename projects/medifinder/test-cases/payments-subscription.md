# Ödeme, kredi ve abonelik

Kimlik öneki: `TC-ODEME`. Kredi paketi ve özel miktar, abonelik planları (ilk alım, yükseltme, düşürme, iptal), ödeme web görünümü, ödeme sonucu, yarım kalan ödeme, ödeme dönüş bağlantıları, Planım, işlem geçmişi ve plan limitleri. Liste sırası satın alma: `list-sales.md`. Lead satın alma: `lead-pool.md`. Okuma kuralları: `README.md`.

Tırnak içindeki metinler Türkçe arayüzden (`src/i18n/tr.json`, `9ad24e77`), davranışlar `src/app/screens/subscription/`, `src/app/screens/you/plan/`, `src/app/screens/common/CheckoutWebView.tsx`, `src/utils/paymentResultLink.ts` ve `src/services/api/{payment,subscription,wallet}/` kodundan alındı.

## Senaryo listesi

| Kimlik | Başlık | Öncelik | Otomasyon |
|---|---|---|---|
| TC-ODEME-001 | Planım: plan kartı, kredi bakiyesi, paketler ve son hareketler | P1 | yazılabilir |
| TC-ODEME-002 | Hazır kredi paketini Stripe test kartıyla satın alma ve sonuç ekranı | P0 | engelli: onay gerekli, erişilebilirlik düzeltmesi |
| TC-ODEME-003 | Özel miktarlı kredi paketinde miktar sınırları | P1 | yazılabilir |
| TC-ODEME-004 | Stripe sayfasından vazgeçme ve ödeme sayfasını X ile kapatma | P1 | engelli: onay gerekli, erişilebilirlik düzeltmesi |
| TC-ODEME-005 | Webhook gecikince "doğrulanıyor" şeridi, 60 saniye ve "Tekrar dene" | P1 | engelli: test verisi, onay gerekli, erişilebilirlik düzeltmesi |
| TC-ODEME-006 | Free plandan ücretli plana ilk abonelik | P0 | engelli: onay gerekli |
| TC-ODEME-007 | Ücretli planlar arasında yükseltme ve düşürme | P1 | engelli: test verisi, onay gerekli, erişilebilirlik düzeltmesi |
| TC-ODEME-008 | Ücretli plandan Free'ye dönüş (iptal) faturalama portalında | P1 | engelli: test verisi, onay gerekli, erişilebilirlik düzeltmesi |
| TC-ODEME-009 | Planlar ekranı: Aylık/Yıllık, kart düğmeleri ve kategorisiz kurum | P2 | yazılabilir |
| TC-ODEME-010 | İşlem geçmişi ve kredi kullanımı ekranları | P2 | yazılabilir |
| TC-ODEME-011 | Ödeme sorunu şeridi: "Ödeme alınamadı" | P1 | engelli: test verisi |
| TC-ODEME-012 | Uygulama dışından ödeme dönüş bağlantısı | P2 | yazılabilir |
| TC-ODEME-013 | 3D Secure isteyen test kartıyla ödeme | P1 | elle kalır |

**Ortak ön koşullar**
- Test ortamı (apiv3): kullanımdaki test paketi. Emülatör `MF_QA_Pixel` (Türkçe) ya da uygulama dili Türkçe olan telefon.
- Kurum yöneticisi ya da hekim hesabıyla giriş yapılmış. Kurum yöneticisi `/…/provider/*`, hekim `/…/user/*` uçlarını kullanır; iki kimlikte de aynı ekranlar görünür. Kurum üyesi (üye modu) bu ekranlarda ödeme sorgusu atmaz.
- **Ödeme yalnız test ortamında ve Stripe'ın herkese açık test kartlarıyla yapılır.** Stripe sayfasında test modu etiketi görünmüyorsa ödeme yapılmaz, sayfa X ile kapatılır. Kart bilgisi senaryoya, rapora ve sohbete yazılmaz.
- Ödeme Stripe'ın web sayfasında, uygulama içindeki "Güvenli ödeme" başlıklı web görünümünde alınır. Satın alma Stripe webhook'uyla kesinleşir; sonuç ekranı kanıt kaydını 3 saniyede bir, en çok 60 saniye yoklar.
- "Sipariş özeti", plan değişikliği ve iptal onayları alttan açılan pencerelerdir (`@gorhom/bottom-sheet`).
- Her ödeme senaryosundan önce Planım'daki kredi bakiyesi ve plan adı not edilir; sonuç bu değerlere göre kontrol edilir.

### TC-ODEME-001 · Planım: plan kartı, kredi bakiyesi, paketler ve son hareketler

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Kurum yöneticisi, hekim · **İlgili risk:** #1
- **Ön koşul ve test verisi:** Kayıtlı kurum yöneticisi hesabı (Free ya da ücretli plan). Hekim hesabıyla da tekrarlanır.
- **Teknik:** Ekran denetimi.
- **Otomasyon:** Yazılabilir: kurum yöneticisi ve hekim hesabıyla; yalnız okur, satın alma başlatılmaz.

**Adımlar**
1. Sen sekmesinden "İşletmem"e, oradan plan kartındaki "Planı yönet"e dokun.
2. Üstteki plan kartına bak.
3. "Kredilerim" bölümüne bak.
4. "Kredi satın al" bölümündeki yatay paket listesini kaydır.
5. "Son hareketler" bölümüne bak, "Tümünü gör"e dokun, geri dön.
6. "Kredilerim"in yanındaki "Kullanım detayı"na dokun, geri dön.
7. Sayfayı en alta kaydır; "Liste sıralamaları" bölümüne bak.

**Beklenen sonuç**
- 1: "Planım" açılır; yüklenirken plan kartında iskelet görünür, sonra dolar.
- 2: Kart plan adını ve özellik satırlarını gösterir. Free planda yenileme yerine "Abonelik yok — lead kredisiyle çalışır" yazar; ücretli planda "{{tarih}} tarihinde yenilenir" (iptal edilmişse "{{tarih}} tarihinde sona erer", denemede "Deneme {{tarih}} tarihinde biter · ilk ödeme {{tutar}}"). Kartın altında "Daha yüksek planla daha fazlası" ya da "{{plan}} ile daha fazlası" satırı vardır; dokununca "Planlar" açılır.
- 3: "Kalan kredi bakiyeniz" ve bakiye görünür; "Bu hafta {{n}} kredi harcandı" satırı ve "Kredi yükle" düğmesi vardır.
- 4: Paketler sunucunun sırasıyla gelir (hazır paketler krediye göre artan, özel miktarlı paket en sonda); yeniden sıralanmaz. "Tüm paketler" "Kredi satın al" ekranını açar.
- 5: En çok 5 hareket listelenir (ör. "Kredi satın alındı", "Lead satın alma"); hareket yoksa "Henüz hareket yok". "Tümünü gör" "İşlem geçmişi"ni açar.
- 6: "Kredi kullanımı" ekranı açılır (ayrıntısı TC-ODEME-010).
- 7: "Liste sıralamaları" bölümü ve "Listede sıra satın al" görünür; sıra yoksa "Henüz bir liste sıranız yok." Olası hata: cüzdan ya da hareket isteği hata verirse ekranda hata ve "Tekrar dene" yok; hareketler "Henüz hareket yok" gibi görünür (`src/app/screens/you/plan/index.tsx` 66, 83 ve 316–329; `isError` okunmuyor). Doğru davranış: hata ve "Tekrar dene" görünmeli.

### TC-ODEME-002 · Hazır kredi paketini Stripe test kartıyla satın alma ve sonuç ekranı

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P0 · **Rol:** Kurum yöneticisi, hekim · **İlgili risk:** #1, #6
- **Ön koşul ve test verisi:** Test ortamı. Kayıtlı kurum yöneticisi hesabı; başlangıç bakiyesi not edildi. Stripe test kartı (3D Secure istemeyen). Hekimle tekrarda "Lead almaya başla" düğmesi görünmez.
- **Teknik:** Durum geçişi: paket seçimi → sipariş özeti → Stripe → sonuç → Planım.
- **Otomasyon:** Engelli. Engel: onay gerekli (test ödemesi ve kredi yüklemesi); erişilebilirlik düzeltmesi (sipariş özeti alttan açılan pencerede).

**Adımlar**
1. Planım'da "Tüm paketler"e dokun.
2. Bonussuz hazır bir paket seç (ör. "{{n}} kredi"); alttaki çubuğa bak.
3. "Satın al"a dokun.
4. "{{tutar}} öde"ye dokun.
5. Stripe sayfasında test modu etiketini kontrol et, test kartıyla ödemeyi tamamla.
6. Sonuç ekranında şeride ve içeriğe bak; geri kaydırmayı (iOS) ya da geri tuşunu (Android) dene.
7. "Cüzdana dön"e dokun.
8. "Son hareketler"in ilk satırına bak.

**Beklenen sonuç**
- 1: "Kredi satın al" ekranı, "Paket seç" başlığı ve paket listesi açılır; paket yoksa "Henüz kredi paketi tanımlı değil."
- 2: Seçili paketin işareti dolar; alt çubukta kredi adedi ve fiyat yazar. Bonuslu pakette "{{kredi}} + {{bonus}} bonus kredi".
- 3: Alttan "Sipariş özeti" açılır: "{{n}} kredi paketi" satırı ve fiyat, "Toplam" ve aynı tutar, "Ödeme Stripe üzerinden güvenle alınır.", "{{tutar}} öde" ve "Şimdi değil" düğmeleri, altta "Krediler ödeme sonrası bakiyene eklenir."
- 4: Düğmede yükleniyor görünür; pencere kapanır, sonra "Güvenli ödeme" başlıklı ve kilit simgeli web görünümü açılır. Stripe sayfasındaki tutar sipariş özetindeki "Toplam" ile aynıdır. Düğmeye art arda dokunmak ikinci bir ödeme oturumu açmaz.
- 5: Ödeme bitince web görünümü kendiliğinden kapanır ve sonuç ekranı açılır (Stripe'ın ya da sitenin sonuç sayfası uygulamada görünmez).
- 6: Önce üstte "Ödemen doğrulanıyor…" şeridi görünebilir; kanıt gelince kalkar. Başlık "Ödemen tamamlandı", altında "{{n}} kredi hesabına eklendi." ve "Kredileri hemen kullanabilirsin."; "Güncel kredi bakiyen" = başlangıç bakiyesi + paket kredisi (bonuslu pakette bonus dahil); "+{{n}} kredi"; "Satın alma özeti"nde "Paket", "Tutar" ve "Fatura no". Kurum yöneticisinde "Lead almaya başla" da vardır. iOS'ta geri kaydırma kapalıdır; Android geri tuşu ödeme ekranına dönmemelidir (doğrulanmalı).
- 7: Planım açılır; bakiye sonuç ekranındakiyle aynıdır. Planım'daki geri, ana sekmelere çıkar (sonuç ekranına dönmez).
- 8: "Kredi satın alındı" ve "+{{n}}" satırı en üsttedir. Kredi bir kez eklenmiştir (çift hareket yok).

### TC-ODEME-003 · Özel miktarlı kredi paketinde miktar sınırları

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Kurum yöneticisi, hekim · **İlgili risk:** #1
- **Ön koşul ve test verisi:** Paket listesinde özel miktarlı (miktar alanı olan) paket var. Sınırlar paketten gelir; gelmezse en az 25, en çok 100000, adım 1. Koşudan önce paketin "{{min}}–{{max}}" yer tutucusundan gerçek sınırlar okunur.
- **Teknik:** Sınır değer analizi: min − 1, min, max, max + 1, adım dışı değer; denklik sınıfları: boş, harf, noktalı sayı.
- **Otomasyon:** Yazılabilir: kurum yöneticisi; satın alma başlatılmaz, "Satın al"ın açık ya da pasif olduğu kontrol edilir.

**Adımlar**
1. "Kredi satın al" ekranında özel miktarlı paketi seç; "Kredi adedi" alanı boşken alt çubuğa ve "Satın al"a bak.
2. min − 1 yaz (varsayılan sınırlarda 24).
3. min yaz (25).
4. max yaz (100000), sonra max + 1 (100001) yazmayı dene.
5. Adım 1'den büyükse min + 1 yaz.
6. "1.000" yapıştır; sonra "abc" yazmayı dene.
7. Paket miktar indirimi kademesi taşıyorsa kademe sınırının hemen altını ve kendisini yaz.
8. Lead satın alma penceresinin "Kredi al" düğmesiyle bu ekrana gel (TC-LEAD-007).

**Beklenen sonuç**
- 1: Boş alan hata sayılmaz; alt çubukta fiyat yerine "{{min}}–{{max}}" görünür, "Satın al" pasiftir.
- 2: "En az {{min}} kredi" hatası; "Satın al" pasif.
- 3: Hata kalkar, alt çubukta miktar × birim fiyat görünür, "Satın al" açılır.
- 4: max'ta düğme açıktır; max + 1'de "En fazla {{max}} kredi" ve düğme pasif (alan uzunluğu max'ın hane sayısıyla sınırlıysa altıncı rakam hiç yazılmaz; doğrulanmalı).
- 5: "{{adım}} ve katlarını girin" ve düğme pasif. Olası hata: doğrulama değeri min'den itibaren sayıyor (`(değer − min) % adım`, `src/app/screens/subscription/creditPackageDisplay.ts` 46), mesaj ise "adımın katları" diyor; min adımın katı değilse mesajdaki değerler reddedilir. Doğru davranış: mesaj ile kabul edilen değerler aynı olmalı.
- 6: "1.000" "1000" olarak girilir; harfler alana girmez.
- 7: Kademenin altında "{{n}} kredi daha eklersen %{{yüzde}} indirim alırsın" ipucu; kademede "%{{yüzde}} indirim uygulandı · kredi başı {{fiyat}} · {{tasarruf}} tasarruf" ve tutar kademe birim fiyatıyla hesaplanır. Sipariş özetinde "Birim fiyat" ve "Miktar indirimi" satırları çıkar.
- 8: Özel miktarlı paket seçili gelir; alan eksik krediyle dolu gelir, min'in altındaysa min'e çekilir.

### TC-ODEME-004 · Stripe sayfasından vazgeçme ve ödeme sayfasını X ile kapatma

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Kurum yöneticisi · **İlgili risk:** #1
- **Ön koşul ve test verisi:** Test ortamı; Free planda kurum yöneticisi; bakiye not edildi.
- **Teknik:** Durum geçişi: ödeme oturumu açık → vazgeçildi / yarım kaldı → devam.
- **Otomasyon:** Engelli. Engel: onay gerekli (ödeme oturumu açılır); erişilebilirlik düzeltmesi (sipariş özeti alttan açılan pencerede).

**Adımlar**
1. Kredi paketi seç, "Satın al" → "{{tutar}} öde"; Stripe sayfasında geri/vazgeç bağlantısına dokun.
2. Planım'daki bakiyeye bak.
3. Yeniden kredi ödemesi aç; Stripe sayfası yüklenince sol üstteki X'e dokun.
4. "Planlar"da ücretli bir plan seç, Stripe sayfası açılınca X ile kapat.
5. Sen sekmesinin üst kısmına bak; "Ödeme bekliyor" kartına dokun, sonra X ile kapat.
6. "Planlar"ı yeniden aç, aynı plana ve aynı ödeme aralığına bak.

**Beklenen sonuç**
- 1: Web görünümü kapanır; bilgi bildirimi: "Ödeme tamamlanmadı." ve "Kaldığın yerden devam etmek için Sen sekmesindeki karta dokun." Olası hata: bu ipucu kredi ve liste ödemesinde de çıkıyor ama Sen sekmesindeki yarım ödeme kartı yalnız abonelik için var (`src/utils/paymentResultLink.ts` 147–151, ödeme türüne bakmıyor). Doğru davranış: ipucu yalnız abonelikte görünmeli.
- 2: Bakiye değişmemiştir.
- 3: Web görünümü kapanır, bildirim çıkmaz; Planım ve bakiye tazelenir, bakiye değişmemiştir.
- 4: Plan değişmez; Planım'da plan adı aynı kalır.
- 5: "Ödeme bekliyor" kartı ve sarı "Bekliyor" etiketi, altında "{{plan}} · Aylık" (fiyat yok), sağda "Ödemeye devam et". Dokununca aynı Stripe oturumu açılır. Oturumun süresi geçtiyse kartta "Ödeme oturumunun süresi geçti. Yeni bir plan seçin; eski işlem otomatik kapatılır." ve "Planlara git" yazar, dokununca "Planlar" açılır.
- 6: Yarım kalan planın kartında "Ödemeye devam et" yazar; dokununca yeni ödeme oturumu açılır, eski oturum kapatılır (doğrulanmalı).

### TC-ODEME-005 · Webhook gecikince "doğrulanıyor" şeridi, 60 saniye ve "Tekrar dene"

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Kurum yöneticisi · **İlgili risk:** #1
- **Ön koşul ve test verisi:** Test ortamı; ekipten ödeme webhook'unu en az 70 saniye geciktirme desteği. Stripe test kartı. 4. adım için son 15 dakika içinde aynı hesapta yapılmış bir kredi alımı.
- **Teknik:** Durum geçişi: doğrulanıyor → gecikti → tekrar dene → tamam; sınır değer: 60 saniyelik yoklama penceresi, 15 dakikalık kanıt penceresi.
- **Otomasyon:** Engelli. Engel: test verisi (webhook geciktirme); onay gerekli (test ödemesi); erişilebilirlik düzeltmesi (sipariş özeti alttan açılan pencerede).

**Adımlar**
1. Webhook gecikmesi açıkken kredi paketini test kartıyla öde; sonuç ekranının üstüne bak.
2. 60 saniye bekle.
3. Webhook işlendikten sonra "Tekrar dene"ye dokun.
4. Webhook gecikmesi açıkken, ilk alımdan sonraki 15 dakika içinde farklı kredili ikinci bir paket öde; sonuç ekranına bak.

**Beklenen sonuç**
- 1: Üstte "Ödemen doğrulanıyor…" şeridi; içerikte "Ödemen alındı." ve "Krediler birkaç saniye içinde hesabına eklenir." Ekran durum çubuğunun altında kalır, saat üstüne binmez.
- 2: 60 saniye dolunca şerit "Ödeme henüz doğrulanamadı. Birkaç saniye sonra tekrar dene; tutar çekildiyse haklar kısa süre içinde tanımlanır." olur ve yanında "Tekrar dene" görünür.
- 3: Şerit kalkar; başlık "Ödemen tamamlandı", eklenen kredi ve güncel bakiye doğrudur.
- 4: Şerit "Ödemen doğrulanıyor…" kalır; ikinci alımın kredisi gelene kadar "{{n}} kredi hesabına eklendi." yazmaz. Olası hata: kanıt olarak son 15 dakikadaki herhangi bir `credit_purchase` hareketi kabul ediliyor (`src/app/screens/subscription/paymentSuccessRecords.ts` 25–29, 37 ve 92–96); webhook gecikirse ilk alımın hareketi ikinci alımın kanıtı sayılıp ekran ilk alımın kredisini "eklendi" diye gösterebilir. Doğru davranış: yalnız bu ödemenin kaydı kanıt sayılmalı.

### TC-ODEME-006 · Free plandan ücretli plana ilk abonelik

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P0 · **Rol:** Kurum yöneticisi, hekim · **İlgili risk:** #1
- **Ön koşul ve test verisi:** Test ortamı; Free planda, işletme kategorisi seçili kurum yöneticisi. Stripe test kartı (3D Secure istemeyen). Senaryodan sonra hesabı Free'ye döndürmek için TC-ODEME-008 koşulur.
- **Teknik:** Durum geçişi: Free → ödeme → ücretli (ya da deneme).
- **Otomasyon:** Engelli. Engel: onay gerekli (test ödemesi ve abonelik açılır).

**Adımlar**
1. İşletmem'de "Abonelikler"e dokun.
2. "Aylık" seçiliyken ücretli bir planda "Planı seç"e dokun.
3. Stripe sayfasında tutar ve aralığı kontrol et, test kartıyla öde.
4. Sonuç ekranına bak, "Yeni planı gör"e dokun.
5. İşletmem'e dön, plan kartına bak.

**Beklenen sonuç**
- 1: "Planlar" açılır; Free kartında "Mevcut planın".
- 2: Kartta yükleniyor görünür, sonra "Güvenli ödeme" web görünümü açılır. Onay penceresi çıkmaz (ilk alım doğrudan Stripe'a gider).
- 3: Stripe'taki tutar ve aralık kartla aynıdır.
- 4: Başlık "Planın yükseltildi", altında "{{plan}} aktif." ve "Yeni hakların kullanıma açıldı." (deneme varsa "Deneme süren başladı" ve "İlk ödeme {{tarih}} tarihinde alınır; dilediğin zaman iptal edebilirsin."). "Aktif planın" altında "Aylık · yenilenir". Fatura satırı ve "Faturayı gör" görünebilir. "Yeni planı gör" Planım'ı açar; plan kartında yeni plan adı ve "{{tarih}} tarihinde yenilenir".
- 5: İşletmem plan kartı yeni planı ve "Aylık plan" gösterir. Sen sekmesinde "Ödeme bekliyor" kartı yoktur.

### TC-ODEME-007 · Ücretli planlar arasında yükseltme ve düşürme

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Kurum yöneticisi · **İlgili risk:** #1, #6
- **Ön koşul ve test verisi:** Ücretli planda kurum yöneticisi (ör. TC-ODEME-006 sonrası); daha üst ve daha alt ücretli plan tanımlı. Stripe'ta kayıtlı test kartı.
- **Teknik:** Durum geçişi: ücretli → yükseltme (hemen) / düşürme (dönem sonu) → bekleyen değişiklik kilidi.
- **Otomasyon:** Engelli. Engel: test verisi (ücretli plan); onay gerekli (test ödemesi); erişilebilirlik düzeltmesi (onay penceresi alttan açılır).

**Adımlar**
1. "Planlar"ı aç; kartların düğmelerine bak.
2. Daha pahalı planda "Yükselt"e dokun; onay penceresine bak.
3. "{{tutar}} öde"ye dokun.
4. Planım'a dön; plan kartına bak.
5. "Planlar"da daha ucuz ücretli planda "Planı düşür"e dokun, "Değişikliği onayla"ya dokun.
6. "Planlar"ı yeniden aç; başka bir ücretli plana dokun.

**Beklenen sonuç**
- 1: Mevcut planın kartında "Mevcut planın"; pahalı planlarda "Yükselt", ucuzlarda "Planı düşür", Free'de "Planı düşür".
- 2: Alttan pencere: "Plan değişikliği" etiketi, "{{plan}} planına yükseltilsin mi?", "Mevcut plan", "Yeni plan", "Geçerlilik", "Sonraki yenileme", "Bugün ödenecek" ve tutar; "Değişiklik hemen geçerli olur."; altta "{{tutar}} öde" ve "Şimdi değil"; dipnot "Planını dilediğin zaman değiştirebilir veya iptal edebilirsin."
- 3: Pencere kapanır; "Plan güncellendi" ya da "Plan değişikliği işleniyor" bildirimi. Tahsilat reddedilirse "Plan değişikliği ödemesi alınamadı" ve Planım'da ödeme sorunu şeridi (TC-ODEME-011). Olası hata: red bildiriminin ikinci satırı sunucunun `failure_message` metnini süzmeden gösteriyor (`src/app/screens/subscription/usePlanChange.ts` 135–141); İngilizce sağlayıcı metni ya da adres görünebilir. Doğru davranış: ham sağlayıcı metni ve adres görünmemeli.
- 4: İşleniyorsa "{{plan}} planına yükseltmen işleniyor. Ödeme onayı birkaç saniye sürebilir." şeridi; sonra yeni plan adı.
- 5: Pencerede "{{plan}} planına geçilsin mi?" ve "Değişiklik mevcut fatura döneminin sonunda geçerli olur."; onaydan sonra "Plan değişikliği planlandı" bildirimi. Planım'da "{{eski}} → {{yeni}} · {{tarih}}" satırı.
- 6: "Planlar"ın üstünde "{{eski}} → {{yeni}} geçişi {{tarih}} tarihinde uygulanacak."; hedef planın kartında "Planlanan", diğer ücretli kartlarda "Değişiklik bekliyor". Dokununca "Bekleyen plan değişikliği tamamlanmadan yeni değişiklik yapılamaz." bildirimi; onay penceresi açılmaz.

### TC-ODEME-008 · Ücretli plandan Free'ye dönüş (iptal) faturalama portalında

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Kurum yöneticisi · **İlgili risk:** #1, #6
- **Ön koşul ve test verisi:** Ücretli planda kurum yöneticisi; bekleyen plan değişikliği yok.
- **Teknik:** Durum geçişi: ücretli → iptal edildi (dönem sonuna kadar erişim) → Free.
- **Otomasyon:** Engelli. Engel: test verisi (ücretli plan); onay gerekli (abonelik iptali); erişilebilirlik düzeltmesi (iptal onayı alttan açılır).

**Adımlar**
1. "Planlar"da Free kartındaki "Planı düşür"e dokun.
2. "İptale devam et"e dokun.
3. Stripe faturalama portalında aboneliği iptal et; portalın uygulamaya dönüş bağlantısına dokun.
4. Planım'daki plan kartına bak.
5. Aynı adımları yinele, bu kez portalı iptal etmeden X ile kapat.

**Beklenen sonuç**
- 1: Alttan pencere: "İptal" etiketi, "Aboneliğini iptal etmek istiyor musun?", "Mevcut plan", "Erişim bitişi" ve tarih; "Mevcut dönemin sonuna kadar erişimin devam eder."; dipnot "İptal, Stripe faturalama portalında tamamlanır."
- 2: Pencere kapanır, "Abonelik yönetimi" başlıklı web görünümünde Stripe portalı açılır.
- 3: Web görünümü kapanır ve Planım açılır.
- 4: Plan adı aynı kalır, "{{tarih}} tarihinde sona erer" yazar; "Planlar"ın üstünde "Aboneliğin {{tarih}} tarihinde Free plana dönecek." çıkar.
- 5: Web görünümü kapanınca plan önbelleği tazelenir; Planım iptal edilmemiş planı "yenilenir" diye gösterir (MF-3905 regresyonu: portalda iptal edilip X ile çıkılırsa da güncel durum görünmeli).

### TC-ODEME-009 · Planlar ekranı: Aylık/Yıllık, kart düğmeleri ve kategorisiz kurum

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** Kurum yöneticisi, hekim · **İlgili risk:** #1
- **Ön koşul ve test verisi:** Free planda kurum yöneticisi ve hekim hesapları. 4. adım için işletme kategorisi seçilmemiş kurum (yoksa adım atlanır).
- **Teknik:** Karar tablosu: plan durumu (mevcut, üst, alt, Free) × aralık (Aylık, Yıllık).
- **Otomasyon:** Yazılabilir: kurum yöneticisi ve hekim; yalnız okur, plan seçilmez (4. adım test verisi ister).

**Adımlar**
1. "Planlar"ı aç; başlığa, aralık seçicisine, kartlara ve en alta bak.
2. "Yıllık"a dokun.
3. "Özellik karşılaştırması" tablosunu kaydır.
4. Kategorisiz kurumla "Planlar"ı aç.

**Beklenen sonuç**
- 1: Başlık "Planlar"; seçicide "Aylık" ve "Yıllık · %{{yüzde}} indirim" (indirim yoksa "Yıllık"). Free kartında "ÜCRETSİZ" rozeti ve "Mevcut planın"; ücretli kartlarda "Planı seç"; rozetler "EN POPÜLER" ve "EN KAPSAMLI" (sunucudan). En altta "Fiyatlar, bulunduğun ülkeye ve kategorine göre belirlenir." Plan yoksa "Bu profil için henüz plan tanımlı değil."
- 2: Fiyatlar yıllığa döner; kartta "Yıllık ödemede · aylık {{tutar}}" satırı (doğrulanmalı).
- 3: Satırlarda ör. "Aylık lead kredisi", "Lead havuzu erişimi", "Ekip kullanıcısı"; değerler "Dahil", "Dahil değil", "Sınırsız" gibi.
- 4: Kartlar yerine "Planları görmek için işletme profilinde kategori seçin." ve "Kategori seç"; dokununca işletme türü düzenleme açılır.

### TC-ODEME-010 · İşlem geçmişi ve kredi kullanımı ekranları

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** Kurum yöneticisi, hekim · **İlgili risk:** #1
- **Ön koşul ve test verisi:** En az bir kredi hareketi olan hesap (yoksa boş durumlar kontrol edilir).
- **Teknik:** Denklik sınıfları: filtre (Tümü, Yüklemeler, Harcamalar, Plan) × veri (var, yok).
- **Otomasyon:** Yazılabilir: kurum yöneticisi; yalnız okur.

**Adımlar**
1. Planım > "Son hareketler" > "Tümünü gör".
2. Sırayla "Yüklemeler", "Harcamalar" ve "Plan" filtrelerine dokun.
3. "Tümü"ye dön; 20'den fazla hareket varsa en alta inip "Daha fazla göster"e dokun.
4. Planım > "Kullanım detayı"; dönem seçicisini değiştir, grafikte bir güne dokun.

**Beklenen sonuç**
- 1: "İşlem geçmişi"; üstte özet kartı ("Yüklenen kredi", "Harcanan kredi", "Dönem sonu bakiye", "Toplam {{n}} hareket"); hareketler günlere göre gruplu, satırlarda "bakiye {{n}}". Hareket yoksa "Henüz hareket yok.", "Kredi yükleyip lead satın aldığında hareketler burada listelenir." ve "Kredi yükle".
- 2: Liste filtreye göre süzülür. "Plan" filtresinde plan ödemeleri listelenir ("Plan ödemesi" ve durum, ör. "Başarılı"); yoksa "Henüz plan ödemesi yok." ve "Plan satın alma ve yenileme ödemelerin burada görünür."; ödemeler yüklenemezse "Ödemeler yüklenemedi." Olası hata: hareket listesi yüklenemezse ekran hata değil boş durum gösteriyor (`src/app/screens/you/plan/history.tsx` 51–52, `isError` okunmuyor). Doğru davranış: hata ve "Tekrar dene".
- 3: Sonraki sayfa eklenir; özet yalnız yüklenen sayfalardan hesaplanır (bilinen kısıt).
- 4: "Kredi kullanımı"; "Bu dönem kullanılan", "Günlük ortalama", "En yoğun gün", "Günlük kullanım" ve "Son {{n}} gün", "Neye harcandı". Harcama yoksa "Henüz kredi kullanımı yok". Uçlardan biri hata verirse "Bazı veriler yüklenemedi; aşağı çekip tekrar deneyin.", hepsi verirse "Kullanım verileri yüklenemedi".

### TC-ODEME-011 · Ödeme sorunu şeridi: "Ödeme alınamadı"

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Kurum yöneticisi · **İlgili risk:** #1
- **Ön koşul ve test verisi:** Aboneliği `past_due` ya da tahsilatı tutmamış (dunning) kurum; ikinci örnek olarak yükseltme tahsilatı reddedilmiş (`pending_change.status = failed`) kurum. Ekipten istenir ya da Stripe'ın reddedilen test kartıyla üretilir.
- **Teknik:** Karar tablosu: sorun türü (dunning, başarısız yükseltme) × açık fatura (var, yok).
- **Otomasyon:** Engelli. Engel: test verisi (ödemesi alınamamış abonelik).

**Adımlar**
1. Planım'ı aç; plan kartının üstüne bak.
2. Açık fatura varken şeridin düğmesine dokun; ödemeden X ile kapat.
3. Açık fatura yokken şeridin düğmesine dokun.
4. "Planlar" ekranının üstüne bak.

**Beklenen sonuç**
- 1: Dunning'de "Ödeme alınamadı", "Kart bilgilerini güncelleyerek aboneliğini koru."; varsa "Sıradaki adım: {{tarih}}" ve "Erişimin {{tarih}} tarihine kadar sürer". Başarısız yükseltmede "Plan değişikliği ödemesi alınamadı" ve "{{plan}} planına yükseltme ücreti tahsil edilemedi. Faturayı öde ya da kartını güncelle."
- 2: Düğme "Şimdi öde"; Stripe fatura sayfası "Şimdi öde" başlıklı web görünümünde açılır.
- 3: Düğme "Kartı güncelle"; "Abonelik yönetimi" başlıklı portal açılır. Hata olursa "Bir şeyler ters gitti. Lütfen tekrar deneyin."
- 4: Aynı şerit "Planlar"ın üstünde de görünür; plan kartında "Ödeme bekliyor" etiketi (doğrulanmalı).

### TC-ODEME-012 · Uygulama dışından ödeme dönüş bağlantısı

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** Kurum yöneticisi · **İlgili risk:** #1, #9
- **Ön koşul ve test verisi:** Kurum yöneticisi girişli, uygulama açık. Bağlantılar emülatörde `adb shell am start -d "<bağlantı>"` ile açılır (README "Bağlantı açmak"). Ödeme yapılmaz.
- **Teknik:** Denklik sınıfları: `status=success`, `cancel`, `return`, tanınmayan değer.
- **Otomasyon:** Yazılabilir: kurum yöneticisi; bağlantı Maestro `openLink` ile açılır, ödeme yapılmaz.

**Adımlar**
1. `medifinder://payment/result?status=success&session_id=test` bağlantısını aç.
2. `medifinder://payment/result?status=cancel` bağlantısını aç.
3. `medifinder://payment/result?status=return` bağlantısını aç.
4. `https://dashboard.medifinder.com/tr/payment/result?status=success` bağlantısını aç.
5. `medifinder://payment/result?status=failed` bağlantısını aç.

**Beklenen sonuç**
- 1: Sonuç ekranı değil Planım açılır (dış dönüşte ödeme türü bilinmez); plan ve bakiye hemen, 5 ve 15 saniye sonra yeniden tazelenir.
- 2: "Ödeme tamamlanmadı." bildirimi; ekran değişmez.
- 3: Planım açılır, abonelik tazelenir.
- 4: Uygulama açılır ve Planım görünür; Android'de https bağlantısı tarayıcıda açılırsa not edilir (uygulama bağlantısı doğrulaması, doğrulanmalı).
- 5: Başarı yolu izlenmemeli. Olası hata: tanınmayan her durum değeri başarı sayılıyor (`src/utils/paymentResultLink.ts` 77–83); uygulama içi ödeme web görünümünde bu, ödemesi alınmamış bir işlem için sonuç ekranını açar. Doğru davranış: yalnız `success` başarı sayılmalı.

### TC-ODEME-013 · 3D Secure isteyen test kartıyla ödeme

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Kurum yöneticisi · **İlgili risk:** #1
- **Ön koşul ve test verisi:** Test ortamı; Stripe'ın 3D Secure doğrulaması isteyen test kartı.
- **Teknik:** Denklik sınıfları: doğrulama onaylandı, reddedildi.
- **Otomasyon:** Elle kalır: 3D Secure penceresi bankanın (Stripe test) sayfasıdır.

**Adımlar**
1. Kredi paketi seç, "{{tutar}} öde"; Stripe sayfasında 3D Secure kartını gir.
2. Açılan doğrulama penceresinde onayla.
3. Aynı akışı tekrarla, doğrulamada reddet.

**Beklenen sonuç**
- 1: Doğrulama penceresi "Güvenli ödeme" web görünümünün içinde açılır; uygulama dışına çıkmaz, sayfa boş kalmaz.
- 2: Ödeme tamamlanır, sonuç ekranı TC-ODEME-002'deki gibi açılır; kredi bir kez eklenir.
- 3: Stripe sayfasında hata görünür, uygulama sonuç ekranına geçmez; X ile kapatınca bakiye değişmemiştir.
