# DoctorCalendar Android 1.0.2 (20) → 1.0.2 (21) paket farkı

- **Tarih:** 2026-11-13
- **Paketler:** `build/packages-android/doctorcalendar/` altında `1.0.2-20` ve `1.0.2-21` (her biri base + 3 split). 21 paketi 13 Kas 00:06'da kaydedildi; cihaza kurulum bu raporun kapsamında değil.
- **JS paketi derleme zamanı (`app.manifest` commitTime):** 20 = 11 Kas 15:10, 21 = 12 Kas 18:12.

## Yöntem ve sınırlar

Kaynak kod yok; fark APK içinden çıkarıldı. İki base.apk açılıp dosya özetleri karşılaştırıldı, sonra Hermes paketinin (bytecode v98) metin tablosu iki sürümde ayrıştırılıp (UTF-16 Türkçe metinler dahil) farkı alındı. Değişen metinler (çeviriler, ekran yolları, testID'ler, hook adları) yeni davranışı gösterir; mantık değişiklikleri (koşullar, hesaplamalar, mevcut metnin yeni bir yerde kullanılması) bu yöntemle görünmez. Ekran yerleri route ve testID adlarından **çıkarımdır**; telefonda doğrulanmalı.

| Dosya | Değişiklik |
|---|---|
| `index.android.bundle` (JS) | 12,67 MB → 12,81 MB; 65.825 → 66.909 metin, 55.244 → 55.633 fonksiyon. **Asıl değişiklik burada.** 1.094 metin eklendi; kaldırılan 10 metnin hepsi derleyici iç adı (`t82`, `?anon_0_t19`…), yani **kullanıcıya görünen hiçbir metin silinmedi ya da değişmedi**. |
| `classes2.dex` / `classes3.dex` | Yalnız karıştırılmış (obfuscated) sınıf adları; işlev farkı yok. |
| `AndroidManifest.xml` | Yalnız versionCode (20 → 21). Bağlantı filtreleri aynı. |
| `resources.arsc` | Yalnız geliştirici makinesinin IP'si (`192.168.1.109` → `.170`). |
| `baseline.prof` | Yeni koda göre yeniden üretilmiş profil. |
| Split APK'lar | Dosyalar imza ve versionCode yüzünden farklı. `en` ve `xxhdpi` içerik olarak aynı. `arm64` içindeki 13 `.so` aynı boyutta; fark yalnız derleme kimliği (build-id) ve EAS yerel derleme klasörünün yolu, yani native kod değişmedi. |
| API adresi | Değişmedi: `apiv3.doctorcalendar.com`, MF girişi `dash.medifinder.com`, `www.doctorcalendar.com`. |
| API yolları | 106 yolun listesi **birebir aynı**. Yeni ekranların kullandığı uçlar (`/me/closure/`, `/availability/holidays/`, `/notes/`, `/recall/follow-ups/` + `preview/`, `/reports/no-show/`) 20'de API istemcisinde zaten vardı; 21'de bunlara arayüz geldi. |

## 20 → 21: yeni özellikler

### 1. Hesap durumu: dondur / yeniden aç / kapat (Ayarlar > Hesap)
- Yeni ekran `settings/account` ("Hesap"), API `/api/v1/me/closure/`.
- "Hesap durumu": açıkken "Hesabın açık; takvimin ve randevu sayfan çalışıyor.", dondurulmuşken "Dondurulmuş" rozeti + "Hesabın dondurulmuş. İstediğin zaman dondurmayı kaldırabilirsin."
- **Dondur:** "Hesabı dondur" — "Hesabını geçici olarak durdurur. Verilerin silinmez; istediğin zaman geri açabilirsin." → "Hesap dondurulsun mu?" → "Dondur".
- **Yeniden aç:** "Dondurmayı kaldır" / "Yeniden aç" — "Hesap yeniden açılsın mı?", "Hesabın dondurulmadan önceki haline döner."
- **Kapat:** "Hesabı kapat" — "Hesabını ve kliniğini kalıcı olarak kapatır. Bu işlem geri alınamaz." Engeller varsa "Kapatmadan önce:" başlığı altında liste (`blockers`, `can_close`; metinleri sunucudan geliyor gibi). Onay "Hesap kapatılsın mı?" → son onay "Emin misin?" ("Hesabı kapattıktan sonra geri açamazsın ve oturumun kapanır.") → "Hesabın kapatıldı ve oturumun sonlandırıldı."
- Not: 20'de zaten olan giriş hatası "Hesabınız dondurulmuş. Destek ekibiyle iletişime geçin." değişmedi; artık hekim kendisi dondurup açabildiği için bu metin çelişebilir.

### 2. Günü boşalt (Takvim > gün)
- Yeni ekran `days/[day]/clear` ("Günü boşalt").
- Özet: "{{appointments}} randevu · {{personal}} kişisel blok · {{patients}} hasta". Boşsa "Bu günde boşaltılacak randevu yok."
- "Randevular ne olsun?" üç seçenek:
  - iptal: "Randevular iptal edilir ve hastaya bildirilir."
  - "Sonraki uygun güne kaydır": "Her randevu sıradaki boş saate taşınır ve hastaya bildirilir."
  - "Hastaya yeni saat linki gönder": "Hastalara uygun yeni bir saat seçmeleri için link gönderilir."
- "Neden (isteğe bağlı)", örnek "Örn. Hastalık".
- Onay: "Gün boşaltılsın mı?" — "{{day}} günündeki {{count}} randevu için seçtiğin işlem uygulanacak. Bu geri alınamaz." → "Boşalt".
- Sonuç: "{{day}} boşaltıldı", "{{cancelled}} iptal edildi · {{shifted}} kaydırıldı · {{failed}} yapılamadı", kaydırılan her randevu için "{{from}} → {{to}}" satırı.

### 3. Randevu saatini değiştirme (Randevu ayrıntısı > Saati değiştir)
- Yeni ekran `appointments/[id]/reschedule`: "Saati değiştir", "Şu anki zaman", "Yeni gün", "Yeni saat"; hata "Gün seçin." 20'deki "Randevu saati değişti" bildirimi ve `reschedule_link` zaten vardı; mobil ekrandan saat değiştirme yeni.

### 4. Bağlantısız (offline) çalışma ve çakışma çözme
- Bağlantı yokken yapılan değişiklikler kuyruğa alınıyor (`useOfflineQueue`, `queueIfOffline`) ve randevu önbellekten açılabiliyor (`cachedAppointment`).
- Bant metinleri: "{{count}} değişiklik bekliyor", "Kaydedildi" + "Bağlantı gelince gönderilecek.", "Gönderiliyor…", hata "Bazı değişiklikler gönderilemedi".
- Yeni ekran `appointments/[id]/conflict` ("Çakışma"): "Değişikliğin güncel kayıtla çakıştı" — "Sen bağlantısızken bu randevu başka bir yerden değiştirildi. Hangisinin geçerli olacağını seç." "Seçim yapana kadar randevu değişmez. Hastaya yalnız seçtiğin değişiklik için mesaj gider."
  - Karşılaştırma: "Senin değişikliğin" (kaynak "Bu telefon") ve "Güncel kayıt" (kaynak "Sunucu"); alan değerleri "Evet"/"Hayır".
  - Düğmeler: "Benimkini uygula", "Güncel kaydı koru", "İki hâli gör". Bağlantı yoksa "Kendi değişikliğini uygulamak için bağlantı gerekiyor." Hepsi çözülünce "Çözülecek çakışma kalmadı."
- Geliştirici ekranı `dev-offline` (`devForceOffline`) eklendi; yayın sürümünde erişilememesi beklenir.

### 5. Hassas randevu ve "Telefon kime ait"
- Randevu formunda "Hassas randevu" seçeneği; ayrıntıda ve hasta kartında "Hassas" işareti (`appointment-details-sensitive`, `appointment-patient-sensitive`). İpucu metni (eşleşme tahmini): "Hastanın telefonu bir yakınına aitse randevu mesajları gönderilmez."
- Hasta formunda (yeni hasta, hasta düzenleme, randevu formundan hasta ekleme) "Telefon kime ait": "Kendisi" / "Yakını" / "Aracı". İpucu: "Telefon hastanın bir yakınına ya da aracıya aitse aynı numarayla başka bir kart da açılabilir; hassas randevuların mesajları bu numaraya gitmez."
- MediFinder sohbet daveti engeli: "Bu kartın telefonu hastanın bir yakınına ait. MediFinder daveti hastanın kendi numarasına gönderilebilir; önce kartı düzenleyin." (aracı için aynı metnin "bir aracıya ait" hâli).
- Randevu formundan yeni hasta eklenince "Hasta eklendi ve seçildi".

### 6. Hasta düzenleme ve hasta notları (Hasta profili)
- Yeni ekran `patients/[id]/edit`: profilde "Bilgileri düzenle" → "Hasta Bilgileri".
- Profilde notlar kartı (`PatientNotesCard`, API `/notes/`): "Hasta hakkında not yazın", başlık örneği "Örn. Kontrol notu", boşsa "Bu hasta için henüz not yok.", silmede "Bu not kalıcı olarak silinir."

### 7. Tekil takip ekleme (Ayarlar > takipler / Hasta profili)
- Yeni ekran `settings/recall/follow-up`: "Takip ekle" / "Takip Ekle". Alanlar: hasta ("Hasta seçin"), başlık ("Örn. 6 aylık kontrol"), "Hizmet (isteğe bağlı)" / "Hizmet yok".
- "Ne zaman": "Bir süre sonra" (sayı + "Birim"; "1 ile 60 arasında bir sayı girin.") ya da "Belirli bir gün" ("Gün seçin.").
- Kanallar: "En az bir kanal seçin."; "SMS yedeği": "Hasta 2 gün içinde randevu almazsa SMS de gider."
- "Mesajı önizle" → "Mesaj önizlemesi" ("Kaydetmeden önce hastaya gidecek mesajı görebilirsiniz."; metin yoksa "Bu kanal için mesaj metni yok."). API `/recall/follow-ups/preview/`. Sonuç "Takip eklendi".

### 8. Müsaitlik: resmi tatiller ve online saatler
- "Resmi tatiller" kartı (API `/availability/holidays/`): "Tatiller randevu almayı kapatmaz. O gün çalışmayacaksan izin ekle." Satırlarda "Tatil" rozeti, "Yarım gün · {{time}} sonrası", varsa "İzinli"/"Özel saat"; "Tümünü göster ({{count}})" / "Daha az göster"; boşsa "Önümüzdeki 12 ayda resmi tatil yok."
- Haftalık saatlerde kanal ayrımı (`/availability/weekly?channel=video`): "Online saat girmediğin sürece online randevular klinik saatlerinden alınır." "Online saatler klinik saatleriyle aynı zamana denk gelebilir. Doluluk ortaktır: bir saate tek randevu alınır."
- Online görüşme kapalıysa: "Online görüşme kapalı. Online saat eklemek için önce Randevu Sayfası'ndan online görüşmeyi aç." + "Randevu Sayfası'na git".

### 9. Raporlar: gelmeme (no-show) analizi
- API `/reports/no-show/` (20'de vardı, arayüz yeni). "Haftalık gelmeme oranı" ("Dönemin son 8 haftası, yüzde olarak.").
- "Gün ve saate göre gelmeme" ısı haritası: "Koyu hücre, o gün ve saatte gelmeyenlerin oranının yüksek olduğunu gösterir." Hücre: "{{day}} {{hour}} · %{{rate}} ({{count}} randevu)".
- "Riskli hastalar": "{{count}} kez gelmedi", "Sıradaki randevu: {{date}}"; boşsa "Bu dönemde tekrar gelmeyen hasta yok."; veri yoksa "Bu dönemde veri yok."

### 10. Küçükler
- **Bekleme listesi talebini düzenleme:** "Talebi düzenle" (`waitlist/new?edit=`).
- **Portekizce (Brezilya):** dil listesine "Português (Brasil)" (`pt-BR`) eklendi, ama pakette yalnız birkaç Portekizce metin var ("Idioma", "Sistema", "Paciente adicionado e selecionado"). Seçilirse ekranların çoğu büyük olasılıkla İngilizce görünür.
- **Mesaj/şablon türleri** (API şeması): `appointment_link_renewed`, `appointment_pending`, `appointment_booked_internal`, `appointment_cancelled_internal`, `application_received`, `practitioner_activated`, `team_invite`, `mf_chat_invite`, `link_expired`, `tz_conflict`, `sms_fallback`; randevu geçmişinde "Dosya eklendi" / "Dosya kaldırıldı".
- **testID'ler:** yaklaşık 380 yeni testID (Daha Fazla menüsü, Ayarlar, Takvim, Randevular, Raporlar, Müsaitlik, Çalışma Saatleri, randevu formu/ayrıntısı, sohbet, bekleme listesi). 20'de bu ön eklerle yalnız 7 tane vardı. Maestro akışları için seçiciler artık çok daha sağlam.
- **Hitap tutarsızlığı:** yeni metinlerin bir kısmı "sen" diliyle ("Hesabın açık…", "online görüşmeyi aç", "seçtiğin işlem"), bir kısmı "siz" diliyle ("önce kartı düzenleyin", "Kaydetmeden önce … görebilirsiniz"). Metin incelemesinde not edilmeli.

## Önceki bulgularla ilişkisi
- **F2 (hastaya haber):** "Günü boşalt", "Saati değiştir" ve çakışma ekranı hastaya mesaj gönderdiğini söylüyor ("hastaya bildirilir", "Hastaya yalnız seçtiğin değişiklik için mesaj gider"). MF tarafında bildirimin gerçekten gittiği uçtan uca sınanmalı.
- **F1 / en erken randevu kuralı:** "Sonraki uygun güne kaydır" sıradaki boş saati seçiyor; kaydırılan saatin `patient_min_notice_min` kuralına ve MF saat ızgarasına uyup uymadığı bakılmalı.
- **Saat dilimi (soru 9):** yeni şablon türü `tz_conflict` var; hangi durumda üretildiği belirsiz.

## Ekrana göre nerede

Alt sekmeler: Ana Sayfa · Takvim · Randevular · Mesajlar · Daha Fazla. Yerler route/testID adlarından çıkarıldı.

| Değişiklik | Yer (tahmini yol) |
|---|---|
| Hesap dondur/aç/kapat | Daha Fazla > Ayarlar > **Hesap** (`settings/account`) |
| Günü boşalt | Takvim sekmesi > bir gün > "Günü boşalt" (`days/[day]/clear`) |
| Saati değiştir | Takvim/Randevular > randevu > ayrıntı > "Saati değiştir" (`appointments/[id]/reschedule`) |
| Bekleyen değişiklik bandı, çakışma | Bağlantısızken randevu ayrıntısı ve listeler; çakışmada randevu > "Çakışma" (`appointments/[id]/conflict`) |
| Hassas randevu | Yeni randevu formu (Takvim/Randevular "+"); randevu ayrıntısı; hasta kartı |
| Telefon kime ait | Yeni hasta, hasta düzenleme, randevu formundan hasta ekleme |
| MF davet engeli | Mesajlar > sohbet > davet bölümü |
| Hasta düzenleme, notlar | Hasta profili (randevu ayrıntısı > hasta kartı ya da Ara) > "Bilgileri düzenle" / notlar kartı |
| Takip ekle | Daha Fazla > Ayarlar > takipler (`settings/recall`) > "Takip ekle"; hasta profilindeki takip kartı |
| Resmi tatiller, online saatler | Daha Fazla > Müsaitlik (kart) ve Müsaitlik > haftalık saatler (kanal seçimi) |
| Gelmeme raporu | Daha Fazla > Raporlar (dönem seçimi) |
| Talebi düzenle | Daha Fazla > Bekleme Listesi > talep |
| Portekizce | Daha Fazla > Ayarlar > Dil |

## Test önerileri (öncelik sırasıyla)

Hekim hesabıyla, DoctorCalendar test backend'inde (`apiv3.doctorcalendar.com`). Hasta bildirimi gönderen adımlarda yalnız test hastası (kendi numaramız) kullanılmalı.

1. **Günü boşalt (3 seçenek):** Test hastasına aynı güne 3 randevu aç. Takvim > o gün > "Günü boşalt". Özetin "3 randevu · … kişisel blok · … hasta" olduğunu kontrol et. Sırayla (ayrı günlerde) iptal, "Sonraki uygun güne kaydır", "Hastaya yeni saat linki gönder" seçeneklerini dene. Onayda "Gün boşaltılsın mı?" ve "Bu geri alınamaz." metnini, sonuçta "{{day}} boşaltıldı" ve "… iptal edildi · … kaydırıldı · … yapılamadı" sayılarını gör. Kaydırmada "{{from}} → {{to}}" satırlarının takvimle uyuştuğunu, yeni saatin çalışma saati, izin ve en erken randevu kuralı dışına düşmediğini kontrol et. Hastaya SMS/MF mesajı gittiğini doğrula. Boş günde "Bu günde boşaltılacak randevu yok." görünmeli.
2. **Saati değiştir:** randevu ayrıntısı > "Saati değiştir" > "Şu anki zaman" doğru mu; "Yeni gün" seçmeden kaydet → "Gün seçin."; kaydet → takvimde yeni saat ve hastaya "Randevu saati değişti" bildirimi.
3. **Offline kuyruk ve çakışma:** Uçak modunu aç, bir randevuyu düzenle → "Kaydedildi" / "Bağlantı gelince gönderilecek." ve "1 değişiklik bekliyor" bandı. Bu sırada aynı randevuyu web panelden değiştir. Bağlantıyı aç → "Değişikliğin güncel kayıtla çakıştı" ekranı; "Senin değişikliğin (Bu telefon)" ve "Güncel kayıt (Sunucu)" değerlerini, "İki hâli gör", "Benimkini uygula", "Güncel kaydı koru" düğmelerini dene. Hastaya yalnız seçilen değişiklik için mesaj gittiğini kontrol et. Çakışma yoksa kuyruk "Gönderiliyor…" ile boşalmalı.
4. **Hesap dondur / yeniden aç** (kapatma değil): Ayarlar > Hesap > "Hesap durumu" açık metni. "Hesabı dondur" → "Hesap dondurulsun mu?" → "Dondur" → "Dondurulmuş" rozeti. MF'deki randevu sayfasının kapandığını ve oturumu kapatıp tekrar girince ne görüldüğünü kontrol et (eski "Hesabınız dondurulmuş. Destek ekibiyle iletişime geçin." metni çıkıyor mu, çelişiyor mu). "Dondurmayı kaldır" → eski hâle döndüğünü gör.
5. **Hesabı kapat:** yalnız atılabilir bir test hesabında. Önce engel varken (gelecek randevu vb.) "Kapatmadan önce:" listesinin çıktığını gör; engel yokken "Hesap kapatılsın mı?" → "Emin misin?" → "Hesabın kapatıldı ve oturumun sonlandırıldı." ve giriş ekranına dönüş.
6. **Hassas randevu ve "Telefon kime ait":** Test hastasını "Yakını" yap ("Telefon kime ait") → hassas randevu oluştur → hastaya mesaj gitmemeli. Aynı numarayla ikinci kart açılabildiğini kontrol et. Mesajlar'da bu hastaya MF daveti → "Bu kartın telefonu hastanın bir yakınına ait…" engeli. "Aracı" için aynısı. Randevu formundan yeni hasta ekle → "Hasta eklendi ve seçildi".
7. **Takip ekle:** "Bir süre sonra" ile 0 ve 61 gir → "1 ile 60 arasında bir sayı girin."; kanal seçmeden kaydet → "En az bir kanal seçin."; "Mesajı önizle" metni; "SMS yedeği" metni; kaydet → "Takip eklendi" ve Ana Sayfa'daki "Yaklaşan takipler" kartında görünmesi. "Belirli bir gün" ile tekrarla.
8. **Hasta düzenleme ve notlar:** "Bilgileri düzenle" ile ad/telefon değiştir, kaydet, profilde ve randevu kartında güncel olduğunu gör. Not ekle (başlıklı/başlıksız), sil → "Bu not kalıcı olarak silinir."; not yokken "Bu hasta için henüz not yok."
9. **Müsaitlik:** "Resmi tatiller" kartı (Türkiye tatilleri, "Yarım gün · 13:00 sonrası" gibi arife satırları, "Tümünü göster"). Tatil gününde MF'den randevu alınabildiğini doğrula (kart "randevu almayı kapatmaz" diyor). Online görüşme kapalıyken haftalık saatlerde online kanal → "Online görüşme kapalı…" + "Randevu Sayfası'na git". Açıp online saat ekle; aynı saatte klinik ve online randevunun birlikte alınamadığını ("bir saate tek randevu") dene.
10. **Gelmeme raporu:** Raporlar'da birkaç randevuyu "Gelmedi" işaretledikten sonra haftalık oran, ısı haritası hücresi ("Pzt 10:00 · %50 (2 randevu)" biçimi) ve "Riskli hastalar" ("2 kez gelmedi", "Sıradaki randevu: …").
11. **Düşük öncelik:** bekleme listesinde "Talebi düzenle"; Dil > "Português (Brasil)" (hangi ekranların İngilizce kaldığını not et, sonra Türkçeye dön); randevu mesaj geçmişinde yeni şablon türlerinin ham anahtar (`appointment_link_renewed` gibi) olarak görünmediğini kontrol et; `doctorcalendar://dev-offline` bağlantısının yayın sürümünde açılmadığını doğrula; yeni metinlerdeki sen/siz karışıklığını not et.
