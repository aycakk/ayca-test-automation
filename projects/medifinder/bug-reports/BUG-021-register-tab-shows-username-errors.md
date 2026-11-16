# Hata kaydı: "Kayıt Ol" sekmesi yalnız e-posta kabul ettiği halde @'siz girişte kullanıcı adı hataları gösteriyor (ve yanlış sınır: "150")

| | |
|---|---|
| Önem | Düşük |
| Öncelik | Sonraki sürümde |
| Paket | Play 1.6.7 (256), commit `a93674e7` |
| Ortam | Test (apiv3) |
| Cihaz | Samsung SM-A176U1 (Android 16) |
| Dil ve hesap | Türkçe; misafir (oturum yok) |
| Sıklık | Her seferinde |
| İlgili test | `TC-GIRIS-101…` (kayıt doğrulamaları); BUG-001 ile bağlantılı |
| Linear | [MF-5932](https://linear.app/lokalde/issue/MF-5932) |

## Adımlar

1. Karşılama ekranında "Giriş / Kayıt" > "Kayıt Ol" sekmesini aç ("E-posta adresiniz").
2. "ab" yaz, "Hesap oluştur"a dokun.
3. Alanı temizleyip @ içermeyen 52 karakterlik bir metin yaz ("abcdefghij…"), "Hesap oluştur"a dokun.

## Beklenen

Bu sekme yalnız e-postayla kayıt açıyor (alan "E-posta adresiniz"); her iki durumda da "Lütfen geçerli bir e-posta adresi girin" görünmeli.

## Gerçekleşen

- 2: "Kullanıcı adı en az 3 karakter olmalıdır."
- 3: "Kullanıcı adı en fazla 150 karakter olmalıdır." (kullanıcı adı sınırı aslında 50; BUG-001'deki yanlış metin burada da var)
- İçinde boşluk olan e-posta ("qa test@example.com") doğru e-posta hatası alıyor.

## Kanıt

- Video: `reports/manual/2026-11-13-edge/phone/E01-kayit-sekmesi.mp4`
- Ekran görüntüleri: `reports/manual/2026-11-13-edge/phone/E01a-kayit-ab.png`, `reports/manual/2026-11-13-edge/phone/E01b-kayit-52karakter.png`, `reports/manual/2026-11-13-edge/phone/E01c-kayit-bosluklu-eposta.png`

## Notlar

Kod: kayıt sekmesi giriş sekmesinin doğrulamasını kullanıyor (`src/app/utils/validations/login.zod.ts`), "@" yoksa kullanıcı adı kurallarını çalıştırıyor (`WelcomeScreen.tsx`).
