# BUG-015: Çeviri kusurları: Almanca hitap karışık, bazı metinler İngilizce kalmış

| | |
|---|---|
| Önem | Düşük |
| Öncelik | Uygun bir zamanda |
| Paket | 1.6.5 (19), commit `9992edf8` |
| Ortam | Test (apiv3) |
| Cihaz | Simülatör "MF QA iPhone 17" (iOS 26.3) |
| Dil ve hesap | Almanca, Arapça |
| Sıklık | Her seferinde |
| İlgili test | Dil turu (`scripts/language-tour.sh`) |

## Adımlar

1. Panelde "Dil turu"nu çalıştır ya da uygulamayı ilgili dilde aç.
2. Aşağıdaki metinlere bak.

## Beklenen

Her dil tek bir hitap biçimi kullanmalı ve bütün metinler çevrilmiş olmalı.

## Gerçekleşen

Almanca karşılama alt başlığı resmi "Sie" ile samimi "dich"i karıştırıyor ("Finden Sie …", "… wohin das Leben dich auch führt"). Teklif formundaki "hesabımı oluştur" onay metni Arapça ve Almancada İngilizce kalmış. İzleme izni (ATT) penceresinin metni çevrilmemiş.

## Kanıt

- Dil turu ekran görüntüleri; `src/i18n/de.json`, `src/i18n/ar.json`

## Notlar

Küçük metin kusurları tek kayıtta toplandı; ekip isterse ayrı kayıtlara bölünebilir.
