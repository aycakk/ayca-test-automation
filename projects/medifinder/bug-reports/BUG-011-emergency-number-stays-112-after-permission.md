# Hata kaydı: Acil Yardım penceresinde konum izni verilince ambulans numarası değişmiyor, pencere kapatılıp açılana kadar "112" kalıyor

| | |
|---|---|
| Önem | Orta |
| Öncelik | Sonraki sürümde |
| Paket | 1.6.6 (248), commit `9ad24e77` |
| Ortam | Test (apiv3) |
| Cihaz | Android emülatörü "MF_QA_Pixel" (Android 16), konum Londra |
| Dil ve hesap | Türkçe; misafir |
| Sıklık | Her seferinde (2 denemede 2) |
| İlgili test | `TC-ACIL-002` adım 2; `maestro/flows/emergency/emergency-number-by-country.yaml` (bu adımı yalnız ekran görüntüsüyle kaydeder) |
| Linear | — |

## Adımlar

1. Uygulamaya konum izni vermeden misafir olarak gir. Cihazın konumu Londra (Birleşik Krallık).
2. Ana Sayfa > "Hızlı erişim" > "Acil durum"a dokun. Kırmızı düğmede "112 Acil Çağrı" yazar (izin yok, yedek numara: doğru).
3. Pencerede "Konum İznini Ver"e dokun, sistemin sorusunda "Uygulamayı kullanırken"i seç.
4. Kırmızı düğmeye bak (dokunma), 20 saniye bekle.
5. Pencereyi boş alana dokunarak kapat, "Acil durum"u yeniden aç.

## Beklenen

3–4: İzin verilince hastane ve eczane satırları geldiği gibi ülke de bulunur ve düğme Birleşik Krallık'ın numarasına, "999 Acil Çağrı"ya döner. Kaynak: uygulamanın kendi kuralı, numara ülkeden gelir (`emergencyNumbers.ts`) ve pencere izin verilince satırlarını hemen günceller (`EmergencyHelpSheet`, `handleRequestLocation`).

## Gerçekleşen

3–4: Satırlar Londra'ya göre gelir ("Medicana Health Group Winchester… 96.8 km") ama düğme "112 Acil Çağrı" kalır; bu sırada dokunulursa Birleşik Krallık'ta 112 aranır. 5: Pencere yeniden açılınca "999 Acil Çağrı" görünür.

## Kanıt

- Ekran görüntüleri: `reports/2026-11-06_0718-test-emergency-number-by-country/` içinde `acil-izin-verildi.png` (izin sonrası, 112) ve `acil-londra-999.png` (yeniden açınca, 999).
- Rapor: `reports/2026-11-06_0718-test-emergency-number-by-country/report.html`

## Notlar

- Koddan: `src/app/screens/emergency/hooks/useEmergencyActions.ts` ülkeyi `useCurrentCountry({ enabled })` ile alır; `useCurrentCountry` (`src/hooks/useCurrentCountry.ts`) ülkeyi yalnız `enabled` ya da dil değişince çözer (`useEffect` → `hydrate`). Pencere açılırken izin olmadığı için `hydrate` erken döner; pencere açıkken izin verilince `refresh` (`hydrate`) çağrılmaz. `handleRequestLocation` yalnız koordinatları yeniler.
- 112 Birleşik Krallık'ta da çalışır (GSM), etkisi bu yüzden "Orta"; 112'yi yerel hatta yönlendirmeyen ülkelerde ve ağlarda kullanıcı yanlış numarayı arayabilir.
