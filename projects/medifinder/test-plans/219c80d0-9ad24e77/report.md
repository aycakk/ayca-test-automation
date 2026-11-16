# Sürüm etki raporu: 1.6.6 (219c80d0 → 9ad24e77)

| | |
|---|---|
| Önceki paket | 1.6.6 (Android 248, iOS 40), commit `219c80d0`, 2026-11-02 |
| Yeni paket | 1.6.6 (Android 248, iOS 40), commit `9ad24e77`, 2026-11-03 |
| Kapsam | 2 commit (`510ef2c0`, `9ad24e77`), 84 dosya (+2652/-1165 satır) |
| Güven | Kesin: iki paketin commit'leri panelin paket kütüphanesinden geldi. Yerel kopya 2026-11-03 14:20'de güncellendi. |
| Hazırlanma | 2026-11-03, `scripts/release-diff.sh` çıktısı (`build/release-diffs/219c80d0-9ad24e77.md`) ve kodun okunmasıyla |

## 1. Kısa özet

- Bu fark bir düzeltme paketi: 13 iş kaydı (MF-…) sekiz alana dağılmış: arama, teklif ve konsültasyon formu, liste satışı, hesap silme, destek talepleri, Başvurularım, topluluk soru formu ve sayfa başvurusundaki hizmet seçimi (`9ad24e77`, commit mesajı).
- Konum izni penceresi ortak oldu: eskiden yalnız Ana sayfa "Yakınımdakiler"de ekranın ortasında çıkan pencere artık alttan açılan tek bir pencere (`src/components/ui/LocationAccessModal.tsx`, `510ef2c0`). Acil durum penceresi ve arama "En yakın" sıralaması da eski sistem uyarısı yerine bunu açıyor. İki metni değişti; bu yüzden `home/nearby-location-denied.yaml` ve TC-ANASAYFA-018 ile 020 güncellenmeli.
- Ortak bir seçim penceresi değişti (`SelectionBottomSheet.tsx`): Android'de hızlı kaydırma artık satır seçmiyor ve listeler isteğe bağlı başlıklarla gruplanabiliyor. Bu pencere arama filtrelerinde ve sayfa başvurusunun hizmet seçiminde kullanılıyor. Normal bir dokunuşun yutulmaması ilk bakılacak şey.
- Yeni bir ekran var: soru formunun "Daha fazla" hizmet kataloğu artık ayrı bir ekran (`ComposeServiceCatalog`).
- Native dosya, bağımlılık ve izin değişmedi; `runtimeVersion` iki pakette de 1.6.6. Bu fark yalnız JS: 1.6.6 kurulumlarına OTA ile ulaşabilir (OTA'nın açık olduğu mağaza paketlerinde).
- Sürümü durduracak bir sunucu eksiği görülmedi (canlıda eksik uç 0). Ancak düzeltmelerin çoğu sunucunun yeni alanlarına dayanıyor (bkz. 6.8); bunlar uç kontrolünde görünmez.

## 2. Yeni özellikler

| Özellik | Kullanıcı gözüyle ne yapıyor | Etkilenen ekranlar | Rol | Risk | Kanıt |
|---|---|---|---|---|---|
| Ortak konum izni penceresi | İzin yoksa "Konum izni gerekli" ("Yakınındaki yerleri gösterebilmemiz için Ayarlar'dan konum iznini aç."), konum alınamazsa "Konumun alınamadı" ("Ayarlar'dan konum servislerini açıp tekrar dene."). Alttan açılır, "Ayarları Aç" / "İptal"; açık bir pencerenin (acil durum) üstüne biner | Ana sayfa Yakınımdakiler, Acil Yardım penceresi, arama "En yakın" sıralaması | Herkes | Orta: üç yüzey aynı pencereye bağlandı; metinler değişti | `LocationAccessModal.tsx`, `src/hooks/useLocationAccess.ts`, `src/store/ui/locationAccessStore.ts`, `RootNavigator.tsx` (`LocationAccessModalHost`) |
| Soru formunun hizmet kataloğu ekranı | "Daha fazla" artık alttan açılan pencere yerine alttan kayan tam sayfa ekran açıyor; arama kutusu, bütün hizmetler, seçince form geri geliyor | `Compose` (soru) → `ComposeServiceCatalog` | Soru yazan oturumlu kullanıcı | Orta: yeni rota; kapatma jesti yalnız liste tepedeyken | `ServiceCatalogScreen.tsx`, `RootNavigator.tsx` (`presentation: 'modal'`), `QuestionCompose.tsx` (MF-5062) |
| Başvurularım'da durum ve ret nedeni | Rozet "Beklemede", "Bilgi istendi" ya da "Reddedildi"; reddedilen başvuru listede kalır ve "Ret nedeni: …" yazar | `MyApplications` | Başvuru sahibi | Orta: yeni veri kaynağı (claim ucu, `status=rejected`) | `MyApplicationsScreen.tsx`, `RejectedApplicationCard.tsx`, `ApplicationStatusBadge.tsx` (MF-5404) |
| Hesap silme engel listesi | Silme reddedilince sunucunun bütün engelleri tek listede: sahip ("Kişisel hesap" ya da kurum adı) · plan, açıklama ve "Aboneliği yönet" / "Liste aboneliğini yönet". Düğme önce engelin sahibinin kimliğine geçer | `YouSettingsEditor` (hesap silme), `ManagePlan`, `ListSaleSubscriptionDetail` | Oturumlu, ücretli planı ya da liste satışı olan | Yüksek: kimliği sessizce değiştiriyor; sunucu sözleşmesine bağlı | `DeleteAccountEditor.tsx`, `DeleteBlockerList.tsx`, `deleteAccountBlockers.ts`, `src/services/api/you/types.ts` (MF-4560) |
| Sayfa başvurusunda hizmet önerileri | Hizmet çipleri seçilen birincil ve ikincil kategorilerin en çok sunulan hizmetlerine göre önerilir; arama penceresinde hizmetler uzmanlık başlıkları altında, uzmanlığı olmayanlar "Diğer"de | `WhatIsYourService`, ayarlarda işletme türü düzenleyicisi | Sayfa başvurusu yapan | Orta: bootstrap'teki yeni `suggested_service_ids` alanına bağlı | `useServiceCategorySelection.ts`, `serviceSuggestions.ts`, `WhatIsYourServiceField.tsx`, `PreviewBusinessTypeEditor.tsx` (MF-5356) |

## 3. Değişen davranışlar ve düzeltmeler

| Değişiklik | Etkilenen ekranlar | Neye dikkat | Kanıt |
|---|---|---|---|
| "Tümü" sekmesinde uzmanlar ve kuruluşlar kendi kartlarıyla çiziliyor | Arama sonuçları | İki bölüm, her birinde 8 satırda bir teklif kartı; profil açma | `search/results/index.tsx` (MF-5396) |
| Filtre seçicileri yalnız listelenebilir ülke ve hizmetleri gösteriyor; seçili olan listede kalıyor | Arama sonuçları filtreleri | Rotadan gelen listelenemeyen ülke kaybolmamalı | `useSearchScreenV3Controller.ts` `isListableRecord` (MF-4573) |
| Hızlı kaydırma satır seçmiyor (Android) | Ortak seçim penceresi: arama filtreleri, sayfa başvurusu hizmetleri | Kayma bittikten hemen sonra (150 ms içinde) yapılan normal dokunuş da yutulabilir (doğrulanmalı) | `src/hooks/useScrollTapGuard.ts`, `src/constants/pressable.ts` `SCROLL_TAP_GUARD_MS` |
| Konsültasyon formunda Android geri tuşu bir önceki adıma dönüyor; seçim penceresi açıkken önce pencereyi kapatıyor | `GeneralConsultation` | Eskiden geri tuşu formu kapatıp girilenleri siliyordu | `consultation/index.tsx` `useBackHandler`, `ConsultationSelectionBottomSheet.tsx` (MF-5395) |
| Teklif özetinde yerler ülkeye göre gruplu: "Türkiye: İzmir, Ankara; Almanya: München" | Teklif formu özet adımı | Aynı ülkeye iki yoldan seçim tek grupta birleşmeli | `quote/utils/placesSummary.ts`, `useQuoteSummary.ts` (MF-5390) |
| "Popüler" rozeti kategori adının üstünde | Teklif formu "Ne için teklif istiyorsun?" | Uzun tek kelimelik adlar bölünmemeli | `quote/components/CategoryCard.tsx` (MF-5399) |
| Ödemesi alınmamış satış "Tutar · Ödenmedi" gösteriyor; "Otomatik yenilenir" yalnız aktif ve yenilemesi açık satışta | Liste sıralamalarım ayrıntısı, ödeme sonucu ekranı | `end_reason` değerlerine bağlı | `listSaleDisplay.ts` `isSalePaid`, `subscriptionTermLabel` (MF-5403) |
| Ödeme başlatan liste akışlarında tanınmayan hata için "Ödeme başlatılamadı. Lütfen biraz sonra tekrar deneyin."; içinde web adresi geçen sunucu metni hiçbir yerde gösterilmiyor | Liste satın alma, yükseltme, talep satın alma; uygulama genelinde `getApiErrorMessage` kullanan her ekran | Adres içeren her sunucu metni artık genel hataya düşüyor; bu bütün uygulamayı etkiler | `listSaleDisplay.ts` `listSaleActionErrorMessage`, `src/services/api/apiErrorParsing.ts` (MF-5248) |
| Yeni satın almada önceki satışın dili forma taşınmıyor; sonraki dönem cevaplarında dil gönderilmiyor | Liste satın alma formu, sonraki dönem cevapları | Talep ekranı dili açıkça seçtirmeli | `listSaleForm.ts` `formFromPrefill`, `formFromAnswers` (MF-5251) |
| Destek talepleri aktif kimliğe göre: kurum kimliğinde kurumun talepleri | Ayarlar > destek talepleri | Kurum kimliğinde kişisel talepler artık görünmez | `src/services/api/support/hooks.ts` `provider_id` (MF-4022) |
| Hesap silme ekranında açılıştaki abonelik uyarısı kaldırıldı | Hesap silme | Kullanıcı engelleri ancak silmeyi denedikten sonra görür | `deleteAccountGate.ts` silindi; `tr.json` `subscriptionEnding`, `subscriptionActive` silindi |
| Yakınımdakiler: konum yokken uygulamaya her dönüşte konum yeniden deneniyor (eskiden yalnız "Ayarları Aç"tan dönünce) | Ana sayfa | Konumsuz kullanıcıda her ön plana gelişte konum isteği | `useNearbyCoords.ts` `useAppForegroundEffect(..., !query.data)` |

## 4. Kaldırılan ekranlar ve özellikler

- Ana sayfaya özel konum penceresi (`home/components/shared/LocationAccessModal.tsx`) silindi; yerini ortak pencere aldı. Başka bir yerden açılmıyor.
- `ServicePickSheet`'in "catalog" modu kaldırıldı; soru formu artık `ComposeServiceCatalog` ekranını açıyor. Post, vaka, video ve öncesi-sonrası formlarındaki "kendi hizmetlerim" penceresi yerinde (`StandardCompose.tsx`, `ReelsCompose.tsx`).
- Hesap silmede abonelik durumuna göre önceden gösterilen uyarı (`deleteAccountGate.ts`) ve iki metni silindi.
- Arama ve acil durumdaki eski sistem uyarıları (`Alert.alert`, "Location unavailable") kaldırıldı.

## 5. Riskli alanlar

| Alan | Neden riskli | Önerilen test |
|---|---|---|
| Ortak konum penceresi | Üç yüzey tek pencereye bağlandı; pencere artık alttan açılan gorhom penceresi; acil durumda bir pencerenin üstüne biniyor. İki metin değişti: mevcut otomatik test ve iki senaryo eski metni arıyor | `home/nearby-location-denied.yaml` (metin güncellenince), TC-ANASAYFA-018–020, TC-ACIL-001, TC-ARAMA-004 |
| Hesap silme ve kimlik değişimi | "Aboneliği yönet" aktif kimliği sessizce engelin sahibine çeviriyor; geri dönünce kullanıcı başka kimlikte kalıyor (doğrulanmalı). İptal emri verilmiş planın engel sayılmaması tamamen sunucuya bırakıldı. Engel satırındaki açıklama sunucudan ham geliyor ve olduğu gibi yazılıyor (`DeleteBlockerList.tsx`): İngilizce olabilir | TC-PROFIL-002 (tek kullanımlık hesapla) |
| Ortak seçim penceresi | Kaydırma koruması her satır dokunuşundan önce soruluyor; yanlış pozitif normal seçimi yutar. Gruplu liste yeni satır tipiyle çiziliyor | TC-ARAMA-002, TC-ROL-002 adım 4 |
| Başvurularım | Reddedilen başvurular ayrı uçtan geliyor; o uç hata verirse ekranın tamamı hata görünümüne düşüyor ve bekleyen başvurular da görünmüyor (`MyApplicationsScreen.tsx`: `isError={rejectedQuery.isError}`, olası hata) | TC-ROL-001 adım 5 |
| Hata metni süzgeci | `getApiErrorMessage` artık adres içeren her metni gizliyor (`apiErrorParsing.ts`); hata gösteren birçok ekran bu fonksiyonu kullanıyor. Gerçek bir sunucu metninde adres varsa kullanıcı artık genel hatayı görür | Keşif: sunucu hatası dönen formlar |
| Destek talepleri | Kurum kimliğinde kişisel talepler listeden çıktı. Sunucu `provider_id` parametresini yetkiyle süzmüyorsa boş liste ya da 403 (doğrulanmalı) | TC-PROFIL-003 |
| Sayfa başvurusu hizmet önerileri | `suggested_service_ids` gece hesaplanıyor; boş gelirse popüler hizmetlere düşülüyor. Sunucu alanı göndermiyorsa fark görülmez | TC-ROL-002 |
| Aynı sürüm ve build numarası | İki paket de 1.6.6 (Android 248, iOS 40). Mağazaya gidecek paket bu numarayla gönderilemez ve hata kayıtlarında iki paket ayırt edilemez (doğrulanmalı: ekip yayından önce numarayı artıracak mı) | — |

## 6. Test planı

### 6.1 Büyüklük ve koşu planı

| | |
|---|---|
| Büyüklük | Büyük: gezinmeye yeni rota eklendi (`ComposeServiceCatalog`), ortak bileşenler (konum penceresi, seçim penceresi) ve API katmanı değişti, sekiz alanın ekranları değişti, Türkçe metinler eklendi ve silindi |
| Panelin önerisi | "Hepsi" ve bütün P0/P1. Kütüphanede P0 senaryo yok; otomatik testlerin çoğu giriş ekranlarında ve bu fark onlara dokunmuyor, bu yüzden otomatik taraf değişen alanların üç akışıyla sınırlı |
| Otomatik | `home/nearby-location-denied`, `home/guest-home-first-view`, `auth/continue-as-guest` |
| Elle | 46 senaryo (P0 0, P1 42, P2 4), 0 düzeltme onayı, 16 yeni taslak |

### 6.2 Otomatik testler (Maestro)

- `home/nearby-location-denied.yaml` (P1): pencere ortak bileşene taşındı ve alttan açılıyor. Akış eski metni arıyor: "Yakınındakileri görmek için Ayarlar'dan konum iznini aç." Yeni metin "Yakınındaki yerleri gösterebilmemiz için Ayarlar'dan konum iznini aç." Akış metin güncellenene kadar 1. adımda kalır; akışın ve TC-ANASAYFA-018'in güncellenmesi gerekiyor. Geri tuşu ve karartılmış alanla kapanma yeni pencerede de olmalı (`useSheetBinding` geri tuşunu dinliyor).
- `home/guest-home-first-view.yaml` (P1): "Yakınımdakiler" bölümü yeniden sarıldı (`NearbySection.tsx`), bölümlerin sırası ve içeriği eskisi gibi olmalı.
- `auth/continue-as-guest.yaml` (P2): misafir girişi ana sayfaya çıkıyor; yeni global pencere (`LocationAccessModalHost`) kök gezinmeye eklendi.
- Ayrılan test yok: kütüphanedeki diğer akışlar giriş ve kayıt ekranlarında; bu fark onlara dokunmuyor.
- Yazılabilecek yeni akışlar (misafirle, bugün): `search/` klasöründe TC-ARAMA-001 ("Tümü" kartları), TC-ARAMA-004 ("En yakın" izin reddi), `quote/` klasöründe TC-TEKLIF-001 (özet grupları) ve TC-TEKLIF-003 (Android geri tuşu), `emergency/` klasöründe TC-ACIL-001.

### 6.3 Manuel senaryolar

| Kimlik | Başlık | Öncelik | Neden |
|---|---|---|---|
| TC-ANASAYFA-018 | Yakınımdakiler: izin reddinde "Konum izni gerekli" | P1 | Pencere ortaklaştı ve alttan açılıyor; mesaj metni değişti. Beklenen sonuç güncellenmeli ("ekranın ortasında" ve eski metin) |
| TC-ANASAYFA-019 | Ayarlar'dan dönünce konum alınır | P1 | "Ayarları Aç" artık ortak pencerede; konum yokken her dönüşte yeniden deneniyor (`useNearbyCoords.ts`) |
| TC-ANASAYFA-020 | Konum kapalıyken "Konumun alınamadı" | P1 | Mesaj metni değişti ("Ayarlar'dan konum servislerini açıp tekrar dene."), pencere alttan açılıyor. Beklenen sonuç güncellenmeli |
| TC-ANASAYFA-004 | Acil durum penceresi | P1 | Acil durumun konum akışı ortak pencereye bağlandı (`useEmergencyActions.ts`) |
| TC-ANASAYFA-008 | Yakınımdakiler: konum izni ve çipler | P1 | `requestAccess` ortak `useLocationAccess`'e geçti |
| TC-ANASAYFA-001, 002, 006, 007, 016 | Ana sayfa P1'leri | P1 | Büyük sürüm: her P1. 002 arama ekranına, 007 teklif formuna geçiyor (ikisi de değişti) |
| TC-ANASAYFA-003 | Popüler arama çipinden sonuçlara | P2 | Sonuçlar "Tümü" sekmesinde açılıyorsa yeni kartlar görünür (MF-5396) |
| TC-ANASAYFA-009 | Yakınımdakiler kartından konsültasyon formuna | P2 | Konsültasyon formunun geri tuşu değişti (MF-5395) |
| TC-GIRIS (17 P1) | Giriş ve kayıt P1'leri | P1 | Büyük sürüm: her P1. Giriş kodu değişmedi; kayıt sonrası sayfa başvurusu ekranı değişti (TC-ROL-002) |
| TC-PROFIL-001 | İlaç ekleme ve çıkış | P1 | Büyük sürüm: her P1; ayarlar alanı değişti |
| 16 yeni taslak | bkz. 6.5 | P1 (14), P2 (2) | Kodda değişen ve senaryosu olmayan davranışlar |

Beklenen sonucu güncellenmesi gereken senaryolar: TC-ANASAYFA-018 ve TC-ANASAYFA-020 (metin ve pencerenin yeri). Bunlar sessizce değiştirilmedi; ilk koşuda gözlenen sonuçla güncellenmeli.

### 6.4 Düzeltme onayları

Bu farkın düzelttiği işler için kütüphanede bilinen hata kaydı (`docs/bug-reports/`) yok. İş kayıtları (MF-…) yeni taslaklarla izleniyor: MF-5396 → TC-ARAMA-001, MF-4573 → TC-ARAMA-003, MF-5395 → TC-TEKLIF-003, MF-5390 → TC-TEKLIF-001, MF-5399 → TC-TEKLIF-002, MF-5403 → TC-LISTE-001, MF-5248 → TC-LISTE-002, MF-5251 → TC-LISTE-003, MF-4560 → TC-PROFIL-002, MF-4022 → TC-PROFIL-003, MF-5404 → TC-ROL-001, MF-5062 → TC-TOPLULUK-001, MF-5356 → TC-ROL-002.

### 6.5 Yeni senaryo taslakları

| Kimlik | Başlık | Dosya |
|---|---|---|
| TC-ARAMA-001 | "Tümü" sekmesinde uzmanlar ve kuruluşlar kendi kartlarıyla | `search.md` |
| TC-ARAMA-002 | Filtre penceresinde hızlı kaydırma satır seçmez | `search.md` |
| TC-ARAMA-003 | Ülke ve hizmet filtresinde yalnız listelenebilir kayıtlar (P2) | `search.md` |
| TC-ARAMA-004 | "En yakın" sıralaması: izin reddinde ortak pencere | `search.md` |
| TC-TEKLIF-001 | Teklif özetinde yerler ülkeye göre gruplu | `my-request-quote.md` |
| TC-TEKLIF-002 | "Popüler" rozeti adın üstünde (P2) | `my-request-quote.md` |
| TC-TEKLIF-003 | Konsültasyon formunda Android geri tuşu | `my-request-quote.md` |
| TC-ACIL-001 | "Konum İznini Ver": ortak pencere ve izin sonrası satırlar | `emergency.md` |
| TC-LISTE-001 | Ödenmemiş satış: "Tutar · Ödenmedi" | `list-sales.md` |
| TC-LISTE-002 | Ödeme başlatılamayınca genel uyarı | `list-sales.md` |
| TC-LISTE-003 | Önceki satışın dili taşınmaz | `list-sales.md` |
| TC-PROFIL-002 | Hesap silme engel listesi ve kimlik geçişi | `profile-settings.md` |
| TC-PROFIL-003 | Kurum kimliğinde destek talepleri | `profile-settings.md` |
| TC-ROL-001 | Başvurularım: durum ve ret nedeni | `roles-permissions.md` |
| TC-ROL-002 | Sayfa başvurusunda hizmet önerileri ve gruplu liste | `roles-permissions.md` |
| TC-TOPLULUK-001 | Soru formunda "Daha fazla": katalog ekranı | `community.md` |

Taslaklar `docs/test-cases/` içindeki alan dosyasına "Durum: Taslak" satırıyla yazıldı; ilk koşuda gözden geçirilir. Hepsi 1.6.6 `9ad24e77` (ya da konum için `510ef2c0`) sürüm etiketi taşıyor: eski bir paketin planında "Bu pakette yok" görünürler. Misafirle bugün koşulabilenler: TC-ARAMA-001–004, TC-TEKLIF-001–003, TC-ACIL-001. Kalanlar hekim, kurum yöneticisi ya da hasta hesabı ve sunucuda hazırlanmış veri bekliyor.

### 6.6 Elle keşif testi

- **Konum penceresi, üç kapı (20 dk).** Başlangıç: misafir, konum izni yok. Yakınımdakiler "Konumu aç", Acil Yardım "Konum İznini Ver", arama "Sırala" > "En yakın" ve acil durumda "En Yakın Hastane". Her birinde izin reddi, "İptal", "Ayarları Aç" ve dönüş. Dikkat: acil durumda üstteki pencere kapanınca alttaki yerinde kalmalı; iki pencere üst üste açılmamalı; çıkış yapıp girince pencere kendiliğinden açık gelmemeli (`resetAppState`).
- **Seçim pencereleri, kaydırma (20 dk).** Başlangıç: arama sonuçları, filtreler. Ülke ve hizmet pencerelerinde hızlı kaydırma, kayarken durdurma, sona dayanmış listede kaydırma, kaydırma biter bitmez dokunma. Dikkat: dokunulmayan satır seçilmemeli; normal dokunuş yutulmamalı.
- **Hesap silme ve kimlikler (30 dk, tek kullanımlık hesap).** Kişisel ve kurum aboneliği olan hesapta silmeyi dene, her engelin düğmesiyle git ve geri dön; hangi kimlikte kaldığına, Sen sekmesinin ve İşletmem'in neyi gösterdiğine bak.

### 6.7 Gerçek cihazda (TestFlight)

- Xiaomi/HyperOS gibi izni diyalog göstermeden reddeden telefonlarda ortak pencerenin hemen çıkması (`useLocationAccess.ts` yorumu).
- OTA: bu fark yalnız JS ve `runtimeVersion` değişmedi; mağazadaki 1.6.6 kurulumu güncellemeyi OTA ile alıyorsa, eski kurulumdan güncelleme sonrası konum penceresi ve soru formu kataloğu denenmeli.

### 6.8 Sunucu ve yapılandırma hazırlığı

- Uç kontrolü (`scripts/api-readiness.sh 9ad24e77`, 2026-11-03 14:29): 157 uç; canlıda eksik 0, testte eksik 0. İki sunucuda da olmayan 7 uç bu farkla gelmedi (`/community/stories/` vb.). Bu fark yeni bir uç yolu eklemiyor.
- Kontrolün göremediği sunucu bağımlılıkları (doğrulanmalı):
  - `GET` destek talepleri `provider_id` parametresi ve yetki denetimi (MF-4022, `support/types.ts`).
  - Hesap silme 409 gövdesi: `errors[]` içinde `owner_type`, `provider_id`, `provider_name`, `plan_name`, `subscription_type`, yeni kod `USER_DELETE_MANAGED_PROVIDER_SUBSCRIPTION`; iptal emri verilmiş planın engel sayılmaması (MF-4560, `you/types.ts`).
  - Başvurular: claim ucunun `status=rejected` süzgeci ve `decision_note`; `memberships` yanıtında `application_status` (MF-5404).
  - Bootstrap: kategorilerde `suggested_service_ids`, hizmetlerde `speciality` (MF-5355/5356, `static/types.ts`).
  - Liste satışı `end_reason` değerleri (`reservation_lapsed`, `reservation_released`, `checkout_failed`, `offer_withdrawn`) (MF-5403).
- `runtimeVersion` (`app.json`) ve `EXUpdatesRuntimeVersion` (`Expo.plist`) iki pakette de 1.6.6: JS değişiklikleri OTA ile kullanıcılara gitmiş olabilir.
- Yeni izin, env ya da native ayar yok.

## 7. Geliştiriciye sorular

1. "Aboneliği yönet" kimliği engelin sahibine çeviriyor; kullanıcı geri dönünce eski kimliğine dönmeli mi?
2. Hesap silme engelinin açıklaması (`message`) sunucuda kullanıcının diline çevrilmiş mi geliyor?
3. Başvurularım'da reddedilen başvurular yüklenemezse bekleyenler de gizleniyor; bilinçli mi?
4. Kaydırma korumasının 150 ms penceresi kayma bittikten hemen sonraki gerçek dokunuşları yutuyor mu, cihazda denendi mi?
5. Yayına gidecek paketin build numarası artırılacak mı (iki paket de 248 / 40)?

## 8. Bilinmeyenler ve kapsam dışı

- Sunucu değişiklikleri, uzaktan ayarlar ve feature flag'ler mobil farkta görünmez; 6.8'deki alanlar sunucuda yoksa düzeltmeler görünmez ama uygulama da çökmez (alanlar isteğe bağlı okunuyor).
- `LIST_SALES_ENTRY_ENABLED` (`src/constants/listSales.ts`) bu pakette `true`; liste satışı girişleri açık.
- iOS'ta alttan açılan pencerelerin içeriğini Maestro göremiyor (AGENTS.md); ortak konum penceresi artık böyle bir pencere olduğu için iOS'ta otomatik test pencerenin metnini doğrulayamaz.
- Raporun güveni kod okumasına dayanıyor; "(doğrulanmalı)" işaretli davranışlar ilk koşuda gözlenmeli.
