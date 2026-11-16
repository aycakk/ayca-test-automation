# Hata kaydı: Kullanıcı adına büyük "İ" yazılınca görünmez bir işaret ekleniyor; ekranda kurala uyan ad hata veriyor

| | |
|---|---|
| Önem | Düşük |
| Öncelik | Sonraki sürüm |
| Paket | Play 1.6.7 (256), commit `a93674e7` |
| Ortam | Test (apiv3) |
| Cihaz | Emülatör SW_QA_Redesign |
| Dil ve hesap | Türkçe; yeni kayıt (test e-postası) |
| Sıklık | Her seferinde |
| İlgili test | `TC-KAYIT-*` (Sizi biraz tanıyalım) |
| Linear | — |

## Adımlar

1. Kayıt Ol > e-posta > kod > "Sizi biraz tanıyalım" ekranına gel.
2. Kullanıcı Adı alanına "İlkqa1113" yaz (Türkçe klavyede büyük İ).
3. Diğer zorunlu alanları doldurup "Kaydı Tamamla"ya bas.

## Beklenen

"İ" düz "i"ye çevrilir ve ad kabul edilir ("ilkqa1113"); ya da alan, hangi harfin sorunlu olduğunu açıkça söyler.

## Gerçekleşen

- Alan ve üstteki kart "ilkqa1113" gösteriyor; ad tamamen küçük harf, rakam görünüyor.
- Aslında metin "i" + birleşik nokta (U+0307) ile başlıyor: "i̇lkqa1113" (Maestro ile doğrulandı: düz "ilkqa1113" eşleşmiyor, "i̇lkqa1113" eşleşiyor).
- "Kaydı Tamamla"da alan kırmızı: "Yalnızca küçük harf, rakam, nokta, tire ve alt çizgi kullanılabilir." Kullanıcı, ekranda kurala uyan bir ad için bu hatayı görüyor ve neyi düzelteceğini bilemiyor; ilk harfi silip yeniden "i" yazması gerekiyor.

## Kanıt

- Ekran görüntüleri: `reports/manual/2026-11-13-edge/emulator/E12a-kullanici-adi-I.png` (alan "ilkqa1113" görünüyor), `reports/manual/2026-11-13-edge/emulator/E12b-gonderim-hemen.png` (hata)
- Video: `reports/manual/2026-11-13-edge/emulator/E12-kayit-kullanici-adi.mp4` (kod girişi ve "İ"nin dönüşümü; gönderimden önce biter)

## Notlar

- Kod (256): `src/app/screens/auth/CreateProfileScreen.tsx:517` ve `hooks/useUsernameField.ts:63` değeri `toLowerCase()` ile küçültüyor. JavaScript'te "İ".toLowerCase() = "i̇" (iki karakter). Düzeltme önerisi: `toLocaleLowerCase('tr')` ya da küçültmeden sonra birleşik işaretleri silmek (`normalize('NFD').replace(/\p{M}/gu, '')`).
- Aynı hata kurum başvurusunda da var (doğrulandı): "Sayfanın temel bilgileri" > Sayfa künyesi alanına "İstanbul" yazınca alan "istanbul" gösteriyor ama metin "i̇stanbul"; alan "Yalnızca küçük harf, rakam, nokta, tire ve alt çizgi." hatası veriyor. Kanıt: `reports/manual/2026-11-13-edge/emulator/E13c-kunye-istanbul.png`.
