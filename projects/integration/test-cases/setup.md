# Hazırlık ve hekim kurulumu

Kimlik öneki: `TC-ENT-DC` (sıra, plan numarasıyla aynı: TC-ENT-DC-05 = E2E-DC-05). Kapsam: Ortam doğrulama, "Takvimim" ile DC'ye geçiş, DC'deki kurulumun MF'ye yansıması (plan Faz 0–1).

Senaryolar MediFinder 1.6.7 ↔ DoctorCalendar uçtan uca planından (`projects/medifinder/test-plans/9ad24e77-0942703b/e2e-doctorcalendar.md`, 7 Kasım 2026) çevrildi; "MF" adımları MediFinder'da, "DC" adımları DoctorCalendar uygulamasında yapılır. Ortam, hesaplar, durma kuralları ve geliştiriciye sorular plandadır. Kayıt açan her adım (talep, onay, red, iptal, vardiya, hizmet) koşudan önce tester onayı ister; her talebin `RND-…` numarası plandaki sonuç tablosuna yazılır.

### TC-ENT-DC-00 · Ortam doğrulama (E2E-DC-00)

- **Plan:** `E2E-DC-00`, `projects/medifinder/test-plans/9ad24e77-0942703b/e2e-doctorcalendar.md`
- **Öncelik:** P0 · **Rol:** hekim
- **Amaç:** İki uygulamanın aynı ortamda (MF apiv3 ↔ dev DC) olduğunu kanıtlamak.
- **Durma:** Hiçbir DC uygulaması dev'e bağlı değilse DC tarafı dev web paneliyle sürdürülür ve bu karar sonuç tablosuna yazılır ya da ekipten paket beklenir.
- **Otomasyon:** Kısmen: `maestro/flows/setup/takvimim-opens-dc.yaml` (4: "Takvimim" dev adresine gider ve DC oturumu açılır). 1–3 elle (paket ve tarayıcı).
- **Son koşu (7–12 Kasım):** Geçti (geçici yolla) · Telefon, emülatör · DC → `apiv3.doctorcalendar.com` (MF test sunucusuyla aynı IP). "Takvimim" `dev.doctorcalendar.com/auth/mf` döndürüyor, Chrome'da Vercel girişine takılıyor; DC uygulamasının MF girişi yalnız kurumları sunuyor. Hekim DC uygulamasına `/auth/mf` kodu `www` bağlantısıyla verilerek girdi (2.1.1).

**Adımlar**
1. Mac: Emülatörde MF'yi 1.6.7 test paketiyle güncelle (`scripts/packages.sh use test 0942703b`, sonra koşu betiğinin kurulumu ya da panelin Paketler sayfası). `scripts/packages.sh device emulator-5554` ile oku.
2. DC (iki cihazda da): Hekim hesabıyla DC uygulamasına giriş yap.
3. Tarayıcı: dev.doctorcalendar.com'da aynı hekimle giriş yap; takvimini ve bekleyen taleplerini DC uygulamasındakiyle karşılaştır.
4. MF (telefon, hekim): İşletmem > "Takvimim"e dokun; açılan adresin host'unu not et (tarayıcıda açıldıysa adres çubuğundan).

**Beklenen sonuç**
- 1: `1.6.7 (250)`, `env: test`, `api_url` apiv3.
- 2: Giriş başarılı. Giriş reddedilirse o DC paketi büyük olasılıkla başka ortamda: not et.
- 3: Aynı hekim, aynı takvim, aynı kayıtlar olan uygulama dev'e bağlıdır; planın DC tarafı o cihazda koşar.
- 4: Host `dev.` ile başlamalı (doğrulanmalı).

- **Durma:** Hiçbir DC uygulaması dev'e bağlı değilse DC tarafı dev web paneliyle sürdürülür ve bu karar sonuç tablosuna yazılır ya da ekipten paket beklenir.

### TC-ENT-DC-01 · "Takvimim" ile DoctorCalendar'a ilk geçiş (E2E-DC-01)

- **Plan:** `E2E-DC-01`, `projects/medifinder/test-plans/9ad24e77-0942703b/e2e-doctorcalendar.md`
- **Öncelik:** P1 · **Rol:** hekim; kurum yöneticisi
- **İlgili:** TC-ROL-012 (1, 2, 5), TC-ROL-003, TC-LEAD-001
- **Ön koşul ve test verisi:** Hekim hesabı MF'de, telefonda.
- **Otomasyon:** Kısmen: `maestro/flows/setup/takvimim-opens-dc.yaml` (1–3). 4–6 yazılabilir: oturum açar, veri yazmaz.
- **Son koşu (7–12 Kasım):** Kısmen · Telefon · 1 geçti (hekimde "Takvimim" 2. satır, kodla uyumlu; plan düzeltildi). 2 geçti (`dev.doctorcalendar.com/auth/mf`, Chrome). 3 Engelli (Vercel girişi); DC uygulamasına kodla girildi, ek şifre sorulmadı. 4 geçti (Chrome'dan geri tuşuyla İşletmem açık; uygulama ikonuyla dönünce ana sayfa açıldı). 5 geçti (iki hızlı dokunuş, tek intent). 6 geçti: kullanılmış kod DC uygulamasında "Bağlantının süresi doldu – Bu giriş bağlantısı kullanılmış ya da süresi dolmuş."

**Adımlar**
1. MF: Sen > İşletmem; "Genel özellikler"in ilk satırlarına bak.
2. MF: "Takvimim"e dokun.
3. DC / tarayıcı: Açılan sayfada hekimin kendi takvimine giriş yapılmış mı bak.
4. MF: Uygulamaya dön.
5. MF: "Takvimim"e art arda iki kez hızlıca dokun.
6. Tarayıcı: 2. adımda açılan adresi 60 sn sonra yeni sekmede yeniden aç.

**Beklenen sonuç**
- 1: Hekimde ilk satır "Gönderilerim", ikinci "Takvimim" (dış bağlantı oku ↗); kurum yöneticisinde ilk satır "Takvimim". Kod hekimde "Gönderilerim"i listenin başına ekliyor (`src/app/screens/you/business/config.ts`); TC-ROL-012 adım 1'deki "ilk satır" beklentisi hekim için düzeltilmeli (2026-11-08 telefonda görüldü).
- 2: Uygulamadan çıkılır; takvim yoksa açılır. Adresin host'unu sahiplenen DC uygulaması kuruluysa o, değilse tarayıcı açılır. Telefondaki DC yalnız `www.doctorcalendar.com`'u sahiplendiği için dev adresi tarayıcıda açılabilir: hata değil, not.
- 3: Ek şifre sormadan hekimin takvimi açılır (tek kullanımlık adres) (doğrulanmalı).
- 4: İşletmem açık kalır.
- 5: Tek geçiş olur.
- 6: Adres ikinci kez giriş yaptırmaz (tek kullanımlık).

### TC-ENT-DC-02 · DC'de vardiya ve hizmet kurulumu, MF'de randevu kartı (E2E-DC-02)

- **Plan:** `E2E-DC-02`, `projects/medifinder/test-plans/9ad24e77-0942703b/e2e-doctorcalendar.md`
- **Öncelik:** P0 · **Rol:** hasta; hekim
- **İlgili:** TC-UZMAN-012 (1–4), 5 Kasım AC-1, F4, F5
- **Ön koşul ve test verisi:** E2E-DC-01. Hasta hesabı telefonda MF'de.
- **Kaydet:** Vardiya ve hizmet kaydından MF'de kartın görünmesine kadar geçen süre.
- **Otomasyon:** Engelli. Engel: onay gerekli (DC'de vardiya ve hizmet yazar, hastalara görünür).
- **Son koşu (7–12 Kasım):** Kısmen · Telefon (DC hekim, MF hasta), emülatör (MF misafir) · 1 geçti (Paz, Pzt, Sal 09:00–18:00 her hafta; Müsaitlik'e yansıdı). 2 kısmen (A = "Muayene" 500 TRY; B online DC uygulamasından kurulamıyor; çeviri adları silindi, bulgu adayı). 3 geçti: kart vardiyadan ~10–11 dk sonra çıktı, satırlar DC ile aynı, en erken 8 Kasım (misafir ve hasta). 4 geçti: seçimsiz "Randevu al" pasif; seçince pencere "Adım 2 / 3 · Tarih ve saat", "Ayça Ka". 5 geçti: Paz/Pzt/Sal etkin, Çar–Cum pasif; bugün 15:30–17:30, Pzt ve Sal 18'er saat, API ve DC vardiyasıyla aynı; saat dilimi notu var. 6 geçti (hekimin kendi profilinde kart yok). Fiyatın onay adımında görünmesi Faz 2'de (kilit gerekir).

**Adımlar**
1. DC: Working Hours: bugün, yarın ve bir gün daha için vardiya (ör. 09:00–18:00).
2. DC: Service Catalog: iki hizmet. A: klinikte, 30 dk, ücretli. B: online, 20 dk, ücretsiz; görüşme bağlantısı tanımlı.
3. MF (hasta): Hekimin profilini aç; üst kartın altına kaydır.
4. MF (hasta): Hizmet seçmeden "Randevu al"a bak; A'yı seçip "Randevu al"a dokun.
5. MF + DC: Gün şeridindeki boş günleri ve bir günün saat ızgarasını DC takvimindeki aynı günle karşılaştır.
6. MF (hekim): Hekim hesabıyla kendi profiline bak.

**Beklenen sonuç**
- 1: Kaydedilir; takvimde boş saatler görünür. Gün adı ve tarih doğru (F4).
- 2: İkisi aktif. Kurulum adımları tamamlanıyor (F5: "Define a service" 3/4'te kalmamalı).
- 3: "Randevu için hizmet seç" kartı. A ve B satırları: ad, "30 dakika" / "20 dakika", "Klinikte" / "Online", "En erken …" DC'deki ilk boş günle aynı. Kartta fiyat yok (kod gereği); fiyat pencerenin onay adımında: ücretli ise tutar, DC'de 0 girildiyse "Ücretsiz", boşsa satır yok. Kart vardiya kaydından ~10 dk sonra çıkabilir (2.1.2).
- 4: Seçimsiz pasif. Seçince "Randevu talebi oluşturun" penceresi "Tarih ve saat" adımında, hekimin adıyla.
- 5: Aynı günler açık, aynı saatler boş. Saatler hizmet süresine göre bölünmüş.
- 6: Randevu kartı görünmez.

### TC-ENT-DC-03 · DC'deki değişikliklerin MF'ye yansıması (E2E-DC-03)

- **Plan:** `E2E-DC-03`, `projects/medifinder/test-plans/9ad24e77-0942703b/e2e-doctorcalendar.md`
- **Öncelik:** P1 · **Rol:** hasta; hekim
- **İlgili:** TC-UZMAN-012, TC-UZMAN-013 (2)
- **Ön koşul ve test verisi:** E2E-DC-02.
- **Otomasyon:** Engelli. Engel: onay gerekli (DC'de vardiya ve hizmet değiştirir).
- **Son koşu (7–12 Kasım):** Geçti · Telefon (DC hekim, MF hasta) · Vardiya ve hizmet değişiklikleri MF'ye yansıdı; son vardiya silinince kart ≈15 dk sonra kalktı, geri alınınca ≈12 dk sonra döndü (profil `bookable` gecikmesi, bulgu adayı). Eşli hizmetler pencerede İngilizce adla (bulgu adayı). Değişiklikler geri alındı.

**Adımlar**
1. DC: A'nın fiyatını ve süresini değiştir.
2. MF: 30 sn sonra profili kapatıp yeniden aç.
3. DC: B'yi pasifle.
4. MF: Profili yeniden aç.
5. DC: Yarınki vardiyayı sil.
6. MF: Pencerede A'nın "Tarih ve saat" adımını aç.
7. DC: Bütün vardiyaları kapat (ya da bütün hizmetleri pasifle).
8. MF: Profili yeniden aç.
9. DC: Vardiyaları ve B'yi geri aç (E2E-DC-02 durumu).

**Beklenen sonuç**
- 1: —
- 2: Kartta yeni fiyat ve süre; saat ızgarası yeni süreye göre.
- 3: —
- 4: B kartta ve "Tüm hizmetleri göster"de yok.
- 5: —
- 6: Yarın soluk (boş saat yok).
- 7: —
- 8: "Şu an online randevu alınamıyor." ya da pencerede "Önümüzdeki haftalarda boş saat yok.". Kart hiç kaybolursa `calendar.bookable` değişmiştir: not et.
- 9: MF kartı E2E-DC-02'deki gibi.
