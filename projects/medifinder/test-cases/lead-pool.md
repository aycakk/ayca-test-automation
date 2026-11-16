# Lead havuzu, gelen konsültasyonlar ve İşletmem

Kimlik öneki: `TC-LEAD`. Lead havuzu (maskeli hasta talepleri), lead satın alma (kredi ve aylık paket hakkı), satın alınan lead ile iletişim, gelen konsültasyonları onaylama, reddetme ve ziyaret onayı, İşletmem satırları. Okuma kuralları: `README.md`.

Tırnak içindeki metinler Türkçe arayüzden (`src/i18n/tr.json`, `9ad24e77`), davranışlar `src/app/screens/you/business/` (özellikle `leads/`, `sheets/`, `consultations/`, `useLeadPurchase.ts`) ve `src/services/api/wallet/` kodundan alındı.

## Senaryo listesi

| Kimlik | Başlık | Öncelik | Otomasyon |
|---|---|---|---|
| TC-LEAD-001 | İşletmem: plan kartı ve role göre satırlar | P1 | yazılabilir |
| TC-LEAD-002 | Kurum üyesi modunda yönetim satırları kapalı | P1 | engelli: test hesabı |
| TC-LEAD-003 | Lead havuzu: sekmeler, sayaçlar, boş durum ve yenileme | P1 | yazılabilir |
| TC-LEAD-004 | Satın alınmamış lead'in ayrıntısı maskeli | P1 | engelli: test verisi, erişilebilirlik düzeltmesi |
| TC-LEAD-005 | Lead'i cüzdan kredisiyle paylaşımlı satın alma | P0 | engelli: test verisi, onay gerekli, erişilebilirlik düzeltmesi |
| TC-LEAD-006 | Aylık paket hakkıyla lead satın alma | P0 | engelli: test verisi, onay gerekli, erişilebilirlik düzeltmesi |
| TC-LEAD-007 | Kredi yetmeyince "Kredi al" ve eksik miktarın taşınması | P1 | engelli: test verisi, erişilebilirlik düzeltmesi |
| TC-LEAD-008 | Çift dokunuş ve aynı lead'i yeniden alma: kredi bir kez düşer | P0 | engelli: test verisi, onay gerekli, erişilebilirlik düzeltmesi |
| TC-LEAD-009 | "Tek başına al" | P1 | engelli: test verisi, onay gerekli, erişilebilirlik düzeltmesi |
| TC-LEAD-010 | Alınamayan lead durumları ve iade edilen lead | P1 | engelli: test verisi |
| TC-LEAD-011 | Satın alınan lead ile iletişim | P1 | engelli: test verisi, erişilebilirlik düzeltmesi |
| TC-LEAD-012 | Gelen konsültasyonlar: onayla, reddet, yanıtla ve ziyaret onayı | P1 | engelli: test verisi, onay gerekli, erişilebilirlik düzeltmesi |

**Ortak ön koşullar**
- Test ortamı (apiv3): kullanımdaki test paketi. Emülatör `MF_QA_Pixel` (Türkçe) ya da uygulama dili Türkçe olan telefon.
- Kurum yöneticisi ya da hekim hesabıyla giriş yapılmış; İşletmem'e Sen sekmesindeki "İşletmem"den girilir. Hasta (kullanıcı) kimliği İşletmem'i görmez.
- **Lead satın alma krediyi geri alınamaz şekilde düşürür.** Yalnız test ortamında, test için konmuş lead'lerle yapılır. Her satın almadan önce Planım'daki bakiye ve (ücretli planda) aylık paket hakkı not edilir.
- **Satın alınan lead'lerde "Ara" ve "WhatsApp'tan yaz"a gerçek cihazda dokunulmaz**; SMS uygulaması açılırsa mesaj gönderilmez. Lead'deki telefon gerçek bir kişiye ait olabilir.
- Lead ayrıntısı, satın alma onayı, "Tek başına al", satın alınan lead ve konsültasyon ayrıntısı alttan açılan pencerelerdir (`BusinessSheetHost`, `@gorhom/bottom-sheet`).
- Lead havuzu her girişte ve aşağı çekince tazelenir; lead'ler sunucudan gelir ve değişebilir. Senaryolar belirli bir lead beklemez, ekranda ilk uygun olanı kullanır.

### TC-LEAD-001 · İşletmem: plan kartı ve role göre satırlar

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Kurum yöneticisi, hekim · **İlgili risk:** #5
- **Ön koşul ve test verisi:** Kayıtlı kurum yöneticisi ve hekim hesapları.
- **Teknik:** Karar tablosu: rol (kurum yöneticisi, hekim) × satır.
- **Otomasyon:** Yazılabilir: kurum yöneticisi ve hekim; yalnız okur ("Faturalama" Stripe portalını açar, yalnız açıldığı kontrol edilip kapatılır).

**Adımlar**
1. Kurum yöneticisiyle İşletmem'i aç; plan kartına ve "Genel özellikler" ile "Gelişmiş özellikler" satırlarına bak.
2. "Planı yönet"e dokun, geri dön.
3. "Lead havuzu", "Konsültasyonlar", "Abonelikler" ve "Listeler" satırlarına sırayla dokun, her birinden geri dön.
4. "Faturalama"ya dokun, açılan sayfayı X ile kapat.
5. "Atlas Makaleleri"ne dokun.
6. "Web siteleri", "Reklamlar" ve "Öne Çık" satırlarına dokun.
7. Hekim hesabıyla İşletmem'i aç.

**Beklenen sonuç**
- 1: Başlık "İşletmem"; plan kartında plan adı ve aralık ("Aylık plan" / "Yıllık plan"; Free'de plan yokken de kart görünür) ve "Planı yönet". "Genel özellikler": "Lead havuzu", "Konsültasyonlar", "Açık sorular", "Mesajlar", "Medya", "Değerlendirmeler", "Ekip", "Kaydedilenler". "Gelişmiş özellikler": "Abonelikler", "Listeler", "Faturalama" (dış bağlantı oku), "Atlas Makaleleri" ("Pro" rozeti), "Web siteleri", "Reklamlar", "Öne Çık" ("Yakında" rozetli, soluk). Bekleyen ekip daveti varsa "{{n}} bekleyen istek" satırı.
- 2: "Planım" açılır.
- 3: Sırayla "Lead'ler", "Konsültasyonlar", "Planlar" ve "Liste sıralamalarım" açılır.
- 4: "Abonelik yönetimi" başlıklı web görünümünde Stripe portalı açılır; X ile İşletmem'e dönülür. Hata olursa "Bir şeyler ters gitti. Lütfen tekrar deneyin."
- 5: Bilgi bildirimi çıkar, ekran değişmez. Olası hata: bildirim "Kredi satın alma çok yakında" diyor (Atlas için kredi metni kullanılıyor, `src/app/screens/you/business/index.tsx` 98–105 ve 173–176). Doğru davranış: Atlas'a uygun bir "yakında" metni.
- 6: "Yakında" rozetli satırlar dokunmaya yanıt vermez.
- 7: Hekimde "Genel özellikler" "Gönderilerim" ile başlar; "Ekip" yerine "Gelen davetler" vardır. Diğer satırlar aynıdır.

### TC-LEAD-002 · Kurum üyesi modunda yönetim satırları kapalı

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Kurum üyesi · **İlgili risk:** #4, #5
- **Ön koşul ve test verisi:** Yöneticinin kurumuna üye bir hekim hesabı; kurum kimliğine geçilmiş (Sen sekmesine uzun basıp kurumu seçerek).
- **Teknik:** Karar tablosu: üye modu × satır (yönetim satırı, serbest satır).
- **Otomasyon:** Engelli. Engel: test hesabı (kurum üyesi hesabı yok).

**Adımlar**
1. Kurum kimliğinde İşletmem'i aç.
2. "Planı yönet"e dokun.
3. "Lead havuzu", "Konsültasyonlar", "Mesajlar", "Abonelikler", "Listeler" ve "Faturalama"ya sırayla dokun.
4. "Ekip", "Değerlendirmeler", "Medya" ve "Kaydedilenler"e dokun.
5. "Açık sorular"a dokun.

**Beklenen sonuç**
- 1: İşletmem açılır; plan kartı görünür ama ödeme sorguları atılmaz (kart boş ya da Free görünebilir, doğrulanmalı).
- 2: Ekran değişmez; altta "Bu işlem için yetkin yok" ve "Bu işlemi yalnız kurum yöneticisi yapabilir." bildirimi.
- 3: Her birinde aynı bildirim; hiçbir ekran ya da Stripe sayfası açılmaz.
- 4: Bu satırlar açılır (görüntüleme serbest); "Ekip"te yönetim düğmeleri yine yetki bildirimi verir.
- 5: "Açık sorular" açılır; liste yüklenemezse not edilir (üye modunda 403 riski, `docs/app-map.md` risk #4; doğrulanmalı).

### TC-LEAD-003 · Lead havuzu: sekmeler, sayaçlar, boş durum ve yenileme

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Kurum yöneticisi, hekim · **İlgili risk:** #5
- **Ön koşul ve test verisi:** Kayıtlı kurum yöneticisi ve hekim hesapları. Havuzda lead olup olmaması fark etmez; ikisinde de beklenen sonuç yazılı.
- **Teknik:** Denklik sınıfları: sekme (Sana uygun, Tümü, Aldıklarım) × veri (var, yok).
- **Otomasyon:** Yazılabilir: kurum yöneticisi ve hekim; yalnız okur, satın alma düğmelerine dokunulmaz.

**Adımlar**
1. İşletmem > "Lead havuzu".
2. Çip sayaçlarına ve listeye bak.
3. "Tümü"ye dokun.
4. "Aldıklarım"a dokun; alt sekmelere bak.
5. "Sana uygun"a dön, listeyi aşağı çek.
6. Liste uzunsa en alta kaydır.

**Beklenen sonuç**
- 1: Başlık "Lead'ler"; çipler "Sana uygun", "Tümü", "Aldıklarım"; "Sana uygun" seçili. Yüklenirken kart iskeletleri görünür.
- 2: Sayaç biliniyorsa çipte "Sana uygun (n)" gibi yazar. Lead varsa kartlarda hizmet, rota, "Bütçe" ve "Hastaya ulaş" düğmesi ile kredi rozeti; hiç alınmamış lead'de "İlk ulaşan sen ol" ve "En fazla {{n}} sağlayıcı alabilir · ilk gelen alır". Lead yoksa "Henüz lead yok" ve "Yeni hasta lead'leri geldikçe burada görünecek." Yükleme hatasında hata metni ve "Tekrar dene".
- 3: Bölge dışındakiler dahil tüm lead'ler; bölge dışı kartta "Bölgen dışında" yazar ve satın alma düğmesi yoktur.
- 4: Satın alınan lead'ler; alt sekmeler "Tümü", "Yeni", "Yanıtlandı". Yoksa "Henüz satın alınmış lead yok" ve "Satın aldığın lead'ler burada listelenir; talepleri Konsültasyonlar altında görünür."
- 5: Yenileme göstergesi döner, liste tazelenir.
- 6: Altta iskelet kart görünür, sonraki sayfa eklenir; aynı kart iki kez görünmez.

### TC-LEAD-004 · Satın alınmamış lead'in ayrıntısı maskeli

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Kurum yöneticisi, hekim · **İlgili risk:** #5, #6
- **Ön koşul ve test verisi:** Havuzda satın alınmamış, ekli dosyası olan bir lead.
- **Teknik:** Ekran denetimi.
- **Otomasyon:** Engelli. Engel: test verisi (havuzda lead); erişilebilirlik düzeltmesi (lead ayrıntısı alttan açılan pencerede).

**Adımlar**
1. Lead havuzunda bir kartın gövdesine dokun.
2. Pencerenin içeriğini ve alt kısmını incele.
3. Pencereyi kapat; hemen başka bir karta dokun.

**Beklenen sonuç**
- 1: Alttan "Lead Detayı" açılır; "Lead #{{no}}", yeni lead'de "Yeni" etiketi.
- 2: Ad maskelidir; telefon ve e-posta görünmez. "Talep bilgileri" altında "İlgilendiği işlemler", "Konum ve tedavi tercihi", "Zaman tercihi"; "Ekler" ve "{{n}} dosya", dosyalar açılmaz. Altta "Hastaya ulaş" ve kredi rozeti; açık pencerede "Tek başına al" da görünür. Hiç alınmamışsa "İlk ulaşan sen ol" ve "Henüz kimse açmadı. En fazla {{n}} sağlayıcı alabilir, ilk gelen alır."; en altta "Bakiyen {{n}} kredi · Ad, telefon ve WhatsApp hemen açılır."
- 3: Pencere kapanır, yenisi doğru lead'le açılır; sayfa kilitlenmez (MF-4070 regresyonu, risk #6).

### TC-LEAD-005 · Lead'i cüzdan kredisiyle paylaşımlı satın alma

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P0 · **Rol:** Kurum yöneticisi, hekim · **İlgili risk:** #5, #1
- **Ön koşul ve test verisi:** Free planda (aylık lead hakkı yok) kurum yöneticisi; bakiye lead fiyatından fazla (gerekirse TC-ODEME-002 ile yüklenir). Havuzda alınabilir, kontenjanlı bir lead. Bakiye B ve lead fiyatı N not edilir.
- **Teknik:** Durum geçişi: alınabilir → onay → satın alındı; kredi bakiyesi B → B − N.
- **Otomasyon:** Engelli. Engel: test verisi (havuzda lead, kredi bakiyesi); onay gerekli (kredi geri alınamaz şekilde düşer); erişilebilirlik düzeltmesi (onay ve ayrıntı alttan açılan pencerede).

**Adımlar**
1. Lead kartındaki "Hastaya ulaş"a dokun.
2. Onay penceresini incele.
3. "Hastaya ulaş · {{N}} kredi"ye dokun.
4. Açılan pencereyi incele, kapat.
5. Lead havuzundaki karta ve "Aldıklarım" sayacına bak.
6. Planım'da bakiyeye ve "Son hareketler"e bak.
7. İşletmem > "Konsültasyonlar" > "Satın alınan"a bak.

**Beklenen sonuç**
- 1: Kredi hemen düşmez; alttan "Satın almayı onayla" açılır.
- 2: "Lead #{{no}}", maskeli ad, "İlgilendiği işlemler", "Tedavi istediği yer", varsa "Hastanın ülkesi" ve "Tahmini bütçe", "Kalan kontenjan" "{{kalan}} / {{toplam}}". Ayraçtan sonra varsa "Plan indirimi" "%{{n}}", "Harcanacak kredi" "{{N}} kredi", "Kredi bakiyen" "{{B}} kredi", "Satın alma sonrası" "{{B − N}} kredi". Not: "Danışmanlıklar bölümünden ulaşabilirsiniz." Düğmeler: "Hastaya ulaş · {{N}} kredi" ve "İptal".
- 3: Düğmede yükleniyor; altta "Lead satın alındı" bildirimi; pencere satın alınan lead'in ayrıntısına döner.
- 4: "Lead Detayı"nda "Bu lead artık senin" ve "İlk saatler önemli, hemen ulaş. Paylaşımlı · {{N}} kredi"; ad maskesiz, "Telefon" (ve varsa "E-posta") görünür; "WhatsApp'tan yaz" ve "Ara" düğmeleri (dokunulmaz); dosyalar açılır.
- 5: Kartta "Bunu aldın"; düğmeler "Hastaya yaz" (ya da "Mesaj gönder") ve "Detay". "Aldıklarım" sayacı 1 artmıştır.
- 6: Bakiye tam olarak B − N'dir; ilk hareket "Lead satın alma" ve −N. Başka düşüm yoktur.
- 7: Lead'in talebi "Satın alınan" sekmesinde listelenir.

### TC-LEAD-006 · Aylık paket hakkıyla lead satın alma

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P0 · **Rol:** Kurum yöneticisi · **İlgili risk:** #5, #1
- **Ön koşul ve test verisi:** Aylık lead kredisi hakkı olan ücretli planda kurum; kalan hak H ve bakiye B not edildi. İki lead: fiyatı H'den küçük (tamamı haktan) ve fiyatı H'den büyük (bir kısmı cüzdandan).
- **Teknik:** Sınır değer analizi: fiyat < H, fiyat > H; karar tablosu: hak ve cüzdan payı.
- **Otomasyon:** Engelli. Engel: test verisi (ücretli plan ve aylık lead hakkı, havuzda iki lead); onay gerekli (kredi geri alınamaz şekilde düşer); erişilebilirlik düzeltmesi (onay alttan açılan pencerede).

**Adımlar**
1. Fiyatı H'den küçük lead'de "Hastaya ulaş"a dokun; onay penceresine bak.
2. Satın almayı onayla; Planım'da bakiyeye bak.
3. Fiyatı kalan haktan büyük lead'de "Hastaya ulaş"a dokun; onay penceresine bak.
4. Satın almayı onayla; Planım'a bak.

**Beklenen sonuç**
- 1: "Harcanacak kredi" "{{N}} kredi"; altında "Paket hakkından" "{{N}} kredi" ve "Cüzdandan" "0 kredi"; "Satın alma sonrası" bakiye B (değişmez). Bakiye 0 olsa da düğme açıktır.
- 2: "Lead satın alındı"; bakiye B kalır, aylık hak N kadar azalır.
- 3: "Paket hakkından" kalan hak, "Cüzdandan" geri kalanı; "Satın alma sonrası" yalnız cüzdan payı kadar azalmış bakiye.
- 4: Bakiye yalnız cüzdan payı kadar azalır; hak 0'a iner. Kart ve listedeki "Aylık paket hakkın: {{n}} kredi kaldı" satırı varsa güncel değeri gösterir (doğrulanmalı).

### TC-LEAD-007 · Kredi yetmeyince "Kredi al" ve eksik miktarın taşınması

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Kurum yöneticisi, hekim · **İlgili risk:** #5, #1
- **Ön koşul ve test verisi:** Bakiyesi (ve aylık hakkı) lead fiyatından az hesap; havuzda alınabilir lead. Ödeme yapılmaz.
- **Teknik:** Sınır değer analizi: eksik miktar özel paketin en az sınırının altında ve üstünde.
- **Otomasyon:** Engelli. Engel: test verisi (yetersiz bakiye ve havuzda lead); erişilebilirlik düzeltmesi (onay alttan açılan pencerede).

**Adımlar**
1. Lead kartındaki "Hastaya ulaş"a dokun.
2. Onay penceresinin notuna ve düğmesine bak.
3. "Kredi al"a dokun.
4. Eksik, özel paketin en az sınırından (varsayılan 25) küçük olan bir lead'de aynı adımları yap.

**Beklenen sonuç**
- 1: Onay penceresi açılır.
- 2: Not uyarı renginde "{{eksik}} kredi eksik" (eksik hesaplanamazsa "Bakiyen ve kalan paket hakkın bu lead için yeterli değil"). Ana düğme "Kredi al"dır; satın alma yapılmaz.
- 3: Pencere kapanır, "Kredi satın al" açılır; özel miktarlı paket seçili, "Kredi adedi" eksik miktarla dolu, alt çubukta tutar görünür.
- 4: Alan en az sınırla (25) dolu gelir; hata görünmez ve "Satın al" açıktır.

### TC-LEAD-008 · Çift dokunuş ve aynı lead'i yeniden alma: kredi bir kez düşer

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P0 · **Rol:** Kurum yöneticisi · **İlgili risk:** #5, #1
- **Ön koşul ve test verisi:** Bakiyesi yeterli kurum yöneticisi; havuzda alınabilir bir lead; bakiye B ve fiyat N not edildi. 3. adım için ağ yavaşlatma (emülatörde ağ hızı ayarı).
- **Teknik:** Hata tahmini: çift dokunuş, yavaş ağda tekrar, eski görünümden ikinci satın alma (Idempotency-Key aynı lead ve tür için yeniden kullanılır; sunucu ikinci alımda kaydı `reused` döner).
- **Otomasyon:** Engelli. Engel: test verisi (havuzda lead); onay gerekli (kredi geri alınamaz şekilde düşer); erişilebilirlik düzeltmesi (onay alttan açılan pencerede).

**Adımlar**
1. Onay penceresinde "Hastaya ulaş · {{N}} kredi"ye hızlıca iki kez dokun.
2. Planım'da bakiyeye ve hareketlere bak.
3. Ağı yavaşlat; başka bir lead'de onaya dokun, istek sürerken pencereyi kapatıp kartı yeniden açmayı ve tekrar onaylamayı dene.
4. Satın alınmış lead'in kartına dokun.

**Beklenen sonuç**
- 1: İstek sürerken düğme yükleniyor durumundadır, "İptal" pasiftir; tek bir "Lead satın alındı" bildirimi.
- 2: Bakiye B − N; tek "Lead satın alma" hareketi.
- 3: Kartın düğmesi "Bunu aldın"a döner ya da ikinci onay mevcut satın almayı gösterir; kredi ikinci kez düşmez. Sunucu "zaten alındı" derse "Bu lead'i zaten satın aldın".
- 4: Satın alma onayı değil satın alınan lead'in ayrıntısı ("Bu lead artık senin") açılır.

### TC-LEAD-009 · "Tek başına al"

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Kurum yöneticisi · **İlgili risk:** #5
- **Ön koşul ve test verisi:** Havuza 24 saat içinde girmiş, henüz kimsenin almadığı bir lead (pencere havuza girişten 24 saat sonra ya da ilk satışta kapanır). Bakiye yeterli. 4. adım için aynı lead'i tek başına almak isteyen ikinci bir sağlayıcı (hekim hesabı).
- **Teknik:** Durum geçişi: pencere açık → tek başına alındı / pencere kapandı.
- **Otomasyon:** Engelli. Engel: test verisi (yeni lead); onay gerekli (kredi geri alınamaz şekilde düşer); erişilebilirlik düzeltmesi (pencere alttan açılır).

**Adımlar**
1. Kartta "Tek başına al" düğmesine ve altındaki süreye bak.
2. "Tek başına al"a dokun; pencereyi incele.
3. "Onayla ve hastaya ulaş"a dokun.
4. Hekim hesabıyla aynı lead'in kartına bak.
5. Penceresi kapanmış (24 saati geçmiş ya da bir kez satılmış) başka bir lead'e bak.

**Beklenen sonuç**
- 1: Düğmede şimşek simgesi ve kredi rozeti; altında "Başka kimse alamaz · {{n}} saat kaldı" (bir saatten azsa "{{n}} dk kaldı").
- 2: Başlık "Tek başına al"; "Bu lead'i tek başına al", hizmet ve rota; "Sadece sen" / "Bu lead'i başka hiçbir sağlayıcı alamaz.", "İletişim bilgileri hemen açılır" / "Ad, telefon ve WhatsApp onaydan hemen sonra görünür."; "Ücret" ve "İşlem sonrası bakiye". Bakiye yetmiyorsa "{{n}} kredi eksik" ve "Kredi al".
- 3: "Lead satın alındı"; ayrıntıda "Tek başına alındı · {{n}} kredi". Bakiye ücret kadar azalır (önce aylık hak, kalanı cüzdandan).
- 4: Kartta "Tek başına alındı" etiketi ve "Başka bir sağlayıcı tek başına aldı"; satın alma düğmesi yoktur.
- 5: "Tek başına al" düğmesi görünmez; pencere eski bir görünümden açıldıysa "Tek başına alma süresi doldu; paylaşımlı alabilirsin."

### TC-LEAD-010 · Alınamayan lead durumları ve iade edilen lead

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Kurum yöneticisi · **İlgili risk:** #5
- **Ön koşul ve test verisi:** Havuzda şu durumlarda lead'ler: kontenjanı dolmuş; hizmeti kurumun hizmetleri dışında ya da fiyatı tanımsız; önce öncelikli paketlere açık; bu hesabın satın alıp iadesi onaylanmış lead.
- **Teknik:** Karar tablosu: durum → kart etiketi, düğme, onay penceresi notu.
- **Otomasyon:** Engelli. Engel: test verisi (her durumdan lead).

**Adımlar**
1. Kontenjanı dolmuş lead'in kartına bak, kartı aç.
2. Hizmet uyumsuz ya da fiyatı tanımsız lead'in "Hastaya ulaş"ına dokun.
3. Öncelik penceresindeki lead'in "Hastaya ulaş"ına dokun.
4. İade edilmiş lead'in kartına bak; "Aldıklarım"da satırına dokun.

**Beklenen sonuç**
- 1: Kartta "Kapandı · {{satılan}}/{{toplam}} satıldı", satın alma düğmesi yok; ayrıntıda "Bu lead'in tüm satın alma hakları doldu."
- 2: Onay penceresinde tutar satırları yok (fiyat tanımsızsa) ve uyarı notu: "Bu lead'in hizmeti sunduğun hizmetler arasında değil" ya da "Bu lead için fiyat henüz tanımlanmamış"; düğme pasiftir. Kodu tanınmayan engelde "Bu lead satın alıma uygun değil".
- 3: "Bu lead önce öncelikli paketlere açık; kısa süre sonra sana da açılacak"; satın alma yapılmaz.
- 4: Kart soluk ve dokunulamaz, "Erişim kapalı" etiketi. Ayrıntıda "İade edildi — bu lead için iletişim kapalı."; ad ve telefon görünmez.

### TC-LEAD-011 · Satın alınan lead ile iletişim

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Kurum yöneticisi, hekim · **İlgili risk:** #5, #8
- **Ön koşul ve test verisi:** İki satın alınmış lead: hastanın MediFinder hesabı olan ve hesapsız (yalnız telefon). "Ara" ve "WhatsApp'tan yaz"a dokunulmaz; SMS gönderilmez.
- **Teknik:** Denklik sınıfları: hesaplı hasta (uygulama içi mesaj), hesapsız hasta (SMS).
- **Otomasyon:** Engelli. Engel: test verisi (iki tür satın alınmış lead); erişilebilirlik düzeltmesi (ayrıntı alttan açılan pencerede).

**Adımlar**
1. Hesaplı hastanın kartında "Hastaya yaz"a dokun.
2. Geri dön; aynı lead'in "Detay"ına dokun; alt kısma ve hastanın adına bak.
3. Hesapsız hastanın kartında "Mesaj gönder"e dokun; açılan Mesajlar uygulamasındaki metne bak, göndermeden geri dön.
4. Hesapsız hastanın ayrıntısını aç.

**Beklenen sonuç**
- 1: Hastayla sohbet ekranı açılır (talebe bağlı).
- 2: Altta "Hastaya yaz" ve "Mesajın hastaya MediFinder üzerinden iletilir."; ada dokununca hastanın profili açılır.
- 3: Düğmede dış bağlantı oku; cihazın Mesajlar uygulaması lead'in numarasıyla açılır, metin "Merhaba, {{hizmet}} için MediFinder üzerinden oluşturduğunuz talebi aldım. …" ile başlar. Mesajlar açılamazsa "Mesajlar uygulaması açılamadı."; numara yoksa "Bu lead için telefon numarası yok."
- 4: Altta "Mesaj gönder" ve "SMS olarak telefonunun Mesajlar uygulamasından gönderilir."; uygulamaya dönünce ayrıntı açık kalır.

### TC-LEAD-012 · Gelen konsültasyonlar: onayla, reddet, yanıtla ve ziyaret onayı

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Kurum yöneticisi, hekim, hasta · **İlgili risk:** #5, #14
- **Ön koşul ve test verisi:** Kurum yöneticisine (ya da hekime) hasta hesabından gelmiş üç bekleyen doğrudan konsültasyon. Ziyaret adımı için onaylanmış bir konsültasyon. Durum değişikliği hastaya görünür.
- **Teknik:** Durum geçişi: beklemede → onaylandı / reddedildi; onaylı → ziyaret (bir taraf) → ziyaret (iki taraf).
- **Otomasyon:** Engelli. Engel: test verisi (gelen konsültasyonlar); onay gerekli (hastanın göreceği durum değişir); erişilebilirlik düzeltmesi (red onayı ve ayrıntı alttan açılır).

**Adımlar**
1. İşletmem > "Konsültasyonlar"; çiplere bak.
2. Birinci talepte "Onayla"ya dokun.
3. İkinci talepte "Reddet"e dokun; pencerede "Reddet"e dokun.
4. Üçüncü talepte (beklemede) "Yanıtla"ya dokun.
5. Onaylı bir talebin kartına dokun; ayrıntıda "Hasta geldi"ye dokun.
6. Hasta hesabıyla aynı talepte ziyareti onayla; kurum hesabıyla ayrıntıyı yeniden aç.
7. Ağ kapalıyken bir kartın ayrıntısını açmayı dene.

**Beklenen sonuç**
- 1: Başlık "Konsültasyonlar"; çipler "Tümü (n)", "Yeni (n)", "Yanıtlandı (n)", "Satın alınan (n)". Talep yoksa boş durum.
- 2: "Konsültasyon onaylandı" ve "Talep onaylanan konsültasyonlarınıza taşındı."; kartın durumu "Onaylandı".
- 3: Pencere: "Talep reddedilsin mi?", "Hasta talebi reddedilmiş olarak görecek. Daha sonra yine onaylayabilirsiniz.", "Reddet" ve "Vazgeç". Onaydan sonra "Talep reddedildi" ve "Konsültasyon reddedildi olarak işaretlendi." Değiştirilemeyen talepte "Bu talep artık değiştirilemez."
- 4: Talep sessizce onaylanır (bildirim çıkmaz) ve hastayla sohbet ekranı açılır; geri dönünce kart "Onaylandı". Hesapsız (misafir) talepte "Yanıtla" pasiftir.
- 5: "Konsültasyon Detayı"nda "Konsültasyon #{{no}}"; "Hasta geldi"den sonra "Ziyaret onayı kaydedildi" ve "Karşı tarafın ziyaret onayı bekleniyor."
- 6: Ayrıntıda "Ziyaret iki taraflı doğrulandı".
- 7: Ayrıntıda hata ve "Tekrar dene" görünmeli. Olası hata: ayrıntı isteği hata verirse pencere sonsuza dek dönen gösterge gösteriyor (`src/app/screens/you/business/sheets/ConsultationDetailSheet.tsx` 101 ve 229–230; `isError` okunmuyor, `docs/app-map.md` §2.13'te de doğrulanmalı olarak kayıtlı).
