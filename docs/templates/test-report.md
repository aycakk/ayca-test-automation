# Test raporu: <sürüm> (build <numara>)

| | |
|---|---|
| Paket | <sürüm (build)>, commit `<hash>` |
| Ortam | Test (apiv3) / Canlı (api) |
| Test tarihleri | <başlangıç> – <bitiş> |
| Test edenler | |
| Sürüm etki raporu | `docs/releases/<dosya>.md` |
| Yayın kontrol listesi | Tamamlanan / toplam madde |

## 1. Sonuç

**Öneri: Yayınla / Koşullu yayınla / Bekle**

Bir iki cümlelik gerekçe. Koşullu yayında koşullar (ör. "X düzeltilirse", "aşamalı yayınla").

## 2. Kapsam

| Alan | Nasıl test edildi | Sonuç |
|---|---|---|
| Otomatik smoke (simülatör, test ortamı) | `scripts/run-ios-tests.sh test smoke` | x/y geçti, rapor: `reports/...` |
| Otomatik okuma testleri (simülatör, canlı ortam) | `scripts/run-ios-tests.sh prod` | x/y geçti, rapor: `reports/...` |
| Elle keşif testi | Sürüm etki raporundaki görev kartları | |
| Gerçek cihaz (TestFlight) | Yayın kontrol listesi, bölüm 5 | |

## 3. Bulunan hatalar

| # | Özet | Önem | Durum | Kanıt |
|---|---|---|---|---|

Önem: Engelleyici (yayın durur) / Yüksek / Orta / Düşük.

## 4. Test edilemeyenler ve nedenleri

Her madde için neden yazılır. Örnek: "Liste satışı ödeme akışı: test hesabı ve Stripe test kartı yok." / "X özelliği bize bildirilmedi; kod farkından tespit edildi, ancak cihazda denenemedi."

## 5. Bilinen riskler

Yayına çıkarsa olası etkisi ve nasıl izleneceği.

## 6. Karar

| Karar | Veren | Tarih |
|---|---|---|
