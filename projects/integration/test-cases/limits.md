# Sınırlar

Kimlik öneki: `TC-ENT-DC` (sıra, plan numarasıyla aynı: TC-ENT-DC-05 = E2E-DC-05). Kapsam: Aynı saat için yarış, saat dilimi, aynı gün, misafirden talebe, kurum yöneticisi, web widget'ı (plan Faz 3).

Senaryolar MediFinder 1.6.7 ↔ DoctorCalendar uçtan uca planından (`projects/medifinder/test-plans/9ad24e77-0942703b/e2e-doctorcalendar.md`, 7 Kasım 2026) çevrildi; "MF" adımları MediFinder'da, "DC" adımları DoctorCalendar uygulamasında yapılır. Ortam, hesaplar, durma kuralları ve geliştiriciye sorular plandadır. Kayıt açan her adım (talep, onay, red, iptal, vardiya, hizmet) koşudan önce tester onayı ister; her talebin `RND-…` numarası plandaki sonuç tablosuna yazılır.

### TC-ENT-DC-12 · Aynı saat için yarış (E2E-DC-12)

- **Plan:** `E2E-DC-12`, `projects/medifinder/test-plans/9ad24e77-0942703b/e2e-doctorcalendar.md`
- **Öncelik:** P1 · **Rol:** hasta; hekim
- **İlgili:** TC-UZMAN-014 (4)
- **Ön koşul ve test verisi:** Emülatörde MF 1.6.7, aynı hasta hesabı. Onay alındı.
- **Otomasyon:** Engelli. Engel: gerçek cihaz (iki cihaz aynı anda); onay gerekli (talep gönderir).
- **Son koşu (7–12 Kasım):** Geçti · Telefon, emulator-5556 (MF 251 ×2), DC · 1–4 geçti; 1–3 MF 251 ile iki cihazda tekrarlandı (ilk koşu emülatörde MF 250 ile). 409 sonrası hata bildirimi, seçim düştü, saat soluk; telefon pencereyi kapatınca kilit API'de hemen bırakıldı. Gözlem: istemci saatleri kısa süre önbellekte tutuyor (aynı pencerede gün değiştirmek ya da 2 sn içinde yeniden açmak yenilemiyor).

**Adımlar**
1. MF ×2: Telefon ve emülatörde A, aynı gün ve aynı saat. Önce telefonda "Devam et".
2. MF (emülatör): "Devam et".
3. MF (telefon): Pencereyi kapat.
4. MF (emülatör) + DC: Emülatör "Tarih ve saat" adımında bir saat seçili beklerken DC'de Create ile aynı saate randevu aç; sonra emülatörde "Devam et".

**Beklenen sonuç**
- 1: Telefonda onay adımı (kilit).
- 2: Sunucunun mesajıyla hata bildirimi (409 `slot_taken`); seçim düşer, saatler yenilenir, saat dolu. Bildirimde ham tarih listesi yok.
- 3: Kilit bırakılır.
- 4: 2'deki gibi hata; saat dolu görünür.

### TC-ENT-DC-13 · Saat dilimi (E2E-DC-13)

- **Plan:** `E2E-DC-13`, `projects/medifinder/test-plans/9ad24e77-0942703b/e2e-doctorcalendar.md`
- **Öncelik:** P2 · **Rol:** hasta; hekim
- **İlgili:** TC-UZMAN-013 (2), rapor 6.6
- **Ön koşul ve test verisi:** Emülatör. Bitince saat dilimi geri alınır.
- **Otomasyon:** Engelli. Engel: onay gerekli (talep gönderir).
- **Son koşu (7–12 Kasım):** Kısmen · Telefon; emulator-5556 (Londra) · RND-21861262, RND-05982344 · MF her yerde kurum saatinde: Londra saat diliminde de ızgara, sonuç ve Randevular 17:00 (1–2 geçti). **DC aynı talebi cihaz saatinde gösteriyor** (17:00 Kabul → 15:30; DC 1.0.2'de de sürüyor) (3 kaldı). DC ana sayfa sayaç çelişkisi ve kart takvimi "bugün" gözlemleri 8 Kasım koşusundan.

**Adımlar**
1. Emülatör: Sistem saat dilimini İstanbul dışına al (ör. Londra). MF'yi yeniden aç.
2. MF: A'nın "Tarih ve saat" adımı.
3. MF + DC: (Onay alındıysa) bir talep gönder; DC'de saatine bak. MF "Randevular"daki saatine bak.

**Beklenen sonuç**
- 1: —
- 2: "Saatler kurumun yerel saatine göre gösteriliyor."; saatler DC'deki vardiyayla aynı duvar saatinde.
- 3: DC'deki saat, MF'de seçilen duvar saatiyle aynı; "Randevular" kurum saatinde.

### TC-ENT-DC-14 · Aynı gün randevusu (E2E-DC-14)

- **Plan:** `E2E-DC-14`, `projects/medifinder/test-plans/9ad24e77-0942703b/e2e-doctorcalendar.md`
- **Öncelik:** P1 · **Rol:** hasta; hekim
- **İlgili:** 5 Kasım F1, AC-4
- **Ön koşul ve test verisi:** Bugün için vardiya, şu andan sonra boş saat var.
- **Otomasyon:** Engelli. Engel: onay gerekli (bugüne talep gönderir).
- **Son koşu (7–12 Kasım):** Kısmen · Telefon, DC · RND-21861262 · Kabul'de 9 Kasım "Bugün": geçmiş saat yok, boş saatler DC Oluştur listesiyle aynı (F1 görülmedi), bugüne talep DC takviminde. 8 Kasım 13:09 Kabul'da ilk saat 15:30 (≈2 sa önceden bildirim, soru 2). DC'nin "bugün"ü cihaz tarihi olduğu için DC tarafında "bugün" ayrımı yapılamadı.

**Adımlar**
1. MF: A'nın gün şeridinde "Bugün"e bak.
2. DC: Bugünü takvimde ve Create'te aç.
3. MF + DC: (Onay alındıysa) bugüne talep gönder.

**Beklenen sonuç**
- 1: Şu andan sonraki boş saatler var; geçmiş saatler yok.
- 2: MF ile aynı boş saatler. F1: takvim "free time" gösterip Create "No available times" diyorsa bulgu sürüyor.
- 3: DC'de bugünün takviminde bekleyen talep.

### TC-ENT-DC-15 · Misafirden girişe ve talebe (E2E-DC-15)

- **Plan:** `E2E-DC-15`, `projects/medifinder/test-plans/9ad24e77-0942703b/e2e-doctorcalendar.md`
- **Öncelik:** P1 · **Rol:** hasta; hekim; misafir
- **İlgili:** TC-UZMAN-012 (7), 5 Kasım F8, rapor 6.6
- **Ön koşul ve test verisi:** Emülatörde temiz başlangıç, misafir.
- **Otomasyon:** Engelli. Engel: onay gerekli (talep gönderir).
- **Son koşu (7–12 Kasım):** Geçti · emulator-5556 (MF 251), emulator-5554 (MF 250), DC · RND-94320978 · 1–3 MF 251'de geçti (giriş penceresi; girişsiz kapatınca pencere açılmıyor, seçim korunuyor; girişten sonra pencere aynı hizmet ve günle 2. adımda açılıyor). 4: RND-94320978 (MF 250) DC'de "Onay bekliyor" (saat cihaz saatiyle).

**Adımlar**
1. MF: Misafir olarak hekimin profilinde A'yı seç, "Randevu al".
2. MF: Giriş yapmadan kapat.
3. MF: Yeniden "Randevu al"; hasta hesabıyla giriş yap.
4. MF + DC: (Onay alındıysa) talebi gönder.

**Beklenen sonuç**
- 1: Giriş penceresi ("Medifinder'a Hoş Geldiniz").
- 2: Randevu penceresi açılmaz; kart çalışmaya devam eder.
- 3: Giriş bitince randevu penceresi aynı hizmetle açılır (F8'in mobil karşılığı: seçim kaybolmamalı). Girişte profil tamamlama ekranı çıkarsa pencere yanlış ekranda açılmamalı.
- 4: DC'ye düşer (E2E-DC-05, 4–5).

### TC-ENT-DC-16 · Kurum yöneticisinin "Takvimim"i (E2E-DC-16)

- **Plan:** `E2E-DC-16`, `projects/medifinder/test-plans/9ad24e77-0942703b/e2e-doctorcalendar.md`
- **Öncelik:** P2 · **Rol:** hasta; kurum yöneticisi
- **İlgili:** TC-ROL-012 (3–4), TC-UZMAN-015
- **Ön koşul ve test verisi:** Kurum yöneticisi hesabı. (6 Kasım'da bu hesap girişte reddedildi; önce Hesaplar sayfasındaki kaydın düzeldiği denetlenir.)
- **Otomasyon:** Yazılabilir: kurum yöneticisi hesabıyla; "Takvimim" oturum açar, veri yazmaz. 2 için uçak modu (`setAirplaneMode`).
- **Son koşu (7–12 Kasım):** Kısmen · emulator-5556 (kurum profili), telefon (hasta) · 1: "Takvimim" kurum profilinde ilk satır, dokununca `dev.doctorcalendar.com/auth/mf` Chrome'da açılıyor (Vercel engeli test ortamına özgü, soru 6). 2: uçak modunda uygulamanın genel "İnternet bağlantısı yok" ekranı çıkıyor; "Takvimim"e özgü hata sınanamadı. 3 geçti: kurum profilinde hekim seçimi ve onayda "Kurum" satırı. Hekim olmayan ayrı kurum yöneticisi hesabıyla denenmedi.

**Adımlar**
1. MF: Kurum yöneticisi olarak İşletmem; "Takvimim".
2. MF: Sunucuya ulaşılamazken (uçak modu) dokun.
3. MF (hasta): Hekim bu kurumdaysa kurumun profilinde randevu kartına bak.

**Beklenen sonuç**
- 1: İlk satır; dokununca DoctorCalendar giriş sayfası açılır. Hesabı yoksa uygulamadan çıkılmaz: "Henüz bir DoctorCalendar hesabınız yok.".
- 2: "DoctorCalendar'a şu an ulaşılamıyor. Lütfen tekrar deneyin." ya da "DoctorCalendar açılamadı.".
- 3: TC-UZMAN-015: "Randevu için hekim seç", hekim satırı; akış E2E-DC-05 gibi, onayda "Kurum" satırı. Hekim kurumda değilse adım atlanır.

### TC-ENT-DC-17 · Web widget'ı ile mobil uygulama (isteğe bağlı) (E2E-DC-17)

- **Plan:** `E2E-DC-17`, `projects/medifinder/test-plans/9ad24e77-0942703b/e2e-doctorcalendar.md`
- **Öncelik:** P2 · **Rol:** hasta; hekim
- **İlgili:** 5 Kasım AC-8, AC-9
- **Ön koşul ve test verisi:** Onay alındı. Tarayıcı.
- **Otomasyon:** Elle kalır: web widget'ı tarayıcıda (dev.medifinder.com).
- **Son koşu (7–12 Kasım):** Koşulmadı · İsteğe bağlı.

**Adımlar**
1. Web: dev.medifinder.com'da hekimin sayfasındaki widget'tan aynı hasta hesabıyla talep gönder.
2. MF: A'nın o günü; 5 dk sonra "Randevular".
3. DC: Talebe bak.

**Beklenen sonuç**
- 1: Talep no.
- 2: Saat dolu; talep "Randevular"da "Yanıt bekliyor".
- 3: E2E-DC-05, 4–5 ile aynı alanlar; web ve mobil talepleri arasında fark (e-posta, kaynak) varsa kaydet.
