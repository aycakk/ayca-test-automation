# BUG-026: Ayarlar düğmesinin ve geri oklarının adı yok, çıkış penceresinin düğmelerine ekran okuyucuyla ulaşılamıyor

| | |
|---|---|
| Önem | Orta |
| Öncelik | Sonraki sürümde |
| Paket | 1.6.5 (19), commit `9992edf8` |
| Ortam | Test (apiv3) |
| Cihaz | Simülatör "MF QA iPhone 17" (iOS 26.3); VoiceOver ile gerçek cihazda doğrulanmalı |
| Dil ve hesap | Türkçe; hasta, hekim ve kurum kimliği |
| Sıklık | Her seferinde |
| İlgili test | `maestro/flows/account/patient-settings.yaml`, `maestro/flows/auth/patient-sign-out.yaml` (bu öğelere konumla dokunuyorlar) |

## Adımlar

1. VoiceOver'ı aç, test hesabıyla Sen sekmesine gir; sağ üstteki dişli simgesine git.
2. Ayarlar > "Hesap bilgileri"ni ya da Mesajlar > "+" > "Yeni mesaj gönder"i aç; sol üstteki geri okuna git.
3. Ayarlar > "Çıkış yap"a dokun; açılan pencerede "Vazgeç"e ve "Çıkış yap"a ayrı ayrı gitmeye çalış.

## Beklenen

Dişli "Ayarlar", geri okları "Geri" diye okunmalı. Pencerenin başlığı, açıklaması ve iki düğmesi ayrı ayrı seçilebilmeli.

## Gerçekleşen

- Dişli ve geri okları erişilebilirlik ağacında adsız; ekran okuyucu onları adıyla okuyamaz. Karşılama gibi bazı ekranların geri düğmesi ise "Geri" diye okunuyor.
- Çıkış penceresi tek bir öğe: "Çıkış yapmak istiyor musun?, Hesabına istediğin zaman yeniden giriş yapabilirsin., Çıkış yap, Vazgeç". Düğmelere ayrı ayrı ulaşılamıyor; ekran okuyucu kullanan biri çıkış yapamaz ya da vazgeçemez.

## Kanıt

- Simülatörün erişilebilirlik ağacı (2026-10-27). Ekran görüntüsü: `reports/manual/2026-10-27-patient-flows/cikis-penceresi.png` (yerel)

## Notlar

Kod: Sen başlığındaki dişli `src/app/screens/you/components/YouHeader.tsx` içinde `accessibilityLabel`'sız bir `TouchableOpacity`. Aynı düzeltme otomatik testlerin konumla dokunmasını da gereksiz kılar (bkz. `docs/testid-request.md`).
