# MediFinder Mobil — Uygulama Haritası (test ekibi için)

| | |
|---|---|
| Kaynak | `mf-mobile`, dal `dev`, son commit `9992edf8` (2026-10-22) |
| Uygulama sürümü | 1.6.5, iOS build numarası 19 (`MEDIFINDER_BUILD_NUMBER`) |
| iOS paket kimliği | `com.medifinder.dev` (TestFlight ve App Store aynı kimliği kullanıyor) |
| Teknoloji | React Native 0.86.3, Expo SDK 57, New Architecture açık, iOS 16.4+, yalnız dikey ekran |
| Sunucular | TestFlight paketleri: `apiv3.medifinder.com` (test). App Store paketleri: `api.medifinder.com` (canlı) |
| Hazırlanma | 2026-10-27, kaynak koddan okunarak (uygulama çalıştırılmadı) |

**Nasıl okunur**
- Ekran, rota, bileşen, dosya ve API ucu adları koddaki gibi yazıldı.
- Bölüm 2'deki dosya yolları `src/app/screens/` altına görelidir. Diğer yollar repo köküne görelidir.
- "(doğrulanmalı)" işareti: kodu okuyarak kesinleştiremediğim nokta. Cihazda ya da ekiple teyit edin.
- "Ölü rota": navigator'a kayıtlı ama kodda hiçbir yerden açılmayan ekran. Test kapsamı dışında tutulabilir.

---

## 1. Özet

### 1.1 Uygulama ne yapıyor?

MediFinder bir sağlık hizmeti keşif ve iletişim uygulaması.

- **Hasta / bireysel kullanıcı:** hekim ve sağlık kurumu arar (klinik, hastane, eczane, laboratuvar, veteriner, güzellik merkezi). Profilleri ve değerlendirmeleri inceler. Mesaj yazar. "Ücretsiz teklif al" ile talep açar, gelen teklifler arasından seçim yapar. Toplulukta gönderi, soru-cevap ve reels izler. İlaç programını tutar.
- **Hekim ve kurum:** profesyonel sayfa açar ya da var olan sayfayı sahiplenir. Gelen konsültasyonları yanıtlar. Lead havuzundan kredi ile talep satın alır. Ekip, medya ve değerlendirmeleri yönetir. Abonelik planı ve kredi paketi alır. Top 5 / Top 10 listelerinde sıra satın alır (liste satışı). Atlas makalelerini görür.
- Ödemeler Stripe'ın barındırılan sayfalarında, uygulama içi web görünümünde yapılır. Apple uygulama içi satın alma (IAP) yok.

### 1.2 Kullanıcı rolleri (koddaki adlarıyla)

| Rol | Koddaki karşılığı | Ne yapabilir | Sınırı |
|---|---|---|---|
| Misafir | `useAuthStore().isGuest === true` | Ana sayfa, arama, profiller, topluluk okuma, acil durum, "Ücretsiz teklif al" | Mesajlar ve Sen sekmeleri, yazma aksiyonları → giriş sheet'i (`AuthSheet`). Ayrıntı: bölüm 8 |
| Kullanıcı (hasta) | `activeIdentity.type === 'user'` | Kişisel profil, mesaj, Sağlığım, değerlendirme, içerik, Talebim | Profesyonel panel yok |
| Hekim (bağımsız uzman) | `activeIdentity.type === 'practitioner'`. Hekim tespiti: `isPractitionerMe` (`identity.practitioner_type` ya da `medical_profile` dolu) | Kişisel özellikler + İşletmem, lead, konsültasyon, medya, plan, kredi, liste satışı, ekip davetleri | Kurum yönetimi yok |
| Kurum yöneticisi | `activeIdentity.type === 'provider'` + üyelik `role === 'membership'` (`isManagedMembership`) | Kurum profili, lead, konsültasyon, ekip, plan, faturalama, medya | Plan hakkı ve krediye bağlı |
| Kurum üyesi (davetli hekim) | Provider kimliği + üyelik `role === 'practitioner'` ("üye modu") | Kurum kimliğini seçer, bazı içerikleri görür | Yönetim aksiyonları toast ile kapalı (`useManagedActionGate`). Faturalama sorguları hiç atılmaz |
| İncelemedeki başvuru sahibi | `pendingMemberships`, `/claim/*-application/` durumu `pending`, `identityPreviewStore` | Başvuru durumu ve önizleme (`ReviewYouScreen`, `ApplicationPreview`) | Yönetim yetkisi onaydan sonra |
| Profili eksik kullanıcı | `useProfileCompletionGate()` true | Yalnız `CompleteProfile` ekranı | Ana sekmelere giremez |

Notlar:
- Bir hesapta birden çok kimlik olabilir. Geçiş üç yerden yapılır:
  - Sen sekmesine uzun basış (`IdentitySwitchModal`).
  - Ana sayfadaki kimlik çipi (`AccountMenuSheetHost`): Hesabım > "Profil değiştir". Bekleyen başvurular "Doğrulama bekleniyor" diye görünür ve "Başvurularım"ı açar.
  - Sen sekmesinin başlığındaki isim menüsü (`YouHeader`): bekleyen kimlikler "İncelemede" rozetiyle listelenir, seçilince önizleme açılır. "Profesyonel profil ekle" de buradadır.
  
  Gözlem tarihi: 2026-10-27, simülatör. Uygulamanın notuna göre mesajlar ve teklifler her kimlikte ayrı tutulur.
- `RoleEnum` (`ADMIN`, `DOCTOR`, `PATIENT`, `CLINIC_MANAGER`) eski sözleşme. Yalnız Mixpanel köprüsünde sabit `PATIENT` olarak kullanılıyor.
- Topluluk belgelerinde üçlü ad geçiyor: `guest`, `user`, `medical` (hekim ya da kurum kimliği).

### 1.3 Gezinme yapısı

**Açılış sırası**
1. `SplashScreen`: dil çözülür (hesap dili dahil) ve OTA güncellemesi kontrol edilir (en çok ~4 sn + yeniden yükleme için ~1,5 sn).
2. `RootNavigator` aşağıdaki koşullara göre ağacı kurar. Ayrıca 1,5 sn'lik bir yükleme bayrağı var.
3. Bu sırada `OneSignal` sistem bildirim iznini ister (misafir dahil herkes, ilk açılışta).

**RootNavigator koşulları** (`src/app/navigation/RootNavigator.tsx`)

| Durum | Ağaçta ne var |
|---|---|
| Oturum yok ve misafir değil | `Auth` (giriş stack'i, açılış ekranı `Welcome`, çıkıştan sonra `SignIn`) |
| Oturum var ama profil eksik | `CompleteProfile` + `LegalDocument` |
| Yeni hesap / başvuru sonrası | `PostAuthWelcome` |
| Oturumlu kullanıcı **ya da misafir** | `MainTabs` + ~80 kök ekran (aynı grup; misafir koruması ekran ya da aksiyon düzeyinde) |
| Her zaman | `ResetPassword`, `LoginLink`, `TeamInviteJoin` |

Önemli kurallar:
- Oturumu kapanmış kullanıcı uygulamayı açınca **misafir** olarak ana sekmelere girer (`shouldEnterGuestOnLaunch`). `Welcome` yalnız temiz kurulumda görünür.
- "Çıkış yap" kullanıcıyı misafire düşürür (`signOutToGuest`). "Hesabı sil" ise `logout()` çağırır ve kullanıcı `SignIn` ekranına düşer.
- `AuthNavigator` içindeki ikinci (kayıt) stack'e kodda girilemiyor: `setRegistrationTokens` hiç çağrılmıyor, bütün `setTokens` çağrıları `true` ile yapılıyor. Başvuru ekranları pratikte kök gruptan, oturumlu kullanıcıyla çalışıyor (doğrulanmalı).

**Alt sekmeler** (`src/app/navigation/MainTabNavigator.tsx`, özel sekme çubuğu `MainTabNav`)

| Sıra | Rota anahtarı | TR etiket | EN etiket | İçerik | Misafirde |
|---|---|---|---|---|---|
| 1 | `Explore` | Ana Sayfa | Home | `ExploreHome` (`home/index.tsx`) | Açık |
| 2 | `Search` | Keşfet | Explore | `SearchExplore` → `SearchFocus` → `SearchResults` | Açık |
| 3 | `Community` | Topluluk | Community | `CommunityMain` | Açık (okuma) |
| 4 | `Inbox` | Mesajlar | Messages | `Inbox` (Mesajlar + Bildirimler sekmeleri) | Sekme görünür, dokununca `AuthSheet` açılır |
| 5 | `Profile` | Sen | You | `You` | Sekme görünür, dokununca `AuthSheet` açılır. Uzun basış: kimlik değiştirici |

Dikkat: rota anahtarı `Explore` = **Ana Sayfa**, rota anahtarı `Search` = **Keşfet**. Adlar ters görünüyor.

**Giriş ve kayıt akışı (özet)**
```
Welcome ─┬─ "Misafir olarak devam et" → MainTabs (misafir)
         └─ "Giriş / Kayıt" → SignIn
              ├─ Giriş Yap: e-posta/kullanıcı adı + şifre → (profil eksikse CompleteProfile) → MainTabs
              ├─ Kayıt Ol: e-posta → OTP kodu → Register → PostAuthWelcome
              │      ├─ "Kişisel hesabımla devam et" → MainTabs
              │      └─ "Profesyonel sayfa ekle" → SetupProvider
              │             ├─ listeden seç → ClaimVerification (sahiplenme)
              │             └─ "Şimdi ekleyin" → whatAreYouDoing → Expertise | ProfileManualAdd
              │                                   → WhatIsYourService → UploadFile → PostAuthWelcome
              └─ Google / Apple → (ilk girişse Register)
Misafir yazma aksiyonu → AuthSheet (SignIn bileşeni) → giriş sonrası aynı ekranda kalır
```

**Rota olmayan global katmanlar** (ayrıntı: bölüm 2.13): `AuthSheet`, `IdentitySwitchModal`, `AccountMenuSheetHost`, `QuoteSheetHost` ve `QuoteGuideSheetHost` ("Ücretsiz teklif al"), acil durum sheet'i, `CreatePostSheetHost`, `CommunityPostOptionsSheetHost`, `BusinessSheetHost` (10 sheet), `NotificationPermissionSheetHost`, `LocationAccessModalHost` (konum izni penceresi), `BookingSheetHost` (randevu talebi), gerçek zamanlı banner, `ForceUpdateGate`, `NoConnectionOverlay`, `ErrorBoundary`.

---

## 2. Ekran envanteri

**Sayılar**
- 101 benzersiz rota adı var: 6'sı kapsayıcı navigator (`Auth`, `MainTabs`, `Explore`, `Community`, `Profile`, `Search`), **95'i ekran** (`ComposeServiceCatalog` 1.6.6 `9ad24e77` ile geldi).
- 95 ekran 92 benzersiz bileşen dosyası kullanıyor (`SearchFocus`/`GlobalSearchFocus`, `SearchResults`/`GlobalSearchResults`, `Register`/`CompleteProfile` aynı bileşen).
- 10 ölü rota var (bölüm 2.14). Ayrıca 14 rota hem `Auth` hem kök stack'te kayıtlı.
- Uygulamadaki tek `testID`'ler bildirim izni sheet'inde. Hiçbir ekranda `testID` yok (bölüm 9).

**Sütunlar:** Rota · Dosya · Ne işe yarar · Kim görür · Nereden açılır · Başlıca API uçları · Önemli durumlar · İzinler

### 2.1 Açılış, giriş ve kayıt

| Rota | Dosya | Ne işe yarar | Kim görür | Nereden açılır | Başlıca API uçları | Önemli durumlar | İzinler |
|---|---|---|---|---|---|---|---|
| `Welcome` | `auth/onboarding/index.tsx` (`WelcomeScreenV4`) | 4 slaytlık tanıtım; "Giriş / Kayıt" ve "Misafir olarak devam et" | Oturumsuz, misafir olmayan (temiz kurulum) | Soğuk açılış | GET `/search/entities/` (öne çıkan profil kartları), GET `/bootstrap/` | Kart isteği hata verirse kartlar sessizce boş kalır | Yok (ilk açılıştaki bildirim izni bu ekranın üstüne düşebilir) |
| `SignIn` | `auth/WelcomeScreen.tsx` (`SignInScreen`) | "Giriş Yap / Kayıt Ol" sekmeli form; Google; Apple (yalnız iOS) | Oturumsuz; misafire aynı bileşen `AuthSheet` içinde | Welcome > "Giriş / Kayıt"; çıkış ya da oturum düşmesi sonrası ilk ekran | POST `/user/login/` → GET `/user/me/`; kayıt: POST `/user/auth/check-identifier/` → POST `/otp/request/` → POST `/otp/verify/`; POST `/user/social/google/`, `/user/social/apple/` | "Kontrol ediliyor…" kilidi; alan altı hatalar; giriş hatası toast; "Bu e-posta zaten kayıtlı"; OTP yeniden gönderme sayacı (en çok 120 sn) | Yok |
| `SignUp` | `auth/SignUpScreen.tsx` | Eski e-posta / Google kayıt ekranı | — | Yalnız `PhoneEntry`'den. **Ölü rota** | POST `/otp/request/`, POST `/user/social/google/` | — | Yok |
| `PhoneEntry` | `auth/PhoneEntryScreen.tsx` | SMS koduyla giriş başlatma | — | Yalnız `SignUp`'tan. **Ölü rota** (`PHONE_LOGIN_ENABLED = false`, `auth/config/authModes.ts:20`) | POST `/otp/request/` (sms) | — | Yok |
| `Otp` | `auth/OtpScreen.tsx` | Tam ekran 6 haneli kod | — | Ölü ekranlardan ve kapalı telefon dalından. **Pratikte açılmıyor** | POST `/otp/verify/`, POST `/user/login/otp/action/`, POST `/otp/resend/` | Geçersiz kod; süre dolunca toast | Yok |
| `ForgotPassword` | `auth/ForgotPasswordScreen.tsx` | Şifre sıfırlama bağlantısı gönderir | Oturumsuz (Auth) ve oturumlu (kök kopya) | SignIn > "Şifreni mi unuttun?"; Ayarlar > Şifre > "unuttum" | POST `/user/password/forgot/` | Kimlik alanı salt okunur; boşsa "Hesap seçilmedi"; başarı toast'ı, ekran yerinde kalır | Yok |
| `ResetPassword` | `auth/ResetPasswordScreen.tsx` | Bağlantıyla yeni şifre belirleme | Herkes (her zaman kayıtlı) | Yalnız derin bağlantı ya da push içindeki bağlantı | POST `/user/password/reset/confirm/` | Token yoksa "geçersiz / süresi dolmuş", düğme pasif; en az 8 karakter ve eşleşme; başarıda `logout()` → SignIn | Yok |
| `LoginLink` | `auth/LoginLinkScreen.tsx` | Tek kullanımlık giriş bağlantısı (magic link) | Herkes | Derin bağlantı `/login-link/{token}` | POST `/user/login-link/redeem/` → GET `/user/me/`; süresi dolmuşsa POST `/user/login-link/request/` | "Giriş yapılıyor…"; 410 → "süresi dolmuş" + "Yeni bağlantı gönder"; hata → "Girişe dön" | Yok |
| `Register` | `auth/CreateProfileScreen.tsx` (`RegisterScreen`) | Hesap açma: ad, soyad, kullanıcı adı, şifre, ülke/şehir, fotoğraf, koşul onayı | Oturumsuz | SignIn "Kayıt Ol" kodu doğrulanınca; ilk Google/Apple girişi | POST `/user/register/`, PATCH `/user/update/`, POST `/media/upload/` + S3, GET `/city/`, GET `/bootstrap/` | Alan hataları (kullanıcı adı 3–50, şifre en az 8, eşleşme); şehir listesi hatası → `QueryStateView`; doğrulama süresi dolarsa kod sheet'i yeniden açılır | Galeri (profil fotoğrafı). Konum yeni sorulmaz, izin önceden varsa ülke/şehir dolar |
| `CompleteProfile` | `auth/CreateProfileScreen.tsx` (`mode="completion"`) | Eksik profili tamamlatır (ad, soyad, kullanıcı adı, ülke/şehir) | Oturumlu, `/user/me/` alanları eksik kullanıcı | Durum kapısı (`useProfileCompletionGate`), navigate yok | GET `/user/me/`, GET `/city/`, PATCH `/user/update/` | Geri tuşu `logout()` → SignIn; kaydedince `PostAuthWelcome` açılır | Galeri |
| `PostAuthWelcome` | `auth/welcome/PostAuthWelcomeScreen.tsx` | Kayıt/başvuru sonrası karşılama: kişisel devam ya da "Profesyonel sayfa ekle"; kurum varyantı ayrı | Yeni hesap açan ya da başvuru gönderen (`isPostAuthWelcomePending`) | Durum kapısı | GET `/user/me/`, `/user/me/memberships/`, `/claim/*-application/` | Bayrak kalıcı: kapatmadan çıkılırsa tekrar gelir | Yok |

### 2.2 Profesyonel sayfa, başvuru ve sahiplenme

| Rota | Dosya | Ne işe yarar | Kim görür | Nereden açılır | Başlıca API uçları | Önemli durumlar | İzinler |
|---|---|---|---|---|---|---|---|
| `SetupProvider` | `auth/SetupProviderScreen.tsx` | "Sayfanı bulalım": var olan kaydı arar, seçer ya da "Şimdi ekleyin" | Oturumlu her kimlik | PostAuthWelcome > "Profesyonel sayfa ekle"; hesap menüsü > "Profil ekle"; Sen başlığı > "Profesyonel profil ekle" | GET `/search/entities/` (en az 2 karakter, 350 ms), GET `/claim/practitioner-application/` | Hekim başvurusu varsa hekim sonuçları gizlenir; seçim yoksa "Devam" pasif | Yok |
| `whatAreYouDoing` | `auth/WhatAreYouDoingScreen.tsx` | Sayfa türü: bağımsız hekim, klinik, hastane, eczane, laboratuvar, veteriner, güzellik merkezi | Oturumlu | SetupProvider > "Şimdi ekleyin" | GET `/bootstrap/`, GET `/claim/practitioner-application/` | Bootstrap yüklenirken "Yükleniyor…"; hekim kartı kilitliyse neden yazar | Galeri (isteğe bağlı fotoğraf) |
| `Expertise` | `auth/ExpertiseScreen.tsx` | Hekim kolu: tür, unvan, uzmanlık | Oturumlu | whatAreYouDoing > Bağımsız hekim | GET `/practitioner/degrees/`, GET `/speciality/` | Liste isteği hata verirse liste boş kalır ve alan zorunlu olmaktan çıkar (sessiz eksik veri) | Galeri |
| `ProfileManualAdd` | `auth/ProfileManualAddScreen.tsx` | Kurum adı, sayfa kullanıcı adı, ülke, şehir, web sitesi | Oturumlu | whatAreYouDoing > kurum türü | POST `/username/availability/` (700 ms), GET `/city/`, PATCH `/user/update/` | Kullanıcı adı önerileri; PATCH hatası toast ama sonraki adıma geçilir. Kişisel hesabın konumunu/web sitesini değiştiriyor olabilir (doğrulanmalı) | Galeri |
| `WhatIsYourService` | `auth/WhatIsYourServiceField.tsx` | Birincil kategori, en fazla 5 ikincil kategori, hizmetler | Oturumlu | Expertise ya da ProfileManualAdd > "Devam" | Ağ isteği yok (bootstrap önbelleği) | 5'ten fazla seçimde toast | Galeri |
| `UploadFile` | `auth/UploadFileScreen.tsx` | Kurumsal e-posta + ruhsat/tabela belgesiyle başvuruyu gönderir | Oturumlu | WhatIsYourService > "Devam" | POST `/media/upload/` + S3; POST `/otp/request/` → `/otp/verify/` → `/claim/{kind}-application/otp/action/` → POST `/claim/provider-application/` ya da `/claim/practitioner-application/`; ardından `/user/me/memberships/` yoklaması | Belge yoksa "Gönder" pasif; bekleyen taslak / zaten bağlı → `ApplicationBlocked`; dakikada en çok 3 kod | Galeri ya da Dosyalar (belge en çok 20 MB) |
| `ClaimVerification` | `auth/ClaimVerificationScreen.tsx` | Var olan kaydı sahiplenme: kurumsal e-posta + yetki belgesi | Oturumlu (profilde misafire `AuthSheet`) | SetupProvider'da kayıt seçip "Devam"; profil detayı > "Sahiplen" şeridi | POST `/media/upload/`, POST `/claim/provider-application/` ya da `/claim/practitioner-application/`; sunucu isterse OTP | "Belge yükleniyor…" / "Gönderiliyor…"; zaten bağlıysa `ApplicationBlocked`; hekimde ülke yoksa istek atılmaz | Galeri / Dosyalar |
| `ClaimSuccess` | `auth/ClaimSuccessScreen.tsx` | Eski "sahiplenme başarılı" ekranı | — | Açan yer bulunamadı. **Ölü rota** | GET `/user/me/memberships/` (doğrulanmalı) | — | Yok |
| `ApplicationBlocked` | `auth/ApplicationBlockedScreen.tsx` | "Taslak başvurun seni bekliyor" ya da "zaten bağlısın" açıklaması | Başvuru gönderen | UploadFile ve ClaimVerification gönderim hatası | Yok ("Tamamla" `completion_url`'i sistem tarayıcısında açar) | Veri yoksa yalnız "Hesabıma git" | Yok |
| `MyApplications` | `you/applications/MyApplicationsScreen.tsx` | Bekleyen kurum üyelik başvuruları | Oturumlu | Hesap menüsü > "İncelemede" profili; ana sayfa "Senin için" doğrulama kartı; push `*_application_*` | Kendi isteği yok (`pendingMemberships`, kaynak GET `/user/me/memberships/`) | Yalnız boş metin; yükleniyor / hata yok. Hekim başvuruları listelenmiyor (doğrulanmalı) | Yok |
| `ApplicationPreview` | `you/review/preview/index.tsx` | İncelemedeki başvurunun profil önizlemesi | Bekleyen başvurusu olan | Sen > İncelemede profil (`ReviewYouScreen`) > "Profil önizlemesini gör" | Yok (veri rota parametresinden) | Parametre yoksa boş durum | Yok |

### 2.3 Ana sayfa ve arama

| Rota | Dosya | Ne işe yarar | Kim görür | Nereden açılır | Başlıca API uçları | Önemli durumlar | İzinler |
|---|---|---|---|---|---|---|---|
| `ExploreHome` (sekme `Explore`) | `home/index.tsx` | Ana sayfa: arama girişi, hızlı erişim (Acil, Mesajlar…), teklif kartı, yakınımdakiler, önerilen uzmanlar, alana göre keşfet, destinasyonlar, topluluk önizlemesi | Herkes. Misafirde "Senin için" yok, üstte "Giriş yap" var. Üyede kimlik çipi + bildirim zili | Alt bar 1. sekme | GET `/explore/popular-searches/`, GET `/search/entities/` (yakınımdakiler, önerilenler), GET `/seo/explore-cards/`, GET `/community/posts/?sort=for_you`; üyede GET `/notification/summary/`, `/medications/`, `/consultation/list/`, `/claim/*-application/` | Bölüm başına shimmer; hata/boş → satır içi `QueryStateView`; "50 km içinde sonuç yok"; aşağı çekip yenileme; bölümler kaydırınca yüklenir | Konum açılışta sorulmaz. İzin varsa sessiz GPS; istem yalnız "Konumu aç" ile. 1.6.6'dan beri (`219c80d0`) izin reddedilince "Konum izni gerekli", cihaz konumu kapalıysa (Android'de önce Google'ın konumu açma penceresi) "Konumun alınamadı" penceresi çıkar; "Ayarları Aç" sonrası dönüşte konum yeniden denenir |
| `SearchExplore` (sekme `Search`) | `search/explore/index.tsx` | Keşfet girişi: arama başlatıcı, kategoriler, trend aramalar, ülke çipleri, son ziyaretler | Herkes. Misafirde "Son ziyaretler" yok | Alt bar 2. sekme (sekmeden çıkınca başa döner) | GET `/explore/popular-searches/`, GET `/user/me/visits/` (üye), GET `/bootstrap/` | Trend hatasında bölüm boş kalır; placeholder metni animasyonla döner | Yok |
| `SearchFocus` | `search/focus/SearchFocusScreen.tsx` | Yazarken önizleme (Tümü / Uzman / Kurum / Kullanıcı) ve arama geçmişi | Herkes. Misafir geçmişi cihazda, üyeninki sunucuda | SearchExplore arama kutusu | GET `/search/entities/` (practitioner + provider, 2+ karakter, 400 ms), GET `/search/community/`; geçmiş: GET/POST/DELETE `/user/me/searches/*` | En fazla 10 önizleme + "Tüm N sonucu göster"; hata arayüzü yok; sekme çubuğu gizli | Yok |
| `SearchResults` | `search/results/index.tsx` (`SearchScreenV3`) | Sonuçlar: [Tümü] · Uzmanlar · Kurumlar · Kullanıcılar · Gönderiler; filtre ve sıralama | Herkes. Misafirde yalnız gönderi beğeni/kaydet `AuthSheet`'e düşer | SearchExplore kategori/trend/ülke; SearchFocus'tan `replace` | GET `/search/entities/` (12'lik sayfa + sayaçlar için `page_size=1`), GET `/search/community/`, GET `/community/posts/search/`, GET `/user/community/actions/` | 0 sonuç ya da hata → listenin sonunda `QueryStateView`; sonsuz kaydırma; her 8 satırda teklif kartı; yenileme | İzin yalnız "En yakın" sıralamasında istenir; izin varsa sessiz otomatik "En yakın" |
| `GlobalSearchFocus` | `search/focus/SearchFocusScreen.tsx` (kökte, fade geçiş) | Ana sayfadan açılan arama odağı | Herkes | Ana sayfa arama kutusu | SearchFocus ile aynı | SearchFocus ile aynı; seçimler `replace` ile geçer, geri tuşu ana sayfaya döner | Yok |
| `GlobalSearchResults` | `search/results/index.tsx` (kök sarmalayıcı) | Ana sayfa kaynaklı aramaların sonuçları | Herkes | Ana sayfa çipleri, "Tümünü gör", destinasyon kartı, acil durum "en yakın" satırları, GlobalSearchFocus | SearchResults ile aynı; acil durumdan `role=hospital\|pharmacy&order=nearest&has_emergency_service` | **İlk görüntülemede iOS ATT istemi çıkar** (bkz. 4). `source` iletilmediği için "Tümü" sekmesi açılmıyor (doğrulanmalı) | SearchResults ile aynı |
| `FindProviders` | `directory/FindProvidersScreen.tsx` | Eski dizin ekranı (harita + öne çıkanlar) | Kayıt sonrası üye | PostAuthWelcome kurum varyantı > "Keşfet" kısayolu | Yalnız GET `/bootstrap/`, GET `/city/` (liste ucu kaldırılmış) | 4 sabit örnek kart; kartlara dokunmak bir şey yapmıyor (hata adayı) | Yok |

### 2.4 Profil ve değerlendirme

| Rota | Dosya | Ne işe yarar | Kim görür | Nereden açılır | Başlıca API uçları | Önemli durumlar | İzinler |
|---|---|---|---|---|---|---|---|
| `UserProfileScreen` | `profile/user/index.tsx` | Kullanıcı adıyla açılan profil girişi; yanıttaki `profile_type`'a göre kullanıcı ya da hekim/kurum görünümü | Herkes. Misafirde Takip, Mesaj, Şikayet, Engelle → `AuthSheet` | Topluluk yazar adı, arama Kullanıcılar sekmesi, hesap menüsü "Profilim", mesaj başlığı, profil derin bağlantıları, takipçi push'u | GET `/profile/{username}/`, GET `/community/posts/?user_id`, POST/DELETE `/social/follow/`, POST `/messages/threads/resolve/`, POST `/moderation/reports/`, POST `/social/blocks/`, POST `/analytics/events/` | Shimmer; hata → `ProfileErrorView` + tekrar dene (404 da "hata" görünür); kilitli profil; "İstek gönderildi" | Yok |
| `ProfileDetailScreen` | `profile/profile-details/index.tsx` | Hekim/kurum profili: Konsültasyon al, Hemen ara, İletişim, sahiplenme şeridi, sekmeler (Genel bakış, Hakkında, Medya, Akış, Atlas) | Herkes. Misafirde Kaydet, Sahiplen, Değerlendirme yaz, Mesaj, Şikayet → `AuthSheet`. Profil kartındaki "Konsültasyon al" da `AuthSheet` açar, ama Genel bakış'taki hizmet "Teklif al" misafiri doğrudan `GeneralConsultation`'a götürür (tutarsız) | Ana sayfa kartları, arama sonuçları, son ziyaretler, Kaydedilenler, hesap menüsü "Profilim" | GET `/profile/{username}/`, GET `/atlas/articles`, GET `/reviews/`, GET `/faqs/`, GET `/gallery/`, GET `/youtube-videos/`, GET `/community/answers/`, GET `/provider/{id}/branches\|practitioners/`, POST/DELETE `/social/bookmarks/` | Shimmer Atlas isteğini bekler; numara yoksa "Hemen ara" pasif; bekleyen talep varsa Konsültasyon pasif; ⋯ menüsü hızlı basışta ölüyordu (MF-4072, düzeltildi) | Yok (`tel:` ile arama) |
| `WriteReview` | `profile/write-review/WriteReviewScreen.tsx` | Kriterli değerlendirme yazma/düzenleme + medya | Yalnız oturumlu (oturum yoksa kendini kapatıp `AuthSheet` açar) | Profil > "Değerlendirme yaz"; MyReviews > "Düzenle" | POST `/reviews/`, PATCH `/reviews/{id}/`, GET `/reviews/{id}/`, POST `/media/upload/` + S3 | Puan 0 iken gönder pasif; "zaten değerlendirdin"; kendi profiline yazınca hata toast'ı | Galeri (kamera bağlı değil) |
| `ProviderPagerModal` | `provider/ProviderPagerModal.tsx` | İçeriği kaldırılmış sayfalama modalı | — | Açan yer yok. **Ölü rota** | Yok | Parametresiz açılırsa çökebilir (doğrulanmalı) | Yok |

### 2.5 Topluluk

| Rota | Dosya | Ne işe yarar | Kim görür | Nereden açılır | Başlıca API uçları | Önemli durumlar | İzinler |
|---|---|---|---|---|---|---|---|
| `CommunityMain` (sekme `Community`) | `community/index.tsx` | Akış + Reels; sekmeler: Sana özel, Soru-Cevap, Deneyim, Öncesi-Sonrası; sıralama | Herkes okur. Misafirde "+", beğeni, kaydet, yorum yazma → `AuthSheet` | Alt bar 3. sekme; ana sayfa "Topluluktan → Tümünü gör" | GET `/community/posts/`, GET `/user/community/actions/`, GET `/community/reels/`, GET `/community/stories/` (BE'de yok), POST/PATCH/DELETE `/community/posts/{id}/reaction/`, POST/DELETE `.../bookmark/`, GET `/community/media/{id}/processing-status/` | Skeleton; `QueryStateView` hata/boş; sonsuz liste; ilk görünür video 350 ms sonra sessiz oynar; misafirde `for_you` → `popular` | Yok |
| `CommunityPostDetailV3` | `community/postDetail/PostDetailScreen.tsx` | Gönderi/soru detayı, yorumlar, hekim yanıtları | Herkes okur. Misafirde yorum kutusu, takip, yorum beğenme → `AuthSheet` | Akış/profil/arama kartları, ana sayfa, CommunityQuestions, push (yorum id ile), `/community/posts/{id}/?comment=` | GET `/community/posts/{id}/`, GET `.../comments/`, GET `/community/comments/{id}/`, POST `.../comments/`, PATCH `/community/comments/{id}/`, POST/DELETE `/social/follow/` | `QueryStateView`; 404 → boş durum; `can_answer=false` → kilit şeridi; yorum gönderiminde çift gönderim kilidi var | Yok |
| `Compose` | `community/compose/ComposeScreen.tsx` | Gönderi oluşturma/düzenleme (standart, soru, reels, profil galerisi) | Oturumlu. Kullanıcı: soru, post, deneyim, video, öncesi-sonrası. Hekim/kurum: post, vaka, video, öncesi-sonrası, galeri | Topluluk "+" → tür seçimi sheet'i; Reels "+"; ⋯ > "Düzenle" | POST `/media/upload/` + S3, POST `/community/posts/`, PATCH `/community/posts/{id}/`, POST `/gallery/bulk/` | Başlık zorunlu; görsel en çok 15 MB, video 200 MB; soru için benzer soru uyarısı (422) | Galeri (`expo-image-picker`) |
| `ComposeCrop` | `community/compose/CropScreen.tsx` | Görsel kırpma | Oturumlu | Görsel seçimi sonrası otomatik ya da küçük resme dokununca | Yok | İlk seçimde iptal → görsel taslaktan silinir | Yok |
| `ComposeServiceCatalog` | `community/compose/ServiceCatalogScreen.tsx` | Soru formunun bütün hizmet kataloğu: arama + seçim (MF-5062; eskiden `ServicePickSheet` catalog modu) | Oturumlu (soru yazan) | Soru formu > hizmet çipleri > "Daha fazla" | Yok (`useServiceTree`, bootstrap) | Native modal (alttan kayar); kapatma jesti yalnız liste tepedeyken; seçim `composeStore.serviceId`'ye yazılır ve ekran kapanır; soru için hizmet zorunlu (seçim kaldırılamaz) | Yok |
| `CommunityQuestions` | `community/questions/index.tsx` | Cevap bekleyen sorular ya da toplu soru bildirimindeki sorular | Hekim ve kurum (kurum üyesine de açık) | İşletmem > Açık sorular; oluşturma menüsü "Soruları yanıtla"; toplu soru push'u | GET `/community/questions/`, GET `.../community/actions/`, POST `/community/posts/{id}/comments/` | Skeleton; `QueryStateView`; boş kart; kurum üyesinde 403 riski (doğrulanmalı) | Yok |
| `Bookmarks` | `bookmarks/BookmarksScreen.tsx` | Kaydedilen profiller ve gönderiler | Oturumlu | Sağlığım > Kaydedilenler; İşletmem > Kaydedilenler | GET/DELETE `/social/bookmarks/`, GET `/community/posts/bookmarked/`, DELETE `/community/posts/{id}/bookmark/` | `QueryStateView`; yenileme; kurum kimliğiyle kaydedilenler görünmeyebilir (doğrulanmalı) | Yok |
| `MyPosts` | `you/posts/index.tsx` | Aktif kimliğin kendi gönderileri | Oturumlu | Sen (kullanıcı ve hekim/kurum), İşletmem | GET `/community/posts/?user_id\|provider_id`, DELETE `/community/posts/{id}/` | Skeleton; `QueryStateView`; sonsuz liste | Yok |
| `CreatePost` | `community_legacy/createPost/index.tsx` | Eski gönderi ekranı | — | Açan yer yok. **Ölü rota** | POST/PATCH `/community/posts/`, GET `/community/subjects/` | — | — |
| `SelectTopic` | `modals/SelectTopicScreen.tsx` | Eski konu seçme modalı | — | Açan yer yok. **Ölü rota** | GET `/community/subjects/` | — | — |

### 2.6 Mesajlar ve bildirimler

| Rota | Dosya | Ne işe yarar | Kim görür | Nereden açılır | Başlıca API uçları | Önemli durumlar | İzinler |
|---|---|---|---|---|---|---|---|
| `Inbox` (sekme `Inbox`) | `inbox/index.tsx` | Mesajlar ve Bildirimler sekmeleri | Oturumlu. Yönetici kurum inbox'ını, kurum üyesi kişisel inbox'ı görür. Misafirde sekme kayıtlı değil | Alt bar 4. sekme; ana sayfa zil (Bildirimler); push `follow_request`, `suggestion_*`, `report_*`… | GET `/messages/inbox/`, POST `/messages/threads/{id}/read/`, DELETE `/messages/threads/{id}/`, GET `/notification/`, GET `/notification/summary/`, PATCH `/notification/mark-read/`, POST/DELETE `/social/follow/` | Skeleton; hata + yeniden dene; boş liste + "+"; uzun basışla seçim; sayaç/liste uyumsuzluğu için istemci emniyeti (MF-4116) | Yok |
| `MessageDetail` | `inbox/screens/MessageDetailScreen.tsx` | Birebir sohbet: metin, medya, belge, ses, arama, silme, yazıyor/görüldü | Oturumlu (misafirde "Mesaj gönder" → `AuthSheet`) | Inbox satırı, NewChat, profil/konsültasyon/lead "Mesaj", Talebim "Mesaj", banner, push `message` | GET `/messages/threads/{id}/messages/`, POST `/messages/send/`, POST `/media/upload/` + S3, POST `.../read/`, DELETE `/messages/{id}/`, GET `.../search/`, thread WebSocket'i | Medya sınırları: görsel 10 MB, video 100 MB, ses 20 MB, belge 30 MB. Metin gönderimi hatasında metin silinip hata gösterilmiyor; yalnız thread id ile açılınca sohbet boş kalıyor (ikisi de doğrulanmalı) | Mikrofon (sesli mesaj), kamera, galeri (en çok 5), dosya |
| `NewChat` | `inbox/screens/NewChatScreen.tsx` | Kişi/kurum arayıp yeni sohbet | Oturumlu | Inbox > Mesajlar > "+" | GET `/search/community/` (300 ms) | Spinner; "Kullanıcı bulunamadı"; `replace` ile sohbete geçer | Yok |
| `PDFPreview` | `common/PDFPreviewScreen.tsx` | Sohbetteki PDF ekini gösterir | Sohbet kullanıcıları | MessageDetail PDF balonu | Yok (dosya doğrudan URL'den) | Yükleniyor; hata + tekrar dene | Yok |

### 2.7 Konsültasyon ve talep (teklif)

"Ücretsiz teklif al" akışı bir rota değil, sheet'tir: bölüm 2.13 `QuoteSheetHost`.

| Rota | Dosya | Ne işe yarar | Kim görür | Nereden açılır | Başlıca API uçları | Önemli durumlar | İzinler |
|---|---|---|---|---|---|---|---|
| `GeneralConsultation` | `consultation/index.tsx` | Konsültasyon/teklif formu (genel: hizmet → ülke → iletişim; hedefli: hekim/kurum) | Misafir dahil herkes (ekranda koruma yok) | Arama sonuçları teklif kartı, profil "Teklif al", ana sayfa, PostAuthWelcome kısayolu | POST `/consultation/create/`, GET `/user/me/` (ön dolum), GET `/bootstrap/` | Adım doğrulaması; başarı modalı → Ana sayfa; `DUPLICATE_ENTRY` hata metni; hedefli başarı ekranı 5 sn'de kapanır | Konum yalnız izin önceden varsa okunur |
| `MyRequest` | `you/myRequest/MyRequestScreen.tsx` | Talebim: durum, özet, klinik teklifleri, klinik seçimi | Kullanıcı (push kimliği USER'a çeker) | Derin bağlantı `/my-request/{id}`, giriş bağlantısının `next`'i, push `consultation_pool_offers_ready` vb. Uygulama içinde açan düğme yok | GET `/user/consultations/{id}/` (açıkken 60 sn'de bir), POST `/user/consultations/{id}/select-offer/`, POST `/messages/threads/resolve/` | Skeleton; 404 → "bulunamadı"; teklif yoksa "48 saat" metni; seçim geri alınamaz (409 `OFFER_ALREADY_SELECTED`); iptal düğmesi yok | Yok |
| `Consultations` | `consultation/ConsultationsScreen.tsx` | Eski giden/gelen konsültasyon listesi | — | Açan yer yok (yalnız eski push `screen` alanı açabilir). **Ölü rota** | GET `/consultation/list/`, PATCH `/consultation/{id}/status/` | — | — |
| `ConsultationContact` | `consultation/ConsultationContactScreen.tsx` | Eski iletişim adımı | — | Açan yer yok. **Ölü rota** | POST `/consultation/create/` | — | — |
| `ConsultationSuccess` | `consultation/ConsultationSuccessModal.tsx` | Eski başarı modalı | — | Yalnız ConsultationContact'tan. **Ölü rota** | Yok | — | — |

### 2.8 Sen, Sağlığım ve ayarlar

| Rota | Dosya | Ne işe yarar | Kim görür | Nereden açılır | Başlıca API uçları | Önemli durumlar | İzinler |
|---|---|---|---|---|---|---|---|
| `You` (sekme `Profile`) | `you/index.tsx` | Sen panosu. Kullanıcıda `UserYouScreen`, hekim/kurumda `ProviderYouScreen`, incelemedeki profil seçiliyse `ReviewYouScreen` | Oturumlu (misafirde sekme kayıtlı değil) | Alt bar 5. sekme; push `practitioner_claim_completed`, `provider_profile_viewed` | Kullanıcı: GET `/profile-completion/`, `/user/me/visits/`, `/consultation/list/`, `/medications/`, `/subscription/user/pending-checkout/`. Hekim/kurum: GET `/wallet/{owner}/`, `.../leads/`, `/subscription/{owner}/current/`, `/provider/{id}/analytics/` (yönetici), `/atlas/articles/mine/` | Bölüm bazında skeleton ve boş kart; lead hatası + tekrar dene; kurum üyesinde plan/kredi/lead aksiyonları toast ile kapalı | Yok |
| `MyHealth` | `you/health/index.tsx` | Sağlığım menüsü: Konsültasyonlar, İlaçlarım, Randevular, Değerlendirmeler, Kaydedilenler | Kullanıcı ve hekim | Sen > "Sağlığım" | Yok | Statik liste | Yok |
| `HealthMedications` | `you/health/medications/index.tsx` | Günlük doz planı ve ilaç listesi | Kullanıcı, hekim | Sağlığım > İlaçlarım; Sen > İlaçlar; push `medication_reminder` | GET `/medications/`, DELETE `/medications/{id}/` | Skeleton; hata + tekrar dene; boş durum CTA'sı. "Alındı" işareti yalnız cihazda (sunucuya gitmez) | Yok |
| `MedicationAdd` | `you/health/medications/add.tsx` | İlaç ekleme/düzenleme (günde 1–4 doz) | Kullanıcı, hekim | İlaçlarım "+", boş durum, "Düzenle" | GET/POST `/medications/`, PATCH `/medications/{id}/` | Ad, gün ve saatler dolmadan Kaydet pasif; aynı saat → toast | Yok (bildirim izni burada istenmiyor) |
| `HealthAppointments` | `you/health/appointments/index.tsx` | Aylık takvim ve randevular | Kullanıcı, hekim | Sağlığım > Randevular; Sen > Randevular | **Yok**: hook sabit boş liste döndürüyor (randevu ucu BE'de yok) | Her zaman boş durum | Yok |
| `HealthConsultations` | `you/health/consultations/index.tsx` | Gönderdiğim talepler (Tümü / Yeni / Yanıtlandı) + detay sheet'i | Kullanıcı, hekim | Sen ve Sağlığım > Konsültasyonlar; ana sayfa "Senin için" teklif kartı; push `consultation_*` (detay sheet'i otomatik açılır) | GET `/consultation/list/?direction=outgoing`, GET `/consultation/{id}/`, PATCH `.../status/` (iptal), POST `.../visit/`, POST `/messages/threads/resolve/` | Skeleton; boş durum; yenileme; yanıt yoksa "Yanıt bekleniyor" | Yok |
| `MyReviews` | `you/health/reviews/index.tsx` | Yazdığım değerlendirmeler ve düzenleme | Kullanıcı, hekim | Sağlığım > Değerlendirmeler; push `review_replied` | GET `/user/me/reviews/` | `QueryStateView`; boş kart. Silme bilerek kaldırılmış (MF-3570) | Yok |
| `YouSettings` | `you/settings/index.tsx` | Ayarlar ana menüsü + "Çıkış yap" | Oturumlu; satırlar kimliğe göre değişir | Sen başlığı ayar ikonu; hesap menüsü "Ayarlar"; profil tamamlama kartı | GET `/user/me/` (çıkış sunucuya istek atmaz) | Çıkış onay modalı → misafir modu | Yok |
| `YouSettingsDetail` | `you/settings/detail.tsx` | Seçilen bölümün satırları | Oturumlu | Ayarlar satırı | GET `/user/me/`, `/profile/{username}/` (kurum), `/social/blocks/`, `/user/linked-accounts/`; fotoğraf: POST `/media/upload/` + PATCH `/user/update/` / `/practitioner/update/` / `/provider/{id}/update/` | İncelemedeyken "Pending" rozetli satırlar kilitli; kurum üyesinde 403 riski (doğrulanmalı) | Galeri |
| `YouSettingsEditor` | `you/settings/editor.tsx` | Tek alan editörü (e-posta, telefon, şifre, dil, saat dilimi, destek, hesap silme, işletme alanları…) | Oturumlu; kayıt akışındaki "Listede bulamadım" → Destek | Detay satırları; hesap menüsü "Destek"; SubscriptionModal (işletme türü) | PATCH `/user/me/preferences/`, PATCH `/user/me/identifiers/` + OTP, POST `/user/password/change\|create/`, GET/POST `/support/tickets/`, DELETE `/user/me/delete/` | Başarı toast + geri; sayfa içi hata metni. Hesap silme: 3 sn basılı tut + onay; aktif abonelikte 409; başarıda SignIn'e düşer | Yok |
| `YouReviewSettingsEditor` | `you/review/settings/PreviewSettingsEditorScreen.tsx` | İncelemedeki kurum başvurusunun ad/tür/konum alanları | Sahiplenme olmayan bekleyen kurum başvurusu sahibi | Önizleme modunda Ayarlar > İşletme bilgileri | GET/PATCH `/claim/provider-application/{id}/` | Spinner; hata metni; `isClaim=true` ise kilitli | Yok |
| `SupportTicketDetail` | `you/settings/supportTicketDetail.tsx` | Destek talebi yazışması | Oturumlu (kayıt akışı dahil) | Destek listesi satırı; yeni talep sonrası otomatik | GET `/support/tickets/{id}/`, POST `/support/tickets/{id}/` | `QueryStateView`; `resolved` talepte yanıt alanı yok | Yok |

### 2.9 İşletmem (profesyonel panel)

Ortak kural: üye modunda (kurum üyesi) yönetim aksiyonları toast verir ve `member_action_blocked` olayı gönderilir. Bu klasörlerde hiç `testID` yok.

| Rota | Dosya | Ne işe yarar | Kim görür | Nereden açılır | Başlıca API uçları | Önemli durumlar | İzinler |
|---|---|---|---|---|---|---|---|
| `MyBusiness` | `you/business/index.tsx` | İşletme merkezi: plan kartı ve özellik satırları | Hekim, kurum yöneticisi ve üyesi (kullanıcı görmez). Hekimde "Ekip" yerine "Davetler" | Sen > "İşletmem" | GET `/subscription/{owner}/current/`, GET `/affiliation/requests/incoming/`, POST `/payment/{owner}/billing-portal-sessions/` (Faturalama) | Plan kartında skeleton; Atlas satırı "yakında" toast'ı; Websites/Ads/Featured pasif | Yok |
| `BusinessLeadPool` | `you/business/leads/index.tsx` | Lead pazaryeri (maskeli talepler) + "Satın alınanlar" | Kurum yöneticisi, hekim. Üye modunda boş | Sen > Lead kartı; İşletmem > Lead havuzu; push `provider_lead_unlocked` (`purchaseId` ile detay) | GET `/wallet/{owner}/leads/`, GET `/wallet/{owner}/lead-purchases/`, GET `/wallet/{owner}/` (bakiye) | Skeleton; hata + tekrar dene; boş durum; bakiye yetmezse "Kredi al". Satın alma sheet'te (bkz. 2.13) | Yok |
| `BusinessConsultations` | `you/business/consultations/index.tsx` | Gelen konsültasyonlar: Tümü / Yeni / Yanıtlandı / Satın alınan | Hekim, kurum yöneticisi | İşletmem; Sen; ana sayfa "Senin için"; push `consultation_created_user_to_provider` | GET `/consultation/list/`, PATCH `/consultation/{id}/status/`, POST `/messages/threads/resolve/`, GET `/wallet/{owner}/lead-purchases/` | Skeleton; boş kart; "Yanıtla" talebi önce sessizce onaylar | Yok |
| `BusinessMessages` | `you/business/messages/index.tsx` | İşletme gelen kutusu ve arama | Yönetici kurum inbox'ı; hekim/üye kişisel inbox | İşletmem > Mesajlar | GET `/messages/inbox/`, POST `.../read/`, DELETE `/messages/threads/{id}/` | Skeleton; boş / sonuç yok / hata; silme iyimser (hatada geri alınır) | Yok |
| `BusinessReviews` | `you/business/reviews/index.tsx` | Alınan yorumlar ve puan özeti | Kurum (yönetici ve üye), hekim | İşletmem > Yorumlar; push `provider_review_received` | GET `/reviews/`, GET `/reviews/summary/` | `QueryStateView`; boş durum | Yok |
| `BusinessReviewDetail` | `you/business/reviews/detail.tsx` | Tek yorum: yanıt yaz, düzenle, geri çek | Yorumlar ile aynı | Yorum kartı "Tümünü gör" ya da "Yanıtla" | POST/PATCH/DELETE `/reviews/{id}/reply/` | Başarı/hata toast; geri çekme `Alert` ile; üye modunda arayüz kapalı değil, BE 403 dönebilir (doğrulanmalı) | Yok |
| `BusinessMedia` | `you/business/media/index.tsx` | Galeri: listeleme, yükleme, silme | Kurum, hekim. Üye modunda yalnız görüntüleme | İşletmem > Medya | GET `/gallery/`, POST `/media/upload/` + S3 → POST `/gallery/bulk/`, DELETE `/gallery/{id}/`, GET `/subscription/{owner}/features/` | Plan hakkı yüklenirken buton pasif; limit aşımında "Abonelik al" toast'ı; seçim en çok 10 | Galeri |
| `BusinessTeam` | `you/business/team/index.tsx` | Ekip üyeleri, giden davetler, koltuk kartı | Yalnız kurum. Üye modunda görür ama yönetemez; kendini "kurumdan ayrıl" serbest | İşletmem > Ekip; push `affiliation_*` | GET `/provider/{id}/practitioners/`, GET `/affiliation/requests/outgoing/`, DELETE `/provider/{id}/practitioners/{pid}/`, POST `/affiliation/requests/{id}/cancel/` ve `/resend/` | Boş durum CTA'sı; "Koltuk ekle" → SubscriptionModal. Çıkarma 10 sn geri alma süresinden sonra gider; ekrandan çıkılsa da gider (doğrulanmalı). Resend 10 dk içinde → 429 | Yok |
| `BusinessTeamInvite` | `you/business/team/invite.tsx` | Hekim ara, seç, davet gönder | Kurum yöneticisi | Ekip > "Davet et" | GET `/search/entities/?role=practitioner`, POST `/affiliation/requests/practitioner/` (her hekim için) | Koltuk doluysa şerit + "Planı yönet"; kısmi başarıda kişi bazlı toast | Yok |
| `BusinessTeamInvitations` | `you/business/team/invitations.tsx` | Gelen ekip davetleri ve şube talepleri: kabul/ret | Hekim, kullanıcı, kurum yöneticisi (şube) | İşletmem "Bekleyen davet"; Sen özet kartı; push `affiliation_practitioner_request`, `affiliation_branch_request` | GET `/affiliation/requests/incoming/`, POST `.../practitioner/{id}/respond/`, POST `.../branch/{id}/respond/` | `QueryStateView`; satır spinner'ı; 403 = yetki yok ya da koltuk dolu | Yok |
| `TeamInviteJoin` | `you/business/team/TeamInviteJoinScreen.tsx` | Davet linki önizlemesi ve "Ekibe katıl" | Herkes (her zaman kayıtlı); katılmak için oturum gerekir | `…/team-invite/{token}` derin bağlantısı | GET `/provider/team/invite-link/{token}/`, POST `.../accept/` | `TEAM_INVITE_LINK_NOT_FOUND`, `_EXPIRED`, `PRACTITIONER_ALREADY_IN_TEAM`, koltuk dolu | Yok |
| `AtlasMyArticles` | `you/provider/atlas/index.tsx` | Kendi Atlas makalelerim | Kurum, hekim | Sen > "Atlas: En çok okunan" > Tümünü gör; push `atlas_article_published` | GET `/atlas/articles/mine/` | Skeleton; hata boş gibi görünür; makale dış tarayıcıda açılır | Yok |

### 2.10 Plan, kredi ve ödeme

Ödeme yüzeyi: kurum kimliği `/…/provider/*?provider_id=`, kullanıcı ve hekim `/…/user/*` uçlarını kullanır (`{owner}`). Üye modunda bu sorguların hiçbiri atılmaz.

| Rota | Dosya | Ne işe yarar | Kim görür | Nereden açılır | Başlıca API uçları | Önemli durumlar | İzinler |
|---|---|---|---|---|---|---|---|
| `ManagePlan` | `you/plan/index.tsx` | Planım: plan kartı, kredi bakiyesi, paketler, liste sıralamaları, son hareketler | Hekim, kurum yöneticisi. Kullanıcı yalnız dolaylı yoldan (hesap silme engeli, ödeme dönüşü) | Sen > Plan kartı; İşletmem > "Planı yönet"; push `wallet_credit_low`, `subscription_renewal_upcoming`; `payment/result` linki | GET `/subscription/{owner}/current\|features\|upgrade-preview\|plans/`, GET `/wallet/{owner}/`, `/credit-packages/`, `/transactions/`, `/credit-usage-summary/`, GET `/list-sales/{owner}/subscriptions/` | Skeleton; `PaymentIssueBanner`; planlı değişiklik şeridi; `PendingReservationBanner`; dış dönüşte 0/5/15 sn tazeleme | Yok |
| `WalletTransactions` | `you/plan/history.tsx` | Tüm cüzdan hareketleri + Plan ödemeleri | ManagePlan ile aynı | Planım > Son hareketler > Tümünü gör | GET `/wallet/{owner}/transactions/`, GET `/payment/{owner}/payments/` | Skeleton; boşta "Kredi yükle"; filtre ve ay özeti yalnız yüklenen sayfalardan | Yok |
| `CreditUsage` | `you/plan/usage.tsx` | Kredi kullanımı: dönem özeti, 14 günlük grafik, kırılım | ManagePlan ile aynı | Planım > "Kullanım detayı" | GET `/wallet/{owner}/credit-usage-summary/`, `/usage-daily/`, `/credit-usage-breakdown/`, `/wallet/{owner}/` | Üç uç da hata verirse tam ekran hata; biri verirse kısmi | Yok |
| `SubscriptionModal` | `subscription/SubscriptionModal.tsx` | Planlar: ilk alım, yükseltme/düşürme, Free'ye geçiş | Hekim, kurum yöneticisi (kurum kategorisi zorunlu) | İşletmem > Abonelikler; Planım; limit toast'ı ("Abonelik al"); Ekip "Koltuk ekle"; yarım ödeme banner'ı | GET `/subscription/{owner}/plans/`, `current`, `pending-checkout`; ilk alım: DELETE `pending-checkout` (gerekirse) → POST `/subscription/{owner}/checkout-sessions/`; değişiklik: POST `change-preview/` → POST `/subscription/change-confirm/`; Free: billing portal | Kategorisiz kurum → "İşletme türü seç"; planlı değişiklik varken kartlar kilitli; 409 `SUBSCRIPTION_CHANGE_CONFLICT` toast; 409 sonrası tazeleme dalı çalışmıyor (`isAxiosError` kontrolü, doğrulanmalı) | Yok |
| `BuyCreditModal` | `subscription/BuyCreditModal.tsx` | Kredi paketi satın alma (özel miktar dahil) | Hekim, kurum yöneticisi | Sen kredi kartı; Planım; lead satın alma (eksik kredi ön dolu); boş durumlar | GET `/wallet/{owner}/credit-packages/` → `OrderSummarySheet` → POST `/wallet/{owner}/credit-packages/{id}/purchase-intents/` → POST `/payment/checkout-sessions/` → `CheckoutWebView` | Özel miktarda min/max/adım doğrulaması; 400 `WALLET_CREDIT_QUANTITY_NOT_ALLOWED`; 409 `WALLET_IDEMPOTENCY_CONFLICT` | Yok |
| `CheckoutWebView` | `common/CheckoutWebView.tsx` | Stripe ödeme, billing portal ve fatura sayfaları için web görünümü | Akışı başlatan herkes | Kredi, plan, liste satışı akışları; yarım ödeme ve ödeme sorunu banner'ları; Faturalama | Kendi API isteği yok; kapanışta abonelik/cüzdan/liste önbelleği tazelenir | `payment/result` yakalanınca kapanır: `success` → PaymentSuccess ya da ManagePlan; `cancel` → toast; X/geri → ödeme yarım kalır. Yalnız `https` yüklenir | Yok |
| `PaymentSuccess` | `subscription/PaymentSuccessScreen.tsx` | Ödeme sonucu ve webhook doğrulama şeridi | Uygulama içinden ödeyen | Yalnız webview'ın `success` dönüşü (dış tarayıcı dönüşü ManagePlan açar) | Kredi: GET `/wallet/{owner}/transactions/` (3 sn'de bir), GET `/payment/payments/{id}/`; abonelik: `current` + GET `/subscription/{owner}/invoices/`; liste: GET `/list-sales/subscriptions/{id}/` | "Doğrulanıyor" → "tamam"; 60 sn'de kanıt yoksa "gecikti" + "Tekrar dene"; geri jesti kapalı | Yok |

### 2.11 Liste satışı (Top 5 / Top 10 sıra satın alma, MF-4876)

Kurum yöneticisi ve hekim görür (`useCanQueryListSales`, `src/services/api/listSales/hooks.ts`). Kullanıcı kimliğinde BE `403 LIST_SALE_BUYER_NOT_ELIGIBLE` döner, ekranlar boş görünür (doğrulanmalı). Liste bildirimleri yalnız uygulama içi bildirim listesinden gelir (push kanalı kapalı).

| Rota | Dosya | Ne işe yarar | Kim görür | Nereden açılır | Başlıca API uçları | Önemli durumlar | İzinler |
|---|---|---|---|---|---|---|---|
| `ListSalesCatalog` | `listSales/ListSalesCatalogScreen.tsx` | Satıştaki listeler; arama ve filtre | Hekim, kurum yöneticisi | Planım > Liste sıralamaları > "Listede sıra satın al"; Aboneliklerim | GET `/list-sales/lists/` | `QueryStateView`; `checkout_enabled=false` → satış kapalı uyarısı; sonda "Firmaya özel liste iste" | Yok |
| `ListSaleDetail` | `listSales/ListSaleDetailScreen.tsx` | Sıra ve paket seçimi | Aynı | Katalog kartı; talep detayı; bildirim `list_request_list_ready` | GET `/list-sales/lists/{id}/`; talepten gelindiyse GET `/list-sales/requests/{id}/` + POST `.../accept/` | Dolu sıra pasif; 409 `LIST_SALE_SLOT_TAKEN` / `LIST_SALE_OFFER_UNAVAILABLE` | Yok |
| `ListSaleForm` | `listSales/ListSaleFormScreen.tsx` | Satın alma formu: iletişim, konular, sertifika, kuruluş yılı, fatura | Aynı | ListSaleDetail > "Devam" | GET `/list-sales/{owner}/form-prefill/`, GET `/list-sales/topics/`, GET `/city/`, POST `/list-sales/{owner}/certificate-files/`, POST `/list-sales/{owner}/checkout-sessions/` → `CheckoutWebView` | 400 alan hataları forma iner; seçim bayatsa toast + geri; sıra 15 dk rezerve | Dosya (pdf/jpg/png, en çok 10 MB) |
| `ListSaleSubscriptions` | `listSales/ListSaleSubscriptionsScreen.tsx` | Aboneliklerim: Tümü / Süren / Biten | Aynı | Planım "Tümünü gör"; hesap silme engeli | GET `/list-sales/{owner}/subscriptions/` | `QueryStateView`; sekmeye özel boş kart | Yok |
| `ListSaleSubscriptionDetail` | `listSales/ListSaleSubscriptionDetailScreen.tsx` | Tek satış: dönem, otomatik yenileme, paket değişikliği, cevaplar, faturalar | Aynı | Planım, Aboneliklerim, talep detayı, `list_subscription_*` bildirimleri | GET `/list-sales/subscriptions/{id}/`, GET `/list-sales/packages/`, PATCH `.../auto-renew/`, POST/DELETE `.../package-change/`, DELETE `.../reservation/`, GET `/list-sales/certificate-files/{id}/download/` | `pending_payment` → geri sayımlı devam/bırak banner'ı; faturalar `InAppBrowser`'da | Dosya OS görüntüleyicisinde açılır |
| `ListSaleNextPeriodAnswers` | `listSales/ListSaleNextPeriodAnswersScreen.tsx` | Yeni dönem cevapları | Aynı, `can_update_answers` ise | Abonelik detayı > "Cevapları güncelle" | GET `form-prefill`, GET `topics`, POST `certificate-files`, PUT `.../next-period-answers/` | Pencere dışında 409 `LIST_SALE_UPDATE_WINDOW_CLOSED` | Dosya |
| `ListSaleUpgrade` | `listSales/ListSaleUpgradeScreen.tsx` | Aynı listede hemen yükseltme ya da tek seferliğe geçiş | Aynı (`active` + yinelenen satış) | Abonelik detayı > "Hemen yükselt" | GET `.../upgrade-quote/` ya da `.../extend-quote/`, POST `.../upgrade/` ya da `.../extend/` → `CheckoutWebView` | 409 `LIST_SALE_UPGRADE_NOT_ALLOWED` | Yok |
| `ListSaleRequests` | `listSales/ListSaleRequestsScreen.tsx` | Firmaya özel liste talepleri | Aynı | Aboneliklerim; bildirim `list_request_rejected` | GET `/list-sales/{owner}/requests/` | `QueryStateView`; sayfalama yok | Yok |
| `ListSaleRequestDetail` | `listSales/ListSaleRequestDetailScreen.tsx` | Talep durumu; liste hazırsa paket seçip öde | Aynı | Talepler; talep oluşturma sonrası; ListSaleDetail; bildirimler | GET `/list-sales/requests/{id}/`, POST `.../accept/`, GET `/city/` | Satın alma yalnız `can_purchase` + `list_ready` + rezervasyon süresi içinde | Yok |
| `ListSaleRequestCreate` | `listSales/ListSaleRequestCreateScreen.tsx` | Özel liste talebi oluşturma | Aynı | Katalog sonu; Talepler CTA'sı | GET `form-prefill`, GET `topics`, GET `/city/`, POST `certificate-files`, POST `/list-sales/{owner}/requests/` | 400 alan hataları; `RATE_LIMIT_EXCEEDED` | Dosya |

### 2.12 Ortak web görünümleri

| Rota | Dosya | Ne işe yarar | Kim görür | Nereden açılır | Başlıca API uçları | Önemli durumlar | İzinler |
|---|---|---|---|---|---|---|---|
| `InAppBrowser` | `common/InAppBrowser.tsx` | Yalnız HTTPS sayfalar için uygulama içi web görünümü | Auth stack ve ana grup | LegalDocument bağlantıları; tanınmayan medifinder.com bağlantıları; push URL'leri; ana sayfa kartları (Atlas / Lists) | Yok | HTTPS değilse uyarı + kapanır; yükleme hatası boş sayfa; gizli mod, depolama kapalı | Yok |
| `LegalDocument` | `common/LegalDocumentScreen.tsx` | Kullanım koşulları / gizlilik metni | Auth, CompleteProfile grubu, ana grup | Register ve CompleteProfile onay bağlantıları; teklif sheet'i iletişim adımı | GET `/seo/resolve/` | Yükleniyor; hata + tekrar dene; boş içerik mesajı | Yok |

### 2.13 Rota olmayan global sheet ve katmanlar

| Ad | Dosya | Ne işe yarar | Kim görür | Nasıl açılır | Başlıca API uçları | Test notu |
|---|---|---|---|---|---|---|
| `AuthSheet` | `src/app/screens/auth/AuthSheet.tsx` | `SignInScreen`'i sheet içinde gösterir | Misafir | `openAuthModal()`: Mesajlar/Sen sekmesi, yazma aksiyonları | SignIn ile aynı | Girişten sonra kullanıcı aynı ekranda kalır; tetikleyen aksiyon tekrar yapılmalı. Yeni kayıtta sheet kapanır ve Auth stack'e geçilir (bulunulan ekran kaybolur) |
| `IdentitySwitchModal` | `src/components/user/IdentitySwitchModal.tsx` | Kimlik değiştirme | Birden fazla kimliği olan oturumlu kullanıcı | Sen sekmesine uzun basış | GET `/user/me/`, `/user/me/memberships/`, `/claim/*-application/` | Bekleyen başvuru satırı seçilince hiçbir şey olmaz. `useSheetPresenter` kullanıyor (kilitlenme riski) |
| `AccountMenuSheetHost` | `src/app/screens/accountMenu/` | Hesap menüsü: Profilim, Profil değiştir/ekle, Ayarlar, Destek, Çıkış | Oturumlu | Ana sayfa kimlik çipi | Kimlik değiştirici ile aynı | Çıkış misafire düşürür, sunucuya istek atmaz |
| `QuoteSheetHost` + `QuoteGuideSheetHost` | `src/app/screens/quote/` | "Ücretsiz teklif al": kategori → hizmet → yer → iletişim → sonuç (bütçe); "Nasıl çalışır?" | **Misafir dahil** herkes (misafirde e-posta zorunlu) | Ana sayfa teklif kartı | GET `/bootstrap/`, GET `/consultation/destinations/`, POST `/consultation/create/` (`X-Guest-Mode`), POST `/consultation/{id}/budget/` | Taslak cihazda kalıcı (`quote-sheet-draft`); testler arasında temizlenmeli. Konum yalnız "Yakınımda" kartında istenir |
| Acil durum sheet'i | `src/app/screens/emergency/` | Ambulans arama (ülkeye göre, yoksa 112), en yakın hastane/eczane | Misafir dahil herkes | Ana sayfa Hızlı erişim "Acil" | GET `/search/entities/?role=hospital\|pharmacy&order=nearest&has_emergency_service`, Google Geocoding | Simülatörde arama açılamaz, `Alert` çıkar. Buradan açılan GlobalSearchResults ATT'yi tetikleyebilir |
| `CreatePostSheetHost` | `src/components/createPost/` | Oluşturma akışı: tür seçimi, yanıt listesi, yanıt formu, aktör/hizmet seçimi, benzer soru | Oturumlu | Topluluk "+"; CommunityQuestions "Yanıtla" | POST `/community/posts/{id}/comments/`, GET `/community/questions/`, POST `/community/posts/` | Hızlı art arda dokunmada sheet üst üste binmesi (MF-4076/4078) regresyonu |
| `CommunityPostOptionsSheetHost` | `community/components/post/PostOptionsSheetHost.tsx` | ⋯ menüsü: Düzenle, Sil, Engelle/Engeli kaldır, Şikayet et | Seçenekler `can_edit/can_delete/can_report`'a göre | Gönderi kartı ve detay başlığı ⋯ | DELETE `/community/posts/{id}/`, POST/DELETE `/social/blocks/`, POST `/moderation/reports/` | **Misafirde menü açılıyor ve "Engelle" korumasız istek atıyor** (401 → hata toast'ı, doğrulanmalı) |
| `CommentBottomSheetHost` | `src/components/comments/` | Eski yorum sheet'i | — | Açan yer yok. **Ölü host** | — | Kapsam dışı |
| `BusinessSheetHost` | `you/business/sheets/BusinessSheetHost.tsx` | 10 sheet: `leadDetail`, `leadPurchase`, `leadPurchaseDetail`, `consultationDetail`, `consultationStatusConfirm`, `deleteMedia`, `teamInviteActions`, `teamInviteLink`, `removeTeamMember`, `removeTeamMembersBulk` | Profesyonel kimlikler | İlgili kart ve satırlar | POST `/wallet/{owner}/leads/{id}/purchase/` (Idempotency-Key), GET `.../lead-purchases/{id}/`, GET `/consultation/{id}/`, PATCH `.../status/`, POST `.../visit/`, DELETE `/gallery/{id}/`, `/provider/{id}/team/invite-link/` | Lead satın alma krediyi geri alınamaz şekilde düşer; ikinci alım `reused` döner. `consultationDetail` hata durumunda sonsuz spinner (doğrulanmalı). Watchdog: açılış 1200 ms, kapanış 800 ms |
| `NotificationPermissionSheetHost` | `src/components/notifications/` | Bildirim izni hatırlatması | Oturumlu kullanıcı (misafire gösterilmez) | İzin yoksa her 5. soğuk açılışta, 1200 ms sonra | Yok | `testID`: `notification-prompt-allow`, `notification-prompt-later`. Sayaç cihazda kalır, çıkışta sıfırlanmaz |
| `LocationAccessModalHost` | `src/components/ui/LocationAccessModal.tsx` | Konum izni yok ("Konum izni gerekli") ya da konum alınamadı ("Konumun alınamadı") geri bildirimi; "Ayarları Aç" izinde uygulama ayarını, serviste sistem konum ekranını açar | Herkes | `useLocationAccess` (`src/hooks/`): Yakınımdakiler "Konumu aç", acil durum "Konum İznini Ver" ve en yakın hastane/eczane, arama "En yakın" sıralaması | Yok | 1.6.6'da geldi (`510ef2c0`); alttan açılan pencere (gorhom), açık bir sheet'in üstüne biner (`stackBehavior="push"`); geri tuşu ve karartılmış alan kapatır |
| `BookingSheetHost` | `src/app/screens/booking/` | Randevu talebi (DoctorCalendar): hizmet → tarih ve saat → onay (5 dk saat kilidi) → sonuç (talep no) | Üye (misafirde önce giriş penceresi) | Hekim ya da klinik profilindeki randevu kartı (`ProfileBookingCard`, yalnız `calendar.bookable`) | GET `/practitioner/{username}/booking/services/`, `/booking/availability/`; POST `/practitioner/{username}/booking/holds/`; POST/DELETE `/practitioner/booking/holds/{id}/` | 1.6.7'de geldi (`0942703b`); alttan açılan pencere (gorhom), iOS'ta içi Maestro'ya görünmez. Senaryolar: TC-UZMAN-012–015 |
| Gerçek zamanlı banner | `src/app/realtime/useRealtimeBanner.ts` | Yeni mesaj / bildirim toast'ı | Oturumlu | Inbox WebSocket olayları | Dokununca PATCH `/notification/mark-read/` | 4 sn görünür; aynı anahtar 4 sn içinde birleşir |
| `ForceUpdateGate` | `src/modules/forceUpdate/` | Zorunlu mağaza güncellemesi kapısı | Herkes | GET `/app/version/?platform=ios` → sürüm < `min_supported_version` | GET `/app/version/` | Kapatılamaz; eski TF paketlerini kilitleyebilir |
| `NoConnectionOverlay` | `src/components/common/NoConnectionOverlay.tsx` | Tam ekran "bağlantı yok" | Herkes | NetInfo + HEAD `/health/` | HEAD `/health/` | Ekran bazında çevrimdışı durumu yok; tüm uygulama kaplanır |
| `ErrorBoundary` | `src/components/common/ErrorBoundary.tsx` | "Bir şeyler ters gitti" + tekrar dene | Herkes | Render hatası | — | Oturum durumu değişince kendini sıfırlar; Crashlytics'e raporlar |

### 2.14 Ölü ve ulaşılamayan rotalar

| Rota | Neden |
|---|---|
| `SignUp`, `PhoneEntry`, `Otp` | Telefonla giriş kapalı (`PHONE_LOGIN_ENABLED = false`); ekranlar birbirini açan kapalı bir döngü |
| `ClaimSuccess` | Açan yer bulunamadı |
| `CreatePost`, `SelectTopic` | Eski topluluk (`community_legacy`); yeni akış `Compose` |
| `ProviderPagerModal` | İçerik kaldırılmış, açan yer yok |
| `Consultations`, `ConsultationContact`, `ConsultationSuccess` | Eski konsültasyon akışı; yalnız eski push'ların `screen` alanı açabilir |
| `AuthNavigator` kayıt stack'i (11 kopya) | `setRegistrationTokens` hiç çağrılmıyor; bu dala girilemiyor (doğrulanmalı) |

Ayrıca `src/app/navigation/types.ts` içinde tanımlı ama hiçbir navigator'a kayıtlı olmayan 8 rota var (bilerek): `ProfileSettings`, `ProfileSettingsDetail`, `ProfileSettingsCurrencySelection`, `ProfileSettingsTimezoneSelection`, `SearchFilter`, `SearchLegacy`, `YouScreen`, `CreateGallery`. Bu rotalara yapılan `navigate` çağrıları sessizce hiçbir şey yapmaz.

**Dikkat:** Eski push'ların `screen` / `route` / `target` alanı `legacyScreenAction` ile herhangi bir kök rotayı açabilir. Ölü rotalar teoride push ile açılabilir.

---

## 3. API uçları

### 3.1 Genel bilgiler

| Konu | Değer |
|---|---|
| Taban adres | `react-native-config` → `API_URL`. TestFlight `.env` → `apiv3.medifinder.com`, App Store `.env.prod` → `api.medifinder.com`. Yollar `/api` altında |
| Yedek adres (tutarsız) | `API_URL` boşsa `src/utils/constants.ts` canlı `api.medifinder.com/api`'yi, `src/services/api/common/baseUrl.ts` (WebSocket) ise `apiv3.medifinder.com`'u kullanır |
| HTTP istemcisi | `src/services/api/httpClient.ts` (axios, 30 sn zaman aşımı) |
| Kimlik | Token varsa `Authorization: Bearer <access>`. Yoksa `X-Guest-Mode: true` |
| Dil | Her istekte `Accept-Language` başlığı ve `lan` query parametresi |
| Arama | `/search/entities/` isteklerine `X-Visitor-Country` (ISO2) eklenir; sonuçlar cihaz bölgesine göre değişir |
| Ödeme | Satın alma uçlarında `Idempotency-Key` başlığı |
| Token yenileme | 401 → `fetch` ile POST `/user/token/refresh/`; başarısızsa `logout()`. Misafirde 401 yenileme/çıkış tetiklemez |
| react-query | `staleTime` 5 dk, `retry` 2, çevrimdışıyken istekler duraklatılır |
| WebSocket | `wss://<api host>/ws/api/messages/inbox/` ve `/ws/api/messages/threads/{id}/messages/` (Bearer başlığı). Kapanış kodu 4001 → `logout()` |
| Erişilebilirlik kontrolü | HEAD `/health/` |
| Dış servisler | Google Geocoding/Places (`maps.googleapis.com`, `places.googleapis.com`), S3 ön imzalı yükleme, Stripe barındırılan sayfalar, `youtube-nocookie.com`, Mixpanel EU (`api-eu.mixpanel.com`) |
| Sözleşme | `swagger.json`: 356 yol, 421 operasyon. Kodda tanımlı 15 METOT + yol swagger'da yok; çoğu eski ya da kullanılmayan kodda (`/community/polls/*`, `/community/posts/following/`, `/community/posts/{id}/report/`, `/user/appointments/`, `/user/me/image/`). Aktif ekranlarda kullanılanlar: `/community/stories/` ve `/community/stories/me/` (BE'de yok, mock), `/user/community/actions/v2/` (profilde takip durumu, doğrulanmalı) |

### 3.2 Sayılar

- Servis katmanında (`src/services`, birkaç ekran hook'u dahil) **286 benzersiz METOT + yol** çifti var. 239 benzersiz yol.
- `provider` / `user` ikizleri `{owner}` ile birleştirilince aşağıdaki tablolarda **211 satır** kalıyor.
- 29 satır aktif bir ekrandan çağrılmıyor: 19'u hiçbir ekranla eşleşmedi, 10'u yalnız eski ya da ölü kodda. Yani aktif uygulama 182 satırlık (245 METOT + yol) bir yüzey kullanıyor.
- "Kullanan ekranlar" sütunu kod grafiğinden otomatik çıkarıldı ve elle düzeltildi. Geniş kapsamlıdır: paylaşılan bileşenlerin uçları da sayılır. Ekran başına başlıca uçlar için bölüm 2'ye bakın.
- `{id}` her türlü parametreyi gösterir (ör. `/profile/{id}/` = `/profile/{username}/`). `{owner}` = `provider` ya da `user`.

### Kullanıcı, oturum ve hesap (`/user/*`)

| Metot | Yol | Kullanan ekranlar | Not |
|---|---|---|---|
| GET | `/user/appointments/` | Ekran eşleşmesi bulunamadı (kullanılmıyor ya da yalnız eski kod) | BE'de yok; ekran sabit boş liste gösterir |
| POST | `/user/auth/check-identifier/` | SignIn, AuthSheet |  |
| GET | `/user/community/actions/` | Kullanılmıyor (v3 aynı yolu `getActions` ile çağırıyor, bir üst satıra bakın) |  |
| GET | `/user/community/actions/` ya da `/provider/{id}/community/actions/` | Gönderi listeleyen tüm v3 ekranları (beğeni/kaydet durumu): CommunityMain, CommunityPostDetailV3, SearchResults, Bookmarks, MyPosts, CommunityQuestions, profiller |  |
| GET | `/user/community/actions/v2/` | Takip durumu (`useProfileFollow`, `useFollowSystem` → `communityActionsStore`): ProfileDetailScreen, UserProfileScreen, Inbox (bildirimdeki "Takip et"); eski CreatePost | swagger'da yok (doğrulanmalı) |
| GET, PATCH | `/user/consultations/{id}/` | MyRequest (GET). PATCH (talebi iptal) arayüzde kullanılmıyor |  |
| POST | `/user/consultations/{id}/select-offer/` | MyRequest |  |
| POST | `/user/link-account/` | YouSettingsEditor, YouSettingsDetail |  |
| GET | `/user/linked-accounts/` | YouSettingsEditor, YouSettingsDetail |  |
| POST | `/user/login-link/redeem/` | LoginLink | Ekran açılınca bağlantı harcanır |
| POST | `/user/login-link/request/` | LoginLink |  |
| POST | `/user/login/` | SignIn, AuthSheet |  |
| POST | `/user/login/otp/action/` | Otp ekranı (ölü rota) ve OTP sheet'inin giriş dalı (arayüzde kapalı, doğrulanmalı) |  |
| GET | `/user/me/` | Oturumlu ağacın tamamı (`useMe`, MeSessionBridge); giriş/kayıt sonrası |  |
| DELETE | `/user/me/delete/` | YouSettingsEditor (Hesabı sil) | Geri alınamaz; aktif abonelikte 409 |
| PATCH | `/user/me/identifiers/` | YouSettingsEditor (e-posta / telefon değiştir) |  |
| POST | `/user/me/identifiers/otp/action/` | YouSettingsEditor (kimlik değişikliği OTP) |  |
| POST | `/user/me/image/` | Kodda tanımlı; aktif akışta kullanımı bulunamadı (doğrulanmalı) |  |
| GET | `/user/me/memberships/` | Oturum senkronu (`useMembershipsSync`), kimlik değiştirici, You, PostAuthWelcome, UploadFile (başvuru sonrası yoklama) |  |
| GET | `/user/me/metrics/` | Açılış ön yüklemesi (RootNavigator → `usePrefetchUserData`, yalnız oturumlu) |  |
| GET, PATCH | `/user/me/notification-preferences/` | Ekran eşleşmesi bulunamadı (kullanılmıyor ya da yalnız eski kod) |  |
| PATCH | `/user/me/preferences/` | YouSettingsEditor (dil, saat dilimi, bildirim/gizlilik tercihleri); açılışta dil ve saat dilimi tohumlama |  |
| GET | `/user/me/reviews/` | MyReviews (eski bir yorumda "uç kaldırıldı" yazıyor, doğrulanmalı) |  |
| GET | `/user/me/searches/` | SearchFocus, GlobalSearchFocus |  |
| DELETE | `/user/me/searches/clear` | SearchFocus, GlobalSearchFocus |  |
| POST | `/user/me/searches/create/` | SearchFocus, GlobalSearchFocus |  |
| DELETE | `/user/me/searches/{id}` | SearchFocus, GlobalSearchFocus |  |
| GET | `/user/me/visits/` | SearchExplore (Son ziyaretler), You (kullanıcı görünümü) |  |
| POST | `/user/password/change/` | YouSettingsEditor (Şifre) |  |
| POST | `/user/password/create/` | YouSettingsEditor (şifresi olmayan sosyal hesapta şifre oluştur) |  |
| POST | `/user/password/forgot/` | ForgotPassword |  |
| POST | `/user/password/reset/confirm/` | ResetPassword |  |
| POST | `/user/register/` | Register (CompleteProfile aynı bileşeni kullanır ama bu ucu çağırmaz) | `challenge_id` + `verification_token` ister |
| POST | `/user/social/apple/` | SignIn, AuthSheet |  |
| POST | `/user/social/google/` | SignIn, SignUp, AuthSheet |  |
| POST | `/user/token/refresh/` | httpClient: 401 sonrası otomatik (fetch ile, ekrandan bağımsız) |  |
| POST | `/user/unlink-account/` | YouSettingsEditor, YouSettingsDetail |  |
| PUT, PATCH | `/user/update/` | Register, CompleteProfile, ProfileManualAdd, YouSettingsDetail, YouSettingsEditor (PUT kullanılmıyor) |  |

### Tek kullanımlık kod (`/otp/*`)

| Metot | Yol | Kullanan ekranlar | Not |
|---|---|---|---|
| POST | `/otp/request/` | SignIn (Kayıt Ol sekmesi), AuthSheet, UploadFile ve ClaimVerification (kurumsal e-posta), YouSettingsEditor (kimlik değişikliği), Register (süresi dolan doğrulama) |  |
| POST | `/otp/resend/` | OTP sheet'i olan akışlar (SignIn, UploadFile, ClaimVerification, YouSettingsEditor), Otp (ölü) |  |
| POST | `/otp/verify/` | OTP sheet'i olan akışlar (SignIn, UploadFile, ClaimVerification, YouSettingsEditor), Otp (ölü) |  |

### Başvuru / sahiplenme (`/claim/*`)

| Metot | Yol | Kullanan ekranlar | Not |
|---|---|---|---|
| GET, POST | `/claim/practitioner-application/` | POST: UploadFile, ClaimVerification · GET (bekleyen başvuru): SetupProvider, whatAreYouDoing, kimlik değiştirici, You, ExploreHome, PostAuthWelcome |  |
| GET, POST | `/claim/provider-application/` | POST: UploadFile, ClaimVerification · GET (bekleyen başvuru): kimlik değiştirici, You, ExploreHome, PostAuthWelcome |  |
| POST | `/claim/{id}-application/otp/action/` | UploadFile, ClaimVerification |  |
| GET, PATCH | `/claim/{id}-application/{id}/` | YouSettingsDetail, YouReviewSettingsEditor |  |

### Arama (`/search/*`)

| Metot | Yol | Kullanan ekranlar | Not |
|---|---|---|---|
| GET | `/search/community/` | SearchFocus (kullanıcılar), SearchResults (Kullanıcılar sekmesi), NewChat |  |
| GET | `/search/entities/` | ExploreHome (yakınımdakiler, önerilenler), SearchFocus/GlobalSearchFocus, SearchResults/GlobalSearchResults, Welcome (kartlar), SetupProvider, BusinessTeamInvite, acil durum sheet'i | `X-Visitor-Country` başlığı eklenir |

### Keşfet (`/explore/*`)

| Metot | Yol | Kullanan ekranlar | Not |
|---|---|---|---|
| GET | `/explore/popular-searches/` | ExploreHome, SearchExplore |  |

### SEO içerik (`/seo/*`)

| Metot | Yol | Kullanan ekranlar | Not |
|---|---|---|---|
| GET | `/seo/explore-cards/` | ExploreHome |  |
| GET | `/seo/resolve/` | LegalDocument |  |

### Profil (`/profile/*`)

| Metot | Yol | Kullanan ekranlar | Not |
|---|---|---|---|
| GET | `/profile/resolve/` | Derin bağlantı / push ile id → kullanıcı adı çözümü (UserProfileScreen), consultationDetail sheet'i, SubscriptionModal (kurum kategorisi) |  |
| GET | `/profile/{id}/` | ProfileDetailScreen ve UserProfileScreen (GET /profile/{username}/), YouSettingsDetail (kurum), SubscriptionModal |  |

### Profil doluluğu

| Metot | Yol | Kullanan ekranlar | Not |
|---|---|---|---|
| GET | `/profile-completion/` | You |  |

### Hekim (`/practitioner/*`)

| Metot | Yol | Kullanan ekranlar | Not |
|---|---|---|---|
| GET | `/practitioner/` | Ekran eşleşmesi bulunamadı (kullanılmıyor ya da yalnız eski kod) |  |
| GET | `/practitioner/degrees/` | Expertise |  |
| PATCH | `/practitioner/update/` | YouSettingsDetail, YouSettingsEditor (hekim alanları) |  |
| GET | `/practitioner/{id}/locations/` | ProfileDetailScreen, UserProfileScreen, YouSettingsEditor |  |

### Kurum (`/provider/*`)

| Metot | Yol | Kullanan ekranlar | Not |
|---|---|---|---|
| GET | `/provider/` | Ekran eşleşmesi bulunamadı (kullanılmıyor ya da yalnız eski kod) |  |
| GET | `/provider/team/invite-link/{id}/` | TeamInviteJoin |  |
| POST | `/provider/team/invite-link/{id}/accept/` | TeamInviteJoin |  |
| GET | `/provider/{id}/analytics/` | You |  |
| GET, PATCH | `/provider/{id}/branches/` | ProfileDetailScreen, UserProfileScreen |  |
| GET, DELETE | `/provider/{id}/category-request/` | YouSettingsEditor, YouSettingsDetail |  |
| GET | `/provider/{id}/community/actions/` | Kurum kimliğinde beğeni/kaydet/takip durumu (bkz. `/user/community/actions/` satırı) |  |
| GET | `/provider/{id}/page-completion/` | Ekran eşleşmesi bulunamadı (kullanılmıyor ya da yalnız eski kod) |  |
| GET | `/provider/{id}/practitioners/` | ProfileDetailScreen, UserProfileScreen, BusinessTeam, BusinessTeamInvite |  |
| DELETE | `/provider/{id}/practitioners/{id}/` | BusinessTeam |  |
| POST | `/provider/{id}/practitioners/{id}/role/` | Ekran eşleşmesi bulunamadı (kullanılmıyor ya da yalnız eski kod) |  |
| GET, POST, DELETE | `/provider/{id}/team/invite-link/` | BusinessSheetHost → teamInviteLink sheet'i (BusinessTeam) |  |
| GET, PATCH | `/provider/{id}/update/` | YouSettingsDetail, YouSettingsEditor (kurum alanları) |  |

### Değerlendirmeler (`/reviews/*`)

| Metot | Yol | Kullanan ekranlar | Not |
|---|---|---|---|
| GET, POST | `/reviews/` | ProfileDetailScreen, UserProfileScreen, BusinessReviewDetail, BusinessReviews, WriteReview |  |
| GET | `/reviews/summary/` | BusinessReviews |  |
| GET, PATCH, DELETE | `/reviews/{id}/` | WriteReview |  |
| POST, PATCH, DELETE | `/reviews/{id}/reply/` | BusinessReviewDetail |  |

### Puan kriterleri

| Metot | Yol | Kullanan ekranlar | Not |
|---|---|---|---|
| GET | `/rating-criterations/` | ProfileDetailScreen, UserProfileScreen |  |

### Sosyal: takip, engel, kayıt (`/social/*`)

| Metot | Yol | Kullanan ekranlar | Not |
|---|---|---|---|
| GET, POST | `/social/blocks/` | ProfileDetailScreen, UserProfileScreen, YouSettingsEditor, YouSettingsDetail, PostOptionsSheetHost |  |
| DELETE | `/social/blocks/{id}/` | YouSettingsEditor, PostOptionsSheetHost |  |
| GET, POST, DELETE | `/social/bookmarks/` | Bookmarks (Profiller sekmesi), ProfileDetailScreen (Kaydet); açılış ön yüklemesi (`usePrefetchUserData`) |  |
| GET | `/social/follow-requests/` | Ekran eşleşmesi bulunamadı (kullanılmıyor ya da yalnız eski kod) |  |
| POST | `/social/follow-requests/{id}/` | Ekran eşleşmesi bulunamadı (kullanılmıyor ya da yalnız eski kod) |  |
| GET, POST | `/social/follow/` | CommunityPostDetailV3, ProfileDetailScreen, UserProfileScreen, Inbox |  |
| DELETE | `/social/follow/{id}/{id}/` | CommunityPostDetailV3, ProfileDetailScreen, UserProfileScreen, Inbox |  |

### Moderasyon

| Metot | Yol | Kullanan ekranlar | Not |
|---|---|---|---|
| POST | `/moderation/reports/` | ProfileDetailScreen, UserProfileScreen, PostOptionsSheetHost |  |
| POST | `/moderation/suggestions/` | YouSettingsEditor |  |

### Topluluk (`/community/*`)

| Metot | Yol | Kullanan ekranlar | Not |
|---|---|---|---|
| GET | `/community/answers/` | ProfileDetailScreen, UserProfileScreen |  |
| GET, PATCH | `/community/comments/{id}/` | CommunityMain, CommunityPostDetailV3 |  |
| POST, PATCH, DELETE | `/community/comments/{id}/reaction/` | CommunityMain, CommunityPostDetailV3 |  |
| GET, POST, DELETE | `/community/comments/{id}/replies/` | Yalnız eski kod (commentStore / CommentBottomSheetHost, ölü host) |  |
| POST | `/community/feed-feedback/` | Ekran eşleşmesi bulunamadı (kullanılmıyor ya da yalnız eski kod) |  |
| DELETE | `/community/feed-feedback/{id}/` | Ekran eşleşmesi bulunamadı (kullanılmıyor ya da yalnız eski kod) |  |
| GET | `/community/leaderboard/` | Ekran eşleşmesi bulunamadı (kullanılmıyor ya da yalnız eski kod) |  |
| GET | `/community/media/{id}/processing-status/` | Compose, CreatePostSheetHost |  |
| DELETE | `/community/polls/votes/{id}/` | Yalnız eski kod (feedStore / community_legacy); v3 ekranlarında bulunamadı (doğrulanmalı) |  |
| GET, POST | `/community/polls/{id}/vote/` | Yalnız eski kod (feedStore / community_legacy); v3 ekranlarında bulunamadı (doğrulanmalı) |  |
| GET, POST | `/community/posts/` | CommunityMain (akış), ExploreHome (önizleme), UserProfileScreen/ProfileDetailScreen (Akış), MyPosts, Compose (POST) |  |
| GET | `/community/posts/bookmarked/` | Bookmarks (Gönderiler sekmesi) |  |
| GET | `/community/posts/following/` | Ekran eşleşmesi bulunamadı (kullanılmıyor ya da yalnız eski kod) |  |
| GET | `/community/posts/search/` | SearchResults ve GlobalSearchResults (Gönderiler sekmesi; Tümü sekmesinde de çağrılıyor ama sonucu çizilmiyor) |  |
| GET, PATCH, DELETE | `/community/posts/{id}/` | GET: CommunityPostDetailV3, aktif reel (CommunityMain) · PATCH: Compose (düzenleme) · DELETE: ⋯ menüsü (`PostOptionsSheetHost`); eski CreatePost |  |
| POST, DELETE | `/community/posts/{id}/bookmark/` | SearchResults, GlobalSearchResults, CommunityMain, CommunityPostDetailV3, ProfileDetailScreen, UserProfileScreen, Bookmarks ve 3 ekran daha |  |
| GET, POST | `/community/posts/{id}/comments/` | CommunityMain, CommunityPostDetailV3, CreatePostSheetHost |  |
| POST, PATCH, DELETE | `/community/posts/{id}/reaction/` | SearchResults, GlobalSearchResults, CommunityMain, CommunityPostDetailV3, ProfileDetailScreen, UserProfileScreen, Bookmarks ve 3 ekran daha |  |
| POST | `/community/posts/{id}/report/` | Yalnız eski kod (feedStore); v3 şikâyet akışı `/moderation/reports/` kullanır |  |
| GET | `/community/questions/` | CommunityQuestions, CreatePostSheetHost |  |
| GET | `/community/reels/` | CommunityMain |  |
| GET | `/community/stories/` | CommunityMain | BE'de yok (mock); release'te de istek gidiyor |
| GET | `/community/stories/me/` | CommunityMain | BE'de yok (mock); release'te de istek gidiyor |
| GET | `/community/subjects/` | Yalnız ölü rotalar (CreatePost, SelectTopic) |  |
| GET | `/community/videos/` | Ekran eşleşmesi bulunamadı (kullanılmıyor ya da yalnız eski kod) |  |

### Medya yükleme (S3 presign)

| Metot | Yol | Kullanan ekranlar | Not |
|---|---|---|---|
| POST | `/media/upload/` | Medya yükleyen tüm akışlar: Compose, MessageDetail, WriteReview, BusinessMedia, Register/CompleteProfile (fotoğraf), YouSettingsDetail, UploadFile, ClaimVerification |  |

### Galeri

| Metot | Yol | Kullanan ekranlar | Not |
|---|---|---|---|
| GET, POST | `/gallery/` | Compose, ProfileDetailScreen, UserProfileScreen, BusinessMedia, CreatePostSheetHost |  |
| POST | `/gallery/bulk/` | Compose, BusinessMedia, CreatePostSheetHost |  |
| DELETE | `/gallery/{id}/` | BusinessMedia → deleteMedia sheet'i |  |

### Mesajlaşma (`/messages/*`)

| Metot | Yol | Kullanan ekranlar | Not |
|---|---|---|---|
| GET | `/messages/inbox/` | Inbox, MessageDetail, BusinessMessages, TabBar okunmamış sayacı |  |
| POST | `/messages/send/` | MessageDetail | `acting_as`, `provider_id`, `consultation_id` |
| POST | `/messages/threads/resolve/` | "Mesaj gönder/Yanıtla" düğmeleri: ProfileDetailScreen, UserProfileScreen, MyRequest, HealthConsultations, BusinessConsultations, lead sheet'leri |  |
| DELETE | `/messages/threads/{id}/` | Inbox, BusinessMessages |  |
| GET | `/messages/threads/{id}/messages/` | Inbox, MessageDetail, BusinessMessages |  |
| POST | `/messages/threads/{id}/read/` | Inbox, MessageDetail, BusinessMessages |  |
| GET | `/messages/threads/{id}/search/` | MessageDetail |  |
| DELETE | `/messages/{id}/` | MessageDetail |  |

### Bildirimler (`/notification/*`)

| Metot | Yol | Kullanan ekranlar | Not |
|---|---|---|---|
| GET | `/notification/` | Inbox (Bildirimler sekmesi), realtime banner |  |
| PATCH | `/notification/mark-read/` | Inbox (okundu/gizle), realtime banner dokunuşu |  |
| GET | `/notification/summary/` | ExploreHome (zil noktası), Inbox (sekme sayacı) |  |

### Konsültasyon / talep (`/consultation/*`)

| Metot | Yol | Kullanan ekranlar | Not |
|---|---|---|---|
| POST | `/consultation/create/` | QuoteSheetHost ("Ücretsiz teklif al", misafire açık), GeneralConsultation, ConsultationContact (ölü) | Misafir `X-Guest-Mode: true` ile gönderebilir |
| GET | `/consultation/destinations/` | QuoteSheetHost |  |
| GET | `/consultation/list/` | ExploreHome, You, BusinessConsultations, Consultations, HealthConsultations |  |
| GET | `/consultation/{id}/` | BusinessSheetHost → consultationDetail sheet'i (BusinessConsultations, HealthConsultations, You) |  |
| POST | `/consultation/{id}/budget/` | QuoteSheetHost |  |
| PATCH | `/consultation/{id}/status/` | BusinessConsultations, HealthConsultations (iptal), consultationDetail sheet'i, Consultations (ölü) |  |
| POST | `/consultation/{id}/visit/` | consultationDetail sheet'i (ziyaret onayı) |  |

### İlaçlar (`/medications/*`)

| Metot | Yol | Kullanan ekranlar | Not |
|---|---|---|---|
| GET, POST | `/medications/` | ExploreHome, You, HealthMedications, MedicationAdd |  |
| GET, PATCH, DELETE | `/medications/{id}/` | HealthMedications, MedicationAdd |  |

### Ekip / üyelik talepleri (`/affiliation/*`)

| Metot | Yol | Kullanan ekranlar | Not |
|---|---|---|---|
| POST | `/affiliation/requests/branch/` | Ekran eşleşmesi bulunamadı (kullanılmıyor ya da yalnız eski kod) |  |
| POST | `/affiliation/requests/branch/{id}/respond/` | BusinessTeamInvitations |  |
| GET | `/affiliation/requests/incoming/` | You, MyBusiness, BusinessTeamInvitations |  |
| GET | `/affiliation/requests/outgoing/` | BusinessTeam, BusinessTeamInvite |  |
| POST | `/affiliation/requests/practitioner/` | BusinessTeamInvite |  |
| POST | `/affiliation/requests/practitioner/{id}/respond/` | BusinessTeamInvitations |  |
| POST | `/affiliation/requests/{id}/cancel/` | BusinessTeam (teamInviteActions sheet'i, toplu çıkarma) |  |
| POST | `/affiliation/requests/{id}/resend/` | BusinessTeam (teamInviteActions sheet'i) |  |

### Cüzdan, kredi ve lead (`/wallet/{owner}/*`)

| Metot | Yol | Kullanan ekranlar | Not |
|---|---|---|---|
| GET | `/wallet/{owner}/` | You, ManagePlan, PaymentSuccess, BusinessLeadPool, CreditUsage, BusinessSheetHost |  |
| GET | `/wallet/{owner}/credit-packages/` | ManagePlan, BuyCreditModal |  |
| POST | `/wallet/{owner}/credit-packages/{id}/purchase-intents/` | BuyCreditModal | Idempotency-Key |
| GET | `/wallet/{owner}/credit-purchase-summary/` | Ekran eşleşmesi bulunamadı (kullanılmıyor ya da yalnız eski kod) |  |
| GET | `/wallet/{owner}/credit-usage-breakdown/` | CreditUsage |  |
| GET | `/wallet/{owner}/credit-usage-summary/` | ManagePlan, CreditUsage |  |
| GET | `/wallet/{owner}/lead-purchases/` | ExploreHome, You, BusinessConsultations, BusinessLeadPool |  |
| GET | `/wallet/{owner}/lead-purchases/{id}/` | BusinessSheetHost → leadPurchaseDetail sheet'i (push `purchaseId` ile de açılır) |  |
| GET | `/wallet/{owner}/leads/` | BusinessLeadPool |  |
| POST | `/wallet/{owner}/leads/{id}/purchase/` | BusinessSheetHost → leadPurchase sheet'i (BusinessLeadPool) | Idempotency-Key; kredi düşer, geri alınamaz |
| GET | `/wallet/{owner}/transactions/` | ManagePlan, PaymentSuccess, WalletTransactions |  |
| GET | `/wallet/{owner}/usage-daily/` | CreditUsage |  |

### Abonelik (`/subscription/*`)

| Metot | Yol | Kullanan ekranlar | Not |
|---|---|---|---|
| POST | `/subscription/change-confirm/` | SubscriptionModal |  |
| GET | `/subscription/{id}/` | Ekran eşleşmesi bulunamadı (kullanılmıyor ya da yalnız eski kod) |  |
| GET | `/subscription/{owner}/` | Ekran eşleşmesi bulunamadı (kullanılmıyor ya da yalnız eski kod) |  |
| POST | `/subscription/{owner}/change-preview/` | SubscriptionModal | Idempotency-Key |
| POST | `/subscription/{owner}/checkout-sessions/` | SubscriptionModal | Idempotency-Key → Stripe URL |
| GET | `/subscription/{owner}/current/` | You, MyBusiness, ManagePlan, SubscriptionModal, PaymentSuccess, YouSettingsEditor, BusinessMedia ve 1 ekran daha |  |
| GET | `/subscription/{owner}/features/` | ManagePlan, SubscriptionModal, BusinessMedia, BusinessTeam, BusinessTeamInvite |  |
| GET | `/subscription/{owner}/invoices/` | MyBusiness, ManagePlan, SubscriptionModal, PaymentSuccess |  |
| GET, DELETE | `/subscription/{owner}/pending-checkout/` | SubscriptionModal, You (PendingCheckoutBanner) |  |
| GET | `/subscription/{owner}/plans/` | ManagePlan, SubscriptionModal |  |
| GET | `/subscription/{owner}/upgrade-preview/` | ManagePlan, BusinessTeam |  |

### Ödeme / Stripe (`/payment/*`)

| Metot | Yol | Kullanan ekranlar | Not |
|---|---|---|---|
| POST | `/payment/checkout-sessions/` | BuyCreditModal | Idempotency-Key → Stripe URL |
| GET | `/payment/payments/{id}/` | PaymentSuccess |  |
| POST | `/payment/{owner}/billing-portal-sessions/` | MyBusiness, ManagePlan, SubscriptionModal |  |
| GET | `/payment/{owner}/payments/` | WalletTransactions |  |

### Liste satışı (`/list-sales/*`)

| Metot | Yol | Kullanan ekranlar | Not |
|---|---|---|---|
| GET | `/list-sales/certificate-files/{id}/download/` | ListSaleSubscriptionDetail | Bearer ile react-native-blob-util indirmesi |
| GET | `/list-sales/lists/` | ListSalesCatalog |  |
| GET | `/list-sales/lists/{id}/` | ListSaleDetail, ListSaleForm, ListSaleUpgrade |  |
| GET | `/list-sales/lists/{id}/quote/` | Ekran eşleşmesi bulunamadı (kullanılmıyor ya da yalnız eski kod) |  |
| GET | `/list-sales/packages/` | ListSaleSubscriptionDetail, ListSaleUpgrade |  |
| GET | `/list-sales/requests/{id}/` | ListSaleDetail, ListSaleRequestDetail |  |
| POST | `/list-sales/requests/{id}/accept/` | ListSaleDetail, ListSaleRequestDetail | Idempotency-Key |
| GET | `/list-sales/subscriptions/{id}/` | PaymentSuccess, ListSaleSubscriptionDetail, ListSaleUpgrade |  |
| PATCH | `/list-sales/subscriptions/{id}/auto-renew/` | ListSaleSubscriptionDetail |  |
| GET | `/list-sales/subscriptions/{id}/extend-quote/` | ListSaleUpgrade |  |
| POST | `/list-sales/subscriptions/{id}/extend/` | ListSaleUpgrade | Idempotency-Key |
| PUT | `/list-sales/subscriptions/{id}/next-period-answers/` | ListSaleNextPeriodAnswers |  |
| POST, DELETE | `/list-sales/subscriptions/{id}/package-change/` | ListSaleSubscriptionDetail |  |
| DELETE | `/list-sales/subscriptions/{id}/reservation/` | ManagePlan, ListSaleDetail, ListSaleForm, ListSaleRequestDetail, ListSaleSubscriptionDetail, ListSaleUpgrade |  |
| GET | `/list-sales/subscriptions/{id}/upgrade-quote/` | ListSaleUpgrade |  |
| POST | `/list-sales/subscriptions/{id}/upgrade/` | ListSaleUpgrade | Idempotency-Key |
| GET | `/list-sales/topics/` | ListSaleForm, ListSaleNextPeriodAnswers, ListSaleRequestCreate |  |
| POST | `/list-sales/{owner}/certificate-files/` | ListSaleForm, ListSaleNextPeriodAnswers, ListSaleRequestCreate |  |
| POST | `/list-sales/{owner}/checkout-sessions/` | ListSaleForm | Idempotency-Key; sıra 15 dk rezerve |
| GET | `/list-sales/{owner}/form-prefill/` | ListSaleForm, ListSaleNextPeriodAnswers, ListSaleRequestCreate, ListSaleRequestDetail |  |
| GET, POST | `/list-sales/{owner}/requests/` | ListSaleRequestCreate, ListSaleRequests |  |
| GET | `/list-sales/{owner}/subscriptions/` | ManagePlan, ListSaleSubscriptions |  |

### SSS

| Metot | Yol | Kullanan ekranlar | Not |
|---|---|---|---|
| GET, POST | `/faqs/` | ProfileDetailScreen, UserProfileScreen, YouSettingsEditor |  |
| PATCH, DELETE | `/faqs/{id}/` | YouSettingsEditor |  |

### İletişim kanalları

| Metot | Yol | Kullanan ekranlar | Not |
|---|---|---|---|
| POST | `/channels/` | YouSettingsEditor |  |
| PATCH, DELETE | `/channels/{id}/` | YouSettingsEditor |  |

### Destek talepleri

| Metot | Yol | Kullanan ekranlar | Not |
|---|---|---|---|
| GET, POST | `/support/tickets/` | YouSettingsEditor |  |
| GET, POST | `/support/tickets/{id}/` | SupportTicketDetail |  |

### Atlas makaleleri

| Metot | Yol | Kullanan ekranlar | Not |
|---|---|---|---|
| GET | `/atlas/articles` | ProfileDetailScreen, UserProfileScreen |  |
| GET | `/atlas/articles/mine/` | You, AtlasMyArticles |  |

### YouTube videoları

| Metot | Yol | Kullanan ekranlar | Not |
|---|---|---|---|
| GET | `/youtube-videos/` | ProfileDetailScreen, UserProfileScreen |  |

### Sunucu analitiği

| Metot | Yol | Kullanan ekranlar | Not |
|---|---|---|---|
| POST | `/analytics/events/` | ProfileDetailScreen, UserProfileScreen (profil görüntüleme / iletişim tıklaması) |  |

### Uygulama sürümü

| Metot | Yol | Kullanan ekranlar | Not |
|---|---|---|---|
| GET | `/app/version/` | Açılış (ForceUpdateGate, `src/modules/forceUpdate`) |  |

### Statik referans verisi

| Metot | Yol | Kullanan ekranlar | Not |
|---|---|---|---|
| GET | `/bootstrap/` | Açılışta prefetch (App.tsx) + statik liste kullanan çoğu ekran (ülke, şehir, uzmanlık, hizmet, tür…) |  |

### Şehir

| Metot | Yol | Kullanan ekranlar | Not |
|---|---|---|---|
| GET | `/city/` | Şehir seçen/gösteren ekranlar: Register, CompleteProfile, ProfileManualAdd, SetupProvider, ListSaleForm, ListSaleRequestCreate, arama, ana sayfa |  |

### Uzmanlık

| Metot | Yol | Kullanan ekranlar | Not |
|---|---|---|---|
| GET | `/speciality/` | Consultations, Expertise |  |
| GET | `/speciality/flat/` | Yalnız `screens/modals/ServicesModalScreen.tsx` (navigator'a kayıtlı değil) |  |

### Hizmet

| Metot | Yol | Kullanan ekranlar | Not |
|---|---|---|---|
| GET | `/service/` | You, BusinessConsultations, Consultations, HealthConsultations, BusinessSheetHost |  |

### Hizmet teklifleri

| Metot | Yol | Kullanan ekranlar | Not |
|---|---|---|---|
| PATCH | `/service-offerings/` | YouSettingsEditor |  |

### Kurum kategorileri

| Metot | Yol | Kullanan ekranlar | Not |
|---|---|---|---|
| GET | `/provider-categories/` | YouSettingsEditor |  |

### Kullanıcı adı

| Metot | Yol | Kullanan ekranlar | Not |
|---|---|---|---|
| POST | `/username/availability/` | ProfileManualAdd |  |

### Eski ana sayfa karuseli

| Metot | Yol | Kullanan ekranlar | Not |
|---|---|---|---|
| GET | `/carousels/` | Yalnız `home_legacy` (hiçbir yerden import edilmiyor) |  |

### Uygulama sayaçları

| Metot | Yol | Kullanan ekranlar | Not |
|---|---|---|---|
| GET | `/config/metrics/` | Ekran eşleşmesi bulunamadı (kullanılmıyor ya da yalnız eski kod) |  |

---

## 4. Cihaz izinleri ve özellikleri

Kaynak: `ios/MediFinder/Info.plist`. İzin metinleri `ios/InfoPlist.xcstrings` ile 16 dile çevrili. **İstisna: `NSUserTrackingUsageDescription` (ATT) çevrilmemiş, her dilde İngilizce görünür.**

| İzin / özellik | Info.plist anahtarı ve metin (EN) | Kodda nerede istenir | Ne zaman çıkar | Test notu |
|---|---|---|---|---|
| Bildirim | Anahtar gerekmiyor. `UIBackgroundModes: remote-notification`, OneSignal Notification Service Extension | `App.tsx:331` `OneSignal.Notifications.requestPermission(false)`; hatırlatma: `NotificationPermissionSheetHost` | **İlk açılışta, misafir dahil herkese** (splash/Welcome üstüne düşer). Oturumluda izin yoksa her 5. açılışta sheet | Maestro ilk açılışta sistem diyaloğunu karşılamalı ya da izin önceden ayarlanmalı |
| Takip (ATT) | `NSUserTrackingUsageDescription`: "We use this to measure how well our ads perform and to show you more relevant offers. Your data is never sold." | `src/app/utils/analytics/trackingPermission.ts` (`requestTrackingAuthorization`), AppsFlyer başlarken | İlk "değer anında": `GlobalSearchResults` ilk görüntüleme ya da `login_success` / `signup_success` olayı | Diyalog testin ortasında çıkar. Bir kez karar verilince bir daha çıkmaz |
| Konum (yalnız kullanımdayken) | `NSLocationWhenInUseUsageDescription`: "We use your location to show nearby healthcare providers and tailor search results." | `src/utils/locationPermission.ts`. İstem: `home/hooks/useNearbyCoords.ts:65` ("Konumu aç"; ret ya da kapalı servis → `home/components/shared/LocationAccessModal.tsx`), `search/results/hooks/useSearchScreenV3Controller.ts:2835` ("En yakın" sıralaması), `quote/hooks/useQuoteNearby.ts:74` ("Yakınımda"), `emergency/hooks/useEmergencyActions.ts:74` (izin satırı) | Yalnız kullanıcı aksiyonuyla; açılışta sorulmaz. İzin varsa sessiz okuma: ana sayfa yakınımdakiler, arama sonuçları, `src/hooks/useCurrentCountry.ts` (GeneralConsultation, Register) | Simülatörde konum ayarlanmalı. "Her zaman" izni yok |
| Kamera | `NSCameraUsageDescription`: "Allow MediFinder to access your camera to take a profile photo." | `inbox/hooks/useInboxMedia.ts:129` (`src/utils/photoPermissions.ts`) | Sohbette kamera seçeneği | Metin "profil fotoğrafı" diyor ama kamera yalnız mesajlarda kullanılıyor. `profile/write-review/hooks/useMedia.ts` içinde kamera kodu var, ekrana bağlı değil |
| Fotoğraf arşivi | `NSPhotoLibraryUsageDescription`, `NSPhotoLibraryAddUsageDescription` | Sistem seçicileri, açık izin istemi yok: `react-native-image-crop-picker` (Register/CompleteProfile `auth/hooks/useProfileImagePicker.ts`, Ayarlar `you/settings/hooks/useSettingsImagePicker.ts`), `react-native-image-picker` (BusinessMedia, MessageDetail, WriteReview), `expo-image-picker` (Compose) | Seçici açılınca | iOS sistem seçicisi çoğu durumda izin sormaz (doğrulanmalı). Maestro sistem seçicisinde öğe seçimi gerektirir |
| Mikrofon | `NSMicrophoneUsageDescription`: "MediFinder needs access to your microphone to send voice messages." | `inbox/components/ChatInput.tsx:243-268`, `inbox/hooks/useAudioRecorder.ts:51-66` | Sesli mesaj kaydına basınca | Simülatörde ses girişi gerekir |
| Dosyalar | Anahtar gerekmiyor (`@react-native-documents/picker`) | `inbox/hooks/useInboxMedia.ts`, `listSales/hooks/useCertificateUpload.ts`, `src/hooks/useProfessionalDocumentUpload.ts` | Belge seçince | Simülatörün Dosyalar uygulamasına test belgesi konmalı |
| Telefon araması | `tel:` bağlantısı | Profil "Hemen ara", acil durum | Dokununca | Simülatörde açılmaz, `Alert` çıkar |
| Harita uygulamaları | `LSApplicationQueriesSchemes`: `comgooglemaps`, `waze` | Yol tarifi | — | Simülatörde kurulu değil |
| Apple ile giriş | Entitlement `com.apple.developer.applesignin` | SignIn | — | Simülatörde Apple ID oturumu gerekir |
| Push ortamı | Entitlement `aps-environment: development` | — | — | Dağıtım imzasında `production` olmalı (doğrulanmalı) |
| App Group | `group.com.medifinder.dev.onesignal` | OneSignal uzantısı | — | — |
| Ağ güvenliği | `NSAllowsArbitraryLoads: false` | — | — | Yalnız HTTPS |
| Reklam ölçümü | `SKAdNetworkItems` (165 adet) | AppsFlyer / Meta | — | — |

Yok olanlar: kişiler, takvim, Face ID, "her zaman" konum, Bluetooth izinleri istenmiyor.

---

## 5. Derin bağlantılar (deep link ve universal link)

**Tanımlar**
- Özel şema: `medifinder://` (`Info.plist` `CFBundleURLSchemes`). Ayrıca Google (`com.googleusercontent.apps…`) ve Facebook (`fb…`) şemaları SDK dönüşleri için var.
- Universal link alanları (`MediFinder.entitlements`): `applinks:www.medifinder.com`, `applinks:medifinder.com`, `applinks:dash.medifinder.com`, `applinks:dashboard.medifinder.com`. `webcredentials:` `api.medifinder.com` ve `apiv3.medifinder.com`.
- Hangi yolların uygulamayı açacağını web sunucusundaki `apple-app-site-association` dosyası belirler. 2026-08-18 ölçümünde yalnız `reset-password` kapsanıyordu (`docs/deep-linking-backend-web.md`). Güncel kapsam doğrulanmalı.
- Tüm girişler tek merkezden geçer: `src/utils/deeplink.ts` (`handleDeepLink` → `resolveDeepLink` → `runDeepLinkAction`).
- Soğuk açılışta hedef ekran ağaçta yoksa bağlantı kuyrukta bekler (`navigateWhenReady`). Aynı bağlantı 1,5 sn içinde iki kez gelirse ikincisi yok sayılır.

| Bağlantı biçimi | Örnek | Açılan rota | Ayrıştırıcı | Not |
|---|---|---|---|---|
| Kullanıcı profili | `https://www.medifinder.com/tr/users/{username}/` | `UserProfileScreen` | `src/constants/share.ts` | Sayısal id gelirse GET `/profile/resolve/` ile kullanıcı adına çevrilir |
| Hekim profili | `/{lang}/doctors/{uzmanlık}/{username}/` | `UserProfileScreen` | `share.ts` | Görünümü `profile_type` belirler |
| Klinik / hastane profili | `/{lang}/clinics/{ülke}/{şehir}/{username}/`, `/{lang}/hospitals/…` | `UserProfileScreen` | `share.ts` | Segment sayısı tam tutmalı |
| Gönderi | `https://www.medifinder.com/community/posts/{id}/?comment={yorumId}` | `CommunityPostDetailV3` | `share.ts` + `deeplink.ts` | Yorum id'si vurgulanır |
| Şifre sıfırlama | `/{lang}/reset-password/{token}?uidb64=…`; `medifinder://auth/reset-password?token=` | `ResetPassword` | `src/utils/resetPasswordLink.ts` | `api`/`apiv3` host'ları da tolere edilir |
| Giriş bağlantısı | `/{lang}/login-link/{token}/`; `medifinder://login-link/{token}` | `LoginLink` | `src/utils/loginLink.ts` | Açılınca bağlantı harcanır; oturum açıkken başka hesabın linki oturumu değiştirir (doğrulanmalı) |
| Talebim | `/{lang}/my-request/{id}/`, `/{lang}/requests/{id}/`; `medifinder://my-request/{id}` | `MyRequest` | `src/utils/myRequestLink.ts` | Android intent filtrelerinde yok; AASA kapsamı doğrulanmalı |
| Ekip daveti | `https://{www\|dash\|dashboard}.medifinder.com/team-invite/{token}`; `medifinder://team-invite/{token}` | `TeamInviteJoin` | `src/utils/teamInviteLink.ts` | Link 7 gün geçerli |
| Ödeme dönüşü | `https://{dash\|dashboard}.medifinder.com/{lang}/payment/result?status=success\|cancel\|return&session_id=…`; `medifinder://payment/result?status=…` | `success` → `ManagePlan` (dış tarayıcıdan) ya da `PaymentSuccess` (webview içinden); `cancel` → toast; `return` → `ManagePlan` | `src/utils/paymentResultLink.ts` | Webview'sız test için şema linki kullanılabilir |
| Tanınmayan medifinder.com bağlantısı | herhangi bir yol | `InAppBrowser` | `deeplink.ts` (`resolveWebPageFallback`) | Döngüye girmesin diye sistem tarayıcısı kullanılmaz |
| Push bildirimi | OneSignal `data.event_key` | `EVENT_ROUTES` (67 anahtar) | `src/utils/notificationRouting.ts` | Push kaynağında aktif kimlik de değiştirilebilir (`src/utils/notificationIdentity.ts`). Tam liste: `docs/bildirim-event-katalogu.md` |
| Eski push | `data.screen` / `route` / `target` | Herhangi bir kök rota | `legacyScreenAction` | Ölü rotaları da açabilir |
| AppsFlyer OneLink | — | — | `src/app/utils/analytics/appsflyer` | `APPSFLYER_ONELINK_DOMAIN` boş: ertelenmiş derin bağlantı kapalı |

**Maestro ipuçları**
- Ekranlara hızlı atlamak için şema linki kullanılabilir. Örnekler: `medifinder://community/posts/123`, `medifinder://users/kullaniciadi`, `medifinder://payment/result?status=cancel`.
- Ana grup misafir için de kayıtlı olduğundan, misafir derin bağlantıyla giriş gerektiren bir ekrana (ör. `MyRequest`) girebilir ve boş ekran görebilir (doğrulanmalı).

---

## 6. Dış servisler

**En önemli bulgu:** `.env` (TestFlight, `apiv3`) ile `.env.prod` (App Store, `api`) arasında yalnız `API_URL` farklı. `MIXPANEL_PROJECT_TOKEN`, `APPSFLYER_DEV_KEY`, `APPSFLYER_IOS_APP_ID`, `ONESIGNAL_APP_ID` ve tüm Google anahtarları aynı. Firebase için tek bir `ios/GoogleService-Info.plist` var, Facebook App ID `Info.plist`'te sabit. Yani **bugünkü TestFlight paketleri canlı analitik, reklam ölçümü ve push projelerine veri yazıyor.**

| Servis | Paket | Ne için kullanılıyor | Testte dikkat edilecek | Test paketinde kapatma yolu |
|---|---|---|---|---|
| OneSignal | `react-native-onesignal` ^5.2.16 + iOS bildirim uzantısı | Push. Girişte `OneSignal.login(userId)` ve `addEmail(email)` | Push'a dokunmak aktif kimliği değiştirebilir. Uygulama öndeyken soket bağlıysa OS bildirimi yerine banner gösterilir. Test cihazları canlı push kitlesine giriyor | `ONESIGNAL_APP_ID` boşsa başlatma atlanır (`App.tsx:321`), ama push testi de yapılamaz. Ayrı bir test OneSignal uygulaması env ile verilebilir (bugün iki env aynı) |
| Firebase Analytics | `@react-native-firebase/analytics` ^24 | Tüm `trackEvent` olayları ve `screen_view` | Her ekran ve aksiyon olay üretir. Olay kataloğu: `docs/analitik-eventler.md` | **Kodda ya da env'de anahtar yok.** Seçenekler (hepsi native değişiklik): `Info.plist` `FIREBASE_ANALYTICS_COLLECTION_DEACTIVATED = YES`; repo köküne `firebase.json` (`analytics_collection_deactivated`); kodda `setAnalyticsCollectionEnabled(false)`; ayrı Firebase projesi ve plist. `GoogleService-Info.plist`'teki `IS_ANALYTICS_ENABLED=false` toplamayı durdurmaz (doğrulanmalı) |
| Crashlytics | `@react-native-firebase/crashlytics` ^24 | Çökme, `ErrorBoundary` hataları, breadcrumb. Kullanıcı id'si ve **e-posta** öznitelik olarak yazılıyor | Test hesaplarının e-postaları Crashlytics'e gider | Kod/env anahtarı yok. `Info.plist` `FirebaseCrashlyticsCollectionEnabled = NO` ya da `firebase.json` (`crashlytics_auto_collection_enabled: false`). Debug paketlerde varsayılan kapalı (doğrulanmalı) |
| Mixpanel + Session Replay | `mixpanel-react-native` ^3.3, `@mixpanel/react-native-session-replay` ^1.2 | Tüm olaylar + "Screen Viewed", kişi profili (e-posta, ad), EU sunucusu. **Session Replay release paketlerde oturumların %10'unu Wi-Fi'da kaydediyor** | Test oturumları ekran kaydı olarak gidebilir | **Var ama çöküyor:** `MIXPANEL_PROJECT_TOKEN` boşsa uygulama açılışta çöküyor (`token is not a valid string`). Koddaki boş anahtar kontrolü `init`'te, ama `new Mixpanel(...)` modül yüklenirken çalışıyor ve kütüphane boş anahtarı reddediyor (2026-10-27'de simülatörde görüldü). Test paketlerinde geçersiz, sahte bir anahtar kullanılıyor |
| AppsFlyer | `react-native-appsflyer` 7.0.2 | Yükleme kaynağı ve 6 dönüşüm olayı (kayıt, giriş, ödeme, lead satın alma, konsültasyon…); müşteri id'si = kullanıcı id'si. ATT kararından sonra başlar | Test kayıtları Meta/Snap kampanya dönüşümü olarak sayılabilir | **Var:** `APPSFLYER_DEV_KEY` boşsa (iOS'ta `APPSFLYER_IOS_APP_ID` boşsa da) başlatma ve olaylar atlanır |
| Meta (Facebook SDK) | `react-native-fbsdk-next` ^13.4 | Açılışta `Settings.initializeSDK()`. Yalnız 2 açık olay: `fb_mobile_complete_registration`, `provider_application_submitted`. Facebook ile giriş yok | Kontrol listesi: `docs/meta-olcum-kontrol-listesi.md` | **Kısmen var:** `META_APP_EVENTS_ENABLED=false` yalnız bu 2 olayı keser. SDK'nın otomatik olayları (kurulum, açılış) için `Info.plist` `FacebookAutoLogAppEventsEnabled = NO` (ve `FacebookAdvertiserIDCollectionEnabled = NO`) gerekir; bugün yok (doğrulanmalı) |
| Sunucu analitiği | POST `/analytics/events/` | Profil görüntüleme, iletişim tıklaması | `apiv3` test verisine yazar, canlıyı etkilemez | Gerek yok |
| Google Maps | `react-native-maps` 1.27.2, iOS `GMSServices` (`GOOGLE_MAPS_API_KEY_IOS`) | Profil konum kartı, işletme konumu düzenleyici, eski FindProviders | Harita yüklenmezse anahtar kısıtını kontrol edin | Gerek yok |
| Google Places ve Geocoding | `@appandflow/react-native-google-autocomplete`; `src/utils/reverseGeocode.ts` (REST) | Adres/konum arama sheet'i; koordinattan ülke (acil numara, ülke ön seçimi) | Kota ve anahtar kısıtları; simülatör konumu | Gerek yok |
| Google ile giriş | `@react-native-google-signin/google-signin` ^16.1 | SignIn / AuthSheet | Google hesap seçici sistem tarayıcısında açılır; Maestro ile otomasyonu zor. Test Google hesabı gerekir | — |
| Apple ile giriş | `@invertase/react-native-apple-authentication` ^2.5 | SignIn (yalnız iOS) | Sistem sheet'i ve Apple ID oturumu gerekir | — |
| Ödeme | Stripe barındırılan checkout, billing portal ve fatura sayfaları; `react-native-webview` 13.16.1 | Kredi, abonelik, liste satışı. Stripe SDK ve Apple IAP yok | `apiv3`'te Stripe test kartıyla uçtan uca alım yapılabildiği belgelenmiş (`docs/mf-4876-liste-satisi-mobil-plan.md`). Maestro'nun webview içindeki Stripe formunu doldurabilmesi doğrulanmalı | — |
| expo-updates (OTA) | `expo-updates` ~57.0.24 | Açılışta güncelleme kontrolü (4 sn bütçe, indirince yeniden yükleme). `Expo.plist`: `CheckOnLaunch = ALWAYS`, kanal **`production`** (sabit), `runtimeVersion` 1.6.5 | **TestFlight paketleri de OTA'yı `production` kanalından alıyor.** Aynı TF build'inde JS değişebilir; uygulama içinde OTA kimliği gösterilmiyor | `Expo.plist` `EXUpdatesEnabled = NO` ya da test için ayrı kanal (native değişiklik) |
| Zorunlu güncelleme | GET `/app/version/` | `ForceUpdateGate` | Eski TF paketleri kapıya takılabilir | — |
| Reactotron | `reactotron-react-native` | Yalnız `__DEV__` | Release'te yok | — |

**Analitik kirliliğini önlemek için önerilen en kısa yol:** test paketleri için ayrı bir env dosyası. `APPSFLYER_DEV_KEY` ve `APPSFLYER_IOS_APP_ID` boş; `MIXPANEL_PROJECT_TOKEN` boş bırakılamaz (uygulama çöker), bu yüzden geçersiz, sahte bir değer; `META_APP_EVENTS_ENABLED=false`; ayrı (test) `ONESIGNAL_APP_ID`. Firebase ve Facebook SDK'nın otomatik toplaması için ek olarak `Info.plist` ayarı gerekir. Bizim simülatör paketlerimizde bunlar `scripts/build-ios-sim.sh` tarafından yapılıyor (OneSignal hariç); Android test paketlerimizde `scripts/build-android.sh`, OneSignal'a hiçbir projeye ait olmayan bir kimlik vererek (anahtar boşken Android'de giriş donuyor: BUG-003). TestFlight paketleri için aynı değişiklik geliştirici kararıdır.

---

## 7. Diller

| Konu | Durum |
|---|---|
| Desteklenen diller (16) | `en`, `tr`, `fr`, `de`, `it`, `es`, `pl`, `ro`, `sr`, `pt`, `ru`, `zh`, `ar`, `hi`, `ko`, `ja` (`src/i18n/languages.ts`) |
| Çeviri dosyaları | `src/i18n/*.json`; her dilde 4778 anahtar, eksik yok. `tr` dışındaki dillerde ~130 uzun metin İngilizce ile aynı (çevrilmemiş olabilir). Yedek dil `en` |
| Varsayılan dil seçimi | 1) Cihazda kayıtlı tercih (`AsyncStorage` `@app_language`) → 2) cihaz dili (`react-native-localize`, destekleniyorsa) → 3) `en`. Oturum açıksa hesabın `preferred_language_mobile` değeri açılışta (splash'te) baskın gelir |
| Hesap dili boşsa | Uygulamanın dili bir kez PATCH `/user/me/preferences/` ile sunucuya yazılır |
| Dil değiştirme | Ayarlar > Uygulama ayarları > Uygulama dili: önce yerel dil değişir, sonra PATCH `/user/me/preferences/`. PATCH başarısız olsa da yerel dil değişmiş kalır (doğrulanmalı) |
| İstek dili | Her istekte `Accept-Language` + `lan` parametresi; dil değişince sunucudan gelen içerik yeniden çekilir |
| Sağdan sola (RTL) | **Kodda RTL desteği yok** (`I18nManager`, `forceRTL` hiç kullanılmıyor). Uygulama içinden Arapça seçilince metin Arapça olur, düzen soldan sağa kalır. Cihaz dili Arapça olunca iOS düzeni kendiliğinden sağdan sola çeviriyor (2026-10-27'de dil turunda simülatörde doğrulandı). Uygulama içinden dil değiştirme durumu doğrulanmalı |
| iOS izin metinleri | `ios/InfoPlist.xcstrings` 16 dilde; ATT metni hariç |
| Denetim | `scripts/i18n-check.mjs` ve `.github/workflows/i18n-check.yml` |

Test notu: metin seçicili Maestro testleri dile bağlıdır. Test hesaplarının dilini (`preferred_language_mobile`) sabitleyin; oturum açınca hesap dili cihaz dilini ezer.

---

## 8. Misafir modu ve rol kuralları

**Sözleşme** (`docs/guest-mode-api-matrix.md` + kod)
- Token'sız her istek `X-Guest-Mode: true` başlığıyla gider.
- Misafirde kullanıcıya özel sorgular kapalıdır (`enabled: isAuthenticated && !isGuest`).
- Misafirin aldığı 401 oturumu bozmaz (yenileme ve çıkış tetiklenmez).

| Misafir yapabilir | Misafir yapamaz (→ `AuthSheet` açılır) |
|---|---|
| Ana sayfa (Senin için bölümü hariç), Keşfet, arama (geçmiş cihazda tutulur) | Mesajlar ve Sen sekmeleri (sekmeler görünür, dokununca `AuthSheet`) |
| Hekim/kurum/kullanıcı profillerini görüntüleme, "Hemen ara" | Takip et, Mesaj gönder, Kaydet, Şikayet et, Engelle (profilde) |
| Topluluk akışı, gönderi detayı, yorumları okuma, reels | Gönderi oluşturma ("+"), beğeni, kaydet, yorum yazma, yorum beğenme |
| "Ücretsiz teklif al" (POST `/consultation/create/`, e-posta zorunlu) | Değerlendirme yazma (`WriteReview` kendini kapatır) |
| `GeneralConsultation` formu (ekranda koruma yok) | Profil kartındaki "Konsültasyon al" |
| Acil durum sheet'i, Atlas/Lists web sayfaları | Sahiplenme şeridi |

**Belge ile kod arasındaki farklar**
- Belge "misafirde 3 sekme" diyor. Kod 5 sekme gösteriyor; Mesajlar ve Sen dokununca `AuthSheet` açıyor (MF-3387).
- Belge "gönderi seçenekleri (sil/şikayet/engelle) → login sheet" diyor. `9992edf8`'de kod da böyle: ⋯ menüsü misafirde menü yerine giriş penceresini açıyor (`src/store/ui/postOptionsStore.ts`, `open`). Bu haritanın ilk sürümündeki "misafirde açılıyor" notu eski bir commit'e aitti.
- Belge "konsültasyon oluşturma misafire açık" diyor. Profil kartı CTA'sı misafiri `AuthSheet`'e, Genel bakış sekmesindeki hizmet "Teklif al" ise doğrudan forma götürüyor (tutarsız).
- `AuthSheet` ile giriş yapınca bekleyen aksiyon sürdürülmüyor; kullanıcı aynı ekranda kalıyor. `pendingPostAuthNav` yalnız `PostAuthWelcome`, `ApplicationBlocked` ve `ClaimSuccess` tarafından kullanılıyor.

**Rol kuralları (oturumlu)**

| Kural | Nerede |
|---|---|
| Kullanıcı kimliği profesyonel yüzeye giremez (planla açılmaz) | `src/constants/capabilities.ts` (`identities`) |
| Plan hakları: `gallery.addCase`, `team.invite` (koltuk), `atlas.publish`, `consultations.direct`, `leads.access`, `leads.discount`, `analytics.view`, `branch.multi`, `profile.languages`, `profile.socialCta` | `capabilities.ts` + `useCapability`; bilinmeyen hak kilitlemez |
| Plan limiti aşımı: hangi uçtan gelirse gelsin `SUBSCRIPTION_FEATURE_LIMIT_EXCEEDED` → "Abonelik al" toast'ı | `src/utils/subscriptionLimitToast.ts` |
| Yönetim sorguları yalnız yönetici kurumda atılır (`useManagedProviderId`); üye modunda yönetim aksiyonu toast verir | `src/hooks/useActiveProviderMembership.ts`, `useManagedActionGate.ts` |
| Faturalama sorguları (cüzdan, abonelik, ödeme, liste satışı) üye modunda atılmaz | `src/services/api/common/billingOwner.ts` (`useCanQueryBilling`) |
| Liste satışı yalnız hekim ve kurum | `src/services/api/listSales/hooks.ts` |
| Mesaj ve bildirim kapsamı: yönetici kurum inbox'ı, üye kişisel inbox | `useInboxScope`, `useNotificationScope` |
| Onaylı hekim kartı olmadan hekim kimliği aktifse kimlik kullanıcıya çekilir | `src/hooks/useIdentitySwitcher.ts` |

Rol testlerinde 403 riski olan yerler (doğrulanmalı): `CommunityQuestions` (üye modunda `provider_id` ile istek), `YouSettingsDetail` işletme bölümleri, `BusinessReviewDetail` yanıt, `MessageDetail` (üye modunda liste kişisel ama gönderim `acting_as=provider`).

---

## 9. Test edilebilirlik

### 9.1 Sayılar

| Ölçüt | Değer |
|---|---|
| `testID` | **2 adet**: `notification-prompt-allow`, `notification-prompt-later` (`src/components/notifications/NotificationPermissionSheet.tsx`). Ayrıca `ProfilePreviewCard`'da bir `testID` prop'u iletiliyor ama hiçbir çağıran doldurmuyor |
| `testID`'li ekran | **0 / 94** (yalnız bildirim izni sheet'i) |
| `accessibilityLabel` | 58 kullanım, 49 dosyada |
| `accessibilityRole` | 231 kullanım |
| Etiketsiz ekranlar | 29 ekranda ne kendi kodunda ne kullandığı bileşenlerde `accessibilityLabel` var (otomatik ölçüm): `Welcome`, `SignUp`, `PhoneEntry`, `Otp`, `ForgotPassword`, `SetupProvider`, `whatAreYouDoing`, `Expertise`, `WhatIsYourService`, `UploadFile`, `ClaimVerification`, `MyApplications`, `ApplicationPreview`, `YouSettingsDetail`, `GeneralConsultation`, `Consultations`, `ConsultationContact`, `ConsultationSuccess`, `MyBusiness`, `MyHealth`, `FindProviders`, `CreatePost`, `SelectTopic`, `NewChat`, `ProviderPagerModal`, `InAppBrowser`, `CheckoutWebView`, `LegalDocument`, `PDFPreview` |
| Dokunulabilir öğeler | ~600 `TouchableOpacity` / `Pressable`, 104 `Button`, 18 `PressableCard`, ~120 metin girişi (`TextInput`, `TextField`, `BottomSheetTextInput`) |
| Mevcut otomatik testler | 150 Jest birim testi (`__tests__`). E2E testi yok |

İyi haber:
- Ortak `Button` bileşeni `title`'ı `accessibilityLabel` olarak kullanıyor. `Chip` ve `OptionCard` da etiketi kullanıyor. Bu öğeler metinle bulunabilir.
- `Button`, `TextField`, `PasswordInput` ve `PressableCard` dokunma/girdi prop'larını alt bileşene iletiyor. Bu bileşenlere `testID` eklemek tek satırlık iş.
- `SearchBar`, `Chip`, `OptionCard` ve sekme düğmesi (`TabNavIconButton`) `testID` iletmiyor; önce bileşenin değişmesi gerekir.

Kötü haber (2026-10-27'de simülatörde doğrulandı):
- Alttan açılan pencerelerin (`@gorhom/bottom-sheet` 5.2.9) içeriği erişilebilirlik ağacında yok. Kütüphane varsayılan olarak `accessible={true}` kullanıyor ve uygulama bunu hiçbir yerde değiştirmiyor. Ağaçta yalnızca `Bottom Sheet`, `Bottom sheet backdrop` ve `Bottom sheet handle` görünüyor. VoiceOver kullanıcıları giriş, teklif ve acil durum pencerelerinin içine ulaşamıyor; Maestro da içeriği göremiyor. Önerilen düzeltme: `docs/testid-request.md`.

### 9.2 Kritik akışlarda eksik testID'ler

Aşağıdaki öğelerin hiçbirinde `testID` yok. Yollar `src/app/screens/` altına görelidir (aksi belirtilmedikçe).

| Akış | Eksik öğeler (dosya) |
|---|---|
| Her akış | Alt sekme düğmeleri (`src/app/navigation/MainTabNav/components/TabNavIconButton.tsx`); toast mesajları (`src/config/toastConfig.tsx`); `QueryStateView` "Tekrar dene" (`src/components/ui/QueryStateView.tsx`); sheet kapatma (`src/components/ui/SheetHeader.tsx`) |
| Giriş / kayıt | "Giriş / Kayıt", "Misafir olarak devam et" (`auth/onboarding/components/OnboardingFooter.tsx`); Giriş Yap / Kayıt Ol sekmeleri, e-posta/kullanıcı adı alanı, şifre alanı, "Giriş yap", "Şifreni mi unuttun?", Google ve Apple düğmeleri, alan hata metinleri (`auth/WelcomeScreen.tsx`); kod kutuları, "Devam", "Tekrar gönder", sayaç (`auth/components/VerificationCodeSheet.tsx`); ad, soyad, kullanıcı adı, şifre, şifre tekrar, ülke, şehir, fotoğraf, koşul onay kutusu, kayıt düğmesi (`auth/CreateProfileScreen.tsx`); karşılama seçenek kartları (`auth/welcome/components/WelcomeChoiceCard.tsx`); `AuthSheet` |
| Arama | Arama girişleri (`search/explore/components/SearchExploreSearchBar.tsx`, `search/focus/components/SearchFocusSearchBar.tsx`, ana sayfa arama girişi); kategori/trend/ülke çipleri (`search/explore/components/CategoryPill.tsx`, `TrendingChip.tsx`, `CountryChip.tsx`); önizleme sekmeleri ve satırları (`search/focus/components/SearchFocusTabs.tsx`, `SearchFocusResultRow.tsx`, `RecentSearchRow.tsx`); sonuç sekmeleri (`search/results/components/TypeSwitch.tsx`); filtre düğmeleri ve seçim sheet'i (`search/results/components/Filter/*`); sonuç kartları (`src/components/entity-profile-card/*`); teklif kartı (`search/results/components/SearchResultsCTA.tsx`) |
| Profil | Konsültasyon al / Hemen ara / Takip / Mesaj (`profile/profile-details/components/ProfileInfoSection.tsx`); geri, ⋯, Kaydet (profil başlığı); profil sekmeleri; "Değerlendirme yaz"; kullanıcı profili üst çubuğu (`profile/user/components/UserAppBar.tsx`); değerlendirme yıldızları ve gönder (`src/components/rating/InteractiveRatingStars.tsx`, `profile/write-review/WriteReviewScreen.tsx`) |
| Mesaj | Mesajlar/Bildirimler sekmeleri (`inbox/components/TabBar.tsx`); sohbet satırı (`ThreadListItem.tsx`); "+" (`FloatingActionButton.tsx`); arama (`InboxSearchInput.tsx`); mesaj alanı, gönder, ek, mikrofon (`ChatInput.tsx`); mesaj balonu (`ChatBubble.tsx`); sohbet başlığı (`ChatHeader.tsx`); bildirim satırı (`NotificationItem.tsx`); yeni sohbet satırı (`UserListItem.tsx`) |
| Talep / teklif | Kategori kartı, hizmet arama, yer kartları, iletişim alanları (telefon: `src/components/ui/PhoneInputField.tsx`), KVKK onayı, ileri/gönder, geri/kapat, bütçe çipleri (`quote/components/*`, `quote/components/steps/*`, `quote/components/place/*`); konsültasyon formu (`consultation/index.tsx`); "Bu kliniği seç", sıralama çipleri (`you/myRequest/components/OfferCard.tsx`); konsültasyon detay sheet'i (`you/business/sheets/ConsultationDetailSheet.tsx`) |
| Ödeme | Plan kartları ve aylık/yıllık seçici (`subscription/components/PlanCard.tsx`, `BillingIntervalToggle.tsx`); kredi paketi ve özel miktar (`subscription/components/CreditPackageCard.tsx`); sipariş özeti "Öde" (`subscription/sheets/OrderSummarySheet.tsx`); plan değişikliği ve onay (`subscription/sheets/PlanChangeSheet.tsx`, `subscription/components/ConfirmSheet.tsx`); webview kapat (`common/CheckoutWebView.tsx`); sonuç şeridi ve CTA'lar (`subscription/components/PaymentSettlementStrip.tsx`, `PaymentSuccessContent.tsx`); Planım kartları (`you/plan/index.tsx`); yarım ödeme ve ödeme sorunu banner'ları (`you/components/PendingCheckoutBanner.tsx`, `you/plan/components/PaymentIssueBanner.tsx`); lead satın alma (`you/business/sheets/LeadPurchaseSheet.tsx`); liste satışı formu (`listSales/*`) |

### 9.3 Maestro için pratik notlar

- `appId`: `com.medifinder.dev`. TestFlight ve App Store paketleri aynı kimliği kullandığı için aynı cihaza ikisi birlikte kurulamaz.
- Açılış uzun sürebilir: splash (dil + OTA, ~4–5,5 sn) + 1,5 sn. Sabit bekleme yerine `extendedWaitUntil` kullanın.
- Sistem diyalogları: bildirim izni (ilk açılış), ATT (ilk arama sonucu ya da giriş/kayıt sonrası), konum (yalnız aksiyonla), mikrofon ve kamera (sohbette). Akışlarda bu diyalogları karşılayın ya da izinleri önceden ayarlayın.
- `clearState` her şeyi siler: oturum (token'lar `AsyncStorage`'da), dil tercihi, bildirim sayacı, teklif taslağı. Uygulama `Welcome`'dan başlar.
- Çıkıştan sonra yeniden açılışta uygulama `Welcome`'a değil misafir ana sekmelerine açılır.
- `testID` olmadığı için seçiciler metne dayanır. Örnek Türkçe metinler: "Giriş / Kayıt", "Misafir olarak devam et", sekmeler "Ana Sayfa", "Keşfet", "Topluluk", "Mesajlar", "Sen". Metinler `src/i18n/tr.json`'da.
- Keşfet arama kutusunun placeholder'ı animasyonla değişir; bu metne assert yazmayın.
- Topluluk akışında video kendiliğinden oynar; listeler sonsuz kaydırmalı; aramalarda 300–400 ms bekleme (debounce) var.
- Çevrimdışıyken tüm uygulama `NoConnectionOverlay` ile kaplanır.
- Webview içi (Stripe, Atlas/Lists) otomasyonu sınırlı olabilir (doğrulanmalı). Ödeme dönüşü `medifinder://payment/result?...` ile simüle edilebilir.
- Önerilen `testID` önceliği: alt sekmeler → giriş/kayıt alanları → arama girişi ve sonuç kartları → sohbet girişi → teklif sheet'i adımları → ödeme düğmeleri. İsim düzeni önerisi: `ekran.öğe` (ör. `signin.email`, `tab.inbox`).

---

## 10. Mevcut belgeler (`mf-mobile/docs`)

| Belge | Hangi özellik | Test için ne işe yarar |
|---|---|---|
| `analitik-eventler.md` | Analitik olay kataloğu (Firebase, Mixpanel, AppsFlyer) | Hangi aksiyonun hangi olayı ürettiğini doğrulamak; analitik kirliliği kontrolü |
| `başvuru-profili-tek-akış.md` | Başvurudan profile akış, başvuru durumları (`pending`, `needs_info`, `approved`…) | Başvuru ve sahiplenme senaryoları, durum geçişleri |
| `bildirim-deeplink-karsilastirma-2026-10-22.md` | Push / derin bağlantı sözleşmesi, BE ↔ mobil karşılaştırma | Push yönlendirme senaryoları ve bilinen 3 risk |
| `bildirim-event-katalogu.md` | 104 bildirim olayı: kanal, zamanlama, mobil hedef ekran | Her push için beklenen ekranın listesi |
| `community-analysis.md` | Eski topluluk (v2) analizi | Yalnız tarihçe; güncel değil |
| `community-redesign-plan.md` | Eski topluluk yeniden tasarım planı | Referans; uygulanmıyor |
| `community-v3/README.md` | Topluluk v3 planı ve durumu (F0–F3 kod tamam, cihaz doğrulaması bekliyor) | Kapsam ve bekleyen doğrulamalar |
| `community-v3/backend-istekleri.md` | v3 için BE'de eksik 8 uç/alan ve durumları | Mock'lu alanlarda beklenen davranış |
| `community-v3/compose.md` | Gönderi oluşturma ve kırpma | Compose senaryoları ve sınırlar |
| `community-v3/flows.md` | Topluluk akışları (tetik, adım, durum, servis, analitik) | Doğrudan test senaryosu kaynağı |
| `community-v3/mocks.md` | Mock defteri ve önerilen uçlar | Hangi verinin mock olduğunu bilmek (yalnız dev) |
| `community-v3/reels.md` | Reels yapısı | Video ve reels davranışı |
| `deep-linking-backend-web.md` | Web tarafı AASA / assetlinks işleri | Universal link'in neden çalışmayabileceği |
| `deep-linking-mobile-followup.md` | Mobil derin bağlantı mimarisi ve kalan işler | Link senaryoları, soğuk açılış kuyruğu |
| `deep-linking-store-consoles.md` | App Store / Play konsol adımları, paket kimliği | TF / App Store kimlik bilgileri |
| `gallery-flow.md` | Galeri medya yükleme (presign → S3 → gallery) | Medya yükleme senaryoları |
| `guest-mode-api-matrix.md` | Misafir yetki sözleşmesi | Misafir senaryoları (kısmen eski, bkz. bölüm 8) |
| `home-redesign-plan.md` | Yeni ana sayfa (Faz 0–7) | Ana sayfa bölümleri, misafir/üye farkı |
| `i18n-restore-subscription-sheets.md` | Kaybolup yeniden yazılan abonelik/lead çeviri anahtarları | Abonelik ve lead metinlerini gözden geçirmek |
| `linear-calisma-2026-10-19.md` | Atanmış MF issue'larının kod üzerindeki durumu | QA bulgularının durumu, yeniden test listesi |
| `meta-olcum-kontrol-listesi.md` | Meta ölçümü yayın sonrası kontrol listesi | Hazır manuel test listesi |
| `metro-watchman-notlari.md` | Metro / Watchman notları | Yerel build sorunlarında yardım |
| `mf-4876-liste-satisi-mobil-plan.md` | Liste satışı planı: uçlar, akış, hata kodları | Liste satışı senaryoları, 409 kodları, Stripe test kartı |
| `modaration.md` | Moderasyon (şikayet) API'si | Şikayet senaryoları, hız sınırı |
| `password-reset-deep-links.md` | Şifre sıfırlama bağlantı biçimleri | Sıfırlama bağlantısı senaryoları |
| `payment-success-backend.md` | Ödeme sonucu ekranındaki BE eksikleri | `PaymentSuccess`'te beklenen eksik alanlar |
| `performance/standards.md` | Performans ölçüm standartları (taslak) | Performans testi protokolü (release paket + fiziksel cihaz) |
| `qa-monkey-test-fix-plan-2026-09.md` | Monkey test bulguları: sheet kilitlenmesi, bildirim sayacı | Regresyon senaryoları ve doğrulama adımları |
| `review-flow.md` | Değerlendirme API'si | Değerlendirme senaryoları, kriterler |
| `teklif-al-be-istekleri.md` | "Teklif al" için BE istekleri (gönderilmemiş taslak) | Bilinen BE eksikleri (ör. doğrulama hatasında 401) |
| `teklif-al-sheet-plan.md` | "Teklif al" sheet'i analiz ve planı | Adımlar ve kararlar |

Kod içinde de belge var: `src/store/README.md`, `src/services/api/you/docs.md`, `src/app/screens/you/legacy-notes.md`, `src/app/screens/you/business/README.md` (bayat: "yorum yanıtı yok, kredi alımı yok" diyor, ikisi de var), `src/app/screens/search/focus/analiz.md`, `src/app/screens/profile/user/profile-docs.md`.

---

## 11. İlk risk listesi

### 11.1 Son 90 günde değişiklik yoğunluğu

`git log --since=90.days --name-only` (2026-07-29 → 2026-10-22, 195 commit, 7452 dosya değişikliği). En çok değişen klasörler:

| Klasör | Dosya değişikliği | Commit |
|---|---|---|
| `src/i18n` | 1035 | 84 |
| `src/app/screens/you` (İşletmem 341, Ayarlar 243, Sağlığım 78, Planım 54) | 915 | 74 |
| `src/app/screens/community` | 343 | 42 |
| `src/app/screens/auth` | 296 | 35 |
| `src/app/screens/profile` | 232 | 42 |
| `src/app/screens/search` | 181 | 39 |
| `src/app/screens/home` | 147 | 41 |
| `src/app/screens/inbox` | 138 | 25 |
| `src/app/navigation` | 125 | 51 |
| `src/components/createPost` | 116 | 28 |
| `src/app/screens/subscription` | 111 | 19 |
| `src/utils` | 111 | 37 |
| `ios` | 102 | 50 |
| `src/store` | 90 | 31 |
| `src/components/ui` | 86 | 35 |
| `src/hooks` | 83 | 39 |
| `src/services/api/message` | 75 | 14 |
| `src/app/screens/consultation` | 70 | 18 |
| `src/services/api/community` | 67 | 21 |
| `src/app/screens/listSales` | 59 | 4 (yeni modül) |

Aynı dönemde silinen ya da taşınan eski klasörler büyük yeniden yazımları gösteriyor: `user_legacy` (317), `auth_v2` (251), `community_legacy` (167, yedeğe taşındı), `auth_legacy` (128), `user` (89), `video` (51), `provider_claim` (47).

### 11.2 En riskli 15 alan

| # | Alan | Neden riskli |
|---|---|---|
| 1 | **Ödeme ve abonelik** (`SubscriptionModal`, `BuyCreditModal`, `CheckoutWebView`, `PaymentSuccess`, `ManagePlan`) | Gerçek para. Stripe web görünümü, webhook gecikmesi (60 sn yoklama), `Idempotency-Key`, iki yüzey (`provider` / `user`), planlı değişiklik kilitleri, yarım ödeme banner'ı. 409 sonrası tazeleme dalı çalışmıyor (doğrulanmalı). Onay sheet'i (`ConfirmSheet`) kilitlenmeye açık sürücüyü kullanıyor. Dış tarayıcı dönüşü sonuç ekranını değil Planım'ı açıyor |
| 2 | **Giriş, kayıt ve oturum** | En büyük iki dosya: `CreateProfileScreen.tsx` (1711 satır), `WelcomeScreen.tsx` (1701 satır). 90 günde `auth_v2` ve `auth_legacy` silindi. Ulaşılamayan kayıt stack'i; `AuthSheet` bekleyen aksiyonu sürdürmüyor; yeni kayıtta kullanıcının ekranı kayboluyor; `CompleteProfile` geri tuşu çıkış yapıyor; `ResetPassword` ve `LoginLink` oturumu değiştiriyor; token'lar Keychain yerine `AsyncStorage`'da |
| 3 | **Liste satışı** (10 ekran, 30 uç) | Yeni modül (4 commit). 15 dk sıra rezervasyonu, çok sayıda 409 kodu (`SLOT_TAKEN`, `OFFER_UNAVAILABLE`, `UPDATE_WINDOW_CLOSED`, `UPGRADE_NOT_ALLOWED`…), sertifika yükleme, `Idempotency-Key`. BE sözleşmesinin bir kısmı teyit bekliyor. Push kanalı kapalı. Kullanıcı kimliğinde boş ekranlar |
| 4 | **Kimlik ve rol yetkileri** | Bir hesapta birden çok kimlik; kurum yöneticisi ile üye ayrımı yalnız `role` alanına bağlı. Üye modunda 403 riskleri (`CommunityQuestions`, ayarlarda işletme bölümleri, yorum yanıtı); `MessageDetail` üye modu tutarsızlığı; push kimlik değiştiriyor; `src/store` ve `src/hooks` çok değişti |
| 5 | **Lead havuzu ve İşletmem** | En çok değişen ekran klasörü (`you/business` 341 değişiklik, 49 commit). Lead satın alma krediyi geri alınamaz şekilde düşürüyor; iki parmak dokunuşunda sayfa kilitlenmesi geçmişi (MF-4070); yetersiz kredi → kredi alma akışı; erişim iptali (`WALLET_LEAD_ACCESS_REVOKED`) |
| 6 | **Sheet katmanı kilitlenmesi** (monkey test) | `qa-monkey-test-fix-plan-2026-09.md`'deki düzeltmeler bir kısım sheet'e uygulandı. `useSheetPresenter` kullanan 10 bileşen hâlâ açık: `ConfirmSheet` (ödeme), `IdentitySwitchModal`, `CommentBottomSheetHost`, `ActorSwitchSheet`, `ServiceSelectSheet`, `ServiceCatalogSheet`, `QuestionDuplicateSheet`, `CommentSortSheet`, `ServiceChipsSheet`, `MorphSheet` |
| 7 | **Topluluk v3 ve gönderi oluşturma** | İkinci en çok değişen alan (`community` 343, `components/createPost` 116). Belgesine göre cihaz doğrulaması bekliyor. BE'de olmayan uçlar (`/community/stories/` release'te de çağrılıyor); video otomatik oynatma; medya sınırları (15 MB / 200 MB); misafirde ⋯ menüsü korumasız |
| 8 | **Mesajlaşma ve gerçek zamanlı** | WebSocket, push ve banner birlikte çalışıyor; soket 4001 ile kapanırsa çıkış yapılıyor. Gönderim hatasında metin sessizce siliniyor ve yalnız thread id ile açılınca sohbet boş kalıyor (ikisi de doğrulanmalı). Medya, ses ve belge sınırları; mikrofon ve kamera izinleri |
| 9 | **Push bildirimleri ve derin bağlantılar** | 67 olay anahtarı; push'ta kimlik değişimi; eski `screen` alanı herhangi bir rotayı açabiliyor; misafir derin bağlantıyla yetkili ekrana girip boş ekran görebilir; universal link kapsamı web'e bağlı; bildirim sayacı ile liste uyumsuzluğunun BE kısmı açık (MF-4116) |
| 10 | **Profesyonel başvuru ve sahiplenme** | Kurumsal e-postaya OTP (dakikada 3), 20 MB belge, `ApplicationBlocked` dalları. `ProfileManualAdd` kişisel konumu ve web sitesini değiştiriyor olabilir; `Expertise` liste hatasında sessizce eksik veriyle ilerliyor. Geçmişte "OTP doğrulandı ama başvuru gitmiyor" hatası (MF-3352) |
| 11 | **Arama ve keşif** | ATT istemi ilk `GlobalSearchResults`'ta; `X-Visitor-Country` ile sonuçlar bölgeye göre değişiyor; ana sayfadan aramada "Tümü" sekmesi açılmıyor (doğrulanmalı); konum tabanlı sıralama; bazı bölümlerde hata arayüzü yok. 90 günde 181 değişiklik |
| 12 | **Profil detayı** | `ProfileDetailScreen` 57 dosya ve 30'dan fazla uç kullanıyor. Atlas yalnız ilk 100 makaleden eşleşiyor; misafir "Konsültasyon al" tutarsızlığı; 404 genel hata olarak görünüyor; ⋯ menüsü kilitlenme geçmişi (MF-4072). 90 günde 232 değişiklik |
| 13 | **Ayarlar ve hesap yönetimi** | 51 dosyalık editör; e-posta/telefon değişikliği (OTP), şifre, dil, hesap silme (aktif abonelikte 409; başarıda misafire değil giriş ekranına düşüyor). `you/settings` 243 değişiklik, 30 commit |
| 14 | **Konsültasyon ve "Ücretsiz teklif al"** | Misafir gönderimi; BE doğrulama hatasında 400 yerine 401 dönüyor (`teklif-al-be-istekleri.md`); taslak cihazda kalıcı; bütçe tek sefer; teklif seçimi geri alınamaz; eski konsültasyon ekranları ölü ama push ile açılabilir |
| 15 | **Yapılandırma, analitik ve dağıtım** | TestFlight ve App Store aynı analitik, push ve Firebase projelerini kullanıyor; TF paketleri OTA'yı `production` kanalından alıyor; Session Replay release'te açık; Facebook SDK otomatik olayları; `ForceUpdateGate`; yedek API adresleri tutarsız. `.env`, `.env.prod` ve Android release keystore repoda izleniyor |

**Ek gözlemler (listede değil ama bilinmeli)**
- Cihaz dili Arapçayken düzen doğru şekilde sağdan sola dönüyor (dil turunda doğrulandı). Uygulama içinden Arapça seçilince soldan sağa kalabilir, çünkü kodda RTL ayarı yok (doğrulanmalı). ATT metni çevrilmemiş.
- `HealthAppointments` hiç veri getirmiyor (BE ucu yok); ilaçlardaki "alındı" işareti yalnız cihazda.
- Ekipten üye çıkarma 10 sn sonra gidiyor; ekrandan çıkılsa da iptal edilmiyor (doğrulanmalı).
- `MyReviews` `/user/me/reviews/` ucunu kullanıyor; kodda bu ucun "kaldırıldığını" söyleyen eski bir yorum var (doğrulanmalı).
- Crashlytics'e kullanıcı e-postası, OneSignal'a e-posta yazılıyor (kişisel veri).
