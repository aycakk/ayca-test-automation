# Roller, yetkiler, profesyonel başvuru ve ekip

Kimlik öneki: `TC-ROL`. Misafir korumaları, rol × işlem kuralları, kimlik değiştirme, kurum üyesi modu, profesyonel sayfa başvurusu ve sahiplenme, ekip daveti ve üyelik. Okuma kuralları: `README.md`.

## Senaryo listesi

| Kimlik | Başlık | Öncelik | Otomasyon |
|---|---|---|---|
| TC-ROL-001 | Başvurularım: başvurunun gerçek durumu ve reddedilen başvurunun nedeni | P1 | engelli: test hesabı, test verisi |
| TC-ROL-002 | Sayfa başvurusunda hizmet önerileri kategoriye göre, hizmet listesi uzmanlığa göre gruplu | P1 | kısmen (Android) |
| TC-ROL-003 | Rol × yüzey: hasta, hekim ve kurum yöneticisinde Sen panosu ve İşletmem | P1 | kısmen: test hesabı |
| TC-ROL-004 | Kurum üyesi modu: yönetim işlemleri "Bu işlem için yetkin yok" uyarısı verir | P1 | engelli: test hesabı |
| TC-ROL-005 | Kimlik değiştirme: hesap menüsünden ve Sen sekmesinden hasta ↔ kurumsal profil | P1 | yazılabilir |
| TC-ROL-006 | Misafir × işlem: giriş isteyen işlemler giriş penceresini açar | P1 | yazılabilir |
| TC-ROL-007 | Sahiplenme formu: kurumsal e-posta ve belge doğrulamaları | P1 | yazılabilir |
| TC-ROL-008 | Zaten yönetilen sayfayı yeniden sahiplenmek: "Bu sayfayla zaten ilişkilisin" | P2 | engelli: onay gerekli, e-posta kodu |
| TC-ROL-009 | Ekip ekranı ve üye davet etme (göndermeden): koltuk kartı, filtreler, uzman arama | P1 | yazılabilir |
| TC-ROL-010 | Ekip daveti uçtan uca: yönetici davet eder, hekim kabul eder, yönetici çıkarır | P1 | engelli: onay gerekli |
| TC-ROL-011 | Ekip davet bağlantısı: geçersiz bağlantı, misafir ve oturumlu kullanıcı | P2 | yazılabilir (1–3) |
| TC-ROL-012 | İşletmem > "Takvimim": DoctorCalendar paneline geçiş | P1 | yazılabilir |
| TC-ROL-013 | Hekim ve klinik Sen panosunda "Randevular" bölümü ve "Randevular" ekranı | P1 | engelli: test verisi |

**Ortak ön koşullar**
- Test ortamı (apiv3): kullanımdaki test paketi. Emülatör `MF_QA_Pixel` (Türkçe).
- Başvurunun durumu (bekliyor, bilgi istendi, reddedildi) ekibin panelinden ilerletilir; tester kendisi değiştiremez.
- Rol hesapları panelin Hesaplar sayfasından gelir: hasta, hekim, kurum yöneticisi. Kurum üyesi (yöneticinin kurumuna davetle katılmış hekim) hesabı ve aynı rolden ikinci hesap yoktur; kurum üyesi isteyen adımlar "test hesabı" engelini taşır. TC-ROL-010 koşulursa hekim hesabı geçici olarak yöneticinin kurumuna üye olur; TC-ROL-004 o arada koşulabilir, sonra üyelik kaldırılır.
- Kurum yöneticisi hesabı kurum kimliğiyle değil hasta ("bireysel profil") kimliğiyle açılabilir; kurum ekranları için önce hesap menüsünden kurumsal profile geçilir (TC-ROL-005).
- Planlar, koltuk sayısı ve kredi sunucudan gelir; senaryolar belirli bir plan adı beklemez (doğrulanmalı: yöneticinin kurumu hangi planda).

### TC-ROL-001 · Başvurularım: başvurunun gerçek durumu ve reddedilen başvurunun nedeni

- **Durum:** Taslak (1.6.6 (40), `9ad24e77`): koddan yazıldı, ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Hasta · **İlgili risk:** #10
- **Sürüm:** 1.6.6 (40) ve sonrası (`9ad24e77`): durum rozeti ve reddedilen başvuru kartı bu sürümde geldi (MF-5404); önceki pakette rozet hep "Beklemede" yazıyor, reddedilen başvuru listeden kayboluyordu.
- **Ön koşul ve test verisi:** Kurum sayfası başvurusu yapmış bir hasta hesabı. Başvurulardan biri bekliyor, biri "bilgi istendi" durumunda, biri ret nedeniyle reddedilmiş (ekip panelden ayarlar).
- **Teknik:** Durum geçişi: bekliyor → bilgi istendi → reddedildi; karar tablosu: durum × rozet.
- **Otomasyon:** Engelli. Engel: test hesabı (başvurusu olan hesap yok); test verisi (başvuru durumlarını panelden ilerletme).

**Adımlar**
1. "Başvurularım" ekranını aç (doğrulanmalı: Sen sekmesindeki ya da kimlik menüsündeki giriş).
2. Kartlardaki durum rozetlerine bak.
3. Ekip bir başvuruyu panelden reddederken uygulamada başka bir ekrana geç, sonra "Başvurularım"a geri dön.
4. Hiç başvurusu olmayan bir hesapla ekranı aç.
5. İnterneti kapatıp ekranı aç (doğrulanmalı).

**Beklenen sonuç**
- 1: Başlık "Başvurularım".
- 2: Bekleyen başvuruda "Beklemede" (sarı), bilgi istenende "Bilgi istendi" (mavi), reddedilende "Reddedildi" (kırmızı) rozeti. Reddedilen kartın altında "Ret nedeni: {{not}}"; ekip not yazmadıysa bu satır görünmez. Kartta kurum adı ve şehir/ülke yazar.
- 3: Ekrana her dönüşte durum tazelenir; karara bağlanan başvuru "Beklemede" kalmaz.
- 4: "Bekleyen başvuru yok."
- 5: Hata görünümü ve "Tekrar dene" çıkar. Olası hata: reddedilen başvurular yüklenemezse bekleyen başvurular da hata görünümünün arkasında kalıyor (`MyApplicationsScreen.tsx`: `isError` yalnız ret listesine bağlı). Bekleyen başvurular görünmeliydi.

### TC-ROL-002 · Sayfa başvurusunda hizmet önerileri kategoriye göre, hizmet listesi uzmanlığa göre gruplu

- **Durum:** Taslak (1.6.6 (40), `9ad24e77`): koddan yazıldı, ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Hasta · **İlgili risk:** #10
- **Sürüm:** 1.6.6 (40) ve sonrası (`9ad24e77`): kategoriye göre hizmet önerisi ve uzmanlık başlıklı hizmet listesi bu sürümde geldi (MF-5356).
- **Ön koşul ve test verisi:** Oturumlu hesap, kurum sayfası başvurusu başlatılmış ve "Hangi alanlarda hizmet veriyorsun?" ekranına gelinmiş (Sen başlığındaki profil menüsü > "Profesyonel profil ekle" > "Şimdi ekleyin." > "Klinik / poliklinik" > "Sayfanın temel bilgileri" > "Devam et"). "Sayfanın temel bilgileri"ndeki "Devam et" hesabın kendi konumunu ve web sitesini değiştirir (BUG-006): formda hesabın "Hesap bilgileri"ndeki ülke ve şehrini seç, web sitesini boş bırak. Başvuru gönderilmez (son adım "Gönder"e dokunulmaz).
- **Teknik:** Denklik sınıfları: kategori seçilmemiş, önerisi olan kategori, önerisi boş kategori; hata tahmini: kaydırma seçimi.
- **Otomasyon:** Kısmen: `maestro/flows/roles/page-application-services.yaml` (1–5), yalnız Android; başvuru gönderilmez, formda hesabın kendi konumu seçilir ve sonunda "Hesap bilgileri"nde değişmediği kontrol edilir. 5. adımdaki küçük harfli "implant" araması `maestro/flows/roles/service-search-turkish-i.yaml`, `known-bug` etiketiyle: BUG-005 düzelene kadar kalır. Elle kalan: önerisi boş kategori (2), 6. adım. Engel: erişilebilirlik düzeltmesi (iOS'ta hizmet penceresinin içi görünmüyor); test verisi (önerisi boş bir kategori bilinmiyor, 6. adım için bekleyen bir sayfa başvurusu gerekir, göndermek onay ister).

**Adımlar**
1. Kategori seçmeden "Sunduğunuz hizmetler" çiplerine bak.
2. "Birincil kategori"de bir kategori seç (ör. diş kliniği); hizmet çiplerine yeniden bak. Bir ikincil kategori ekle; yine bak.
3. Bir öneri çipine dokun; çiplere bak.
4. Hizmet çiplerinin sonundaki "＋ Hizmetimi ekleyin" ile "Hizmetlerinizi seçin" penceresini aç (kategorilerin yanındaki "Ara…" kategori listesini açar); listeyi kaydırarak başlıklara bak. Pencerede hızlıca kaydır.
5. "Hizmet ara"ya bir hizmet adı yaz (ör. "Lazer"); sonra küçük harfle "implant" yaz.
6. Aynı ekranı ayarlardaki işletme türü düzenleyicisinden (bekleyen başvuru önizlemesi) aç (doğrulanmalı).

**Beklenen sonuç**
- 1: Popüler hizmetler önerilir (katalogda `is_popular` olanlar; test sunucusunda ör. "Bariatrik ve Metabolik Cerrahi", "Genel Kontrol").
- 2: Çipler birincil kategorinin önerilerine döner, tekrar eden çip olmaz (test sunucusunda "Diş Kliniği": "Diş İmplantları", "Estetik Diş Hekimliği", "Genel Diş Tedavileri", "Diş Beyazlatma (Bleaching)", "Gülüş Tasarımı (Hollywood Smile)"). İkincil kategorinin önerileri havuzda birincilinkilerin arkasına eklenir: birincilin önerileri beş çipi dolduruyorsa ikincil kategori eklenince çipler değişmez. Kategorilerin önerisi yoksa popüler hizmetler kalır.
- 3: Seçilen hizmet seçili olarak çiplerin başına geçer; diğer öneriler yerinde kalır ve çip sayısı beş kalır (seçilen hizmet zaten çiplerde olduğu için yerine yeni öneri gelmez).
- 4: Hizmetler uzmanlık başlıkları altında, başlıklar alfabetik; uzmanlığı olmayanlar en sonda "Diğer" başlığında (ör. "Medikal" aramasında "Medikal Estetik"ten sonra). Pencereyi açarken seçili olanlar başlıksız, işaretli olarak en üstte. Hızlı kaydırma hiçbir hizmeti seçmez (TC-ARAMA-002).
- 5: Eşleşen hizmetler kendi başlıklarıyla görünür ("Lazer": "Dermatoloji" altında üç hizmet, "Göz Hastalıkları" altında "Lazer Göz Ameliyatı"); boş kalan başlık çizilmez. "implant" de "Ağız, Diş ve Çene Cerrahisi" altında "Diş İmplantları"nı bulur. Bilinen hata (BUG-005): "İ" ile yazılan hizmetler küçük "i" ile bulunmuyor, "implant" yazınca "Öğe bulunamadı" çıkıyor.
- 6: Aynı gruplama ve öneriler.

### TC-ROL-003 · Rol × yüzey: hasta, hekim ve kurum yöneticisinde Sen panosu ve İşletmem

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Hasta, hekim, kurum yöneticisi · **İlgili risk:** #4, #5
- **Ön koşul ve test verisi:** Hesaplar sayfasındaki hasta, hekim ve kurum yöneticisi hesapları. Kurum yöneticisinde kurumsal profil seçili (TC-ROL-005). Yalnız okunur; hiçbir satırın açtığı ekranda işlem yapılmaz.
- **Teknik:** Karar tablosu: rol × yüzey (aşağıda).
- **Otomasyon:** Kısmen: `maestro/flows/roles/you-business-patient-practitioner.yaml` (1, 2, 4, 5: hasta ve hekim; Atlas bildiriminin yalnız alt metni, başlığı BUG-013); kurum yöneticisinin kısmı `maestro/flows/roles/you-business-provider-admin.yaml` olarak yazıldı, henüz geçmedi. Engel: test hesabı (kurum yöneticisi hesabıyla giriş "E-posta/Kullanıcı Adı veya şifre hatalı." diyor).

**Adımlar**
1. Hasta hesabıyla giriş yap ve "Sen" sekmesini aç; hızlı bağlantılara, üst özete ve bölümlere bak. Başlıktaki profil menüsüne ve Ana Sayfa'daki kimlik çipinin menüsüne bak.
2. Hekim hesabıyla giriş yap; "Sen"e bak, sonra "İşletmem"e dokun ve satırları oku.
3. Kurum yöneticisi hesabıyla giriş yap, kurumsal profile geç; "Sen"e bak, sonra "İşletmem"e dokun ve satırları oku.
4. Hekimde ve kurumda "Gelişmiş özellikler"deki "Web siteleri", "Reklamlar", "Öne Çık" ve "Atlas Makaleleri" satırlarına dokun.
5. Hekimde ve kurumda "Genel özellikler"de "Ekip" ya da "Gelen davetler" satırına dokun; geri dön.

**Beklenen sonuç**
- 1: Hastada "İşletmem" yoktur; hızlı bağlantılar "Sağlığım" ve "Gönderilerim". Bölümler "Konsültasyonlar", "İlaçlar", "Randevular" ("Dokümanlar" uygulamada gizli). Plan, kredi ve lead özeti yoktur. "Sen"e uzun basmak pencere açmaz (tek kimlik); Ana Sayfa'daki kimlik çipinin menüsünde "Profil değiştir" yalnız hastanın kendi satırını ve "Profil ekle"yi gösterir. Hiçbir menü hastayı profesyonel bir ekrana götürmez; yalnız "Profesyonel profil ekle" / "Profil ekle" başvuru akışını açar.
- 2–3: Aşağıdaki tablo.
- 4: "Web siteleri", "Reklamlar", "Öne Çık" "Yakında" rozetli ve soluk; dokunmak bir şey yapmaz. "Atlas Makaleleri" "Pro" rozetli ve ↗ işaretli; dokununca "yakında" bilgisi çıkar. Bilinen hata (BUG-013): bilginin başlığı "Kredi satın alma çok yakında" (`you/business/index.tsx`: Atlas satırı kredi metnini kullanan ortak "yakında" bildirimine düşüyor); Atlas'a uygun bir metin görünmeli.
- 5: Kurumda "Ekip" ekranı (TC-ROL-009), hekimde "Bekleyen istekler" ekranı açılır.

| Yüzey | Hasta | Hekim | Kurum yöneticisi |
|---|---|---|---|
| Sen: hızlı bağlantılar | "Sağlığım", "Gönderilerim" | "İşletmem", "Sağlığım" | "İşletmem", "Gönderilerim" |
| Sen: üst özet | Profil eksikse "Profilini tamamla" ve "%{{n}}" | "Aktif plan", "M kredi"; bekleyen davet varsa "Bekleyen davet" | "Aktif plan", "M kredi", "Lead" |
| Sen: bölümler | "Konsültasyonlar", "Dokümanlar", "İlaçlar", "Randevular" | "Son leadler", "Konsültasyonlar", "Ülkeye göre ziyaretçiler", "Atlas: En çok okunan" | Hekimle aynı; ziyaretçi verisi kurumunkidir |
| İşletmem başlığı | Yok | "İşletmem" | "İşletmem" |
| "Genel özellikler" | — | "Gönderilerim", "Lead havuzu", "Konsültasyonlar", "Açık sorular", "Mesajlar", "Medya", "Değerlendirmeler", "Gelen davetler", "Kaydedilenler" | "Lead havuzu", "Konsültasyonlar", "Açık sorular", "Mesajlar", "Medya", "Değerlendirmeler", "Ekip", "Kaydedilenler" |
| "Gelişmiş özellikler" | — | "Abonelikler", "Listeler", "Faturalama" ↗, "Atlas Makaleleri" (Pro), "Web siteleri", "Reklamlar", "Öne Çık" (Yakında) | Hekimle aynı |

### TC-ROL-004 · Kurum üyesi modu: yönetim işlemleri "Bu işlem için yetkin yok" uyarısı verir

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Kurum üyesi · **İlgili risk:** #4
- **Ön koşul ve test verisi:** Bir kuruma davetle katılmış hekim hesabı (kurum üyesi); kurumsal profil seçili ("üye · hekim profili"). TC-ROL-010'un 4. adımından sonra hekim hesabıyla kurulabilir. Yalnız dokunulur; uyarı çıkmazsa açılan ekranda işlem yapılmaz.
- **Teknik:** Karar tablosu: işlem × sonuç (açılır / uyarı).
- **Otomasyon:** Engelli. Engel: test hesabı (kurum üyesi hesabı yok, hekim hesabını yöneticinin ekibine katmak onay gerektirir).

**Adımlar**
1. Kurum üyesi hesabıyla kurumsal profile geç; "Sen"deki "Aktif plan", "M kredi" ve "Lead" kutucuklarına sırayla dokun.
2. "İşletmem"de plan kartındaki "Planı yönet"e dokun.
3. "Lead havuzu", "Konsültasyonlar", "Mesajlar", "Abonelikler", "Listeler", "Faturalama" satırlarına sırayla dokun.
4. "Medya", "Değerlendirmeler", "Ekip", "Kaydedilenler", "Açık sorular" satırlarına sırayla dokun; her birinden geri dön.
5. "Medya" ekranında yükleme düğmesine ve bir görselin silme işlemine dokun.
6. "Ekip" ekranında "Üye davet et", "Üyeleri yönet" ve başka bir üyenin satır menüsüne dokun; bir üyeye uzun bas.
7. "Ekip" listesinde kendi satırının menüsüne bak (doğrulanmalı: "kurumdan ayrıl" seçeneği); işlem yapma.

**Beklenen sonuç**
- 1–3: Hiçbiri açılmaz; her dokunuşta alttan "Bu işlem için yetkin yok" ve "Bu işlemi yalnız kurum yöneticisi yapabilir." uyarısı çıkar.
- 4: Ekranlar açılır (görüntüleme serbest); kurumun yorumları ve galerisi görünür. "Açık sorular"da 403 hatası ya da boş ekran görülmemeli (app-map §8: üye modunda kurum adına istek, doğrulanmalı).
- 5: Yükleme ve silme yerine aynı uyarı çıkar.
- 6: Hepsinde aynı uyarı; seçim modu açılmaz, çıkarma penceresi gelmez.
- 7: Kendi satırı uyarısızdır (sunucu kendini çıkarmaya izin verir).

### TC-ROL-005 · Kimlik değiştirme: hesap menüsünden ve Sen sekmesinden hasta ↔ kurumsal profil

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Kurum yöneticisi, hekim · **İlgili risk:** #4, #6
- **Ön koşul ve test verisi:** Kurum yöneticisi hesabı (bireysel ve kurumsal profil). Hekim hesabı (bireysel ve hekim profili).
- **Teknik:** Durum geçişi: bireysel → kurumsal → bireysel; uygulama kapanıp açılır.
- **Otomasyon:** Yazılabilir: kurum yöneticisi ve hekim hesaplarıyla, yalnız Android (hesap menüsü ve kimlik penceresi alttan açılır). Engel: erişilebilirlik düzeltmesi (iOS'ta pencerelerin içi görünmüyor).

**Adımlar**
1. Kurum yöneticisi hesabıyla giriş yap; Ana Sayfa'daki kimlik çipine dokun.
2. "Profil değiştir"e dokun; listeye ve alt nota bak.
3. Kurumsal profile dokun.
4. "Sen" sekmesine geç; "Mesajlar" sekmesine bak.
5. Uygulamayı kapatıp aç.
6. "Sen" sekmesine uzun bas; açılan pencereden bireysel profile geç.
7. Aynı pencerede zaten seçili olan profile dokun.
8. Hekim hesabıyla 1–3. adımları hekim profiliyle tekrarla.

**Beklenen sonuç**
- 1: "Hesabım" menüsü: "Profil değiştir" ("Hasta / Hekim / Kurumsal profil"), "Ayarlar" ("Dil, bildirimler, gizlilik"), "Yardım ve destek", "Çıkış yap".
- 2: Hesabın profilleri listelenir, seçili olan işaretlidir; altta "Profil ekle" ve "Aynı hesaba bağlı profiller arasında geçiş yapabilirsin; mesajlar ve teklifler her profilde ayrı tutulur."
- 3: Kısa süre "Kurumsal profile geçiliyor…" ve "Teklifler ve mesajlar yükleniyor" görünür; menü kapanır, kimlik çipi kurumun adını ve görselini gösterir. Topluluk akışı yeniden yüklenir.
- 4: "Sen" kurum panosunu gösterir (TC-ROL-003). "Mesajlar" kurumun gelen kutusudur; bireysel profilin sohbetleri burada görünmez.
- 5: Kurumsal profil seçili açılır.
- 6: "Profil değiştir" penceresi ("Yönetmek istediğin profili seç"); profillerin altında "bireysel profil" / "profesyonel profil" (rol etiketiyle, ör. "yönetici profili"). Seçince Sen hasta panosuna döner.
- 7: Pencere kapanır, kimlik değişmez.
- 8: "Hekim profiline geçiliyor…"; Sen hekim panosunu gösterir. Hekim kartı onaylı değilse hekim profili seçilse de kimlik bireysele çekilir (`useIdentitySwitcher.ts`, doğrulanmalı). İncelemedeki bir profil listede "Doğrulama bekleniyor" diye görünür ve dokununca "Başvurularım" açılır (TC-ROL-001).

### TC-ROL-006 · Misafir × işlem: giriş isteyen işlemler giriş penceresini açar

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Misafir · **İlgili risk:** #2, #4
- **Ön koşul ve test verisi:** Temiz başlangıç, misafir olarak devam edildi. Aramada ilk görünen bir hekim ve bir klinik profili. Hiçbir pencerede giriş yapılmaz; her adımda pencere aşağı kaydırılarak kapatılır.
- **Teknik:** Karar tablosu: misafir × işlem (aşağıda).
- **Otomasyon:** Yazılabilir: misafir; yalnız okur. Mesajlar kısayolu ayrıca otomatik (TC-ANASAYFA-006).

**Adımlar**
1. Alttaki "Sen" sekmesine, sonra "Mesajlar" sekmesine dokun.
2. Bir hekim profilini aç; "Takip et"e ve mesaj düğmesine dokun.
3. Bir klinik profilinde "Bu kliniği siz mi yönetiyorsunuz?" şeridindeki "Sahiplen"e dokun (şerit yalnız sahipsiz kayıtlarda görünür).
4. Profil kartındaki "Konsültasyon"a, sonra "Genel bakış"taki bir hizmetin "Teklif al"ına dokun.
5. "Topluluk" sekmesinde "+" düğmesine dokun.
6. Ana Sayfa'da "Ücretsiz teklif al"a dokun.

**Beklenen sonuç**
- Her "Giriş" sonucunda alttan giriş penceresi açılır ("Medifinder'a Hoş Geldiniz", "E-posta veya kullanıcı adı"); kapatınca misafir aynı ekranda kalır ve işlem yapılmamıştır (ör. takip sayısı artmaz).

| Adım | İşlem | Misafirde beklenen |
|---|---|---|
| 1 | "Sen" sekmesi | Giriş |
| 1 | "Mesajlar" sekmesi | Giriş |
| 2 | Profilde "Takip et" | Giriş |
| 2 | Profilde mesaj gönderme | Giriş |
| 3 | "Sahiplen" şeridi | Giriş |
| 4 | Profil kartında "Konsültasyon" | Giriş |
| 4 | "Genel bakış"ta hizmet "Teklif al" | Konsültasyon formu açılır (misafire açık; kart düğmesiyle tutarsız, app-map §8) |
| 5 | Topluluk "+" | Giriş |
| 6 | "Ücretsiz teklif al" | Teklif formu açılır (misafire açık) |

### TC-ROL-007 · Sahiplenme formu: kurumsal e-posta ve belge doğrulamaları

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Hasta · **İlgili risk:** #10
- **Ön koşul ve test verisi:** Hasta hesabı. Aramada sahipsiz görünen bir klinik kaydı (ör. adının ilk iki harfi yazılınca çıkan ilk kurum). Başvuru gönderilmez: belge seçilmez, "Gönder"e yalnız eksik formla dokunulur.
- **Teknik:** Denklik sınıfları: e-posta boş, geçersiz, geçerli; belge yok.
- **Otomasyon:** Yazılabilir: hasta hesabıyla; belge seçilmediği için istek gitmez.

**Adımlar**
1. "Sen" başlığındaki profil menüsünden "Profesyonel profil ekle"ye dokun. "Sayfanı bulalım" ekranında aramaya tek harf yaz; sonra iki harf yaz.
2. Bir kaydı seçmeden "Devam et"e bak; sonra bir klinik kaydını seç ve "Devam et"e dokun.
3. Ekrana bak; hiçbir şey doldurmadan "Gönder"e dokun.
4. "Kurumsal e-posta"ya "info@" yaz ve "Gönder"e dokun.
5. Geçerli biçimde bir adres yaz (ör. ekibin kurumsal test adresi) ve "Gönder"e dokun.
6. "Geri"ye dokun.

**Beklenen sonuç**
- 1: "Sayfanı bulalım" ve "MediFinder'daki doktor ve kuruluş kayıtlarında arama yap. …". Tek harfte arama yapılmaz; iki harften sonra kayıtlar listelenir. Altta "Profil/kurumunuzu bulamadınız mı?" ve "Şimdi ekleyin."
- 2: Seçim yokken "Devam et" pasif. Seçince "Sayfayı yönetme yetkini doğrula" ekranı açılır.
- 3: Alt başlık "Kurumsal e-posta ve belgeler yalnızca doğrulama ekibi tarafından görüntülenir ve profesyonel sayfanda yayımlanmaz." Belge alanı "Belgelerini yükle", ipucu "PDF, JPG veya PNG · en fazla 20 MB"; gerekli belgeler: "Bağımsız hekim" mesleki ruhsat veya diploma, "Klinik / hastane" faaliyet ruhsatı veya tabela belgesi, "Diğer kuruluşlar" ilgili faaliyet veya yetki belgesi. Altta "İnceleme genellikle 1–2 iş günü sürer". Gönderimde "Kurumsal e-posta adresini gir." ve "Yetkini gösteren bir belge yükle."; istek gitmez.
- 4: "Lütfen geçerli bir e-posta adresi gir." ve belge hatası.
- 5: E-posta hatası kalkar, belge hatası kalır; istek gitmez.
- 6: "Sayfanı bulalım"a dönülür; seçim korunur (doğrulanmalı).

### TC-ROL-008 · Zaten yönetilen sayfayı yeniden sahiplenmek: "Bu sayfayla zaten ilişkilisin"

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** Kurum yöneticisi · **İlgili risk:** #10
- **Ön koşul ve test verisi:** Kurum yöneticisi hesabı, bireysel profil seçili. Cihazda 20 MB'tan küçük bir test PDF'i. Kurumsal e-posta olarak ekibin kurumsal test posta kutusu.
- **Teknik:** Hata tahmini: kişinin zaten bağlı olduğu kaydı sahiplenmek; denklik sınıfları: zaten bağlı, bekleyen başvuru var.
- **Otomasyon:** Engelli. Engel: onay gerekli (belge sunucuya yüklenir ve sunucu kabul ederse başvuru açılır); e-posta kodu (sunucu kurumsal adrese kod isteyebilir).

**Adımlar**
1. "Profesyonel profil ekle" > "Sayfanı bulalım"da yöneticinin kendi kurumunu ara ve seç; "Devam et".
2. Kurumsal e-postayı yaz, test PDF'ini seç ve "Gönder"e dokun.
3. Açılan ekranda "Hesabıma git"e dokun.
4. (Bekleyen başvurusu olan bir hesapla) aynı kaydı yeniden sahiplenmeyi dene.

**Beklenen sonuç**
- 2: Düğme önce "Belge yükleniyor...", sonra "Gönderiliyor..."; ardından "Bu sayfayla zaten ilişkilisin" ekranı ve "Hesabın {{kurum}} ile zaten bağlı; sahiplenecek bir şey yok. Sayfayı hesabından yönetebilirsin." Yeni başvuru oluşmaz.
- 3: Hesabın ana ekranına dönülür.
- 4: "Bu sayfa için bekleyen bir başvurun zaten var. İnceleme bitince haber vereceğiz." (alanın altında ya da bildirimde; doğrulanmalı).

### TC-ROL-009 · Ekip ekranı ve üye davet etme (göndermeden): koltuk kartı, filtreler, uzman arama

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Kurum yöneticisi · **İlgili risk:** #4, #5
- **Ön koşul ve test verisi:** Kurum yöneticisi hesabı, kurumsal profil seçili. Hekim hesabının adı (aramada bulmak için). Davet gönderilmez.
- **Teknik:** Ekran denetimi; denklik sınıfları: arama boş, sonuç yok, sonuç var, zaten ekipte ya da davetli.
- **Otomasyon:** Yazılabilir: kurum yöneticisi hesabıyla; "Davet gönder"e dokunulmaz.

**Adımlar**
1. "Sen" > "İşletmem" > "Ekip"i aç.
2. "Tümü", "Aktif", "Davetli" filtrelerine dokun; "İsim veya e-posta ara" alanına eşleşmeyen bir ad yaz.
3. "Üye davet et"e dokun.
4. Arama alanına anlamsız bir metin yaz; sonra hekim hesabının adını yaz.
5. Bir sonuca dokun; tekrar dokun. Zaten ekipte ya da davetli bir hekime dokun.
6. Geri dön.

**Beklenen sonuç**
- 1: Başlık "Ekip". Özet kartında "Ekip", "{{n}} üye", "/ {{n}} koltuk" ve "{{n}} koltuk boş" ya da "{{n}} koltuk dolu"; "Üye davet et" ve "Üyeleri yönet". Ekip boşsa "Takımda henüz kimse yok" ve "Talepleri ve konsültasyonları birlikte yönetmek için meslektaşlarınızı davet edin." (plan biliniyorsa "{{plan}} paketiniz {{n}} koltuk içeriyor. …").
- 2: Filtreler sayılarıyla: "Tümü (n)", "Aktif (n)", "Davetli (n)"; liste süzülür. Eşleşme yoksa "Ekibinizde eşleşme bulunamadı."
- 3: "Üye ekle" ekranı; arama alanı "Uzmanlarda ara", altında "Ekibinize davet etmek için uzman arayın." "Davet gönder" seçim yokken pasif. Koltuklar doluysa üstte "{{n}} koltuğun tamamı dolu. Yeni üye davet etmek için planını yükselt." ve "Planı yükselt".
- 4: Anlamsız metinde "Uzman bulunamadı."; adla arayınca hekim listelenir.
- 5: İlk dokunuş seçer, ikincisi bırakır; seçimde "Davet gönder" etkinleşir. Ekipteki hekimde "Ekipte", davetlide "Davet bekliyor" etiketi; bunlar seçilemez.
- 6: Ekip ekranına dönülür; hiçbir davet gönderilmemiştir ("Davetli" sayısı değişmez).

### TC-ROL-010 · Ekip daveti uçtan uca: yönetici davet eder, hekim kabul eder, yönetici çıkarır

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Kurum yöneticisi, hekim · **İlgili risk:** #4, #5
- **Ön koşul ve test verisi:** Kurum yöneticisi ve hekim hesapları; yöneticinin kurumunda en az bir boş koltuk; hekim o kurumun ekibinde değil. Kabul edilen bağlantı profillerde herkese görünür; senaryonun sonunda üyelik kaldırılır.
- **Teknik:** Durum geçişi: davet yok → davet bekliyor → kabul edildi (üye) → çıkarıldı; ikinci yol: davet bekliyor → reddedildi.
- **Otomasyon:** Engelli. Engel: onay gerekli (ekip bağlantısı kurumun ve hekimin profilinde herkese görünür, davet bildirimi gider).

**Adımlar**
1. Yönetici: "Ekip" > "Üye davet et"te hekimi seç ve "Davet gönder"e dokun.
2. Yönetici: "Ekip"te "Davetli" filtresine bak; davetin satır menüsünü aç.
3. Hekim hesabıyla giriş yap; "Sen"e ve "İşletmem"e bak; "Gelen davetler"i aç.
4. "Kabul et"e dokun; hesap menüsünden "Profil değiştir"e bak.
5. Yönetici: "Ekip"te "Aktif" filtresine bak; hekimin satır menüsünden çıkarmayı seç ve onayla; 10 saniye bekle.
6. 1–3. adımları yeniden yapıp bu kez "Reddet"e dokun; yönetici "Davetli"de daveti ara.

**Beklenen sonuç**
- 1: "Davet gönderildi" ve "Uzman kabul ettiğinde ekibinize katılacak."; seçim temizlenir.
- 2: Davet "Davet bekliyor" ve "az önce gönderildi"; menüde "Daveti yeniden gönder", "Davet linkini kopyala", "Daveti iptal et" ve "Davet iptal edildiğinde koltuk anında boşa çıkar." 10 dakika içinde yeniden göndermek sunucuda reddedilir (429, doğrulanmalı: görünen metin).
- 3: Sen'de "Bekleyen davet" kutucuğu sayıyla; İşletmem'de bekleyen istek satırı. "Bekleyen istekler" ekranında açıklama ve "Ekip daveti" türlü satır, "Kabul et" / "Reddet".
- 4: "Ekibe katıldınız" ve "{{kurum}} ekibine eklendiniz."; satır listeden kalkar, liste boşsa "Bekleyen istek yok". Profil listesinde kurum "üye · hekim profili" olarak görünür (TC-ROL-004 bu durumda koşulabilir).
- 5: Hekim "Aktif" listededir, "Az önce eklendi". Çıkarma penceresi "Takımdan çıkarılsın mı?", üç madde ve "Takımdan çıkar". Onaydan sonra "{{ad}} takımdan çıkarıldı. 1 koltuk boşaldı." ve "Geri al · 10 sn" geri sayımı; süre bitince üye listeden kalkar (ekrandan çıkılsa da gider, doğrulanmalı).
- 6: Hekimde "Davet reddedildi"; yöneticide davet "Reddedildi" görünür ya da listeden kalkar (doğrulanmalı).

### TC-ROL-011 · Ekip davet bağlantısı: geçersiz bağlantı, misafir ve oturumlu kullanıcı

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** Misafir, hekim, kurum yöneticisi · **İlgili risk:** #4, #9
- **Ön koşul ve test verisi:** Geçersiz bağlantı `medifinder://team-invite/qa-gecersiz-token` (Android'de `adb shell am start -a android.intent.action.VIEW -d …`). 4–6. adımlar için yöneticinin "Ekip" ekranındaki "Davet linki" penceresinden üretilen geçerli bağlantı ("Kopyala"; link 7 gün geçerli, yeni link eskisini iptal eder).
- **Teknik:** Denklik sınıfları: geçersiz, süresi dolmuş, geçerli bağlantı; misafir, oturumlu, zaten ekipte; hata tahmini: koltuk dolu.
- **Otomasyon:** Yazılabilir: misafir ve hekim hesabıyla, 1–3 (geçersiz bağlantı; yalnız okur). Engel: onay gerekli (4–6: geçerli bağlantıyla katılmak ekibe üye ekler).

**Adımlar**
1. Misafirken geçersiz bağlantıyı aç.
2. Hekim hesabıyla girişliyken aynı bağlantıyı aç.
3. "Şimdi değil"e dokun (ekran açıksa).
4. Misafirken geçerli bağlantıyı aç ve "Katılmak için giriş yap"a dokun.
5. Hekim hesabıyla girişliyken geçerli bağlantıyı aç ve "Ekibe katıl"a dokun; sonra "Ana sayfaya git".
6. Aynı bağlantıyı yeniden aç ve "Ekibe katıl"a dokun. Yönetici "Davet linki" penceresinde "Linki iptal et"e dokunduktan sonra bağlantıyı yeniden aç.

**Beklenen sonuç**
- 1–2: "Ekip daveti" başlıklı hata görünümü ve "Bu davet linki geçerli değil." (sunucu `TEAM_INVITE_LINK_NOT_FOUND` kodunu dönerse; kodsuz 404'te sunucunun metni ya da "Katılınamadı. Lütfen tekrar dene." görünür, doğrulanmalı). Uygulama çökmez.
- 3: Açıldığı yere ya da ana sekmelere dönülür.
- 4: Önizleme: "Ekip daveti", "{{kurum}} seni ekibine davet etti.", "{{tarih}} tarihine kadar geçerli". Düğme "Katılmak için giriş yap"; dokununca giriş ekranına geçilir. Giriş sonrası bağlantı yeniden açılabilir (kendiliğinden sürdürülmez).
- 5: "{{kurum}} ekibine katıldın" bildirimi; düğme "Ana sayfaya git" olur ve ana sekmeleri açar.
- 6: "Zaten bu ekiptesin."; iptal edilen bağlantıda "Bu davet linkinin süresi dolmuş ya da iptal edilmiş." Koltuk doluysa "Bu ekipte boş koltuk kalmamış." Sonunda hekim ekipten çıkarılır (TC-ROL-010, 5. adım).

### TC-ROL-012 · İşletmem > "Takvimim": DoctorCalendar paneline geçiş

- **Durum:** Taslak (1.6.7 (250), `0942703b`): koddan yazıldı, ilk koşuda gözden geçirilecek.
- **Sürüm:** 1.6.7 (42) ve sonrası (`0942703b`): "Takvimim" satırı bu sürümde geldi.
- **Öncelik:** P1 · **Rol:** Hekim, kurum yöneticisi · **İlgili risk:** #4, #5
- **Ön koşul ve test verisi:** Hekim hesabı ve kurum yöneticisi hesabı (Hesaplar sayfası). Varsa DoctorCalendar hesabı olmayan bir kurum yöneticisi ve takvimi engelli (`blocked`) bir hekim (test verisi).
- **Teknik:** Karar tablosu: kimlik (hekim / hekim olmayan kurum yöneticisi) × takvim durumu (açık / engelli / hesap yok / sunucu hatası).
- **Otomasyon:** Yazılabilir: hekim ve kurum yöneticisi hesabıyla 1 ve 5 (satırın yeri, tek geçiş); dışarı açılan panel (2–3) ekran görüntüsünde kalır, 4 test verisi ister.

**Adımlar**
1. Hekim olarak İşletmem'i aç; "Genel özellikler"in ilk satırına bak.
2. "Takvimim"e dokun.
3. Kurum yöneticisi olarak 1–2'yi tekrarla.
4. Takvimi engelli hekimde ve DoctorCalendar hesabı olmayan kurum yöneticisinde "Takvimim"e dokun.
5. "Takvimim"e art arda iki kez hızlıca dokun.

**Beklenen sonuç**
- 1: "Genel özellikler" "Takvimim" ile başlar; satırda dış bağlantı oku (↗) vardır. Diğer satırlar ve sırası aynıdır (TC-ROL-003, TC-LEAD-001).
- 2: Uygulamadan çıkılır: DoctorCalendar uygulaması kuruluysa o, değilse tarayıcıda DoctorCalendar paneli açılır (takvim yoksa açılır). Uygulamaya dönünce İşletmem açık kalır.
- 3: Kurum yöneticisinde DoctorCalendar hesabına giriş sayfası açılır.
- 4: Engelli takvimde sunucunun nedeni ya da "Takviminiz şu an açılamıyor."; hesabı olmayan yöneticide "Henüz bir DoctorCalendar hesabınız yok."; sunucu hatasında "DoctorCalendar'a şu an ulaşılamıyor. Lütfen tekrar deneyin."; bağlantı açılamazsa "DoctorCalendar açılamadı.". Uygulamadan çıkılmaz.
- 5: Yalnız bir geçiş olur (istek sürerken ikinci dokunuş yok sayılır).

### TC-ROL-013 · Hekim ve klinik Sen panosunda "Randevular" bölümü ve "Randevular" ekranı

- **Durum:** Taslak (1.6.7 (256), `a93674e7`): koddan yazıldı, ilk koşuda gözden geçirilecek.
- **Sürüm:** 1.6.7 (43) ve sonrası (`453cb782`): Sen panosuna DoctorCalendar dolu saatlerini gösteren bölüm ve aylık "Randevular" ekranı geldi. TC-ROL-003'teki bölüm listesi ve `roles/you-business-patient-practitioner.yaml`'ın "Randevular" görünmez kontrolü bu yüzden güncellenmeli.
- **Öncelik:** P1 · **Rol:** Hekim, Kurum yöneticisi · **İlgili risk:** #13
- **Ön koşul ve test verisi:** DoctorCalendar takvimi bağlı ve önümüzdeki 30 günde dolu saati olan hekim hesabı; takvimi olmayan bir hekim; doktorları takvimli bir klinik.
- **Teknik:** Denklik sınıfları: takvim yok / takvim var dolu saat yok / dolu saat var; hekim / klinik.
- **Otomasyon:** Engelli. Engel: test verisi (DoctorCalendar takvimi dolu saati olan hekim ve klinik).

**Adımlar**
1. Takvimli hekimle giriş yap, Sen sekmesinde "Son leadler"in üstündeki "Randevular" bölümüne bak.
2. Bir karta, sonra geri dönüp "Tümünü gör"e dokun.
3. "Randevular" ekranında takvimdeki noktalı ve soluk günlere, seçili günün özetine bak; başka bir güne ve sonraki aya geç.
4. Başlıktaki "Takvimim"e dokun.
5. Takvimi olmayan hekimle Sen sekmesine bak.
6. Klinik kimliğiyle Sen sekmesine bak.

**Beklenen sonuç**
- 1: En çok 3 kart, her biri "Dolu saat", tarih ve saat aralığıyla (kurumun saat dilimine göre); hasta ya da hizmet bilgisi yok.
- 2: "Randevular" ekranı açılır; bugün seçilidir.
- 3: Nokta dolu saatli günde, soluk gün kapalı günde. Özet "{{boş}} boş · {{dolu}} dolu saat"; geçmiş gün "{{dolu}} dolu saat"; kapalı gün "Kapalı". Dolu saat yoksa "Dolu saat yok" / "Bu günde dolu saat bulunmuyor.".
- 4: DoctorCalendar açılır (TC-ROL-012 ile aynı).
- 5: "Yaklaşan dolu saat yok", "DoctorCalendar takviminizde dolan saatler burada görünür." ve "Takvimim" düğmesi; hata satırı değil (doğrulanmalı).
- 6: Kart başlıkları doktor adlarıdır.
