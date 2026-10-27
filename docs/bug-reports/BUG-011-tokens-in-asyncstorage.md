# BUG-011: Oturum anahtarları şifrelenmemiş AsyncStorage'da saklanıyor

| | |
|---|---|
| Önem | Orta |
| Öncelik | Sonraki sürümde |
| Paket | 1.6.5 (19), commit `9992edf8` |
| Ortam | Test (apiv3) ve Canlı (api) |
| Cihaz | — (kod incelemesi) |
| Dil ve hesap | Girişli kullanıcı |
| Sıklık | Her seferinde (koddan) |
| İlgili test | — |

## Adımlar

1. `src/store/authStore.ts` dosyasında oturum deposunun nereye yazıldığına bak.

## Beklenen

Erişim ve yenileme anahtarları iOS Keychain'de (ör. `expo-secure-store`) tutulmalı.

## Gerçekleşen

Oturum deposu (`auth-store`), erişim ve yenileme anahtarlarıyla birlikte AsyncStorage'a yazılıyor; uygulamada Keychain ya da SecureStore kullanılmıyor. Anahtarlar cihaz yedeğinden ya da jailbreak'li bir cihazdan okunabilir.

## Kanıt

- `src/store/authStore.ts`: `persist(…, { name: 'auth-store', storage: createJSONStorage(() => AsyncStorage) })`
