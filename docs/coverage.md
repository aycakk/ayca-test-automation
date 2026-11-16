# Test kapsamı (Android)

| | |
|---|---|
| Uygulama | `mf-mobile` (ekran listesi `docs/app-map.md`'den) |
| Ekran listesi | `docs/app-map.md` bölüm 2 (95 ekran) ve bölüm 2.13 (rota olmayan 16 global pencere ve katman) |
| Otomatik testler | `projects/medifinder/maestro/flows/` altında 33 akış: `auth/` 24 (smoke 2, regression 21, known-bug 1; 3'ü yalnız Android), `home/` 4 (1'i yalnız Android), `account/` 1, `community/` 2, `roles/` 2 (regression 1, known-bug 1), `quote/` 1; `account/`, `community/`, `roles/` ve `quote/` yalnız Android. Bütün akışlar 2026-11-04'te emülatörde koşuldu |
| Manuel senaryolar | `projects/medifinder/test-cases/` altında 15 dosyada 205 senaryo (P0 6, P1 125, P2 74; sayılar dosya dosya `projects/medifinder/test-cases/README.md`'de). `auth-session.md` 36 (`qa-automation`'dan aktarıldı), `home.md` 20 (2026-11-02, koddan). Test planı `219c80d0-9ad24e77` (2026-11-03) 16 taslak ekledi. 2026-11-05'te Giriş ve Ana sayfa dışındaki bütün alanlar `9ad24e77` kodundan modül başına 5–13 senaryoya tamamlandı (123 yeni taslak; yeni dosyalar `profile.md` TC-UZMAN ve `onboarding.md` TC-ACILIS). Taslaklar ilk koşuda gözden geçirilir |
| Platform | Android, gerçek cihaz (Samsung SM-A176U1). iOS yolu scriptlerde duruyor, bu kapsam tablosu Android içindir |

**Durumlar**
- **Otomatik:** En az bir Maestro akışı ekranı açıp içeriğini doğruluyor. Ekranın kalan işlevleri manuel senaryolarda olabilir. Yalnız "pencere açıldı" kontrolü otomatik sayılmaz.
- **Kısmen:** Bir akış ekranın bir bölümünü doğruluyor; kalanı manuel senaryolarda ya da engelli.
- **Elle:** Ekranın ana işlevi yalnız manuel senaryolarla test ediliyor.
- **Ölü rota:** Navigator'a kayıtlı ama uygulamanın hiçbir yerinden açılmıyor.
- **Boşluk:** Ne otomatik ne manuel senaryo var.

Engel sütunu, ekranın tam otomasyonunu bekleten şeyi yazar: test hesabı, erişilebilirlik düzeltmesi, gerçek cihaz ya da yok (bugün otomatikleşebilir).

## Özet

| | Ekran (95) | Global pencere ve katman (16) |
|---|---|---|
| Otomatik test edilen (tamamen ya da kısmen) | 16 | 3 |
| Yalnız elle test edilen | 58 | 11 |
| Ölü rota | 10 | 1 |
| Boşluk | 11 | 1 |

## Kritik akışlar

| # | Akış | Durum | Otomatik test | Manuel senaryo | Engel |
|---|---|---|---|---|---|
| 1 | Açılış ve misafir girişi | Otomatik | `auth/continue-as-guest`, `auth/signin-back-to-welcome` | TC-GIRIS-016, 017 | — |
| 2 | Arama ve profil görüntüleme | Kısmen | `search/results-users-posts-empty`, `profile/guest-profile-first-view`, `profile/guest-profile-actions-auth` | TC-ARAMA-009, TC-UZMAN-001, 002 | Diğer arama ve profil senaryoları elle |
| 3 | Topluluk okuma (misafir) | Kısmen | `community/guest-feed-tabs-sort` (akış, kategori sekmeleri, sıralama; yalnız Android), `community/guest-write-actions-auth` (misafirin "+", tepki, kaydet, yorum, takip: giriş penceresi; yalnız Android), `community/guest-post-detail-comments` (gönderi ve soru ayrıntısı, yorum sıralaması, hekim yanıtları sekmesi, bulunamayan gönderi; yalnız Android) | TC-TOPLULUK-002, 003, 005 | Reels elle (TC-TOPLULUK-006) |
| 4 | Misafir korumaları | Otomatik | `auth/guest-auth-sheet-back` (giriş penceresi) | TC-GIRIS-018 | Diğer misafir korumaları için senaryo yok |
| 5 | E-posta ve şifreyle giriş | Otomatik | `auth/signin-screen`, form doğrulamaları (`auth/signin-*`, 10 akış), hasta hesabıyla gerçek giriş (`auth/signin-email-password`), yanlış şifre (`auth/signin-wrong-password`) | TC-GIRIS-001–014, 023 | TC-GIRIS-014: test hesabı (hasta hesabının kullanıcı adı kayıtlı değil) |
| 6 | Yeni hesap: kayıt ve kod doğrulama | Otomatik | `auth/register-tab`, e-posta doğrulamaları (`auth/register-*`) | TC-GIRIS-101–115 | e-posta kodu (TC-GIRIS-106–115); onay gerekli (hesap açma) |
| 7 | Şifre sıfırlama ve giriş bağlantısı | Otomatik | `auth/forgot-password-without-identifier`, `auth/forgot-password-back-keeps-form` | TC-GIRIS-015, 022, 024 | e-posta kodu (bağlantının gönderilmesi) |
| 8 | Çıkış ve oturumun korunması | Elle | — | TC-GIRIS-021 | test hesabı |
| 9 | "Ücretsiz teklif al" (misafir ve girişli) | Kısmen | `quote/places-summary-by-country` (misafir: yer adımı ve "Teklif özetin"in yer satırı), `quote/step-navigation-locks` (misafir: dört adımın geçişleri, "Devam" kilitleri, "En az bir yer seç", geri oku ve geri tuşu), `quote/contact-step-validation` (misafir ve hasta: iletişim adımının alanları, hata metinleri, telefon kilidi, hesaptan ön dolgu), `quote/draft-resume-legal-signout` (taslak kapatıp açınca ve yeniden başlatınca sürer, yasal bağlantılar, "Düzenle", çıkışta silinir), `quote/draft-kvkk-link-document` (known-bug, BUG-010) | TC-TEKLIF-001–007 | gönderim onay gerekli; kalan adımlar elle |
| 10 | Teklif → hesap → giriş bağlantısı → Talebim | Boşluk | — | — | — |
| 11 | Talebim: teklifler ve klinik seçimi | Boşluk | — | — | — |
| 12 | Doğrudan konsültasyon ve kliniğin yanıtı | Kısmen | `quote/guest-consultation-entry-points` (misafir: ana sayfa kartı ve profil düğmesi aynı formu açar), `quote/patient-consultation-submit-cancel` (hasta: kendi hekimimize talep, düğmenin pasifleşmesi, Konsültasyonlar'da kart, ayrıntı, iptal), `quote/guest-consultation-submit` (known-bug: misafir talebi 401) | TC-TEKLIF-013–015, TC-TEKLIF-011 | kliniğin yanıtı: test verisi (TC-LEAD-012); misafir gönderimi bilinen hata |
| 13 | Mesajlaşma (metin, medya, ses) | Boşluk | — | — | — |
| 14 | Lead satın alma | Boşluk | — | — | — |
| 15 | Kredi ve abonelik ödemesi | Boşluk | — | — | — |
| 16 | Liste satışı | Boşluk | — | — | — |
| 17 | Rol yetkileri ve kimlik değiştirme | Boşluk | — | — | — |
| 18 | Profesyonel başvuru ve ekip | Boşluk | — | — | — |
| 19 | Acil durum | Kısmen | `emergency/emergency-number-by-country` (izin yokken 112, izin verilince satırlar; yalnız Android), `emergency/patient-nearest-facilities` (hastada izinle pencere ve satırlar; yalnız Android) | TC-ACIL-002, TC-ACIL-003 | Ülke değiştiren adımlar elle (gerçek cihaz); BUG-011 |
| 20 | Push ve universal link | Boşluk | — | — | — |
| 21 | Profil ve ayarlar | Boşluk | — | — | — |
| 22 | Hesap silme | Boşluk | — | — | — |
| 23 | Topluluk yazma: gönderi, yorum, tepki, kaydetme, ⋯ menüsü | Boşluk | — | — | — |
| 24 | Değerlendirmeler ve ilaçlar | Boşluk | — | — | — |

## Ekranlar

### Açılış, giriş ve kayıt (app-map §2.1)

| # | Ekran / rota | Rol | Otomatik test | Manuel senaryo | Durum | Engel / not |
|---|---|---|---|---|---|---|
| 1 | `Welcome` | Oturumsuz (temiz kurulum) | `auth/continue-as-guest`, `auth/signin-back-to-welcome` (her giriş akışı buradan başlar); cihaz diline göre açılış dili `onboarding/startup-language-device` (yalnız iOS); oturumluyken yeniden açılışta gelmemesi `auth/signin-session-kept` | TC-GIRIS-016, 017, 021, TC-ACILIS-001, 002, 004 | Otomatik | — |
| 2 | `SignIn` | Oturumsuz; misafirde giriş penceresi içinde | `auth/signin-*` (14 akış), `auth/register-*` (5 akış, kayıtlı e-posta `auth/register-registered-email` dahil) | TC-GIRIS-001–014, 021, 023, 101–105, TC-ACILIS-004 | Otomatik | kullanıcı adıyla giriş: test hesabı |
| 3 | `SignUp` | — | — | — | Ölü rota | Telefonla giriş kapalı |
| 4 | `PhoneEntry` | — | — | — | Ölü rota | Telefonla giriş kapalı |
| 5 | `Otp` | — | — | — | Ölü rota | Pratikte açılmıyor |
| 6 | `ForgotPassword` | Oturumsuz ve oturumlu | `auth/forgot-password-without-identifier`, `auth/forgot-password-back-keeps-form` | TC-GIRIS-015, 022, 024 | Otomatik | e-posta kodu (gönderim) |
| 7 | `ResetPassword` | Herkes (bağlantıyla) | — | — | Boşluk | — |
| 8 | `LoginLink` | Herkes (bağlantıyla) | — | — | Boşluk | — |
| 9 | `Register` | Oturumsuz (kod doğrulandıktan sonra) | — | TC-GIRIS-110–114 | Elle | e-posta kodu |
| 10 | `CompleteProfile` | Profili eksik oturumlu kullanıcı | — | — | Boşluk | — |
| 11 | `PostAuthWelcome` | Yeni hesap, başvuru sahibi | — | TC-GIRIS-114, 115 | Elle | e-posta kodu; onay gerekli |

### Profesyonel sayfa, başvuru ve sahiplenme (§2.2)

| # | Ekran / rota | Rol | Otomatik test | Manuel senaryo | Durum | Engel / not |
|---|---|---|---|---|---|---|
| 12 | `SetupProvider` | Oturumlu | `roles/page-application-services` ("Sayfanı bulalım": kayıtlarda olmayan ad, "Şimdi ekleyin."; yalnız Android) | TC-ROL-002 (ön koşul), TC-ROL-007, 008 | Kısmen | var olan kaydı seçmek yok |
| 13 | `whatAreYouDoing` | Oturumlu | `roles/page-application-services` ("Klinik / poliklinik") | TC-ROL-002 (ön koşul) | Kısmen | diğer sayfa türleri yok |
| 14 | `Expertise` | Oturumlu (hekim başvurusu) | — | — | Boşluk | — |
| 15 | `ProfileManualAdd` | Oturumlu (kurum başvurusu) | `roles/page-application-services` (hesabın kendi ülke ve şehri, web sitesi boş; yalnız Android) | TC-ROL-002 (ön koşul) | Kısmen | "Devam et" kişisel hesabın konumunu ve web sitesini yazıyor (BUG-006) |
| 16 | `WhatIsYourService` | Oturumlu | `roles/page-application-services` (öneri çipleri, uzmanlığa göre gruplu hizmet penceresi, arama; yalnız Android); `roles/service-search-turkish-i` (`known-bug`: küçük harfle "implant", BUG-005) | TC-ROL-002 | Kısmen | iOS: erişilebilirlik düzeltmesi; bekleyen başvuru önizlemesi: test verisi |
| 17 | `UploadFile` | Oturumlu | — | — | Boşluk | — |
| 18 | `ClaimVerification` | Oturumlu | — | TC-ROL-007, 008 | Elle | onay gerekli; e-posta kodu |
| 19 | `ClaimSuccess` | — | — | — | Ölü rota | Açan yer yok |
| 20 | `ApplicationBlocked` | Başvuru sahibi | — | TC-ROL-008 | Elle | onay gerekli; e-posta kodu |
| 21 | `MyApplications` | Oturumlu | — | TC-ROL-001, TC-ROL-005 | Elle | test hesabı; test verisi (başvuru durumları) |
| 22 | `ApplicationPreview` | Bekleyen başvurusu olan | — | — | Boşluk | — |

### Ana sayfa ve arama (§2.3)

| # | Ekran / rota | Rol | Otomatik test | Manuel senaryo | Durum | Engel / not |
|---|---|---|---|---|---|---|
| 23 | `ExploreHome` | Herkes | `home/nearby-location-denied` (Yakınımdakiler: izin reddi penceresi, yalnız Android), `home/guest-messages-shortcut-auth` (misafirde Hızlı erişim "Mesajlar": giriş penceresi), `home/patient-home-top` (hesapla üst çubuk: kimlik çipi, zil, "Senin için" sırası) | TC-ANASAYFA-001–020, TC-ACIL-004, 007, TC-ACILIS-003, 004, TC-ANASAYFA-021, TC-ANASAYFA-022 | Otomatik | yok (bugün otomatikleşebilir); üyede eczane araması: onay gerekli, gerçek cihaz; konumun Ayarlar'dan açılması (019, 020) elle kalır |
| 24 | `SearchExplore` | Herkes | `search/explore-first-view` (misafir ve hasta: arama kutusu, kategoriler, popüler aramalar, ülkeler; "Son ziyaretler" yalnız hastada, ilk ziyaretin profili; yalnız Android) | TC-ARAMA-005, 006, TC-ARAMA-011 | Kısmen | TC-ARAMA-006 yok (bugün otomatikleşebilir); iOS'ta denenmedi |
| 25 | `SearchFocus` (Keşfet) | Herkes | — | TC-ARAMA-008 | Elle | yok (bugün otomatikleşebilir) |
| 26 | `SearchResults` (Keşfet) | Herkes | `search/results-users-posts-empty` (misafir: beş sekme, Kullanıcılar satırı profile, Gönderiler kartında beğeni/kaydet giriş penceresi, gönderi ayrıntısı, sonraki sayfalar, eşleşmeyen sözcükte her sekmenin boş durumu; yalnız Android) | TC-ARAMA-001–004 (hangi rotada koştuğu doğrulanmalı), TC-ARAMA-006, 009, 010 | Kısmen | BUG-009 (boş "Gönderiler" metni); TC-ARAMA-001–004, 006, 010 bugün otomatikleşebilir |
| 27 | `GlobalSearchFocus` | Herkes | `search/search-focus-preview` (misafir: tek karakter, önizleme ve sayıları, sekmeler, "sonucu göster", geri Ana Sayfa'ya; `known-bug` BUG-008) | TC-ARAMA-007, 008 | Kısmen | TC-ARAMA-008 yok (bugün otomatikleşebilir) |
| 28 | `GlobalSearchResults` | Herkes | `search/search-focus-preview` (sekme seçimi, boş sonuç; "Tümü" sekmesi yok: BUG-008) | TC-ARAMA-001–004, TC-ARAMA-007, 009, 010, TC-ACIL-004, TC-ARAMA-012, TC-ACIL-009 | Kısmen | BUG-008 ("Tümü" sekmesi yok); kalan senaryolar bugün otomatikleşebilir |
| 29 | `FindProviders` | Kayıt sonrası üye | — | — | Boşluk | — |

### Profil ve değerlendirme (§2.4)

| # | Ekran / rota | Rol | Otomatik test | Manuel senaryo | Durum | Engel / not |
|---|---|---|---|---|---|---|
| 30 | `UserProfileScreen` | Herkes | `notifications/cold-start-post-link-queue` (`medifinder://users/<kullanıcı adı>` hekim profilini açar; yalnız Android), `profile/patient-you-dashboard-health` (hastanın "Profil önizlemesini gör"ü: kendi kullanıcı adı, gönderi ve takipçi sayısı; yalnız Android) | TC-UZMAN-010, 011, TC-BILDIRIM-006, 007 | Kısmen | gerçek cihaz |
| 31 | `ProfileDetailScreen` | Herkes | `profile/guest-profile-first-view` (misafir: "dis" aramasındaki ilk hekim ve ilk kurum; üst kart, sayılar, düğmeler, sahiplenme şeridi, dört sekme ve boş durumları, değerlendirme bölümü, aşağı çekerek yenileme; yalnız Android), `profile/guest-profile-actions-auth` (misafir: konsültasyon düğmesi formu açar; takip, yer imi, İletişim'in mesaj ve site satırları, "⋯" menüsünün bildir ve engelle'si, değerlendirme ve sahiplenme giriş penceresini açar; yalnız Android), `profile/patient-profile-consultation-form` (hasta: konsültasyon düğmesi ve hizmetin "Teklif al"ı formu açar, gönderilmeden geri dönülür; yalnız Android) | TC-UZMAN-001–006, 008, 010, TC-ROL-006, TC-UZMAN-012–015 (randevu kartı) | Kısmen | onay gerekli; test verisi; TC-UZMAN-003, 006 bugün otomatikleşebilir |
| 32 | `WriteReview` | Oturumlu | — | TC-UZMAN-007–009 | Elle | onay gerekli; test verisi |
| 33 | `ProviderPagerModal` | — | — | — | Ölü rota | İçerik kaldırılmış |

### Topluluk (§2.5)

| # | Ekran / rota | Rol | Otomatik test | Manuel senaryo | Durum | Engel / not |
|---|---|---|---|---|---|---|
| 34 | `CommunityMain` | Herkes okur | `community/guest-feed-tabs-sort` (misafir: başlık, "Akış"/"Reels", kategori sekmeleri, kaydırınca gizlenen üst blok, "Akışını seç" ile "En yeni", sekmeye yeniden dokununca başa dönüş; yalnız Android), `community/guest-write-actions-auth` (misafirde "+" (Akış ve Reels), tepki, tepki seçici, kaydet giriş penceresini açar; yalnız Android) | TC-TOPLULUK-002, 003, 006, 011, TC-ROL-006 | Kısmen | iOS'ta "Akışını seç" penceresinin içi görünmüyor (erişilebilirlik düzeltmesi); TC-TOPLULUK-006, 011 bugün otomatikleşebilir |
| 35 | `CommunityPostDetailV3` | Herkes okur | `community/guest-write-actions-auth` (misafirde yorum kutusu ve "Takip Et" giriş penceresini açar; yalnız Android), `community/guest-post-options-auth` (misafirde başlıktaki "⋯" giriş penceresini açar; yalnız Android), `community/guest-post-detail-comments` (misafir: "Paylaşım" ve "Soru - Cevap" ayrıntısı, "Sırala" ile "En eski", "Yorumlar"/"Hekim Yanıtları" sekmeleri, "Hekime yaz…", `medifinder://community/posts/999999999` ile "Bu gönderi artık mevcut değil"; yalnız Android), `notifications/cold-start-post-link-queue` (kapalı uygulamada açılan gönderi bağlantısı karşılamada bekler, misafir olunca açılır; `?comment=` ile "Bildirimdeki yorum"; yalnız Android) | TC-TOPLULUK-003–005, 009, 012, TC-BILDIRIM-006–008, 011 | Kısmen | onay gerekli; gerçek cihaz; test verisi |
| 36 | `Compose` | Oturumlu | `community/question-service-catalog` (soru formu: "+", "Soru sor", hizmet çipleri, paylaşmadan çıkış; yalnız Android), `community/post-type-standard-form` (hasta: "Gönderi paylaş" formu, sayaçlar, 150 karakter sınırı, başlıksız pasif düğme, kimlik onayında "Vazgeç", başlıktan "Deneyim paylaş"a geçiş, "İptal Et" sorusu; yalnız Android), `community/question-form-limits` (hasta: "Soru sor" formu, soru 15/120 ve detay 80 karakter sayaçları, soru-detay-hizmet koşulu, anonim not ve onay metni, "Yalnızca hekimler yanıtlayabilir" anahtarı; yalnız Android) | TC-TOPLULUK-001, TC-TOPLULUK-007–010 | Kısmen | gönderi paylaşma yok (onay gerekli); BUG-004: Android geri tuşu formu sormadan kapatıyor |
| 37 | `ComposeCrop` | Oturumlu | — | TC-TOPLULUK-010 | Elle | test verisi |
| 95 | `ComposeServiceCatalog` | Oturumlu (soru formu) | `community/question-service-catalog` (hızlı kaydırma, arama, seçim, kapatma düğmesi ve geri tuşu; yalnız Android) | TC-TOPLULUK-001 | Kısmen | aşağı çekerek kapatma yalnız iOS'ta (erişilebilirlik düzeltmesi). 1.6.6 (`9ad24e77`) ile geldi |
| 38 | `CommunityQuestions` | Hekim, kurum | — | TC-TOPLULUK-012, TC-ROL-004 | Elle | test hesabı |
| 39 | `Bookmarks` | Oturumlu | `profile/patient-you-dashboard-health` (yalnız açılış: "Profiller" ve "Gönderiler" sekmeleri; yalnız Android) | TC-TOPLULUK-011, TC-UZMAN-006, TC-PROFIL-004 | Kısmen | kaydetme ve kaldırma elle |
| 40 | `MyPosts` | Oturumlu | — | TC-TOPLULUK-011 | Elle | yok (bugün otomatikleşebilir) |
| 41 | `CreatePost` | — | — | — | Ölü rota | Eski topluluk |
| 42 | `SelectTopic` | — | — | — | Ölü rota | Eski topluluk |

### Mesajlar ve bildirimler (§2.6)

| # | Ekran / rota | Rol | Otomatik test | Manuel senaryo | Durum | Engel / not |
|---|---|---|---|---|---|---|
| 43 | `Inbox` | Oturumlu (misafirde giriş penceresi) | `home/patient-home-top` (zil "Bildirimler" sekmesini, Hızlı erişim "Mesajlar" sekmesini açar) | TC-ANASAYFA-016, TC-MESAJ-001, 003, 009, 010, 012, TC-BILDIRIM-001, 002, 004, TC-BILDIRIM-012 | Kısmen | mesaj listesi ve sohbet yok |
| 44 | `MessageDetail` | Oturumlu | — | TC-MESAJ-001–008, 010–012, TC-BILDIRIM-004, 005, TC-UZMAN-005, TC-TEKLIF-011 | Elle | test verisi; test hesabı; gerçek cihaz; onay gerekli; erişilebilirlik düzeltmesi; bir kısmı elle kalır |
| 45 | `NewChat` | Oturumlu | — | TC-MESAJ-002 | Elle | yok (bugün otomatikleşebilir) |
| 46 | `PDFPreview` | Sohbet kullanıcıları | — | TC-MESAJ-005 | Elle | test hesabı |

### Konsültasyon ve talep (§2.7)

| # | Ekran / rota | Rol | Otomatik test | Manuel senaryo | Durum | Engel / not |
|---|---|---|---|---|---|---|
| 47 | `GeneralConsultation` | Herkes (ekranda koruma yok) | `profile/patient-profile-consultation-form` (profilden açılış: profil notu, profille sınırlı hizmet listesi, "Teklif al"da seçili hizmet; yalnız ilk adım, gönderilmez; yalnız Android), `quote/guest-consultation-entry-points` (misafir: ana sayfa kartı, profil düğmesi ve hizmetin "Teklif al"ı aynı formu açar; yalnız Android), `quote/patient-consultation-submit-cancel` (hasta: iki adım, hesaptan dolu iletişim, gönderim ve tam ekran başarı; kendi hekimimize; yalnız Android), `quote/guest-consultation-submit` (known-bug: misafir gönderimi 401; yalnız Android) | TC-TEKLIF-003, TC-ANASAYFA-009, TC-TEKLIF-012–015, TC-UZMAN-003, 004, TC-ROL-006 | Kısmen | genel form (ülke adımı) ve doğrulamalar bugün otomatikleşebilir; misafir gönderimi bilinen hata |
| 48 | `MyRequest` | Hasta | — | TC-TEKLIF-009, 010, TC-BILDIRIM-008 | Elle | test verisi; onay gerekli |
| 49 | `Consultations` | — | — | TC-BILDIRIM-011 | Ölü rota | Yalnız eski push'un `screen` alanı açabilir |
| 50 | `ConsultationContact` | — | — | — | Ölü rota | Eski akış |
| 51 | `ConsultationSuccess` | — | — | — | Ölü rota | Eski akış |

### Sen, Sağlığım ve ayarlar (§2.8)

| # | Ekran / rota | Rol | Otomatik test | Manuel senaryo | Durum | Engel / not |
|---|---|---|---|---|---|---|
| 52 | `You` | Oturumlu | `account/medication-add-edit-delete` (hastanın Sen'i: "İlaçlar" > "Tümünü gör", ayar düğmesi; yalnız Android), `profile/patient-you-dashboard-health` (hastanın üst bölümü, profil tamamlama kartı, profil önizleme, bölümlerin "Tümünü gör"ü ve boş durumları; yalnız Android), `roles/page-application-services` (başlıktaki profil menüsü > "Profesyonel profil ekle"; yalnız Android), `roles/you-business-patient-practitioner` (hastada ve hekimde hızlı bağlantılar, plan/kredi özeti ve bölümler; yalnız Android) | TC-PROFIL-001, TC-PROFIL-004, TC-ROL-003–005, 010, TC-PROFIL-013, TC-ROL-013 | Kısmen | diğer bölümler yok |
| 53 | `MyHealth` | Hasta, hekim | `profile/patient-you-dashboard-health` (beş satır ve her birinin ekranı; yalnız Android) | TC-PROFIL-004 | Otomatik | hekim kimliği denenmedi |
| 54 | `HealthMedications` | Hasta, hekim | `account/medication-add-edit-delete` (liste, "⋯", düzenle ve sil uyarıları; yalnız Android) | TC-PROFIL-001 | Otomatik | — |
| 55 | `MedicationAdd` | Hasta, hekim | `account/medication-add-edit-delete` (ad, gün, doz, saat, kaydet, düzenle; yalnız Android) | TC-PROFIL-001 | Otomatik | iOS: gün ve saat pencereleri (erişilebilirlik düzeltmesi) |
| 56 | `HealthAppointments` | Hasta, hekim | `profile/patient-you-dashboard-health` (aylık takvim, "bugün", boş durum; yalnız Android; 0942703b'de liste sunucudan gelmeye başladı ve "Randevularım" başlığı kalktı: akış güncellenene kadar o pakette ayrıldı) | TC-PROFIL-004, TC-PROFIL-013, TC-PROFIL-015 | Kısmen | BUG-012: boş kartta "yok" Android'de kesik (yalnız ekran görüntüsünde); randevulu hesap: test verisi; canlıda randevu ucu yok (404) |
| 57 | `HealthConsultations` | Hasta, hekim | `quote/patient-consultations-filters` (hasta: "Sen"den açılış, sayılı çipler ve toplamı, süzme, boş durum, aşağı çekerek yenileme), `quote/patient-consultation-submit-cancel` (hasta: bekleyen kart, "Konsültasyon Detayı", "Vazgeç", iptal ve "İptal edildi"; yalnız Android) | TC-TEKLIF-008, 011, 015 | Kısmen | e-posta kodu; test verisi (yanıtlanmış talep); erişilebilirlik düzeltmesi |
| 58 | `MyReviews` | Hasta, hekim | `profile/patient-you-dashboard-health` (yalnız açılış: "Değerlendirmelerim"; yalnız Android) | TC-PROFIL-004, TC-UZMAN-009 | Kısmen | test verisi; onay gerekli |
| 59 | `YouSettings` | Oturumlu | `account/medication-add-edit-delete` ("Çıkış yap" ve onayı; yalnız Android), `roles/page-application-services` ("Hesap bilgileri" satırı), `profile/settings-sections-person` (hasta ve hekimde bölümler; yalnız Android), `profile/settings-sections-business` (kurumsal profilde bölümler; yazıldı, hesap bekliyor) | TC-PROFIL-001, TC-PROFIL-005 | Kısmen | kurum yöneticisi hesabı girişte reddediliyor (test hesabı) |
| 60 | `YouSettingsDetail` | Oturumlu | `roles/page-application-services` ("Hesap bilgileri"nin "Konum" satırı; yalnız Android), `profile/settings-sections-person` (hastada "Hesap bilgileri", "Uygulama ayarları"; hekimde "Profesyonel bilgiler"), `profile/settings-sections-business` ("Hesap bilgileri" ve "İşletme bilgileri" kurumsal profilde; hesap bekliyor) | TC-PROFIL-003 (destek talepleri, doğrulanmalı), TC-ROL-002, TC-PROFIL-005 | Kısmen | "Bilgilerim", "İşletme detayları" satırları; kurum yöneticisi hesabı |
| 61 | `YouSettingsEditor` | Oturumlu | `profile/settings-sections-person` ("Engellenen kullanıcılar" ve "Sosyal medya hesapları" yalnız okunur), `profile/patient-support-tickets-form` ("Destek": liste, filtreler, yeni talep formu; talep gönderilmez), `profile/settings-sections-business` ("Hesabını sil" yalnız okunur; hesap bekliyor) | TC-PROFIL-002 (hesap silme), TC-PROFIL-005–012, TC-PROFIL-014, TC-PROFIL-016, TC-PROFIL-017 | Kısmen | test hesabı; test verisi |
| 62 | `YouReviewSettingsEditor` | Bekleyen kurum başvurusu sahibi | — | — | Boşluk | — |
| 63 | `SupportTicketDetail` | Oturumlu | — | TC-PROFIL-010 | Elle | onay gerekli |

### İşletmem (§2.9)

| # | Ekran / rota | Rol | Otomatik test | Manuel senaryo | Durum | Engel / not |
|---|---|---|---|---|---|---|
| 64 | `MyBusiness` | Hekim, kurum yöneticisi ve üyesi | `roles/you-business-patient-practitioner` (hekimin satırları, "Yakında" satırları, Atlas bildirimi; yalnız Android), `roles/you-business-provider-admin` (kurumun satırları; kurum hesabının girişi düzelene kadar geçmiyor) | TC-LEAD-001, 002, TC-ROL-003, 004, 010, TC-ODEME-006, TC-ROL-012 | Kısmen | kurum yöneticisi: test hesabı; üye: test hesabı; onay gerekli |
| 65 | `BusinessLeadPool` | Hekim, kurum yöneticisi | — | TC-LEAD-003–005, 008–011 | Elle | test verisi; erişilebilirlik düzeltmesi; onay gerekli |
| 66 | `BusinessConsultations` | Hekim, kurum yöneticisi | — | TC-LEAD-005, 012 | Elle | test verisi; onay gerekli; erişilebilirlik düzeltmesi |
| 67 | `BusinessMessages` | Hekim, kurum yöneticisi | — | TC-MESAJ-011, 012 | Elle | test hesabı |
| 68 | `BusinessReviews` | Hekim, kurum | — | TC-ROL-004 | Elle | test hesabı |
| 69 | `BusinessReviewDetail` | Hekim, kurum | — | — | Boşluk | — |
| 70 | `BusinessMedia` | Hekim, kurum | — | TC-ROL-004 | Elle | test hesabı |
| 71 | `BusinessTeam` | Kurum | — | TC-ROL-004, 009, 010 | Elle | test hesabı; onay gerekli |
| 72 | `BusinessTeamInvite` | Kurum yöneticisi | — | TC-ROL-009, 010 | Elle | onay gerekli |
| 73 | `BusinessTeamInvitations` | Hekim, kullanıcı, kurum yöneticisi | `roles/you-business-patient-practitioner` (hekimde "Gelen davetler" > "Bekleyen istekler" açılıyor; yalnız Android) | TC-ROL-003, 010 | Kısmen | kabul/ret: onay gerekli |
| 74 | `TeamInviteJoin` | Herkes (bağlantıyla) | — | TC-ROL-011 | Elle | onay gerekli |
| 75 | `AtlasMyArticles` | Hekim, kurum | — | — | Boşluk | — |

### Plan, kredi ve ödeme (§2.10)

| # | Ekran / rota | Rol | Otomatik test | Manuel senaryo | Durum | Engel / not |
|---|---|---|---|---|---|---|
| 76 | `ManagePlan` | Hekim, kurum yöneticisi | — | TC-ODEME-001, 002, 006–008, 011, 012, TC-LISTE-004, 009, TC-LEAD-005, 006, 008, TC-BILDIRIM-005 | Elle | onay gerekli; erişilebilirlik düzeltmesi; test verisi; gerçek cihaz |
| 77 | `WalletTransactions` | Hekim, kurum yöneticisi | — | TC-ODEME-010 | Elle | yok (bugün otomatikleşebilir) |
| 78 | `CreditUsage` | Hekim, kurum yöneticisi | — | TC-ODEME-010 | Elle | yok (bugün otomatikleşebilir) |
| 79 | `SubscriptionModal` | Hekim, kurum yöneticisi | — | TC-ODEME-004, 006–009, 011 | Elle | onay gerekli; erişilebilirlik düzeltmesi; test verisi |
| 80 | `BuyCreditModal` | Hekim, kurum yöneticisi | — | TC-ODEME-002–004, TC-LEAD-007 | Elle | onay gerekli; erişilebilirlik düzeltmesi; test verisi |
| 81 | `CheckoutWebView` | Ödeme yapan | — | TC-ODEME-002, 004, 006, 008, 013, TC-LISTE-008 | Elle | onay gerekli; erişilebilirlik düzeltmesi; test verisi; bir kısmı elle kalır |
| 82 | `PaymentSuccess` | Uygulama içinden ödeyen | — | TC-ODEME-002, 005, 006, 013, TC-LISTE-008 | Elle | onay gerekli; erişilebilirlik düzeltmesi; test verisi; bir kısmı elle kalır |

### Liste satışı (§2.11)

| # | Ekran / rota | Rol | Otomatik test | Manuel senaryo | Durum | Engel / not |
|---|---|---|---|---|---|---|
| 83 | `ListSalesCatalog` | Hekim, kurum yöneticisi | — | TC-LISTE-005 | Elle | yok (bugün otomatikleşebilir) |
| 84 | `ListSaleDetail` | Hekim, kurum yöneticisi | — | TC-LISTE-006, 009 | Elle | test verisi; onay gerekli; erişilebilirlik düzeltmesi |
| 85 | `ListSaleForm` | Hekim, kurum yöneticisi | — | TC-LISTE-002, 003, TC-LISTE-007, 008 | Elle | test hesabı; test verisi; onay gerekli |
| 86 | `ListSaleSubscriptions` | Hekim, kurum yöneticisi | — | TC-LISTE-001, TC-LISTE-004 | Elle | test hesabı; test verisi |
| 87 | `ListSaleSubscriptionDetail` | Hekim, kurum yöneticisi | — | TC-LISTE-001, TC-PROFIL-002, TC-LISTE-008–010 | Elle | test hesabı; test verisi |
| 88 | `ListSaleNextPeriodAnswers` | Hekim, kurum yöneticisi | — | — | Boşluk | — |
| 89 | `ListSaleUpgrade` | Hekim, kurum yöneticisi | — | TC-LISTE-002, TC-LISTE-010 | Elle | test hesabı; test verisi |
| 90 | `ListSaleRequests` | Hekim, kurum yöneticisi | — | TC-LISTE-004, 011 | Elle | onay gerekli; erişilebilirlik düzeltmesi |
| 91 | `ListSaleRequestDetail` | Hekim, kurum yöneticisi | — | TC-LISTE-011, TC-LISTE-012 | Elle | onay gerekli; erişilebilirlik düzeltmesi |
| 92 | `ListSaleRequestCreate` | Hekim, kurum yöneticisi | — | TC-LISTE-011, TC-LISTE-012 | Elle | onay gerekli; erişilebilirlik düzeltmesi |

### Ortak web görünümleri (§2.12)

| # | Ekran / rota | Rol | Otomatik test | Manuel senaryo | Durum | Engel / not |
|---|---|---|---|---|---|---|
| 93 | `InAppBrowser` | Herkes | — | TC-BILDIRIM-007 | Elle | gerçek cihaz |
| 94 | `LegalDocument` | Herkes | `quote/draft-resume-legal-signout` (teklif formunun KVKK ve gizlilik bağlantılarından: başlık, Hizmet Koşulları değil; yalnız Android), `quote/draft-kvkk-link-document` (known-bug, BUG-010) | TC-TEKLIF-007 | Kısmen | gizlilik metninin içeriği erişilebilirlik ağacında yok (ekran görüntüsü); iOS pencerenin içini gizliyor |

### Rota olmayan global pencereler ve katmanlar (§2.13)

| # | Ad | Rol | Otomatik test | Manuel senaryo | Durum | Engel / not |
|---|---|---|---|---|---|---|
| G1 | `AuthSheet` (giriş penceresi) | Misafir | `auth/guest-auth-sheet-back`, `profile/guest-profile-actions-auth`, `community/guest-write-actions-auth`, `community/guest-post-options-auth` | TC-GIRIS-018, TC-TOPLULUK-003, 004, TC-UZMAN-002, TC-ROL-006, TC-TEKLIF-008, TC-ACILIS-004 | Otomatik | — |
| G2 | `IdentitySwitchModal` | Çok kimlikli oturumlu kullanıcı | — | TC-ROL-005 | Elle | erişilebilirlik düzeltmesi |
| G3 | `AccountMenuSheetHost` (hesap menüsü) | Oturumlu | `home/patient-home-top` (açılır, satırları yalnız Android'de, kapanır) | TC-ANASAYFA-016, TC-ROL-003, 005 | Kısmen | satırların açtığı ekranlar yok |
| G4 | `QuoteSheetHost` + `QuoteGuideSheetHost` | Herkes | `quote/places-summary-by-country` (yer seçimi ve özet, yalnız Android), `quote/step-navigation-locks` (adım geçişleri, "Devam" kilitleri, geri oku ve geri tuşu, yalnız Android), `quote/contact-step-validation` (iletişim adımının doğrulamaları, misafir ve hasta, yalnız Android), `quote/draft-resume-legal-signout` (taslak, yasal bağlantılar, çıkışta silinme; yalnız Android) | TC-TEKLIF-001, 002, TC-ANASAYFA-007, TC-TEKLIF-004–008, TC-ROL-006 | Kısmen | iOS pencerenin içini gizliyor; diğer adımlar bugün otomatikleşebilir; gönderim onay gerekli |
| G5 | Acil durum penceresi | Herkes | `emergency/emergency-number-by-country` (TC-ACIL-002 1, 2, 6: izin yokken 112, izin verilince satırlar, İstanbul'da 112; yalnız Android), `emergency/patient-nearest-facilities` (TC-ACIL-003 1–2: hastada izinle pencere sırası, satırların aramayı bitirmesi; yalnız Android) | TC-ACIL-001, TC-ANASAYFA-004, TC-ACIL-002–008 | Kısmen | emülatör taze konum vermiyor, satırlar "Yakında ara"da kalır: kurum adı ve mesafe (TC-ACIL-003 2) telefonda elle; ülke ya da konum değiştiren adımlar (TC-ACIL-002 3–5, TC-ACIL-003 3–4) gerçek cihaz: uygulama yalnız yaklaşık konum istiyor; diğerleri bugün otomatikleşebilir; arama düğmesine dokunulmaz; BUG-011 |
| G6 | `CreatePostSheetHost` | Oturumlu | `community/post-type-standard-form` (hastanın "Ne paylaşmak istersin?" penceresi: "Toplulukta paylaş" grubu ve beş seçenek, hekime özgüler yok; yalnız Android) | TC-TOPLULUK-007, 012 | Kısmen | Hekimin seçenekleri (TC-TOPLULUK-012) elle; iOS'ta pencerenin içi görünmüyor (erişilebilirlik düzeltmesi) |
| G7 | `CommunityPostOptionsSheetHost` (gönderi ⋯) | Oturumlu | `community/guest-post-options-auth` (misafirde kartın ve ayrıntının "⋯"ı menü yerine giriş penceresini açar; yalnız Android) | TC-TOPLULUK-004 | Kısmen | Oturumlu menü (Düzenle, Sil, engelle, şikâyet) elle: onay gerekli |
| G8 | `CommentBottomSheetHost` | — | — | — | Ölü rota | Açan yer yok |
| G9 | `BusinessSheetHost` (10 pencere) | Profesyonel kimlikler | — | TC-LEAD-004–012, TC-TEKLIF-011, TC-ROL-010, 011 | Elle | test verisi; erişilebilirlik düzeltmesi; onay gerekli |
| G10 | `NotificationPermissionSheetHost` | Oturumlu | — | TC-BILDIRIM-003 | Elle | yok (bugün otomatikleşebilir) |
| G11 | Gerçek zamanlı bildirim şeridi | Oturumlu | — | TC-MESAJ-010 | Elle | test hesabı; gerçek cihaz |
| G12 | `ForceUpdateGate` | Herkes | — | TC-BILDIRIM-009 | Elle | test verisi |
| G13 | `NoConnectionOverlay` | Herkes | — | TC-BILDIRIM-010, TC-UZMAN-010 | Elle | yok (bugün otomatikleşebilir) |
| G14 | `ErrorBoundary` | Herkes | — | — | Boşluk | — |
| G15 | `LocationAccessModalHost` (konum izni / servis penceresi) | Herkes | `home/nearby-location-denied` (izin reddi, yalnız Android) | TC-ANASAYFA-018–020, TC-ARAMA-004, TC-ACIL-001, TC-ACIL-005 | Otomatik | metni 9ad24e77'de değişti, akış güncellenmeli; servis kapalı dalı (020) elle kalır |
| G16 | `BookingSheetHost` (randevu talebi) | Üye (misafirde giriş penceresi) | — | TC-UZMAN-012–015 | Elle | test verisi (randevu alınabilen hekim); erişilebilirlik düzeltmesi; onay gerekli |

## Güncelleme

- Yeni bir Maestro akışı eklenince ilgili satırın "Otomatik test" sütununa yazılır; durum yukarıdaki kurallara göre değişir ve özet sayıları yeniden hesaplanır.
- `known-bug` etiketli akışlar durumu değiştirmez; düzelip etiketi `regression` olduğunda sayılır.
- Uygulamaya yeni ekran gelince önce `docs/app-map.md` güncellenir, sonra bu tabloya satır eklenir.

> 2026-11-13, 1.6.7 (256, `a93674e7`): arama baştan yazıldı (`a20f0b63`). `GlobalSearchFocus` ekranı silindi; ana sayfa araması Keşfet içinde açılıyor ve `GlobalSearchResults` satırı artık Keşfet'in sonuç ekranını (`SearchResults`) anlatıyor. `search/` altındaki üç akış ve TC-ARAMA-001…010 yeni ekrana göre güncellenene kadar bu satırlar fiilen "Boşluk"tur. Hekim ve klinik için yeni "Randevular" ekranı (`ProviderAppointments`) TC-ROL-013 ile elle kapsanır. Ayrıntı: `projects/medifinder/test-plans/0942703b-a93674e7/report.md`.
