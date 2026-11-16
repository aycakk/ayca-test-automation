# Hata kaydı: Arama sonuçlarındaki doktor kartlarında kaydet (yer imi) ikonu yok

| | |
|---|---|
| Önem | Orta |
| Öncelik | Sonraki sürümde |
| Paket | 1.6.7 (253), commit `a20f0b63` (emülatör); Play 1.6.7 (253) (telefon) |
| Ortam | Test (apiv3) |
| Cihaz | Emülatör "MF_QA_Pixel" (Android 16); Samsung SM-A176U1 |
| Dil ve hesap | Türkçe; misafir (emülatör), hasta hesabı (telefon) |
| Sıklık | Her seferinde |
| İlgili test | — |
| Linear | [MF-5859](https://linear.app/lokalde/issue/MF-5859) |

## Adımlar

1. Keşfet'te "kardi" ara, "tüm sonuçları gör"e dokun.
2. "Tümü" ve "Doktorlar" sekmelerindeki doktor kartlarına bak.

## Beklenen

Doktor kartının sağ üstünde kaydet (yer imi) ikonu bulunur, dokununca doktor kaydedilir (Figma "S04 · Sonuçlar · Tümü" 2434:30573 ve "S04e · filtre uygulanmış" 2434:30942).

## Gerçekleşen

Kartlarda kaydet ikonu yok; sonuç ekranından doktor kaydedilemiyor.

## Kanıt

- `reports/2026-11-11_explore-redesign-a20f0b63/07-doktor-karti-kaydet-yok.png`
- Figma: `reports/2026-11-11_explore-redesign-a20f0b63/figma-S04.png`

## Notlar

Yeni arama ekranlarının kodunda (`src/app/screens/search`) kaydetme yok. Redesign planına göre kaydetme ucu (`POST/DELETE /social/bookmarks/`) var; yalnız sonuçta dolu/boş durumu için `is_bookmarked` eksik (MF-5837).

2026-11-11: Play 1.6.7 (256) ile Samsung SM-A176U1’de tekrar denendi, hata devam ediyor (`reports/2026-11-11_explore-redesign-a20f0b63/telefon-256/`).
