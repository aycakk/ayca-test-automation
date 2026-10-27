# BUG-018: Kurum başvurusu, kişisel hesabın konumunu ve web sitesini değiştiriyor; ekran tersini söylüyor

| | |
|---|---|
| Önem | Yüksek |
| Öncelik | Sonraki sürümde |
| Paket | 1.6.5 (19), commit `9992edf8` |
| Ortam | Test (apiv3) |
| Cihaz | Simülatör "MF QA iPhone 17" (iOS 26.3) |
| Dil ve hesap | Türkçe; hasta (kurum başvurusu yapıyor) |
| Sıklık | Her seferinde (iki denemede de; kod) |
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

4\. adımda "Devam et"e basınca uygulama kişisel hesabı güncelliyor; başvuru gönderilmese de değişiklik kalıyor. 2026-10-27 denemesinde hasta hesabının kişisel konumu "İzmir, Türkiye" idi. Kurum formunda "Türkiye / İstanbul" seçilip "Devam et"e basıldı, akış bir sonraki ekranda bırakıldı. Hesap bilgileri'nde kişisel konum "İstanbul, Türkiye" oldu.

Kod aynı istekte boş web sitesini `null` yazıyor; kişisel web sitesi varsa silinir (hasta hesabında web sitesi alanı görünmediği için denenmedi).

## Kanıt

- Önce ve sonra: `reports/manual/2026-10-27-tc-rol-014/1-once-hesap-bilgileri.png` (İzmir) ve `3-sonra-hesap-bilgileri.png` (İstanbul) (yerel). Kurum formu: `2-klinik-formu-istanbul.png`.
- Simülatörün ağ kaydı (2026-10-27): "Devam et"e basıldığı an `https://apiv3.medifinder.com/api/user/update/` isteği gitti ve 200 döndü (14:12:58 ilk denemede, 17:37:25 ikincide).
- Kod: `src/app/screens/auth/ProfileManualAddScreen.tsx`, "Devam" işleyicisi: `userService.patchProfile({ location: { country, city }, website: trimmedSite || null })`, yani `PATCH /user/update/`.
- Ekrandaki söz: `reports/manual/2026-10-27-pro-applications/bug-018-020-klinik-formu-ad-bos-kisisel-hesap-etkilenmez.png` (yerel)

## Notlar

- Denemeden sonra test hesabının konumu Hesap bilgileri > Konum'dan yeniden "İzmir" yapıldı.
- Başvuru için bu güncellemeye gerek yok: kurumun konumu zaten başvuru taslağına yazılıyor (`setDraftEntity`) ve başvuruyla gidiyor. Güncelleme, bu ekranın yeni hesap açarken kullanıldığı kayıt akışından kalmış görünüyor.
- Etki: başka şehirde klinik açan bir hekimin kişisel konumu ve web sitesi sessizce değişir.
