# Yayın öncesi test planı: kullanıcı gözüyle MediFinder 1.6.7 (256) + DoctorCalendar 1.0.2 (21)

- **Hazırlanma:** 13 Kasım 2026
- **Paketler:** MediFinder 1.6.7 (256), Play dahili test, commit `a93674e7`, test sunucusu `apiv3` (APK'dan okundu), OTA kanalı `production`. DoctorCalendar 1.0.2 (21), Play dahili test (JS 12 Kas 18:12), `apiv3.doctorcalendar.com`.
- **Not:** depoda `763be7c3` (13 Kas 09:02, Android 257) var ama Play'de yok; bu plan 256 ve 21 içindir. 257 gelirse fark (randevu penceresi durumu, sağlayıcı kartı, aylık takvim, telefon biçimi, takvime ekle bağlantısı) ayrıca taranır.
- **Ortam:** test sunucusu. Canlıda yalnız okuma: API hazırlık kontrolü ve `prod-safe` akışlar.
- **Cihazlar:** telefon SM-A176U1 (MF 256 + DC 21, Play'den), emülatör `emulator-5560` (MF 256, Play APK'sı, temiz kurulum; DC 21).
- **Hesaplar:** test sunucusunda hasta, hekim ("Ayça Ka · Göz Hastalıkları") ve kurum yöneticisi. Kurum üyesi hesabı yok.
- **Dayanaklar:** sürüm etki raporu `0942703b-a93674e7/report.md`, DC fark raporu `dc-1.0.2-21/`, backend sürüm notu `docs/backend-releases/2026-11-13-53b4a3f0-f6abe9f4.md`, açık hatalar `docs/bug-reports/`.

## 1. Yaklaşım

Bu tur bir kod farkı turu değil: önceki turlarda değişiklikler tek tek sınandı. Burada uygulamaya gerçek bir kullanıcı gibi baştan sona bakılır: bir hasta uygulamayı ilk açtığında ne görür, bir hekim arar, bulur, randevu alır mı, hekim bu randevuyu DoctorCalendar'da görür ve yönetir mi, sonuç hastaya geri döner mi. Her yolculukta şu sorulur:

- Adım tamamlanıyor mu, kullanıcı takılıyor mu?
- Metinler anlaşılır ve tutarlı mı (dil, sen/siz, kesik metin)?
- Boş, hata ve yükleniyor durumları kullanıcıya ne söylüyor?
- İki uygulama aynı şeyi aynı şekilde mi gösteriyor (saat, hizmet, fiyat, durum)?

## 2. Yayın engelleri için ön kontroller

| # | Kontrol | Nasıl | Beklenen |
|---|---|---|---|
| Ö1 | Canlı sunucu bu kodun çağırdığı uçları sunuyor | `scripts/api-readiness.sh a93674e7` | Canlıda eksik uç yok |
| Ö2 | Bütün otomatik testler 256'da | Emülatör, `run-ios-tests.sh installed all` | Yeni kırmızı yok; kırmızılar bilinen hata ya da metin değişikliği olarak açıklanır |
| Ö3 | Açık Engelleyici/Yüksek hatalar | BUG-025, BUG-019, BUG-027, BUG-020 cihazda yeniden | Durumları rapora yazılır |
| Ö4 | Play'deki paketler en yenisi | Play sayfası, depo | Test edilen paket yayınlanacak paketle aynı |

## 3. Kullanıcı yolculukları

Öncelik: **P1** yayını durdurur, **P2** yayından önce bilinmeli, **P3** iyileştirme.

### Y1 · Misafir hasta: ilk açılıştan hekime (P1)

1. Uygulamayı ilk kez aç, dil, "Misafir olarak devam et" (TC-GIRIS-016, BUG-007).
2. Ana sayfa: hızlı erişim, "Teklif al" kartı, "Yakınımdakiler" ve "Tümü" çipi, konum izni reddi.
3. Ana sayfa aramasıyla "göz" ara: Keşfet'e geçiş, öneriler, "tüm sonuçları gör" (TC-ARAMA-011, BUG-014).
4. Sonuçlar: Tümü / Doktorlar / Kurumlar, Filtrele, Sırala, Harita (TC-ARAMA-012).
5. Bir hekim profilini aç: sekmeler, randevu kartı, aylık takvim, gün seç (TC-UZMAN-001, -012, -016).
6. "Randevu al" ve "Mesaj gönder": giriş penceresi açılmalı (TC-ROL-006); girişten sonra seçim korunuyor mu (eski F8).
7. Profilden konsültasyon formu (misafir) ilk adımlara kadar (TC-TEKLIF-013).

### Y2 · Kayıtlı hasta: randevu al ve takip et (P1)

1. Hasta hesabıyla giriş, oturumun yeniden açılışta korunması (TC-GIRIS-013, -021).
2. Hekim "Ayça Ka"nın profilinden hizmet, gün, saat seç; onay ekranındaki bilgiler (TC-UZMAN-013, -014).
3. Randevu talebini gönder **(onayla)**; sonuç ekranı.
4. Sen > Randevularım: yeni randevu, durum, gün süzgeci (TC-PROFIL-013, -015, BUG-012).
5. Hekim onaylayınca/taşıyınca/iptal edince Randevularım'daki durum ve bildirim (Y4'ten sonra).

### Y3 · Hasta: teklif talebi ve Talebim (P1)

1. "Ücretsiz teklif al": tedavi, yer, zaman, iletişim adımları (TC-TEKLIF-004…006).
2. Gönder **(onayla)**, Konsültasyonlar listesi, talebin ayrıntısı (BUG-025 Engelleyici yeniden).
3. Talebim: durum ve teklifler; talebi iptal et (TC-TEKLIF-009, -011).

### Y4 · Hekim: DoctorCalendar'da randevuyu yönetmek (P1)

1. DC açılışı, oturum, ana ekran: bugün, bekleyen onaylar.
2. Y2'deki talep DC'ye düştü mü: saat, hizmet, hasta adı, kaynak (MF), talep no.
3. Onayla; sonra saatini değiştir ya da iptal et **(onayla: hastaya bildirim gider)**.
4. MF'de hastanın Randevularım'ı ve hekimin Sen panosu "Randevular"ı aynı durumu gösteriyor mu (TC-ROL-013, BUG-020).
5. DC müsaitlik, hizmet kataloğu ile MF profilindeki randevu kartı tutarlı mı (uygun günler, hizmet adı, süre, fiyat).
6. DC 21 bulguları: resmi tatiller boş, veri yokken gelmeme önerisi, "Saati değiştir"de saat seçmeden Kaydet.

### Y5 · Hekim MF'de: profil ve işletme (P2)

1. Sen panosu "Randevular", "Tümünü gör" aylık ekranı (TC-ROL-013).
2. İşletmem > "Takvimim" (TC-ROL-012; test ortamında Vercel engeli bilinen durum).
3. Ayarlar: "Yorum daveti" günü, "Bağlı işletme" > "Ana lokasyon" (TC-PROFIL-016, -017; canlı uçları artık var).
4. Mesajlar: gelen kutusu, hastaya yanıt (TC-MESAJ-001, -003).

### Y6 · Kurum yöneticisi (P2)

1. Kimlik değiştirme hasta ↔ kurum (TC-ROL-005).
2. İşletmem: plan kartı, lead havuzu sekmeleri, maskeli lead (TC-LEAD-001, -003, -004).
3. Klinik profilinde randevu: hekim seçimi (TC-UZMAN-015).
4. Liste satışı: ödemeli özel liste talebi, ödeme adımına kadar (ödeme yapılmaz).

### Y7 · Herkes: acil ve güven (P1)

1. Acil durum: ambulans numarası, konum izni, "En yakın" sonuçları (TC-ACIL-009, BUG-019, BUG-011, BUG-027).
2. Topluluk misafir gezinme, yazma girişimi giriş ister (otomatik akışlar).
3. Giriş yapmamış ziyaretçiye profilde telefon/e-posta/WhatsApp görünmüyor (backend sürüm notu).

### Y8 · Canlı okuma kontrolü (P1)

1. API hazırlığı (Ö1).
2. Canlı sunucuya bağlı paket yok ve canlı hesap yok: canlı uçtan uca test yapılamaz, rapora yazılır.

## 4. Onay gerektiren adımlar

Test sunucusunda, yalnız test hesaplarıyla bile şu adımlar tester onayıyla yapılır: randevu talebi göndermek, DC'de onay/taşıma/iptal (hastaya SMS/e-posta gidebilir), teklif talebi göndermek ve iptal etmek, mesaj göndermek. Ödeme, hesap dondurma/kapatma ve toplu bildirim bu turda yapılmaz.

## 5. Çıkış ölçütü

- P1 yolculuklarında engelleyici ya da yüksek önemde yeni hata yok, ya da her biri için yayın kararı alınmış.
- Otomatik koşumdaki her kırmızı açıklanmış.
- Koşulamayanlar nedenleriyle raporda.
