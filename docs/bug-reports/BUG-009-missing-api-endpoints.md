# BUG-009: Uygulamanın çağırdığı 7 API ucu test ve canlı sunucuda yok

| | |
|---|---|
| Önem | Yüksek |
| Öncelik | Bu sürümde |
| Paket | 1.6.5 (19), commit `9992edf8` |
| Ortam | Test (apiv3) ve Canlı (api) |
| Cihaz | — |
| Dil ve hesap | — |
| Sıklık | Her seferinde (2026-10-27) |
| İlgili test | `scripts/api-readiness.sh` (panelde "Sunucu" kutucuğu) |

## Adımlar

1. Panelde "Sunucu" kutucuğunu çalıştır ya da Terminal'de `scripts/api-readiness.sh`.
2. Raporda "İki sunucuda da olmayan uçlar" bölümüne bak.

## Beklenen

Uygulamanın çağırdığı her uç sunucuda olmalı; kullanılmayan çağrılar koddan kaldırılmalı.

## Gerçekleşen

Şu uçlar iki sunucuda da 404 dönüyor: `/community/stories/`, `/community/stories/me/`, `/user/appointments/`, `/user/me/image/` (POST, profil fotoğrafı yükleme), `/user/community/actions/v2/`, `/practitioner/`, `/provider/`. Ayrıca kimlikli 5 yol belirsiz ve `/atlas/articles` sonundaki `/` olmadan çağrılıp yönlendiriliyor.

## Kanıt

- `reports/2026-10-27_0913-api-readiness/summary.md` (yerel)
- Uygulamanın kendi ağ istekleri: misafir Topluluk sekmesini her açtığında 3 istek 404 dönüyor (panel → Regresyon → "Topluluk filtreleri…" testi → Ağ istekleri). Bu, hikâyeler ucunun yokluğunun uygulamada da yaşandığını gösteriyor.

## Notlar

Uç başına token'sız OPTIONS isteği gönderildi; ucun kodu çalışmaz, veri yazılmaz. Etkisi test hesabıyla doğrulanmalı: profil fotoğrafı yükleniyor mu, hikâyeler ve randevular görünüyor mu?
