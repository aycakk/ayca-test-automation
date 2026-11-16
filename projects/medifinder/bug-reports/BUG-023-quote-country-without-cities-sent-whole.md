# Hata kaydı: Teklif formunda "Şehir seç" seçilip hiç şehir seçilmeyen ülke "Ülkenin tamamı" görünüyor; form aynı anda "En az bir yer seç" diyor ve başka bir yerle birlikte bütün ülke talebe giriyor

| | |
|---|---|
| Önem | Orta |
| Öncelik | Bu sürümde |
| Paket | Play 1.6.7 (256), commit `a93674e7` |
| Ortam | Test (apiv3) |
| Cihaz | Samsung SM-A176U1 (Android 16) |
| Dil ve hesap | Türkçe; misafir |
| Sıklık | Her seferinde |
| İlgili test | `TC-TEKLIF-*` (yerler adımı) |
| Linear | [MF-5933](https://linear.app/lokalde/issue/MF-5933) |

## Adımlar

1. Ana sayfa > "Ücretsiz teklif al" > Kategori "Diş Tedavileri" > Servis "Dental Tomografi".
2. "Nerede" adımında "Başka bir ülke" > "Türkiye" > "Şehir seç". Hiç şehir seçme ("0 / 5 seçildi"), "Bitti"ye dokun.
3. "Devam"a dokun.
4. "Diş Tedavileri için öne çıkan yerler"den "İzmir"i seç, "Devam"a dokun.

## Beklenen

- 2: Şehir seçilmediyse ülke ya seçilmemiş sayılır ve öyle görünür ya da "en az bir şehir seç" uyarısı çıkar.
- 4: Özette yalnız seçilen yer (İzmir) görünür; talep yalnız oraya gider.

## Gerçekleşen

- 2: "0 / 5 seçildi" iken üstteki rozet "Tamamı"; "Bitti"den sonra kart "Türkiye · Ülkenin tamamı".
- 3: Aynı ekranda hem "En az bir yer seç" uyarısı hem de seçili görünen "Türkiye · Tamamı" kartı var.
- 4: 3\. adımda "İzmir seçildi · 1 seçili" ve "Türkiye · Tamamı"; 4. adımın "Teklif özetin"inde "Yer: Türkiye" yazıyor, İzmir özette yok. Talep bütün Türkiye'ye gidecek gibi görünüyor (kod ülkeyi bütünüyle gönderiyor).
- Gönderim (13 Kasım, hasta hesabı, E09): İzmir + şehirsiz Türkiye ile gönderilen talebin sonuç ekranı ve özeti yalnız "Türkiye" gösterdi; İzmir kayboldu. Kanıt: `reports/manual/2026-11-13-edge/phone/E09g-sonuc.png`. Sunucudaki kayıtlı hedefler yönetim panelinden doğrulanmadı.

## Kanıt

- Video: `reports/manual/2026-11-13-edge/phone/E04-teklif-yerler.mp4`
- Ekran görüntüleri: `reports/manual/2026-11-13-edge/phone/E04f-sehir-sec.png`, `reports/manual/2026-11-13-edge/phone/E04h-devam-0-sehir.png`, `reports/manual/2026-11-13-edge/phone/E04i-uyari.png`, `reports/manual/2026-11-13-edge/phone/E04k-iletisim-ozet.png`, `reports/manual/2026-11-13-edge/phone/E04m-adim3-ust.png`

## Notlar

Kod: `hasAnyQuotePlace` şehir modunda 0 şehirli ülkeyi yer saymıyor (`quoteSheetStore.ts`), ama özet (`placesSummary.ts`) ve gönderim (`buildQuotePayload.ts`) ülkeyi bütünüyle kabul ediyor.
