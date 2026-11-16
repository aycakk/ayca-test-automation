# Hata kaydı: Aramada "Gönderiler" sekmesi sonuç bulamayınca "Sonuç bulunamadı." yerine "Henüz gönderi yok" diyor

| | |
|---|---|
| Önem | Düşük |
| Öncelik | Uygun bir zamanda |
| Paket | 1.6.6 (248), commit `9ad24e77` |
| Ortam | Test (apiv3) |
| Cihaz | Emülatör "MF_QA_Pixel" (Android 16) |
| Dil ve hesap | Türkçe; misafir |
| Sıklık | Her seferinde (elle deneme ve 3/3 otomatik koşu) |
| İlgili test | `TC-ARAMA-009` 5. adım. `maestro/flows/search/results-users-posts-empty.yaml` bu sekmede iki metni de kabul eder, yalnız sayfanın boş kalmadığına bakar. |
| Linear | — |

## Adımlar

1. Misafir olarak Keşfet sekmesindeki arama kutusuna dokun, "qzxqzx" yaz ve klavyeden ara.
2. Sonuç ekranında "Gönderiler" sekmesine geç.

## Beklenen

Diğer dört sekmedeki gibi "Sonuç bulunamadı." ve altında "Daha genel bir anahtar kelime deneyin veya sekme değiştirin." görünür. Kaynak: aynı ekranın "Tümü", "Uzmanlar", "Kuruluşlar" ve "Kullanıcılar" sekmeleri (`screens.SearchStackNavigator.SearchResults.noResults` ve `v3.empty.subtitle`).

## Gerçekleşen

Yalnız "Henüz gönderi yok" yazıyor. Bu, topluluk akışının boş durum metni: aramayla eşleşen gönderi olmadığını değil, hiç gönderi olmadığını söylüyor ve kullanıcıya başka bir sözcük denemesini önermiyor.

## Kanıt

- Ekran görüntüsü: `reports/manual/2026-11-06-arama-bos-gonderiler/bos-gonderiler.png`
- Rapor: `reports/2026-11-06_0056-test-results-users-posts-empty/report.html` (üç koşu, `bos-gonderiler`)

## Notlar

- Koddan: `src/app/screens/search/results/index.tsx` "Gönderiler" sekmesinde ortak `PostList`'i `emptyTitle` vermeden kullanıyor; `PostList` o zaman `community.feed.empty` ("Henüz gönderi yok") metnine düşüyor. Diğer sekmeler `SearchResults.noResults` ve `v3.empty.subtitle` gösteriyor.
- Ekran boş beyaz kalmıyor; yalnız metin yanlış.
