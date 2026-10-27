# BUG-020: "Şimdi ekleyin." ile yeni sayfaya geçince aramada yazılan ad formda boş geliyor

| | |
|---|---|
| Önem | Düşük |
| Öncelik | Uygun bir zamanda |
| Paket | 1.6.5 (19), commit `9992edf8` |
| Ortam | Test (apiv3) |
| Cihaz | Simülatör "MF QA iPhone 17" (iOS 26.3) |
| Dil ve hesap | Türkçe; hasta (kurum başvurusu yapıyor) |
| Sıklık | Her seferinde (iki denemede de; kod alanı boş başlatıyor) |
| İlgili test | `TC-ROL-009` |

## Adımlar

1. Sen sekmesinde isminin yanındaki menüyü aç → "Profesyonel profil ekle".
2. "Sayfanı bulalım"da "Profil/Kurum adı" alanına `QA Test Kliniği` yaz.
3. "Profil/kurumunuzu bulamadınız mı? Şimdi ekleyin."e dokun.
4. "Klinik / poliklinik" → "Devam et".

## Beklenen

"Sayfanın temel bilgileri"nde "Kurum adı" alanı 2. adımda yazılan adla dolu gelmeli. Kodda "Şimdi ekleyin" işleyicisinin açıklaması da bunu söylüyor: "yazılan adla yeni kayıt olarak devam edilir".

## Gerçekleşen

"Kurum adı" boş geliyor (yalnızca "Vera Clinic" örneği görünüyor). Önizleme kartında kurum adı yerine kişinin kendi adı yazıyor. Ad yeniden yazılmak zorunda.

## Kanıt

- Simülatörde iki kez görüldü (2026-10-27; aramada "QA Test Kliniği" ve "Ahmet").
- Arama ekranı: `reports/manual/2026-10-27-pro-applications/sayfani-bulalim-sonuclar-ve-simdi-ekleyin.png` (yerel)
- Boş form: `reports/manual/2026-10-27-pro-applications/bug-018-020-klinik-formu-ad-bos-kisisel-hesap-etkilenmez.png` (yerel)

## Notlar

Kod: `SetupProviderScreen.tsx` içindeki `handleCreateNewInstitution` adı taslağa yazmıyor. `ProfileManualAddScreen.tsx` ise alanı `useState('')` ile başlatıyor.
