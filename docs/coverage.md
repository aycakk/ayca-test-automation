# Test kapsamı (iOS)

| | |
|---|---|
| Uygulama | `mf-mobile` `9992edf8` (1.6.5, build 19) |
| Ekran listesi | `docs/app-map.md` bölüm 2 (94 ekran) ve bölüm 2.13 (rota olmayan 14 global pencere ve katman) |
| Otomatik testler | `maestro/flows/` içeriği, 2026-10-27 19:40: 40 akış (smoke 9, regression 18, known-bug 3, signed-in 11: hasta hesabıyla 6, hekim hesabıyla 3, kurum yöneticisi hesabıyla 1, hasta ve hekim hesaplarıyla birlikte 1) ve dil turu (`maestro/language/welcome.yaml`) |
| Manuel senaryolar | `docs/test-cases/` (170 senaryo: P0 36, P1 94, P2 40; Topluluk ve Arama senaryoları taslak) |
| Platform | Yalnız iOS. Android henüz kurulmadı; Android'de hiçbir ekran test edilmiyor |

**Durumlar**
- **Otomatik:** En az bir Maestro akışı ekranı açıp içeriğini doğruluyor. Ekranın kalan işlevleri manuel senaryolarda olabilir. Yalnız "pencere açıldı" kontrolü otomatik sayılmaz.
- **Elle:** Ekranın ana işlevi yalnız manuel senaryolarla test ediliyor.
- **Ölü rota:** Navigator'a kayıtlı ama uygulamanın hiçbir yerinden açılmıyor (eski biçimli push ile açılma ihtimali TC-BILDIRIM-010'da).
- **Boşluk:** Ne otomatik ne manuel senaryo var.

Engel sütunu, ekranın tam otomasyonunu bekleten şeyi yazar: test hesabı, erişilebilirlik düzeltmesi, gerçek cihaz ya da yok (bugün otomatikleşebilir).

## Özet

| | Ekran (94) | Global pencere ve katman (14) |
|---|---|---|
| Otomatik test edilen | 28 | 0 (4'ünün yalnız açıldığı kontrol ediliyor) |
| Yalnız elle test edilen | 45 | 12 |
| Ölü rota | 10 | 1 |
| Boşluk | 11 | 1 |

- Otomatik 28 ekranın 14'ü misafir ya da oturumsuz görünümle, 14'ü test hesabıyla (hasta, onaylı hekim ya da kurum yöneticisi) test ediliyor. Misafir ekranlarının girişli görünümleri (ör. Ana Sayfa'da "Senin için", Keşfet'te "Son ziyaretler") otomatik test edilmiyor. Bu ekranların 11'inde ek manuel senaryo var.
- Elle test edilen 45 ekranın 41'i test hesabı istiyor; kalan 4'ü (`UserProfileScreen`, `GeneralConsultation`, `InAppBrowser`, `LegalDocument`) misafirken de açılabiliyor. Hasta senaryolarının çoğu kayıt akışıyla açılan tek kullanımlık hesapla bugün de koşulabilir (kodun geldiği test posta kutusu gerekir). Hekim, kurum yöneticisi ve kurum üyesi senaryoları panelden onaylı hesap istediği için ekip hesap verene kadar koşulamaz.
- Otomasyonun önündeki üç engel: test hesabı (elle test edilen 41 ekran), erişilebilirlik düzeltmesi (alttan açılan bütün pencereler: giriş, teklif, acil durum, hesap menüsü, lead ve konsültasyon ayrıntıları), gerçek cihaz (push, universal link, kamera, mikrofon, Apple ile giriş, uçak modu).

## Kritik akışlar

| # | Akış | Durum | Otomatik test | Manuel senaryo | Engel |
|---|---|---|---|---|---|
| 1 | Açılış ve misafir girişi | Otomatik | `onboarding/app-launch`, `home/guest-home`, dil turu | — | — |
| 2 | Arama ve profil görüntüleme | Otomatik | `search/search-to-profile`, `search/explore-tab`, `search/search-*`, `search/explore-category`, `profile/profile-tabs-and-guard`, `home/location-denied` | TC-ACIL-005 | — |
| 3 | Topluluk okuma (misafir) | Otomatik | `community/community-tab`, `community/community-feed-filters`, `community/community-post-detail`, `community/deeplink-post`, `community/deeplink-post-mixed-media` | TC-TOPLULUK-001–003, 005, 007, 013 (taslak) | Kart içindeki düğmeler: erişilebilirlik düzeltmesi |
| 4 | Misafir korumaları | Kısmen otomatik | `auth/guest-auth-guard`, `profile/profile-tabs-and-guard`, `community/community-create-guard`, `community/community-post-detail`, `quote/deeplink-my-request-guest` | TC-ROL-001 | erişilebilirlik düzeltmesi (pencere içindeki seçenekler) |
| 5 | E-posta ve şifreyle giriş | Otomatik | `auth/sign-in-screen`, `auth/signin-empty-form`, `auth/signin-wrong-password`; başarılı giriş `auth/patient-sign-in` (hasta) ve hekim akışlarının girişi (`subflows/sign-in`) | TC-GIRIS-001, 002 | — |
| 6 | Yeni hesap: kayıt ve kod doğrulama | Elle | `auth/register-tab` (form gönderilmiyor) | TC-GIRIS-003–009 | test hesabı (posta kutusu), erişilebilirlik düzeltmesi |
| 7 | Şifre sıfırlama ve giriş bağlantısı | Kısmen otomatik | `auth/forgot-password-screen`, `auth/deeplink-reset-password`, `auth/deeplink-login-link-invalid` | TC-GIRIS-010–012, TC-BILDIRIM-007 | test hesabı (posta kutusu); e-postadaki bağlantı için gerçek cihaz |
| 8 | Çıkış ve oturumun korunması | Kısmen otomatik | `auth/patient-sign-out`, `auth/patient-sign-in` (yeniden açılışta oturum) | TC-GIRIS-013, 018 | Hesabım penceresinden çıkış: erişilebilirlik düzeltmesi; oturum düşmesi: geliştirici desteği |
| 9 | "Ücretsiz teklif al" (misafir ve girişli) | Kısmen otomatik (yalnız açılış) | `quote/quote-sheet` | TC-TEKLIF-001, 003–013 | erişilebilirlik düzeltmesi |
| 10 | Teklif → hesap → giriş bağlantısı → Talebim | Elle | — | TC-TEKLIF-002, TC-BILDIRIM-007 | test hesabı, gerçek cihaz |
| 11 | Talebim: teklifler ve klinik seçimi | Kısmen otomatik (yalnız erişim kuralları) | `quote/deeplink-my-request-other-patient` (başka hastanın talebi), `quote/deeplink-my-request-guest` (misafir; bugün kalıyor) | TC-TEKLIF-014–016 | teklifli talebi olan hesap |
| 12 | Doğrudan konsültasyon ve kliniğin yanıtı | Elle | — | TC-TEKLIF-017–020, TC-LEAD-009–011 | test hesabı |
| 13 | Mesajlaşma (metin, medya, ses) | Kısmen otomatik (gelen kutusu, yeni sohbet, hastadan hekime metin mesajı, okunmamış sayaçları, mesaj ve sohbet silme) | `messaging/patient-inbox`, `messaging/patient-practitioner-message` | TC-MESAJ-001–017 | medya ve ses: test dosyaları ve gerçek cihaz; "yazıyor…" ve "Görüldü": iki tarafın aynı anda açık olması |
| 14 | Lead satın alma | Elle | — | TC-LEAD-001–008 | test hesabı, erişilebilirlik düzeltmesi |
| 15 | Kredi ve abonelik ödemesi | Elle | — | TC-ODEME-001–015 | test hesabı |
| 16 | Liste satışı | Elle | — | TC-LISTE-001–012 | test hesabı |
| 17 | Rol yetkileri ve kimlik değiştirme | Kısmen otomatik | `auth/patient-sign-in` (hasta panosu), `roles/practitioner-business-menu` (hekim: Sen, İşletmem, ayarlar, Planım), `roles/provider-admin-business-menu` (isim menüsünden kliniğe geçiş, kurum İşletmem'i) | TC-ROL-002–008 | test hesabı (kurum üyesi), Hesabım penceresi için erişilebilirlik düzeltmesi |
| 18 | Profesyonel başvuru ve ekip | Kısmen otomatik | `roles/deeplink-team-invite-invalid`, `roles/practitioner-cannot-reapply` (gönderim yok) | TC-ROL-009–019 | başvuru gönderimi: e-posta kodu; ekip: kurum yöneticisi ve üyesi hesapları |
| 19 | Acil durum | Kısmen otomatik (yalnız açılış) | `emergency/emergency-sheet` | TC-ACIL-001–007 | erişilebilirlik düzeltmesi |
| 20 | Push ve universal link | Elle | Şema bağlantıları: `deeplink` etiketli akışlar | TC-BILDIRIM-001–014 | gerçek cihaz |
| 21 | Profil ve ayarlar | Kısmen otomatik (okuma) | `account/patient-you-panel`, `account/patient-settings` | TC-PROFIL-001–013, 016 | düzenleme testleri test hesabının verisini değiştirir |
| 22 | Hesap silme | Elle | — | TC-PROFIL-014, 015 | test hesabı |
| 23 | Topluluk yazma: gönderi, yorum, tepki, kaydetme, ⋯ menüsü | Elle | Yalnız misafir korumaları | TC-TOPLULUK-004, 006, 008–012, 014, 015 (taslak) | onay gerekli (herkese görünen veri yazar), erişilebilirlik düzeltmesi (kart içindeki düğmeler, alttan açılan pencereler) |
| 24 | Değerlendirmeler ve ilaçlar | Boşluk | — | — | test hesabı |
| 25 | Android | Boşluk | — | — | Android kurulmadı |

## En önemli boşluklar

1. **Girişli kritik akışların çoğu hâlâ elle.** Hasta, hekim ve kurum yöneticisi hesapları var; giriş, çıkış, Talebim erişimi, rol panoları ve hastadan hekime mesaj otomatik. Ödeme, liste satışı, lead, konsültasyon ve teklif otomatik değil: kurum üyesi hesabı, test verisi (teklifli talep, kredi; `docs/test-cases/README.md`) ve alttan açılan pencerelerin düzeltmesi gerekiyor.
2. **Alttan açılan pencereler erişilebilirliğe kapalı.** Teklif formu, acil durum penceresi, giriş penceresi, lead ve konsültasyon ayrıntıları otomasyona giremiyor; aynı sorun VoiceOver kullanıcılarının bu pencereleri kullanmasını engelliyor (`docs/testid-request.md` §1).
3. **Android hiç test edilmiyor.**
4. **Topluluk yazma tarafı:** gönderi oluşturma, kırpma, tepki, yorum, takip, Kaydedilenler ve Gönderilerim yalnız manuel senaryolarla test ediliyor (`docs/test-cases/community.md`, taslak). Otomatik topluluk testleri misafir görünümünü kapsıyor: kartın içindeki düğmeler ve alttan açılan pencereler erişilebilirliğe kapalı, yazan adımlar da herkese görünen veri ürettiği için onay istiyor. Açık sorular (`CommunityQuestions`) için hâlâ senaryo yok.
5. **Değerlendirme ve ilaç ekranları:** değerlendirme yazma, Değerlendirmelerim, işletme yorumları ve yanıtları, İlaçlarım ve ilaç ekleme hiç test edilmiyor.

Hemen kapatılabilecekler (engel yok): Keşfet sekmesindeki arama odağı (`SearchFocus`; aynı bileşen ana sayfadan otomatik test ediliyor), kullanıcı profilinin şema bağlantısıyla açılması (`medifinder://users/<kullanıcı>`), tanınmayan medifinder.com bağlantısının uygulama içi tarayıcıda açılması, misafirin korumasız konsültasyon girişleri (TC-TEKLIF-019, açılış kısmı).

## Ekranlar

### Açılış, giriş ve kayıt (app-map §2.1)

| # | Ekran / rota | Rol | Otomatik test | Manuel senaryo | Durum | Engel / not |
|---|---|---|---|---|---|---|
| 1 | `Welcome` | Oturumsuz (temiz kurulum) | `onboarding/app-launch`, `auth/sign-in-screen`, dil turu | TC-GIRIS-003 | Otomatik | — |
| 2 | `SignIn` | Oturumsuz; misafirde giriş penceresi içinde | `auth/sign-in-screen`, `auth/signin-empty-form`, `auth/signin-wrong-password`, `auth/register-tab`, `auth/forgot-password-screen`; `auth/patient-sign-in` | TC-GIRIS-001–007 | Otomatik | Kayıt: e-posta kodu |
| 3 | `SignUp` | — | — | — | Ölü rota | Telefonla giriş kapalı |
| 4 | `PhoneEntry` | — | — | — | Ölü rota | Telefonla giriş kapalı |
| 5 | `Otp` | — | — | — | Ölü rota | Pratikte açılmıyor |
| 6 | `ForgotPassword` | Oturumsuz ve oturumlu | `auth/forgot-password-screen` | TC-GIRIS-010 | Otomatik | Bağlantı gönderme: test hesabı (posta kutusu) |
| 7 | `ResetPassword` | Herkes (bağlantıyla) | `auth/deeplink-reset-password` (uydurma kod, form gönderilmiyor) | TC-GIRIS-011, TC-BILDIRIM-007 | Otomatik | Şifrenin gerçekten değişmesi: test hesabı; e-postadaki bağlantı: gerçek cihaz |
| 8 | `LoginLink` | Herkes (bağlantıyla) | `auth/deeplink-login-link-invalid` | TC-GIRIS-012, 019, TC-TEKLIF-002 | Otomatik | Geçerli bağlantı: test hesabı (posta kutusu) |
| 9 | `Register` | Oturumsuz (kod doğrulandıktan sonra) | — | TC-GIRIS-003, 005, 007, 015–017 | Elle | test hesabı (posta kutusu), erişilebilirlik düzeltmesi (kod penceresi) |
| 10 | `CompleteProfile` | Profili eksik oturumlu kullanıcı | — | TC-GIRIS-008 | Elle | test hesabı (eksik profilli) |
| 11 | `PostAuthWelcome` | Yeni hesap, başvuru sahibi | — | TC-GIRIS-003, 009, TC-ROL-009 | Elle | test hesabı |

### Profesyonel sayfa, başvuru ve sahiplenme (§2.2)

| # | Ekran / rota | Rol | Otomatik test | Manuel senaryo | Durum | Engel / not |
|---|---|---|---|---|---|---|
| 12 | `SetupProvider` | Oturumlu | `roles/practitioner-cannot-reapply` (arama ve "Şimdi ekleyin.") | TC-ROL-009, 010, 012 | Otomatik | Sahiplenme ve gönderim: test hesabı, e-posta kodu |
| 13 | `whatAreYouDoing` | Oturumlu | `roles/practitioner-cannot-reapply` (onaylı hekimde kilitli kart) | TC-ROL-009, 010 | Otomatik | — |
| 14 | `Expertise` | Oturumlu (hekim başvurusu) | — | TC-ROL-010 | Elle | test hesabı |
| 15 | `ProfileManualAdd` | Oturumlu (kurum başvurusu) | — | TC-ROL-009, 011, 014 | Elle | test hesabı |
| 16 | `WhatIsYourService` | Oturumlu | — | TC-ROL-009, 011 | Elle | test hesabı |
| 17 | `UploadFile` | Oturumlu | — | TC-ROL-009–011 | Elle | test hesabı (kurumsal posta kutusu), erişilebilirlik düzeltmesi (kod penceresi) |
| 18 | `ClaimVerification` | Oturumlu | — | TC-ROL-012 | Elle | test hesabı (sahipsiz kayıt) |
| 19 | `ClaimSuccess` | — | — | — | Ölü rota | Açan yer yok |
| 20 | `ApplicationBlocked` | Başvuru sahibi | — | TC-ROL-012, 013 | Elle | test hesabı (taslak başvuru) |
| 21 | `MyApplications` | Oturumlu | — | TC-ROL-007, 009, 010, 015 | Elle | test hesabı |
| 22 | `ApplicationPreview` | Bekleyen başvurusu olan | — | TC-ROL-007 | Elle | test hesabı |

### Ana sayfa ve arama (§2.3)

| # | Ekran / rota | Rol | Otomatik test | Manuel senaryo | Durum | Engel / not |
|---|---|---|---|---|---|---|
| 23 | `ExploreHome` | Herkes | `home/guest-home`, `home/location-denied`, dil turu | TC-ROL-001, TC-TEKLIF-001, TC-TOPLULUK-007 (taslak: Topluluk bölümü) | Otomatik | Girişli görünüm ("Senin için", kimlik çipi, zil): test hesabı |
| 24 | `SearchExplore` | Herkes | `search/explore-tab`, `search/explore-category` | — | Otomatik | "Son ziyaretler" (üye): test hesabı |
| 25 | `SearchFocus` (Keşfet) | Herkes | — | — | Boşluk | Engel yok; aynı bileşen `GlobalSearchFocus` üzerinden otomatik test ediliyor |
| 26 | `SearchResults` (Keşfet) | Herkes | `search/explore-category` | TC-ARAMA-001, 002 (taslak) | Otomatik | Filtreler TC-ARAMA-001'de, elle; "En yakın" izni test edilmiyor |
| 27 | `GlobalSearchFocus` | Herkes | `search/search-to-profile`, `search/search-turkish-i`, `search/search-empty-state`, `search/search-result-tabs`, `profile/profile-tabs-and-guard` | — | Otomatik | Üyenin sunucudaki arama geçmişi: test hesabı |
| 28 | `GlobalSearchResults` | Herkes | Aynı akışlar | TC-ACIL-005, TC-ARAMA-002 (taslak) | Otomatik | ATT istemi ve acil durumdan gelen "en yakın" arama elle |
| 29 | `FindProviders` | Kayıt sonrası üye | — | — | Boşluk | test hesabı; eski ekran, kartlara dokunmak bir şey yapmıyor |

### Profil ve değerlendirme (§2.4)

| # | Ekran / rota | Rol | Otomatik test | Manuel senaryo | Durum | Engel / not |
|---|---|---|---|---|---|---|
| 30 | `UserProfileScreen` | Herkes | — | TC-ROL-001, TC-PROFIL-011 | Elle | Kısmi (misafir korumaları, engelleme). Şema bağlantısıyla açılış için engel yok |
| 31 | `ProfileDetailScreen` | Herkes | `search/search-to-profile`, `profile/profile-tabs-and-guard` | TC-ROL-001, TC-TEKLIF-017, TC-MESAJ-001 | Otomatik | Girişli aksiyonlar (kaydet, takip, değerlendirme): test hesabı |
| 32 | `WriteReview` | Oturumlu | — | — | Boşluk | test hesabı (misafir koruması TC-ROL-001'de) |
| 33 | `ProviderPagerModal` | — | — | — | Ölü rota | İçerik kaldırılmış |

### Topluluk (§2.5)

| # | Ekran / rota | Rol | Otomatik test | Manuel senaryo | Durum | Engel / not |
|---|---|---|---|---|---|---|
| 34 | `CommunityMain` | Herkes okur | `community/community-tab`, `community/community-feed-filters`, `community/community-create-guard`, `community/community-post-detail` | TC-ROL-001, TC-TOPLULUK-001–005, 008, 013 (taslak) | Otomatik | Tepki, kaydetme, Reels etkileşimi: elle (TC-TOPLULUK-004, 008); kart içindeki düğmeler erişilebilirliğe kapalı (`docs/testid-request.md` §2) |
| 35 | `CommunityPostDetailV3` | Herkes okur | `community/community-post-detail`, `community/deeplink-post`, `community/deeplink-post-mixed-media` | TC-ROL-001, TC-TOPLULUK-005–007, 016 (taslak) | Otomatik | Yorum yazma ve hekim yanıtları: elle (TC-TOPLULUK-006) |
| 36 | `Compose` | Oturumlu | — | TC-TOPLULUK-009–012 (taslak) | Elle | Paylaşım: onay gerekli. Tip ve hizmet pencereleri: erişilebilirlik düzeltmesi. Sistem fotoğraf seçicisi |
| 37 | `ComposeCrop` | Oturumlu | — | TC-TOPLULUK-010 (taslak) | Elle | Engel yok: hasta hesabıyla, paylaşmadan |
| 38 | `CommunityQuestions` | Hekim, kurum | — | TC-ROL-008 (yalnız üye modundaki 403 riski) | Boşluk | test hesabı |
| 39 | `Bookmarks` | Oturumlu | — | TC-TOPLULUK-015 (taslak) | Elle | Kaydetme ve kaydı kaldırma: kart içindeki düğmeler erişilebilirliğe kapalı |
| 40 | `MyPosts` | Oturumlu | — | TC-TOPLULUK-015 (taslak) | Elle | Engel yok (okuma) |
| 41 | `CreatePost` | — | — | — | Ölü rota | Eski topluluk |
| 42 | `SelectTopic` | — | — | — | Ölü rota | Eski topluluk |

### Mesajlar ve bildirimler (§2.6)

| # | Ekran / rota | Rol | Otomatik test | Manuel senaryo | Durum | Engel / not |
|---|---|---|---|---|---|---|
| 43 | `Inbox` | Oturumlu (misafirde giriş penceresi) | `messaging/patient-inbox` (boş gelen kutusu, sekmeler), `messaging/patient-practitioner-message` (okunmamış sayaçları, sola kaydırıp silme) | TC-MESAJ-001, 008, 012, TC-BILDIRIM-006 | Otomatik | Sağa kaydırıp okundu yapma: elle |
| 44 | `MessageDetail` | Oturumlu | `messaging/patient-practitioner-message` (metin gönderme ve alma, kendi mesajını silme) | TC-MESAJ-001–011, 014, 016, 017, TC-BILDIRIM-002 | Otomatik | Medya: test dosyaları; ses ve kamera: gerçek cihaz |
| 45 | `NewChat` | Oturumlu | `messaging/patient-inbox` ("Kullanıcı bulunamadı"), `messaging/patient-practitioner-message` (kullanıcı adıyla bulup sohbet açma) | TC-MESAJ-012 | Otomatik | Kendini arama: elle |
| 46 | `PDFPreview` | Sohbet kullanıcıları | — | TC-MESAJ-003, 013 | Elle | test hesabı |

### Konsültasyon ve talep (§2.7)

| # | Ekran / rota | Rol | Otomatik test | Manuel senaryo | Durum | Engel / not |
|---|---|---|---|---|---|---|
| 47 | `GeneralConsultation` | Herkes (ekranda koruma yok) | — | TC-TEKLIF-017–019 | Elle | Misafir açılışı için engel yok; gönderim test hesabı ister ve yalnız test ortamında |
| 48 | `MyRequest` | Hasta | `quote/deeplink-my-request-other-patient` (başka hastanın talebi), `quote/deeplink-my-request-guest` (misafir; bugün kalıyor) | TC-TEKLIF-002, 014–016 | Otomatik | Teklifler ve klinik seçimi: teklifli talebi olan hesap |
| 49 | `Consultations` | — | — | TC-BILDIRIM-010 (eski push) | Ölü rota | Yalnız eski push'un `screen` alanı açabilir |
| 50 | `ConsultationContact` | — | — | — | Ölü rota | Eski akış |
| 51 | `ConsultationSuccess` | — | — | — | Ölü rota | Eski akış |

### Sen, Sağlığım ve ayarlar (§2.8)

| # | Ekran / rota | Rol | Otomatik test | Manuel senaryo | Durum | Engel / not |
|---|---|---|---|---|---|---|
| 52 | `You` | Oturumlu | `auth/patient-sign-in`, `account/patient-you-panel` (hasta panosu), `roles/practitioner-business-menu` (hekim panosu) | TC-PROFIL-001, TC-ROL-002–006 | Otomatik | Kurum kimlikleri: kurum yöneticisi ve üyesi hesapları |
| 53 | `MyHealth` | Hasta, hekim | `account/patient-you-panel` (menü) | TC-PROFIL-001, TC-TEKLIF-020 | Otomatik | — |
| 54 | `HealthMedications` | Hasta, hekim | — | TC-BILDIRIM-004 (yalnız bildirimle açılış) | Boşluk | test hesabı; "alındı" işareti yalnız cihazda |
| 55 | `MedicationAdd` | Hasta, hekim | — | — | Boşluk | test hesabı |
| 56 | `HealthAppointments` | Hasta, hekim | — | — | Boşluk | Ekran her zaman boş (sunucuda randevu ucu yok) |
| 57 | `HealthConsultations` | Hasta, hekim | `account/patient-you-panel` (boş liste ve çipler) | TC-TEKLIF-007, 020, TC-LEAD-009 | Otomatik | Dolu liste ve ayrıntı: talebi olan hesap, erişilebilirlik düzeltmesi |
| 58 | `MyReviews` | Hasta, hekim | — | — | Boşluk | test hesabı |
| 59 | `YouSettings` | Oturumlu | `account/patient-settings`, `auth/patient-sign-out` (hasta), `roles/practitioner-business-menu` (hekim) | TC-PROFIL-002, TC-GIRIS-013 | Otomatik | Kurum menüsü: elle |
| 60 | `YouSettingsDetail` | Oturumlu | `account/patient-settings` (Hesap bilgileri, Bilgilerim, Uygulama ayarları) | TC-PROFIL-002–004, 011, 016 | Otomatik | Düzenleme: elle (test hesabının verisini değiştirir) |
| 61 | `YouSettingsEditor` | Oturumlu | — | TC-PROFIL-004–015 | Elle | test hesabı; telefon kodu ve Apple: gerçek cihaz |
| 62 | `YouReviewSettingsEditor` | Bekleyen kurum başvurusu sahibi | — | TC-ROL-015 | Elle | test hesabı |
| 63 | `SupportTicketDetail` | Oturumlu | — | TC-PROFIL-013 | Elle | test hesabı |

### İşletmem (§2.9)

| # | Ekran / rota | Rol | Otomatik test | Manuel senaryo | Durum | Engel / not |
|---|---|---|---|---|---|---|
| 64 | `MyBusiness` | Hekim, kurum yöneticisi ve üyesi | `roles/practitioner-business-menu` (hekim), `roles/provider-admin-business-menu` (kurum yöneticisi), `roles/practitioner-atlas-articles-message` (bilinen hata, BUG-024) | TC-ROL-003–005, TC-LEAD-012 | Otomatik | Kurum üyesi: test hesabı |
| 65 | `BusinessLeadPool` | Hekim, kurum yöneticisi | — | TC-LEAD-001–008 | Elle | test hesabı, erişilebilirlik düzeltmesi |
| 66 | `BusinessConsultations` | Hekim, kurum yöneticisi | — | TC-LEAD-009–012 | Elle | test hesabı, erişilebilirlik düzeltmesi |
| 67 | `BusinessMessages` | Hekim, kurum yöneticisi | — | TC-MESAJ-015 | Elle | test hesabı |
| 68 | `BusinessReviews` | Hekim, kurum | — | TC-ROL-008 (yalnız 403 riski) | Boşluk | test hesabı |
| 69 | `BusinessReviewDetail` | Hekim, kurum | — | TC-ROL-008 (yalnız 403 riski) | Boşluk | test hesabı |
| 70 | `BusinessMedia` | Hekim, kurum | — | TC-ODEME-013, TC-ROL-005 | Elle | test hesabı; silme penceresi test edilmiyor |
| 71 | `BusinessTeam` | Kurum | `roles/provider-admin-business-menu` (koltuklar, "Üye davet et", "Üyeleri yönet") | TC-ROL-016–019 | Otomatik | Davet, çıkarma ve üye görünümü: elle (kurum üyesi hesabı) |
| 72 | `BusinessTeamInvite` | Kurum yöneticisi | — | TC-ROL-016 | Elle | test hesabı |
| 73 | `BusinessTeamInvitations` | Hekim, kullanıcı, kurum yöneticisi | — | TC-ROL-016 | Elle | test hesabı |
| 74 | `TeamInviteJoin` | Herkes (bağlantıyla) | `roles/deeplink-team-invite-invalid` | TC-ROL-017 | Otomatik | Geçerli davetle katılma: test hesabı |
| 75 | `AtlasMyArticles` | Hekim, kurum | — | TC-BILDIRIM-005 (yalnız bildirimle açılış) | Boşluk | test hesabı |

### Plan, kredi ve ödeme (§2.10)

| # | Ekran / rota | Rol | Otomatik test | Manuel senaryo | Durum | Engel / not |
|---|---|---|---|---|---|---|
| 76 | `ManagePlan` | Hekim, kurum yöneticisi | `roles/practitioner-business-menu` (Free plan, "Liste sıralamaları") | TC-ODEME-001–015, TC-LISTE-003 | Otomatik | Satın alma ve plan değişikliği: elle |
| 77 | `WalletTransactions` | Hekim, kurum yöneticisi | — | TC-ODEME-014 | Elle | test hesabı |
| 78 | `CreditUsage` | Hekim, kurum yöneticisi | — | TC-ODEME-014 | Elle | test hesabı |
| 79 | `SubscriptionModal` | Hekim, kurum yöneticisi | — | TC-ODEME-004–008, 015 | Elle | test hesabı |
| 80 | `BuyCreditModal` | Hekim, kurum yöneticisi | — | TC-ODEME-001–003, 012, TC-LEAD-004 | Elle | test hesabı |
| 81 | `CheckoutWebView` | Ödeme yapan | — | TC-ODEME-001–006, 008, TC-LISTE-001, 003 | Elle | test hesabı; Stripe sayfasının Maestro ile doldurulabilmesi doğrulanmalı |
| 82 | `PaymentSuccess` | Uygulama içinden ödeyen | — | TC-ODEME-001, 005, 010, TC-LISTE-001 | Elle | test hesabı |

### Liste satışı (§2.11)

| # | Ekran / rota | Rol | Otomatik test | Manuel senaryo | Durum | Engel / not |
|---|---|---|---|---|---|---|
| 83 | `ListSalesCatalog` | Hekim, kurum yöneticisi | — | TC-LISTE-001, 005, 009, 011 | Elle | test hesabı |
| 84 | `ListSaleDetail` | Hekim, kurum yöneticisi | — | TC-LISTE-001, 004, 010 | Elle | test hesabı |
| 85 | `ListSaleForm` | Hekim, kurum yöneticisi | — | TC-LISTE-001, 002 | Elle | test hesabı |
| 86 | `ListSaleSubscriptions` | Hekim, kurum yöneticisi | — | TC-LISTE-001, 012 | Elle | test hesabı |
| 87 | `ListSaleSubscriptionDetail` | Hekim, kurum yöneticisi | — | TC-LISTE-006–008, 012 | Elle | test hesabı |
| 88 | `ListSaleNextPeriodAnswers` | Hekim, kurum yöneticisi | — | TC-LISTE-007 | Elle | test hesabı |
| 89 | `ListSaleUpgrade` | Hekim, kurum yöneticisi | — | TC-LISTE-008 | Elle | test hesabı |
| 90 | `ListSaleRequests` | Hekim, kurum yöneticisi | — | TC-LISTE-009 | Elle | test hesabı |
| 91 | `ListSaleRequestDetail` | Hekim, kurum yöneticisi | — | TC-LISTE-009, 010 | Elle | test hesabı |
| 92 | `ListSaleRequestCreate` | Hekim, kurum yöneticisi | — | TC-LISTE-009 | Elle | test hesabı |

### Ortak web görünümleri (§2.12)

| # | Ekran / rota | Rol | Otomatik test | Manuel senaryo | Durum | Engel / not |
|---|---|---|---|---|---|---|
| 93 | `InAppBrowser` | Herkes | — | TC-BILDIRIM-007, TC-MESAJ-013, TC-LISTE-006 | Elle | Tanınmayan medifinder.com bağlantısıyla açılış için engel yok |
| 94 | `LegalDocument` | Herkes | — | TC-TEKLIF-011, TC-GIRIS-005 | Elle | erişilebilirlik düzeltmesi (teklif formundan açılıyor); kayıt ekranından: test hesabı |

### Rota olmayan global pencereler ve katmanlar (§2.13)

| # | Ad | Rol | Otomatik test | Manuel senaryo | Durum | Engel / not |
|---|---|---|---|---|---|---|
| G1 | `AuthSheet` (giriş penceresi) | Misafir | Yalnız açılış: `auth/guest-auth-guard`, `profile/profile-tabs-and-guard`, `community/community-create-guard`, `community/community-post-detail` | TC-ROL-001, TC-GIRIS-014, 015 | Elle | erişilebilirlik düzeltmesi |
| G2 | `IdentitySwitchModal` | Çok kimlikli oturumlu kullanıcı | — | TC-ROL-006, 007 | Elle | test hesabı |
| G3 | `AccountMenuSheetHost` (hesap menüsü) | Oturumlu | — | TC-ROL-006, 007, TC-GIRIS-013 | Elle | test hesabı, erişilebilirlik düzeltmesi |
| G4 | `QuoteSheetHost` + `QuoteGuideSheetHost` | Herkes | Yalnız açılış: `quote/quote-sheet` | TC-TEKLIF-001–013 | Elle | erişilebilirlik düzeltmesi |
| G5 | Acil durum penceresi | Herkes | Yalnız açılış: `emergency/emergency-sheet` | TC-ACIL-001–007 | Elle | erişilebilirlik düzeltmesi |
| G6 | `CreatePostSheetHost` | Oturumlu | — (misafir "+" giriş penceresini açar: `community/community-create-guard`) | TC-TOPLULUK-009 (taslak) | Elle | erişilebilirlik düzeltmesi |
| G7 | `CommunityPostOptionsSheetHost` (gönderi ⋯) | Oturumlu | — | TC-ROL-001 (misafirde açılmadığı), TC-TOPLULUK-009 (Düzenle, Sil), TC-TOPLULUK-013 (taslak) | Elle | erişilebilirlik düzeltmesi; Engelle ve Şikayet et test edilmiyor |
| G8 | `CommentBottomSheetHost` | — | — | — | Ölü rota | Açan yer yok |
| G9 | `BusinessSheetHost` (10 pencere) | Profesyonel kimlikler | — | TC-LEAD-001–011, TC-ROL-016–019 | Elle | test hesabı, erişilebilirlik düzeltmesi; medya silme penceresi test edilmiyor |
| G10 | `NotificationPermissionSheetHost` | Oturumlu | — | TC-BILDIRIM-011 | Elle | test hesabı (pencerede testID var) |
| G11 | Gerçek zamanlı bildirim şeridi | Oturumlu | — | TC-MESAJ-014 | Elle | test hesabı (iki hesap) |
| G12 | `ForceUpdateGate` | Herkes | — | TC-BILDIRIM-013 | Elle | Engel yok; sunucu ayarı için geliştirici desteği |
| G13 | `NoConnectionOverlay` | Herkes | — | TC-BILDIRIM-014 | Elle | gerçek cihaz |
| G14 | `ErrorBoundary` | Herkes | — | — | Boşluk | Hatayı tetiklemek için geliştirici desteği gerekir |

## Güncelleme

- Yeni bir Maestro akışı eklenince ilgili satırın "Otomatik test" sütununa yazılır; durum yukarıdaki kurallara göre değişir ve özet sayıları yeniden hesaplanır.
- `known-bug` etiketli akışlar durumu değiştirmez; düzelip etiketi `regression` olduğunda sayılır.
- Uygulamaya yeni ekran gelince önce `docs/app-map.md` güncellenir, sonra bu tabloya satır eklenir.
