# Hata kaydı: Yanlış yazılan aramada ("kardyoloji") "Bunu mu demek istediniz?" önerisi çıkmıyor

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
| Linear | [MF-5858](https://linear.app/lokalde/issue/MF-5858) |

## Adımlar

1. Keşfet'te arama kutusuna dokun.
2. "kardyoloji" yaz.

## Beklenen

"Bunu mu demek istediniz? kardiyoloji" kartı çıkar (Figma "S03c · Yazarken · eşleşme yok + öneri", 2434:30521; tasarımın örneği de "kardyoloji").

## Gerçekleşen

Kart çıkmıyor. Öneri satırı da yok; yalnız bulanık eşleşen doktor ve kurumlar listeleniyor, aralarında alakasız bir "Radyoloji" doktoru da var.

## Kanıt

- `reports/2026-11-11_explore-redesign-a20f0b63/06-bunu-mu-demek-istediniz-yok.png`
- Telefon: `reports/2026-11-11_explore-redesign-a20f0b63/telefon/06-bunu-mu-demek-istediniz-yok.png`

## Notlar

Kod: `src/app/screens/search/explore/hooks/useExploreSearch.ts` `didYouMean` yalnız `isEmpty` iken (hiç öneri ve hiç kayıt eşleşmesi yokken) hesaplanıyor. Backend yanlış yazılmış sorguya da bulanık kayıt döndürdüğü için kart hiç görünmüyor. Backend ucu ayrı işte: MF-5835.

2026-11-11: Play 1.6.7 (256) ile Samsung SM-A176U1’de tekrar denendi, hata devam ediyor (`reports/2026-11-11_explore-redesign-a20f0b63/telefon-256/`).
