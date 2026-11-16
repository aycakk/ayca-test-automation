# Talep MF → DC → MF

Kimlik öneki: `TC-ENT-DC` (sıra, plan numarasıyla aynı: TC-ENT-DC-05 = E2E-DC-05). Kapsam: Saat kilidi, talep gönderme, hekimin onayı, reddi, taşıması, durumlar, DC'de açılan randevu, online randevu (plan Faz 2).

Senaryolar MediFinder 1.6.7 ↔ DoctorCalendar uçtan uca planından (`projects/medifinder/test-plans/9ad24e77-0942703b/e2e-doctorcalendar.md`, 7 Kasım 2026) çevrildi; "MF" adımları MediFinder'da, "DC" adımları DoctorCalendar uygulamasında yapılır. Ortam, hesaplar, durma kuralları ve geliştiriciye sorular plandadır. Kayıt açan her adım (talep, onay, red, iptal, vardiya, hizmet) koşudan önce tester onayı ister; her talebin `RND-…` numarası plandaki sonuç tablosuna yazılır.

### TC-ENT-DC-04 · Saat kilidi DC'de görünür mü (E2E-DC-04)

- **Plan:** `E2E-DC-04`, `projects/medifinder/test-plans/9ad24e77-0942703b/e2e-doctorcalendar.md`
- **Öncelik:** P1 · **Rol:** hasta; hekim
- **İlgili:** TC-UZMAN-014 (1–3)
- **Ön koşul ve test verisi:** E2E-DC-02. Hasta telefonda, hekim DC'de.
- **Otomasyon:** Engelli. Engel: onay gerekli (5 dakikalık saat kilidi açar).
- **Son koşu (7–12 Kasım):** Geçti · Telefon (MF 251), DC · Sayaç "4:58 boyunca ayrıldı"; DC Oluştur saat listesinde kilitli saat yok (DC takvim kilidi göstermiyor); süre dolunca "Tarih ve saat"e dönüş ve seçim düşüyor (uyarı metni yakalanmadı); "Geri" ve kapatma kilidi 3–4 sn içinde bırakıyor. Önce hasta telefonu doğrulandı (kurgusal ABD no, dev OTP).

**Adımlar**
1. MF: A için yarın bir saat seç, "Devam et"e dokun.
2. DC: Create ile aynı saate randevu açmayı dene; takvimde o saate bak.
3. MF: "Geri"ye dokun.
4. DC: Aynı saate yeniden bak.
5. MF: Saati yeniden seç, "Devam et", onay adımında 5 dk bekle.
6. DC: Aynı saate bak.
7. MF: Saati seç, "Devam et", sonra pencereyi aşağı çekerek kapat.
8. DC + MF: DC'de saate bak; MF'de pencereyi yeniden aç.

**Beklenen sonuç**
- 1: "Onay" adımı; "Bu saat sizin için 05:00 boyunca ayrıldı" geri sayar.
- 2: Saat sunulmaz ya da tutulmuş görünür (doğrulanmalı: DC'nin kilidi nasıl gösterdiği bilinmiyor).
- 3: "Tarih ve saat" adımı; saat yeniden seçilebilir.
- 4: Saat boş.
- 5: "Saat ayırma süresi doldu. Lütfen saati yeniden seçin."; "Tarih ve saat" adımına dönülür, seçim düşer.
- 6: Saat boş.
- 7: Pencere kapanır.
- 8: İki tarafta da saat boş (kapatma kilidi bırakır).

### TC-ENT-DC-05 · Talep gönderme ve DC'ye düşmesi (E2E-DC-05)

- **Plan:** `E2E-DC-05`, `projects/medifinder/test-plans/9ad24e77-0942703b/e2e-doctorcalendar.md`
- **Öncelik:** P0 · **Rol:** hasta; hekim
- **İlgili:** TC-UZMAN-013, TC-PROFIL-013 (3), 5 Kasım AC-9, F3
- **Ön koşul ve test verisi:** E2E-DC-02. Onay alındı (bölüm 3, kural 4).
- **Otomasyon:** Engelli. Engel: onay gerekli (randevu talebi gönderir).
- **Son koşu (7–12 Kasım):** Kısmen · Telefon, DC · RND-21861262 · 1, 2, 4, 6 geçti; 3 (SMS) kontrol edilemedi (kurgu no). 5 kısmen: ad, telefon, e-posta doğru; **RND ve "MediFinder" kaynak etiketi DC ayrıntısında yok** (F3 sürüyor). DC saati cihaz diliminde 08:30 (MF 10:00). MF kartında yer "Ayça Ka, İzmir, Türkiye" (hasta konumu da klinik konumu da İzmir; kaynak belirsiz, bkz. soru 11). 7 API ile doğrulandı (emülatör misafir).

**Adımlar**
1. MF: A, yarın bir saat, "Devam et". Onay adımını oku.
2. MF: "Talebi gönder".
3. Telefon: SMS kutusuna bak.
4. DC: Bekleyen taleplere ve takvime bak.
5. DC: Talebin ayrıntısını **ilk kez** aç.
6. MF: "Kapat"; Sen panosuna ve "Randevular" ekranına bak.
7. MF (emülatör): Aynı hekimin aynı gününü aç.

**Beklenen sonuç**
- 1: "Talebinizi kontrol edin"; hastanın adı ve maskeli doğrulanmış telefonu; özet: hizmet, tarih ve saat, görüşme türü, ücret.
- 2: "Randevu talebiniz iletildi"; talep no `RND-…`, "Yanıt bekliyor". `RND` numarasını bölüm 6'ya yaz.
- 3: "Talep detaylarını telefon numaranıza gönderdik." satırı doğruysa SMS gelir. Gelmezse bulgu adayı (rapor 7, soru 3).
- 4: Talep doğru gün ve saatte (kurum saat dilimi), doğru hizmet ve süreyle, onay bekliyor durumunda.
- 5: Hasta adı ve telefonu MF hesabıyla aynı; e-posta dolu (F3: "No email address" olmamalı); talep no `RND-…` görünür (F3); "MediFinder" kaynak etiketi ilk açılışta görünür (F3).
- 6: Sen panosunda yaklaşan randevu kartı; "Randevular"da "Yaklaşan" altında hizmet, "Yanıt bekliyor", hekim ve uzmanlık, yer, tarih ve saat; takvimde gün işaretli.
- 7: Talep edilen saat dolu (soluk).

### TC-ENT-DC-06 · Hekimin onayı MF'ye dönüyor (E2E-DC-06)

- **Plan:** `E2E-DC-06`, `projects/medifinder/test-plans/9ad24e77-0942703b/e2e-doctorcalendar.md`
- **Öncelik:** P0 · **Rol:** hasta; hekim
- **İlgili:** TC-PROFIL-013, 5 Kasım F2
- **Ön koşul ve test verisi:** E2E-DC-05'in talebi.
- **Bulgu adayı:** Hasta, onayı görmek için ekrandan çıkıp 5 dk sonra dönmek ya da uygulamayı yeniden açmak zorunda. Ürün kararı mı, sorulur (bölüm 8).
- **Otomasyon:** Engelli. Engel: onay gerekli (talebi onaylar).
- **Son koşu (7–12 Kasım):** Geçti · Telefon, DC · RND-21861262 · Onay 22:51:55; MF "Onaylandı" 22:56:14 (liste 5 dk taze); push "Randevunuz onaylandı" anında geldi (plan beklemiyordu); push ile liste 4 dk çelişti. DC onayda hasta bildirim seçeneği sormuyor.

**Adımlar**
1. DC: Talebi onayla (hasta bildirim kutularını not et).
2. MF: "Randevular" açıkken bekle; sonra geri çıkıp yeniden gir.
3. MF: 5 dk sonra "Randevular"a yeniden gir.
4. MF: Uygulamayı kapatıp aç; Sen panosuna bak.
5. MF + telefon: Bildirimler sekmesine, push'a ve SMS'e bak.

**Beklenen sonuç**
- 1: DC'de onaylı.
- 2: Kod: liste 5 dk taze sayılır, çekerek yenileme yok. Rozetin hemen değişmemesi beklenebilir; ne zaman "Onaylandı" olduğunu kaydet.
- 3: "Onaylandı".
- 4: Panoda da "Onaylandı".
- 5: 1.6.7'de randevu bildirim türü yok: MF'de bildirim beklenmez (F2 açık kalır, kaydet). DC hastaya SMS gönderdiyse içeriğini kaydet.

- **Bulgu adayı:** Hasta, onayı görmek için ekrandan çıkıp 5 dk sonra dönmek ya da uygulamayı yeniden açmak zorunda. Ürün kararı mı, sorulur (bölüm 8).

### TC-ENT-DC-07 · Hekimin reddi ve iptali (E2E-DC-07)

- **Plan:** `E2E-DC-07`, `projects/medifinder/test-plans/9ad24e77-0942703b/e2e-doctorcalendar.md`
- **Öncelik:** P1 · **Rol:** hasta; hekim
- **İlgili:** TC-PROFIL-013, 5 Kasım AC-10, F16, F18
- **Ön koşul ve test verisi:** Onay alındı. İki yeni talep (A, farklı saatler).
- **Otomasyon:** Engelli. Engel: onay gerekli (talebi reddeder ve iptal eder).
- **Son koşu (7–12 Kasım):** Kısmen · Telefon, DC · RND-27228327, RND-02893519 · DC'de reddet yok (bekleyeni iptal = "Randevu talebiniz kabul edilmedi" push'u), iptalde neden alanı yok. Saatler boşaldı (5 geçti). **İptal edilen T2 ve T3 saatleri geçene kadar MF "Randevular"da hiç görünmedi**; saatleri geçince "Geçmiş"te "İptal edildi" olarak çıktı (T2 için de "Kabul edilmedi" değil "İptal edildi").

**Adımlar**
1. MF: İki talep gönder (T2, T3). `RND` numaralarını yaz.
2. DC: T2'yi reddet (DC uygulamasında red varsa; yoksa onaylamadan iptal).
3. DC: T3'ü onayla, sonra nedenle iptal et.
4. MF: 5 dk sonra "Randevular"a gir.
5. MF: A'nın "Tarih ve saat" adımında T2 ve T3'ün saatlerine bak.

**Beklenen sonuç**
- 1: İkisi "Yanıt bekliyor".
- 2: —
- 3: DC'de iptal; History'de neden. Haftalık sayımlar iptali saymamalı (F18).
- 4: T3 "İptal edildi". T2 "İptal edildi" ya da listeden düşer. T2 rozetsiz görünürse sunucu tanınmayan bir durum gönderiyordur (ör. `declined`): bulgu adayı (bölüm 2.3, "Rozetler"). İptal edilen yaklaşan randevunun "Yaklaşan"da mı "Geçmiş"te mi durduğunu kaydet.
- 5: İki saat yeniden boş.

### TC-ENT-DC-08 · Hekimin randevuyu taşıması (E2E-DC-08)

- **Plan:** `E2E-DC-08`, `projects/medifinder/test-plans/9ad24e77-0942703b/e2e-doctorcalendar.md`
- **Öncelik:** P1 · **Rol:** hasta; hekim
- **İlgili:** TC-PROFIL-013, 5 Kasım AC-7
- **Ön koşul ve test verisi:** E2E-DC-06'nın onaylı randevusu.
- **Otomasyon:** Engelli. Engel: DC mobil uygulamasında taşıma yok (web paneli Vercel girişinin arkasında).
- **Son koşu (7–12 Kasım):** Engelli · DC mobil uygulamasında taşıma yok; web paneli Vercel girişine takılı.

**Adımlar**
1. DC: Randevuyu başka gün ve saate taşı.
2. MF: 5 dk sonra "Randevular".
3. MF: A'nın eski ve yeni gününe bak.

**Beklenen sonuç**
- 1: DC'de yeni saat.
- 2: Kartta yeni tarih ve saat; takvim işareti yeni günde. Rozet "Onaylandı" kalır (sunucu `rescheduled` gibi başka durum gönderirse rozetsiz: bulgu adayı).
- 3: Eski saat boş, yeni saat dolu.

### TC-ENT-DC-09 · Randevu durumları: geldi, tamamlandı, gelinmedi (E2E-DC-09)

- **Plan:** `E2E-DC-09`, `projects/medifinder/test-plans/9ad24e77-0942703b/e2e-doctorcalendar.md`
- **Öncelik:** P1 · **Rol:** hasta; hekim
- **İlgili:** TC-PROFIL-013 (3)
- **Ön koşul ve test verisi:** Bugün için iki onaylı randevu (E2E-DC-14 ya da, aynı gün alınamazsa, E2E-DC-10 ile DC'de açılmış).
- **Otomasyon:** Engelli. Engel: DC mobil uygulamasında geldi, tamamlandı, gelinmedi durumları yok.
- **Son koşu (7–12 Kasım):** Engelli · DC mobilde geldi/odada/tamamlandı/gelinmedi yok; web paneli gerekiyor.

**Adımlar**
1. DC: Birinci randevuyu "geldi", sonra "odada" yap.
2. DC: Birinciyi tamamla.
3. DC: İkinciyi "gelinmedi" yap.
4. MF: Sen panosuna bak.

**Beklenen sonuç**
- 1: MF'de "Onaylandı" kalır (`arrived`, `in_room`).
- 2: MF'de "Geçmiş" altında "Tamamlandı".
- 3: MF'de "Gelinmedi".
- 4: Panoda yalnız yaklaşanlar (en çok 3): tamamlanan ve gelinmeyen panoda yok.

### TC-ENT-DC-10 · DC'de açılan randevu MF'de (E2E-DC-10)

- **Plan:** `E2E-DC-10`, `projects/medifinder/test-plans/9ad24e77-0942703b/e2e-doctorcalendar.md`
- **Öncelik:** P2 · **Rol:** hasta; hekim
- **İlgili:** 5 Kasım AC-5, AC-8
- **Ön koşul ve test verisi:** Onay alındı.
- **Otomasyon:** Engelli. Engel: onay gerekli (DC'de randevu açar).
- **Son koşu (7–12 Kasım):** Geçti · Telefon, DC · — (DC kaynaklı) · DC randevusu doğrudan onaylı; MF ızgarasında saat dolu; hastanın MF "Randevular"ına "Onaylandı" olarak düşüyor.

**Adımlar**
1. DC: Create ile yarın bir saate, hasta hesabının telefonu ve adıyla randevu aç.
2. MF: A'nın yarınki ızgarasına bak (30 sn sonra yeniden aç).
3. MF: Hastanın "Randevular"ına bak (5 dk sonra).

**Beklenen sonuç**
- 1: DC'de randevu.
- 2: Saat dolu.
- 3: Beklenen bilinmiyor: DC'de açılan randevu hastanın MF listesine düşüyor mu (bölüm 8, soru 4)? Sonucu kaydet.

### TC-ENT-DC-11 · Online randevu ve "Görüşmeye katıl" (E2E-DC-11)

- **Plan:** `E2E-DC-11`, `projects/medifinder/test-plans/9ad24e77-0942703b/e2e-doctorcalendar.md`
- **Öncelik:** P1 · **Rol:** hasta; hekim
- **İlgili:** TC-UZMAN-013 (2), TC-PROFIL-013 (4), rapor 6.7
- **Ön koşul ve test verisi:** B aktif, görüşme bağlantısı tanımlı. Onay alındı. Gerçek cihaz (telefon).
- **Otomasyon:** Engelli. Engel: online hizmet DC uygulamasından kurulamıyor.
- **Son koşu (7–12 Kasım):** Engelli · Online hizmet DC uygulamasından kurulamıyor.

**Adımlar**
1. MF: B'yi seç; "Tarih ve saat"te "Online"a bak, bir saat seçip talebi gönder.
2. DC: Talebi aç ve onayla.
3. MF: 5 dk sonra "Randevular".
4. MF: "Görüşmeye katıl"a dokun.
5. MF: Klinikte randevunun kartına bak.

**Beklenen sonuç**
- 1: Onay ve sonuç adımında görüşme türü online.
- 2: DC'de görüşme türü online, görüşme bağlantısı var.
- 3: Kartta yer "Online", "Onaylandı", "Görüşmeye katıl".
- 4: Bağlantı tarayıcıda ya da görüşme uygulamasında açılır; açılamazsa "Görüşme bağlantısı açılamadı.".
- 5: "Görüşmeye katıl" yok.
