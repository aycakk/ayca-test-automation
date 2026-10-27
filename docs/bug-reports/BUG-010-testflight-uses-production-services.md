# BUG-010: TestFlight paketleri canlının analitik, bildirim ve Firebase projelerini kullanıyor

| | |
|---|---|
| Önem | Yüksek |
| Öncelik | Bu sürümde |
| Paket | 1.6.5 (19), commit `9992edf8` |
| Ortam | Test (apiv3) |
| Cihaz | TestFlight paketleri |
| Dil ve hesap | — |
| Sıklık | Her seferinde (yapılandırma) |
| İlgili test | — |

## Adımlar

1. mf-mobile reposunda `.env` (TestFlight) ile `.env.prod` (App Store) dosyalarını karşılaştır.

## Beklenen

Test paketleri ayrı test projelerine bağlanmalı ya da analitik ve bildirim test paketlerinde kapalı olmalı.

## Gerçekleşen

İki dosya yalnızca `API_URL` satırında ayrılıyor. TestFlight'taki test kullanımı canlı Mixpanel, AppsFlyer ve Firebase verisine karışıyor; test cihazları canlı OneSignal kitlesine kaydoluyor. Test için gönderilen bir bildirim gerçek kullanıcılara da gidebilir.

## Kanıt

- Dosyaların değerleri burada yazılmaz; karşılaştırma repoda yapılabilir

## Notlar

Simülatör paketlerimizde bu servisler kapatıldı (`scripts/build-ios-sim.sh`). TestFlight paketleri için ayrı bir OneSignal uygulaması ve test analitik projeleri gerekiyor.
