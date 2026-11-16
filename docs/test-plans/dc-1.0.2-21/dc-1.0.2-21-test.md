# DoctorCalendar 1.0.2 (21) test sonuçları

- **Tarih:** 13 Kasım 2026, 00:25–00:45
- **Paket:** Play dahili test 1.0.2 (21) (JS 12 Kas 18:12). Telefon 20 → 21 Play'den güncellendi; aynı APK'lar `build/packages-android/doctorcalendar/1.0.2-21/` altında, emülatöre (`emulator-5560`) `install-multiple` ile kuruldu.
- **Cihaz ve hesap:** Samsung SM-A176U1 (Android 16), DC'de açık oturum "Ayça Ka · Göz Hastalıkları", kurum "Ayca Pazartesi Test", test sunucusu (`apiv3.doctorcalendar.com`).
- **Kanıt:** `reports/manual/2026-11-13-dc-1.0.2-21/phone/` (8 video, 50 ekran görüntüsü).
- **Fark raporu:** `dc-1.0.2-21-diff.md` (bu klasör).
- **Kural:** geri alınamayan ya da hastaya mesaj giden adımlar (günü boşaltma, saat değiştirip kaydetme, hesabı dondurma/kapatma, takip kaydetme) onaysız denenmedi; ekranlar ve doğrulamalar kayıt öncesine kadar sınandı.

## Sonuçlar

| # | Test (fark raporundaki öneri) | Sonuç | Gözlem |
|---|---|---|---|
| 1 | Ayarlar > Hesap: durum, dondur, kapat (öneri 4–5) | Geçti (kayıt öncesine kadar) | "Hesap durumu · Aktif", "Hesabın açık; takvimin ve randevu sayfan çalışıyor."; "Hesabı dondur" → "Hesap dondurulsun mu?" / VAZGEÇ–DONDUR (vazgeçildi). Gelecek randevu varken "Kapatmadan önce: Gelecek tarihli randevularınız var. Önce iptal edin ya da taşıyın." ve "Hesabı kapat" tepki vermiyor (beklenen). Metinde sen/siz karışık ("Hesabın açık" / "randevularınız var"). |
| 2 | Günü boşalt (öneri 1) | Geçti (kayıt öncesine kadar) | Boş günde düğme hiç çıkmıyor (gün kartında "0 randevu", "Bu gün randevu yok"); 24 Kasım'da "Günü boşalt" → "24 Kasım 2026 Salı", "1 randevu · 0 kişisel blok · 1 hasta", üç seçenek ("Hastaya yeni saat linki gönder", "Sonraki uygun güne kaydır", "İptal et"), "Neden (isteğe bağlı)", "Bu işlem geri alınamaz.". Vazgeç ile çıkıldı; randevu yerinde. |
| 3 | Saati değiştir (öneri 2) | Kısmen | Randevu ayrıntısında "Saati değiştir" var; "Şu anki zaman" doğru; "Yeni gün" mevcut günle dolu geliyor (bu yüzden "Gün seçin." uyarısı tetiklenemiyor); saat seçici "Uygun saatler" 20 dk aralıkla. **Gözlem:** saat seçmeden "Kaydet" hiçbir uyarı göstermiyor (düğme etkin görünüyor ama bir şey olmuyor). Kaydedilmedi. |
| 4 | Takip ekle (öneri 7) | Geçti (doğrulamalar) | "Hasta seçin." ve süre 0 ile 61'de "1 ile 60 arasında bir sayı girin."; kanallar SMS/E-posta/WhatsApp, "SMS yedeği · Hasta 2 gün içinde randevu almazsa SMS de gider.", "Mesaj önizlemesi". **Gözlem:** hasta seçilmeden "Mesajı önizle" hiçbir şey göstermiyor, uyarı da yok. Hata metni dar "Süre" sütununa sıkışıp üç satıra bölünüyor. Takip kaydedilmedi. |
| 5 | Müsaitlik: resmi tatiller, online saatler (öneri 9) | **Bulgu adayı** | "Online" sekmesinde "Online görüşme kapalı. Online saat eklemek için önce Randevu Sayfası'ndan…" (beklenen). **"Resmi tatiller" kartı "Önümüzdeki 12 ayda resmi tatil yok." diyor**; Türkiye'de önümüzdeki 12 ayda birçok resmi tatil var (1 Ocak, Ramazan Bayramı, 23 Nisan…). Takvimin saat dilimi daha önce Asia/Kabul görünmüştü; tatiller ülkeye göre geliyorsa yanlış ülke ya da boş yanıt olabilir (doğrulanmalı: `/availability/holidays`). |
| 6 | Raporlar: gelmeme (öneri 10) | **Bulgu adayı** | "Haftalık gelmeme oranı" ve ısı haritası "Bu dönemde veri yok.", "Riskli hastalar" boş, gelmeme oranı %0; ama alttaki öneri yine "Gelmeme oranı en yüksek gün: Pazartesi. Bu günün boşluklarını bekleme listesiyle eşleştir…" diyor (veri yokken çelişkili öneri). |
| 7 | Bekleme listesi "Talebi düzenle" (öneri 11) | Koşulamadı | Liste boş ("Bekleyen hasta yok"); talep eklemek hastaya etki edebileceği için eklenmedi. |
| 8 | Hasta profili ve notlar (öneri 8) | Kısmen | Hasta Profili'nde "Bilgileri düzenle", "Klinik bilgiler", "Son randevu" ve yeni "Notlar" kartı ("Bu hasta için henüz not yok.", "Not ekle"). "Not ekle" penceresi: "Başlık (isteğe bağlı)", "Not", "Vurgu rengi" (4 renk), "Kaydet". Pencerenin içeriği erişilebilirlik ağacında görünmüyor (otomasyon için engel). Not kaydedilmedi. |
| 9 | Hassas randevu (öneri 6) | Görüldü | Randevu ayrıntısında "Hassas randevu" anahtarı ve "Hastanın telefonu bir yakınına aitse randevu mesajları gönderilmez."; açılıp kapanmadı. |
| 10 | Dil: Português (Brasil) (öneri 11) | Geçti (beklenen eksik çeviri) | Seçenek var; seçilince yalnız "Idioma" ve "Sistema" Portekizce, ekranların geri kalanı İngilizce. Türkçeye geri alındı. |

## Koşulmayanlar ve neden

- **Çevrimdışı kuyruk ve çakışma ekranı (öneri 3):** uçak modu ve web panelden eşzamanlı değişiklik gerekiyor; web panel (`dev.doctorcalendar.com`) Vercel girişinin arkasında.
- **Hesabı gerçekten dondurma/kapatma, günü gerçekten boşaltma, saati kaydetme, takip kaydetme:** geri alınamaz ya da hastaya mesaj gönderir; tester onayıyla, yalnız test hastasıyla yapılmalı.
- **Emülatörde DC:** DC 21 emülatöre kuruldu ama orada DC oturumu yok; giriş tester'ın şifresini yazmasını gerektiriyor. Emülatör sonuçları yok.

## Geliştiriciye sorular

1. "Resmi tatiller" hangi ülkenin takvimini kullanıyor? Bu hesapta neden boş?
2. Veri yokken gelmeme önerisi ("en yüksek gün: Pazartesi") neden çıkıyor?
3. "Saati değiştir"de saat seçilmeden "Kaydet"e basılınca bir uyarı beklenmez mi?
