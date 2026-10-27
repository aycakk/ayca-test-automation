# BUG-008: Teklif formundaki "KVKK Aydınlatma Metni" bağlantısı Kullanım Koşulları'nı açıyor

| | |
|---|---|
| Önem | Yüksek |
| Öncelik | Bu sürümde |
| Paket | 1.6.5 (19), commit `9992edf8` |
| Ortam | Test (apiv3) ve Canlı (api) |
| Cihaz | — (kod incelemesi; form içeriği otomatik testlere kapalı) |
| Dil ve hesap | Türkçe; misafir ve girişli |
| Sıklık | Her seferinde (koddan) |
| İlgili test | TC-TEKLIF senaryoları (`docs/test-cases/my-request-quote.md`) |

## Adımlar

1. Ana sayfada "Ücretsiz teklif al"a dokun.
2. Formu iletişim adımına kadar doldur.
3. Onay kutusunun yanındaki "KVKK Aydınlatma Metni" bağlantısına dokun.

## Beklenen

KVKK aydınlatma metni açılmalı.

## Gerçekleşen

Kullanım Koşulları açılıyor.

## Kanıt

- `src/app/screens/quote/components/steps/ContactStep.tsx`: bağlantı `openLegal(SeoRouteKey.TermsOfService, …)` ile açılıyor
- `SeoRouteKey` içinde KVKK metni için bir anahtar yok (yalnızca `PrivacyPolicy`, `CookiePolicy`, `TermsOfService`)

## Notlar

Form telefon numarası gibi kişisel veri topluyor; kullanıcının onayladığı metnin gerçekten aydınlatma metni olması yasal açıdan önemli. Formun içeriği erişilebilirlik ağacına kapalı olduğu için (BUG-006) otomatik testle denenemedi; elle doğrulanmalı.
