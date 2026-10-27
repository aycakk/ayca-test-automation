# BUG-017: Mixpanel anahtarı boşsa uygulama açılışta çöküyor

| | |
|---|---|
| Önem | Düşük |
| Öncelik | Uygun bir zamanda |
| Paket | 1.6.5 (19), commit `9992edf8` |
| Ortam | Test (apiv3) |
| Cihaz | Simülatör "MF QA iPhone 17" (iOS 26.3), Mixpanel anahtarı boş bir test paketi |
| Dil ve hesap | — |
| Sıklık | Her seferinde |
| İlgili test | — |

## Adımlar

1. `MIXPANEL_PROJECT_TOKEN` boş bir ortam dosyasıyla paket derle.
2. Uygulamayı aç.

## Beklenen

Anahtar yoksa analitik sessizce kapanmalı (AppsFlyer'da anahtar boşsa böyle oluyor).

## Gerçekleşen

Uygulama açılışta "token is not a valid string" hatasıyla çöküyor.

## Kanıt

- Simülatör, 2026-10-27

## Notlar

Uygulamanın boş anahtar kontrolü `init` içinde, ama `new Mixpanel(…)` modül yüklenirken hata fırlatıyor. Mağaza paketlerini etkilemez; anahtarı olmayan her geliştirme ve test paketini etkiler.
