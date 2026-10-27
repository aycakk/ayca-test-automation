# BUG-013: Android imza anahtarı ve ortam dosyaları git deposunda

| | |
|---|---|
| Önem | Yüksek |
| Öncelik | Bu sürümde |
| Paket | 1.6.5 (19), commit `9992edf8` |
| Ortam | — |
| Cihaz | — |
| Dil ve hesap | — |
| Sıklık | — |
| İlgili test | — |

## Adımlar

1. mf-mobile reposunda izlenen dosyalara bak: `git ls-files | grep -E 'keystore|\.env'`.

## Beklenen

İmza anahtarı ve gizli değerler depoda olmamalı; CI'ın gizli değişkenlerinde ya da güvenli bir kasada durmalı.

## Gerçekleşen

`android/app/keystores/medifinder-release.keystore`, `.env` ve `.env.prod` depoda izleniyor.

## Kanıt

- mf-mobile `9992edf8`: izlenen dosya listesi

## Notlar

Repo erişimi olan herkes anahtar dosyasına sahip; şifresi de bilinirse uygulama MediFinder adına imzalanabilir. Dosyanın git geçmişinden de temizlenmesi ve gerekirse anahtarın değiştirilmesi gerekebilir (Google Play App Signing kullanılıyorsa yükleme anahtarı sıfırlanabilir).
