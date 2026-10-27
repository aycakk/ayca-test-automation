# BUG-019: Hekim başvurusu gönderilince alındığı söylenmiyor, karşılama ekranı yeniden "Profesyonel sayfa ekle" öneriyor

| | |
|---|---|
| Önem | Orta |
| Öncelik | Sonraki sürümde |
| Paket | 1.6.5 (19), commit `9992edf8` |
| Ortam | Test (apiv3) |
| Cihaz | Simülatör "MF QA iPhone 17" (iOS 26.3) |
| Dil ve hesap | Türkçe; hasta (bağımsız hekim başvurusu yapıyor) |
| Sıklık | Bir kez denendi; kod her seferinde aynı ekranı seçiyor |
| İlgili test | `TC-ROL-010` |

## Adımlar

1. Hasta hesabıyla gir. Sen sekmesinde isminin yanındaki menüyü aç → "Profesyonel profil ekle".
2. "Sayfanı bulalım"da bir ad yaz → "Şimdi ekleyin." → "Bağımsız hekim" → "Devam et".
3. Uzmanlık türü, profesyonel unvan ve ana uzmanlığı seç → "Devam et" → "Devam et".
4. Kurumsal e-postayı yaz, belgeyi yükle → "Gönder" → e-postaya gelen kodu gir → "Devam Et".

## Beklenen

Başvurunun alındığı ve incelemede olduğu söylenmeli. Kurum başvurusu bunu yapıyor: "Hoş geldiniz, <kurum>" ekranında "Hesabınız aktivasyon öncesinde inceleniyor. Doğrulama genellikle 1–2 iş günü sürer."

## Gerçekleşen

Yeni hesap açan birinin gördüğü genel karşılama çıkıyor: "Hoş geldiniz, <ad> — Medifinder'ı keşfetmeye başlayın", altında "Kişisel hesabımla devam et" ve "Profesyonel sayfa ekle / Sayfa ekle". Başvurudan hiç söz edilmiyor; kullanıcı başvurunun gitmediğini sanıp yeniden sayfa eklemeye yönlendiriliyor.

Başvuru aslında gidiyor: sunucu 201 döndü, isim menüsünde "İncelemede, Aile Hekimliği" satırı çıktı.

Durum sonradan da bulunamıyor: Hesabım > "Profil değiştir"de hekim satırına ("Doğrulama bekleniyor") dokununca "Başvurularım" açılıyor, ama orada yalnız kurum başvurusu var. Hekim başvurusunun durumu yalnız isim menüsündeki "İncelemede" rozetinden anlaşılıyor.

Bildirim de gelmiyor: kurum başvurusu için "Başvurunuz alındı – QA Test Kliniği başvurunuz ekibimize ulaştı. Sonucu size bildireceğiz." bildirimi geldi, hekim başvurusu için gelmedi. Onaydan sonra ise "Doğrulanmış rozetiniz aktif" bildirimi geldi.

## Kanıt

- Ekran görüntüsü: `reports/manual/2026-10-27-pro-applications/bug-019-hekim-basvurusu-sonrasi-genel-karsilama.png` (yerel)
- Karşılaştırma: `reports/manual/2026-10-27-pro-applications/tc-rol-009-klinik-karsilama-inceleniyor.png`
- Simülatörün ağ kaydı (2026-10-27): kod doğrulandıktan sonra 14:34:51'de başvuru isteği 201 döndü.
- "Başvurularım": `reports/manual/2026-10-27-pro-applications/tc-rol-010-hekim-satiri-basvurularim.png` (yerel)

## Notlar

Kod: `src/app/screens/auth/welcome/hooks/usePostAuthWelcomeVariant.ts` yalnız iki tür tanıyor: kurum (`corporate`) ve kullanıcı (`user`). Hekim başvurusu `user` türüne düşüyor. Bu ekranda hekim başvurusu için bir "inceleniyor" türü gerekiyor.
