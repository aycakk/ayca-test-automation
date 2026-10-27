# BUG-014: Ana sayfadaki "Yakınımdakiler" seçenekleri açılışta bir an İngilizce anahtar olarak görünüyor

| | |
|---|---|
| Önem | Düşük |
| Öncelik | Uygun bir zamanda |
| Paket | 1.6.5 (19), commit `9992edf8` |
| Ortam | Test (apiv3) |
| Cihaz | Simülatör "MF QA iPhone 17" (iOS 26.3) |
| Dil ve hesap | Türkçe; misafir |
| Sıklık | Görüldü; her açılışta mı denenmedi |
| İlgili test | `maestro/flows/smoke/guest-home.yaml` (son hali kontrol ediyor, ilk anı değil) |

## Adımlar

1. Misafir olarak ana sayfaya gir.
2. Uygulamayı kapatıp yeniden aç.
3. "Yakınımdakiler" bölümüne bak.

## Beklenen

Seçenekler baştan Türkçe görünmeli.

## Gerçekleşen

Seçenekler bir an "hospital", "pharmacy", "clinic", "doctor" olarak görünüp sonra Türkçeye dönüyor.

## Kanıt

- Simülatörde görüldü (2026-10-27)
