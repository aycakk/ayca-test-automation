# BUG-012: Kullanıcının e-postası Crashlytics ve OneSignal'a gönderiliyor

| | |
|---|---|
| Önem | Orta |
| Öncelik | Sonraki sürümde |
| Paket | 1.6.5 (19), commit `9992edf8` |
| Ortam | Test (apiv3) ve Canlı (api) |
| Cihaz | — (kod incelemesi) |
| Dil ve hesap | Girişli kullanıcı |
| Sıklık | Her girişte (koddan) |
| İlgili test | — |

## Adımlar

1. `src/store/authStore.ts` dosyasında girişten sonra çalışan kodu oku.

## Beklenen

E-posta gerekmiyorsa üçüncü taraf servislere gönderilmemeli; gerekiyorsa aydınlatma metninde ve onayda belirtilmeli. Kullanıcı kimliği (`setUserId`) çoğu durumda yeterli.

## Gerçekleşen

Girişten sonra e-posta OneSignal'a (`OneSignal.User.addEmail`) ve Crashlytics'e (`setAttribute(…, 'email', …)`) gönderiliyor.

## Kanıt

- `src/store/authStore.ts` satır 168 ve 172

## Notlar

KVKK kapsamında yurt dışına kişisel veri aktarımı sayılabilir; hukuk tarafına da sorulmalı.
