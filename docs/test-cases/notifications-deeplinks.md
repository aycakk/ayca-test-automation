# Bildirimler, derin bağlantılar ve gerçek cihaz kontrolleri

Kimlik öneki: `TC-BILDIRIM`. Gerçek cihaz isteyen kontroller: push bildirimleri ve dokununca açılan ekran, bildirimle kimlik değişimi, universal link (https bağlantılarının uygulamayı açması), ilk açılıştaki bildirim izni, eski sürümün üzerine güncelleme, bağlantı yok katmanı. Ayrıca uygulama içi "Bildirimler" sekmesi, soğuk açılışta bağlantı kuyruğu, misafirken bağlantılar, eski biçimli bildirimler ve zorunlu güncelleme kapısı. Okuma kuralları: `README.md`.

**Ortak ön koşullar**
- **Push yalnız TestFlight paketiyle denenir.** Simülatör test paketlerinde push (OneSignal) kapalıdır. TestFlight paketleri bugün canlıyla aynı push projesini kullanıyor (`docs/STATUS.md`); test bildirimleri yalnız test hesaplarına gönderilir.
- Test bildirimi göndermek için geliştirici desteği gerekir (olay anahtarı ve parametreleriyle). Bildirimdeki olay anahtarları ve hedefleri: `src/utils/notificationRouting.ts` (67 anahtar), `mf-mobile/docs/bildirim-event-katalogu.md`.
- Universal link denemeleri için bağlantılar telefondaki Notlar'a, Mail'e ya da Mesajlar'a yazılır ve oradan dokunulur. Safari'nin adres çubuğuna yazılan ya da aynı sitedeki bir sayfadan açılan bağlantı uygulamayı açmaz; bu bir hata sayılmaz.
- Şema bağlantıları (`medifinder://…`) simülatörde de açılabilir: Maestro'nun derin bağlantı testleri (`deeplink` etiketli akışlar; hepsi `scripts/run-ios-tests.sh test deeplink` ile çalışır) bunları otomatik dener.
- "Soğuk açılış": uygulama, uygulama değiştiriciden tamamen kapatılmışken açılış.

## Senaryo listesi

| Kimlik | Başlık | Öncelik | Otomasyon |
|---|---|---|---|
| TC-BILDIRIM-001 | İlk açılışta bildirim izni | P1 | engelli: gerçek cihaz |
| TC-BILDIRIM-002 | Mesaj bildirimi: kapalı, arka plan, ön plan | P0 | engelli: gerçek cihaz, test verisi |
| TC-BILDIRIM-003 | Bildirimle kimlik değişimi | P1 | engelli: gerçek cihaz, test verisi, test hesabı |
| TC-BILDIRIM-004 | Kritik bildirim yönlendirmeleri | P0 | engelli: gerçek cihaz, test verisi |
| TC-BILDIRIM-005 | 1.6.5'te eklenen bildirim yönlendirmeleri | P1 | engelli: gerçek cihaz, test verisi |
| TC-BILDIRIM-006 | Bildirimler sekmesi | P1 | engelli: test verisi |
| TC-BILDIRIM-007 | Universal link kapsamı | P0 | engelli: gerçek cihaz, e-posta kodu |
| TC-BILDIRIM-008 | Soğuk açılışta bağlantı kuyruğu | P1 | yazılabilir |
| TC-BILDIRIM-009 | Misafirken giriş isteyen bağlantılar | P1 | kısmen otomatik; kalanı yazılabilir; engel: test verisi |
| TC-BILDIRIM-010 | Eski biçimli bildirimler | P2 | engelli: gerçek cihaz, test verisi |
| TC-BILDIRIM-011 | Bildirim izni hatırlatma penceresi | P2 | yazılabilir |
| TC-BILDIRIM-012 | Eski sürümün üzerine güncelleme | P1 | engelli: gerçek cihaz |
| TC-BILDIRIM-013 | Zorunlu güncelleme kapısı | P2 | engelli: test verisi |
| TC-BILDIRIM-014 | Bağlantı yok katmanı | P2 | engelli: gerçek cihaz |

---

### TC-BILDIRIM-001 · İlk açılışta bildirim izni

- **Öncelik:** P1 · **Rol:** Misafir (temiz kurulum) · **İlgili risk:** #9, #15
- **Ön koşul ve test verisi:** Gerçek iPhone; TestFlight paketi daha önce hiç kurulmamış (ya da silinip yeniden kurulmuş).
- **Teknik:** Durum geçişi: izin sorulmadı → verildi / reddedildi.
- **Otomasyon:** Engelli. Engel: gerçek cihaz (simülatör paketlerinde push kapalı, izin penceresi çıkmaz).

**Adımlar**
1. Uygulamayı ilk kez aç.
2. Sistem penceresinde "İzin Verme"yi seç; uygulamayı kullan, kapatıp aç.
3. Ayrı bir kurulumda "İzin Ver"i seç.

**Beklenen sonuç**
- 1: Bildirim izni penceresi açılışta, karşılama ekranından önce ve misafire de çıkar (bulgu: bağlam vermeden soruluyor; `docs/STATUS.md`).
- 2: Uygulama normal çalışır; yeniden açılışta pencere tekrar çıkmaz.
- 3: İzin verilir; giriş yapınca bildirimler gelir (TC-BILDIRIM-002).

### TC-BILDIRIM-002 · Mesaj bildirimi: kapalı, arka plan, ön plan

- **Öncelik:** P0 · **Rol:** Hasta (alıcı, gerçek cihaz); hekim (gönderen) · **İlgili risk:** #8, #9
- **Ön koşul ve test verisi:** Alıcı TestFlight paketiyle giriş yapmış, bildirim izni vermiş; gönderen ikinci bir cihazda.
- **Teknik:** Denklik sınıfları: uygulama kapalı, arka planda, önde (başka ekranda), önde (aynı sohbette).
- **Otomasyon:** Engelli. Engel: gerçek cihaz (push, ikinci cihazdan gönderen); test verisi (5: geliştiricinin gönderdiği bildirim).

**Adımlar**
1. Alıcının uygulaması tamamen kapalıyken gönderen mesaj atsın; bildirime dokun.
2. Uygulama arka plandayken aynısı.
3. Uygulama önde, Ana Sayfa'dayken aynısı.
4. Uygulama önde ve o sohbetin içindeyken aynısı.
5. Uygulama önde, kurum sorusu hatırlatması gibi yalnız push ile gelen bir bildirim gönderilsin (geliştirici: `question_unanswered_reminder`).

**Beklenen sonuç**
- 1–2: Bildirimde gönderenin adı ve mesaj; dokununca o sohbet açılır ve mesaj görünür. Bildirim gönderen kimliği taşımıyorsa sohbet boş açılıyor (olası hata, TC-MESAJ-010).
- 3: Sistem bildirimi yerine uygulama içi şerit çıkar (TC-MESAJ-014).
- 4: Ne bildirim ne şerit.
- 5: Kullanıcı bir işaret görmeli. Olası hata: mesaj soketi bağlıyken bütün sistem bildirimleri bastırılıyor; yalnız push ile gelen olaylar şerit de üretmiyor, kullanıcı hiçbir şey görmüyor.

### TC-BILDIRIM-003 · Bildirimle kimlik değişimi

- **Öncelik:** P1 · **Rol:** Kurum yöneticisi (kişisel + kurum kimliği); hekim · **İlgili risk:** #4, #9
- **Ön koşul ve test verisi:** Gerçek iPhone, TestFlight. Kişisel ve tek bir yönetilen kurumu olan hesap; ayrıca iki yönetilen kurumu olan hesap (geliştiriciden).
- **Teknik:** Karar tablosu: bildirimin hedef kimliği × aktif kimlik.
- **Otomasyon:** Engelli. Engel: gerçek cihaz (push); test verisi (geliştiricinin gönderdiği test bildirimleri); test hesabı (4: iki kurumu yöneten hesap).

**Adımlar**
Her satırda aktif kimliği ayarla, bildirimi gönder ve dokun; sonra Sen sekmesinde aktif kimliğe bak.

| # | Bildirim | Hedef | Aktif kimlik | Beklenen kimlik | Beklenen ekran |
|---|---|---|---|---|---|
| 1 | `consultation_approved` | kişisel | kurum | kişisel | Sağlığım > Konsültasyonlar |
| 2 | `consultation_created_user_to_provider` | işletme | kişisel (tek kurum) | o kurum | İşletmem > Konsültasyonlar |
| 3 | `consultation_created_user_to_provider` | işletme | hekim | hekim kalır | İşletmem > Konsültasyonlar |
| 4 | `provider_lead_unlocked` | işletme | kişisel (iki yönetilen kurum) | değişmez | Lead havuzu |
| 5 | `message` (alıcı kurum, kurum kimliğiyle) | o kurum | kişisel | o kurum | Sohbet |
| 6 | 2. satırın bildirimi, uygulama içi Bildirimler listesinden | — | kişisel | değişmez | İşletmem > Konsültasyonlar |

**Beklenen sonuç**
- Her satır tablodaki gibi. Kimlik yalnız push'a dokununca değişir; liste satırı ve şerit kimliği değiştirmez.
- Bildirimde kurum kimliği olmadığı için iki ya da daha fazla yönetilen kurumu olan hesapta kimlik değişmiyor (4. satır; geliştirici belgesinde açık konu).
- Soğuk açılışta (uygulama kapalıyken) 1. ve 2. satırları tekrarla: kimlik verisi yüklenmeden karar verilebiliyor (doğrulanmalı).

### TC-BILDIRIM-004 · Kritik bildirim yönlendirmeleri

- **Öncelik:** P0 · **Rol:** Hasta; hekim; kurum yöneticisi · **İlgili risk:** #9
- **Ön koşul ve test verisi:** Gerçek iPhone, TestFlight; her satır için geçerli parametreli test bildirimi (geliştirici).
- **Teknik:** Karar tablosu: olay anahtarı → hedef ekran ve kimlik.
- **Otomasyon:** Engelli. Engel: gerçek cihaz (push); test verisi (her satır için geliştiricinin gönderdiği test bildirimi).

**Adımlar**
Her bildirime uygulama arka plandayken dokun; sonra aynı bildirimi uygulama içindeki Bildirimler listesinden aç.

| # | Olay anahtarı | Beklenen ekran | Kimlik |
|---|---|---|---|
| 1 | `message` | Gönderenle sohbet | Alıcıya göre |
| 2 | `consultation_created_user_to_provider` | İşletmem > Konsültasyonlar, ayrıntı açık | İşletme |
| 3 | `consultation_approved` | Sağlığım > Konsültasyonlar, ayrıntı açık | Kişisel |
| 4 | `consultation_pool_offers_ready` | Talebim (talep kimliği yoksa Konsültasyonlar) | Kişisel |
| 5 | `provider_lead_unlocked` | Lead havuzu ve satın alma ayrıntısı | İşletme |
| 6 | `wallet_credit_low` | Planım | İşletme |
| 7 | `list_subscription_activated` | Liste satışı ayrıntısı (kimlik yoksa Liste sıralamalarım) | Kurum |
| 8 | `new_follower` | Takip edenin profili | — |
| 9 | `post_commented` | Gönderi detayı, yorum vurgulu | — |
| 10 | `medication_reminder` | İlaçlarım | Kişisel |

**Beklenen sonuç**
- Her satır tablodaki ekranı ve kimliği açar; dokunulan bildirim okundu olur.
- Listeden açınca aynı ekran açılır, kimlik değişmez.
- Eşlenemeyen bildirim uygulamayı açtığı ekranda bırakır; çökmez.

### TC-BILDIRIM-005 · 1.6.5'te eklenen bildirim yönlendirmeleri

- **Sürüm:** 1.6.4 (13) ve sonrası (`76e989f5`): bu olay anahtarları bu sürümde geldi; `list_request_list_ready` 1.6.5 (17) ile.
- **Öncelik:** P1 · **Rol:** Hasta; hekim; kurum yöneticisi · **İlgili risk:** #9
- **Ön koşul ve test verisi:** TC-BILDIRIM-004 gibi; sürüm etki raporu `docs/releases/1.6.5-a0c347b3.md`, K11.
- **Teknik:** Karar tablosu: olay anahtarı → hedef ekran.
- **Otomasyon:** Engelli. Engel: gerçek cihaz (push); test verisi (her satır için geliştiricinin gönderdiği test bildirimi).

**Adımlar**
Her satırdaki bildirime dokun.

| Olay anahtarları | Beklenen ekran |
|---|---|
| `consultation_pool_no_offer_72h` | Talebim (kimlik yoksa Konsültasyonlar) |
| `consultation_review_invite` | Kliniğin profili (bağlantısı varsa), yoksa Talebim |
| `provider_lead_no_progress` | Lead havuzu ve satın alma ayrıntısı |
| `pool_lead_last_seat` | Lead havuzu |
| `direct_consultation_limit_reached`, `subscription_renewal_upcoming` | Planım |
| `list_subscription_refunded`, `list_subscription_renewal_upcoming` | Liste satışı ayrıntısı |
| `list_request_list_ready` (1.6.5 (17) ve sonrası) | Liste "Sıra seç" ekranı |
| `list_request_offer_ready`, `list_request_rejected` | Liste talebi ayrıntısı (kimlik yoksa talepler listesi) |
| `atlas_article_published` | Atlas makalelerim |
| `review_replied` | Değerlendirmelerim |
| `provider_review_received` | İşletmem > Değerlendirmeler |
| `provider_contact_clicked`, `provider_profile_viewed` | Sen paneli (kurum) |
| `practitioner_claim_completed` | Sen |
| `provider_application_received`, `practitioner_application_received` | Başvurularım |
| `question_unanswered_reminder` | Soru detayı |
| `suggestion_approved`, `suggestion_rejected`, `report_rejected`, `report_resolved` | Gelen Kutusu > Bildirimler |

**Beklenen sonuç**
- Her satır tablodaki ekranı açar. `consultation_review_invite` için kliniğin profil bağlantısının biçimi doğrulanmalı (kod 4 parçalı klinik yolu bekliyor; 3 parçalı bağlantı Talebim'e düşer).
- Başvuru bildirimleri hekim başvurusunda da "Başvurularım"ı açıyor ama ekran hekim başvurularını listelemiyor (TC-ROL-010).

### TC-BILDIRIM-006 · Bildirimler sekmesi

- **Öncelik:** P1 · **Rol:** Hasta · **İlgili risk:** #9
- **Ön koşul ve test verisi:** Okunmuş ve okunmamış en az 20 bildirimi olan hesap (biri yeni takipçi bildirimi); simülatörde de yapılabilir.
- **Teknik:** Durum geçişi (okunmamış → okundu → gizlendi) ve sınır değer analizi (sayaç 99 / 100).
- **Otomasyon:** Engelli. Engel: test verisi (20'den fazla okunmuş ve okunmamış bildirim, biri yeni takipçi, sayaç sınırı için 100).

**Adımlar**
1. Ana Sayfa'daki zil noktasına bak; zile dokun.
2. "Bildirimler" sekmesinde "Bugün" ve "Daha önce" gruplarını, okunmamış kırmızı noktaları ve sekme sayacını oku.
3. Bir satıra dokun; geri dön.
4. Bir satırı sağa kaydır ("Okundu"); bir satırı sola kaydır ("Gizle").
5. Bir satıra 300 ms basılı tut → "Tümünü seç" → "Okundu olarak işaretle ({{count}})".
6. Yeni takipçi satırında "Takip et"e, sonra "Takip ediliyor"a dokun.
7. Bütün bildirimler okununca sekme sayacına ve zil noktasına bak.

**Beklenen sonuç**
- 1: Okunmamış bildirim varken zilde nokta; dokununca Gelen Kutusu "Bildirimler" sekmesiyle açılır.
- 2: Sayaç "Bildirimler (n)", 100 ve üstünde "99+".
- 3: Hedef ekran açılır, satır okundu olur. Gelen Kutusu'na dönünce "Mesajlar" sekmesi seçili gelir.
- 4: "Okundu" ve "Gizle" onay sormaz; gizlenen satır kalkar.
- 5: Seçim modunda başlık ve sekme çubuğu gizlenir; üstte "İptal", "{{count}} seçildi"; "Tümünü seç" yalnız yüklenmiş satırları seçer.
- 6: "Takip ediliyor" olur; ikinci dokunuş onaysız takipten çıkarır.
- 7: Sayaç ile okunmamış satır sayısı uyumlu (MF-4116); zil noktası kalkar.
- Takip isteği bildiriminde kabul ya da ret düğmesi yoktur (bilinen eksik: istekler uygulamada onaylanamıyor).
- Boşken "Henüz bildirim yok" / "Bildirim aldığında burada göreceksin"; hata olursa "Yüklenemedi" ve "Tekrar dene".

### TC-BILDIRIM-007 · Universal link kapsamı

- **Öncelik:** P0 · **Rol:** Misafir; hasta · **İlgili risk:** #9, #2, #14
- **Ön koşul ve test verisi:** Gerçek iPhone, TestFlight paketi. Gerçek bağlantılar: şifre sıfırlama e-postası (TC-GIRIS-010), giriş bağlantısı e-postası ve WhatsApp mesajı (TC-TEKLIF-001), bir talep kimliği, bir davet bağlantısı (TC-ROL-017), bir gönderi ve bir kullanıcı adı.
- **Teknik:** Karar tablosu: bağlantı türü × alan adı → uygulama mı, Safari mi.
- **Otomasyon:** Engelli. Engel: gerçek cihaz (dışarıdan açılan https bağlantıları, alan adı doğrulaması); e-posta kodu (1–2: e-postayla gelen bağlantılar).

**Adımlar**
Her bağlantıya Notlar'dan dokun; e-postayla gelenlere ayrıca Mail'den, WhatsApp'la gelenlere WhatsApp'tan dokun.

| # | Bağlantı | Beklenen |
|---|---|---|
| 1 | `https://www.medifinder.com/tr/reset-password/<kod>?uidb64=<uid>` | Uygulama, "Şifre Sıfırla" |
| 2 | `https://www.medifinder.com/tr/login-link/<kod>/` | Uygulama, giriş bağlantısı (doğrulanmalı: alan adı dosyasında var mı) |
| 3 | `https://www.medifinder.com/tr/my-request/<id>/` ve `/tr/requests/<id>/` | Uygulama, Talebim (doğrulanmalı) |
| 4 | `https://www.medifinder.com/team-invite/<kod>` ve `https://dash.medifinder.com/team-invite/<kod>` | Uygulama, "Ekip daveti" (doğrulanmalı) |
| 5 | `https://www.medifinder.com/community/posts/<id>/?comment=<id>` | Uygulama, gönderi ve vurgulu yorum |
| 6 | `https://www.medifinder.com/tr/users/<kullanıcı>/` | Uygulama, kullanıcı profili |
| 7 | `https://www.medifinder.com/tr/doctors/<uzmanlık>/<kullanıcı>/`, `/tr/clinics/<ülke>/<şehir>/<kullanıcı>/` | Uygulama, uzman ya da klinik profili |
| 8 | `https://dash.medifinder.com/tr/payment/result?status=cancel` | Uygulama, "Ödeme tamamlanmadı." |
| 9 | `https://www.medifinder.com/tr/<tanınmayan-bir-yol>` | Uygulama, sayfa uygulama içi tarayıcıda |
| 10 | `https://medifinder.com/tr/users/<kullanıcı>/` (www'suz) | Uygulama ya da web; gözleneni yaz (alan adı yönlendirme yapıyor) |

**Beklenen sonuç**
- Her satırda uygulamanın mı Safari'nin mi açıldığını ve açılan ekranı yaz.
- 1, 2 ve 3. satırlar uygulamayı açmalı: teklif → hesap → giriş bağlantısı → Talebim zinciri (TC-TEKLIF-002) gerçek kullanıcıda buna bağlı. Safari açılıyorsa yayını durduran bulgu olarak geliştiriciye (web tarafı alan adı dosyası) iletilir.
- 2026-08 ölçümünde alan adı dosyası yalnız şifre sıfırlamayı kapsıyordu (`mf-mobile/docs/deep-linking-backend-web.md`); `my-request`, `requests` ve `team-invite` hiçbir öneride yok.
- 9. satır sistem tarayıcısında değil uygulama içi tarayıcıda açılmalı.

### TC-BILDIRIM-008 · Soğuk açılışta bağlantı kuyruğu

- **Öncelik:** P1 · **Rol:** Misafir; oturumsuz · **İlgili risk:** #9
- **Ön koşul ve test verisi:** Bir kullanıcı profili ve bir gönderi bağlantısı (şema ve https biçimleri).
- **Teknik:** Durum geçişi: uygulama kapalı → açılış → hedef ekran; sınır değer analizi (aynı bağlantı 1,5 sn içinde iki kez).
- **Otomasyon:** Yazılabilir: şema bağlantılarıyla, misafir ve temiz kurulumda; https biçimi TC-BILDIRIM-007'de gerçek cihazla denenir.

**Adımlar**
1. Uygulama kapalıyken profil bağlantısına dokun.
2. Temiz kurulumda (karşılama ekranı) gönderi bağlantısına dokun → "Misafir olarak devam et".
3. Uygulama açıkken iki farklı bağlantıyı art arda hızlıca aç.
4. Aynı bağlantıyı 1 sn içinde iki kez aç.

**Beklenen sonuç**
- 1: Açılış ekranından sonra doğrudan profil açılır.
- 2: Bağlantı bekletilir; misafir devamından sonra gönderi açılır.
- 3: Son açılan bağlantı geçerli olur (tek bekleme yeri var).
- 4: İkinci açılış yok sayılır; aynı ekran iki kez açılmaz.

### TC-BILDIRIM-009 · Misafirken giriş isteyen bağlantılar

- **Öncelik:** P1 · **Rol:** Misafir · **İlgili risk:** #9, #4
- **Ön koşul ve test verisi:** Misafir; simülatörde şema bağlantıları.
- **Teknik:** Denklik sınıfları: herkese açık hedef, giriş isteyen hedef.
- **Otomasyon:** Kısmen: `maestro/flows/quote/deeplink-my-request-guest.yaml` (1, bilinen hata, bugün kalır), `maestro/flows/community/deeplink-post.yaml` (5); geçersiz bağlantıları `maestro/flows/roles/deeplink-team-invite-invalid.yaml` ve `maestro/flows/auth/deeplink-login-link-invalid.yaml` kontrol eder. Kalanı yazılabilir (3, 4, 6). Engel: test verisi (2: geçerli ekip daveti bağlantısı).

**Adımlar**

| # | Bağlantı | Beklenen |
|---|---|---|
| 1 | `medifinder://my-request/1` | Giriş penceresi beklenir. Bilinen hata: yalnız "Talebim" başlıklı boş ekran |
| 2 | Geçerli bir `medifinder://team-invite/<kod>` | Davet ekranı; düğme "Katılmak için giriş yap" |
| 3 | `medifinder://payment/result?status=return` | Planım boş açılır (doğrulanmalı: giriş istenmeli mi) |
| 4 | `medifinder://users/<kullanıcı>` | Profil açılır (herkese açık) |
| 5 | `medifinder://community/posts/<id>` | Gönderi açılır (herkese açık) |
| 6 | `medifinder://<tanınmayan>` | Hiçbir şey olmaz, uygulama bulunduğu ekranda kalır |

**Beklenen sonuç**
- Tablodaki gibi. Giriş isteyen bir hedefte boş ya da yarım ekran görünmesi hata kaydına yazılır.

### TC-BILDIRIM-010 · Eski biçimli bildirimler

- **Öncelik:** P2 · **Rol:** Hasta · **İlgili risk:** #9
- **Ön koşul ve test verisi:** Gerçek iPhone, TestFlight; geliştirici `data.screen` alanlı eski biçimli test bildirimleri gönderir.
- **Teknik:** Denklik sınıfları: yeni ekrana çevrilen ad, kaldırılmış ekran adı, kayıtlı ama kullanılmayan (ölü) ekran adı.
- **Otomasyon:** Engelli. Engel: gerçek cihaz (push); test verisi (geliştiricinin gönderdiği eski biçimli bildirimler).

**Adımlar**

| # | `data.screen` | Beklenen |
|---|---|---|
| 1 | `PostDetails` (`postId` ile) | Yeni gönderi detayı |
| 2 | `CommunityPostDetails` (`post_id` ile) | Yeni gönderi detayı |
| 3 | `VideoViewer`, `TopicFeed` (kaldırıldı) | Hiçbir ekran açılmaz; uygulama açıldığı ekranda kalır, çökmez |
| 4 | `Consultations` (eski konsültasyon listesi, ölü rota) | Gözleneni yaz: eski ekran açılıyorsa ölü bir ekrana bildirimle girilebiliyor demektir |

**Beklenen sonuç**
- Tablodaki gibi; hiçbir durumda çökme yok.

### TC-BILDIRIM-011 · Bildirim izni hatırlatma penceresi

- **Öncelik:** P2 · **Rol:** Hasta · **İlgili risk:** #9
- **Ön koşul ve test verisi:** Bildirim izni verilmemiş, giriş yapılmış kurulum; sayaç sıfır (yeni kurulum).
- **Teknik:** Sınır değer analizi: 4., 5. ve 10. soğuk açılış.
- **Otomasyon:** Yazılabilir: hasta hesabıyla; pencerenin hangi açılışta çıktığı "Bottom Sheet" ile görülür, metinleri ve düğmeleri (2, 4) pencere içinde görünmüyor.

**Adımlar**
1. Uygulamayı 4 kez soğuk aç.
2. 5. soğuk açılış.
3. "Şimdi değil"; 5 soğuk açılış daha.
4. "Bildirimleri aç".
5. Çıkış yap, misafirken 5 kez aç; giriş yap.

**Beklenen sonuç**
- 1: Pencere çıkmaz.
- 2: Açılıştan yaklaşık 1,2 sn sonra "Hiçbir şeyi kaçırmayın" / "Yeni mesajlar, konsültasyon yanıtları ve lead'lerden anında haberdar olmak için bildirimleri açın." ve "Bildirimleri aç", "Şimdi değil".
- 3: 10. açılışta yeniden çıkar.
- 4: Sistem izni sorulabiliyorsa sorulur, sorulamıyorsa Ayarlar açılır.
- 5: Misafir açılışları sayılmaz; sayaç çıkışta sıfırlanmaz.

### TC-BILDIRIM-012 · Eski sürümün üzerine güncelleme

- **Öncelik:** P1 · **Rol:** Kurum yöneticisi · **İlgili risk:** #2, #15
- **Ön koşul ve test verisi:** Gerçek iPhone'da bir önceki TestFlight ya da App Store sürümü kurulu; kurum kimliğiyle oturum açık, uygulama dili İngilizce, bildirim izni verilmiş.
- **Teknik:** Durum geçişi: eski sürüm (oturumlu) → yeni sürüm.
- **Otomasyon:** Engelli. Engel: gerçek cihaz (TestFlight güncellemesi, push ve OTA).

**Adımlar**
1. Yeni TestFlight paketini üzerine kur ve aç.
2. Ana Sayfa, Topluluk, Mesajlar ve Sen'e gir.
3. Bir test bildirimi gönderilsin.
4. Uygulamayı kapatıp iki kez aç; Ana Sayfa metinlerini ilk açılışla karşılaştır.

**Beklenen sonuç**
- 1–2: Oturum, dil ve aktif kimlik korunur; giriş ya da karşılama ekranı gelmez; ekranlar sorunsuz açılır.
- 3: Bildirim gelir ve doğru ekranı açar.
- 4: Davranış değişmemeli. Değişiyorsa uygulama mağazasız güncelleme (OTA) almış olabilir: TestFlight paketleri canlı kanalı dinliyor; geliştiriciye sor (sürüm raporu §6.3).

### TC-BILDIRIM-013 · Zorunlu güncelleme kapısı

- **Öncelik:** P2 · **Rol:** Herkes · **İlgili risk:** #15
- **Ön koşul ve test verisi:** Geliştirici apiv3'te en düşük desteklenen sürümü paketin sürümünden yükseğe çeker; test sonunda geri alır.
- **Teknik:** Sınır değer analizi: paket sürümü = en düşük sürüm, bir alt sürüm.
- **Otomasyon:** Engelli. Engel: test verisi (geliştiricinin apiv3'te en düşük sürümü değiştirmesi).

**Adımlar**
1. En düşük sürüm paketin sürümüne eşitken uygulamayı aç.
2. En düşük sürüm paketin sürümünden yüksekken aç.
3. Kapıyı kapatmayı dene (geri, kaydırma); "Şimdi güncelle".

**Beklenen sonuç**
- 1: Kapı çıkmaz.
- 2: Tam ekran "Güncelleme gerekli" / "MediFinder'ı kullanmaya devam etmek için uygulamayı güncellemen gerekiyor." / "Yeni sürüm {{version}}".
- 3: Kapı kapanmaz; "Şimdi güncelle" mağaza sayfasını açar.

### TC-BILDIRIM-014 · Bağlantı yok katmanı

- **Öncelik:** P2 · **Rol:** Hasta · **İlgili risk:** #15
- **Ön koşul ve test verisi:** Gerçek iPhone.
- **Teknik:** Durum geçişi: çevrimiçi → çevrimdışı → çevrimiçi.
- **Otomasyon:** Engelli. Engel: gerçek cihaz (uçak modu).

**Adımlar**
1. Bir sohbette metin yazarken uçak modunu aç.
2. "Tekrar dene"ye dokun.
3. Uçak modunu kapat.

**Beklenen sonuç**
- 1: Bütün uygulama tam ekran "İnternet bağlantısı yok" / "Lütfen internet bağlantınızı kontrol edip tekrar deneyin." ile kaplanır (ekran bazında çevrimdışı durumu yok).
- 2: "Kontrol ediliyor..." → bağlantı yoksa katman kalır.
- 3: Katman kalkar, aynı ekrana dönülür; yazılan metnin korunup korunmadığını yaz.
- Sunucuya ulaşılamıyorsa (ağ var) "Sunucuya ulaşılamıyor" / "Hizmet geçici olarak kullanılamıyor, bakımda olabiliriz. Lütfen biraz sonra tekrar deneyin."
