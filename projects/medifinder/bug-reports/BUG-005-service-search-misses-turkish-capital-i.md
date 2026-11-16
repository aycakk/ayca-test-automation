# Hata kaydı: Hizmet seçme penceresinde "implant" araması "Diş İmplantları"nı bulmuyor (Türkçe "İ" küçük "i" ile eşleşmiyor)

| | |
|---|---|
| Önem | Orta |
| Öncelik | Sonraki sürümde |
| Paket | 1.6.6 (248), commit `9ad24e77` |
| Ortam | Test (apiv3) |
| Cihaz | Emülatör "MF_QA_Pixel" (Android 16) |
| Dil ve hesap | Türkçe; hasta |
| Sıklık | Her seferinde (kodda arama, "İ"yi "i"ye indirmiyor) |
| İlgili test | `TC-ROL-002` 5. adım. `maestro/flows/roles/service-search-turkish-i.yaml` (`known-bug`) doğru sonucu bekliyor: hata düzelene kadar "implant" adımında kalır, düzelince geçer. `maestro/flows/roles/page-application-services.yaml` bu adımda "Lazer" arıyor. |
| Linear | — |

## Adımlar

1. Hasta hesabıyla Sen sekmesinde profil menüsünü aç ("Ana"), "Profesyonel profil ekle"ye dokun.
2. "Sayfanı bulalım"da kayıtlarda olmayan bir kurum adı yaz, "Şimdi ekleyin."e dokun. "Klinik / poliklinik"i seç, "Sayfanın temel bilgileri"ni doldurup "Devam et"e dokun.
3. "Hangi alanlarda hizmet veriyorsun?" ekranında "＋ Hizmetimi ekleyin"e dokun.
4. "Hizmet ara"ya `implant` yaz (Türkçe klavyede küçük harfle yazıldığı gibi).

## Beklenen

"Ağız, Diş ve Çene Cerrahisi" başlığı altında "Diş İmplantları" ve "Kulak Burun Boğaz (KBB)" başlığı altındaki implant hizmeti görünür. Aynı pencerede `mplant` yazınca bu iki başlık ve hizmetler çıkıyor; yani hizmetler katalogda var. Uygulamanın başka aramaları (teklif formundaki hizmet arama, gönderi oluşturmadaki hizmet ağacı) Türkçe harfleri `normalizeForMatch` ile sadeleştirerek eşleştiriyor.

## Gerçekleşen

"Öğe bulunamadı" yazar. Büyük ASCII "I" ile `Implant` yazınca da aynısı olur. Hizmet ancak büyük "İ" ile `İmplant` yazılırsa ya da kelimenin "İ"siz bir parçası (`mplant`) aranırsa bulunuyor.

## Kanıt

- Cihaz: 2026-11-04'te emülatörde, TC-ROL-002 otomatikleştirilirken. `implant` ve `Implant` → "Öğe bulunamadı"; `mplant` → "Ağız, Diş ve Çene Cerrahisi" / "Diş İmplantları" ve "Kulak Burun Boğaz (KBB)". Aynı pencerede `Lazer`, `Medikal`, `Estetik`, `Beyazlatma` aramaları sonuç veriyor.
- Kod: `src/app/screens/search/results/components/Filter/SelectionBottomSheet.tsx`, `filteredOptions` (satır 223–238): sorgu ve etiket `toLowerCase()` ile küçültülüp `includes` ile karşılaştırılıyor. JavaScript'in `toLowerCase()`'ı "İ"yi "i̇"ye (i ve birleşik nokta, U+0307) çeviriyor; `implant` bu metnin içinde geçmiyor. Ülke ve şehir listeleri (`ProfileManualAddScreen.tsx`) satırlara `keywords: item.slug` verdiği için ASCII aramayla bulunuyor (`izmir` → "İzmir"); hizmet listesi (`WhatIsYourServiceField.tsx`) anahtar kelime vermiyor.

## Notlar

- **Etkilenen kayıtlar:** Adında "İ" geçen her hizmet ve başlık. Bu katalogda ör. "İlaç Danışmanlığı", "Eve İlaç Teslimi", "Veteriner İç Hastalıkları". Türkçe klavyesi olmayan kullanıcı "ç, ş, ğ, ü, ö, ı" harflerini de yazamaz: `ilac` da bulunmuyor.
- **Aynı pencere başka yerlerde de anahtar kelimesiz:** `ExpertiseScreen.tsx`, `ListSalesCatalogScreen.tsx`, `search/results/index.tsx` (arama sonuçlarındaki filtreler), `components/ui/SelectField.tsx`. Arama filtrelerinde de görülmesi beklenir (doğrulanmalı).
- **Öneri:** `SelectionBottomSheet` eşleştirmesinde sorguyu ve etiketi uygulamada zaten olan `normalizeForMatch` (`src/utils/text/normalizeForMatch.ts`) ile karşılaştırmak. Bu "İ/i" farkını ve "ç/c", "ı/i" gibi farkları birlikte kapatır.
- **İlk görüldüğü:** 2026-11-04.
