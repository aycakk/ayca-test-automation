# Hata kaydı: Google hesap seçicisi kapatılınca "Google ile giriş tamamlanamadı" hatası çıkıyor ve metin kapalı olan telefonla girişi öneriyor

| | |
|---|---|
| Önem | Düşük |
| Öncelik | Sonraki sürümde |
| Paket | Play 1.6.7 (256), commit `a93674e7` |
| Ortam | Test (apiv3) |
| Cihaz | Samsung SM-A176U1 (Android 16) |
| Dil ve hesap | Türkçe; oturum yok |
| Sıklık | Her seferinde (2/2) |
| İlgili test | — |
| Linear | [MF-5936](https://linear.app/lokalde/issue/MF-5936) |

## Adımlar

1. "Giriş / Kayıt" ekranında "Google ile devam et"e dokun.
2. Google hesap seçicisi açılınca hiçbir hesap seçmeden geri tuşuyla kapat.

## Beklenen

Kullanıcı vazgeçtiği için uygulama sessizce giriş ekranına döner, hata göstermez.

## Gerçekleşen

Giriş ekranında kırmızı hata: "Google ile giriş tamamlanamadı. Lütfen tekrar deneyin veya e-posta/telefon ile devam edin." Metin ayrıca "telefon ile devam edin" diyor, oysa bu sürümde telefonla giriş kapalı.

## Kanıt

- Ekran görüntüsü: `reports/manual/2026-11-13-edge/phone/E02-google-iptal.png`
- Video: `reports/manual/2026-11-13-edge/phone/E02-google-iptal.mp4` (**kişisel Google hesapları görünür, dışarı gönderilmeden önce kapatılmalı**)

## Notlar

Kod: Google girişi iptalde hata fırlatmak yerine `{type:'cancelled'}` dönüyor; `googleSignInService.ts` bunu "Failed to get user information" hatasına çeviriyor, iptal olarak tanınmıyor (kod okuması). Kapatılmış/birleştirilmiş hesabın sosyal girişi reddedildiğinde de aynı genel metin çıkıyor; kullanıcı nedenini öğrenemiyor.
