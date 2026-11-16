# 13 Kasım 2026 gün sonu test raporu: MediFinder 1.6.7 (256 → 257) ve DoctorCalendar 1.0.2 (21)

- **Hazırlanma:** 13 Kasım 2026, 16:45 (bütün saatler İstanbul, +03)
- **Amaç:** Bugün MF ve DC için koşulan bütün senaryo, case ve akışları sonuçlarıyla tek yerde toplamak; yayın kararına girdi olmak.
- **Kaynaklar:** Bugünkü dört çalışma oturumunun kayıtları, `reports/` altındaki koşu klasörleri (summary.md, maestro.log, build-info.txt), `reports/manual/2026-11-13-*` kanıt klasörleri, `docs/test-plans/` belgeleri, `docs/bug-reports/`, Linear yorumları ve `~/dr calender/` altındaki DC test belgeleri. Bu rapor için yeni test koşulmadı.

## İçindekiler

1. Özet ve yayın değerlendirmesi
2. Test edilen paketler, cihazlar, ortamlar
3. Günün zaman çizelgesi
4. MF otomatik akışlar (koşu koşu)
5. MF elle testler
6. MF Linear issue yeniden testleri
7. DC testleri
8. API hazırlık kontrolleri
9. Hatalar ve bulgular
10. Koşulmayanlar ve kapsam boşlukları
11. Dikkat edilmesi gereken çelişkiler
12. Kanıt konumları

---

## 1. Özet ve yayın değerlendirmesi

### 1.1 Bugün yapılan dört çalışma

| # | Çalışma | Saat | Paket | Cihaz | Ne yapıldı |
|---|---|---|---|---|---|
| A | Yeni build'den diff'e dayalı test planı | 00:03–13:54 | MF 256 (telefon), MF 254 = aynı commit (emülatör), DC 21 | Samsung SM-A176U1 + emülatör | 13 otomatik koşu, MF ve DC elle testleri, 23 edge case, 10 hata kaydı (BUG-019…028), 5 Linear issue, PDF rapor |
| B | Yayın öncesi kritik akışlar | 13:54–15:40 | MF 256 → **257**, DC 21 | Telefon (+ emülatör denemeleri) | 5 otomatik koşu, kritik 8 akış, MF → DC → MF randevu uçtan uca, teklif talebi ve BUG-025 yeniden testi |
| C | MF Linear issue yeniden testi | 13:57–15:03 | MF **257** | Telefon | MF-5855, 5856, 5857, 5858, 5859, 5862; Linear'a görselli yorum |
| D | DC DOC-800 Faz 1 taskları | 15:05–16:43 | DC 1.0.2 (21) Play | Emülatör (emulator-5560) | 35 Linear task için 210 case yazıldı; 26 task cihazda koşuldu; 5 hata |

### 1.2 Sayılarla

| Başlık | Sonuç |
|---|---|
| MF kritik akışlar, **257** (telefon, 15:01) | **6/8 geçti.** 2 kırmızı uygulama hatası değil: biri test kırılganlığı ("Diğer" ekranın altında, akış kaydırmıyor), biri test verisi (hekim kullanıcı adı tanımsız, mesajlaşma hiç sınanmadı) |
| MF randevu uçtan uca, 257 + DC 21 (elle) | **Geçti:** talep, DC'ye düşme, onay, saat değiştirme, iptal ve her adımın push bildirimi. 1 Orta bulgu adayı (saat değişikliği Randevularım'a yansımıyor) |
| MF teklif talebi + BUG-025 (Engelleyici), 257 | **Geçti, BUG-025 tekrarlanmadı** (sunucu tarafında düzelmiş görünüyor; uygulama kodu değişmedi) |
| MF Linear yeniden test, 257 | 6 issue: **4 düzelmiş** (5855, 5857, 5858, 5862), **1 kısmen** (5859), **1 hâlâ var** (5856) |
| MF otomatik, 256 (telefon, sabah) | 24 akıştan 11 geçti, 13 düştü; düşüşlerin hiçbiri uygulama hatası olarak sınıflanmadı (6 test kırılganlığı, 2 test verisi, 1 sunucu kesintisi, 4 nedeni incelenmedi) |
| MF otomatik, 254 = 256 kodu (emülatör, gece) | 59 akıştan 33 geçti, 26 düştü (14'ü emülatörde konum penceresi; bu, sonradan BUG-027 olarak kaydedildi) |
| MF otomatik, 256 (telefon, 14:14) | 11 akış koştu, 11'i geçti; kullanıcı kritik akışlara geçmek istediği için yarıda kesildi |
| MF edge case (lead, giriş, kayıt, klinik) | 23 senaryo: 9'u hatayla doğrulandı, 4'ü kısmen/beklemede, 10'u denenmedi |
| DC 21 (gece, telefon, elle) | 10 test: 4 geçti, 3 kısmen/görüldü, 2 bulgu adayı, 1 koşulamadı |
| DC 21 DOC-800 (emülatör) | 35 task: 9 geçti, 7 kısmen, 6 taskta 5 hata, 8 test edilemedi (hesap/veri yok ya da özellik kaldırılmış), 2 koşulmadı (süre), 1 elle (ağ izleme), 2 ana iş (DOC-800, DOC-573) |
| DC Faz 1 (DOC-800), Linear'a göre | Mobilde Done olan iş yok: 33 iş In Review, 1 In Progress, 1 Backlog. Teste göre 9'u Done'a hazır, 6'sı hatalı. Web'de 6 Done, 7 In Review, 2 Pending; web bugün test edilmedi (bkz. 7.4) |
| Canlı API hazırlığı (14:01) | 171 uç, **canlıda eksik 0** (gece 7 eksikti, kapanmış). Not: 256 kodu (`a93674e7`) ile tarandı, 257 kodu ile taranmadı |
| Hata kayıtları | Bugün 10 yeni kayıt (BUG-019…028); 5'i Linear'da (MF-5932…5936). 5'i Linear'a açılmadı. Ayrıca kayda geçmemiş 6 MF ve 5 DC hatası/bulgu adayı var |

### 1.3 Yayın değerlendirmesi

**Test edilen kapsamda MF 257 için açık, doğrulanmış bir yayın engeli görülmedi.** Bugünün tek Engelleyici hatası (BUG-025, teklif ayrıntısı çöküyor) 257'de tekrarlanmadı; giriş, oturum, profil, konsültasyon, acil durum ve randevu uçtan uca akışları 257'de geçti; canlı sunucuda eksik uç kalmadı.

Kararı verirken bilinmesi gerekenler:

| # | Risk | Önem | Durum |
|---|---|---|---|
| R1 | Yayınlanacak paketin **257** olduğu açıkça teyit edilmedi; 257'nin hangi commit'ten çıktığı da doğrulanmadı (build-info'da commit boş; `763be7c3` çıkarım). OTA kanalı `production`: açılışta daha yeni JS alabilir | Yüksek (süreç) | Teyit edilmeli |
| R2 | 257 üzerinde yalnız 8 kritik akış + elle akışlar koşuldu; **tam otomatik set 257'de hiç koşulmadı**. Geniş kapsam 256 ve emülatörde 254 ile koşuldu | Orta | Açık |
| R3 | **iOS hiç test edilmedi**; canlı sunucuda uçtan uca test yok (yalnız API uç taraması) | Yüksek | Açık |
| R4 | API hazırlığı 256 kodu için yapıldı; 257'deki commit API şeması dosyalarını da değiştiriyor | Orta | 257 için yeniden taranmalı |
| R5 | Açık Yüksek hata: **BUG-027** (Konum Doğruluğu kapalıyken konum penceresi sonsuz döngü; emülatörde 5/5, gerçek telefonda denenmedi, 250'de de vardı: gerileme değil) | Yüksek | Linear'da yok, 257'de denenmedi |
| R6 | Orta bulgular: DC'de saat değişince MF Randevularım eski saati gösteriyor (hasta yanlış saate gidebilir, Linear'da yok); BUG-023 / MF-5933 (şehirsiz ülke tüm ülke sayılıyor); BUG-026 / MF-5934 (giriş kilidinde ham sunucu metni); BUG-020 (takvimsiz hekimde "Yüklenemedi", doğrulanmalı) | Orta | Açık |
| R7 | BUG-025 düzeltmesi sunucuda; uygulama kodu değişmedi. Ad boş gelirse uygulama yine çökebilir. Kaydın ikinci belirtisi (yeni talep listede "Genel talep" başlığıyla) 257'de hâlâ görülüyor | Orta | Kayıt güncellenmedi |
| R8 | Kapsanmayan rol ve akışlar: hekimin MF tarafı, kurum yöneticisi (test hesabının şifresi reddediliyor), mesajlaşma, ödeme / liste satışı (Stripe), MF ile canlıda giriş | Orta–Yüksek | Açık |
| R9 | DC 21'de 5 yeni hata (PT-BR çevirisi yok, Apple Takvim bağlama hatası, hasta formunda ilçe yok, "Yakını" rolü "Kendisi" görünüyor, dev'de "Takvimim" dönüşü Chrome'a gidiyor) + 3 bulgu adayı (resmi tatiller boş, veri yokken gelmeme önerisi, "Bekleyen onay" kartı yanlış liste). Hiçbiri Linear'a açılmadı (kullanıcı kararı) | Orta | Açık |

---

## 2. Test edilen paketler, cihazlar, ortamlar

| Uygulama | Paket | Commit | Kaynak | Cihaz | Sunucu | Not |
|---|---|---|---|---|---|---|
| MF | 1.6.7 (256) | `a93674e7` (çıkarım; build-info'da boş) | Play dahili test, 11 Kas 15:59'da kurulu | Samsung SM-A176U1 (Android 16, R5GL65T2LKF) | test, `apiv3.medifinder.com` | 00:00–14:42 arası test edilen paket |
| MF | 1.6.7 (**257**) | `763be7c3` (çıkarım; doğrulanmadı) | Play, **14:42:51'de telefona kuruldu** (kritik koşunun ortasında) | Samsung SM-A176U1 | test, apiv3 (çalışırken prod bağlantısı yok, doğrulandı) | Yayın adayı |
| MF | 1.6.7 (254) | `a93674e7` | Kütüphane derlemesi (debug imza; OTA, push, analitik kapalı) | emulator-5560 (SW_QA_Redesign, Pixel 7, Android 16) | test, apiv3 | Gece emülatör koşuları bununla yapıldı (256 ile aynı kod) |
| MF | 1.6.7 (257) yerel derleme | `763be7c3` | Kütüphane derlemesi | — | — | İmza uyuşmazlığı yüzünden hiçbir cihaza kurulamadı |
| DC | 1.0.2 (21) | — | Play dahili test, telefonda 00:05'te 20 → 21 | Telefon (A, B), emülatör (D) | `apiv3.doctorcalendar.com` / dev | Gece emülatörde Play koruması açılışı engelledi; D çalışmasında emülatörde açıldı |
| Backend | `53b4a3f0 → f6abe9f4` | 157 commit | 13 Kas canlıya çıktı | — | — | Özet: `docs/backend-releases/2026-11-13-53b4a3f0-f6abe9f4.md` |

Hesaplar: test hastası "Ayca Ka", DC'de hekim "Ayça Ka" (kurum "Ayca Pazartesi Test"), DOC-800'de MF "Takvimim" ile giriş yapılan tek hekimli DC hesabı, kayıt testinde açılan `ilkqa1113`. iOS'ta bugün hiçbir şey koşulmadı.

**MF diff özeti (`0942703b → a93674e7`, 5 commit, 500 dosya):** arama baştan yazıldı (Keşfet odağı, "Tümü / Doktorlar · N / Kurumlar · N", Filtrele / Sırala / Harita), Figma teması, hekim/klinik Sen panosunda DoctorCalendar "Randevular" bölümü, profilde randevu kartı, ödemeli liste talebi (Stripe), "Yorum daveti" ve "Ana lokasyon" ayarları. 257'de (`763be7c3`) ek olarak profile sabit "Randevu Al" çubuğu ve 3 adımlı randevu penceresi geldi; acil durum, "Bunu mu demek istediniz?", filtreli boş durum, ızgara kartı ve kaydet ikonu düzeltmeleri var.

**DC diff özeti (20 → 21, APK'dan):** hesap dondur/kapat, günü boşalt, saati değiştir, çevrimdışı kuyruk ve çakışma, hassas randevu ve "Telefon kime ait", hasta düzenleme ve notlar, takip ekleme, resmi tatiller ve online saatler, gelmeme raporu, Português (Brasil).

---

## 3. Günün zaman çizelgesi

| Saat | Çalışma | Olay | Sonuç |
|---|---|---|---|
| 00:03 | A | "Build geldi, diff'ten plan yap, cihaz ve emülatörde koş, PDF hazırla" | — |
| 00:04–00:06 | A | Telefonda DC 20 → 21 (Play); MF için Play'de güncelleme yok | — |
| 00:07–00:22 | A | Test planı `0942703b-a93674e7`: 60 otomatik akış, 157 elle senaryo, 10 yeni taslak, 7 düzeltme kontrolü | Plan hazır |
| 00:17–00:20 | A | API hazırlığı | Canlıda 7 uç eksik |
| 00:17–01:21 | A | Emülatör koşusu (254), 59 akış | 33 geçti / 26 düştü |
| 00:25–00:43 | A | DC 21 elle testleri (telefon) | Bkz. 7.1 |
| 00:43–00:57 | A | MF 256 elle testleri (telefon) | BUG-019, BUG-020 |
| 01:23–~01:30 | A | Telefon koşusu | Geçersiz: Artemis yardımcısı bildirim panelini açıyordu |
| 01:24 | A | DC emülatörde açılış | Play koruması, açılmadı |
| 01:25–01:27 | A | BUG-019'u emülatörde İstanbul konumunda deneme | Konum alınamadı |
| 01:30–01:40 | A | Emülatör yeniden koşusu, 6 akış | 0/6 |
| 01:43 | A | PDF v1 (22 sayfa) | — |
| 09:27–09:30 | A | Telefon koşusu | Geçersiz: ekran kilitlendi |
| 09:40–10:27 | A | Telefon koşusu (256), 24 akış | 11 geçti / 13 düştü |
| 10:29 | A | PDF v2 (23 sayfa) | — |
| 10:35–11:46 | A | Eskiyen akışların onarım koşuları (5 koşu) | 8 akıştan 4'ü onarıldı |
| 11:51–13:12 | A | Edge case'ler (lead, giriş, kayıt, klinik) | BUG-021…028 |
| 12:03 | A | Telefonda giriş akışı | 1/1 geçti |
| 13:22–13:25 | A | Bulgu sayfası (HTML + zip) | — |
| 13:40–13:54 | A | Linear: MF-5932…5936 | 5 issue |
| 13:54 | B | "Release çıkılacak, kullanıcı gözüyle bakacağız" | — |
| 13:57–13:59 | B, C | Play'de yeni build yok; `origin/dev` = `763be7c3` (257) | — |
| 14:01–14:03 | B | API hazırlığı (`a93674e7`) | Canlıda eksik 0 |
| 14:04–14:13 | B | Emülatör koşusu (256 Play APK) | Geçersiz: Play koruması, 11/11 düştü |
| 14:05–14:10 | B | MF 256 elle, misafir (Y1) | Bkz. 5.4 |
| 14:11–14:14 | B | DC 21 elle (Y4) | Bkz. 7.2 |
| 14:13 | B | Emülatör koşusu (254) | Kullanıcı "256'da test edeceksin" dedi, durduruldu |
| 14:14–14:28 | B | Telefon tam set (256), 62 akış | 11/11 geçti, kritik akışlara geçmek için kesildi |
| 14:29–14:49 | B | Kritik 8 akış (256 başladı) | Geçersiz: Play koşu ortasında 257'yi kurdu, sürücü koptu, 2/8 |
| 14:42:51 | C | Play'den 257'ye güncelleme | — |
| 14:49–14:58 | C | Linear issue yeniden testleri (257) | 4 düzelmiş, 1 kısmen, 1 hâlâ var |
| 15:00–15:03 | C | Linear yorumları (6 issue, 10 görsel) | Statü değişmedi |
| 15:01–15:21 | B | Kritik 8 akış (**257**) | **6/8 geçti** |
| 15:05 | D | DOC-800 Faz 1 taskları başladı | — |
| 15:22–15:33 | B | Randevu uçtan uca MF 257 → DC 21 → MF | Geçti (+1 Orta bulgu adayı) |
| 15:33–15:38 | B | Teklif talebi + BUG-025 | Geçti, tekrarlanmadı |
| 15:38–15:40 | B | "Diğer" kontrolü | Kısa listede görünüyor |
| ~15:39–16:38 | D | DC 21 emülatör koşusu, 26 task | 5 hata |
| 16:43 | D | Kullanıcı: "Linear'a hata açma" | — |

---

## 4. MF otomatik akışlar (Maestro), koşu koşu

Sınıflar: **UH** uygulama hatası · **TV** test verisi / hesap · **TK** test kırılganlığı ya da uygulamanın bilinçli değişikliğiyle eskiyen akış · **ORT** ortam / cihaz · **AÇIK** nedeni incelenmedi.

### 4.1 Geçerli sonuç veren koşular

#### `2026-11-13_1501-test-kritik`: telefon, MF **257**, 15:01–15:21: **6/8 geçti**

| # | Akış | Sonuç | Süre | Neden / sınıf |
|---|---|---|---|---|
| 1 | E-posta ve şifreyle giriş ana sekmeleri hesapla açıyor (`auth/signin-email-password`) | Geçti | 1m 13s | |
| 2 | Misafir hekim ve kurum profili: üst kart, sekmeler, yenileme, değerlendirmeler (`profile/guest-profile-first-view`) | Geçti | 5m 29s | |
| 3 | Hasta profilden konsültasyon formu, hizmet listesi, gönderilmeden dönüş, "Teklif al" ile seçili açılış (`profile/patient-profile-consultation-form`) | **Kaldı** | 2m 16s | "Diğer" görünmedi. **TK:** uzun listede "Diğer" en altta, gezinme çubuğunun altında; akış kaydırmıyor. Elle: kısa listede "Diğer" görünür (5.6) |
| 4 | Hasta profilden konsültasyon talebi gönderir, düğme pasifleşir, Konsültasyonlar'da görünür, iptal edilir (`quote/patient-consultation-submit-cancel`) | Geçti | 4m 11s | Talep test sunucusunda gönderilip iptal edildi |
| 5 | Yeni sohbette kişi arama (`messaging/new-chat-user-search`) | **Kaldı** | 5s | **TV:** hekim kullanıcı adı Hesaplar'da tanımlı değil, akış kasıtlı duruyor. Mesajlaşma sınanmadı |
| 6 | Acil durum: konum izni yokken 112, izinle en yakın satırlar (`emergency/emergency-number-by-country`) | Geçti | 1m 43s | |
| 7 | Konum izni olan hastada en yakın hastane ve eczane (`emergency/patient-nearest-facilities`) | Geçti | 1m 28s | |
| 8 | Oturum uygulama kapatılıp açılınca korunuyor (`auth/signin-session-kept`) | Geçti | 1m 32s | |

#### `2026-11-13_1414-test-all`: telefon, MF 256, 14:14–14:28: **11/11 geçti (yarıda kesildi)**

| # | Akış | Sonuç | Süre |
|---|---|---|---|
| 1 | Misafirde Hızlı erişim > Mesajlar giriş penceresini açıyor (`home/guest-messages-shortcut-auth`) | Geçti | 52s |
| 2 | Hastanın ana sayfası kimlik çipi ve zille açılıyor, kısayollar hesaba gidiyor (`home/patient-home-top`) | Geçti | 1m 39s |
| 3 | Yakınımdakiler: konum izni reddedilince Ayarlar penceresi (`home/nearby-location-denied`) | Geçti | 1m 36s |
| 4 | Misafir ana sayfası ilk görünüm, bölümler sırayla (`home/guest-home-first-view`) | Geçti | 1m 19s |
| 5 | Kayıtta kullanıcı adı kabul edilmiyor, yalnız e-posta (`auth/register-username-rejected`) | Geçti | 48s |
| 6 | Misafir olarak devam et (`auth/continue-as-guest`) | Geçti | 48s |
| 7 | Geçersiz karakterli kullanıcı adı girişte reddediliyor (`auth/signin-username-invalid-chars`) | Geçti | 47s |
| 8 | Giriş ekranı Giriş Yap sekmesiyle açılıyor (`auth/signin-screen`) | Geçti | 34s |
| 9 | Misafir giriş penceresi geri tuşuyla kapanıyor (`auth/guest-auth-sheet-back`) | Geçti | 52s |
| 10 | 3 karakterden kısa kullanıcı adı reddediliyor (`auth/signin-username-too-short`) | Geçti | 46s |
| 11 | Giriş ekranından geri tuşu karşılama ekranına dönüyor (`auth/signin-back-to-welcome`) | Geçti | 33s |
| 12–62 | Kalan 51 akış (`auth/signin-invalid-email` başladı, sonuçlanmadı) | Koşulmadı | — |

#### `2026-11-13_0940-test-plan-0942703b-a93674e7-phone`: telefon, MF 256, 09:41–10:27: **11 geçti, 13 düştü**

| Saat | Akış | TC | Sonuç | Süre | Neden / sınıf | Sonrası |
|---|---|---|---|---|---|---|
| 09:41 | `home/guest-home-first-view` | TC-ANASAYFA-001 | Geçti | 1m 9s | | |
| 09:42 | `home/nearby-location-denied` | TC-ANASAYFA-018 | Geçti | 1m 29s | | |
| 09:44 | `home/patient-home-top` | TC-ANASAYFA-016 | Geçti | 1m 33s | | |
| 09:46 | `home/guest-messages-shortcut-auth` | TC-ANASAYFA-006 | Geçti | 57s | | |
| 09:47 | `emergency/patient-nearest-facilities` | TC-ACIL-003 | Düştü | 1m 46s | TK: ad ve mesafe ayrı satırda | Onarıldı, 10:35'te geçti |
| 09:49 | `emergency/emergency-number-by-country` | TC-ACIL-002 | Geçti | 1m 42s | | |
| 09:51 | `roles/you-business-patient-practitioner` | TC-ROL-003 | Düştü | 2m 49s | AÇIK: çıkıştan sonra "Giriş / Kayıt" yerine ana sayfa | İncelenmedi |
| 09:54 | `roles/you-business-provider-admin` | TC-ROL-003 | Düştü | 1m 21s | TV: kurum yöneticisi şifresi reddediliyor | — |
| 09:55 | `roles/page-application-services` | TC-ROL-002 | Düştü | 2m 1s | AÇIK ("Şimdi ekleyin." görünmedi); elle denemede Maestro zamanlaması (TK) olduğu görüldü | Akışa bekleme eklenmedi |
| 09:58 | `roles/identity-switch-provider` | TC-ROL-005 | Düştü | 1m 32s | TK: profil listesi uzadı | Onarıldı, 11:06'da geçti |
| 09:59 | `profile/settings-sections-person` | TC-PROFIL-005 | Düştü | 2m 16s | ORT: 10:02'de test sunucusu "Sunucuya ulaşılamıyor" | Yeniden koşulmadı |
| 10:02 | `profile/settings-sections-business` | TC-PROFIL-005 | Düştü | 1m 24s | TV: kurum yöneticisi şifresi | — |
| 10:04 | `profile/patient-you-dashboard-health` | TC-PROFIL-004, -015 | Düştü | 2m 27s | TK: "Randevularım" başlığı "Randevular" oldu | Onarıldı, 10:35'te geçti |
| 10:06 | `profile/guest-profile-first-view` | TC-UZMAN-001 | Düştü | 1m 12s | TK: "Uzmanlar" sekmesi "Doktorlar" oldu | 257'de kritik koşuda geçti |
| 10:08 | `profile/patient-profile-consultation-form` | TC-UZMAN-004 | Düştü | 1m 42s | TK ("Uzmanlar") | 257'de "Diğer" adımında kaldı (TK) |
| 10:10 | `quote/contact-step-validation` | TC-TEKLIF-006 | Düştü | 2m 5s | AÇIK: "Adını yaz." beklenmeyen yerde göründü | İncelenmedi |
| 10:12 | `quote/patient-consultation-submit-cancel` | TC-TEKLIF-015 | Geçti | 3m 53s | | |
| 10:16 | `quote/places-summary-by-country` | TC-TEKLIF-001 | Düştü | 1m 54s | AÇIK: "Ülke ara" bulunamadı (seçim penceresi değişmiş olabilir) | İncelenmedi |
| 10:18 | `community/guest-feed-tabs-sort` | TC-TOPLULUK-002 | Düştü | 1m 3s | TK: "Sana özel" kalktı, varsayılan "En yeni" (MF-5654) | Onarım koşularında hep düştü |
| 10:20 | `community/question-service-catalog` | TC-TOPLULUK-001 | Geçti | 3m 31s | | |
| 10:23 | `auth/continue-as-guest` | TC-GIRIS-016 | Geçti | 43s | | |
| 10:24 | `auth/signin-screen` | TC-GIRIS-001 | Geçti | 33s | | |
| 10:25 | `auth/register-tab` | TC-GIRIS-101 | Geçti | 33s | | |
| 10:26 | `notifications/cold-start-post-link-queue` | TC-BILDIRIM-006 | Geçti | 1m 10s | | |

Dağılım: 6 TK, 2 TV, 1 ORT, 4 AÇIK. Uygulama hatası olarak sınıflanan düşüş yok.

#### `2026-11-13_0017-test-plan-0942703b-a93674e7-emu`: emülatör, MF 254, 00:17–01:21: **33 geçti, 26 düştü**

60 akıştan 59'u koştu; `onboarding/startup-language-device` iOS'a özel olduğu için atlandı.

**Geçen 33 akış:** `account/medication-add-edit-delete` (TC-PROFIL-001, 2m 47s) · `auth/continue-as-guest` (TC-GIRIS-016) · `auth/forgot-password-back-keeps-form` (TC-GIRIS-024) · `auth/forgot-password-without-identifier` (TC-GIRIS-015) · `auth/guest-auth-sheet-back` (TC-GIRIS-018) · `auth/register-empty-email` (TC-GIRIS-102) · `auth/register-invalid-email` (TC-GIRIS-103) · `auth/register-registered-email` (TC-GIRIS-105) · `auth/register-tab` (TC-GIRIS-101) · `auth/register-username-rejected` (TC-GIRIS-104) · `auth/signin-back-to-welcome` (TC-GIRIS-017) · `auth/signin-email-password` (TC-GIRIS-013) · `auth/signin-empty-identifier` (TC-GIRIS-003) · `auth/signin-empty-password` (TC-GIRIS-008) · `auth/signin-error-clears-on-typing` (TC-GIRIS-010) · `auth/signin-invalid-email` (TC-GIRIS-004) · `auth/signin-password-visibility` (TC-GIRIS-011) · `auth/signin-screen` (TC-GIRIS-001) · `auth/signin-session-kept` (TC-GIRIS-021) · `auth/signin-tab-switch-keeps-email` (TC-GIRIS-023) · `auth/signin-username-invalid-chars` (TC-GIRIS-006) · `auth/signin-username-too-short` (TC-GIRIS-005) · `auth/signin-whitespace-password` (TC-GIRIS-009) · `auth/signin-wrong-password` (TC-GIRIS-012) · `community/post-type-standard-form` (TC-TOPLULUK-007) · `community/question-service-catalog` (TC-TOPLULUK-001) · `home/guest-home-first-view` (TC-ANASAYFA-001) · `home/guest-messages-shortcut-auth` (TC-ANASAYFA-006) · `home/nearby-location-denied` (TC-ANASAYFA-018) · `home/patient-home-top` (TC-ANASAYFA-016) · `notifications/cold-start-post-link-queue` (TC-BILDIRIM-006) · `quote/patient-consultations-filters` (TC-TEKLIF-011) · `quote/step-navigation-locks` (TC-TEKLIF-004).

**Düşen 26 akış:**

| Akış | TC | Hata | Sınıf | Başka koşuda |
|---|---|---|---|---|
| `community/guest-feed-tabs-sort` | TC-TOPLULUK-002 | "Akış" görünmedi | ORT (konum penceresi) | Telefonda TK, onarılamadı |
| `community/guest-post-detail-comments` | TC-TOPLULUK-005 | "N yorum" görünmedi | ORT | Başka yerde koşulmadı |
| `community/guest-post-options-auth` | TC-TOPLULUK-003/004 | "N yorum" | ORT | Başka yerde koşulmadı |
| `community/guest-write-actions-auth` | TC-TOPLULUK-003 | "N yorum" | ORT | Başka yerde koşulmadı |
| `community/question-form-limits` | TC-TOPLULUK-008 | "Anonim sor" görünmedi | TK (yeni yerleşimde alt düğmelerin altında) | Yeniden koşuda aynı; onarılmadı |
| `emergency/emergency-number-by-country` | TC-ACIL-002 | Konum satırları görünmedi | ORT | Telefonda 256 ve 257'de geçti |
| `emergency/patient-nearest-facilities` | TC-ACIL-003 | "Acil Yardım" görünmedi | ORT | Telefonda onarıldı, 257'de geçti |
| `messaging/business-messages-search` | TC-MESAJ-011 | Giriş olmadı | TV (kurum yöneticisi şifresi) | Başka yerde koşulmadı |
| `messaging/new-chat-user-search` | TC-MESAJ-002 | Akış kasıtlı durdu | TV (hekim kullanıcı adı yok) | Her koşuda aynı |
| `profile/guest-profile-actions-auth` | TC-UZMAN-002 | "Uzmanlar" seçili değil | TK | Onarıldı, telefonda geçti |
| `profile/guest-profile-first-view` | TC-UZMAN-001 | "Uzmanlar" seçili değil | TK | 257'de geçti |
| `profile/patient-profile-consultation-form` | TC-UZMAN-004 | "Uzmanlar" seçili değil | TK | 257'de "Diğer"de kaldı |
| `profile/patient-support-tickets-form` | TC-PROFIL-010 | "Ana Sayfa" görünmedi | ORT | Başka yerde koşulmadı |
| `profile/patient-write-review-form` | TC-UZMAN-007 | "Ana Sayfa" görünmedi | ORT | Onarım koşularında hep düştü |
| `profile/patient-you-dashboard-health` | TC-PROFIL-004, -015 | "Ana Sayfa" görünmedi | ORT | Onarıldı, telefonda geçti |
| `profile/settings-sections-business` | TC-PROFIL-005 | Giriş olmadı | TV | Telefonda aynı |
| `profile/settings-sections-person` | TC-PROFIL-005 | "Ana Sayfa" görünmedi | ORT | Hiç geçmedi |
| `quote/contact-step-validation` | TC-TEKLIF-006 | "Ana Sayfa" görünmedi | ORT | Telefonda AÇIK |
| `quote/draft-resume-legal-signout` | TC-TEKLIF-007 | "Ana Sayfa" görünmedi | ORT | Başka yerde koşulmadı |
| `quote/guest-consultation-entry-points` | TC-TEKLIF-013, TC-UZMAN-003 | "Ana Sayfa" görünmedi | ORT | Başka yerde koşulmadı |
| `quote/patient-consultation-submit-cancel` | TC-TEKLIF-015 | "Ana Sayfa" görünmedi | ORT | Telefonda 256 ve 257'de geçti |
| `quote/places-summary-by-country` | TC-TEKLIF-001 | "Tüm .+" bulunamadı | AÇIK | Çözülmedi |
| `roles/identity-switch-provider` | TC-ROL-005 | "Doktor" etiketi yok | TK | Onarıldı, telefonda geçti |
| `roles/page-application-services` | TC-ROL-002 | "Ülke seçin" kapanmadı | Bulgu adayı → sonra TK | Akışa bekleme eklenmedi |
| `roles/you-business-patient-practitioner` | TC-ROL-003 | "Gelen davetler" yok | TK (panoda artık "Randevular" var) | Onarılmadı |
| `roles/you-business-provider-admin` | TC-ROL-003 | Giriş olmadı | TV | Telefonda aynı |

Dağılım (PDF'teki sınıflama): 14 ORT, 4 TV, 6 TK, 2 AÇIK. **Dikkat:** 14 "ORT" düşüşü Google Konum Doğruluğu penceresinden geliyor; aynı davranış öğlen BUG-027 (Yüksek) olarak uygulama hatası diye kaydedildi. Bu 14 düşüşün son sınıfı belirsiz (bkz. bölüm 11).

#### `2026-11-13_0130-test-plan-0942703b-a93674e7-rerun`: emülatör, MF 254, 01:30–01:40: **0/6**

| Akış | Süre | Hata |
|---|---|---|
| `community/question-form-limits` | 1m 29s | "Anonim sor" görünmedi |
| `messaging/new-chat-user-search` | 1s | Akış kasıtlı durdu (TV) |
| `quote/places-summary-by-country` | 1m 22s | "Tüm .+" bulunamadı |
| `roles/identity-switch-provider` | 1m 27s | "Doktor" etiketi yok |
| `roles/page-application-services` | 1m 59s | "Ülke seçin" kapanmadı |
| `roles/you-business-patient-practitioner` | 3m 19s | "Randevular" görünmemeliydi ama görünüyor (beklenen değişiklik) |

#### Akış onarım koşuları: telefon, MF 256, 10:35–11:46

Sabah koşusunda eskiyen 8 akış güncellendi ve tekrar koşuldu. Değişiklikler commit edilmedi.

| Koşu | Saat | Sonuç | Ayrıntı |
|---|---|---|---|
| `_1035-test-flows-updated-2026-11-13` | 10:35 | 2/8 | Geçti: `emergency/patient-nearest-facilities`, `profile/patient-you-dashboard-health`. Düştü: `guest-feed-tabs-sort`, 4 profil akışı (karta dokunuş profili açmadı), `identity-switch-provider` |
| `_1053-…-b` | 10:53 | 0/6 | Kart seçicileri hâlâ tutmadı |
| `_1106-…-c` | 11:06 | 2/6 | Geçti: `guest-profile-actions-auth`, `identity-switch-provider`. Düştü: `guest-feed-tabs-sort`, `guest-profile-first-view`, `patient-profile-consultation-form` ("Diğer"), `patient-write-review-form` |
| `_1125-…-d` | 11:26 | 0/5 | Puan seçicisi "dis" aramasında tutmadı |
| `_1138-…-d` | 11:38 | Yarıda: 1 geçti, 1 düştü, 1 yarım, 2 koşmadı | `guest-profile-actions-auth` geçti; `guest-feed-tabs-sort` düştü; kullanıcı yeni odağa geçince durduruldu |
| `_1203-test-signin-only` | 12:03 | 1/1 | `auth/signin-email-password` (edge-case testi için oturum açmak) |

Onarımın son durumu: 4 akış telefonda geçti (`patient-nearest-facilities`, `patient-you-dashboard-health`, `guest-profile-actions-auth`, `identity-switch-provider`). Son düzeltmeleriyle doğrulanmayan 4 akış: `community/guest-feed-tabs-sort`, `profile/guest-profile-first-view` (257 kritik koşusunda geçti), `profile/patient-profile-consultation-form`, `profile/patient-write-review-form`.

### 4.2 Geçersiz sayılan koşular

| Koşu | Paket / cihaz | Ne oldu | Neden geçersiz |
|---|---|---|---|
| `_0123-…-phone` (01:23) | 256, telefon | 5 akış düştü, 6.'sı yarıda | Artemis yardımcısının erişilebilirlik servisi her Maestro başlangıcında bildirim panelini açtı |
| `_0927-…-phone` (09:27) | 256, telefon | 2 düştü, 3.'sü yarıda | Ekran şifreli kilide düştü |
| `_1404-test-all` (14:04) | 256 Play APK, emülatör | 11/11 düştü | Play koruması "Bu uygulamayı Play'den edinin" (Play'den alınmış APK emülatörde açılmıyor) |
| `_1413-test-all` (14:13) | 254, emülatör | Sonuç yok | Kullanıcı "256'da test edeceksin" dedi, durduruldu |
| `_1429-test-kritik` (14:29) | 256 → 257, telefon | 2/8 geçti | Play 14:42:51'de MF'yi koşunun ortasında 257'ye güncelledi; Samsung hesap politikası ekranı girişi örttü; test sürücüsü bir kez koptu (başka oturum telefondaki sürücüyü durdurdu). Ayrıntı: giriş (ORT, Samsung ekranı), misafir profil **geçti** (256), konsültasyon formu ("Diğer", TK; güncellemeden önce), konsültasyon gönder/iptal (Play güncellemesi), yeni sohbet (TV), acil 112 (sürücü koptu → yeniden koşuda geçti, fiilen 257'de), en yakın tesisler ve oturum korunması (güncelleme sonrası uygulama kapanmış; akış bazında kök neden yok). Uygulama çökmesi kaydı yok |

---

## 5. MF elle testler

### 5.1 Gece, telefon, MF 256 (00:43–00:57)

Kanıt: `reports/manual/2026-11-13-mf-1.6.7-256/phone/`

| Saat | Senaryo | TC | Sonuç | Gözlem |
|---|---|---|---|---|
| 00:43 | Topluluk sekmesi ("Akış", "Reels", "En yeni", "Soru-Cevap", "Deneyimler", "Öncesi & Sonrası") | TC-TOPLULUK-002 (kısmen) | Geçti | |
| 00:44 | Ana sayfa araması → Keşfet odağı → öneriler → sonuçlar → Sırala → geri | TC-ARAMA-011, -012 (kısmen) | Geçti | Öneri "39 doktor · 411 kurum", sekmeler 40 / 413 (sayı farkı). Tek harfte öneri yok |
| 00:45 | BUG-014 (Harita düğmesi sekme çubuğunun altında) | Düzeltme kontrolü | **Hâlâ var (256)** | 257'de MF-5855 olarak düzelmiş (6) |
| 00:45 | BUG-018 (doktor kartında kaydet ikonu yok) | Düzeltme kontrolü | **Hâlâ var (256)** | 257'de MF-5859 olarak kısmen düzelmiş (6) |
| 00:46 | Acil Yardım → en yakın eczane ve hastane | TC-ACIL-009, -004 | **Düştü → BUG-019** | "Önerilen" sırayla 5808 / 541 kurum, mesafe yok. 257'de MF-5862 olarak düzelmiş (6) |
| 00:47 | Takvimsiz hekimin Sen panosu "Randevular" | TC-ROL-013 | **Düştü → BUG-020** | "Yüklenemedi"; "Tekrar dene" aynı |
| 00:54 | Ayarlar > Profesyonel bilgiler > "Yorum daveti" (1–365) | TC-PROFIL-016 (kaydetmeden) | Geçti | 0 ve 366 doğru hata; 4. hane yazılmıyor |

### 5.2 Emülatör, MF 254

| Saat | Senaryo | Sonuç |
|---|---|---|
| 01:25 | BUG-019'u İstanbul konumunda yeniden üretme | Koşulamadı: konum alınamadı |
| 10:32 | DC takvimi bağlı hekimde Sen panosu "Randevular" (TC-ROL-013 olumlu durum) | Geçti |

### 5.3 Edge case'ler: lead, giriş, kayıt, klinik kaydı (11:51–13:12)

Telefon = Play 256; emülatör = 254. Kanıt: `reports/manual/2026-11-13-edge/`. Kaynak: `docs/test-plans/0942703b-a93674e7/alan-kurallari-ve-edge-case.md`.

| # | Alan | Senaryo | Cihaz | Sonuç |
|---|---|---|---|---|
| K1 | Kayıt | Kayıt Ol sekmesinde @'siz girişte kullanıcı adı hataları ("en fazla 150 karakter") | Telefon | **Hata → BUG-021 / MF-5932** |
| G1 | Giriş | 5 yanlış denemeden sonra kilit (429): ham sunucu metni, 60 → 116 sn | Emülatör | **Hata → BUG-026 / MF-5934** |
| G2 | Giriş | Baş/sonda boşluklu şifre | — | Denenmedi |
| G3 | Giriş | Google hesap seçicisi kapatılınca "Google ile giriş tamamlanamadı" (2/2) | Telefon | **Hata → BUG-022 / MF-5936** |
| G4 | Giriş | Geçersiz e-postayla şifre sıfırlama | Telefon | Çökme yok; "Gönderilen veriler geçersiz." (küçük gözlem) |
| G5 | Giriş | İnternet kapalıyken giriş | — | Denenmedi |
| L1 | Lead | Şehir seçilmeyen ülke "Ülkenin tamamı" sayılıyor, talep yalnız ülkeye gidiyor | Telefon (misafir + hasta) | **Hata → BUG-023 / MF-5933** |
| L2 | Lead | Yer seçip kategori değiştirme | — | Denenmedi |
| L3 | Lead | Girişli hastada e-postayı silip adım değiştirme | — | Denenmedi |
| L4 | Lead | "+49" telefon uyarısız kesiliyor | Telefon | Doğrulanmalı (adb ile yazıldı, gerçek yapıştırma denenmedi) |
| L5 | Lead | Gönderirken pencereyi çekmek | — | Denenmedi |
| L6 | Lead | Boş soyadı | — | Denenmedi |
| L7 | Lead | İngilizce/Arapça serbest metin işlem | — | Denenmedi |
| L8 | Lead | Hasta yeni teklif talebinin ayrıntısını açınca "Bir şeyler ters gitti" (3/3, iki yol) | Telefon | **Hata → BUG-025 (Engelleyici)**; 257'de tekrarlanmadı (5.5) |
| R2 | Kayıt | Kullanıcı adında büyük "İ" görünmez işarete dönüşüyor | Emülatör | **Hata → BUG-028** |
| R3 | Kayıt | Boşluklu doğrulama kodu yapıştırma | Emülatör | Sonuç bildirilmedi |
| R4 | Kayıt | Misafir talebiyle açılmış e-postayla Kayıt Ol | — | Denenmedi |
| C1 | Klinik | Geçersiz web sitesi "Devam et"i uyarısız pasifleştiriyor | Telefon | **Hata → BUG-024 / MF-5935** |
| C2 | Klinik | Künyede "İstanbul" → görünmez işaret + hata | Emülatör | **Hata → BUG-028** |
| C3 | Klinik | Aramada yazılan ad "Kurum adı"na taşınmıyor (2 kez) | Telefon + emülatör | Hata (BUG-024'e not) |
| C4 | Klinik | Geri dönüp ilerleme | — | Denenmedi |
| C5 | Klinik | Veteriner türü | Emülatör | Kısmen ("Devam et"e basılmadı) |
| C6 | Klinik | Belgeye .doc/.webm/büyük fotoğraf | — | Denenmedi |

Ek: klinik formunda ülke penceresi (E07) yanlış satır seçimi Maestro zamanlamasından, uygulama hatası değil. Konum Doğruluğu kapalıyken konum penceresi 5/5 geri geldi → **BUG-027**. Kayıt sonunda dev'de yeni test hesabı `ilkqa1113` açıldı.

### 5.4 Yayın öncesi, MF 256 misafir (Y1, telefon, 14:05–14:10)

Kanıt: `reports/manual/2026-11-13-release-mf256-dc21/y1/`

| Adım | Sonuç | Gözlem |
|---|---|---|
| Uygulamayı yeniden başlatma, misafir ana sayfa | Geçti | "Teklif al", "Yakınımdakiler", "Tümü" çipi |
| Arama "goz", öneriler | Geçti | "Göz Hastalıkları · 57 doktor · 126 kurum". Gözlem: ~3 sn yükleniyor göstergesi yok |
| Sonuçlar | Geçti | "183 sonuç" = 57 + 126; Filtrele / Sırala / Harita görüldü, kullanılmadı |
| Hekim profili | Geçti | DC hizmetleri ve "En erken 15 Kasım" |
| Aylık takvim | Bulgu adayı (Düşük) | "<" geçmiş aylara gidiyor, ">" hep soluk (257'de bu kart kalktı) |
| Gün seçimi, misafirde "Randevu al" | Geçti | Giriş penceresi açılıyor |
| Misafirde "İletişim" | Geçti | Yalnız "Direkt mesaj gönder"; telefon/e-posta/WhatsApp gizli |
| "İletişim" penceresinde Android geri tuşu | Bulgu adayı (Düşük–Orta) | Pencereyle birlikte profili de kapatıyor (2/2). 257'de yeniden denenmedi; kod değişmedi |
| Girişten sonra seçim korunuyor mu | Koşulmadı | O sırada hasta girişi yapılamadı |

### 5.5 Yayın öncesi, MF 257 randevu uçtan uca (Y2, telefon, 15:22–15:33)

Kanıt: `reports/manual/2026-11-13-release-mf256-dc21/257-y2-randevu/`

| # | Adım | Sonuç | Gözlem |
|---|---|---|---|
| 1 | Arama "goz" → Ayça Ka profili | Geçti | 257'de profile sabit "Randevu Al" çubuğu geldi |
| 2 | "Randevu Al" → hizmet seçimi | Geçti | 3 adım (Hizmet → Tarih ve saat → Onay); hizmetler DC kataloğundan; seçmeden "Devam et" pasif |
| 3 | Tarih ve saat (16 Kasım 10:00) | Geçti | Yalnız DC'nin açık günleri etkin; 30 dk aralık |
| 4 | Onay ekranı | Geçti | Muayene · 16 Kasım · 10:00 · ₺500,00; "4:57 boyunca ayrıldı"; telefon maskeli |
| 5 | Talebi gönder | Geçti | "Randevu talebiniz iletildi", **#RND-93754607** |
| 6 | DC ana sayfa | Geçti | "Bekleyen onay 1", "MediFinder bugün gelen 1" |
| 7 | DC "Bekleyen onay" kartı | **Bulgu adayı** | Bekleyenleri değil bugünün listesini açıyor ("Bu gün randevu yok") |
| 8 | DC randevu ayrıntısı | Geçti | Hasta bilgileri, saat, hizmet, kaynak MediFinder, talep no (eski F3 bulgusu kapanmış) |
| 9 | DC'de Onayla → MF push | Geçti | "Randevunuz onaylandı · 16.11.2026 10:00" |
| 10 | Push'a dokunma | **Bulgu adayı 2 (Düşük)** | Uygulama yalnız öne geliyor, randevuya gitmiyor |
| 11 | Sen > "Son ziyaret" | **Bulgu adayı 3 (Düşük)** | Hekim "Bamyan, Afganistan", profilde "İzmir, Türkiye" |
| 12 | Randevularım, 16 Kasım | Geçti | "Onaylandı". Gözlem: iptal edilmiş eski randevular "Yaklaşan" listesinin üstünde |
| 13 | DC "Saati değiştir" | Geçti | Saat seçmeden "Kaydet" pasif (DC gece gözlemi kapanmış) |
| 14 | 11:00'a taşı → MF push | Geçti | "Randevunuzun saati değişti · 11:00" |
| 15 | MF Randevularım (öne getir, yenile, yeniden seç, yeniden aç) | **Bulgu adayı 1 (Orta)** | Dört denemede de eski saat 10:00 görünüyor |
| 16 | MF soğuk başlatma | Geçti | 11:00 görünüyor |
| 17 | DC'de iptal (hastaya haber ver) → MF push | Geçti | "Randevunuz iptal edildi" |
| 18 | MF soğuk başlatma → Randevularım | Geçti | "İptal edildi" |

### 5.6 Yayın öncesi, MF 257 teklif talebi, BUG-025 ve "Diğer" (Y3, Y5, 15:33–15:40)

| Adım | Sonuç | Gözlem |
|---|---|---|
| Sen > Konsültasyonlar listesi | Geçti + **bulgu adayı 5 (Düşük)** | İptal edilmiş taleplerde "Yanıt bekleniyor"; "Yeni" sayısı iptalleri de sayıyor; ana sayfa kartı "Teklifin iletildi" + "İptal edildi" rozeti |
| Eski "Genel talep" (#1306) ayrıntısı | Geçti | Çökmedi |
| "Ücretsiz teklif al", 4 adım (Diş Tedavileri · Dental Tomografi · İzmir) | Geçti | "Talebin doğrulanmış doktor ve kliniklere iletildi" |
| "Teklifleri gör" → #1319 ayrıntısı | **Geçti, BUG-025 tekrarlanmadı** | Kişi kartı dolu, günlükte JS hatası yok. Ama yeni talep listede hâlâ "Genel talep" başlığıyla |
| Talebi iptal et | Geçti | Test talebi temizlendi |
| Talebim'de gelen teklifler | Koşulmadı | Gelen teklif yok |
| Keşfet "dis" araması | **Bulgu adayı 4 (Düşük)** | Öneri "54 doktor · 534 kurum", sonuçlar 36 / 460 |
| Profil > konsültasyon formu > "Servis seçin" | Geçti (kısa liste) | "Diğer" görünüyor. Uzun listede kaydırıp "Diğer"e dokunma adımı kayıtta yok |

---

## 6. MF Linear issue yeniden testleri (MF 257, telefon, 14:49–14:58)

Cihaz Samsung SM-A176U1, Play 257, apiv3 (çalışırken bağlantı yalnız test sunucusuna), hasta hesabı. Her issue'ya 15:00–15:03 arasında görselli, teknik olmayan yorum yazıldı. **Hiçbir issue'nun statüsü değiştirilmedi** (hepsi "In Review at Dev"). Kanıt: `reports/manual/2026-11-13-mf-linear-257/` (geçici klasörden kopyalandı) ve Linear yorumları.

| Issue | Konu | Sonuç | Nasıl test edildi | Test edilmeyen |
|---|---|---|---|---|
| MF-5855 | "Tüm sonuçları gör" ve "Harita" sekme çubuğunun altında | **Düzelmiş** | "kardi" ve "Kardiyoloji" aramalarında iki düğme tam görünüyor ve dokunulabiliyor | Başka ekran boyutu, hareketle gezinme |
| MF-5856 | Izgarada tek kalan son kart geniş | **Hâlâ var** | Kardiyoloji (45 doktor), ızgara, sona kaydırma: tek kart ~537 px, diğerleri ~489 px; iki denemede aynı | Issue'daki "kardi" örneği artık 26 doktor (çift), tetiklemiyor |
| MF-5857 | Filtreli boş durumda "Filtreleri kaldır" yok | **Düzelmiş** | "Hastane" çipiyle "Bu filtrelerle sonuç bulunamadı" + "Filtreleri kaldır"; kaldırınca 11 kurum geri geliyor; filtresiz anlamsız aramada doğru metin | Uzmanlık, Konum, Filtreler penceresi |
| MF-5858 | "Bunu mu demek istediniz?" çıkmıyor | **Düzelmiş** | "kardyoloji" → "Bunu mu demek istediniz? Kardiyoloji"; dokununca Kardiyoloji sonuçları | Başka yanlış yazımlar |
| MF-5859 | Doktor kartlarında kaydet ikonu yok | **Kısmen** | Liste görünümünde ikon var, kaydet/kaldır çalışıyor (hasta). **Izgara kartlarında ikon yok** | Misafirde girişe yönlendirme; Kaydedilenler'de görünme |
| MF-5862 (= BUG-019) | Acil Yardım'dan en yakın hastane/eczane listelenmiyor | **Düzelmiş** | Hastane listesi "En yakın" sırada (36,3 km ile başlıyor), eczane listesi "En yakın" (22,2 km) | "Acil servisli hastaneler öne çıkar" kriteri bu konumda gözlenemedi |

Bu çalışmada çıkan yan gözlemler (ayrı kayıt açılmadı, yorumlara not düşüldü): ızgarada kaydet ikonu yok; acil liste başlığı "541 kurum · İzmir" diyor ama en yakın hastane Kuşadası'nda; mesafe ondalık ayırıcısı tutarsız (pencerede "36.3 km", listede "36,3 km").

---

## 7. DC testleri

### 7.1 Gece, DC 21 elle (telefon, 00:25–00:43)

Kanıt: `reports/manual/2026-11-13-dc-1.0.2-21/phone/` (8 video, 44 ekran görüntüsü). Geri alınamayan ya da hastaya mesaj gönderen son adımlar yapılmadı.

| # | Test | Sonuç | Gözlem |
|---|---|---|---|
| 1 | Ayarlar > Hesap: durum, dondur, kapat | Geçti (kayıt öncesine kadar) | Gelecek randevu varken kapatma engeli doğru; metinde sen/siz karışık |
| 2 | Günü boşalt | Geçti (onaylanmadı) | Üç seçenek, "Bu işlem geri alınamaz." |
| 3 | Saati değiştir | Kısmen | Saat seçmeden "Kaydet" sessiz (öğleden sonra aynı build'de pasif görüldü) |
| 4 | Takip ekle doğrulamaları | Geçti | Hastasız "Mesajı önizle" sessiz; hata metni dar sütunda 3 satır |
| 5 | Müsaitlik: resmi tatiller | **Bulgu adayı** | "Önümüzdeki 12 ayda resmi tatil yok." |
| 6 | Raporlar: gelmeme | **Bulgu adayı** | Veri yokken "en yüksek gün: Pazartesi" önerisi |
| 7 | Bekleme listesi "Talebi düzenle" | Koşulamadı | Liste boş |
| 8 | Hasta profili ve notlar | Kısmen | "Not ekle" penceresi erişilebilirlik ağacında yok; kaydedilmedi |
| 9 | Hassas randevu | Görüldü | Açılıp kapanmadı |
| 10 | Dil: Português (Brasil) | Geçti (eksik çeviri beklenen sayıldı) | Yalnız "Idioma" ve "Sistema" çevrili |
| — | Çevrimdışı kuyruk / çakışma | Koşulamadı | Uçak modu + web panel gerekiyor |
| — | DC emülatörde | Koşulamadı | Play koruması |

### 7.2 Yayın öncesi, DC 21 (telefon)

- **Y4 (14:11–14:14):** ana sayfa geçti; Müsaitlik ile MF takvimi aynı günleri gösteriyor (geçti); resmi tatiller boş ve veri yokken gelmeme önerisi **hâlâ var**; "Slot aralığı 0 dakika" gözlemi.
- **Randevu uçtan uca içindeki DC adımları (15:25–15:33):** talebin DC'ye düşmesi, ayrıntı, onay, saat değiştirme, iptal hepsi geçti (5.5). "Bekleyen onay" kartı yanlış listeyi açıyor (bulgu adayı).

### 7.3 DOC-800 Faz 1 taskları (emülatör, DC Play 1.0.2 (21), 15:05–16:43)

35 Linear task için 210 case yazıldı (`~/dr calender/test-cases/`, durumları "Taslak"); 26 task cihazda koşuldu. Giriş MF "Takvimim" koduyla yapıldı. Kanıt: `~/dr calender/artifacts/android-2026-11-13/` (`rapor.md`, 37 ekran görüntüsü, 3 Maestro koşu klasörü). Yazılan ve koşulan 4 Maestro flow: DOC-702, DOC-878, DOC-701, test hastası açma; giriş subflow'u (`login-via-mf-takvimim.yaml`) uygulama verisi silindikten sonra da çalıştı.

Sonuçlar: ✅ geçti · ◐ kısmen · ❌ hata · ⛔ test edilemedi · — koşulmadı

| Linear | Konu | Case'ler | Sonuç | Gözlem |
|---|---|---|---|---|
| DOC-878 | Hesabı dondur / kapat | TC-DC-AYAR-001…006 | ✅ | Dondur → "Dondurulmuş", kaldır → "Aktif". "Hesabı kapat"a basılmadı |
| DOC-817 | Paketler "Yakında" | TC-DC-AYAR-007…009 | ✅ | Menüde kilitli. Gözlem: `doctorcalendar://settings/packages` bağlantısı ekranı yine açıyor ve "Paket ve üyelik ekle" aktif |
| DOC-533 | Bağlı takvimler | TC-DC-AYAR-010…013 | ◐ / **❌** | Google "Bağla" çalışıyor. **Apple "Bağla" → "Bir sorun oluştu / Beklenmeyen bir hata oluştu."** Outlook "Yakında" |
| DOC-536 | Yardım makale araması | TC-DC-AYAR-014…015 | ⛔ | Makale listesi ve arama ekrandan kaldırılmış |
| DOC-702 | Português (Brasil) | TC-DC-AYAR-016…019 | **❌** | Seçenek var ama ekranlar İngilizce kalıyor; tarih "13 de nov. de 2026", gün kısaltmaları İngilizce, gg/aa/yyyy değil |
| DOC-810 | Aynı hizmet iki kez | TC-DC-AYAR-020…025 | ✅ | "Ekli" rozeti, "Bu hizmet zaten ekli" + DÜZENLE; düzenlemede de aynı uyarı. Gözlem: seçerken (kaydetmeden önce) uyarı yok |
| DOC-814 | MediFinder profil ve değerlendirmeler | TC-DC-AYAR-026…036 | ◐ | Ekranlar, sırala/süz açılıyor. Hesapta yorum yok, hesap zaten bağlı; profil düzenleme ve "Bildir" yapılmadı |
| DOC-816 | Hatırlatma kotası, doktor notu, MF kutusu | TC-DC-AYAR-037…041, TC-DC-ANASAYFA-001…002 | ◐ | Kota ve yenilenme günü doğru; doktor notu kaydedilip geri alındı; MF kutusu bağlı hesapta görünüyor. Bağsız hesap ve randevu hatırlatma planı denenmedi |
| DOC-883 | Gelmeme raporu | TC-DC-RAPOR-001…007 | ⛔ | Veri yok; kart boş durum içinde hiç çizilmiyor |
| DOC-584 | Kurulum ipucu | TC-DC-ANASAYFA-007…010 | ✅ | "3/4 tamamlandı · %75", eksik adımın altında ipucu |
| DOC-812 | Öneri, takipler, bölüm hekimleri | TC-DC-ANASAYFA-003…006, TC-DC-BEKLEME-001…005, TC-DC-GERICAGIRMA-001…005 | ◐ | "Zamanı gelen takipler" bölümü var; takip, bekleme kaydı ve ekip olmadığı için devamı test edilemedi |
| DOC-881 | Bekleme kaydı düzenleme | TC-DC-BEKLEME-006…010 | — | Süre kısaltıldı, koşulmadı |
| DOC-550 | Bekleme listesinde geçersiz saat | TC-DC-BEKLEME-011…016 | ✅ | 24:00 / 29:00 → alanların altında birer kez uyarı; başlangıç < bitiş uyarısı |
| DOC-882 | Takip ekle | TC-DC-GERICAGIRMA-006…013 | ◐ | Giriş noktaları var; önizleme ve kaydetme koşulmadı |
| DOC-528 / 526 / 527 / 813 | Ekip, roller, Sahip yetkileri, davet | TC-DC-EKIP-001…024 | ⛔ | Hesap tek hekimli; ekipli test hesabı gerekiyor |
| DOC-815 | Randevu alanları | TC-DC-RANDEVU-001…007 | ◐ | En erken randevu bilgisi, etkinlik başlığı, "iptal et, haber verme" ve "Hastaya mesaj gönderilmedi." geçti. Çakışan düzenleme ve katılımcılar test edilemedi |
| DOC-854 | Hassas randevu | TC-DC-RANDEVU-008…011 | ✅ | Anahtar varsayılan kapalı, detayda ve takvimde işaret, aracıda davet yok. Mesaj gitmemesi denenmedi |
| DOC-701 | Telefon kime ait | TC-DC-RANDEVU-012…015 | ◐ / **❌** | Aracı kaydı ve gösterimi geçti. **"+ Yeni Hasta"dan "Yakını" rolüyle açılan hasta, Oluştur formuna dönünce "Kendisi" görünüyor.** Gözlem: detayda İşlem "—", takvimde "Muayene" |
| DOC-700 | Çevrimdışı çakışma | TC-DC-RANDEVU-016…021 | ⛔ | Uçak modu + ikinci istemci gerekiyor |
| DOC-639 | "Geldi" erken işaretleme | TC-DC-RANDEVU-022…024 | ◐ | 45 gün sonraki randevuda "Geldi" yok (geçti). Sunucu kuralı yok (backend notu #56) |
| DOC-622 | Tekrar gönder, 155 karakter | TC-DC-RANDEVU-025…028 | ◐ | 155/156 sınırı geçti; "Tekrar gönder" için mesaj geçmişi yok |
| DOC-884 | Günü boşalt | TC-DC-TAKVIM-001…009 | ✅ | Önizleme, seçenekler, onay, VAZGEÇ ve sonuç ("1 iptal edildi · 0 kaydırıldı · 0 yapılamadı"); hastalı günde koşulmadı (mesaj gider). Gözlem: onay penceresinde strateji ve sayı yazmıyor |
| DOC-879 | Hasta düzenleme | TC-DC-HASTA-001…008 | ◐ / **❌** | Form dolu açılıyor, rol değişiyor, aynı numara kuralı geçti. **İlçe alanı yok** |
| DOC-880 | Hasta notu | TC-DC-HASTA-009…013 | ✅ | Ekle, boş uyarısı, onaylı silme. Bağlantı kopması denenmedi. Gözlem: renklerin erişilebilirlik adı İngilizce |
| DOC-636 | Giriş ekranları | TC-DC-GIRIS-001…011 | ✅ | İlk ekran, boş alan ve geçersiz e-posta. Yanlış şifre denenmedi |
| DOC-628 | Doktor olmayan hesap | TC-DC-GIRIS-012…014 | ⛔ | Takvimsiz yönetici hesabı gerekiyor |
| DOC-611 / 553 | MF ile giriş | TC-DC-GIRIS-015…026 | ◐ / **❌** | Düğme MF girişini uygulama içi WebView'da açıyor. **MF "Takvimim" dönüşü dev'de `dev.doctorcalendar.com`'a gidiyor; uygulama yerine Chrome açılıp Vercel giriş sayfasına takılıyor.** `www.doctorcalendar.com` adresiyle giriş çalışıyor. WebView'da Google girişinin "disallowed_useragent" ile engellenmesi olası, doğrulanmadı |
| DOC-602 | Şifre ekranları | TC-DC-GIRIS-027…038 | ◐ | "Şifremi Unuttum" uygulamanın kendi ekranı, boş alan uyarıları geçti. Kod ve şifre girilmedi. Gözlem: "Yeni şifre (tekrar)" boşken hata yok |
| DOC-681 | Gizlilik (analitik/reklam SDK) | TC-DC-GIZLILIK-001…008 | — | Elle ağ izleme gerekiyor; kod taramasında SDK bulunmadı |

Listede olmayan iki task (DOC-800 ve DOC-573) ana iş kaydı; ayrıca koşulacak adımları yok.

Ek gözlemler: Randevular sekmesinin başlığı hâlâ "Hastalar" (eski B-3 sürüyor); kart menüsünün erişilebilirlik adı İngilizce "More"; eski B-2 (menü açıkken geri tuşu) düzelmiş görünüyor.

Test verisi: hesapta QA-TEST Hasta1 ve QA-TEST Hasta2 kaldı (uydurma numaralı; API'de hasta silme yok). Randevu ve etkinlik iptal edildi, hastaya mesaj gitmedi; hatırlatma kanalları, dil ve doktor notu eski hâline döndü; hesap "Aktif".

### 7.4 Faz 1 (DOC-800): Linear'a göre ne yapılmış, test ne diyor

Linear durumları DC oturumunun 13 Kasım'da okuyup `~/dr calender/artifacts/android-2026-11-13/linear-doc-issues.md` dosyasına yazdığı listeden alındı (dosya 16:38). Bu rapor yazılırken Linear bağlantısı yanıt vermediği için durumlar yeniden okunamadı; o saatten sonra değişen durum olabilir.

DOC-800 "Faz 1 web ve mobil teslimi" ana işi **Todo**. Açıklamasındaki durum (11 Kasım): Faz 1 backend'i hazır ve dev sunucusunda çalışıyor; web'de dev'de olup main'de olmayan 188 commit var (son main 6 Kasım); mobilde 63 commit var (son main 5 Ekim); DC'nin canlı ortamı henüz kurulmadı. Açık sorular: dev ne zaman main'e alınacak, mobil mağaza sürümü ne zaman çıkacak, 63 commit tek sürümde mi çıkacak.

**Özet**

| Grup | Linear'da | Bugünkü test |
|---|---|---|
| Mobil alt işler (17) | 0 Done · 15 In Review · 1 In Progress (DOC-811) · 1 Backlog (DOC-875) | In Review olan 15'ten 6'sı geçti, 5'i kısmen, 1'i hatalı (DOC-879), 3'ü test edilemedi ya da koşulmadı. DOC-811 ve DOC-875 hazır olmadığı için test edilmedi |
| Projedeki var olan mobil işler (18 + DOC-573 ana iş) | 18'i In Review | 3'ü geçti, 3'ü kısmen, 5'i hatalı (DOC-533, 553, 611, 701, 702), 6'sı test edilemedi, 1'i elle yapılacak |
| Web alt işler (15) | 6 Done · 7 In Review · 2 Pending | **Bugün test edilmedi** (bugünkü testler yalnız mobil uygulamaydı) |
| Backend alt iş (1) | DOC-901 Done | Ayrıca test edilmedi; mobil testler dev sunucusunda koştu |

Kısaca: Linear'da Faz 1 mobil işlerinin hiçbiri Done değil; hepsi geliştirici tarafından bitirilip QA bekliyor (In Review), biri sürüyor, biri başlamadı. Bugünkü teste göre In Review'daki 33 mobil işten 9'u Done'a alınmaya hazır görünüyor; 6'sında hata var ve geri gönderilmesi gerekiyor; 8'i kısmen doğrulandı; 9'u test edilemedi ya da koşulmadı (çoğunda uygun test hesabı ya da verisi yok); 1'i elle (ağ izleme) yapılacak. Web tarafında 6 iş Done, ama web bugün test edilmedi.

**Mobil alt işler (DOC-800'ün altında)**

| Linear | Konu | Linear durumu | Bugünkü sonuç | Öneri |
|---|---|---|---|---|
| DOC-810 | Aynı hizmet ikinci kez eklenince "zaten var, düzenle" | In Review | ✅ Geçti | Done'a alınabilir |
| DOC-811 | Müsaitlik: online çalışma saatleri ve resmi tatiller | In Progress | Test edilmedi (iş sürüyor). Not: "Resmi tatiller" kartı boş (bulgu adayı) | Bitince test |
| DOC-812 | Bekleme listesinde boş saat önerisi, geri çağırma takipleri, bölümün hekimleri | In Review | ◐ Kısmen ("Zamanı gelen takipler" bölümü var; veri ve ekip yok) | Verili hesapla tamamlanmalı |
| DOC-813 | Ekip: davet kabulü, sahiplik devri, takvim açma, MF kliniğini bağlama | In Review | ⛔ Test edilemedi (tek hekimli hesap) | Ekipli test hesabı gerekiyor |
| DOC-814 | MediFinder: hesap bağlama, profil, yorum süzme ve şikayet | In Review | ◐ Kısmen (ekranlar açılıyor; yorum yok, hesap zaten bağlı) | Bağlanmamış, yorumlu hesapla tamamlanmalı |
| DOC-815 | Randevu: çakışan düzenleme, iptalde haber seçeneği, başlık, katılımcılar, en erken randevu | In Review | ◐ Kısmen (bilgi, başlık, iptal seçenekleri geçti; çakışma ve katılımcılar denenmedi) | Ekipli hesap + ikinci istemci |
| DOC-816 | Hatırlatma: doktor notu, kota yenilenme tarihi, MF bugünkü özeti | In Review | ◐ Kısmen (görülen her şey geçti; bağsız hesap ve hatırlatma planı denenmedi) | Büyük ölçüde hazır |
| DOC-817 | Paketler ekranı "Yakında" | In Review | ✅ Geçti (gözlem: doğrudan bağlantıyla ekran hâlâ açılıyor) | Done'a alınabilir; bağlantı notu düşülmeli |
| DOC-854 | Hassas randevu | In Review | ✅ Geçti (mesaj gitmemesi denenmedi) | Done'a alınabilir |
| DOC-875 | Hekimin adı MediFinder'dan, ad alanı salt okunur | Backlog | Test edilmedi (başlanmamış) | — |
| DOC-878 | Hesabı dondur / kapat | In Review | ✅ Geçti ("Hesabı kapat"a basılmadı) | Done'a alınabilir |
| DOC-879 | Hasta bilgilerini düzenleme ve iletişim rolü | In Review | ❌ **İlçe alanı yok**; diğer ölçütler geçti | Geri gönderilmeli |
| DOC-880 | Hasta özet notu ekleme ve silme | In Review | ✅ Geçti | Done'a alınabilir |
| DOC-881 | Bekleme listesi kaydını düzenleme | In Review | Koşulmadı (süre kısaltıldı) | Test edilmeli |
| DOC-882 | Geri çağırma takibini elle ekleme | In Review | ◐ Kısmen (giriş noktaları var; önizleme ve kaydetme koşulmadı) | Test tamamlanmalı |
| DOC-883 | Gelmeme raporu | In Review | ⛔ Test edilemedi (veri yok; kart boş durumda hiç çizilmiyor) | Verili hesap gerekiyor |
| DOC-884 | Günü boşalt | In Review | ✅ Geçti (hastalı günde sonuç adımı koşulmadı) | Done'a alınabilir |

**Projedeki var olan mobil işler (DoctorCalendar Faz-1 projesi)**

| Linear | Konu | Linear durumu | Bugünkü sonuç | Öneri |
|---|---|---|---|---|
| DOC-526 | "Sahip Yetkileri"nde değiştirilemeyen anahtarlar düzenlenebilir görünüyor | In Review | ⛔ Test edilemedi (tek hekimli hesap) | Ekipli hesap |
| DOC-527 | Yönetici davetinde e-posta gelmiyor | In Review | ⛔ Test edilemedi (davet hesabı kliniğe çevirdiği için gönderilmedi) | Ekipli hesap |
| DOC-528 | Roller aramasında rol sayısı güncellenmiyor | In Review | ⛔ Test edilemedi | Ekipli hesap |
| DOC-533 | Bağlı Takvimler'de Google Takvim bağlanamıyor | In Review | ❌ Google çalışıyor, **Apple "Bağla" hata veriyor** | Geri gönderilmeli (Apple) |
| DOC-536 | Yardım makaleleri aramasında sıralama | In Review | ⛔ Makale listesi ve arama uygulamadan kaldırılmış | Kapsam netleşmeli (kaldırıldıysa kapatılabilir) |
| DOC-550 | Bekleme listesinde geçersiz saat uyarısı | In Review | ✅ Geçti | Done'a alınabilir |
| DOC-553 | Giriş ekranında "MediFinder ile giriş" | In Review | ❌ Dev'de MF "Takvimim" dönüşü uygulama yerine Chrome'u açıyor | Geri gönderilmeli (dev adresi) |
| DOC-584 (DOC-573 altında) | Kurulum kartında eksik adımın nedeni | In Review | ✅ Geçti | Done'a alınabilir |
| DOC-602 | Şifremi unuttum, şifre oluşturma, şifre değiştirme | In Review | ◐ Kısmen (ekranlar ve boş alan uyarıları geçti; kod ve şifre girilmedi) | Elle tamamlanmalı |
| DOC-611 | "MediFinder ile giriş yap" ve dönüş bağlantısı | In Review | ❌ DOC-553 ile aynı dönüş sorunu; WebView'da Google girişi engellenebilir (doğrulanmadı) | Geri gönderilmeli |
| DOC-622 | Mesaj geçmişinde "Tekrar gönder", SMS 155 karakter | In Review | ◐ Kısmen (155/156 sınırı geçti; mesaj geçmişi yok) | Mesajlı randevuyla tamamlanmalı |
| DOC-628 | Girişte "doktor hesabı değil" hatası | In Review | ⛔ Test edilemedi (takvimsiz yönetici hesabı yok) | Uygun hesap |
| DOC-636 | Giriş ekranları yeni tasarım | In Review | ✅ Geçti (yanlış şifre denenmedi) | Done'a alınabilir |
| DOC-639 | "Geldi" randevudan çok önce işaretlenebiliyor | In Review | ◐ Uygulamada geçti; sunucu kuralı yok (backend notu #56) | Backend kuralı beklenmeli |
| DOC-681 | Analitik ve reklam SDK denetimi | In Review | Elle (ağ izleme) yapılacak; kod taramasında SDK bulunmadı | Elle doğrulanmalı |
| DOC-700 | Çevrimdışı değişiklik çakışması | In Review | ⛔ Test edilemedi (uçak modu + ikinci istemci) | Ayrı oturum |
| DOC-701 | Randevu formunda telefonun rolü | In Review | ❌ "Yakını" rolüyle açılan hasta Oluştur'da "Kendisi" görünüyor | Geri gönderilmeli |
| DOC-702 | PT-BR dil seçeneği | In Review | ❌ Metinler İngilizce, tarih biçimi yanlış | Geri gönderilmeli |

DOC-573 ("E2E test raporu, 5 Kasım") ana iş, Todo; altındaki mobil iş DOC-584 yukarıda.

**Web alt işler (DOC-800'ün altında; bugün test edilmedi)**

| Linear | Konu | Linear durumu |
|---|---|---|
| DOC-801 | Hasta profilinde klinik öykü ve iletişim rolü | In Review |
| DOC-802 | Ayarlar: telefon ve e-postayı kodla değiştirme | Done |
| DOC-803 | Ana sayfa: bugünkü özet, notlar ve görev ekleme | Pending |
| DOC-804 | Raporlar: CSV dışa aktarma | Done |
| DOC-805 | Ekip: davet kabul sayfası, sahiplik devri, takvim açma, MF kliniğini bağlama | In Review |
| DOC-806 | MF profili olmayan hekime "MediFinder profilimi aç" | In Review |
| DOC-807 | Randevum: iptal ve taşımada SMS kodu, klinik adı, "geleceğini bildirdi", "takvimime ekle" | In Review |
| DOC-808 | Bağlı takvimler: Google'ı elle eşitleme, ICS linkini yenileme, hasta adı seçeneği | In Review |
| DOC-809 | Hatırlatmalar: şablona doktor notu | Done |
| DOC-853 | Randevuda "Hassas randevu" seçeneği | Pending |
| DOC-874 | Hekimin adı MediFinder'dan | In Review |
| DOC-885 | Randevu formu: çalışma saati ve kanal dışı uyarısı | Done |
| DOC-886 | Randevum: süresi dolan link ve "Yeni link iste" | In Review |
| DOC-898 | Randevu eki: "işleniyor" ve "başarısız" durumu | Done |
| DOC-900 | Randevum: "MediFinder'da takvimime ekle" düğmesi sunucu adresine bağlı | Done |

Backend: DOC-901 "Faz 1 web: açılacak ayarlar ve tasarımda olup ucu olmayan alanlar" Done.

DOC-800 açıklamasına göre ayrıca var olan web işleriyle karşılanan eksikler var: DOC-493 (bireysel hesap), DOC-761 (yorum süzme, sıralama, şikayet), DOC-496 (tagline, hekimin görüşme linki), DOC-653 (dolu saatte 409 nedeni), DOC-484 (resmi tatiller), DOC-487 ("Bunu mu demek istediniz?"), DOC-788 (hekime göre rapor). Bunların Linear durumları kaydedilen listede yok; bugün test edilmediler.

---

## 8. API hazırlık kontrolleri

| Koşu | Kod | Sonuç |
|---|---|---|
| `2026-11-13_0017-api-readiness` | `a93674e7` | 171 uç; **canlıda eksik 7** (`/explore/trending-services/`, `/practitioner/booking/appointments/`, `/practitioner/me/locations/0/main/`, `/provider/0/booking/doctors/`, `/service-picker/`, `/service-picker/card/`, `/service/starter/`); testte eksik 0; ikisinde eksik 6 (+6 kimlikli yol); belirsiz 1. Ayrıca `/list-sales/custom-list-quote/` elle: canlı 404, test 401 |
| `2026-11-13_1401-api-readiness` | `a93674e7` | 171 uç; **canlıda eksik 0**; testte eksik 0; ikisinde eksik 6 (`/community/stories/`, `/community/stories/me/`, `/practitioner/`, `/provider/`, `/user/community/actions/v2/`, `POST /user/me/image/`) + 6 kimlikli yol; belirsiz 1 (`/atlas/articles` 301) |

Gece eksik olan 7 uç, gün içinde canlıya çıkan backend sürümüyle kapanmış görünüyor. **257'nin kodu (`763be7c3`) için tarama yapılmadı.** Canlı sunucuda uçtan uca test yapılmadı (canlıya bağlı paket ve canlı test hesabı yok).

---

## 9. Hatalar ve bulgular

### 9.1 Bugün yazılan hata kayıtları (`docs/bug-reports/`)

| Kayıt | Linear | Önem | Başlık | Görüldüğü paket | 257'de |
|---|---|---|---|---|---|
| BUG-019 | (Linear'da MF-5862 aynı hata) | Yüksek | Acil Yardım'da en yakın eczane/hastane "Önerilen" sırayla, bütün ülkeden | 256, telefon | **Düzelmiş** (MF-5862 yeniden testi) |
| BUG-020 | — | Orta (doğrulanmalı) | Takvimsiz hekimin Sen panosunda "Randevular" → "Yüklenemedi" | 256, telefon | Denenmedi |
| BUG-021 | MF-5932 | Düşük | Kayıt Ol sekmesinde @'siz girişte kullanıcı adı hataları ("150") | 256, telefon | Denenmedi |
| BUG-022 | MF-5936 | Düşük | Google seçicisi kapatılınca "Google ile giriş tamamlanamadı" | 256, telefon | Denenmedi |
| BUG-023 | MF-5933 | Orta | Şehirsiz ülke "Ülkenin tamamı" sayılıyor, talep yalnız ülkeye gidiyor | 256, telefon | Denenmedi |
| BUG-024 | MF-5935 | Düşük | Klinik kaydında geçersiz web sitesi "Devam et"i uyarısız pasifleştiriyor (+ ad taşınmıyor) | 256, telefon + emülatör | Denenmedi |
| BUG-025 | — | **Engelleyici** | Hasta yeni teklif talebinin ayrıntısını açınca "Bir şeyler ters gitti" | 256, telefon | **Tekrarlanmadı** (sunucu düzeltmesi; kayıt güncellenmedi) |
| BUG-026 | MF-5934 | Orta | Giriş kilidinde ham sunucu metni | Emülatör (254) | Denenmedi |
| BUG-027 | — | Yüksek | "Konum Doğruluğu" kapalıyken konum penceresi sonsuz döngü | Emülatör (254); 250'de de var | Denenmedi |
| BUG-028 | — | Düşük | Kullanıcı adında ve klinik künyesinde büyük "İ" görünmez işarete dönüşüyor | Emülatör (254) | Denenmedi |

Linear'a açılmayanlar: BUG-019 (zaten MF-5862), BUG-020, BUG-025, BUG-027, BUG-028.

### 9.2 Linear'daki MF issue'larının bugünkü durumu (257)

MF-5855 düzelmiş · **MF-5856 hâlâ var** · MF-5857 düzelmiş · MF-5858 düzelmiş · MF-5859 kısmen · MF-5862 düzelmiş. Statüler güncellenmedi; MF-5856'nın "In Review at Dev" statüsü gerçek durumu yansıtmıyor.

### 9.3 Kayda geçmemiş MF bulgu adayları

| # | Bulgu | Paket | Önem |
|---|---|---|---|
| 1 | DC randevu saatini değiştirince push yeni saati söylüyor ama MF Randevularım eski saati gösteriyor; yalnız uygulama kapatılıp açılınca düzeliyor. Hasta yanlış saate gidebilir | 257 | **Orta** |
| 2 | Randevu push'una dokununca uygulama yalnız öne geliyor, randevuya gitmiyor | 257 | Düşük |
| 3 | Sen > "Son ziyaret" kartında hekim konumu "Bamyan, Afganistan", profilde "İzmir, Türkiye" | 257 | Düşük |
| 4 | Arama önerisindeki sayılar sonuç sekmeleriyle uyuşmuyor (54/534 → 36/460; 39/411 → 40/413) | 256, 257 | Düşük |
| 5 | Konsültasyonlar'da iptal edilmiş talepte "Yanıt bekleniyor"; "Yeni" sayısı iptalleri sayıyor; ana sayfa kartı "Teklifin iletildi" + "İptal edildi" | 257 | Düşük |
| 6 | Profil "İletişim" penceresinde Android geri tuşu profili de kapatıyor | 256 (257'de denenmedi) | Düşük–Orta |
| 7 | Izgara görünümünde doktor kartlarında kaydet ikonu yok | 257 | Belirlenmedi (tasarım kontrolü) |
| 8 | Acil liste başlığı "İzmir", en yakın hastane Kuşadası'nda; mesafe ayırıcısı nokta/virgül tutarsız | 257 | Düşük |
| 9 | Randevularım "Yaklaşan" listesinin üstünde iptal edilmiş randevular; kartlarda "Consultation" İngilizce | 256, 257 | Düşük |
| 10 | Aramada yazıp hemen Enter'a basınca son harf düşüyor (yalnız otomasyonda görüldü) | 256 | Doğrulanmalı |
| 11 | Teklif formunda "+49" telefon uyarısız kesiliyor | 256 | Doğrulanmalı |

Koddan çıkan ama cihazda görülmeyen şüpheler `docs/test-plans/0942703b-a93674e7/edge-cases-notes.md` içinde (sosyal kayıtta yarım hesap, şifre kuralının uygulanmaması, Retry-After okunmaması vb.).

### 9.4 Kayda geçmemiş DC hataları ve bulgu adayları

| # | Bulgu | Kaynak | Önem |
|---|---|---|---|
| 1 | Português (Brasil) seçilince ekranlar İngilizce, tarih biçimi yanlış (DOC-702) | D | Hata |
| 2 | Apple Takvim "Bağla" → "Beklenmeyen bir hata oluştu" (DOC-533) | D | Hata |
| 3 | Hasta düzenleme formunda ilçe alanı yok (DOC-879) | D | Hata |
| 4 | "+ Yeni Hasta"dan "Yakını" rolüyle açılan hasta Oluştur'da "Kendisi" görünüyor (DOC-701) | D | Hata |
| 5 | MF "Takvimim" dönüşü dev'de Chrome'u açıyor, uygulamayı değil (DOC-553/611; canlı www adresinde çalışıyor) | D | Hata (dev ortamı) |
| 6 | "Resmi tatiller" boş | A, B | Bulgu adayı |
| 7 | Veri yokken "Gelmeme oranı en yüksek gün: Pazartesi" | A, B | Bulgu adayı |
| 8 | "Bekleyen onay" kartı bekleyenleri değil bugünün listesini açıyor | B | Bulgu adayı |
| 9 | `settings/packages` bağlantısı "Yakında" ekranını açıyor; Randevular sekmesi başlığı "Hastalar"; erişilebilirlik adları İngilizce; sen/siz karışık metin | A, D | Gözlem |

Kullanıcı DOC-800 hatalarının Linear'a açılmamasını istedi (16:43).

### 9.5 Bugün kapandığı görülenler

BUG-019 / MF-5862, BUG-014 / MF-5855, MF-5857, MF-5858 (257'de); BUG-025 çökmesi (257'de, sunucu); DC'de talep numarasının görünmemesi (eski F3); DC "Saati değiştir"de saatsiz "Kaydet" (öğleden sonra pasif); DC eski B-2.

---

## 10. Koşulmayanlar ve kapsam boşlukları

**Platform ve ortam**
- iOS: hiçbir test koşulmadı.
- Canlı sunucu: uçtan uca test yok; yalnız API uç taraması (256 kodu ile).
- 257: yalnız telefonda; emülatörde 257 kurulamadı (imza uyuşmazlığı, Play koruması).

**MF otomatik**
- 257'de tam set koşulmadı; yalnız 8 kritik akış.
- 256'da telefonda 60 akışın 24'ü (sabah) ve 62 akışın 11'i (öğlen) koşuldu.
- Hiçbir yerde geçmeyen ya da hiç koşulmayan akışlar: `community/guest-post-detail-comments`, `community/guest-post-options-auth`, `community/guest-write-actions-auth`, `profile/patient-support-tickets-form`, `profile/patient-write-review-form`, `quote/draft-resume-legal-signout`, `quote/guest-consultation-entry-points`, `profile/settings-sections-person`, `community/question-form-limits`, `community/guest-feed-tabs-sort`, `quote/contact-step-validation`, `quote/places-summary-by-country`, `roles/you-business-patient-practitioner`, `roles/page-application-services`.
- Kurum yöneticisi hesabıyla koşan 3 akış şifre sorunu yüzünden hiç doğrulanmadı; mesajlaşma akışı test verisi eksikliğinden hiç koşmadı.
- Randevu için otomatik akış yok (yalnız elle).
- Planda yazılması istenen yeni akışlar yazılmadı (TC-ARAMA-011, -012, TC-ACIL-009, TC-ANASAYFA-022, TC-PROFIL-016). Akış onarımları commit edilmedi.

**MF elle**
- 157 planlı senaryodan küçük bir kısmı koşuldu. P0'dan koşulmayanlar: TC-LEAD-005, TC-LEAD-006, TC-LEAD-008, TC-LISTE-008, TC-ODEME-002, TC-ODEME-006 (ödeme ve lead kredileri).
- Yeni taslaklardan koşulmayanlar: TC-ANASAYFA-022, TC-PROFIL-015, TC-PROFIL-017, TC-LISTE-012, TC-UZMAN-016.
- Hekimin MF tarafı (Sen panosu, Takvimim, ayarlar, mesajlar), kurum yöneticisi, liste satışı / Stripe, yönetim paneli (dash) işlemleri yapılmadı.
- BUG-020, BUG-027 ve 256'daki kayıtların çoğu (BUG-021…028) 257'de yeniden denenmedi.
- Edge case'lerden 10'u denenmedi (G2, G5, L2, L3, L5, L6, L7, R4, C4, C6).

**DC**
- Ekip/roller (DOC-528, 526, 527, 813), takvimsiz yönetici (DOC-628), gelmeme raporu veriyle (DOC-883), çevrimdışı çakışma (DOC-700), bekleme kaydı düzenleme (DOC-881), takip kaydetme (DOC-882), gizlilik ağ izlemesi (DOC-681).
- Hastaya mesaj giden son adımlar (günü boşaltmanın hastalı günde sonucu, tekrar gönder) bilerek yapılmadı.
- DC iOS hiç test edilmedi.

---

## 11. Dikkat edilmesi gereken çelişkiler

1. **Yayın paketi:** Belgelerde 256 ve 257 karışık geçiyor (`release-mf256-dc21` klasörü ve plan 256, sonuçlar 257). 257'nin yayın paketi olduğu açıkça teyit edilmedi; commit'i doğrulanmadı.
2. **Emülatör "ortam" düşüşleri ile BUG-027:** Gece 14 akış "ortam" sayıldı; öğlen aynı konum penceresi döngüsü uygulama hatası (BUG-027, Yüksek) olarak kaydedildi. Bu akışların son sınıfı belirsiz.
3. **Emülatördeki paket:** BUG-026, 027, 028 ve MF-5934 "Play 256" diyor; emülatörde o sırada kurulu paket 254'tü (aynı commit, debug derleme).
4. **BUG-025:** "Tekrarlanmadı" sonucu çökme için geçerli; kaydın ikinci belirtisi (yeni talep listede "Genel talep" başlığıyla) 257'de hâlâ görülüyor. Bug kaydı ve README güncellenmedi.
5. **"Diğer" kontrolü:** Sonuç belgesi "kaydırınca seçilebilir" diyor; kayıtta yalnız kısa listede görünür olduğu var, uzun listede kaydırıp seçme adımı yok.
6. **DC "Kaydet" davranışı:** Gece "saat seçmeden Kaydet sessiz", öğleden sonra aynı DC build'inde pasif. Neden açıklanmadı.
7. **Saat aralığı:** DC saat seçicisi gece 20 dk, öğleden sonra 30 dk; DC ayarı "Slot aralığı 0 dakika" gösteriyor.
8. **Sayı farkları (önemsiz ama kayıtta):** 14:14 koşusunda "10 geçti" denmiş, günlükte 11; sabah telefon koşusunda "10/14" denmiş, günlükte 11/13; report.md "17 ortam" diyor, PDF verisi 14 ortam + 3 test hesabı.
9. **DC emülatörde açılış:** Gece ve 14:00'te Play koruması DC/MF'yi emülatörde açtırmadı; DOC-800 çalışmasında DC Play 1.0.2 (21) emülatörde açılıp test edildi. Hangi yolla kurulduğu bu raporda doğrulanmadı.
10. **Cihaz paylaşımı:** 14:42'de bir oturum Play güncellemesi yaptı ve telefondaki Maestro sürücüsünü durdurdu; bu, kritik koşuyu geçersiz kıldı. 14:52–15:00 arası telefonda başka testler koştu.

---

## 12. Kanıt konumları

| İçerik | Yer |
|---|---|
| Otomatik koşular | `reports/2026-11-13_*` (her klasörde `report.html`, `summary.md`, `maestro.log`, `build-info.txt`, `artifacts/`) |
| Gece MF elle | `reports/manual/2026-11-13-mf-1.6.7-256/` |
| Gece DC elle | `reports/manual/2026-11-13-dc-1.0.2-21/` |
| Edge case'ler | `reports/manual/2026-11-13-edge/` |
| Bulgu sayfası (BUG-019…028) | `reports/manual/2026-11-13-bulgular/index.html` (+ zip) |
| Gece/sabah PDF raporu | `reports/manual/2026-11-13-test-raporu/MF-256_DC-21_test-raporu.pdf` |
| Yayın öncesi elle (Y1, Y2, Y3, Y4, Y5) | `reports/manual/2026-11-13-release-mf256-dc21/` |
| MF Linear yeniden testi | `reports/manual/2026-11-13-mf-linear-257/` ve Linear yorumları |
| DC DOC-800 | `~/dr calender/artifacts/android-2026-11-13/` (`rapor.md`, `screenshots/`, `maestro/`), case'ler `~/dr calender/test-cases/` |
| Plan ve sonuç belgeleri | `docs/test-plans/0942703b-a93674e7/`, `docs/test-plans/release-mf256-dc21/`, `docs/test-plans/dc-1.0.2-21/` |
| Hata kayıtları | `docs/bug-reports/BUG-019…028` |
| Backend sürüm notu | `docs/backend-releases/2026-11-13-53b4a3f0-f6abe9f4.md` |
