# Hata kaydı: Doktorlar sekmesinin ızgara görünümünde tek kalan son kart diğer kartlardan geniş görünüyor

| | |
|---|---|
| Önem | Düşük |
| Öncelik | Uygun bir zamanda |
| Paket | 1.6.7 (253), commit `a20f0b63` (emülatör); Play 1.6.7 (253) (telefon) |
| Ortam | Test (apiv3) |
| Cihaz | Emülatör "MF_QA_Pixel" (Android 16); Samsung SM-A176U1 |
| Dil ve hesap | Türkçe; misafir (emülatör), hasta hesabı (telefon) |
| Sıklık | Her seferinde (sonuç sayısı tek olduğunda) |
| İlgili test | — |
| Linear | [MF-5856](https://linear.app/lokalde/issue/MF-5856) |

## Adımlar

1. Keşfet'te "kardi" ara, "tüm sonuçları gör"e dokun.
2. "Doktorlar · 25" sekmesine geç, ızgara görünümünü seç.
3. Listenin sonuna kaydır.

## Beklenen

Son satırda tek kalan kart da diğer kartlarla aynı genişlikte, sol sütunda durur (Figma "S04b · Sonuçlar · Doktorlar", 2434:30714: iki eşit sütun).

## Gerçekleşen

Tek kalan son kart diğer kartlardan geniş çiziliyor ve sütunlar arasındaki boşluğa taşıyor.

## Kanıt

- `reports/2026-11-11_explore-redesign-a20f0b63/03-izgara-son-kart-genis.png`
- Telefon: `reports/2026-11-11_explore-redesign-a20f0b63/telefon/03-izgara-son-kart-genis.png`

## Notlar

Sonuç sayısı çift olunca görünmüyor.

2026-11-11: Play 1.6.7 (256) ile Samsung SM-A176U1’de tekrar denendi, hata devam ediyor (`reports/2026-11-11_explore-redesign-a20f0b63/telefon-256/`).
