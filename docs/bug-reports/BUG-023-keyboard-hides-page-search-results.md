# BUG-023: "Sayfanı bulalım"da klavye açıkken alt düğmeler arama sonuçlarını ve "Şimdi ekleyin." bağlantısını örtüyor

| | |
|---|---|
| Önem | Düşük |
| Öncelik | Uygun bir zamanda |
| Paket | 1.6.5 (19), commit `9992edf8` |
| Ortam | Test (apiv3) |
| Cihaz | Simülatör "MF QA iPhone 17" (iOS 26.3) |
| Dil ve hesap | Türkçe; hasta (profesyonel sayfa başvurusu) |
| Sıklık | Her seferinde |
| İlgili test | `TC-ROL-009` |

## Adımlar

1. Sen sekmesinde isminin yanındaki menüyü aç → "Profesyonel profil ekle".
2. "Profil/Kurum adı" alanına bir ad yaz; klavyeyi kapatma.

## Beklenen

Yazdıkça çıkan sonuçlar ve "Profil/kurumunuzu bulamadınız mı? Şimdi ekleyin." bağlantısı klavye açıkken de görünmeli.

## Gerçekleşen

"Önceki" ve "Devam et" düğmeleri klavyenin üstüne, alanın hemen altına çıkıyor. Sonuçları ve bağlantıyı örtüyor, alanın alt kenarını da kesiyor. Sonuçları görmek için önce klavyeyi kapatmak gerekiyor.

## Kanıt

- Ekran görüntüsü: `reports/manual/2026-10-27-pro-applications/bug-023-klavye-sonuclari-ortuyor.png` (yerel)
