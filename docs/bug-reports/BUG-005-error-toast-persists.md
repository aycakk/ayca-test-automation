# BUG-005: Hatalı girişten sonra hata bildirimi sonraki ekranda da kalıp başlığı örtüyor

| | |
|---|---|
| Önem | Düşük |
| Öncelik | Uygun bir zamanda |
| Paket | 1.6.5 (19), commit `9992edf8` |
| Ortam | Test (apiv3) |
| Cihaz | Simülatör "MF QA iPhone 17" (iOS 26.3) |
| Dil ve hesap | Türkçe; oturumsuz |
| Sıklık | Görüldü; sıklığı denenmedi |
| İlgili test | `maestro/flows/regression/signin-wrong-password.yaml` (bildirimin çıktığını kontrol eder) |

## Adımlar

1. Giriş ekranında `kimseyok@example.com` adresi ve `x` şifresiyle "Giriş Yap"a dokun.
2. Hata bildirimi ekrandayken "Şifreni mi unuttun?"a dokun.

## Beklenen

Bildirim giriş ekranında kalmalı ya da ekran değişince kapanmalı.

## Gerçekleşen

Bildirim "Şifremi unuttum" ekranında da görünüyor ve başlığın üstüne biniyor.

## Kanıt

- Keşif sırasında görüldü (simülatör, 2026-10-27)
