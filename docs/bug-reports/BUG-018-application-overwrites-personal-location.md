# BUG-018: Kurum başvurusu, kişisel hesabın konumunu ve web sitesini değiştiriyor; ekran tersini söylüyor

| | |
|---|---|
| Önem | Yüksek |
| Öncelik | Sonraki sürümde |
| Paket | 1.6.5 (19), commit `9992edf8` |
| Ortam | Test (apiv3) |
| Cihaz | Simülatör "MF QA iPhone 17" (iOS 26.3) |
| Dil ve hesap | Türkçe; hasta (kurum başvurusu yapıyor) |
| Sıklık | Her seferinde (kod); simülatörde bir kez görüldü |
| İlgili test | `TC-ROL-014`, `TC-ROL-009` |

## Adımlar

1. Hasta hesabıyla gir. Ayarlar > "Hesap bilgileri"nde kişisel konumu ve web sitesini not et.
2. Sen sekmesinde isminin yanındaki menüyü aç → "Profesyonel profil ekle".
3. "Sayfanı bulalım"da bir ad yaz → "Şimdi ekleyin." → "Klinik / poliklinik" → "Devam et".
4. "Sayfanın temel bilgileri"nde kişisel konumdan farklı bir ülke ve şehir seç, web sitesini boş bırak → "Devam et".
5. Akışı bırak, Ayarlar > "Hesap bilgileri"ne dön.

## Beklenen

Kişisel hesabın konumu ve web sitesi değişmemeli. 4. adımdaki ekran da bunu söylüyor: "Bu bilgiler profesyonel sayfada görünür. Kişisel hesabının bilgileri etkilenmez."

## Gerçekleşen

4\. adımda "Devam et"e basınca uygulama kişisel hesabı güncelleyen isteği gönderiyor ve sunucu kabul ediyor. Kod bu istekte kişisel konumu kurumun ülke ve şehriyle değiştiriyor, boş web sitesini de `null` olarak yazıp kişisel web sitesini siliyor.

## Kanıt

- Simülatörün ağ kaydı (2026-10-27 14:12:58): "Devam et"e basıldığı an `https://apiv3.medifinder.com/api/user/update/` isteği gitti, 14:12:59'da 200 döndü.
- Kod: `src/app/screens/auth/ProfileManualAddScreen.tsx`, "Devam" işleyicisi: `userService.patchProfile({ location: { country, city }, website: trimmedSite || null })`, yani `PATCH /user/update/`.
- Ekrandaki söz: `reports/manual/2026-10-27-pro-applications/bug-018-020-klinik-formu-ad-bos-kisisel-hesap-etkilenmez.png` (yerel)

## Notlar

- Denemede kurum için Türkiye / İstanbul seçildi. Hesabın önceki konumu not edilmediği için değerin gerçekten değiştiği ekranda gösterilmedi; isteğin gittiği kesin. Değişikliği göstermek için 1. adımdaki gibi farklı bir şehirle dene (TC-ROL-014).
- Başvuru için bu güncellemeye gerek yok: kurumun konumu zaten başvuru taslağına yazılıyor (`setDraftEntity`) ve başvuruyla gidiyor. Güncelleme, bu ekranın yeni hesap açarken kullanıldığı kayıt akışından kalmış görünüyor.
- Etki: başka şehirde klinik açan bir hekimin kişisel konumu ve web sitesi sessizce değişir.
