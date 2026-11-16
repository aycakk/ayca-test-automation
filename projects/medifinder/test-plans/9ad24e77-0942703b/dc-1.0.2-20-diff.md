# DoctorCalendar Android 1.0.2 (18) → 1.0.2 (20) paket farkı

- **Tarih:** 2026-11-11
- **Güncelleme:** telefon R5GL65T2LKF Play Store dahili test kanalından 18 → 20 (17:18). emulator-5554'e aynı paket (`install-multiple`) kuruldu: 17 → 20.
- **Paketler:** `build/packages-android/doctorcalendar/` altında `1.0.2-17-emulator-5554`, `1.0.2-18-R5GL65T2LKF`, `1.0.2-20` (base + 3 split).
- **JS paketi derleme zamanı (`app.manifest` commitTime):** 17 = 8 Kas 22:06, 18 = 9 Kas 12:37, 20 = 11 Kas 15:10.

## Yöntem ve sınırlar

Kaynak kod yok; fark APK içinden çıkarıldı. İki base.apk açılıp dosya özetleri karşılaştırıldı, sonra Hermes paketinin (bytecode v98) metin tablosu iki sürümde okunup farkı alındı. Değişen metinler (çeviriler, ekran yolları, API yolları, hook adları) yeni davranışı gösterir; mantık değişiklikleri (koşullar, hesaplamalar) bu yöntemle görünmez. Split APK'lar (arm64, en, xxhdpi) birebir aynı.

| Dosya | Değişiklik |
|---|---|
| `index.android.bundle` (JS) | 12,59 MB → 12,67 MB; 65.286 → 65.825 metin, 54.964 → 55.244 fonksiyon. **Asıl değişiklik burada.** |
| `classes2/3.dex` | Yalnız karıştırılmış (obfuscated) sınıf adları; işlev farkı yok. |
| `AndroidManifest.xml` | Yalnız versionCode. Bağlantı filtreleri aynı: `https://www.doctorcalendar.com/auth/mf` ve `doctorcalendar://`. |
| `resources.arsc` | Yalnız geliştirici makinesinin IP'si (`192.168.1.170` → `.109`). |
| API adresi | Değişmedi: `apiv3.doctorcalendar.com`, MF girişi `dash.medifinder.com`. |

## 18 → 20: yeni özellikler

### 1. MediFinder hesabı bağlama ve profil (Ayarlar > MediFinder)
- Yeni ekranlar: `settings/medifinder` (ana), `settings/medifinder/profile`, `settings/medifinder/merge`. API: `/api/v1/medifinder/` altında `account-link/`, `profile/`, `profile/merge/`, `channels/`, `avatar/upload/`.
- **Bağlı değilse:** "MediFinder hesabımı bağla" (sayfa tarayıcıda açılır, "bağlantı bitince uygulamaya dönün") ya da "MediFinder profilimi aç" (bu hesabın bilgileriyle ücretsiz profil açılır). E-posta MF'de kayıtlıysa "Bu e-posta MediFinder'da kayıtlı" uyarısı.
- **Bağlıysa:** "Hesabınız MediFinder'a bağlı…", "MediFinder'da düzenle", "Profili MediFinder'da aç".
- **Profil düzenleme:** fotoğraf, biyografi, dil ekle; ad "MediFinder'da belgeyle doğrulanır; buradan değiştirilemez"; uzmanlık değişikliği "MediFinder incelemesinde". MF'den yönetilen alanlar için "{{fields}} MediFinder'dan gelir ve orada düzenlenir."
- **İletişim kanalları:** kanal ekle/sil (Instagram, Facebook, LinkedIn, X, TikTok, YouTube, Telegram, web sitesi, acil telefon), "Ana" kanal.
- **Profil birleştirme:** "DoctorCalendar ve MediFinder profilinizde {{count}} alan farklı. Her biri için hangisinin kalacağını seçin; bu bir kez yapılır." Önerilen değer seçili gelir; "Birleştirilecek fark yok".
- **Ana sayfa:** MediFinder metriği (`home.metrics.medifinder`, `medifinder_today`).

### 2. Organizasyonu MediFinder kliniğine bağlama (Roller)
- "MediFinder kliniğine bağla": kliniğin ekibi gelir (yöneticiler Yönetici, hekimler Doktor). Sonuç: "{{added}} kişi eklendi, {{updated}} kişi güncellendi, {{suspended}} kişi askıya alındı." API: `/api/v1/medifinder/clinic/link/`.
- "Bağı kaldır": ekip kalır, MF değişiklikleri artık yansımaz.
- Üye satırında "MediFinder rolü: {{role}}"; takvimi olmayan üye için "Bu üyenin takvimi yok…" + "Takvimi aç" → "{{name}} için takvim açıldı."
- **Sahipliği devret:** "{{name}} Sahip olur, siz Yönetici olursunuz. Bu işlemi yalnız yeni Sahip geri alabilir."

### 3. Ekip daveti (`invite/[token]`)
- "Bir organizasyona davet edildiniz", davet eden, rol, "Daveti kabul et".
- Hesabı olmayan: ad + şifre (en az 8 karakter) ile hesap açılır. Başka hesapla oturum açıksa: "önce {{email}} hesabıyla giriş yapın, sonra bağlantıyı yeniden açın." Hata: "Davet açılamadı".

### 4. Randevu iptalinde hastaya haber verme seçimi
- Eski sabit metin "Hastaya iptal bilgisi gönderilir." **kaldırıldı**. Yerine "Hastaya iptal mesajı gönderilsin mi?" → "İptal et ve hastaya haber ver" / "İptal et, haber verme"; sonuçta "Hastaya iptal mesajı gönderildi." ya da "Hastaya mesaj gönderilmedi." (`notify_patient`).

### 5. Randevu formu: başlık, katılımcılar, gizli, en erken randevu kuralı
- "Başlık (isteğe bağlı)", boşsa hasta adı ve hizmet. "Katılımcılar": "Seçilen ekip üyelerinin takviminde de bu saat dolu görünür." "Yalnızca ben görebilirim".
- "Hastalar en erken {{duration}} sonrasına randevu alabilir; panelden bu kuralın dışında randevu veriyorsunuz." (`patient_min_notice_min`).

### 6. Takipler (recall)
- Ana sayfada "Zamanı gelen takipler / Yaklaşan takipler": "Önümüzdeki {{count}} günde mesajı gidecek ya da gitmiş takipler. Mesaj takip gününde otomatik gönderilir." "{{count}} gün sonra · {{date}}", "Planlandı", "Hastayı aç", "Takibi kapat".

### 7. Hatırlatmalar: doktor notu ve kota
- "Doktor notu": hatırlatma mesajının sonuna "Doktorunuzun notu" olarak eklenir, karakter sayacıyla. "Bu ay {{count}} hatırlatma gönderildi", "{{date}} tarihinde yenilenir".

### 8. Yorum bildirme
- "Bildir" → "Yorumu neden bildiriyorsunuz?": Spam ya da reklam / Hakaret ya da uygunsuz dil / Sahte ya da hasta olmayan biri / Kişisel bilgi içeriyor. "MediFinder ekibi inceleyip karar verecek."

### 9. Küçükler
- Aynı hizmet iki kez eklenemez: "Bu hizmet zaten ekli… Mevcut hizmeti düzenleyebilirsiniz." (`service_exists`).
- Eşzamanlı düzenleme: "Siz düzenlerken başka biri bu kaydı değiştirdi. Güncel hâli yüklendi…"
- Hasta bağlama hataları: `patient_already_linked`, `patient_link_not_allowed`; OTP: `otp_required`.

## 17 → 18 (emülatördeki eski sürümden gelenler)
- Randevu ayrıntısında "Referans" yerine **"Talep numarası"** ve **"Kaynak"** (F3'teki eksikler).
- Takvim saat dilimi desteği (`setCalendarTimeZone`, `zonedParts`): saatler takvimin saat dilimine göre (soru 9 ile ilgili).
- Ücret sınırı metni sayı biçimlendirmeli ("Ücret en fazla {{max, number}} olabilir.").

## Önceki bulgularla ilişkisi
- **F2 (onaydan/iptalden sonra hastaya haber yok):** iptalde artık seçim var; MF tarafında hastaya gerçekten bildirim gidip gitmediği uçtan uca sınanmalı.
- **"MediFinder ile giriş" DC'ye dönmüyor / kurum seçimi (soru 6):** 20'de girişten ayrı, Ayarlar > MediFinder'da tarayıcı tabanlı hesap bağlama geldi. Giriş ekranındaki akış değişmiş mi bakılmalı.
- **F1 (aynı gün müsaitliği):** "en erken randevu" kuralı (`patient_min_notice_min`) panelde görünür oldu; MF'deki saat ızgarasıyla tutarlılığı sınanmalı.

## Test önerileri (öncelik sırasıyla)
1. **MF hesap bağlama** (hekim): bağla → tarayıcıda MF girişi → uygulamaya dönüş; bağlı durum, profil düzenleme, kanallar, birleştirme. DC'de yapılan değişikliğin MF profilinde (apiv3) göründüğünü kontrol et.
2. **Klinik bağlama** (kurum yöneticisi): eklenen/güncellenen/askıya alınan sayıları MF'deki ekiple karşılaştır; bağı kaldır; takvimi olmayan üyeye takvim aç ve MF profilinde randevu kartının çıkmasını bekle (≈10 dk, B10).
3. **İptal + haber ver / verme**: MF hastasının bildirim ve Randevularım ekranında farkı.
4. **Davet bağlantısı:** manifest yalnız `/auth/mf` yolunu sahipleniyor; `https://www.doctorcalendar.com/invite/…` bağlantısı telefonda uygulamayı açmayabilir (tarayıcıda kalabilir). Davet e-postasındaki bağlantıyla dene.
5. Randevu formu (katılımcı, gizli, en erken kural), takipler kartı, doktor notu (karakter sınırı), yorum bildirme, aynı hizmeti ikinci kez ekleme.
