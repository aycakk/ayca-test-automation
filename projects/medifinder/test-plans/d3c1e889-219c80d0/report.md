# Sürüm etki raporu: 1.6.6 (d3c1e889 → 219c80d0)

| | |
|---|---|
| Önceki paket | 1.6.5 (Android 245, iOS 33), commit `d3c1e889`, 2026-10-29 |
| Yeni paket | 1.6.6 (Android 248, iOS 40), commit `219c80d0`, 2026-11-02 |
| Kapsam | 1 commit, 28 dosya (+469/-134 satır) |
| Güven | Kesin: iki paketin commit'leri panelin paket kütüphanesinden geldi. |
| Hazırlanma | 2026-11-02, `scripts/release-diff.sh` çıktısı ve kodun okunmasıyla (`build/release-diffs/d3c1e889-219c80d0.md`) |

## 1. Kısa özet

- Bu sürümde tek bir kullanıcı değişikliği var: Ana sayfadaki "Yakınımdakiler" bölümünde "Konumu aç"a dokunmak artık hiçbir durumda sessiz kalmıyor. İzin reddedilirse "Konum izni gerekli", cihazın konumu kapalıysa "Konumun alınamadı" penceresi çıkıyor; ikisinde de "Ayarları Aç" ve "İptal" var (`219c80d0`, `src/app/screens/home/components/shared/LocationAccessModal.tsx`).
- Android'de izin verildikten sonra cihazın konumu kapalıysa uygulama Google'ın "konumu aç" penceresini gösteriyor (`src/utils/deviceLocation.ts`, `ensureLocationServices`).
- Kullanıcı "Ayarları Aç" ile Ayarlar'a gidip dönünce konum kendiliğinden yeniden deneniyor (`src/app/screens/home/hooks/useNearbyCoords.ts`).
- Konum izni isteyen ortak fonksiyon yeniden yazıldı (`src/utils/locationPermission.ts`). Davranışı aynı kalacak biçimde yazılmış, ama acil durum penceresi, teklif formunun "Yakınımda" kartı ve arama sonuçlarının "En yakın" sıralaması da onu kullanıyor: bu üç yerde izin isteminin eskisi gibi çalıştığına bakılmalı.
- Native tarafta yalnız sürüm numaraları değişti. `runtimeVersion` 1.6.5 → 1.6.6 oldu: bu kod eski kurulumlara OTA ile gitmez, yalnız mağaza güncellemesiyle gelir.
- Test önceliği: yeni pencerenin iki dalı (izin reddi ve kapalı konum) ve Android'de Ayarlar'dan dönüş. Sürümü durduracak bir sunucu eksiği yok.

## 2. Yeni özellikler

| Özellik | Kullanıcı gözüyle ne yapıyor | Etkilenen ekranlar | Rol | Risk | Kanıt |
|---|---|---|---|---|---|
| "Konum izni gerekli" penceresi | "Konumu aç"a dokunup izni reddeden (ya da sistemin artık sormadığı) kullanıcıya ortada bir pencere çıkar: "Yakınındakileri görmek için Ayarlar'dan konum iznini aç.", "Ayarları Aç" / "İptal". "Ayarları Aç" uygulamanın kendi izin sayfasını açar | `ExploreHome` > Yakınımdakiler | Herkes (misafir dahil) | Orta: iOS'ta "İzin Verme"nin hemen ardından çıkması rahatsız edici bulunabilir | `useNearbyCoords.ts` `requestAccess`, `locationPermission.ts` `requestLocationAccess`, `openLocationSettings('app')` |
| Kapalı konum servisinin açtırılması | Android'de izin varken cihazın konumu kapalıysa Google'ın "konumu aç" penceresi çıkar. Reddedilirse ya da konum gelmezse "Konumun alınamadı" penceresi; "Ayarları Aç" Android'in "Konum" ayar ekranını açar. iOS bu ekranı açtıramaz, orada uygulamanın ayar sayfası açılır | `ExploreHome` > Yakınımdakiler | Herkes | Orta: konum yeni açıldığında ilk konum 5 saniyede gelmezse pencere gereksiz yere çıkabilir (bkz. 5) | `deviceLocation.ts` `ensureLocationServices`, `locationPermission.ts` `LOCATION_SOURCE_SETTINGS` |
| Ayarlar'dan dönüşte yeniden deneme | "Ayarları Aç"tan sonra uygulamaya dönülünce konum bir kez yeniden alınır; izin verilmişse "Konumu aç" satırı kaybolur ve kartlar en yakına göre yenilenir | `ExploreHome` > Yakınımdakiler | Herkes | Düşük | `useNearbyCoords.ts` `useAppForegroundEffect` |

## 3. Değişen davranışlar ve düzeltmeler

| Değişiklik | Etkilenen ekranlar | Neye dikkat | Kanıt |
|---|---|---|---|
| Konum izni isteyen ortak fonksiyon `requestLocationAccess` oldu (sonuç: verildi / reddedildi / kalıcı reddedildi); eski `requestLocationPermission` onun üstünde evet/hayır döndüren ince bir kabuk olarak kaldı | Acil durum penceresi (izin satırı), teklif formu "Yakınımda" kartı, `SearchResults` / `GlobalSearchResults` "En yakın" sıralaması | Kod okumasına göre bu üç yerde davranış aynı (Android'de yine yaklaşık konum isteniyor, iOS'ta "kullanırken" izni). Yine de her birinde izin bir kez istenip verilmeli ve reddedilmeli | `src/utils/locationPermission.ts`; çağıranlar `emergency/hooks/useEmergencyActions.ts:70`, `quote/hooks/useQuoteNearby.ts:73`, `search/results/hooks/useSearchScreenV3Controller.ts:2832` |
| "Yakınımdakiler" bölümü bir pencereyi de taşıyacak biçimde yeniden sarıldı; bölümün içeriği (çipler, "Konumu aç" satırı, kartlar) değişmedi | `ExploreHome` | Bölümler arası boşluk ve sıra eskisi gibi olmalı | `src/app/screens/home/components/sections/NearbySection.tsx` |
| 5 yeni Türkçe metin eklendi, mevcut metinlerin hiçbiri değişmedi | Yalnız yeni pencere | Var olan senaryoların beklenen sonuçları etkilenmiyor | `node scripts/app-code.mjs text-diff d3c1e889 219c80d0`: `screens.home.nearby.permissionTitle`, `permissionMessage`, `openSettings`, `locationErrorTitle`, `locationErrorMessage` |
| Sürüm numaraları: 1.6.6, Android `versionCode` 248, iOS `MEDIFINDER_BUILD_NUMBER` 40, `runtimeVersion` 1.6.6 | Ayarlar > Hakkında ya da sürüm gösteren her yer (`src/config/appVersion.ts`) | Uygulama içinde 1.6.6 görünmeli | `app.json`, `android/app/build.gradle`, `ios/MediFinder.xcodeproj/project.pbxproj`, `ios/MediFinder/Supporting/Expo.plist` |

## 4. Kaldırılan ekranlar ve özellikler

Yok.

## 5. Riskli alanlar

| Alan | Neden riskli | Önerilen test |
|---|---|---|
| Konum yeni açıldığında 5 saniye sınırı | İzin verildikten ve konum servisi açıldıktan sonra konum tek bir denemeyle, 5 saniye sınırıyla (`COORDS_TIMEOUT_MS`, `retry: false`) alınıyor. Cihaz konumu yeni açıldıysa ilk konum geç gelebilir; o zaman konum aslında açıkken "Konumun alınamadı" penceresi çıkar ve "Ayarları Aç" kullanıcıyı gereksiz yere Konum ayarına götürür (doğrulanmalı) | TC-ANASAYFA-020'nin 4. adımı gerçek telefonda, konum yeni açılmışken; özellikle kapalı alanda |
| iOS'ta kalıcı ret ve kapalı Konum Servisleri | iOS ilk "İzin Verme"den sonra bir daha sormuyor; pencere hemen çıkıyor. Konum Servisleri tamamen kapalıysa "Ayarları Aç" yalnız uygulamanın ayar sayfasını açabiliyor, kullanıcı servisi orada bulamaz (kodda açıklaması var). Konum Servisleri kapalıyken iznin hangi sonuçla döndüğü kodda kesin değil: "Konumun alınamadı" yerine "Konum izni gerekli" çıkabilir (doğrulanmalı) | TC-ANASAYFA-018 ve 020'nin iOS adımları (simülatör ya da iPhone) |
| Xiaomi / HyperOS ve Google Play hizmeti olmayan telefonlar | Değişikliğin gerekçesi MIUI/HyperOS'ta iznin diyalog göstermeden reddedilmesi (koddaki açıklama). Google Play hizmeti olmayan telefonlarda (Huawei) Google'ın "konumu aç" penceresi çıkamaz, doğrudan "Konumun alınamadı" gelmeli | Böyle bir cihaz varsa TC-ANASAYFA-018 ve 020; yoksa kapsam dışı olarak not edin |
| Ortak izin fonksiyonu | Acil durum, teklif ve arama da aynı fonksiyonu kullanıyor; bu alanların yazılı senaryosu yok | Keşif kartı 1 (6.6) |
| Otomatik testlerde Google'ın konum penceresi | Bu pencere artık "Konumu aç"tan sonra da çıkabiliyor. `maestro/subflows/dismiss-location-settings.yaml` yalnız ana sayfanın açılışında kapatıyor; "Konumu aç"a dokunan yeni bir akış yazılırsa o adımdan sonra da çağrılmalı | TC-ANASAYFA-018 otomatikleştirilirken |

## 6. Test planı

### 6.1 Büyüklük ve koşu planı

| | |
|---|---|
| Büyüklük | Orta: değişiklik tek alanda (Ana sayfa) ama ortak izin kodu (`src/utils/`) üç ekrana daha ulaşıyor ve yeni Türkçe metinler geldi. Native tarafta yalnız sürüm numaraları değişti, bu yüzden Büyük sayılmadı |
| Panelin önerisi | `affected-areas` "Büyük, Hepsi" diyor; nedeni iOS/Android ayar dosyalarının değişmesi. O dosyalardaki fark yalnız sürüm numarası, bu yüzden öneri uygulanmadı |
| Otomatik | Önce smoke; ardından `auth/continue-as-guest.yaml` (misafir ana sayfası açılıyor). Ana sayfanın başka otomatik testi henüz yok |
| Elle | 10 senaryo (P0 0, P1 10, P2 0), 0 düzeltme onayı, 3 yeni taslak |

### 6.2 Otomatik testler (Maestro)

- `auth/continue-as-guest.yaml`: misafir girişinden sonra ana sayfa sekmeleriyle açılıyor; "Yakınımdakiler" bölümünün yeni yapısı sayfayı bozmamalı.
- Yazılması önerilen akış: `maestro/flows/home/nearby-location-denied.yaml` (TC-ANASAYFA-018). Misafir girişi, "Yakınımdakiler"e kaydırma, "Konumu aç", sistem izninde "İzin verme", "Konum izni gerekli" penceresinin metinleri, "İptal" ile kapanması. `android-only` etiketi ve "Konumu aç"tan sonra `dismiss-location-settings.yaml`. Panelden "Otomasyona ekle" ile `/automate-case TC-ANASAYFA-018`.

### 6.3 Manuel senaryolar

| Kimlik | Başlık | Öncelik | Neden |
|---|---|---|---|
| TC-ANASAYFA-018 | Yakınımdakiler: konum izni reddedilince "Konum izni gerekli" penceresi | P1 | Yeni (taslak): bu sürümün ana değişikliği |
| TC-ANASAYFA-019 | Yakınımdakiler: Ayarlar'dan izin verip uygulamaya dönünce konum alınır | P1 | Yeni (taslak): "Ayarları Aç" ve dönüşte yeniden deneme |
| TC-ANASAYFA-020 | Yakınımdakiler: cihazın konumu kapalıyken "Konumun alınamadı" penceresi | P1 | Yeni (taslak): kapalı konum servisi dalı, 5 saniye riski |
| TC-ANASAYFA-008 | Yakınımdakiler: konum izni ve kategori çipleri | P1 | İzin verilen dal aynı `requestAccess` içinden geçiyor; artık izinden sonra konum servisi de denetleniyor. Beklenen sonuç değişmedi |
| TC-ANASAYFA-004 | Hızlı erişim: "Acil durum" penceresi | P1 | Acil durum penceresinin konum izni ortak, yeniden yazılan fonksiyonu kullanıyor |
| TC-ANASAYFA-001 | Misafirin ana sayfası: ilk görünüm | P1 | "Yakınımdakiler" bölümü yeniden sarıldı; bölüm sırası ve boşluklar |
| TC-ANASAYFA-002 | Arama kutusundan arama ekranına geçiş | P1 | Değişen alanın P1'i (Orta plan) |
| TC-ANASAYFA-006 | Misafirde "Mesajlar" kısayolu giriş penceresini açar | P1 | Değişen alanın P1'i (Orta plan) |
| TC-ANASAYFA-007 | "Teklif al": "Nasıl çalışır?" ve "Ücretsiz teklif al" | P1 | Değişen alanın P1'i; teklif formunun "Yakınımda" kartı ortak izin fonksiyonunu kullanıyor |
| TC-ANASAYFA-016 | Hastanın ana sayfası: kimlik çipi, bildirimler ve "Senin için" | P1 | Değişen alanın P1'i (Orta plan) |

Hiçbir senaryonun beklenen sonucu değişen bir metne dayanmıyor; bu sürümde yalnız metin eklendi.

### 6.4 Düzeltme onayları

Yok. Bu sürümde düzeldiği söylenen kayıtlı bir hata yok.

### 6.5 Yeni senaryo taslakları

| Kimlik | Başlık | Dosya |
|---|---|---|
| TC-ANASAYFA-018 | Yakınımdakiler: konum izni reddedilince "Konum izni gerekli" penceresi | `docs/test-cases/home.md` |
| TC-ANASAYFA-019 | Yakınımdakiler: Ayarlar'dan izin verip uygulamaya dönünce konum alınır | `docs/test-cases/home.md` |
| TC-ANASAYFA-020 | Yakınımdakiler: cihazın konumu kapalıyken "Konumun alınamadı" penceresi | `docs/test-cases/home.md` |

Taslaklar `docs/test-cases/` içindeki alan dosyasına "Durum: Taslak" satırıyla yazıldı; ilk koşuda gözden geçirilir. Üçü de `1.6.6 (40) ve sonrası (219c80d0)` sürüm etiketi taşıyor: 1.6.5 paketinin planlarında "Bu pakette yok" görünürler.

### 6.6 Elle keşif testi

**Kart 1: Konum izni isteyen diğer yerler (20 dk).** Hedef: ortak izin fonksiyonunun yeniden yazılması bir şeyi bozdu mu. Başlangıç: temiz kurulum, misafir. Denenecekler: (a) Ana sayfa > "Acil durum": izin satırından izni ver, en yakın hastane ve eczane gelsin; arama düğmesine dokunmayın. (b) "Ücretsiz teklif al" > yer adımında "Yakınımda" kartı: izni reddedin, kartın Ayarlar bağlantısı açılsın. (c) Arama sonuçlarında sıralamayı "En yakın" yapın: izin istensin, verince sonuçlar yakına göre dizilsin. Dikkat: bu üç yerde yeni "Konum izni gerekli" penceresi çıkmamalı, o yalnız ana sayfaya ait.

**Kart 2: Yeni pencerenin kenarları (20 dk).** Hedef: pencere yanlış zamanda çıkıyor ya da takılıyor mu. Başlangıç: ana sayfa, "Yakınımdakiler". Denenecekler: pencere açıkken uygulamayı arka plana alıp geri dönmek; "Ayarları Aç"tan sonra Ayarlar'da hiçbir şey yapmadan dönmek; uçak modunda "Konumu aç"; pencere açıkken aşağı çekip yenilemek; izin verilmiş ve konum açıkken "Konumu aç" satırı hâlâ görünüyorsa (konum zaman aşımı) ona dokunmak. Dikkat: pencere bir kez kapandıktan sonra kendiliğinden yeniden açılmamalı.

### 6.7 Gerçek cihazda

- TC-ANASAYFA-020'nin 4. adımı (konum yeni açıldığında ilk konumun 5 saniyede gelip gelmediği) gerçek telefonda anlamlıdır; emülatörün konumu hemen gelir.
- Elde Xiaomi/HyperOS ya da Google Play hizmeti olmayan bir telefon varsa TC-ANASAYFA-018 ve 020 orada da denenmeli.
- Android'de Google'ın "Konum doğruluğu" penceresinde "Etkinleştir"e test sırasında dokunulmaz (`maestro/subflows/dismiss-location-settings.yaml`); bu yüzden o pencereden konumu açan dal bu planda denenmiyor.

### 6.8 Sunucu ve yapılandırma hazırlığı

- API: `scripts/api-readiness.sh 219c80d0` (`reports/2026-11-02_1053-api-readiness/summary.md`): 157 uç, canlıda eksik 0, testte eksik 0. İki sunucuda da olmayan 7 uç (ör. `/community/stories/`, `/user/me/image/`) bu farkla gelmedi, eski durum; sürümü durdurmaz. Bu sürüm yeni bir uç çağırmıyor.
- OTA: `runtimeVersion` (`app.json`) ve `EXUpdatesRuntimeVersion` (`ios/MediFinder/Supporting/Expo.plist`) 1.6.5 → 1.6.6 oldu; Android'deki `expo_runtime_version` da aynı. Bu değişiklikler 1.6.5 kurulumlarına OTA ile ulaşmamıştır; kullanıcılar mağaza güncellemesiyle alır.
- İzinler: yeni izin yok. `NSLocationWhenInUseUsageDescription` ve Android konum izinleri aynı.

## 7. Geliştiriciye sorular

1. İzin verildikten ve konum servisi açıldıktan hemen sonraki tek deneme 5 saniye sınırlı ve yeniden denemesiz. Konum yeni açıldığında "Konumun alınamadı" penceresinin gereksiz çıkması bilinçli bir kabul mü?
2. iOS'ta Konum Servisleri tamamen kapalıyken izin isteği hangi sonucu dönüyor? "Konum izni gerekli" mi, "Konumun alınamadı" mı çıkması bekleniyor?
3. iOS'ta kullanıcı sistemin isteminde "İzin Verme"yi seçer seçmez "Konum izni gerekli" penceresinin çıkması istenen davranış mı?

## 8. Bilinmeyenler ve kapsam dışı

- Sunucu değişiklikleri, uzaktan ayarlar ve feature flag'ler mobil kodda görünmez; "Yakınımdakiler" kartlarının içeriği sunucudan gelir.
- Xiaomi/HyperOS gibi üretici arayüzlerinin izin davranışı koddan çıkarılamaz; yalnız cihazda görülür.
- Google'ın konum penceresinin onaylanan dalı test politikası gereği denenmiyor.
- Bu plan tek commit'i kapsar; uygulamanın yerel kopyası 2026-11-02 10:32'de güncellendi ve `git fetch` başarılı oldu.
