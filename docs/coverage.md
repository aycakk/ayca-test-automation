# Test kapsamı (Android)

| | |
|---|---|
| Uygulama | `mf-mobile` (ekran listesi `docs/app-map.md`'den) |
| Ekran listesi | `docs/app-map.md` bölüm 2 (95 ekran) ve bölüm 2.13 (rota olmayan 15 global pencere ve katman) |
| Otomatik testler | `maestro/flows/` altında 32 akış: `auth/` 24 (smoke 2, regression 21, known-bug 1; 3'ü yalnız Android), `home/` 4 (1'i yalnız Android), `account/` 1, `community/` 1, `roles/` 2 (regression 1, known-bug 1); `account/`, `community/` ve `roles/` yalnız Android. Bütün akışlar 2026-11-04'te emülatörde koşuldu |
| Manuel senaryolar | `docs/test-cases/auth-session.md`: 36 senaryo (20 otomatik, 16 engelli), `qa-automation`'dan aktarıldı. `home.md`: 20 senaryo (1 otomatik, 15 yazılabilir, 1 engelli, 3 elle kalır), koddan yazıldı (2026-11-02; 018–020 taslak, test planı `d3c1e889-219c80d0`). `profile-settings.md`: 3 (engelli). Test planı `219c80d0-9ad24e77` (2026-11-03) koddan 16 taslak ekledi: `search.md` 4, `my-request-quote.md` 3, `list-sales.md` 3, `roles-permissions.md` 2, `profile-settings.md` 2, `community.md` 1, `emergency.md` 1 |
| Platform | Android, gerçek cihaz (Samsung SM-A176U1). iOS yolu scriptlerde duruyor, bu kapsam tablosu Android içindir |

**Durumlar**
- **Otomatik:** En az bir Maestro akışı ekranı açıp içeriğini doğruluyor. Ekranın kalan işlevleri manuel senaryolarda olabilir. Yalnız "pencere açıldı" kontrolü otomatik sayılmaz.
- **Kısmen:** Bir akış ekranın bir bölümünü doğruluyor; kalanı manuel senaryolarda ya da engelli.
- **Elle:** Ekranın ana işlevi yalnız manuel senaryolarla test ediliyor.
- **Ölü rota:** Navigator'a kayıtlı ama uygulamanın hiçbir yerinden açılmıyor.
- **Boşluk:** Ne otomatik ne manuel senaryo var.

Engel sütunu, ekranın tam otomasyonunu bekleten şeyi yazar: test hesabı, erişilebilirlik düzeltmesi, gerçek cihaz ya da yok (bugün otomatikleşebilir).

## Özet

| | Ekran (95) | Global pencere ve katman (15) |
|---|---|---|
| Otomatik test edilen (tamamen ya da kısmen) | 16 | 2 |
| Yalnız elle test edilen | 11 | 2 |
| Ölü rota | 10 | 1 |
| Boşluk | 58 | 10 |

## Kritik akışlar

| # | Akış | Durum | Otomatik test | Manuel senaryo | Engel |
|---|---|---|---|---|---|
| 1 | Açılış ve misafir girişi | Otomatik | `auth/continue-as-guest`, `auth/signin-back-to-welcome` | TC-GIRIS-016, 017 | — |
| 2 | Arama ve profil görüntüleme | Boşluk | — | — | — |
| 3 | Topluluk okuma (misafir) | Boşluk | — | — | — |
| 4 | Misafir korumaları | Otomatik | `auth/guest-auth-sheet-back` (giriş penceresi) | TC-GIRIS-018 | Diğer misafir korumaları için senaryo yok |
| 5 | E-posta ve şifreyle giriş | Otomatik | `auth/signin-screen`, form doğrulamaları (`auth/signin-*`, 10 akış), hasta hesabıyla gerçek giriş (`auth/signin-email-password`), yanlış şifre (`auth/signin-wrong-password`) | TC-GIRIS-001–014, 023 | TC-GIRIS-014: test hesabı (hasta hesabının kullanıcı adı kayıtlı değil) |
| 6 | Yeni hesap: kayıt ve kod doğrulama | Otomatik | `auth/register-tab`, e-posta doğrulamaları (`auth/register-*`) | TC-GIRIS-101–115 | e-posta kodu (TC-GIRIS-106–115); onay gerekli (hesap açma) |
| 7 | Şifre sıfırlama ve giriş bağlantısı | Otomatik | `auth/forgot-password-without-identifier`, `auth/forgot-password-back-keeps-form` | TC-GIRIS-015, 022, 024 | e-posta kodu (bağlantının gönderilmesi) |
| 8 | Çıkış ve oturumun korunması | Elle | — | TC-GIRIS-021 | test hesabı |
| 9 | "Ücretsiz teklif al" (misafir ve girişli) | Boşluk | — | — | — |
| 10 | Teklif → hesap → giriş bağlantısı → Talebim | Boşluk | — | — | — |
| 11 | Talebim: teklifler ve klinik seçimi | Boşluk | — | — | — |
| 12 | Doğrudan konsültasyon ve kliniğin yanıtı | Boşluk | — | — | — |
| 13 | Mesajlaşma (metin, medya, ses) | Boşluk | — | — | — |
| 14 | Lead satın alma | Boşluk | — | — | — |
| 15 | Kredi ve abonelik ödemesi | Boşluk | — | — | — |
| 16 | Liste satışı | Boşluk | — | — | — |
| 17 | Rol yetkileri ve kimlik değiştirme | Boşluk | — | — | — |
| 18 | Profesyonel başvuru ve ekip | Boşluk | — | — | — |
| 19 | Acil durum | Boşluk | — | — | — |
| 20 | Push ve universal link | Boşluk | — | — | — |
| 21 | Profil ve ayarlar | Boşluk | — | — | — |
| 22 | Hesap silme | Boşluk | — | — | — |
| 23 | Topluluk yazma: gönderi, yorum, tepki, kaydetme, ⋯ menüsü | Boşluk | — | — | — |
| 24 | Değerlendirmeler ve ilaçlar | Boşluk | — | — | — |

## Ekranlar

### Açılış, giriş ve kayıt (app-map §2.1)

| # | Ekran / rota | Rol | Otomatik test | Manuel senaryo | Durum | Engel / not |
|---|---|---|---|---|---|---|
| 1 | `Welcome` | Oturumsuz (temiz kurulum) | `auth/continue-as-guest`, `auth/signin-back-to-welcome` (her giriş akışı buradan başlar); oturumluyken yeniden açılışta gelmemesi `auth/signin-session-kept` | TC-GIRIS-016, 017, 021 | Otomatik | — |
| 2 | `SignIn` | Oturumsuz; misafirde giriş penceresi içinde | `auth/signin-*` (14 akış), `auth/register-*` (5 akış, kayıtlı e-posta `auth/register-registered-email` dahil) | TC-GIRIS-001–014, 021, 023, 101–105 | Otomatik | kullanıcı adıyla giriş: test hesabı |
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
| 12 | `SetupProvider` | Oturumlu | `roles/page-application-services` ("Sayfanı bulalım": kayıtlarda olmayan ad, "Şimdi ekleyin."; yalnız Android) | TC-ROL-002 (ön koşul) | Kısmen | var olan kaydı seçmek yok |
| 13 | `whatAreYouDoing` | Oturumlu | `roles/page-application-services` ("Klinik / poliklinik") | TC-ROL-002 (ön koşul) | Kısmen | diğer sayfa türleri yok |
| 14 | `Expertise` | Oturumlu (hekim başvurusu) | — | — | Boşluk | — |
| 15 | `ProfileManualAdd` | Oturumlu (kurum başvurusu) | `roles/page-application-services` (hesabın kendi ülke ve şehri, web sitesi boş; yalnız Android) | TC-ROL-002 (ön koşul) | Kısmen | "Devam et" kişisel hesabın konumunu ve web sitesini yazıyor (BUG-006) |
| 16 | `WhatIsYourService` | Oturumlu | `roles/page-application-services` (öneri çipleri, uzmanlığa göre gruplu hizmet penceresi, arama; yalnız Android); `roles/service-search-turkish-i` (`known-bug`: küçük harfle "implant", BUG-005) | TC-ROL-002 | Kısmen | iOS: erişilebilirlik düzeltmesi; bekleyen başvuru önizlemesi: test verisi |
| 17 | `UploadFile` | Oturumlu | — | — | Boşluk | — |
| 18 | `ClaimVerification` | Oturumlu | — | — | Boşluk | — |
| 19 | `ClaimSuccess` | — | — | — | Ölü rota | Açan yer yok |
| 20 | `ApplicationBlocked` | Başvuru sahibi | — | — | Boşluk | — |
| 21 | `MyApplications` | Oturumlu | — | TC-ROL-001 | Elle | test hesabı; test verisi (başvuru durumları) |
| 22 | `ApplicationPreview` | Bekleyen başvurusu olan | — | — | Boşluk | — |

### Ana sayfa ve arama (§2.3)

| # | Ekran / rota | Rol | Otomatik test | Manuel senaryo | Durum | Engel / not |
|---|---|---|---|---|---|---|
| 23 | `ExploreHome` | Herkes | `home/nearby-location-denied` (Yakınımdakiler: izin reddi penceresi, yalnız Android), `home/guest-messages-shortcut-auth` (misafirde Hızlı erişim "Mesajlar": giriş penceresi), `home/patient-home-top` (hesapla üst çubuk: kimlik çipi, zil, "Senin için" sırası) | TC-ANASAYFA-001–020 | Otomatik | yok (bugün otomatikleşebilir); üyede eczane araması: onay gerekli, gerçek cihaz; konumun Ayarlar'dan açılması (019, 020) elle kalır |
| 24 | `SearchExplore` | Herkes | — | — | Boşluk | — |
| 25 | `SearchFocus` (Keşfet) | Herkes | — | — | Boşluk | — |
| 26 | `SearchResults` (Keşfet) | Herkes | — | TC-ARAMA-001–004 (hangi rotada koştuğu doğrulanmalı) | Elle | yok (bugün otomatikleşebilir) |
| 27 | `GlobalSearchFocus` | Herkes | — | — | Boşluk | — |
| 28 | `GlobalSearchResults` | Herkes | — | TC-ARAMA-001–004 | Elle | yok (bugün otomatikleşebilir) |
| 29 | `FindProviders` | Kayıt sonrası üye | — | — | Boşluk | — |

### Profil ve değerlendirme (§2.4)

| # | Ekran / rota | Rol | Otomatik test | Manuel senaryo | Durum | Engel / not |
|---|---|---|---|---|---|---|
| 30 | `UserProfileScreen` | Herkes | — | — | Boşluk | — |
| 31 | `ProfileDetailScreen` | Herkes | — | — | Boşluk | — |
| 32 | `WriteReview` | Oturumlu | — | — | Boşluk | — |
| 33 | `ProviderPagerModal` | — | — | — | Ölü rota | İçerik kaldırılmış |

### Topluluk (§2.5)

| # | Ekran / rota | Rol | Otomatik test | Manuel senaryo | Durum | Engel / not |
|---|---|---|---|---|---|---|
| 34 | `CommunityMain` | Herkes okur | — | — | Boşluk | — |
| 35 | `CommunityPostDetailV3` | Herkes okur | — | — | Boşluk | — |
| 36 | `Compose` | Oturumlu | `community/question-service-catalog` (soru formu: "+", "Soru sor", hizmet çipleri, paylaşmadan çıkış; yalnız Android) | TC-TOPLULUK-001 | Kısmen | gönderi paylaşma yok (onay gerekli); BUG-004: Android geri tuşu formu sormadan kapatıyor |
| 37 | `ComposeCrop` | Oturumlu | — | — | Boşluk | — |
| 95 | `ComposeServiceCatalog` | Oturumlu (soru formu) | `community/question-service-catalog` (hızlı kaydırma, arama, seçim, kapatma düğmesi ve geri tuşu; yalnız Android) | TC-TOPLULUK-001 | Kısmen | aşağı çekerek kapatma yalnız iOS'ta (erişilebilirlik düzeltmesi). 1.6.6 (`9ad24e77`) ile geldi |
| 38 | `CommunityQuestions` | Hekim, kurum | — | — | Boşluk | — |
| 39 | `Bookmarks` | Oturumlu | — | — | Boşluk | — |
| 40 | `MyPosts` | Oturumlu | — | — | Boşluk | — |
| 41 | `CreatePost` | — | — | — | Ölü rota | Eski topluluk |
| 42 | `SelectTopic` | — | — | — | Ölü rota | Eski topluluk |

### Mesajlar ve bildirimler (§2.6)

| # | Ekran / rota | Rol | Otomatik test | Manuel senaryo | Durum | Engel / not |
|---|---|---|---|---|---|---|
| 43 | `Inbox` | Oturumlu (misafirde giriş penceresi) | `home/patient-home-top` (zil "Bildirimler" sekmesini, Hızlı erişim "Mesajlar" sekmesini açar) | TC-ANASAYFA-016 | Kısmen | mesaj listesi ve sohbet yok |
| 44 | `MessageDetail` | Oturumlu | — | — | Boşluk | — |
| 45 | `NewChat` | Oturumlu | — | — | Boşluk | — |
| 46 | `PDFPreview` | Sohbet kullanıcıları | — | — | Boşluk | — |

### Konsültasyon ve talep (§2.7)

| # | Ekran / rota | Rol | Otomatik test | Manuel senaryo | Durum | Engel / not |
|---|---|---|---|---|---|---|
| 47 | `GeneralConsultation` | Herkes (ekranda koruma yok) | — | TC-TEKLIF-003, TC-ANASAYFA-009 | Elle | yok (bugün otomatikleşebilir; gönderim onay gerekli) |
| 48 | `MyRequest` | Hasta | — | — | Boşluk | — |
| 49 | `Consultations` | — | — | — | Ölü rota | Yalnız eski push'un `screen` alanı açabilir |
| 50 | `ConsultationContact` | — | — | — | Ölü rota | Eski akış |
| 51 | `ConsultationSuccess` | — | — | — | Ölü rota | Eski akış |

### Sen, Sağlığım ve ayarlar (§2.8)

| # | Ekran / rota | Rol | Otomatik test | Manuel senaryo | Durum | Engel / not |
|---|---|---|---|---|---|---|
| 52 | `You` | Oturumlu | `account/medication-add-edit-delete` (hastanın Sen'i: "İlaçlar" > "Tümünü gör", ayar düğmesi; yalnız Android), `roles/page-application-services` (başlıktaki profil menüsü > "Profesyonel profil ekle"; yalnız Android) | TC-PROFIL-001 | Kısmen | diğer bölümler yok |
| 53 | `MyHealth` | Hasta, hekim | — | — | Boşluk | — |
| 54 | `HealthMedications` | Hasta, hekim | `account/medication-add-edit-delete` (liste, "⋯", düzenle ve sil uyarıları; yalnız Android) | TC-PROFIL-001 | Otomatik | — |
| 55 | `MedicationAdd` | Hasta, hekim | `account/medication-add-edit-delete` (ad, gün, doz, saat, kaydet, düzenle; yalnız Android) | TC-PROFIL-001 | Otomatik | iOS: gün ve saat pencereleri (erişilebilirlik düzeltmesi) |
| 56 | `HealthAppointments` | Hasta, hekim | — | — | Boşluk | — |
| 57 | `HealthConsultations` | Hasta, hekim | — | — | Boşluk | — |
| 58 | `MyReviews` | Hasta, hekim | — | — | Boşluk | — |
| 59 | `YouSettings` | Oturumlu | `account/medication-add-edit-delete` ("Çıkış yap" ve onayı; yalnız Android), `roles/page-application-services` ("Hesap bilgileri" satırı) | TC-PROFIL-001 | Kısmen | diğer satırlar yok |
| 60 | `YouSettingsDetail` | Oturumlu | `roles/page-application-services` ("Hesap bilgileri"nin "Konum" satırı; yalnız Android) | TC-PROFIL-003 (destek talepleri, doğrulanmalı), TC-ROL-002 | Kısmen | diğer bölümler yok |
| 61 | `YouSettingsEditor` | Oturumlu | — | TC-PROFIL-002 (hesap silme) | Elle | test hesabı; test verisi |
| 62 | `YouReviewSettingsEditor` | Bekleyen kurum başvurusu sahibi | — | — | Boşluk | — |
| 63 | `SupportTicketDetail` | Oturumlu | — | — | Boşluk | — |

### İşletmem (§2.9)

| # | Ekran / rota | Rol | Otomatik test | Manuel senaryo | Durum | Engel / not |
|---|---|---|---|---|---|---|
| 64 | `MyBusiness` | Hekim, kurum yöneticisi ve üyesi | — | — | Boşluk | — |
| 65 | `BusinessLeadPool` | Hekim, kurum yöneticisi | — | — | Boşluk | — |
| 66 | `BusinessConsultations` | Hekim, kurum yöneticisi | — | — | Boşluk | — |
| 67 | `BusinessMessages` | Hekim, kurum yöneticisi | — | — | Boşluk | — |
| 68 | `BusinessReviews` | Hekim, kurum | — | — | Boşluk | — |
| 69 | `BusinessReviewDetail` | Hekim, kurum | — | — | Boşluk | — |
| 70 | `BusinessMedia` | Hekim, kurum | — | — | Boşluk | — |
| 71 | `BusinessTeam` | Kurum | — | — | Boşluk | — |
| 72 | `BusinessTeamInvite` | Kurum yöneticisi | — | — | Boşluk | — |
| 73 | `BusinessTeamInvitations` | Hekim, kullanıcı, kurum yöneticisi | — | — | Boşluk | — |
| 74 | `TeamInviteJoin` | Herkes (bağlantıyla) | — | — | Boşluk | — |
| 75 | `AtlasMyArticles` | Hekim, kurum | — | — | Boşluk | — |

### Plan, kredi ve ödeme (§2.10)

| # | Ekran / rota | Rol | Otomatik test | Manuel senaryo | Durum | Engel / not |
|---|---|---|---|---|---|---|
| 76 | `ManagePlan` | Hekim, kurum yöneticisi | — | — | Boşluk | — |
| 77 | `WalletTransactions` | Hekim, kurum yöneticisi | — | — | Boşluk | — |
| 78 | `CreditUsage` | Hekim, kurum yöneticisi | — | — | Boşluk | — |
| 79 | `SubscriptionModal` | Hekim, kurum yöneticisi | — | — | Boşluk | — |
| 80 | `BuyCreditModal` | Hekim, kurum yöneticisi | — | — | Boşluk | — |
| 81 | `CheckoutWebView` | Ödeme yapan | — | — | Boşluk | — |
| 82 | `PaymentSuccess` | Uygulama içinden ödeyen | — | — | Boşluk | — |

### Liste satışı (§2.11)

| # | Ekran / rota | Rol | Otomatik test | Manuel senaryo | Durum | Engel / not |
|---|---|---|---|---|---|---|
| 83 | `ListSalesCatalog` | Hekim, kurum yöneticisi | — | — | Boşluk | — |
| 84 | `ListSaleDetail` | Hekim, kurum yöneticisi | — | — | Boşluk | — |
| 85 | `ListSaleForm` | Hekim, kurum yöneticisi | — | TC-LISTE-002, 003 | Elle | test hesabı; test verisi; onay gerekli |
| 86 | `ListSaleSubscriptions` | Hekim, kurum yöneticisi | — | TC-LISTE-001 | Elle | test hesabı; test verisi |
| 87 | `ListSaleSubscriptionDetail` | Hekim, kurum yöneticisi | — | TC-LISTE-001, TC-PROFIL-002 | Elle | test hesabı; test verisi |
| 88 | `ListSaleNextPeriodAnswers` | Hekim, kurum yöneticisi | — | — | Boşluk | — |
| 89 | `ListSaleUpgrade` | Hekim, kurum yöneticisi | — | TC-LISTE-002 | Elle | test hesabı; test verisi |
| 90 | `ListSaleRequests` | Hekim, kurum yöneticisi | — | — | Boşluk | — |
| 91 | `ListSaleRequestDetail` | Hekim, kurum yöneticisi | — | — | Boşluk | — |
| 92 | `ListSaleRequestCreate` | Hekim, kurum yöneticisi | — | — | Boşluk | — |

### Ortak web görünümleri (§2.12)

| # | Ekran / rota | Rol | Otomatik test | Manuel senaryo | Durum | Engel / not |
|---|---|---|---|---|---|---|
| 93 | `InAppBrowser` | Herkes | — | — | Boşluk | — |
| 94 | `LegalDocument` | Herkes | — | — | Boşluk | — |

### Rota olmayan global pencereler ve katmanlar (§2.13)

| # | Ad | Rol | Otomatik test | Manuel senaryo | Durum | Engel / not |
|---|---|---|---|---|---|---|
| G1 | `AuthSheet` (giriş penceresi) | Misafir | `auth/guest-auth-sheet-back` | TC-GIRIS-018 | Otomatik | — |
| G2 | `IdentitySwitchModal` | Çok kimlikli oturumlu kullanıcı | — | — | Boşluk | — |
| G3 | `AccountMenuSheetHost` (hesap menüsü) | Oturumlu | `home/patient-home-top` (açılır, satırları yalnız Android'de, kapanır) | TC-ANASAYFA-016 | Kısmen | satırların açtığı ekranlar yok |
| G4 | `QuoteSheetHost` + `QuoteGuideSheetHost` | Herkes | — | TC-TEKLIF-001, 002, TC-ANASAYFA-007 | Elle | yok (bugün otomatikleşebilir; gönderim onay gerekli) |
| G5 | Acil durum penceresi | Herkes | — | TC-ACIL-001, TC-ANASAYFA-004 | Elle | yok (bugün otomatikleşebilir; arama düğmesine dokunulmaz) |
| G6 | `CreatePostSheetHost` | Oturumlu | — | — | Boşluk | — |
| G7 | `CommunityPostOptionsSheetHost` (gönderi ⋯) | Oturumlu | — | — | Boşluk | — |
| G8 | `CommentBottomSheetHost` | — | — | — | Ölü rota | Açan yer yok |
| G9 | `BusinessSheetHost` (10 pencere) | Profesyonel kimlikler | — | — | Boşluk | — |
| G10 | `NotificationPermissionSheetHost` | Oturumlu | — | — | Boşluk | — |
| G11 | Gerçek zamanlı bildirim şeridi | Oturumlu | — | — | Boşluk | — |
| G12 | `ForceUpdateGate` | Herkes | — | — | Boşluk | — |
| G13 | `NoConnectionOverlay` | Herkes | — | — | Boşluk | — |
| G14 | `ErrorBoundary` | Herkes | — | — | Boşluk | — |
| G15 | `LocationAccessModalHost` (konum izni / servis penceresi) | Herkes | `home/nearby-location-denied` (izin reddi, yalnız Android) | TC-ANASAYFA-018–020, TC-ARAMA-004, TC-ACIL-001 | Otomatik | metni 9ad24e77'de değişti, akış güncellenmeli; servis kapalı dalı (020) elle kalır |

## Güncelleme

- Yeni bir Maestro akışı eklenince ilgili satırın "Otomatik test" sütununa yazılır; durum yukarıdaki kurallara göre değişir ve özet sayıları yeniden hesaplanır.
- `known-bug` etiketli akışlar durumu değiştirmez; düzelip etiketi `regression` olduğunda sayılır.
- Uygulamaya yeni ekran gelince önce `docs/app-map.md` güncellenir, sonra bu tabloya satır eklenir.
