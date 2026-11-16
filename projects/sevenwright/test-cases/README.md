# 7W — test senaryoları

Linear SER task'larından türetilmiş regresyon case'leri. Kaynak: `~/sw/test_cases/sevenwright/` (her task bir YAML dosyası, `runs` altında koşu geçmişi). 16 Kasım 2026'da panelin biçimine çevrildi: kimlik `TC-SER-<task>-<sıra>`, adımlar ve beklenen sonuçlar numarayla eşleşir, son koşular ve kanıt yolları her case'in altında. Okuma kuralları panelin `projects/medifinder/test-cases/README.md` dosyasındakiyle aynı.

## Ortam

- Uygulama `com.sevenwright.app`, Play'den 0.1.33 (27) + Expo OTA (production kanalı).
- **Tek sunucu `apiv3.sevenwright.com`, uygulamanın canlı (production) ortamıdır.** Panel bu yüzden 7W'yi canlı sayar: gruplarda yalnız `prod-safe` etiketli, veri yazmayan akışlar koşar; veri yazan case'ler "Engelli · onay gerekli" durumundadır.
- Hesaplar (müşteri, uzman) panelin Hesaplar sayfasında, canlı ortam altında; e-posta ve şifre repoya yazılmaz.
- Aynı hesabın müşteri profilinden kendi uzman profiline talep/randevu ulaşmaz: çapraz akışlarda iki ayrı hesap kullanılır.
- Konum: emülatörde `adb emu geo fix <boylam> <enlem>`; ayrıntı ve önceki notlar `~/sw/test_cases/sevenwright/README.md`'de.

## Dosyalar

| Dosya | Senaryo |
|---|---|
| `booking.md` | 4 |
| `home.md` | 6 |
| `lead.md` | 7 |
| `notifications.md` | 1 |
| `provider-setup.md` | 4 |
| `you.md` | 1 |
| **Toplam** | **23** |
