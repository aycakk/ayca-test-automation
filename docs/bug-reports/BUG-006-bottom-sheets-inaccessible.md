# BUG-006: Alttan açılan pencerelerin içeriği VoiceOver'a kapalı: giriş, teklif ve acil durum pencereleri kullanılamıyor

| | |
|---|---|
| Önem | Yüksek |
| Öncelik | Sonraki sürümde |
| Paket | 1.6.5 (19), commit `9992edf8` |
| Ortam | Test (apiv3) |
| Cihaz | Simülatör "MF QA iPhone 17" (iOS 26.3); VoiceOver ile gerçek cihazda doğrulanmalı |
| Dil ve hesap | Türkçe; misafir |
| Sıklık | Her seferinde |
| İlgili test | `maestro/flows/auth/guest-auth-guard.yaml` (yalnızca pencerenin açıldığını görebiliyor) |

## Adımlar

1. iPhone'da VoiceOver'ı aç (Ayarlar → Erişilebilirlik → VoiceOver).
2. Misafir olarak "Sen" sekmesine dokun.
3. Açılan giriş penceresinde parmağını kaydırarak öğeleri dinle.

## Beklenen

Başlık, e-posta ve şifre alanları, düğmeler tek tek okunmalı ve seçilebilmeli.

## Gerçekleşen

Ekran okuyucu pencerenin tamamını tek öğe olarak "Bottom Sheet" diye okuyor; alanlara ve düğmelere ulaşılamıyor. "Ücretsiz teklif al" formu ve acil durum (112) penceresi de aynı.

Profesyonel sayfa başvurusunda da aynı (2026-10-27): ülke ve şehir seçimi, uzmanlık türü, profesyonel unvan, ana uzmanlık ve e-posta doğrulama kodu pencereleri. Ekran okuyucu kullanan bir hekim ya da kurum başvuruyu tamamlayamaz. Hesabım ve "Profil değiştir" pencereleri de aynı.

## Kanıt

- Simülatörde erişilebilirlik ağacında pencere için yalnızca `Bottom sheet backdrop`, `Bottom sheet handle` ve `Bottom Sheet` var

## Notlar

`@gorhom/bottom-sheet` varsayılan olarak `accessible={true}` geliyor ve uygulama bunu hiçbir yerde değiştirmiyor (55 dosya). Önerilen düzeltme ve ayrıntı: `docs/testid-request.md` bölüm 1. Aynı düzeltme bu pencerelerin otomatik testini de mümkün kılar.
