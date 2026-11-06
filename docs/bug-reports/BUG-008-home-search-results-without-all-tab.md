# Hata kaydı: Ana Sayfa'daki aramanın sonuçları "Tümü" sekmesi olmadan "Uzmanlar"da açılıyor

| | |
|---|---|
| Önem | Orta |
| Öncelik | Sonraki sürümde |
| Paket | 1.6.6 (248), commit `9ad24e77` |
| Ortam | Test (apiv3) |
| Cihaz | Emülatör "MF_QA_Pixel" (Android 16) |
| Dil ve hesap | Türkçe; misafir |
| Sıklık | Her seferinde (3/3 otomatik koşu ve elle denemeler) |
| İlgili test | `TC-ARAMA-007` 4. adım. `maestro/flows/search/search-focus-preview.yaml` (`known-bug`) doğru sonucu bekliyor: hata düzelene kadar 4. adımda kalır, düzelince geçer. `TC-ARAMA-001` de Ana Sayfa'dan başladığı için aynı yerde takılır. |
| Linear | — |

## Adımlar

1. Misafir olarak Ana Sayfa'daki "Doktor, klinik ya da tedavi ara" kutusuna dokun.
2. Bir sözcük yaz (ör. "diş"); önizlemede "Tümü" sekmesi seçili, en üstte "diş, {{n}} sonuç" satırı görünür.
3. Klavyeyi kapatıp altta "{{n}} sonucu göster"e dokun (ya da klavyeden ara).

## Beklenen

Sonuç ekranı "Tümü" sekmesi seçili açılır; arama odağında hiçbir sekme seçilmediği için arama serbest metin aramasıdır. Uygulamanın kendi kodu bunu söylüyor: `navigateFromSearchFocusToResults` serbest metin aramalarına `source: 'explore'` ekliyor ve yorumunda "aynı sorgu bir yerde 'Tümü', diğerinde 'Uzmanlar' sekmesinde açılıyordu" sorununu gidermek istediğini yazıyor. Aynı arama Keşfet sekmesindeki arama kutusundan yapılınca sonuçlar "Tümü" sekmesinde açılıyor.

## Gerçekleşen

Sonuç ekranında "Tümü" sekmesi hiç yok; "Uzmanlar" seçili açılıyor ve yalnız uzmanların sayısı görünüyor (ör. "dis" için önizleme "1597 sonuç" derken sonuç ekranı "173 sonuç"). Sekmeler: "Uzmanlar", "Kuruluşlar", "Kullanıcılar", "Gönderiler".

## Kanıt

- Ekran görüntüsü: `sonuclar-tumu.png` (sonuç ekranı "Uzmanlar"da, "Tümü" yok)
- Rapor: `reports/2026-11-06_0018-test-search-focus-preview/report.html` (üç koşu, üçü de 4. adımda "Tümü seçili görünmüyor")

## Notlar

- Koddan: Ana Sayfa'nın arama kutusu kök yığındaki `GlobalSearchFocus`'u açar; sonuç ekranı ona `StackActions.replace('GlobalSearchResults', { …, source: 'explore' })` ile gelir. `src/app/navigation/RootNavigator.tsx` içindeki `GlobalSearchResultsScreen` ise `SearchScreenV3`'e parametreleri tek tek kopyalarken `source`'u aktarmıyor (query, role, speciality…, tab var; source yok). `useSearchScreenV3Controller` "Tümü"yü yalnız `params.source === 'explore'` iken gösterdiği için (`isExploreFreeTextSearch`) Ana Sayfa'dan gelen her arama "Uzmanlar"a düşüyor. Keşfet'in `SearchResults` rotası parametreleri olduğu gibi aldığı için orada sorun yok.
- `dev` dalının son hâlinde de `GlobalSearchResultsScreen` `source`'u aktarmıyor.
- Ana Sayfa'daki popüler arama çipleri de aynı `GlobalSearchResults` rotasını kullanıyorsa (TC-ANASAYFA-003) etkilenebilir; denenmedi.
