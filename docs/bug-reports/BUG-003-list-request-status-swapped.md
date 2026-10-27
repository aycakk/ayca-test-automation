# BUG-003: Liste talebinde "Reddedildi" ile "Tamamlandı" durumları ters gösteriliyor

| | |
|---|---|
| Önem | Yüksek |
| Öncelik | Bu sürümde |
| Paket | 1.6.5 (19), commit `9992edf8` |
| Ortam | Test (apiv3) |
| Cihaz | — (kod incelemesi; test hesabı olmadan cihazda denenemedi) |
| Dil ve hesap | Türkçe; hekim |
| Sıklık | Her seferinde (koddan) |
| İlgili test | TC-LISTE-009 |

## Adımlar

1. Hekim hesabıyla Liste satışı → "Firmaya özel liste iste" ile bir talep gönder.
2. Talebi yönetim panelinden reddettir.
3. Talep listesinde ve detayında durumu oku.
4. Başka bir talebi tamamlat ve onun durumunu oku.

## Beklenen

Reddedilen talep "Reddedildi / Bu talep kabul edilmedi.", tamamlanan talep "Tamamlandı / Sıranız aktif." göstermeli.

## Gerçekleşen

Çeviri dosyasında `screens.listSales.requests.status.rejected` "Tamamlandı" (açıklaması "Sıranız aktif."), `completed` ise "Reddedildi" ("Bu talep kabul edilmedi."). Bu yüzden reddedilen talep tamamlanmış görünür.

## Kanıt

- `src/i18n/tr.json`: `screens.listSales.requests.status` ve `statusHint`

## Notlar

Terslik bütün dillerde aynı: İngilizcede de `rejected` "Completed", `completed` "Declined". Ya çeviri anahtarları ters bağlandı ya da sunucu durumları ters gönderiyor ve çeviri bunu telafi ediyor. Hangisi olduğu geliştiriciye sorulmalı.
