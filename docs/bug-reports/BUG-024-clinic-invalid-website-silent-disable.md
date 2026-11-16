# Hata kaydı: Klinik kaydında geçersiz web sitesi "Devam et"i sessizce pasifleştiriyor, hata metni görünmüyor

| | |
|---|---|
| Önem | Düşük |
| Öncelik | Sonraki sürümde |
| Paket | Play 1.6.7 (256), commit `a93674e7` |
| Ortam | Test (apiv3) |
| Cihaz | Samsung SM-A176U1 (Android 16) |
| Dil ve hesap | Türkçe; hasta hesabı |
| Sıklık | Her seferinde |
| İlgili test | `TC-ROL-*` (sayfa başvurusu) |
| Linear | [MF-5935](https://linear.app/lokalde/issue/MF-5935) |

## Adımlar

1. Hesap menüsü > "Profil değiştir" > "Profil ekle" > aramada adı yaz > "Şimdi ekleyin." > "Klinik / poliklinik" > "Devam et".
2. "Sayfanın temel bilgileri"nde Kurum adı, Sayfa künyesi ("Müsait."), Ülke ve Şehir'i doldur.
3. "Web sitesi — isteğe bağlı" alanına "abc" yaz.
4. Alanı boşalt; sonra "veraclinic.com" yaz.

## Beklenen

3: "Geçerli bir web sitesi adresi girin." uyarısı alanın altında görünür (metin uygulamada var).

## Gerçekleşen

- 3: "Devam et" pasifleşiyor, hiçbir uyarı yok; kullanıcı neden ilerleyemediğini bilemiyor (alan isteğe bağlı olarak etiketli).
- 4: Boşken ve "veraclinic.com" ile "Devam et" yeniden etkin.

## Kanıt

- Ekran görüntüleri: `reports/manual/2026-11-13-edge/phone/E08a-website-abc.png`, `reports/manual/2026-11-13-edge/phone/E08b-website-bos.png`, `reports/manual/2026-11-13-edge/phone/E08c-website-semasiz.png`

## Notlar

- Kod: hata metni yalnız "Devam et"e basılınca yazılıyor, ama düğme geçersiz web sitesinde zaten pasif (`ProfileManualAddScreen.tsx`).
- Aynı ekranda gözlem: "Sayfanı bulalım"da yazılan ad ("QA Edge Klinik Zx") "Kurum adı"na taşınmıyor, kullanıcı tekrar yazıyor.
- Test sırasında "Devam et"e basılmadı (BUG-006: kişisel konumu değiştiriyor).
