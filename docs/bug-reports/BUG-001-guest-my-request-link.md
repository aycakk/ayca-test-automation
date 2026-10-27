# BUG-001: Misafir, "Talebim" bağlantısını açınca boş bir ekran görüyor

| | |
|---|---|
| Önem | Orta |
| Öncelik | Sonraki sürümde |
| Paket | 1.6.5 (19), commit `9992edf8` |
| Ortam | Test (apiv3) |
| Cihaz | Simülatör "MF QA iPhone 17" (iOS 26.3) |
| Dil ve hesap | Türkçe; misafir |
| Sıklık | Her seferinde |
| İlgili test | `maestro/flows/known-bugs/deeplink-my-request-guest.yaml` |

## Adımlar

1. Uygulamayı ilk kez aç, bildirim iznini ver.
2. "Misafir olarak devam et"e dokun, ana sayfanın açılmasını bekle.
3. `medifinder://my-request/1` bağlantısını aç (Safari'den, bir nottan ya da bildirimden).
4. "“MediFinder” ile Açılsın mı?" sorusunda "Aç"a dokun.

## Beklenen

Uygulamanın öteki misafir korumalarında olduğu gibi giriş penceresi açılmalı ("Sen" sekmesi, gönderiye yorum yazma, "Takip et" böyle çalışıyor).

## Gerçekleşen

Yalnızca "Talebim" başlığı ve geri oku olan boş bir ekran açılıyor. Giriş istenmiyor; içerik ya da açıklama da yok.

## Kanıt

- Panel → "Bilinen hatalar" kutucuğu → son sonuç: hata anı ekran görüntüsü
- `reports/2026-10-27_1058-test-known-bug/` (yerel)

## Notlar

Talebim bağlantıları bildirimden ve e-postadan gelir; oturumu kapanmış bir kullanıcı da bu ekrana düşebilir (test hesabıyla doğrulanmalı). Otomatik test her gece çalışıyor; hata düzelince kendiliğinden geçer.
