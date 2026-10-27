# BUG-002: Geçersiz ya da süresi dolmuş ekip daveti bağlantısı, kullanıcıyı çıkışı olmayan bir ekranda bırakıyor

| | |
|---|---|
| Önem | Orta |
| Öncelik | Sonraki sürümde |
| Paket | 1.6.5 (19), commit `9992edf8` |
| Ortam | Test (apiv3) |
| Cihaz | Simülatör "MF QA iPhone 17" (iOS 26.3) |
| Dil ve hesap | Türkçe; misafir |
| Sıklık | Her seferinde |
| İlgili test | `maestro/flows/regression/deeplink-team-invite-invalid.yaml` (uyarıyı kontrol eder, çıkış yolunu kontrol etmez) |

## Adımlar

1. Misafir olarak ana sayfaya gir.
2. `medifinder://team-invite/gecersiz` bağlantısını aç, "Aç"a dokun.

## Beklenen

Hata mesajının altında bir çıkış olmalı: geçerli davetteki gibi "Şimdi değil" ya da "Ana sayfaya git" düğmesi, ya da başlıkta geri ve kapat düğmesi.

## Gerçekleşen

Ekranda yalnızca "Ekip daveti" başlığı ve "Bu davet linki geçerli değil." yazısı var; düğme de başlık çubuğu da yok.

## Kanıt

- Panel → Geçmiş → regresyon → "Geçersiz ekip daveti bağlantısı uyarı gösteriyor" ekran görüntüsü

## Notlar

`TeamInviteJoinScreen` başlık çubuğunu kapatıyor (`headerShown: false`). Hata görünümü (`QueryStateView`) `onRetry` almadığı için düğmesiz; "Şimdi değil" düğmesi yalnızca davet geçerliyken çiziliyor. Süresi dolmuş ya da iptal edilmiş davette de aynı görünüm kullanılıyor. Ekranın sol kenarından kaydırarak geri dönülüp dönülemediği denenmedi.
