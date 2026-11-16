# Hata kaydı: Kullanıcı adı 50 karakterle sınırlı ama uyarı "en fazla 150 karakter" diyor

| | |
|---|---|
| Önem | Düşük |
| Öncelik | Sonraki sürümde |
| Paket | 1.6.5 (242), commit `956a6bac` |
| Ortam | Test (apiv3) |
| Cihaz | Emülatör "MF_QA_Pixel" (Pixel 7, Android 16) |
| Dil ve hesap | Türkçe; misafir |
| Sıklık | Her seferinde |
| İlgili test | `maestro/flows/auth/signin-username-too-long.yaml` (`known-bug`), `TC-GIRIS-007` |
| Linear | — |

## Adımlar

1. Uygulamayı aç, karşılama ekranında "Giriş / Kayıt"a dokun.
2. "E-posta veya kullanıcı adı" alanına 51 karakterlik bir kullanıcı adı yaz (ör. 51 tane `a`).
3. "Giriş Yap"a dokun.

## Beklenen

Kimlik reddedilir ve uyarı uygulanan sınırı söyler: "Kullanıcı adı en fazla 50 karakter olmalıdır." Sınır uygulamanın tek kaynağında 50'dir (`src/constants/username.ts`: `USERNAME_MAX_LENGTH = 50`).

## Gerçekleşen

Kimlik doğru şekilde reddedilir, ama uyarı "Kullanıcı adı en fazla 150 karakter olmalıdır." der. Kullanıcı 51–150 karakter arası bir adın geçerli olduğunu sanar. İngilizce arayüzde de aynı: "Username must be at most 150 characters."

## Kanıt

- Ekran görüntüsü: `reports/2026-10-29_0211-test-known-bug/artifacts/2026-10-29_021125/Elli karakterden uzun kullanıcı adı doğru sınırla reddediliyor/screenshots/`
- Maestro raporu: `reports/2026-10-29_0211-test-known-bug/report.html` ("1/1 hata hâlâ var")
- Kod: `src/app/utils/validations/login.zod.ts:40-42` sınırı `USERNAME_MAX_LENGTH` (50) ile uygular ve varsayılan metne de bu sayıyı koyar; ama çeviri dosyasındaki metin sayıyı sabit yazar: `screens.AuthNavigator.SignIn.validation.usernameLong` = "Kullanıcı adı en fazla 150 karakter olmalıdır." (`src/i18n/tr.json`; `en.json`'da da 150).

## Notlar

- Kök neden: sınır 150'den 50'ye indirildiğinde (`src/constants/username.ts`'teki açıklama) çeviri metinleri güncellenmemiş. Metinler sayıyı `{{max}}` gibi bir değişkenle alırsa bir daha ayrışmaz.
- Aynı sabit "150" kayıt ve profil tamamlama formlarının metinlerinde de var (`Register.validation.usernameMax`, `CompleteRegistration.validation.usernameMax`); orada görünüp görünmediği doğrulanmalı (kod gerekir, `TC-GIRIS-110`).
- İlk bulan: `qa-automation` LGN-007 (2026-10-27, İngilizce arayüz); Türkçe arayüzde 2026-10-29'da görüldü.
- Düzelince `signin-username-too-long.yaml` geçer: etiketi `known-bug`'dan `regression`'a çevrilir.
