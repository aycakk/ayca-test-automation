# Sürüm etki raporu: 1.6.7 (9ad24e77 → 0942703b)

| | |
|---|---|
| Önceki paket | 1.6.6 (248), commit `9ad24e77`, 2026-11-03 14:08 |
| Yeni paket | 1.6.7 (250), commit `0942703b`, 2026-11-06 17:28 |
| Kapsam | 2 commit (`e1302fb3`, `0942703b`), 129 dosya (+12770/-1352 satır; bunun +3981/-647'si `swagger.json`) |
| Güven | Kesin: iki paketin commit'leri paket kütüphanesinden geldi; eski commit yeninin atası. |
| Hazırlanma | 2026-11-06, `scripts/release-diff.sh`, `scripts/affected-areas.mjs`, `scripts/api-readiness.sh` çıktısı ve kodun okunmasıyla. Uygulama reposu taramadan hemen önce güncellendi (`git fetch` başarılı). |

## 1. Kısa özet

- **Yeni özellik: randevu alma (DoctorCalendar).** Randevu alınabilen hekim ve klinik profillerinde bir randevu kartı var; "Randevu al" alttan dört adımlı bir pencere açıyor (hizmet → tarih ve saat → onay → sonuç). Seçilen saat 5 dakika kilitleniyor. Hastanın "Randevular" ekranı ilk kez sunucudan gerçek randevuları okuyor. İşletmem'e "Takvimim" satırı geldi.
- **Yayın engeli:** Randevuları okuyan uç (`/practitioner/booking/appointments/`) canlı sunucuda yok. Bu kodla yayına çıkılırsa her üyenin Sen panosunda ve "Randevular" ekranında hata ve "Tekrar dene" görünür.
- **Değişen davranışlar:** ana uzmanlık değişikliği artık onaya düşüyor; dört yeni bildirim türü geldi ve bildirime dokununca kimlik bildirimin alıcısına göre seçiliyor; topluluk akışı "En yeni" ile açılıyor ve "Sana özel" kalktı; "Yakınımdakiler" sekmeleri sonuca göre sıralanıyor; misafir profilden konsültasyon formuna girebiliyor.
- **Üç otomatik test bu pakette geçemez** (topluluk sıralaması, misafirin konsültasyon düğmesi, Randevularım başlığı). Güncellenene kadar ayrıldı.
- Lead havuzu dosyalarındaki değişikliklerin neredeyse tamamı yalnız biçim düzeltmesi (prettier). Gerçek değişiklik, bildirimden lead ayrıntısının açılması.
- `runtimeVersion` 1.6.6'dan 1.6.7'ye çıktı: bu kod OTA ile eski paketlere gitmez, yeni mağaza paketi gerekir.

## 2. Yeni özellikler

| Özellik | Kullanıcı gözüyle ne yapıyor | Etkilenen ekranlar | Rol | Risk | Kanıt |
|---|---|---|---|---|---|
| Profilde randevu kartı | Hekimde: "Randevu için hizmet seç", en çok iki hizmet, "Tüm hizmetleri göster (n)", iki takvimli hekimde yer çipleri, "Randevu al". Klinikte: "Randevu için hekim seç". Kart yalnız sunucu `calendar.bookable` dediğinde ve başkasının profilinde görünür. | `ProfileDetailScreen` | Misafir, hasta | Yüksek: yeni, sunucu verisine bağlı | `src/app/screens/booking/components/ProfileBookingCard.tsx`, `ProfileDetailScreenContent.tsx` (`0942703b`) |
| Randevu penceresi | "Randevu talebi oluşturun": "Hizmet seçimi" → "Tarih ve saat" (gün şeridi, saat ızgarası, "Klinikte" / "Online") → "Onay" (kimlik, doğrulanmış telefon, özet, kilit sayacı) → "Randevu talebiniz iletildi" (talep no). Misafirde önce giriş penceresi, girişten sonra pencere kendiliğinden açılır. | Yeni global pencere `BookingSheetHost` | Üye | Yüksek: saat kilidi, yarış durumu, telefon doğrulaması | `src/app/screens/booking/BookingSheetHost.tsx`, `steps/`, `hooks/useBookingHold.ts`, `src/store/ui/bookingSheetStore.ts`, `src/services/api/booking/` |
| Randevularım sunucudan | "Yaklaşan" ve "Geçmiş" bölümleri, durum rozetleri ("Yanıt bekliyor", "Onaylandı", "Tamamlandı", "İptal edildi", "Gelinmedi"), online randevuda "Görüşmeye katıl". Sen panosunda yaklaşanların ilk üçü. Önceden liste sahte ve hep boştu. | `HealthAppointments`, `You` | Hasta, hekim | Yüksek: canlıda uç yok | `src/app/screens/you/health/appointments/index.tsx`, `components/AppointmentCard.tsx`, `src/app/screens/you/user/index.tsx` |
| "Takvimim" | İşletmem'in "Genel özellikler"inin ilk satırı; uygulamadan çıkıp DoctorCalendar panelini (ya da uygulamasını) açar. Hekimde takvim gerekirse açılır, kurum yöneticisinde DoctorCalendar hesabına giriş. | `MyBusiness` | Hekim, kurum yöneticisi | Orta | `src/app/screens/you/business/config.ts`, `src/app/screens/booking/hooks/useOpenDoctorCalendar.ts` |
| Ana uzmanlık talebi | Ana uzmanlığı olan hekimin değişikliği onaya düşer: "Onaya gönderildi". Düzenleyicide "Değişiklik onay bekliyor" bandı ve "Talebi geri çek". | `YouSettingsEditor` (Uzmanlık) | Hekim | Orta | `src/app/screens/you/settings/editors/SpecialtyEditor.tsx`, `components/MainSpecialityRequestNotice.tsx`, `src/services/api/you/services.ts` (`e1302fb3`) |
| Yeni bildirim türleri | "Havuzda yeni lead" (tek lead'de ayrıntı penceresi de açılır), "Kredi yüklendi" (Planım), "Yeni beğeni" (gönderi), kurum tarafında "Ziyaret doğrulandı" (gelen konsültasyonlar). | Bildirimler, push | Hekim, kurum, hasta | Orta | `src/utils/notificationRouting.ts`, `src/constants/notifications.ts`, `src/app/screens/you/business/leads/useOpenLeadFromRoute.ts` (`e1302fb3`, `0942703b`) |

## 3. Değişen davranışlar ve düzeltmeler

| Değişiklik | Etkilenen ekranlar | Neye dikkat | Kanıt |
|---|---|---|---|
| Bildirime dokununca kimlik alıcıya göre | Push ve Bildirimler listesi | Bildirimde `recipient_type` / `recipient_id` varsa o kimliğe geçilir; hekimin kişisel kimliği artık düz kullanıcı değil hekim kartı. Alan yoksa eski kural. | `src/utils/notificationIdentity.ts`, `notificationRouting.ts` (`e1302fb3`) |
| Topluluk akışı "En yeni" ile açılıyor | Topluluk, ana sayfa "Topluluktan" | "Akışını seç"te "Sana özel" yok; yalnız "En yeni" ve "Popüler" (bu sırayla). Ekran her açılışta "En yeni"ye döner. | `src/app/screens/community/constants/communityConfig.ts`, `src/services/api/community/hooks.ts` (`0942703b`) |
| "Yakınımdakiler" sekme düzeni | Ana sayfa | Konum varken boş sekmeler sona gider, ilk dolu sekme seçilir; dolu sekme ikiden azsa başlık "Size en yakın" olur ve yarıçap kalkar. Yeni bir sayı isteği atılır (`role=a,b`). | `src/app/screens/home/nearbyLayout.ts`, `hooks/useNearbyLayout.ts`, `components/sections/NearbySection.tsx`, `src/services/api/search/hooks.ts` |
| Misafirde "Ücretsiz konsültasyon talep et" forma gidiyor | Profil detayı | Önceden giriş penceresini açıyordu. Artık hizmetin "Teklif al"ı ile aynı: ikisi de form (MF-5397). TC-UZMAN-003'teki "olası hata" giderilmiş görünüyor. | `src/app/screens/profile/profile-details/components/ProfileInfoSection.tsx` |
| Hastada "Senin için" 403 düzeltmesi | Ana sayfa (hasta) | Hasta kimliğinde lead satın alma sayısı artık istenmiyor (önceden 403 dönüyordu). | `src/services/api/consultation/hooks.ts` |
| Ödeme yöntemi çip etiketi | Profil > Genel Bakış | Katalogda olmayan anahtar "payment_" öneki atılarak okunur biçimde yazılır. | `src/app/screens/profile/profile-details/components/overview/ProfileChipBills.tsx` |
| Lead havuzu bildirimden | Lead havuzu | `useOpenLeadPurchaseFromRoute` yerine `useOpenLeadFromRoute`: satın alma ayrıntısına ek olarak havuz lead'inin ayrıntısı açılır; lead kapanmışsa listede kalınır. | `src/app/screens/you/business/leads/useOpenLeadFromRoute.ts`, `src/services/api/wallet/hooks.ts` (`useFetchWalletLead`) |
| Yalnız biçim düzeltmesi | Lead havuzu ve sheet'leri, ekip daveti, medya yükleme | Satır kırılımı ve sondaki virgüller değişti; mantık aynı (boşluk ve virgül ayıklanmış karşılaştırmayla denetlendi). | `src/app/screens/you/business/**` (`0942703b`) |

## 4. Kaldırılan ekranlar ve özellikler

- Eski sahte randevu servisi silindi (`src/services/api/appointment/`, `/user/appointments/`). Yerine `src/services/api/booking/` geldi. Başka yerden çağrılmıyor.
- Topluluk akışının "Sana özel" sıralaması menüden kalktı (kod yorum satırında duruyor). En soldaki sekme sıralamanın adını taşıdığı için artık "En yeni" yazmalı (doğrulanmalı).
- "Randevularım" başlığı ekrandan kalktı (çeviri anahtarı duruyor, kullanılmıyor).
- `BusinessLeadPool` rotasının yalnız `purchaseId` alan kancası kaldırıldı; aynı parametreyi yeni kanca da okuyor, eski bildirimler çalışmaya devam etmeli.

## 5. Riskli alanlar

| Alan | Neden riskli | Önerilen test |
|---|---|---|
| **Randevularım (yayın engeli)** | `/practitioner/booking/appointments/` canlıda 404 (testte 401, yani var). Canlıda her üye Sen panosunda ve "Randevular"da hata görünümü görür. | TC-PROFIL-013 adım 5; yayından önce canlı ucun açıldığı backend ekibine sorulmalı |
| Randevu akışı | Yeni; 5 dakikalık kilit, kilidin bırakılması, dolu saat (409), doğrulanmamış telefon, misafirden girişe geçiş. Test sunucusunda randevu alınabilen hekim olmayabilir. | TC-UZMAN-012–015 |
| Bildirim kimliği | Alıcı alanıyla kimlik değişimi; yanlış kimlikte açılan hedef yetki hatası verebilir. | TC-BILDIRIM-005, 012 (gerçek cihaz) |
| Uzmanlık talebi | Kaydetme davranışı değişti (202); talep ucu hata verirse düzenleyicide hata görünümü. | TC-PROFIL-014 |
| İşletmem satır sırası | "Takvimim" en üste geldi; satırların yeri değişti. | TC-ROL-003, 012, TC-LEAD-001 |

## 6. Test planı

### 6.1 Büyüklük ve koşu planı

| | |
|---|---|
| Büyüklük | Büyük: yeni bir özellik ve yeni global pencere, rota parametresi, bildirim yönlendirmesi ve 11 alan değişti. |
| Panelin önerisi | Hepsi (bütün otomatik testler); elle bütün P0 ve P1. Plan buna uyuyor; otomatik tarafta değişikliğe dokunan 11 akış seçildi, 3 akış ayrıldı. |
| Otomatik | Önce smoke, sonra plandaki 11 akış; zaman kalırsa "Koşulmayanları çalıştır" ile kalanlar. |
| Elle | 135 senaryo (P0 6, P1 125, P2 4), 0 düzeltme onayı, 9 yeni taslak |

### 6.2 Otomatik testler (Maestro)

Seçilenler (nedenleri planda): `profile/guest-profile-first-view`, `profile/patient-profile-consultation-form`, `roles/you-business-patient-practitioner`, `roles/you-business-provider-admin`, `home/guest-home-first-view`, `home/nearby-location-denied`, `home/patient-home-top`, `community/guest-write-actions-auth`, `community/guest-post-options-auth`, `community/guest-post-detail-comments`, `account/medication-add-edit-delete`.

**Bu pakette koşamaz (ayrıldı, güncellenmeli):**

| Akış | Neden | Ne yapılmalı |
|---|---|---|
| `community/guest-feed-tabs-sort.yaml` | İlk sekmeyi "Sana özel" ya da "Popüler gönderiler" diye, "Akışını seç"te "Sana özel"i bekliyor. Artık ilk sekme "En yeni" ve "Sana özel" seçeneği yok (`communityConfig.ts`, `0942703b`). | Akış ve TC-TOPLULUK-002 yeni varsayılana göre güncellenmeli. |
| `profile/guest-profile-actions-auth.yaml` | Misafirde "Ücretsiz konsültasyon talep et"in giriş penceresini açmasını bekliyor; artık talep formu açılıyor (`ProfileInfoSection.tsx`, MF-5397). | Akış ve TC-UZMAN-002 adım 1 güncellenmeli; TC-UZMAN-003 ile birlikte. |
| `profile/patient-you-dashboard-health.yaml` | "Randevular" ekranında "Randevularım" başlığını bekliyor; başlık kalktı, liste sunucudan geliyor (`appointments/index.tsx`). | Akış ve TC-PROFIL-004 adım 6 güncellenmeli; TC-PROFIL-013'ün 1–2. adımları da buraya eklenebilir. |

Bu üç akışa `# since:` etiketi konmadı: etiket "bu sürümden sonra var" der, oysa bu akışlar eski davranışı bekliyor. Güncellendiklerinde `0942703b` etiketini almalılar.

Yazılması önerilen yeni akışlar: `home/nearby-tab-order.yaml` (TC-ANASAYFA-021, konumu `setLocation` ile değiştirerek) ve `roles/business-calendar-row.yaml` (TC-ROL-012 adım 1 ve 5). Randevu penceresi alttan açıldığı için iOS'ta içi görünmez; önce Android.

### 6.3 Manuel senaryolar

Büyük paket olduğu için bütün P0 ve P1 senaryoları planda; P2'den yalnız değişikliğin tam üstündekiler (TC-UZMAN-003, 015, TC-ANASAYFA-009, 014). Değişikliğe doğrudan dokunanlar:

| Kimlik | Başlık | Öncelik | Neden |
|---|---|---|---|
| TC-PROFIL-004 | Hastanın Sen panosu ve Sağlığım menüsü | P1 | Randevular sunucudan; "Randevularım" başlığı kalktı. **Beklenen sonuç güncellenmeli** (adım 4, 6). |
| TC-TOPLULUK-002 | Misafirin topluluk akışı: ilk görünüm, kategori sekmeleri ve sıralama | P1 | "Sana özel" kalktı, varsayılan "En yeni". **Beklenen sonuç güncellenmeli** (adım 1, 4). |
| TC-UZMAN-002 | Misafirde profil işlemleri giriş penceresini açar | P1 | Konsültasyon düğmesi misafirde forma gidiyor. **Beklenen sonuç güncellenmeli** (adım 1). |
| TC-UZMAN-003 | Misafirde hizmetin "Teklif al"ı ile üst düğme aynı kurala uymalı | P2 | İki giriş artık aynı (form); "olası hata" giderilmiş. **Beklenen sonuç güncellenmeli.** |
| TC-ROL-003 | Rol × yüzey: Sen panosu ve İşletmem | P1 | "Takvimim" ilk satır. **Beklenen sonuç güncellenmeli** (satır tablosu). |
| TC-LEAD-001 | İşletmem: plan kartı ve role göre satırlar | P1 | "Takvimim" ilk satır. **Beklenen sonuç güncellenmeli** (adım 1, 7). |
| TC-BILDIRIM-005 | Push: kurum ya da kişisel olayda aktif kimlik değişir | P1 | Kimlik kuralı alıcı alanına göre. **Beklenen sonuç güncellenmeli.** |
| TC-ANASAYFA-008 | Yakınımdakiler: konum izni ve kategori çipleri | P1 | Sekme sırası ve seçili sekme sonuca göre; sabit sıra varsayıyorsa güncellenmeli (doğrulanmalı). |
| TC-ANASAYFA-001, 009, 014, 016, 018–020 | Ana sayfa | P1/P2 | "Yakınımdakiler" düzeni, "Topluluktan" önizlemesi, "Senin için" 403 düzeltmesi. |
| TC-UZMAN-001, 004 | Profil ilk görünüm, profilden konsültasyon | P1 | Randevu kartı ve konsültasyon düğmesi değişti. |
| TC-BILDIRIM-001, 004 | Bildirimler, mesaj push'u | P1 | Yeni türler ve kimlik kuralı. |
| TC-LEAD-003, 012, TC-ODEME-001 | Lead havuzu, gelen konsültasyonlar, Planım | P1 | Yeni bildirim hedefleri. |
| TC-PROFIL-005, 007 | Ayarlar, telefon değiştirme | P1 | Uzmanlık düzenleyicisi değişti; randevu onayı telefon düzenleyicisine götürüyor. |

Kalan P0 ve P1 senaryoları değişmeyen alanlardandır; planda "Büyük paket: her P0 ve P1 koşulur" nedeniyle yer alır.

### 6.4 Düzeltme onayları

Bu pakette düzeldiği söylenen kayıtlı hata yok. İki not:
- BUG-012 (Randevular boş kartında "yok" kesiliyor): "Randevular" ekranı yeniden yazıldı ama boş kart bileşeni (`EmptyStateCard`) değişmedi. TC-PROFIL-013 adım 1–2'de yeniden bakılmalı; düzeldiği beklenmiyor.
- TC-UZMAN-003'te "olası hata" olarak yazılan tutarsızlık (misafirde iki konsültasyon girişinin farklı davranması) bu pakette giderildi; kayıtlı bir hata değildi.

### 6.5 Yeni senaryo taslakları

| Kimlik | Başlık | Dosya |
|---|---|---|
| TC-UZMAN-012 | Randevu kartı: hekim profilinde hizmet seçimi ve "Randevu al" | `profile.md` |
| TC-UZMAN-013 | Randevu talebi uçtan uca: hizmet, tarih ve saat, onay, sonuç | `profile.md` |
| TC-UZMAN-014 | Randevu: kilit süresi, geri dönüş, dolu saat ve doğrulanmamış telefon | `profile.md` |
| TC-UZMAN-015 | Klinik profilinde randevu: hekim seçimi (P2) | `profile.md` |
| TC-PROFIL-013 | Randevularım: yaklaşan ve geçmiş randevular, durum ve "Görüşmeye katıl" | `profile-settings.md` |
| TC-PROFIL-014 | Ana uzmanlık değişikliği onaya düşer ve talep geri çekilir | `profile-settings.md` |
| TC-ROL-012 | İşletmem > "Takvimim": DoctorCalendar paneline geçiş | `roles-permissions.md` |
| TC-BILDIRIM-012 | Yeni bildirim türleri ve alıcıya göre kimlik | `notifications-deeplinks.md` |
| TC-ANASAYFA-021 | Yakınımdakiler: sekme sırası sonuca göre ve "Size en yakın" modu | `home.md` |

Taslaklar `docs/test-cases/` içindeki alan dosyasına "Durum: Taslak" satırıyla yazıldı; ilk koşuda gözden geçirilir. Randevu kodu `docs/areas.md`'de "Uzman profili" alanına bağlandı; yeni pencere `docs/app-map.md` 2.13'e ve `docs/coverage.md`'ye (G16) eklendi.

### 6.6 Elle keşif testi

1. **Randevu penceresinde sınırlar (30 dk).** Başlangıç: randevu alınabilen bir hekim profili, hasta hesabı. Denenecekler: adımlar arasında hızlı ileri geri; pencere açıkken uygulamayı arka plana alıp 5 dakikadan sonra dönmek; "Devam et"e iki kez hızlı dokunmak; saat kilitlenirken pencereyi aşağı çekmek; iki takvimli hekimde yer değiştirmek; cihaz saat dilimini değiştirip "Saatler kurumun yerel saatine göre gösteriliyor." notuna bakmak. Dikkat: talep gerçek takvime düşer, hangi hekimle deneneceği ekiple konuşulmalı.
2. **Misafirden randevuya (20 dk).** Başlangıç: misafir, randevu kartı olan profil. Denenecekler: "Randevu al" → giriş → pencerenin aynı hizmetle açılması; girişte profil tamamlama ekranına düşülürse pencerenin yanlış ekranda açılmaması; giriş penceresini kapatıp kartın hâlâ çalışması.
3. **Bildirim kimliği (30 dk, gerçek cihaz).** Başlangıç: hem kişisel hem kurum kimliği olan hesap. Denenecekler: her yeni türün push'una iki kimlikte dokunmak; uygulama kapalıyken dokunmak (soğuk açılış).

### 6.7 Gerçek cihazda (TestFlight)

- Push: yeni dört tür ve alıcıya göre kimlik değişimi (TC-BILDIRIM-005, 012).
- "Takvimim": DoctorCalendar uygulaması kuruluyken universal link'in uygulamayı açması, kurulu değilken tarayıcı (TC-ROL-012).
- "Görüşmeye katıl": toplantı bağlantısının açılması (TC-PROFIL-013).
- 1.6.6'dan 1.6.7'ye güncelleme: runtime sürümü değiştiği için eski OTA güncellemesi yeni pakete uygulanmamalı.

### 6.8 Sunucu ve yapılandırma hazırlığı

- `scripts/api-readiness.sh 0942703b` (rapor: `reports/2026-11-06_1847-api-readiness/`): 164 uç; **canlıda eksik 2**:
  - `GET /practitioner/booking/appointments/`: canlıda 404. **Yayın engeli** (Randevularım ve Sen panosu).
  - `GET /provider/{id}/booking/doctors/`: canlıda 404, ama kodda çağrılmıyor (`useProviderBookingDoctors` kullanılmıyor). Engel değil.
- `/practitioner/booking/holds/{id}/` (onay ve bırakma) iki sunucuda da 0 numaralı kayıtla 404 verdi; gerçek bir kilitle doğrulanmalı. `calendar/open` ve `doctorcalendar/sign-in` adresi değişkenle kurulduğu için kontrole girmedi (doğrulanmalı). `/practitioner/main-speciality-request/` ve `/practitioner/calendar/status/` iki sunucuda da var.
- `runtimeVersion` (`app.json`) ve `EXUpdatesRuntimeVersion` (`ios/MediFinder/Supporting/Expo.plist`) 1.6.6 → 1.6.7: bu değişiklikler OTA ile kullanıcılara gitmemiştir.
- Native tarafta yalnız sürüm numaraları (`MARKETING_VERSION`, `MEDIFINDER_BUILD_NUMBER`, Android `versionCode`/`versionName`) ve Android derleme aracı ayarı (`android/gradle/gradle-daemon-jvm.properties`, Java 21 araç zinciri) değişti. Yeni izin ya da env anahtarı yok; `package.json` değişmedi.
- Yeni analitik olayları: `booking_hold_*`, `booking_request_*`, `doctorcalendar_open_*` (`src/constants/analytics.ts`).

## 7. Geliştiriciye sorular

1. `/practitioner/booking/appointments/` canlıya ne zaman açılacak? Açılmadan yayın olursa Randevularım hata gösterir; uç yokken boş liste göstermek mi tercih edilir?
2. Test sunucusunda `calendar.bookable` olan hangi hekim ve klinikle test edelim? Talepler kimin takvimine düşüyor, nasıl temizleniyor?
3. Sonuç ekranı "Talep detaylarını telefon numaranıza gönderdik." satırını her zaman gösteriyor (`ResultStep.tsx`); SMS gerçekten her talepte gidiyor mu?
4. Uzmanlık düzenleyicisi açık talep sorgusu hata verirse düzenleyicide hata görünümü çıkıyor; talebi olmayan hekimde uç 200 ve boş mu dönüyor?

## 8. Bilinmeyenler ve kapsam dışı

- Sunucu değişiklikleri, uzaktan ayarlar ve feature flag'ler mobil farkta görünmez. Randevu kartının görünmesi tamamen sunucunun `calendar` alanına bağlı; `swagger.json`'daki büyük değişiklik (+3981/-647) okunmadı, yalnız uçların varlığı denetlendi.
- Push kimlik kuralı sunucunun `recipient_type` / `recipient_id` göndermesine bağlı; eski biçimli bildirimlerde eski kural sürer.
- `docs/` ve `scripts/dev-test-patient.sh` gibi pakete girmeyen dosyalar değerlendirilmedi.
- Bu raporda cihazda deneme yapılmadı; "(doğrulanmalı)" işaretli her şey ilk koşuda gözlenmeli.
