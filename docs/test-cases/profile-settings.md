# Profil düzenleme, ayarlar ve hesap silme

Kimlik öneki: `TC-PROFIL`. Sen panosu (hasta), Ayarlar menüsü ve bölümleri, profil fotoğrafı ve profil alanları, e-posta, telefon ve şifre değiştirme, uygulama dili, saat dilimi ve bildirim tercihleri, engellenen kullanıcılar, bağlı hesaplar, destek talepleri, hesap silme ve engelleri. Çıkış: TC-GIRIS-013. Okuma kuralları: `README.md`.

**Ortak ön koşullar**
- Test ortamı (apiv3). Giriş: Sen → başlıktaki ayar simgesi → "Ayarlar".
- Ortak kayıt davranışı: "Kaydet" → "Güncellendi" / "Değişiklikleriniz kaydedildi." ve önceki ekrana dönüş; hata sayfa içinde sunucunun ilk alan hatasıyla, yoksa "Bir şeyler ters gitti. Lütfen tekrar deneyin."
- Dili, e-postayı ya da şifreyi değiştiren senaryolar ortak test hesaplarında koşulursa sonunda eski değerine döndürülür (otomatik testler hesap dilinin Türkçe olmasına dayanıyor). Mümkünse tek kullanımlık hesap kullanılır.
- **Hesap silme yalnız o test için açılmış tek kullanımlık hesapla yapılır;** ortak rol hesapları asla silinmez.

## Senaryo listesi

| Kimlik | Başlık | Öncelik | Otomasyon |
|---|---|---|---|
| TC-PROFIL-001 | Sen panosu (hasta) | P1 | kısmen otomatik; kalanı yazılabilir |
| TC-PROFIL-002 | Ayarlar menüsü kimliğe göre | P1 | kısmen otomatik; kalanı yazılabilir |
| TC-PROFIL-003 | Profil fotoğrafı | P1 | engelli: onay gerekli |
| TC-PROFIL-004 | Ad, kullanıcı adı, biyografi ve cinsiyet | P1 | yazılabilir |
| TC-PROFIL-005 | E-posta değiştirme | P1 | engelli: e-posta kodu, erişilebilirlik düzeltmesi |
| TC-PROFIL-006 | Telefon değiştirme ve doğrulama | P2 | engelli: gerçek cihaz, erişilebilirlik düzeltmesi |
| TC-PROFIL-007 | Şifre değiştirme | P1 | engelli: test hesabı |
| TC-PROFIL-008 | Şifre oluşturma (şifresiz hesap) | P2 | engelli: test hesabı |
| TC-PROFIL-009 | Uygulama dili | P1 | yazılabilir |
| TC-PROFIL-010 | Saat dilimi ve bildirim tercihleri | P2 | yazılabilir |
| TC-PROFIL-011 | Engellenen kullanıcılar | P1 | engelli: erişilebilirlik düzeltmesi, onay gerekli |
| TC-PROFIL-012 | Bağlı hesaplar (Google, Apple) | P2 | engelli: test hesabı, gerçek cihaz |
| TC-PROFIL-013 | Destek talebi ve yazışma | P1 | engelli: onay gerekli, test verisi |
| TC-PROFIL-014 | Hesap silme (aboneliksiz hesap) | P0 | engelli: test hesabı, e-posta kodu |
| TC-PROFIL-015 | Hesap silme engelleri | P1 | engelli: test verisi, test hesabı |
| TC-PROFIL-016 | İncelemedeki hesapta kilitli alanlar | P2 | engelli: test verisi |

---

### TC-PROFIL-001 · Sen panosu (hasta)

- **Öncelik:** P1 · **Rol:** Hasta · **İlgili risk:** #13
- **Ön koşul ve test verisi:** Profili %100 olmayan bir hasta hesabı (ör. fotoğrafı yok); hiç ilacı, konsültasyonu ve randevusu olmayan ikinci bir hesap.
- **Teknik:** Denklik sınıfları: dolu ve boş bölümler.
- **Otomasyon:** Kısmen: `maestro/flows/account/patient-you-panel.yaml` (1 ve 4, boş hesapla). Kalanı yazılabilir (2–3).

**Adımlar**
1. Sen sekmesini aç; yukarıdan aşağı oku.
2. "Profilini tamamla" kartına dokun.
3. "Sağlığım" ve "Gönderilerim" kısayollarına dokun.
4. Boş hesapla Sen'i aç; aşağı çekerek yenile.

**Beklenen sonuç**
- 1: Başlıkta kimlik menüsü ("Ana" rozeti), "Profesyonel profil ekle" ve ayar simgesi; "Profilini tamamla" ve "%{{percent}}"; "Sağlığım", "Gönderilerim"; "Profil önizlemesini gör"; "Konsültasyonlar" ("Tümünü gör"), "İlaçlar", "Randevular".
- 2: İlk eksik alanın düzenleme ekranı açılır.
- 3: İlgili ekranlar açılır.
- 4: "Henüz konsültasyon yok" / "Bir doktordan onay aldığında burada görünecek."; "Henüz ilaç eklenmedi" / "Hatırlatma almak için düzenli ilaçlarını ekle." ve "İlaç ekle"; "Yaklaşan randevu yok" / "Randevu aldığında burada listelenecek." Randevular hep boştur (sunucuda randevu ucu yok).
- Profil %100 ise tamamlama kartı görünmez.

### TC-PROFIL-002 · Ayarlar menüsü kimliğe göre

- **Öncelik:** P1 · **Rol:** Hasta; hekim; kurum yöneticisi · **İlgili risk:** #13, #4
- **Ön koşul ve test verisi:** Üç rol hesabı.
- **Teknik:** Karar tablosu: kimlik × Ayarlar bölümleri.
- **Otomasyon:** Kısmen: `maestro/flows/account/patient-settings.yaml` (hasta satırı), `maestro/flows/roles/practitioner-business-menu.yaml` (hekimin menüsü). Kalanı yazılabilir (kurum satırı, kurum yöneticisi hesabıyla).

**Adımlar**
Her kimlikle Ayarlar'ı aç, bölümleri ve her bölümün satırlarını oku.

| Kimlik | Beklenen bölümler |
|---|---|
| Hasta | "Hesap bilgileri", "Bilgilerim", "Uygulama ayarları", "Çıkış yap" |
| Hekim | "Hesap bilgileri", "Bilgilerim", "Profesyonel bilgiler", "Uygulama ayarları", "Çıkış yap" |
| Kurum | "Hesap bilgileri", "İşletme bilgileri", "İşletme detayları", "Uygulama ayarları", "Çıkış yap" |

**Beklenen sonuç**
- Tablodaki gibi; "Çıkış yap" kırmızı.
- "Hesap bilgileri": E-posta, Telefon numarası, Kullanıcı adı (kurumda yok), Konum, Şifre (yalnız şifre varsa), bağlı sosyal hesaplar, "Engellenen kullanıcılar" ("{{count}} kullanıcı"), "Hesabı sil" (kırmızı).
- "Bilgilerim": "Profil fotoğrafı" ve "Değiştir", Ad soyad, Biyografi (yalnız hekim), Cinsiyet.
- "Uygulama ayarları": Bildirimler, "Konum ve saat dilimi", "Uygulama dili", Destek, uygulama güncellemesi.
- Kurum kimliğinde "Hesabı sil" hem "Hesap bilgileri"nde hem "İşletme bilgileri"nde var; ikisi de kişisel hesabı siler (bilinen davranış, ürün sorusu).

### TC-PROFIL-003 · Profil fotoğrafı

- **Öncelik:** P1 · **Rol:** Hasta; kurum yöneticisi · **İlgili risk:** #13
- **Ön koşul ve test verisi:** Galeride bir fotoğraf; kurum için logo olacak bir görsel.
- **Teknik:** Denklik sınıfları: kişisel ve kurum profili; seçim tamamlandı ve vazgeçildi.
- **Otomasyon:** Engelli. Engel: onay gerekli (yeni fotoğraf ve kurum logosu herkese görünür, fotoğrafsız hâle dönülemeyebilir).

**Adımlar**
1. "Bilgilerim" → "Değiştir" → galeriden fotoğraf seç → kırp → onayla.
2. Profiline ve Ana Sayfa kimlik çipine bak.
3. Tekrar "Değiştir" → seçicide vazgeç.
4. Kurum kimliğinde aynısını yap.

**Beklenen sonuç**
- 1: "Güncellendi" / "Değişiklikleriniz kaydedildi." (kare kırpma).
- 2: Yeni fotoğraf görünür.
- 3: Hiçbir mesaj çıkmaz, fotoğraf değişmez.
- 4: Kurum profilinin görseli değişir.
- Yükleme başarısız olursa "Yükleme başarısız oldu" ve sunucunun metni ya da "Lütfen daha sonra tekrar deneyin."

### TC-PROFIL-004 · Ad, kullanıcı adı, biyografi ve cinsiyet

- **Öncelik:** P1 · **Rol:** Hasta; hekim · **İlgili risk:** #13
- **Ön koşul ve test verisi:** Tek kullanımlık hasta hesabı; hekim hesabı (biyografi). 2000 ve 2001 karakterlik metin.
- **Teknik:** Sınır değer analizi (biyografi 2000) ve denklik sınıfları (kayıt ekranının kurallarına göre geçerli ve geçersiz değerler).
- **Otomasyon:** Yazılabilir: hasta hesabıyla, biyografi satırları hekim hesabıyla; değiştirdiği her alanı eski değerine döndürür.

**Adımlar**

| # | Alan | Değer | Beklenen |
|---|---|---|---|
| 1 | Ad soyad | ad boş | "Bu alan zorunludur." |
| 2 | Ad soyad | `Ali3` | Kayıt ekranı kuralına göre reddedilmeli; ayarlarda yalnız boşluk kontrolü var (olası hata): sonucu yaz |
| 3 | Kullanıcı adı | `ab` | Kayıtta "en az 3 karakter"; ayarlarda kontrol yok (olası hata): sunucunun yanıtını yaz |
| 4 | Kullanıcı adı | `ali veli`, `Ali#` | Aynı (olası hata) |
| 5 | Kullanıcı adı | başka bir hesabın kullanıcı adı | Sunucunun metni sayfa içinde |
| 6 | Biyografi (hekim) | 2000 karakter | Kabul; sayaç 2000/2000; fazlası yazılamaz |
| 7 | Biyografi | tamamen boş | "Bu alan zorunludur." (olası hata: biyografi boşaltılamıyor) |
| 8 | Cinsiyet | "Erkek", "Kadın", "Belirtmek istemiyorum" | Her biri kaydedilir |

**Beklenen sonuç**
- Geçerli değerler kaydedilir ve profilde görünür; kullanıcı adı değişince profil bağlantısı yeni adla çalışır.
- Ayarlardaki doğrulamalar kayıt ekranından zayıf (2–4. satırlar); sunucu reddetmiyorsa geçersiz değerin kaydedilmesi hata kaydına yazılır.

### TC-PROFIL-005 · E-posta değiştirme

- **Öncelik:** P1 · **Rol:** Hasta · **İlgili risk:** #13, #2
- **Ön koşul ve test verisi:** Tek kullanımlık hasta hesabı; kodun okunabileceği yeni bir e-posta adresi.
- **Teknik:** Durum geçişi: eski e-posta → kod istendi → doğrulandı → yeni e-posta; ve denklik sınıfları (geçersiz biçim, yanlış kod, süresi dolmuş kod).
- **Otomasyon:** Engelli. Engel: e-posta kodu (3, 5: yeni adrese gelen kod); erişilebilirlik düzeltmesi (3, 5: kod penceresi).

**Adımlar**
1. "Hesap bilgileri" → "E-posta" → "E-posta adresi değiştir".
2. Yeni adres alanını boş bırak, kaydet; `ali@` yaz, kaydet.
3. Yeni adresi yaz → kod penceresi → yanlış 6 hane.
4. Pencereyi kapat; "Hesap bilgileri"ne bak.
5. Tekrar dene, doğru kodu gir.
6. Çıkış yap; eski adresle, sonra yeni adresle giriş yap.
7. Yeni adres alanına mevcut adresi yaz.

**Beklenen sonuç**
- 1: Mevcut adres salt okunur (doğrulanmışsa tikli); yer tutucu "<e-posta>".
- 2: "Bu alan zorunludur." / "Geçerli bir e-posta adresi girin."
- 3: "Geçersiz kod" (ya da sunucunun metni).
- 4: E-posta değişmemiştir.
- 5: "Güncellendi" / "Değişiklikleriniz kaydedildi."; yeni adres görünür.
- 6: Eski adresle giriş olmaz, yeniyle olur.
- 7: İstemci engellemiyor; sunucunun yanıtını yaz.
- Süresi dolmuş kodda "Doğrulamanın süresi doldu. Yeni kod iste.", geçersizleşmiş doğrulamada "Doğrulama artık geçerli değil. Yeni kod iste."; iki durumda da kod silinir ve "Kodu tekrar gönder" hemen açılır.

### TC-PROFIL-006 · Telefon değiştirme ve doğrulama

- **Öncelik:** P2 · **Rol:** Hasta · **İlgili risk:** #13
- **Ön koşul ve test verisi:** Ekibin SMS alabildiği bir telefon numarası (gerçek telefon); numarası doğrulanmamış bir hesap.
- **Teknik:** Denklik sınıfları: ülkeye göre geçerli, geçersiz numara; durum geçişi: doğrulanmamış → doğrulanmış.
- **Otomasyon:** Engelli. Engel: gerçek cihaz (3–4: SMS kodu); erişilebilirlik düzeltmesi (ülke seçicisi ve kod penceresi).

**Adımlar**
1. "Hesap bilgileri" → "Telefon numarası": ülke seçiciyi ve "5XX XXX XX XX" yer tutucusunu gör.
2. `532 12` → kaydet.
3. Geçerli numarayı yaz → SMS kodunu gir.
4. Numarası doğrulanmamış hesapta aynı ekranı aç ve banttaki doğrulamayı yap.

**Beklenen sonuç**
- 2: "Geçerli bir telefon numarası girin."
- 3: Numara uluslararası biçimde kaydedilir; "Hesap bilgileri"nde görünür.
- 4: Bant "Telefon numaran doğrulanmadı. Tüm özelliklere erişmek için telefon numaranı şimdi doğrula."; mevcut numara doğrulanır, numara değişmez.
- Kod penceresi açıklamada "e-posta adresine gönderilen…" diyor (olası metin hatası: telefon için).

### TC-PROFIL-007 · Şifre değiştirme

- **Öncelik:** P1 · **Rol:** Hasta · **İlgili risk:** #13, #2
- **Ön koşul ve test verisi:** Şifreli tek kullanımlık hasta hesabı.
- **Teknik:** Sınır değer analizi (yeni şifre 7 / 8 karakter) ve denklik sınıfları (yanlış mevcut şifre, uyuşmayan tekrar, başında ve sonunda boşluk).
- **Otomasyon:** Engelli. Engel: test hesabı (şifreli tek kullanımlık hasta hesabı, boşluklu şifre hesabı kilitleyebilir).

**Adımlar**

| # | Mevcut şifre | Yeni şifre | Tekrar | Beklenen |
|---|---|---|---|---|
| 1 | boş | geçerli | aynı | "Bu alan zorunludur." |
| 2 | doğru | 7 karakter | aynı | "Şifre en az 8 karakter olmalı." |
| 3 | doğru | 8 karakter | farklı | "Şifreler eşleşmiyor." |
| 4 | yanlış | geçerli | aynı | Sunucunun metni |
| 5 | doğru | 8 karakter | aynı | "Güncellendi" |
| 6 | doğru | ` abcdefgh ` (başta ve sonda boşluk) | aynı | Kaydedilir; sonra çıkış yapıp bu şifreyle giriş dene |

Ayrıca "Şifremi unuttum" bağlantısına dokun.

**Beklenen sonuç**
- 1–5: Tablodaki gibi; hatalar tekrar alanının altında.
- 5 sonrası: çıkış yap, yeni şifreyle giriş yapılır.
- 6: Olası hata: giriş ekranı şifreyi kırpıyor, ayarlar kırpmıyor; boşluklu şifreyle giriş yapılamayabilir. Sonucu yaz.
- "Şifremi unuttum" şifre sıfırlama ekranını hesabın e-postasıyla açar (TC-GIRIS-010).

### TC-PROFIL-008 · Şifre oluşturma (şifresiz hesap)

- **Öncelik:** P2 · **Rol:** Hasta (Apple ya da Google ile açılmış, ya da teklif formundan açılmış hesap) · **İlgili risk:** #13
- **Ön koşul ve test verisi:** Şifresi olmayan iki hesap: biri e-postası doğrulanmış, biri ne e-postası ne telefonu doğrulanmış.
- **Teknik:** Denklik sınıfları: doğrulanmış kimliği olan ve olmayan şifresiz hesap.
- **Otomasyon:** Engelli. Engel: test hesabı (şifresiz iki hesap: biri e-postası doğrulanmış, biri doğrulanmamış).

**Adımlar**
1. Doğrulanmış hesapta şifre ekranını aç; yeni şifre ve tekrarını yaz; kaydet.
2. Çıkış yapıp e-posta ve yeni şifreyle giriş yap.
3. Doğrulanmamış hesapta şifre ekranını aç.

**Beklenen sonuç**
- 1: Yalnız "Yeni şifre" ve tekrar alanları; kayıt başarılı. Başlık "Şifre oluştur" olmalı; olası metin hatası: "Şifre değiştir" yazıyor.
- 2: Giriş yapılır.
- 3: Form yok; "Şifre oluşturmak için lütfen önce e-posta adresinizi veya telefon numaranızı doğrulayın."

### TC-PROFIL-009 · Uygulama dili

- **Öncelik:** P1 · **Rol:** Hasta · **İlgili risk:** #13
- **Ön koşul ve test verisi:** Tek kullanımlık hesap; ikinci bir cihaz ya da simülatör.
- **Teknik:** Durum geçişi: Türkçe → İngilizce → (yeniden açılış, başka cihazda giriş) İngilizce → Türkçe.
- **Otomasyon:** Yazılabilir: hasta hesabıyla; ikinci cihaz yerine temiz kurulumla giriş yapar, sonunda dili Türkçeye döndürür.

**Adımlar**
1. "Uygulama ayarları" → "Uygulama dili": listeyi oku; seçim yapmadan "Kaydet"e bak.
2. "English" → "Kaydet".
3. Uygulamayı kapatıp aç.
4. Aynı hesapla ikinci cihazda (Türkçe cihaz) giriş yap.
5. "العربية" (Arapça) seç; birkaç ekrana bak.
6. Türkçeye geri dön.

**Beklenen sonuç**
- 1: 16 dil, her satırda dilin kendi adı ve İngilizce adı; seçim değişmeden "Kaydet" pasif.
- 2: Arayüz hemen İngilizce olur; sunucudan gelen içerik yeniden çekilir.
- 3: İngilizce kalır.
- 4: Giriş sonrası hesap dili cihaz dilinin önüne geçer: arayüz İngilizce açılır.
- 5: Metinler Arapça. Uygulama içinden Arapça seçilince düzen soldan sağa kalabilir (kodda sağdan sola ayarı yok; doğrulanmalı). Gözleneni ekran görüntüsüyle yaz.
- Kayıt sunucuda başarısız olursa yerel dil yine değişmiş kalıyor (olası hata: cihaz ve hesap dili ayrışır).

### TC-PROFIL-010 · Saat dilimi ve bildirim tercihleri

- **Öncelik:** P2 · **Rol:** Hasta · **İlgili risk:** #13
- **Ön koşul ve test verisi:** Hasta hesabı.
- **Teknik:** Durum geçişi: tercih açık ↔ kapalı (kalıcılık).
- **Otomasyon:** Yazılabilir: hasta hesabıyla, tercihleri sonunda eski hâline döndürür; 3'teki sessiz saat seçicisi pencere içinde görünmüyor.

**Adımlar**
1. "Konum ve saat dilimi" → "Ara" ile bir saat dilimi bul → seç → "Kaydet".
2. "Bildirimler": "Tümü"nü kapat; yalnız "Anlık bildirimler"i aç.
3. "Soru bildirimleri"nde "Günlük özet"i seç; "Sessiz saat"i 23:00–07:00 yap.
4. Uygulamayı kapatıp aç, ekranlara geri dön.

**Beklenen sonuç**
- 1: Adlardaki alt çizgiler boşluk olarak görünür; seçim değişmeden "Kaydet" pasif; kayıt sonrası "Konum ve saat dilimi" satırında yeni değer.
- 2: Tek bir kanal açıkken "Tümü" de açık görünür.
- 3–4: Seçimler kalıcıdır. Varsayılanlar: "Anlık", sessiz saat açık, 22:00–08:00.
- "Soru bildirimleri" bölümü hasta kimliğinde de görünüyor (bilgi; ürün sorusu).

### TC-PROFIL-011 · Engellenen kullanıcılar

- **Öncelik:** P1 · **Rol:** Hasta A; kullanıcı B · **İlgili risk:** #13, #7
- **Ön koşul ve test verisi:** B'nin toplulukta gönderisi olan bir kullanıcı hesabı.
- **Teknik:** Durum geçişi: engel yok → engelli → engel kaldırıldı.
- **Otomasyon:** Engelli. Engel: erişilebilirlik düzeltmesi (1: profilin ⋯ menüsü pencere içinde); onay gerekli (2: B olacak kendi hesabımızın topluluk gönderisi gerekir).

**Adımlar**
1. A, B'nin profilinde ⋯ → "Engelle" → "Hesabı engelle" penceresinde "Engellenen kullanıcılar artık sizinle etkileşime geçemez." → "Engelle".
2. A, Topluluk akışına ve B'nin gönderisine bak.
3. Ayarlar → "Hesap bilgileri" → "Engellenen kullanıcılar".
4. "Engeli kaldır".
5. Liste boşken ekrana bak.

**Beklenen sonuç**
- 1: "Hesap engellendi" / "Bu hesap engellendi."
- 2: B'nin içeriği önbellekteki listelerden düşer.
- 3: Satır sayısı "{{count}} kullanıcı"; B listede.
- 4: Onay sorulmadan kaldırılır, satırda yükleniyor göstergesi.
- 5: "Henüz kimseyi engellemediniz."
- Engel sırasında B'nin A'ya mesaj atmayı denemesi: TC-MESAJ-009.

### TC-PROFIL-012 · Bağlı hesaplar (Google, Apple)

- **Öncelik:** P2 · **Rol:** Hasta · **İlgili risk:** #13, #2
- **Ön koşul ve test verisi:** E-posta ve şifreyle açılmış tek kullanımlık hesap; test Google hesabı; Apple için gerçek iPhone.
- **Teknik:** Durum geçişi: bağlı değil → bağlı → kaldırıldı.
- **Otomasyon:** Engelli. Engel: test hesabı (test Google hesabı); gerçek cihaz (Apple).

**Adımlar**
1. "Hesap bilgileri" → bağlı hesaplar satırı → "Sosyal medya hesapları".
2. Google satırında "Bağla" → hesabı seç.
3. Çıkış yap; "Google ile devam et" ile gir.
4. Ayarlar'a dön; Google satırında "Kaldır" → "Hesap bağlantısı kaldırılsın mı?" / "Bu hesapla artık giriş yapamayacaksın." → "Kaldır".
5. Şifresiz ve tek bağlı yöntemi olan bir hesapta son yöntemi kaldırmayı dene.

**Beklenen sonuç**
- 2: Satırda hesabın e-postası ve "Kaldır".
- 3: Aynı hesaba girilir.
- 4: Bağlantı kalkar; Google ile giriş artık bu hesabı açmaz.
- 5: İstemcide koruma yok; sunucu reddetmeli (doğrulanmalı). Kabul ediliyorsa hesap kilitlenme riski: yüksek önemli hata.
- Bağlamada vazgeçmek sessizdir.

### TC-PROFIL-013 · Destek talebi ve yazışma

- **Öncelik:** P1 · **Rol:** Hasta; kurum yöneticisi · **İlgili risk:** #13
- **Ön koşul ve test verisi:** 255 ve 256 karakterlik konu metni; talebi çözüme alabilecek destek ekibi ya da geliştirici.
- **Teknik:** Sınır değer analizi (konu 255) ve durum geçişi (Açık → Çözüldü).
- **Otomasyon:** Engelli: 1–3 (filtreler, boş form, konu sınırı) bugün yazılabilir. Engel: onay gerekli (talep destek ekibine gider); test verisi (6: destek ekibinin talebi çözmesi).

**Adımlar**
1. "Uygulama ayarları" → "Destek": "Tümü / Açık / Çözüldü" filtreleri → "Yeni talep".
2. Konu ve mesaj boşken "Talebi gönder"e bak.
3. Konuya 255 karakter yapıştır, sonra 256.
4. Kategori (6 seçenek) ve aciliyet ("Düşük / Normal / Yüksek") seç, mesaj yaz → "Talebi gönder".
5. Açılan yazışmada "Yanıt yaz..." → "Gönder".
6. Destek talebi çözüme alsın; yazışmayı yeniden aç.
7. Kurum kimliğiyle bir talep aç.

**Beklenen sonuç**
- 2: "Talebi gönder" pasif.
- 3: Sayaç 255'te durur; 256. karakter yazılamaz.
- 4: Kategori varsayılanı "Diğer", aciliyet "Normal"; bildirim "Talep gönderildi" / "Referans: {{reference}}"; talep yazışması açılır.
- 5: Kart: konu, "Açık" rozeti, "{{date}} tarihinde oluşturuldu", süre varsa "{{count}} sa kaldı"; kendi mesajlarında "Sen" etiketi; yanıt eklenir. Boş yanıtta "Gönder" pasif.
- 6: Rozet "Çözüldü"; yanıt alanı yerine "Bu talep çözüldü."
- 7: Talep kurumla ilişkili gider (destek panelinde görünür; doğrulanmalı).
- Boş listede "Henüz bir destek talebi açmadın."; filtreye uyan yoksa "Bu filtreye uyan talep yok."

### TC-PROFIL-014 · Hesap silme (aboneliksiz hesap)

- **Öncelik:** P0 · **Rol:** Hasta (tek kullanımlık hesap) · **İlgili risk:** #13
- **Ön koşul ve test verisi:** Bu test için TC-GIRIS-003 ile açılmış, aboneliği ve liste satışı olmayan hesap. Hesap silme App Store kuralı gereği uygulamada çalışmak zorundadır.
- **Teknik:** Sınır değer analizi (3 sn basılı tutma: 2 sn ve 3+ sn) ve durum geçişi (oturumlu → silindi → oturumsuz).
- **Otomasyon:** Engelli. Engel: test hesabı (her koşuda yeni, tek kullanımlık hesap); e-posta kodu (hesabı açarken gelen doğrulama kodu).

**Adımlar**
1. "Hesap bilgileri" → "Hesabı sil".
2. Ekranı oku. "Hesabımı sil"e 2 sn basılı tutup bırak.
3. 3 sn'den uzun basılı tut → açılan pencerede "Vazgeç".
4. Tekrar 3 sn basılı tut → "Evet, hesabımı sil".
5. Açılan ekrana bak; aynı e-posta ve şifreyle giriş yapmayı dene.
6. Uygulamayı kapatıp aç.

**Beklenen sonuç**
- 2: "Hesabını sil" / "Hesabını silmek üzeresin" / "Bu işlemi 30 gün içinde geri alabilirsin. Hesabın silindikten sonra bir daha erişemezsin." / "Devam etmek için aşağıdaki butonu 3 saniye basılı tut; ardından onayın istenecek." Basılı tutarken "Onay için basılı tut…"; erken bırakınca dolgu geri sarılır, hiçbir şey olmaz. Abonelik mesajı görünmez.
- 3: Titreşim ve "Hesabın silinsin mi?" / "Hesabın silinecek ve oturumun kapatılacak. 30 gün içinde geri alabilirsin."; "Vazgeç" düğmeyi sıfırlar.
- 4–5: Giriş ekranı açılır (misafir değil). Giriş yapılamamalı (doğrulanmalı: 30 günlük geri alma süresinde girişte ne oluyor).
- 6: Misafir olarak açılır.
- Açıklama metni çelişkili: hem "30 gün içinde geri alabilirsin" hem "bir daha erişemezsin" diyor; uygulamada geri alma akışı yok (olası metin hatası, ürün sorusu).

### TC-PROFIL-015 · Hesap silme engelleri

- **Sürüm:** 1.6.3 (8) ve sonrası (`67e597e2`): liste aboneliği engeli Liste satışıyla geldi.
- **Öncelik:** P1 · **Rol:** Hekim; kurum yöneticisi · **İlgili risk:** #13, #1, #3
- **Ön koşul ve test verisi:** Her satır için tek kullanımlık hesap ya da test ortamında hazırlanmış durum: ücretli aktif abonelik, deneme aboneliği, iptal emri verilmiş abonelik, bir ve iki liste satışı, kurumun tek yöneticisi.
- **Teknik:** Karar tablosu: hesabın durumu × silme ekranının davranışı.
- **Otomasyon:** Engelli. Engel: test verisi (abonelikli ve liste satışlı hesap durumları); test hesabı (her durum için tek kullanımlık hesap, ortak hesaplarda silme denenmez).

**Adımlar**
Her satırda "Hesabı sil" ekranını aç; mesajı oku; silmeyi dene.

| # | Hesabın durumu | Beklenen |
|---|---|---|
| 1 | Abonelik yok ya da Free | Mesaj yok; silinir (TC-PROFIL-014) |
| 2 | Ücretli, yenilenen abonelik | "{{plan}} aboneliğin devam ediyor. Hesabını silmeden önce aboneliğini iptal etmen gerekiyor." ve "Aboneliği yönet" (Planım'ı açar); silme denemesini sunucu 409 ile reddeder |
| 3 | Deneme süresindeki abonelik | 2. satırla aynı |
| 4 | İptal emri verilmiş abonelik | "Aboneliğin {{date}} tarihinde sona eriyor. Hesabını bu tarihten sonra silebilirsin."; "Aboneliği yönet" yok |
| 5 | Bir liste satışı | Silme reddedilir; "Liste aboneliğini yönet" → o satışın ayrıntısı |
| 6 | Birden çok liste satışı | "Liste aboneliğini yönet" → "Liste sıralamalarım" |
| 7 | Kurumun tek yöneticisi | Sunucunun metni (son yönetici engeli) |

**Beklenen sonuç**
- Tablodaki gibi. Silme düğmesi hiçbir durumda istemcide engellenmez; karar sunucudadır. Bir engelli durumda hesabın silinebilmesi yüksek önemli hatadır (abonelik ücretlenmeye devam edebilir).
- "Aboneliği yönet" kişisel planı değil aktif kimliğin planını açıyor olabilir (doğrulanmalı). Hasta kimliğinde "Liste aboneliğini yönet" boş bir ekrana gidiyor (olası hata).

### TC-PROFIL-016 · İncelemedeki hesapta kilitli alanlar

- **Öncelik:** P2 · **Rol:** Hekim (incelemede) · **İlgili risk:** #13, #10
- **Ön koşul ve test verisi:** Profili incelemede olan bir hekim hesabı (`is_in_review`; geliştirici desteği).
- **Teknik:** Denklik sınıfları: incelemeye tabi ve tabi olmayan alanlar.
- **Otomasyon:** Engelli. Engel: test verisi (geliştiricinin incelemeye aldığı hekim hesabı).

**Adımlar**
1. "Bilgilerim" ve "Profesyonel bilgiler"deki satırlara dokun.
2. Profil fotoğrafını değiştir.

**Beklenen sonuç**
- 1: Ad soyad, uzmanlık, hizmetler, konum, bağlı işletme, iletişim bilgileri, eğitim ve sertifikalar "Beklemede" rozetli ve dokunulmaz; "Profesyonel bilgiler"in üstünde inceleme bandı.
- 2: Fotoğraf incelemede de değiştirilebilir.
