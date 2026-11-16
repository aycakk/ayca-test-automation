# Hata kaydı: "Konum Doğruluğu" kapalıyken Google'ın konum penceresi sonsuz döngüde açılıyor, ana sayfa kullanılamıyor

| | |
|---|---|
| Önem | Yüksek |
| Öncelik | Bu sürümde |
| Paket | Play 1.6.7 (256), commit `a93674e7` |
| Ortam | Test (apiv3) |
| Cihaz | Emülatör SW_QA_Redesign (Android, Google Play hizmetli imaj) |
| Dil ve hesap | Türkçe; giriş yapılmamış |
| Sıklık | Her seferinde (5/5) |
| İlgili test | `TC-ANASAYFA-*` (Yakınımdakiler), `TC-ACIL-*` |
| Linear | — |

## Ön koşul

Uygulamanın konum izni verilmiş, cihaz konumu açık, Google "Konum Doğruluğu" kapalı.

## Adımlar

1. Uygulamayı aç (ana sayfa, "Yakınımdakiler" bölümü yüklenir).
2. Açılan "Daha iyi bir deneyim için cihazınızın, Konum Doğruluğu'nu kullanması gerekiyor" penceresinde "Hayır, teşekkürler"e bas.

## Beklenen

Pencere kapanır; uygulama konumsuz devam eder ("konumu aç" satırı). Pencere en fazla kullanıcı bir işlem başlatınca tekrar sorulur.

## Gerçekleşen

- Pencere 4 saniye içinde yeniden açılıyor; 5 denemenin 5'inde de geri geldi. Günlükte 25 saniyede 5 kez `LocationSettingsCheckerActivity` açılışı var.
- Uygulamanın hiçbir yerine dokunulamıyor; kullanıcı ya "Etkinleştir" demek zorunda ya da uygulamayı kapatmak. Yeniden açınca döngü yeniden başlıyor.

## Kanıt

- Video: `reports/manual/2026-11-13-edge/emulator/E11-konum-dongusu.mp4` (5 kez "Hayır", her seferinde pencere geri geliyor)
- Ekran görüntüsü: `reports/manual/2026-11-13-edge/emulator/E11a-konum-penceresi.png`

## Notlar

- Kod (256, `a93674e7`): `src/hooks/useNearbyCoords.ts` konum yokken uygulama her öne geldiğinde konumu yeniden istiyor (`useAppForegroundEffect` → `refetch`). Konum isteği (`expo-location getCurrentPositionAsync`) Android'de Google'ın ayar penceresini açıyor; pencere kapanınca uygulama yeniden öne geliyor ve istek tekrarlanıyor. Döngü buradan çıkıyor.
- Bu mantık 250'de de vardı (o zaman yalnız ana sayfada). 256'da kanca ortak yere taşındı (`a20f0b63`) ve artık Keşfet "Yakınındaki kurumlar" ile arama sonuçları da kullanıyor; döngünün çıktığı ekran sayısı arttı.
- Gerçek telefonda "Konum Doğruluğu" kapatılarak doğrulanmalı (bu cihazda açık olduğu için görülmedi). Daha önce bu emülatörde yaklaşık 17 akışın "Konum Doğruluğu" penceresiyle bozulmasının nedeni de büyük olasılıkla bu.
