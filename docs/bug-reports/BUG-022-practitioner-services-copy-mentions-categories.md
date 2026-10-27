# BUG-022: Hekim başvurusunun hizmet ekranı, hekimde olmayan kategori alanlarını anlatıyor

| | |
|---|---|
| Önem | Düşük |
| Öncelik | Uygun bir zamanda |
| Paket | 1.6.5 (19), commit `9992edf8` |
| Ortam | Test (apiv3) |
| Cihaz | Simülatör "MF QA iPhone 17" (iOS 26.3) |
| Dil ve hesap | Türkçe; hasta (bağımsız hekim başvurusu yapıyor) |
| Sıklık | Her seferinde |
| İlgili test | `TC-ROL-010` |

## Adımlar

1. Hekim başvurusunda uzmanlık ekranını doldurup "Devam et"e bas.
2. "Hangi alanlarda hizmet veriyorsun?" ekranındaki açıklamayı oku.

## Beklenen

Açıklama yalnız ekranda olan alanı anlatmalı: hekim için yalnız "Sunduğunuz hizmetler" var.

## Gerçekleşen

Açıklama kurum ekranınınkiyle aynı: "Birincil kategori sayfa adresini ve Keşfet'teki konumunu belirler. En fazla beş ikincil kategori ve sunduğun hizmetleri ekleyebilirsin." Hekim ekranında birincil ya da ikincil kategori seçimi yok.

## Kanıt

- Simülatörde görüldü (2026-10-27).

## Notlar

Ürün sorusu: hizmet listesi türe ya da uzmanlığa göre süzülmüyor. Diş kliniği ile aile hekimi aynı listeyi görüyor; ilk seçenekler "Anal Fissür Tedavisi", "Androloji ve Erkek Sağlığı", "Anjiyo ve Stent".
