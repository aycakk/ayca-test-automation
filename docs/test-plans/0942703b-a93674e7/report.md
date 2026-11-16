# Sürüm etki raporu: 1.6.7 (`0942703b` → `a93674e7`)

| | |
|---|---|
| Önceki paket | 1.6.7 (250 Android / 42 iOS), commit `0942703b`, 6 Kasım 2026 |
| Yeni paket | 1.6.7 (256 Play dahili test; kütüphanede 254), commit `a93674e7`, 11 Kasım 2026 |
| Kapsam | 5 commit, 500 dosya (195'i görsel ve tema) |
| Güven | Yakın kesin: Play'den gelen 256 numaralı paketin JS derleme zamanı (11 Kas 15:19) ve içindeki "yorum daveti" kodu `a93674e7` ile eşleşiyor; depoda bu commit'ten sonra commit yok. |
| Hazırlanma | 13 Kasım 2026, `scripts/release-diff.sh`, `scripts/affected-areas.mjs`, `scripts/api-readiness.sh` çıktıları ve kodun okunmasıyla |

## 1. Kısa özet

- **Arama baştan yenilendi** (`a20f0b63`). Ana sayfadaki arama kutusu artık ayrı bir ekran açmıyor; Keşfet sekmesine geçip kutuyu odaklıyor. Sonuçlarda sekmeler "Tümü", "Doktorlar · N", "Kurumlar · N" oldu. "Kullanıcılar", "Gönderiler" ve "Son ziyaretler" kalktı. Yeni filtre, sıralama, konum ve harita geldi. Uygulamanın teması da Figma tasarımına çekildi.
- **DoctorCalendar randevuları MediFinder'da daha çok yerde** (`453cb782`). Hekim ve klinik Sen panosunda "Randevular" bölümü ve aylık "Randevular" ekranı var. Hasta Randevularım'da güne dokunup süzebiliyor. Profil randevu kartında aylık takvim var. "Yakınımdakiler"in ilk çipi "Tümü".
- **Özel liste talebi artık ödemeyle açılıyor** (`ef343491`). Yeni durumlar "Ödeme bekleniyor" ve "Ödenmedi".
- **Ayarlar** (`a93674e7`): "Yorum daveti" günü ve "Bağlı işletme"de "Ana lokasyon".
- **En büyük risk:** bu kodun çağırdığı 6 uç canlı sunucuda yok. runtimeVersion 1.6.7 değişmediği için kod OTA ile kullanıcılara gidebilir. İkinci risk: acil penceresindeki "En yakın" sonuçları sıralamasını ve acil filtresini kaybetmiş olabilir (olası hata).
- **Test önceliği:** önce acil "En yakın" (TC-ACIL-009) ve yeni arama yolu (TC-ARAMA-011), sonra hekim panosu "Randevular" ve ayarlar, sonra güncellenmesi gereken akışlar.

## 2. Yeni özellikler

| Özellik | Kullanıcı gözüyle ne yapıyor | Etkilenen ekranlar | Rol | Risk | Kanıt |
|---|---|---|---|---|---|
| Keşfet içinde arama | Ana sayfa araması Keşfet'e geçer. Yazarken öneriler ("Aramaya ekle"), "{{n}} doktor · {{m}} kurum" satırı, Doktorlar ve Kurumlar bölümleri ve "“q” için tüm sonuçları gör" düğmesi çıkar. Sonuç yoksa "Bunu mu demek istediniz?" | Keşfet, sonuçlar | Hepsi | Yüksek | `a20f0b63` `search/explore/*`, `MainTabNavigator.tsx` |
| Yeni sonuç ekranı | Sekmeler "Tümü / Doktorlar · N / Kurumlar · N", liste/ızgara, tür çipleri, "Filtrele" (mesafe, doğrulanmış, 4,5+ puan, canlı sonuç sayısı), "Sırala", "Konum", "Harita"/"Liste", "Bu alanda ara" | Sonuçlar | Hepsi | Yüksek | `a20f0b63` `search/results/*` |
| Panoda "Randevular" | DoctorCalendar'daki dolu saatler: hekimde "Dolu saat", klinikte doktor adı. "Tümünü gör" aylık ekranı açar ("N boş · M dolu saat", "Kapalı"). Boşsa "Yaklaşan dolu saat yok" ve "Takvimim" | Sen panosu, yeni "Randevular" ekranı | Hekim, kurum yöneticisi | Orta | `453cb782` `you/provider/index.tsx`, `you/provider/appointments/` |
| Randevularım gün süzgeci | Takvimde güne dokununca liste o güne süzülür; "Tümünü göster", "Bu günde randevu yok" | Randevularım | Hasta | Düşük | `453cb782` `you/health/appointments/index.tsx` |
| Profil kartında takvim | Uygun günler noktalı; gün seçip "Randevu al" pencereyi o günle açar | Hekim ve klinik profili | Hasta, misafir | Orta | `453cb782` `booking/components/BookingCalendar.tsx` |
| "Tümü" çipi | "Yakınımdakiler"de bütün türler karışık, en yakından | Ana sayfa | Hepsi | Düşük | `453cb782` `NearbySection.tsx` (MF-5653) |
| Ödemeli özel liste talebi | "Paket" seçimi, "Devam et ve öde" ile Stripe, "Ödeme bekleniyor" / "Ödenmedi" / "Liste hazırlanıyor" | Liste satışı | Kurum yöneticisi, hekim | Yüksek (ödeme) | `ef343491` `listSales/*` (MF-5669) |
| "Yorum daveti" ayarı | Estetik tedaviden kaç gün sonra yorum daveti gideceği (1–365, boş = 30) | Ayarlar > Profesyonel bilgiler / İşletme detayları | Hekim, kurum | Düşük | `a93674e7` `ReviewInviteEditor.tsx` (MF-5843) |
| "Ana lokasyon" | Bağlı kliniklerden biri ana lokasyon olur; profil şehri ondan gelir | Ayarlar > Bağlı işletme | Hekim | Orta (canlıda uç yok) | `a93674e7` `AssociatedBusinessEditor.tsx` (MF-5820) |
| "Hizmetlerini seç" kartı | Sunucu isterse Sen panosunda hizmet seçme kartı | Sen panosu | Hekim, kurum | Orta (canlıda uç yok) | `a20f0b63` (MF-5766) |

## 3. Değişen davranışlar ve düzeltmeler

| Değişiklik | Etkilenen ekranlar | Neye dikkat | Kanıt |
|---|---|---|---|
| Keşfet ipucu "Doktor, klinik ya da tedavi ara"; kategoriler iki satır (Tümü, Doktor, Hastane, Klinik, Veteriner, Laboratuvar, Eczane / Estetik, Saç ve sakal, Diş, Göz, Kardiyoloji, Kadın doğum, Dermatoloji) | Keşfet | Eski metinlere bakan akışlar ve senaryolar | `a20f0b63` `search/explore/config.ts` |
| Sıralama seçenekleri: "Önerilen", "En yakın", "En yüksek puan", "En çok değerlendirilen" ("En yeni" ve "En çok önerilen" yok) | Sonuçlar | TC-ARAMA-004, -010 | `a20f0b63` `results/sheets/*` |
| Ortak seçim penceresi klavye açıkken %95 açılıyor, sürükleyerek kapanmıyor, aramayı kapanışta temizliyor | Teklif formu, kayıt, topluluk, başvuru, giriş ülke penceresi | Kaydırırken yanlış seçim (TC-ARAMA-002) | `a20f0b63` `components/ui/SelectionBottomSheet` |
| Bildirime dokununca açık pencereler önce kapanıyor; takip kabulü kabul edeni açıyor, yorum daveti yorum yazmayı açıyor | Bildirimler | Yönlendirmeler | `a20f0b63` `notificationIdentity.ts`, `notificationRouting.ts` |
| Randevu onayında telefon maskesi yeni kütüphaneyle; TR çıktısı aynı, +1 gibi kodlar düzeldi | Randevu penceresi | TC-UZMAN-013 | `ef343491` `utils/phone/phoneFormat.ts` |
| Eczane kartı düğmesinin anahtarı değişti; Türkçe yine "Ara", İngilizce "Call" | Ana sayfa | — | `453cb782` |

## 4. Kaldırılan ekranlar ve özellikler

- **Arama odağı ekranı** (`SearchFocus`, `GlobalSearchFocus`): rotalar silindi. Eski bir bildirim ya da derin bağlantı bu rotaya gitmeye çalışırsa ne olduğu denenmeli.
- **"Kullanıcılar" ve "Gönderiler" araması:** kişi ve gönderi aranamıyor. Eski parametreler "Tümü"ye düşüyor. Bu bilinçli mi, geliştiriciye sorulmalı.
- **"Son ziyaretler"** (Keşfet): kalktı.
- **Keşfet kategorileri** "Diş Hekimi", "Diyetisyen", "Psikolog", "Hemşire" ve "Ülke" başlığı kalktı.
- **Sonuçlarda teklif kartları** (her 8 satırda bir) ve "Filtreleri temizle" kalktı.
- **Liste talebinde** "Talep gönder" ve "Talep gönderildi." kalktı.

## 5. Riskli alanlar

| Alan | Neden riskli | Önerilen test |
|---|---|---|
| Canlı sunucu | Canlıda yok, testte var: `/practitioner/me/locations/{id}/main/`, `/list-sales/custom-list-quote/`, `/provider/{id}/booking/doctors/`, `/service-picker/`, `/service-picker/card/`, `/service/starter/`, `/practitioner/booking/appointments/` | Yayın öncesi ekibe sor; canlı test paketiyle "Ana lokasyon" ve klinik panosuna bak |
| Acil "En yakın" | Yeni sonuç ekranı sıralama, konum ve acil filtresini okumuyor (`results/utils/resultsParams.ts`) | TC-ACIL-009, `emergency/patient-nearest-facilities.yaml` |
| Arama | Ana yol baştan yazıldı; geri tuşu, odak ve sekme geçişleri | TC-ARAMA-011, -012 |
| Sen panosu | Yeni bölüm, takvimi olmayan hekimde hata ya da boş durum | TC-ROL-013 |
| Liste ödemesi | Gerçek para akışı; idempotency, iade | TC-LISTE-012 |
| Hedef/şehir kartları | `path` taşıyan kartlar süzgeçsiz açılıyor, şehir kartında konum etiketi "Konum" kalıyor (olası hata) | Keşfet'ten şehir ve hedef kartları |

## 6. Test planı

### 6.1 Büyüklük ve koşu planı

| | |
|---|---|
| Büyüklük | Büyük: gezinme değişti (rotalar silindi), 11 alan ve tema değişti |
| Panelin önerisi | Hepsi (bütün otomatik testler); elle bütün P0 ve P1 |
| Otomatik | 60 akış (bilinen hatalar hariç hepsi); 3 arama akışı bu pakette koşamaz, kenarda |
| Elle | 157 senaryo (P0 6+2 yeni, P1 128+8 yeni, değişikliğin üstündeki P2'ler), 2 düzeltme kontrolü, 10 yeni taslak |

### 6.2 Otomatik testler (Maestro)

- Koşulacak: bütün alanlar. Öncelik: `emergency/patient-nearest-facilities.yaml`, `home/guest-home-first-view.yaml`, `roles/you-business-patient-practitioner.yaml` (P0).
- **Bu pakette koşamaz (kenarda):** `search/explore-first-view.yaml`, `search/search-focus-preview.yaml`, `search/results-users-posts-empty.yaml`. Kullandıkları ekranlar silindi; yeni Keşfet'e göre yeniden yazılmalı.
- **Düşmesi beklenen, güncellenecek akışlar:** `profile/guest-profile-first-view.yaml`, `profile/guest-profile-actions-auth.yaml`, `profile/patient-profile-consultation-form.yaml` ("Uzmanlar"/"Kuruluşlar" sekmeleri artık "Doktorlar"/"Kurumlar"); `roles/you-business-patient-practitioner.yaml` (panoda artık "Randevular" var); `profile/settings-sections-person.yaml` (yeni "Yorum daveti" satırı).
- **Yazılacak yeni akışlar:** `search/` altına TC-ARAMA-011 (yeni arama yolu) ve TC-ARAMA-012 (sonuç ekranı); `emergency/` altına TC-ACIL-009'un sıralama kontrolü; `home/` altına TC-ANASAYFA-022; `profile/` altına TC-PROFIL-016.

### 6.3 Manuel senaryolar

Tam liste planın sayfasında. Öne çıkanlar:

| Kimlik | Başlık | Öncelik | Neden |
|---|---|---|---|
| TC-ACIL-009 | Acil "En yakın" sonuçları yakına göre ve acil filtresiyle | P0 | Yeni; olası hata |
| TC-ARAMA-011 | Ana sayfa aramasından Keşfet odağına | P0 | Yeni |
| TC-ROL-013 | Panoda "Randevular" | P1 | Yeni |
| TC-PROFIL-015/016/017 | Gün süzgeci, Yorum daveti, Ana lokasyon | P1 | Yeni |
| TC-LISTE-012 | Ödemeli özel liste talebi | P1 | Yeni; TC-LISTE-011'in yerine |
| TC-ARAMA-001…010 | Eski arama senaryoları | P1/P2 | Beklenen sonuç güncellenmeli; TC-ARAMA-009 uygulanamaz |
| TC-ANASAYFA-008/009/021 | Yakınımdakiler sekmeleri | P1/P2 | "Tümü" çipi yüzünden beklenen sonuç güncellenmeli |
| TC-ROL-003 | Sen panosu bölümleri | P1 | Bölüm tablosu güncellenmeli |
| TC-PROFIL-005 | Ayar bölümleri | P1 | "Yorum daveti" satırı eklenmeli |
| TC-LISTE-004/008/010/011 | Liste satışı | P0/P1/P2 | Beklenen sonuç güncellenmeli; 011 baştan yazılmalı |
| TC-UZMAN-001/002/004/012/015 | Profil | P1/P2 | Aramadan giriş ve randevu kartı değişti |

### 6.4 Düzeltme onayları

| Kayıt | Yeniden denenecek | Otomatik test |
|---|---|---|
| BUG-008 | Ana sayfa araması "Tümü" sekmesinde açılıyor mu? Yeni yol bunu çözmüş olabilir | TC-ARAMA-011 |
| BUG-009 | "Gönderiler" sekmesi kalktı; hata konusuz kalmış olabilir, kapatılabilir mi bak | — |

### 6.5 Yeni senaryo taslakları

| Kimlik | Başlık | Dosya |
|---|---|---|
| TC-ARAMA-011 | Ana sayfa aramasından Keşfet odağına, öneriler ve tüm sonuçlar | `search.md` |
| TC-ARAMA-012 | Yeni sonuç ekranı: sekmeler, Filtrele, Sırala, Doğrulanmış, boş sonuç | `search.md` |
| TC-ACIL-009 | Acil "En yakın" sonuçları yakına göre ve acil filtresiyle | `emergency.md` |
| TC-ANASAYFA-022 | Yakınımdakiler: "Tümü" çipi | `home.md` |
| TC-ROL-013 | Panoda "Randevular" bölümü ve ekranı | `roles-permissions.md` |
| TC-PROFIL-015 | Randevularım gün süzgeci | `profile-settings.md` |
| TC-PROFIL-016 | "Yorum daveti" ayarı | `profile-settings.md` |
| TC-PROFIL-017 | "Ana lokasyon" | `profile-settings.md` |
| TC-LISTE-012 | Ödemeli özel liste talebi | `list-sales.md` |
| TC-UZMAN-016 | Profil randevu kartında takvim | `profile.md` |

Taslaklar `docs/test-cases/` içindeki alan dosyasına "Durum: Taslak" satırıyla yazıldı; ilk koşuda gözden geçirilir.

### 6.6 Elle keşif testi

- **Arama (30 dk):** ana sayfa → Keşfet → yazma → sonuçlar → filtre/sıralama/konum/harita → geri tuşları. Türkçe "ı/İ" ile arama, çok uzun sorgu, çevrimdışı ("Bağlantı kurulamadı").
- **Panoda Randevular (20 dk):** takvimli ve takvimsiz hekim, klinik; ay değiştirme; "Takvimim".
- **Ayarlar (15 dk):** Yorum daveti sınır değerleri; Ana lokasyon ve profil şehri.

### 6.7 Gerçek cihazda

- Telefon (Samsung SM-A176U1) Play'den gelen 256 numaralı paketi çalıştırıyor. Yeni tema ve klavyeyle açılan pencereler gerçek klavyede (Samsung klavyesi) denenmeli. iOS'ta ATT izni artık ana sayfa aramasından açılmıyor (yalnız ana sayfa çipleri ve acil yolundan).

### 6.8 Sunucu ve yapılandırma hazırlığı

- Canlıda olmayan uçlar 5. bölümde. Testte hepsi var.
- `runtimeVersion` 1.6.7 değişmedi; native tarafta yalnız sürüm numaraları değişti. Bu JS değişiklikleri 1.6.7 yüklü cihazlara OTA ile gidebilir.
- Geliştirme sunucusunda (apiv3) sahte veriyle çizilen bölümler var: "Bu haftanın trend hizmetleri", "Yakında şu an açık", filtrede "Müsaitlik" ve "Konuşulan dil". Kırmızı "mock" işaretiyle görünürler; canlıda gizlidirler, hata sayılmaz.

## 7. Geliştiriciye sorular

1. "Kullanıcılar"/"Gönderiler" araması ve "Son ziyaretler" bilinçli olarak mı kaldırıldı?
2. Acil penceresinden gelen "En yakın" sonuçlarının sıralaması ve acil filtresi yeni sonuç ekranında neden okunmuyor (`routeToResultsState`)?
3. Yukarıdaki 6 uç canlıya ne zaman çıkacak? OTA planı var mı?
4. Panodaki "Randevular" bekleyen talepleri ve başkalarının 5 dakikalık tutmalarını da "dolu" sayıyor mu? Tamamen dolu doktor (`has_availability=false`) klinik panosundan düşüyor mu?
5. Sonuç ekranının başındaki "harita ve konum bu sürümde yok" yorumu eski mi? Kod ikisini de çiziyor.

## 8. Bilinmeyenler ve kapsam dışı

- Sunucu değişiklikleri, uzaktan ayarlar ve feature flag'ler mobil farktan görünmez.
- Test sunucusunda takvimi dolu hekim, iki bağlı kliniği olan hekim ve randevusu olan hasta verisi olup olmadığı bilinmiyor; bu senaryolar "test verisi" engelli.
- Play'deki 256 numaralı paket OTA kanalına bağlı (production). Açılışta daha yeni bir JS indirebilir, bu yüzden telefondaki davranış commit'ten farklı olabilir.

## 9. Koşu sonuçları (13 Kasım 2026, gece)

- **Emülatör** (`emulator-5560`, SW_QA_Redesign, Pixel 7, Android 16, Play imajı; kütüphaneden `a93674e7`): 59 akış, 33 geçti, 26 düştü. 17 düşüş ortamdan: Google'ın "Konum Doğruluğu" penceresi uygulamanın üstüne geç açılıyor (Play imajında konum doğruluğu kapalı). 3 düşüş beklenen akış eskimesi ("Uzmanlar" → "Doktorlar"). Kalan 6 akış yeniden koşuldu, 6'sı da yine düştü: `community/question-form-limits` ve `roles/identity-switch-provider` akış güncellemesi ister; `roles/you-business-patient-practitioner` beklendiği gibi yeni "Randevular" bölümünde düşüyor; `messaging/new-chat-user-search` test verisi (hekimin kullanıcı adı Hesaplar'da yok); `roles/page-application-services` bulgu adayı (ülke penceresinde arayıp "Türkiye"ye dokununca pencere kapanmıyor); `quote/places-summary-by-country` incelenmeli. Projenin emülatörü MF_QA_Pixel ikinci bir emülatör açıkken açılışta çöküyor.
- **Telefon** (Samsung SM-A176U1, Play 256): gece yapılan deneme cihaz yüzünden geçersiz (Artemis yardımcısının erişilebilirlik servisi bildirim panelini açıyordu, sonra ekran şifreli kilide düştü). Servis kapatılıp telefon açık bırakıldıktan sonra 13 Kasım 09:40'ta yeniden koşuldu: 24 akıştan 11'i geçti, 13'ü düştü ve yeni uygulama hatası çıkmadı. 2 düşüş test hesabından (kurum yöneticisinin şifresi kabul edilmiyor, emülatörde de aynı), 1 düşüş anlık sunucu kesintisinden ("Sunucuya ulaşılamıyor"). 6 akış güncelleme istiyor: acil satır biçimi, "Uzmanlar" (2), "Randevularım", "Sana özel", uzayan profil listesi. 4 akış incelenmeli: `roles/you-business-patient-practitioner`, `roles/page-application-services`, `quote/contact-step-validation`, `quote/places-summary-by-country`.
- **Elle (telefon):** BUG-019 doğrulandı (acil "en yakın" sonuçları "Önerilen" ve bütün ülkeden açılıyor); BUG-020 bulundu (takvimsiz hekimin panosunda "Randevular · Yüklenemedi"); yeni arama yolu, sıralama penceresi, "Yorum daveti" doğrulamaları ve Topluluk sekmesi geçti; BUG-014 ve BUG-018 hâlâ var.
- **PDF rapor:** `reports/manual/2026-11-13-test-raporu/MF-256_DC-21_test-raporu.pdf` (ekran görüntüleri ve videolar; DC 1.0.2 (21) testleri dahil).
