# Hata kaydı: Tür çipiyle sonuç sıfırlanınca boş ekran "Yazımı kontrol et" diyor, "Filtreleri kaldır" çıkmıyor

| | |
|---|---|
| Önem | Orta |
| Öncelik | Bu sürümde |
| Paket | 1.6.7 (253), commit `a20f0b63` (emülatör); Play 1.6.7 (253) (telefon) |
| Ortam | Test (apiv3) |
| Cihaz | Emülatör "MF_QA_Pixel" (Android 16); Samsung SM-A176U1 |
| Dil ve hesap | Türkçe; misafir (emülatör), hasta hesabı (telefon) |
| Sıklık | Her seferinde |
| İlgili test | — |
| Linear | [MF-5857](https://linear.app/lokalde/issue/MF-5857) |

## Adımlar

1. Keşfet'te "kardi" ara, "tüm sonuçları gör"e dokun.
2. "Kurumlar · 11" sekmesine geç (sonuçların hepsi klinik).
3. Tür çiplerinden "Hastane"ye dokun.

## Beklenen

Sonucu sıfırlayan bir filtre olduğu için boş ekran "Bu filtrelerle sonuç bulunamadı" der ve "Filtreleri kaldır" seçeneğini gösterir (Figma "S04f · Sonuçlar · sonuç yok", 2434:31036).

## Gerçekleşen

Boş ekran "Sonuç bulunamadı · Yazımı kontrol et ya da daha genel bir terim dene" diyor; yalnız "Asistana sor" var, "Filtreleri kaldır" yok. Sorun yazımda değil, filtrede.

## Kanıt

- `reports/2026-11-11_explore-redesign-a20f0b63/04-tur-filtresi-bos-durum.png`
- Telefon: `reports/2026-11-11_explore-redesign-a20f0b63/telefon/04-tur-filtresi-bos-durum.png`

## Notlar

Kod: `src/app/screens/search/results/utils/resultsParams.ts` `countActiveFilters` yalnız Filtreler sheet'indeki filtreleri ve hizmetleri sayıyor; Tür, Uzmanlık ve Konum çiplerini saymıyor. `NoResultsState` "filtreli" görünümü bu sayıya göre seçiyor. Uzmanlık ya da Konum çipiyle sıfırlanan sonuçta da aynı olması beklenir.

2026-11-11: Play 1.6.7 (256) ile Samsung SM-A176U1’de tekrar denendi, hata devam ediyor (`reports/2026-11-11_explore-redesign-a20f0b63/telefon-256/`).
