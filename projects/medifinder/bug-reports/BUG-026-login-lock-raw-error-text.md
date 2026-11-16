# Hata kaydı: Giriş kilidinde kullanıcıya ham sunucu metni gösteriliyor ("{'detail': ErrorDetail(string=…")

| | |
|---|---|
| Önem | Orta |
| Öncelik | Bu sürümde |
| Paket | Play 1.6.7 (256), commit `a93674e7` |
| Ortam | Test (apiv3); backend 53b4a3f0 → f6abe9f4 |
| Cihaz | Emülatör SW_QA_Redesign (Android, Play imajı) |
| Dil ve hesap | Türkçe (İngilizcede de aynı); giriş yapılmamış, var olmayan test e-postası |
| Sıklık | Her seferinde (6.–10. denemeler ve doğrudan istek) |
| İlgili test | `TC-GIRIS-*` (yanlış şifre / kilit) |
| Linear | [MF-5934](https://linear.app/lokalde/issue/MF-5934) |

## Adımlar

1. Giriş Yap ekranında bir e-posta ve yanlış bir şifre gir.
2. "Giriş Yap"a art arda 6 kez bas.

## Beklenen

İlk 5 denemede "E-posta/Kullanıcı Adı veya şifre hatalı". 6. denemeden itibaren yalnızca okunur bir metin: "Çok fazla başarısız giriş denemesi yapıldı. Lütfen 60 saniye sonra tekrar deneyin."

## Gerçekleşen

- İlk 5 deneme doğru: genel "E-posta/Kullanıcı Adı veya şifre hatalı" (hesabın varlığı belli olmuyor).
- 6. denemeden itibaren şifre alanının altında kırmızı ve dört satır: `{'detail': ErrorDetail(string='Çok fazla başarısız giriş denemesi yapıldı. Lütfen 13 saniye sonra tekrar deneyin.', code='authentication_failed'), 'code': ErrorDetail(string='authentication_failed', code='authentication_failed')}`
- Sunucu yanıtı 429, `retry-after: 60`; JSON'daki `message` alanı bu ham metnin kendisi (`errors.retry_after` ayrıca doğru dönüyor). İngilizcede de aynı biçim ("Too many failed login attempts…").

## Kanıt

- Video: `reports/manual/2026-11-13-edge/emulator/E10-giris-kilidi.mp4` (çıkış, 10 deneme; başta hesap menüsünde kişisel e-posta görünüyor, paylaşmadan önce bulanıklaştır)
- Ekran görüntüleri: `reports/manual/2026-11-13-edge/emulator/E10a-ilk-deneme.png` (1. deneme, doğru mesaj), `reports/manual/2026-11-13-edge/emulator/E10b-kilit-ham-metin.png` (ham metin), `reports/manual/2026-11-13-edge/emulator/E10c-denemeler-2-10.png`
- Sunucu yanıtları: `reports/manual/2026-11-13-edge/emulator/E10-sunucu-yanitlari.txt`

## Notlar

- Kaynak sunucu: kilit hatası (`detail` + `code` sözlüğü) `message` alanına metne çevrilerek konmuş. Düzeltme: `message` içine yalnızca `detail` metni.
- Uygulama sunucu metnini olduğu gibi gösteriyor ve `retry_after` / `Retry-After` değerini okumuyor; geri sayım yok, metindeki saniye güncellenmiyor.
- Kilit davranışı doğru görünüyor: 5 yanlış denemeden sonra kilit; kilit e-postaya bağlı (aynı IP'den başka e-posta 401 alıyor); kilit bittikten sonraki ilk yanlış denemede süre artıyor (60 → 116 sn).
