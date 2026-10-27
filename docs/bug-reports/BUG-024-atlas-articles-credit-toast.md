# BUG-024: İşletmem'de "Atlas Makaleleri"ne dokununca "Kredi satın alma çok yakında" yazıyor

| | |
|---|---|
| Önem | Düşük |
| Öncelik | Uygun bir zamanda |
| Paket | 1.6.5 (19), commit `9992edf8` |
| Ortam | Test (apiv3) |
| Cihaz | Simülatör "MF QA iPhone 17" (iOS 26.3) |
| Dil ve hesap | Türkçe; hekim (onaylı, Free plan) |
| Sıklık | Her seferinde |
| İlgili test | `TC-ROL-003` |

## Adımlar

1. Onaylı hekim hesabıyla gir → Sen → "İşletmem".
2. "Gelişmiş özellikler"de "Atlas Makaleleri" satırına dokun.

## Beklenen

Atlas makaleleriyle ilgili bir ekran ya da bilgi açılmalı. Özellik hazır değilse mesaj Atlas'tan söz etmeli.

## Gerçekleşen

Altta "Kredi satın alma çok yakında – Bu özellik kısa süre içinde hizmetinizde olacak." bildirimi çıkıyor. Satırda "Pro" rozeti ve dışarı açılan bağlantı işareti var, ama hiçbir şey açılmıyor.

## Kanıt

- Ekran görüntüsü: `reports/manual/2026-10-27-pro-applications/bug-024-atlas-kredi-mesaji.png` (yerel)

## Notlar

Kod: `src/app/screens/you/business/index.tsx`, `showComingSoon` Atlas satırı için kredi metinlerini (`screens.business.credit.comingSoonTitle` ve `comingSoonBody`) kullanıyor. Koddaki not: "atlasArticles hedefi netleşince bağlanacak".
