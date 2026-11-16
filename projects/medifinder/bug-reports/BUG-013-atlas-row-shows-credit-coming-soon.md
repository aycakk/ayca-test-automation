# Hata kaydı: İşletmem'de "Atlas Makaleleri"ne dokununca "Kredi satın alma çok yakında" bildirimi çıkıyor

| | |
|---|---|
| Önem | Düşük |
| Öncelik | Uygun bir zamanda |
| Paket | 1.6.6 (248), commit `9ad24e77` |
| Ortam | Test (apiv3) |
| Cihaz | Android emülatörü "MF_QA_Pixel" (Android 16) |
| Dil ve hesap | Türkçe; hekim (kurum yöneticisinde de aynı kod yolu) |
| Sıklık | Her seferinde |
| İlgili test | `TC-ROL-003` adım 4; `maestro/subflows/business-coming-soon-rows.yaml` (bildirimin yalnız alt metnini kontrol eder) |
| Linear | — |

## Adımlar

1. Hekim hesabıyla giriş yap.
2. "Sen" sekmesinde "İşletmem"e dokun.
3. Aşağı kaydır, "Gelişmiş özellikler"deki "Atlas Makaleleri" (Pro) satırına dokun.

## Beklenen

Atlas Makaleleri'nin henüz hazır olmadığını anlatan bir bildirim (ör. "Atlas Makaleleri çok yakında"). Kaynak: satırın kendisi Atlas makaleleriyle ilgili; kredi satın almayla ilgisi yok.

## Gerçekleşen

Alttan "Kredi satın alma çok yakında" başlıklı, "Bu özellik kısa süre içinde hizmetinizde olacak." metinli bilgi bildirimi çıkıyor. Kullanıcı Atlas'a değil kredi satın almaya dair bir mesaj görüyor.

## Kanıt

- Ekran görüntüsü: `reports/2026-11-06_0926-test-role-you-business-surfaces/` içinde `atlas-yakinda.png`.
- Rapor: `reports/2026-11-06_0926-test-role-you-business-surfaces/report.html`

## Notlar

- Koddan: `src/app/screens/you/business/index.tsx`, `showComingSoon` (`screens.business.credit.comingSoonTitle` ve `comingSoonBody`), `handleFeaturePress`'in `default` dalı. Atlas satırının (`atlasArticles`) kendi hedefi olmadığı için kredi metnini kullanan ortak bildirime düşüyor.
- Kod yolu kurum yöneticisinde de aynı; kurum hesabıyla cihazda henüz görülmedi (hesabın girişi bugün başarısız).
