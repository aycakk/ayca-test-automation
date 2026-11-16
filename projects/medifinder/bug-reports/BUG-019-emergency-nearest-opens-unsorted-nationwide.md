# Hata kaydı: Acil Yardım'da en yakın eczaneye ya da hastaneye dokununca sonuçlar "Önerilen" sırayla ve bütün ülkeden açılıyor, en yakınlar listede yok

| | |
|---|---|
| Önem | Yüksek |
| Öncelik | Bu sürümde |
| Paket | Play 1.6.7 (256), commit `a93674e7` (kod `a20f0b63`'ten beri) |
| Ortam | Test (apiv3) |
| Cihaz | Samsung SM-A176U1 (Android 16) |
| Dil ve hesap | Türkçe; hekim hesabı (misafirde de aynı kod yolu) |
| Sıklık | Her seferinde (eczane 1/1, hastane 1/1) |
| İlgili test | `TC-ACIL-009` (taslak), `TC-ACIL-004`; `maestro/flows/emergency/patient-nearest-facilities.yaml` yalnız pencereyi denetliyor |
| Linear | — |

## Adımlar

1. Konum izni verilmiş telefonda MediFinder'ı aç.
2. Ana Sayfa > Hızlı erişim > "Acil durum"a dokun.
3. "Acil Yardım" penceresindeki eczane satırına dokun (pencere en yakın eczaneyi mesafesiyle gösteriyor, örnekte 22,2 km).
4. Açılan sonuç ekranındaki sıralama etiketine, sonuç sayısına ve ilk kartlara bak.
5. Geri dön, aynısını hastane satırıyla yap (pencerede 36,3 km).

## Beklenen

Kullanıcı acil bir durumda "en yakın" eczaneyi ya da hastaneyi arıyor: sonuçlar "En yakın" sıralamasıyla, bulunduğu yerin çevresinden açılmalı; pencerede gösterilen en yakın kurum listenin başında olmalı, kartlarda mesafe görünmeli. Hastanede acil servisi olanlar önce gelmeli. Kaynak: uygulamanın kendi kodu bu isteği böyle kuruyor (`src/app/screens/home/index.tsx`, `openNearest`: `order: 'nearest'`, `latitude`, `longitude`, `has_emergency_service`) ve yeni sonuç ekranının kendi sıralama penceresinde "En yakın" seçeneği var.

## Gerçekleşen

- Eczane: "Kurumlar · 5808", "5808 kurum", sıralama "Önerilen". İlk kartlar İstanbul'daki eczaneler (ör. "İstanbul Havalimanı Eczane Melike Sultan Eczanesi"); kartlarda mesafe yok, pencerede gösterilen en yakın eczane ilk sayfada yok.
- Hastane: "Kurumlar · 541", "Önerilen". İlk kartlar "Anadolu Sağlık Merkezi Hastanesi", "Central Hospital İzmir", "Tınaztepe Üniversitesi Özel Buca Hastanesi"; pencerede gösterilen en yakın hastane başta değil.
- Yalnız tür süzgeci ("Eczane" / "Hastane") taşınıyor; konum, sıralama ve acil servis süzgeci kayboluyor.

## Kanıt

- Video: `reports/manual/2026-11-13-mf-1.6.7-256/phone/03-acil-en-yakin.mp4`
- Ekran görüntüleri: aynı klasörde `03a-acil.png` (pencere), `03b-eczane-sonuclari.png`, `03c-eczane-liste.png`, `03d-hastane-sonuclari.png`
- Ekran görüntülerinde telefonun gerçek konumu çevresindeki kurum adları görünür; dışarıya gönderirken konumu belli eden satırlar kapatılmalı.

## Notlar

- Kod: `a20f0b63` arama sonuç ekranını yeniden yazdı. Yeni ekranın rota çevirisi (`src/app/screens/search/results/utils/resultsParams.ts`, `routeToResultsState`) `searchParams` içinden `order`, `latitude`/`longitude` ve `has_emergency_service`'i okumuyor; yalnız `role` tür süzgecine dönüşüyor.
- Aynı yol, rota parametresiyle sıralama ya da konum taşıyan başka girişleri de etkileyebilir (doğrulanmalı): Keşfet'teki şehir/hedef kartları, `path` taşıyan kartlar.
- `TC-ACIL-004` acil satırlarından "En yakın" sıralamalı sonuçların açılmasını bekliyor; önceki paketteki davranış bu kayıt için ayrıca denenmedi (doğrulanmalı).
