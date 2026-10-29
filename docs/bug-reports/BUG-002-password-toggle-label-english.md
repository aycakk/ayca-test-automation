# Hata kaydı: Şifre göster/gizle düğmesinin etiketi Türkçe arayüzde İngilizce

| | |
|---|---|
| Önem | Düşük |
| Öncelik | Uygun bir zamanda |
| Paket | 1.6.5 (242), commit `956a6bac` |
| Ortam | Test (apiv3) |
| Cihaz | Emülatör "MF_QA_Pixel" (Pixel 7, Android 16) |
| Dil ve hesap | Türkçe; misafir |
| Sıklık | Her seferinde |
| İlgili test | `maestro/flows/auth/signin-password-visibility.yaml`, `TC-GIRIS-011` |
| Linear | — |

## Adımlar

1. Uygulamayı Türkçe aç, karşılama ekranında "Giriş / Kayıt"a dokun.
2. Şifre alanına bir şey yaz.
3. Ekran okuyucuyla (TalkBack ya da VoiceOver) şifre alanının sağındaki göz simgesine odaklan; sonra simgeye dokunup tekrar odaklan.

## Beklenen

Düğmenin erişilebilirlik etiketi arayüzün diliyle gelir, ör. "Şifreyi göster" ve "Şifreyi gizle". Uygulamadaki diğer bütün metinler gibi çeviri dosyasından (`src/i18n/tr.json`) okunur.

## Gerçekleşen

Etiket her dilde İngilizce: "Show password", açıkken "Hide password". Ekran okuyucu Türkçe arayüzün ortasında İngilizce okur. Bu metinlerin çeviri dosyalarında anahtarı yok.

## Kanıt

- Kod: `src/components/ui/PasswordVisibilityToggle.tsx:25`: `accessibilityLabel={visible ? 'Hide password' : 'Show password'}`
- Maestro raporu: `reports/2026-10-29_0139-test-auth/` ("Şifre göster ve gizle düğmesi şifreyi açıp kapatıyor"): Türkçe arayüzde düğme ancak İngilizce etiketiyle bulunuyor.

## Notlar

- Aynı bileşen iOS'ta da kullanılıyor; etiket VoiceOver'da da İngilizce okunur.
- Bulan: `qa-automation` LGN-011 (2026-10-27, İngilizce arayüzde fark edilmemişti); Türkçe arayüzde 2026-10-29'da görüldü.
- Düzelince `maestro/flows/auth/` altında `signin-screen.yaml`, `signin-password-visibility.yaml` ve `signin-tab-switch-keeps-email.yaml` içindeki "Show password" / "Hide password" seçicileri Türkçe etiketle değiştirilir.
