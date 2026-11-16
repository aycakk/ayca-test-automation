# Hasta: bilgileri düzenleme, iletişim rolü ve hasta notları

Kimlik öneki: `TC-DC-HASTA`. Hasta Profili'nden açılan "Hasta Bilgileri" düzenleme formu (ad, soyad, telefon, "Telefon kime ait", e-posta, doğum tarihi, cinsiyet, kısa not), aynı numarayla ikinci hasta kartı kuralı ve Hasta Profili'ndeki "Notlar" kartında not ekleme ve silme.

Senaryolar dc-mobile `origin/dev` `e12b821` (12 Kasım 2026) kodundan yazıldı: `src/app/(app)/patients/[id]/index.tsx` (Hasta Profili), `src/app/(app)/patients/[id]/edit.tsx` (Hasta Bilgileri), `src/features/patients/sections/patient-form-fields.tsx`, `src/features/patients/form.ts` (doğrulama), `src/features/patients/phone.ts`, `src/features/patients/model.ts`, `src/features/patients/queries.ts`, `src/features/patients/sections/patient-notes-card.tsx`, `src/features/patients/sections/patient-note-sheet.tsx`, `src/api/errors.ts`. Tırnak içindeki metinler `src/i18n/locales/tr.json`'dan (`patientForm`, `patientProfile`, `patientNotes`, `notes.errors`). Kabul ölçütleri Linear DOC-879 ve DOC-880'den. Geliştiricinin akışları: `.maestro/flows/patient-edit.yaml`, `.maestro/flows/patient-notes.yaml`.

## Güvenlik kuralı

- Yalnız adı `QA-TEST` ile başlayan test hastaları kullanılır. Gerçek hastanın kartı açılmaz, düzenlenmez.
- Bu dosyadaki işlemler hastaya mesaj göndermez. Yine de test hastalarının telefonu ve e-postası testi yapan kişiye aittir; gerçek kişinin numarası yazılmaz.
- Senaryonun değiştirdiği her alan sonunda eski değerine döner; eklenen not silinir. Hasta kartı API'de silinemez, yeni kart açılmaz.
- Şifre, token ve hesap bilgisi senaryoya, rapora ve sohbete yazılmaz.

## Senaryo listesi

| Kimlik | Başlık | Linear | Öncelik | Otomasyon |
|---|---|---|---|---|
| TC-DC-HASTA-001 | "Bilgileri düzenle": form kayıtlı bilgilerle açılır | DOC-879 | P1 | yazılabilir |
| TC-DC-HASTA-002 | Alanları değiştirip kaydetmek: profil güncellenir | DOC-879 | P1 | yazılabilir |
| TC-DC-HASTA-003 | "Telefon kime ait" Yakını ve Aracı: profilde görünür | DOC-879 | P1 | kısmen |
| TC-DC-HASTA-004 | Doğrulama: zorunlu alanlar, telefon, e-posta, doğum tarihi | DOC-879 | P1 | yazılabilir |
| TC-DC-HASTA-005 | Aynı numarayla ikinci hasta kartı: sunucunun nedeni alanın altında | DOC-879 | P1 | yazılabilir |
| TC-DC-HASTA-006 | Yakını ya da Aracı kartı aynı numarayı kullanabilir | DOC-879 | P1 | yazılabilir |
| TC-DC-HASTA-007 | Kaydetmeden çıkmak: değişiklik kaydedilmez | DOC-879 | P2 | yazılabilir |
| TC-DC-HASTA-008 | Bağlantı yokken kaydetmek: hata, form yerinde | DOC-879 | P2 | yazılabilir |
| TC-DC-HASTA-009 | Not ekle: başlık, metin ve renk; notu açma ve silme | DOC-880 | P1 | kısmen |
| TC-DC-HASTA-010 | Başlıksız not ve boş metin | DOC-880 | P2 | yazılabilir |
| TC-DC-HASTA-011 | Silme sorusunda "Vazgeç" ve notu "Kapat"la kapatma | DOC-880 | P2 | yazılabilir |
| TC-DC-HASTA-012 | Bağlantı yokken not kaydetmek: hata, yazılan kaybolmaz | DOC-880 | P1 | yazılabilir |
| TC-DC-HASTA-013 | Bağlantı yokken not silmek: hata, not listede kalır | DOC-880 | P2 | yazılabilir |

**Ortak ön koşullar**
- Paket: Google Play'deki 1.0.2 (21), Android emülatöründe, Türkçe arayüz. API: `apiv3.doctorcalendar.com`. Hekim hesabıyla giriş yapılmış (hesap panelin Hesaplar sayfasından).
- testID'ler `e12b821` kodunda var. Play paketi 1.0.2 (21)'in bu commit'i, hasta düzenlemeyi ve notları içerip içermediği (doğrulanmalı). `.maestro/subflows/login.yaml` geliştirme paketinin `dev-login` bağlantısını kullanır; Play paketinde çalışmaz, giriş arayüzden yapılır.
- Hasta Profili bağlantıyla açılabilir: `doctorcalendar://patients/<hasta-id>`. Düzenleme formu profilin üstündeki "Bilgileri düzenle" bağlantısıyla (`patient-profile-card-link`) ya da `doctorcalendar://patients/<hasta-id>/edit` ile açılır.
- Test hastaları: `QA-TEST Ayşe Deneme` (rol "Kendisi", telefon A), `QA-TEST Ali Deneme` (rol "Kendisi", telefon B). A ve B testi yapan kişinin iki farklı numarasıdır (ya da ekibin test numaraları). Türkiye kodlu (+90) numara 10 hanedir.
- Çevrimdışı adımlarda emülatör uçak moduna alınır (Maestro `setAirplaneMode`).

### TC-DC-HASTA-001 · "Bilgileri düzenle": form kayıtlı bilgilerle açılır

- **Linear:** `DOC-879`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `QA-TEST Ayşe Deneme`: e-posta, doğum tarihi (12.04.1990), cinsiyet "Kadın" ve kısa not dolu.
- **Teknik:** Ekran denetimi.
- **Otomasyon:** Yazılabilir: yalnız okur. Seçiciler: `openLink: doctorcalendar://patients/<hasta-id>`, `id: patient-profile-card-link`, `id: patient-edit-screen`, `id: patient-edit-first-name`, `id: patient-edit-last-name`, `id: patient-edit-phone`, `id: patient-edit-phone-code`, `id: patient-edit-contact-role`, `id: patient-edit-email`, `id: patient-edit-birth-date`, `id: patient-edit-gender`, `id: patient-edit-note`, `id: patient-edit-footer-primary`, `id: patient-edit-footer-secondary`.

**Adımlar**
1. Hasta Profili'ni aç; üstteki karta bak.
2. "Bilgileri düzenle"ye dokun.
3. Formdaki alanlara yukarıdan aşağı bak.

**Beklenen sonuç**
- 1: Kartta hastanın adı ve altında "Bilgileri düzenle" bağlantısı var.
- 2: "Hasta Bilgileri" başlıklı form açılır. Yüklenirken gölge görünebilir.
- 3: "Temel bilgiler": "Ad" "QA-TEST", "Soyad" "Ayşe Deneme" (ad soyada bölünmesi doğrulanmalı), "Telefon" ülke kodu "+90" ve numara, "Telefon kime ait" ("Kendisi" seçili) ve altında "Telefon hastanın bir yakınına ya da aracıya aitse aynı numarayla başka bir kart da açılabilir; hassas randevuların mesajları bu numaraya gitmez.", "E-posta (isteğe bağlı)". "Ek bilgiler (isteğe bağlı)": "Doğum tarihi" "12.04.1990", "Cinsiyet" "Kadın", "Kısa not". Alt çubukta "Vazgeç" ve "Kaydet". Linear'ın istediği "ilçe" alanı yoktur. Olası hata: formda ilçe alanı yok, API alanı (`district`) kullanılmıyor (`src/features/patients/sections/patient-form-fields.tsx`, `src/app/(app)/patients/[id]/edit.tsx:98-106`).

### TC-DC-HASTA-002 · Alanları değiştirip kaydetmek: profil güncellenir

- **Linear:** `DOC-879`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `QA-TEST Ayşe Deneme`; eski değerler not edilir (geri almak için). Testi yapan kişinin ikinci e-posta adresi.
- **Teknik:** Durum geçişi: kayıtlı → değişti → kaydedildi → geri alındı; denklik sınıfı: isteğe bağlı alanı boşaltmak.
- **Otomasyon:** Yazılabilir: kendi test hastasını yazar, sonunda geri alır. Seçiciler: `openLink: doctorcalendar://patients/<hasta-id>/edit`, `id: patient-edit-last-name`, `id: patient-edit-email`, `id: patient-edit-birth-date`, `id: patient-edit-gender`, `id: patient-edit-gender-sheet-option-male`, `id: patient-edit-note`, `id: patient-edit-footer-primary`, `id: patient-profile-card`, `id: patient-profile-identity`.

**Adımlar**
1. Formu aç. "Soyad"ı "Ayşe Düzenli", e-postayı ikinci adres, doğum tarihini "01.01.1985" yap; "Cinsiyet"e dokunup "Erkek"i seç; "Kısa not"u sil.
2. "Kaydet"e dokun.
3. Profilde ada ve "İletişim"e bak; formu yeniden aç.
4. Geri al: eski soyadı, e-postayı, doğum tarihini, cinsiyeti ve notu gir, kaydet.

**Beklenen sonuç**
- 1: Doğum tarihi yazarken noktalar kendiliğinden eklenir ("GG.AA.YYYY"). Cinsiyet seçenekleri "Kadın", "Erkek", "Belirtmek istemiyor"; seçince pencere kapanır.
- 2: "Kaydet"te yükleme görünür, profile dönülür.
- 3: Profilde ad "QA-TEST Ayşe Düzenli" olur. Formda yeni değerler gelir; "Kısa not" boştur (boşaltılan alan gerçekten silinir). Telefon değişmediği için sunucuya gönderilmez.
- 4: Eski bilgiler geri gelir.

### TC-DC-HASTA-003 · "Telefon kime ait" Yakını ve Aracı: profilde görünür

- **Linear:** `DOC-879`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `QA-TEST Ayşe Deneme`, rol "Kendisi".
- **Teknik:** Durum geçişi: Kendisi → Yakını → Aracı → Kendisi.
- **Otomasyon:** Kısmen: `.maestro/flows/patient-edit.yaml` (1–2 ve 4; geliştirme paketi girişiyle). 3 yazılabilir. Seçiciler: `openLink: doctorcalendar://patients/<hasta-id>`, `id: patient-profile-card-link`, `id: patient-edit-contact-role-option-relative`, `id: patient-edit-contact-role-option-intermediary`, `id: patient-edit-contact-role-option-patient`, `id: patient-edit-footer-primary`, `id: patient-profile-identity`, `text: ".*Yakını.*"`.

**Adımlar**
1. Formda "Telefon kime ait"te "Yakını"yı seç, "Kaydet"e dokun.
2. Profilde "İletişim"e bak.
3. Formu yeniden aç, "Aracı"yı seç ve kaydet; "İletişim"e bak.
4. Geri al: "Kendisi"yi seç ve kaydet; "İletişim"e bak.

**Beklenen sonuç**
- 1: Profile dönülür.
- 2: "İletişim"de telefon ve yanında "· Yakını" yazar.
- 3: "· Aracı" yazar; form yeniden açıldığında "Aracı" seçilidir.
- 4: Telefonun yanında rol yazmaz.

### TC-DC-HASTA-004 · Doğrulama: zorunlu alanlar, telefon, e-posta, doğum tarihi

- **Linear:** `DOC-879`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `QA-TEST Ayşe Deneme`, ülke kodu +90.
- **Teknik:** Sınır değer analizi: telefon 9 / 10 / 11 hane, doğum tarihi bugün / yarın; denklik sınıfları: geçersiz e-posta, var olmayan tarih.
- **Otomasyon:** Yazılabilir: geçersiz form sunucuya gitmez; son adım vazgeçer. Seçiciler: `openLink: doctorcalendar://patients/<hasta-id>/edit`, `id: patient-edit-first-name`, `id: patient-edit-last-name`, `id: patient-edit-phone`, `id: patient-edit-phone-error`, `id: patient-edit-email-error`, `id: patient-edit-birth-date-error`, `id: patient-edit-footer-primary` (`enabled: false`), `id: patient-edit-footer-secondary`.

**Adımlar**
1. "Ad"ı sil; "Kaydet"e bak. Adı geri yaz. Aynısını "Soyad" için yap.
2. Telefonu sil; "Kaydet"e bak.
3. Telefona 9 hane yaz, "Kaydet"e dokun. Sonra 11. haneyi yazmayı dene.
4. Telefonu doğru gir; e-postaya "qa-test" yaz, "Kaydet"e dokun.
5. E-postayı düzelt; doğum tarihine "31.02.1990" yaz, "Kaydet"e dokun.
6. Doğum tarihine yarının tarihini yaz, "Kaydet"e dokun. Sonra bugünün tarihini dene.
7. Doğum tarihini boşalt; hatalı bir alanı düzeltince o alanın hatasına bak.
8. "Vazgeç"e dokun.

**Beklenen sonuç**
- 1: Ad ya da soyad boşken "Kaydet" pasiftir.
- 2: Telefon boşken "Kaydet" pasiftir.
- 3: Telefonun altında "Geçerli bir telefon numarası gir" yazar, kayıt olmaz. +90'da 10'dan fazla hane yazılamaz.
- 4: E-postanın altında "Geçerli bir e-posta gir" yazar.
- 5: Doğum tarihinin altında "GG.AA.YYYY biçiminde geçerli bir tarih gir" yazar.
- 6: Gelecek tarih için aynı hata çıkar; bugünün tarihi kabul edilir.
- 7: Boş doğum tarihi geçerlidir. Bir alan değişince yalnız o alanın hatası kalkar.
- 8: Profile dönülür; hiçbir değişiklik kaydedilmemiştir.

### TC-DC-HASTA-005 · Aynı numarayla ikinci hasta kartı: sunucunun nedeni alanın altında

- **Linear:** `DOC-879`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `QA-TEST Ayşe Deneme` (telefon A, rol "Kendisi") ve `QA-TEST Ali Deneme` (telefon B, rol "Kendisi").
- **Teknik:** Karar tablosu: numara başka hasta kartında × rol "Kendisi" → 409.
- **Otomasyon:** Yazılabilir: sunucu reddeder, bir şey yazılmaz. Seçiciler: `openLink: doctorcalendar://patients/<ali-id>/edit`, `id: patient-edit-phone`, `id: patient-edit-footer-primary`, `id: patient-edit-phone-error`, `id: patient-edit-screen`.

**Adımlar**
1. `QA-TEST Ali Deneme`'nin formunu aç. Telefonu A yap ("Telefon kime ait" "Kendisi" kalsın); "Kaydet"e dokun.
2. Hatayı okuduktan sonra telefon alanına bir hane ekleyip sil.
3. "Vazgeç"e dokun; Ali'nin profilinde telefona bak.

**Beklenen sonuç**
- 1: Form kapanmaz. Telefon alanının altında sunucunun nedeni kırmızıyla yazar (metin doğrulanmalı; numaranın başka bir hasta kartında kayıtlı olduğunu söylemeli). Ayrı bir uyarı penceresi çıkmaz.
- 2: Alan değişince hata kalkar.
- 3: Ali'nin telefonu B olarak kalır.

### TC-DC-HASTA-006 · Yakını ya da Aracı kartı aynı numarayı kullanabilir

- **Linear:** `DOC-879`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** TC-DC-HASTA-005'teki iki hasta.
- **Teknik:** Karar tablosu: aynı numara × rol Yakını / Aracı / Kendisi.
- **Otomasyon:** Yazılabilir: sonunda geri alınır. Seçiciler: `openLink: doctorcalendar://patients/<ali-id>/edit`, `id: patient-edit-phone`, `id: patient-edit-contact-role-option-relative`, `id: patient-edit-contact-role-option-intermediary`, `id: patient-edit-contact-role-option-patient`, `id: patient-edit-footer-primary`, `id: patient-edit-phone-error`, `id: patient-profile-identity`.

**Adımlar**
1. Ali'nin formunda telefonu A yap, "Telefon kime ait"te "Yakını"yı seç, "Kaydet"e dokun.
2. Profilde "İletişim"e bak.
3. Formu yeniden aç, "Aracı"yı seç ve kaydet.
4. Formu yeniden aç, telefona dokunmadan "Kendisi"yi seç ve kaydet.
5. Geri al: Ali'nin telefonunu B, rolünü "Kendisi" yap ve kaydet.

**Beklenen sonuç**
- 1: Kayıt olur, profile dönülür.
- 2: "İletişim"de telefon A ve "· Yakını" yazar.
- 3: Kayıt olur; "· Aracı" yazar.
- 4: Telefon A başka bir hasta kartında olduğu için kayıt reddedilmeli ve neden telefon alanının altında görünmelidir (doğrulanmalı: uygulama numara değişmediği için telefonu göndermiyor; sunucu yalnız rol değişince kontrol ediyor mu).
- 5: Ali'nin telefonu B, rolü "Kendisi" olur.

### TC-DC-HASTA-007 · Kaydetmeden çıkmak: değişiklik kaydedilmez

- **Linear:** `DOC-879`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `QA-TEST Ayşe Deneme`.
- **Teknik:** Durum geçişi: değişti → vazgeç / geri.
- **Otomasyon:** Yazılabilir: yazmaz. Seçiciler: `openLink: doctorcalendar://patients/<hasta-id>/edit`, `id: patient-edit-first-name`, `id: patient-edit-contact-role-option-intermediary`, `id: patient-edit-footer-secondary`, `id: patient-edit-screen-header-back`, `id: patient-profile-identity`.

**Adımlar**
1. Formda adı "QA-TEST Vazgeç", rolü "Aracı" yap; "Vazgeç"e dokun.
2. Formu yeniden aç; aynı değişiklikleri yap ve üstteki "Geri"ye (ya da Android geri tuşuna) dokun.
3. Formu yeniden aç.

**Beklenen sonuç**
- 1: Soru sorulmadan profile dönülür; ad ve rol değişmemiştir.
- 2: Aynı sonuç.
- 3: Form kayıtlı bilgilerle açılır.

### TC-DC-HASTA-008 · Bağlantı yokken kaydetmek: hata, form yerinde

- **Linear:** `DOC-879`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `QA-TEST Ayşe Deneme`.
- **Teknik:** Denklik sınıfı: istek sunucuya ulaşmıyor.
- **Otomasyon:** Yazılabilir: sonunda geri alınır. Seçiciler: `openLink: doctorcalendar://patients/<hasta-id>/edit`, `setAirplaneMode`, `id: patient-edit-note`, `id: patient-edit-footer-primary`, `text: "İnternet bağlantınızı kontrol edin."`.

**Adımlar**
1. Formu aç; cihazı uçak moduna al. "Kısa not"a "QA-TEST çevrimdışı" yaz, "Kaydet"e dokun.
2. Uyarıyı kapat; uçak modunu kapat, "Kaydet"e yeniden dokun.
3. Geri al: notu eski hâline getir.

**Beklenen sonuç**
- 1: "Bir sorun oluştu" uyarısında "İnternet bağlantınızı kontrol edin." yazar. Form açık, yazılan not yerinde kalır. Değişiklik kuyruğa alınmaz.
- 2: Kayıt olur, profile dönülür.
- 3: Not eski hâline döner.

### TC-DC-HASTA-009 · Not ekle: başlık, metin ve renk; notu açma ve silme

- **Linear:** `DOC-880`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `QA-TEST Ayşe Deneme`; notu yok ya da birkaç notu var.
- **Teknik:** Durum geçişi: not yok → eklendi → açıldı → silindi.
- **Otomasyon:** Kısmen: `.maestro/flows/patient-notes.yaml` (2–3, 5–6; geliştirme paketi girişiyle). 1 ve 4 yazılabilir. Seçiciler: `openLink: doctorcalendar://patients/<hasta-id>`, `id: patient-profile-notes`, `id: patient-profile-notes-empty`, `id: patient-profile-notes-add`, `id: patient-profile-notes-sheet-title`, `id: patient-profile-notes-sheet-body`, `id: patient-profile-notes-sheet-color-green`, `id: patient-profile-notes-sheet-save`, `id: patient-profile-notes-item-<not-id>`, `text: "QA-TEST kontrol notu"`, `text: "Sil"`.

**Adımlar**
1. Hasta Profili'nde aşağı inip "Notlar" kartına bak.
2. "Not ekle"ye dokun; açılan pencereye bak.
3. "Başlık (isteğe bağlı)"a "QA-TEST kontrol notu", "Not"a "QA-TEST not metni" yaz; yeşil rengi seç; "Kaydet"e dokun.
4. Listedeki yeni nota dokun.
5. "Sil"e dokun; sorudaki "Sil"e dokun.
6. Listeye bak.

**Beklenen sonuç**
- 1: "Notlar" başlığı, varsa notlar (en yenisi üstte), not yoksa "Bu hasta için henüz not yok." ve "Not ekle" düğmesi var.
- 2: Alttan "Not ekle" penceresi açılır: "Başlık (isteğe bağlı)" ("Örn. Kontrol notu"), "Not" ("Hasta hakkında not yazın"), "Vurgu rengi" altında dört renk (kırmızı, çivit, mavi, yeşil; kırmızı seçili), "Kaydet".
- 3: Pencere kapanır; not listenin en üstünde "QA-TEST kontrol notu" başlığı, metni ve yeşil vurguyla görünür. Varsa "Bu hasta için henüz not yok." kalkar.
- 4: Uyarı penceresinde başlık "QA-TEST kontrol notu"; metin, altında yazan kişi ve tarih (ör. "Dr. … · 13 Kasım 2026"). Seçenekler "Kapat" ve "Sil".
- 5: "Not silinsin mi?" sorusu ve "Bu not kalıcı olarak silinir." çıkar; seçenekler "Vazgeç" ve "Sil". "Sil"den sonra not listeden kalkar.
- 6: Liste eski hâlindedir.

### TC-DC-HASTA-010 · Başlıksız not ve boş metin

- **Linear:** `DOC-880`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `QA-TEST Ayşe Deneme`.
- **Teknik:** Denklik sınıfları: başlık boş, metin boş, metin yalnız boşluk; sınır değer: başlık 200 / 201 karakter.
- **Otomasyon:** Yazılabilir: eklenen not sonunda silinir. Seçiciler: `id: patient-profile-notes-add`, `id: patient-profile-notes-sheet-title`, `id: patient-profile-notes-sheet-body`, `id: patient-profile-notes-sheet-body-error`, `id: patient-profile-notes-sheet-save`, `id: patient-profile-notes-item-<not-id>`.

**Adımlar**
1. "Not ekle"yi aç; hiçbir şey yazmadan "Kaydet"e dokun.
2. "Not"a yalnız boşluk yaz, "Kaydet"e dokun.
3. "Not"a "QA-TEST başlıksız" yaz (hata kalkıyor mu bak); "Başlık"a 201 karakter yapıştır, sonra başlığı tamamen sil; renk seçmeden "Kaydet"e dokun.
4. Listedeki nota bak.
5. Pencereyi kapatıp "Not ekle"yi yeniden aç.
6. Geri al: "QA-TEST başlıksız" notunu sil.

**Beklenen sonuç**
- 1: "Not" alanının altında "Not içeriği zorunlu" yazar; kayıt olmaz, pencere açık kalır.
- 2: Aynı hata.
- 3: Yazmaya başlayınca hata kalkar. Başlık en çok 200 karakter alır. Başlıksız kayıt olur.
- 4: Not "Not" başlığıyla ve kırmızı vurguyla görünür.
- 5: Pencere boş açılır (önceki yazılanlar kalmaz), kırmızı seçilidir.
- 6: Not silinir.

### TC-DC-HASTA-011 · Silme sorusunda "Vazgeç" ve notu "Kapat"la kapatma

- **Linear:** `DOC-880`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `QA-TEST Ayşe Deneme`'nin "QA-TEST kalacak not" başlıklı bir notu (senaryo başında eklenir).
- **Teknik:** Durum geçişi: açık → kapat / sil → vazgeç.
- **Otomasyon:** Yazılabilir: sonunda not silinir. Seçiciler: `text: "QA-TEST kalacak not"`, `text: "Kapat"`, `text: "Sil"`, `text: "Vazgeç"`.

**Adımlar**
1. Nota dokun; "Kapat"a dokun.
2. Nota yeniden dokun; "Sil"e, sonra sorudaki "Vazgeç"e dokun.
3. Profilden çıkıp yeniden gir.
4. Geri al: notu sil.

**Beklenen sonuç**
- 1: Pencere kapanır; not listede kalır.
- 2: Soru kapanır; not listede kalır.
- 3: Not hâlâ listededir (sunucudan silinmemiştir).
- 4: Not silinir.

### TC-DC-HASTA-012 · Bağlantı yokken not kaydetmek: hata, yazılan kaybolmaz

- **Linear:** `DOC-880`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `QA-TEST Ayşe Deneme`.
- **Teknik:** Denklik sınıfı: istek sunucuya ulaşmıyor; durum geçişi: hata → bağlantı geldi → kaydedildi.
- **Otomasyon:** Yazılabilir: sonunda not silinir. Seçiciler: `openLink: doctorcalendar://patients/<hasta-id>`, `setAirplaneMode`, `id: patient-profile-notes-add`, `id: patient-profile-notes-sheet-title`, `id: patient-profile-notes-sheet-body`, `id: patient-profile-notes-sheet-save`, `text: "İnternet bağlantınızı kontrol edin."`.

**Adımlar**
1. Profili aç; "Not ekle"ye dokun. Cihazı uçak moduna al.
2. Başlığa "QA-TEST çevrimdışı", metne "QA-TEST çevrimdışı metin" yaz, "Kaydet"e dokun.
3. Uyarıyı kapat; pencereye bak.
4. Uçak modunu kapat; "Kaydet"e yeniden dokun.
5. Geri al: notu sil.

**Beklenen sonuç**
- 2: "Bir sorun oluştu" uyarısında "İnternet bağlantınızı kontrol edin." yazar.
- 3: Pencere açık kalır; başlık, metin ve renk yerindedir. Listeye not eklenmemiştir.
- 4: Kayıt olur, pencere kapanır, not listenin üstünde görünür (bir kez; çift kayıt yok).
- 5: Not silinir.

### TC-DC-HASTA-013 · Bağlantı yokken not silmek: hata, not listede kalır

- **Linear:** `DOC-880`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `QA-TEST Ayşe Deneme`'nin "QA-TEST silinecek" başlıklı bir notu.
- **Teknik:** Denklik sınıfı: silme isteği sunucuya ulaşmıyor.
- **Otomasyon:** Yazılabilir: sonunda not silinir. Seçiciler: `setAirplaneMode`, `text: "QA-TEST silinecek"`, `text: "Sil"`, `text: "İnternet bağlantınızı kontrol edin."`.

**Adımlar**
1. Profili aç; cihazı uçak moduna al.
2. Nota dokun, "Sil"e ve sorudaki "Sil"e dokun.
3. Uyarıyı kapat; listeye bak.
4. Uçak modunu kapat; notu yeniden sil.

**Beklenen sonuç**
- 2: "Bir sorun oluştu" uyarısında "İnternet bağlantınızı kontrol edin." yazar.
- 3: Not listede kalır.
- 4: Not silinir.
