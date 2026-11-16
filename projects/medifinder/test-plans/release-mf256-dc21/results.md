# Yayın öncesi kritik akış sonuçları: MediFinder 1.6.7 (257) + DoctorCalendar 1.0.2 (21)

- **Tarih:** 13 Kasım 2026, 15:00–15:40
- **Paketler:** MF 1.6.7 (257), Play dahili test, 14:42'de telefona Play'den kendiliğinden kuruldu (commit `763be7c3`), test sunucusu `apiv3` (APK'dan okundu), OTA kanalı `production`. DC 1.0.2 (21), Play.
- **Cihaz:** Samsung SM-A176U1 (Android 16). Hesaplar: test hasta ("Ayca Ka"), DC'de hekim "Ayça Ka" (kurum "Ayca Pazartesi Test").
- **Kanıt:** otomatik `reports/2026-11-13_1501-test-kritik/`; elle `reports/manual/2026-11-13-release-mf256-dc21/257-*`.
- **Not:** 256 için başlayan koşum, Play'in koşum ortasında 257'yi kurmasıyla geçersiz kaldı; 256'nın eksik sonuçları en altta.

## Özet

| | |
|---|---|
| Yayın engeli | **Yok** (bu kapsamda) |
| Canlı sunucu | Hazır: 171 uç, canlıda eksik 0 (`reports/2026-11-13_1401-api-readiness/`) |
| Otomatik kritik akışlar | 6/8 geçti; 2 kırmızı uygulama hatası değil (test verisi, test kırılganlığı) |
| Randevu uçtan uca (MF → DC → MF) | Geçti: talep, DC'ye düşme, onay, saat değiştirme, iptal ve her adımın push bildirimi |
| BUG-025 (Engelleyici) | 257'de tekrarlanmadı (sunucu düzeltmesi; uygulama kodu değişmedi) |
| Yeni bulgu adayları | 1 Orta, 4 Düşük (aşağıda) |

## Otomatik kritik akışlar (telefon, 257)

| Akış | Sonuç | Not |
|---|---|---|
| E-posta ve şifreyle giriş | Geçti | |
| Oturum yeniden açılışta korunuyor | Geçti | |
| Misafir hekim ve kurum profili | Geçti | |
| Hasta profilden konsültasyon talebi gönderir, görür, iptal eder | Geçti | |
| Acil: konum izni yokken 112, izinle en yakın satırlar | Geçti | |
| Acil: konum izni olan hastada en yakın hastane/eczane | Geçti | |
| Hasta profilden konsültasyon formu, hizmet listesi | Kırmızı, **test kırılganlığı** | Uzun hizmet listesinde "Diğer" en altta, gezinme çubuğunun altında kalıyor; test kaydırmadan bakıyor. Elle: kaydırınca ve kısa listede "Diğer" görünür ve seçilebilir. |
| Yeni sohbette kişi arama | Kırmızı, **test verisi** | Akış, Hesaplar'da hekim kullanıcı adı kayıtlı olmadığı için kasıtlı duruyor. |

## Randevu uçtan uca (elle, telefon, 257)

| Adım | Sonuç | Gözlem |
|---|---|---|
| Profil > "Randevu Al" (257'de yeni sabit çubuk) | Geçti | Pencere 3 adım: Hizmet seçimi → Tarih ve saat → Onay. Hizmetler DC kataloğundan (Muayene 30 dk, Kontrol 20 dk, Girişimsel İşlem 45 dk…). Seçmeden "Devam et" pasif. |
| Tarih ve saat | Geçti | Gün şeridinde yalnız DC'nin açık günleri (Paz, Pzt, Sal) etkin; 30 dk aralıklı saatler, "kurumun yerel saatine göre". |
| Onay | Geçti | Muayene · 16 Kasım 2026 · 10:00 · Klinikte · ₺500,00; "Bu saat sizin için 4:57 boyunca ayrıldı"; telefon maskeli. |
| Talebi gönder | Geçti | "Randevu talebiniz iletildi", talep no **#RND-93754607**, "Yanıt bekliyor". |
| DC'ye düşme | Geçti | Ana sayfa: Bekleyen onay 1, MediFinder bugün gelen 1. Ayrıntıda hasta adı, telefon, e-posta, 16 Kasım 10:00–10:30, Muayene, doktor, klinik, kaynak MediFinder, talep no RND-93754607 (eski F3 bulgusu kapanmış). |
| DC'de onay → MF | Geçti | Push "Randevunuz onaylandı · Ayça Ka · 16.11.2026 10:00"; Randevularım "Onaylandı". |
| DC'de saati değiştir (10:00 → 11:00) → MF | Geçti, **bulgu adayıyla** | DC'de saat seçmeden "Kaydet" artık pasif (DC 21 gözlemi kapanmış). Push "Randevunuzun saati değişti · 16.11.2026 11:00" geldi; ama MF Randevularım ekranı yeniden açılsa da 10:00 göstermeye devam etti, ancak uygulama kapatılıp açılınca 11:00 oldu (bulgu 1). |
| DC'de iptal (hastaya haber ver) → MF | Geçti | Push "Randevunuz iptal edildi"; Randevularım "İptal edildi". |

## Teklif talebi ve BUG-025 (elle, telefon, 257)

| Adım | Sonuç | Gözlem |
|---|---|---|
| Ana Sayfa > "Ücretsiz teklif al", 4 adım (Diş Tedavileri · Dental Tomografi · İzmir) | Geçti | "Talebin doğrulanmış doktor ve kliniklere iletildi" |
| "Teklifleri gör" → ayrıntı | **Geçti (BUG-025 tekrarlanmadı)** | Konsültasyon #1319, kişi kartında ad, telefon, e-posta; günlükte hata yok. Eski "Genel talep" (#1306) da açılıyor. Kişi kartı ve talep ayrıntısı kodu 257'de değişmedi: düzeltme sunucuda, ad boş gelirse uygulama yine çökebilir. |
| Talebi iptal et | Geçti | "Talep iptal edildi" (test talebi temizlendi) |

## Bulgu adayları (henüz kayda geçirilmedi)

| # | Bulgu | Önem | Kanıt |
|---|---|---|---|
| 1 | DC randevunun saatini değiştirince hasta push'ta yeni saati görüyor ama MF Randevularım (ekran yeniden açılsa da) eski saati gösteriyor; uygulama kapatılıp açılınca düzeliyor. Kod: Randevularım listesi yalnız hasta talep gönderince tazeleniyor, sorgular 5 dk taze sayılıyor ve uygulamaya dönünce yenilenmiyor; durum bildirimi listeyi tazelemiyor. Hasta yanlış saate gidebilir. | Orta | `257-y2-randevu/28…33` |
| 2 | Push bildirimine ("Randevunuz onaylandı") dokununca uygulama yalnız öne geliyor, randevuya/Randevularım'a gitmiyor (bildirim FCM yedek kanalından geliyor). | Düşük | `257-y2-randevu/17-18` |
| 3 | Sen > "Son ziyaret" kartında hekim "Bamyan, Afganistan", profilde "İzmir, Türkiye" (aynı hekim). Veri mi kod mu, doğrulanmalı. | Düşük | `257-y2-randevu/19` |
| 4 | Arama önerisinde "Diş Tedavileri · 54 doktor · 534 kurum", sonuçlarda "Doktorlar · 36 / Kurumlar · 460". | Düşük | `257-y5/01-02` |
| 5 | Konsültasyonlar listesinde iptal edilmiş talepte altta "Yanıt bekleniyor"; "Yeni (16)" sayısı iptal edilenleri de sayıyor; ana sayfa kartı "Teklifin iletildi" başlığıyla "İptal edildi" rozetini birlikte gösteriyor. | Düşük | `257-y3-teklif/01`, `257-y2-randevu/01` |

DC tarafında süren (DC 21'den): "Resmi tatiller" boş; veri yokken "Gelmeme oranı en yüksek gün: Pazartesi" önerisi; "Bekleyen onay" kartı bekleyenleri değil bugünün listesini açıyor.

## Kapsam dışı / koşulmayanlar

- Hekimin MF tarafı (Sen panosu "Randevular", ayarlar) ve kurum yöneticisi: hekim/kurum MF girişi bu turda yapılmadı.
- Canlı sunucuda uçtan uca: canlı hesap ve canlıya bağlı paket yok; yalnız API hazırlığı.
- Mesajlaşma otomatik akışı: Hesaplar'a hekim kullanıcı adı eklenince koşulabilir.

## Ek: 256'dan kalan gözlemler (257 öncesi)

- Profil randevu kartındaki aylık takvimde "<" geçmiş aylara gidiyor, ">" hep soluk (257'de bu kart kalktı).
- Profil "İletişim" penceresinde Android geri tuşu pencereyle birlikte profili de kapatıyor (`ContactModal`, 257'de değişmedi; 257'de yeniden denenmedi).
