# BUG-004: Kullanıcı adı 50 karakteri geçince hata metni "en fazla 150 karakter" diyor

| | |
|---|---|
| Önem | Düşük |
| Öncelik | Uygun bir zamanda |
| Paket | 1.6.5 (19), commit `9992edf8` |
| Ortam | Test (apiv3) |
| Cihaz | Simülatör "MF QA iPhone 17" (iOS 26.3) |
| Dil ve hesap | Türkçe; oturumsuz |
| Sıklık | Her seferinde |
| İlgili test | `maestro/flows/known-bugs/signin-username-length-message.yaml`, TC-GIRIS-002 |

## Adımlar

1. Karşılama ekranında "Giriş / Kayıt"a dokun.
2. "E-posta veya kullanıcı adı" alanına 51 karakterlik bir kullanıcı adı yaz (ör. 51 tane `a`).
3. Şifre alanına `x` yaz, "Giriş Yap"a dokun.

## Beklenen

"Kullanıcı adı en fazla 50 karakter olmalıdır."

## Gerçekleşen

"Kullanıcı adı en fazla 150 karakter olmalıdır." Sınır doğru (50), metin yanlış.

## Kanıt

- Simülatörde görüldü (2026-10-27): panel → "Bilinen hatalar" → son sonuç → hata anı ekran görüntüsü
- `src/constants/username.ts`: `USERNAME_MAX_LENGTH = 50`
- `src/app/utils/validations/login.zod.ts` → `SignIn.validation.usernameLong` ("… 150 karakter …")

## Notlar

Kayıt ve kayıt tamamlama ekranlarındaki `usernameMax` metinleri de 150 diyor; bütün dillerde aynı. Bilinen hata testi her gece çalışıyor; metin düzelince kendiliğinden geçer.
