# Giriş, kayıt ve oturum

Kimlik öneki: `TC-GIRIS`. Karşılama ekranı, e-posta ve şifreyle giriş, kayıt ve kod doğrulama, eksik profil, şifre sıfırlama, giriş bağlantısı, çıkış, giriş penceresi (misafirde açılan `AuthSheet`) ve oturumun korunması. Okuma kuralları: `README.md`.

**Ortak ön koşullar**
- Test ortamı (apiv3): TestFlight paketi ya da simülatör test paketi (`scripts/build-ios-sim.sh test`).
- Hesaplar Anahtar Zinciri'ndedir (`scripts/accounts.sh`). Şifre ve kod hiçbir yere yazılmaz.
- Yeni hesap açan senaryolarda her denemede yeni bir e-posta adresi kullanılır (ekibin test posta kutusunun takma adı). Kod ve bağlantılar bu kutuya gelir.
- "Temiz kurulum": uygulamayı silip yeniden kur. Simülatörde silmek yeterlidir.

**Oturum durumları** (durum geçişi senaryolarının referansı; kaynak `src/store/authStore.ts`, `src/app/navigation/RootNavigator.tsx`)

| Durum | Nasıl girilir | Uygulama ne gösterir |
|---|---|---|
| Temiz kurulum | İlk açılış | Karşılama ekranı (4 slayt, "Giriş / Kayıt", "Misafir olarak devam et") |
| Misafir | "Misafir olarak devam et" ya da "Çıkış yap" | Ana sekmeler; Mesajlar ve Sen sekmeleri giriş penceresini açar. Kalıcıdır: yeniden açılışta yine misafir |
| Oturumsuz | Karşılama > "Giriş / Kayıt"; ya da oturumun düşmesi, hesap silme, şifre sıfırlama, eksik profilden geri dönme | Giriş ekranı ("Medifinder'a Hoş Geldiniz"). Uygulama yeniden açılınca misafir olarak başlar |
| Oturumlu, profil eksik | Giriş + hesapta ad, soyad, kullanıcı adı, ülke ya da şehir eksik | Yalnız "Profilini tamamla" ekranı |
| Oturumlu, yeni hesap | Kayıt ya da profil tamamlama | "Hoş geldiniz" karşılaması |
| Oturumlu | Giriş | Ana sekmeler, Ana Sayfa |

## Senaryo listesi

| Kimlik | Başlık | Öncelik | Otomasyon |
|---|---|---|---|
| TC-GIRIS-001 | E-posta ya da kullanıcı adı ve şifreyle giriş | P0 | kısmen otomatik; kalanı yazılabilir |
| TC-GIRIS-002 | Giriş formu doğrulamaları | P1 | kısmen otomatik; kalanı yazılabilir |
| TC-GIRIS-003 | E-postayla yeni hesap açma | P0 | engelli: e-posta kodu, erişilebilirlik düzeltmesi, onay gerekli |
| TC-GIRIS-004 | Doğrulama kodu penceresi | P1 | engelli: erişilebilirlik düzeltmesi, e-posta kodu |
| TC-GIRIS-005 | Kayıt formu doğrulamaları | P1 | engelli: e-posta kodu, erişilebilirlik düzeltmesi |
| TC-GIRIS-006 | Kayıtlı e-postayla "Kayıt Ol" | P1 | yazılabilir |
| TC-GIRIS-007 | Kullanıcı adı çakışması | P2 | engelli: e-posta kodu, erişilebilirlik düzeltmesi, onay gerekli |
| TC-GIRIS-008 | Eksik profil kapısı | P1 | engelli: test hesabı |
| TC-GIRIS-009 | Karşılama ekranının kalıcılığı | P2 | engelli: e-posta kodu, erişilebilirlik düzeltmesi, onay gerekli |
| TC-GIRIS-010 | Şifremi unuttum | P1 | kısmen otomatik; kalanı yazılabilir; engel: e-posta kodu |
| TC-GIRIS-011 | Şifre sıfırlama bağlantısıyla yeni şifre | P1 | kısmen otomatik; kalanı yazılabilir; engel: e-posta kodu |
| TC-GIRIS-012 | Giriş bağlantısının durumları | P1 | kısmen otomatik; engel: e-posta kodu |
| TC-GIRIS-013 | Çıkış yap: misafire dönüş | P0 | kısmen otomatik; engel: erişilebilirlik düzeltmesi |
| TC-GIRIS-014 | Misafirken giriş penceresiyle giriş | P1 | kısmen otomatik; engel: erişilebilirlik düzeltmesi |
| TC-GIRIS-015 | Giriş penceresinden yeni kayıt | P2 | engelli: erişilebilirlik düzeltmesi, e-posta kodu, onay gerekli |
| TC-GIRIS-016 | Apple ile giriş | P1 | engelli: gerçek cihaz |
| TC-GIRIS-017 | Google ile giriş | P1 | engelli: test hesabı |
| TC-GIRIS-018 | Oturumun korunması ve oturum düşmesi | P1 | kısmen otomatik; kalanı yazılabilir; engel: test verisi |
| TC-GIRIS-019 | Oturum açıkken başka hesabın giriş bağlantısı | P2 | engelli: e-posta kodu |

---

### TC-GIRIS-001 · E-posta ya da kullanıcı adı ve şifreyle giriş

- **Öncelik:** P0 · **Rol:** Hasta · **İlgili risk:** #2
- **Ön koşul ve test verisi:** Hasta test hesabı (`patient`); e-postası ve kullanıcı adı biliniyor, hesap dili Türkçe, profili tam. Temiz kurulum.
- **Teknik:** Denklik sınıfları: kimlik türü e-posta ya da kullanıcı adı (telefonla giriş uygulamada kapalı).
- **Otomasyon:** Kısmen: `maestro/flows/auth/patient-sign-in.yaml` e-postayla girişi ve Sen panosunu kontrol eder (1–5). Kalanı yazılabilir (5'te ana sayfanın üstü, 6: kullanıcı adıyla giriş).

**Adımlar**
1. Uygulamayı aç. Karşılama ekranında "Giriş / Kayıt"a dokun.
2. "Giriş Yap" sekmesinde "E-posta veya kullanıcı adı" alanına hesabın e-postasını, "Şifre" alanına şifresini yaz.
3. "Giriş Yap" düğmesine dokun ve istek bitene kadar ekranı izle.
4. İzleme izni (ATT) penceresi çıkarsa "Uygulamadan Takip Etmemesini İste"yi seç.
5. Ana Sayfa'nın üst kısmına bak, sonra "Sen" sekmesine dokun.
6. TC-GIRIS-013 ile çıkış yap. 1–5. adımları bu kez kullanıcı adıyla tekrarla.

**Beklenen sonuç**
- İstek sürerken düğmede "Kontrol ediliyor..." yazar; alanlar, sekmeler ve "Şifreni mi unuttun?" pasiftir.
- Giriş sonrası Ana Sayfa açılır. Başarı bildirimi çıkmaz, "Hoş geldiniz" karşılaması gelmez (mevcut hesap).
- ATT istemi en çok bir kez çıkar; reddedince uygulama normal çalışır.
- Ana Sayfa'nın üstünde "Giriş yap" yerine kimlik çipi ve bildirim zili vardır.
- "Sen" sekmesi giriş penceresi yerine Sen panosunu açar ("Sağlığım", "Gönderilerim" kısayolları).
- Kullanıcı adıyla giriş de aynı sonucu verir.

### TC-GIRIS-002 · Giriş formu doğrulamaları

- **Öncelik:** P1 · **Rol:** Oturumsuz · **İlgili risk:** #2
- **Ön koşul ve test verisi:** Giriş ekranı açık. Var olmayan hesaplar için yalnız `example.com` adresleri (bu alan adı hiçbir kullanıcıya ait olamaz).
- **Teknik:** Sınır değer analizi (kullanıcı adı 3–50 karakter) ve denklik sınıfları (boş, e-posta biçimi, kullanıcı adı biçimi).
- **Otomasyon:** Kısmen: `maestro/flows/auth/signin-empty-form.yaml` (satır 1), `maestro/flows/auth/signin-wrong-password.yaml` (satır 9), bilinen hata testi `maestro/flows/auth/signin-username-length-message.yaml` (satır 6, BUG-004). Kalanı yazılabilir (satır 2–5, 7, 8, 10).

**Adımlar**
Her satırda alanları doldur ve "Giriş Yap" düğmesine (sekmeye değil) dokun.

| # | "E-posta veya kullanıcı adı" | "Şifre" | Beklenen |
|---|---|---|---|
| 1 | boş | boş | "E-posta, kullanıcı adı veya telefon zorunludur" |
| 2 | `ali@` | `x` | "Lütfen geçerli bir e-posta adresi girin" |
| 3 | `ab` (2 karakter) | `x` | "Kullanıcı adı en az 3 karakter olmalıdır." |
| 4 | `abc` (3 karakter) | `x` | İstemci hatası yok; istek gider, sunucunun metni görünür |
| 5 | 50 karakterlik kullanıcı adı | `x` | İstemci hatası yok; istek gider |
| 6 | 51 karakterlik kullanıcı adı | `x` | Uzunluk hatası çıkar (bkz. sonuç) |
| 7 | `ali#1` | `x` | "Lütfen geçerli bir kullanıcı adı girin" |
| 8 | `qa.olmayan.hesap@example.com` | boş ya da yalnız boşluk | "Şifre zorunludur" |
| 9 | `qa.olmayan.hesap@example.com` | yanlış şifre | Sunucunun metni şifre alanının altında ve "Hata" başlıklı bildirimde; yoksa "Giriş yapılamadı. Bilgilerinizi kontrol edin." |
| 10 | "Kayıt Ol" sekmesinde `ali` | — | "Lütfen geçerli bir e-posta adresi girin" |

**Beklenen sonuç**
- Hata metinleri ilgili alanın altında görünür. 1–3, 6–8 ve 10. satırlarda sunucuya istek gitmez.
- Sekme değişince yazılan kimlik korunur, şifre ve hatalar temizlenir.
- 6. satır: sınır 50 karakterdir (`src/constants/username.ts`). Bilinen metin hatası: ekranda "Kullanıcı adı en fazla 150 karakter olmalıdır." yazıyor. Metin düzelene kadar bu satır hata kaydıyla geçer.
- 9. satırdan sonra "Şifreni mi unuttun?"a dokun: hata bildirimi sonraki ekranda da kalıp başlığı örtüyor (bilinen bulgu, `docs/STATUS.md`).

### TC-GIRIS-003 · E-postayla yeni hesap açma

- **Öncelik:** P0 · **Rol:** Oturumsuz → yeni hasta · **İlgili risk:** #2
- **Ön koşul ve test verisi:** Temiz kurulum; daha önce kullanılmamış, kodu okunabilen bir e-posta adresi; konum izni verilmemiş.
- **Teknik:** Durum geçişi: oturumsuz → kod doğrulandı → hesap açıldı ("Hoş geldiniz") → oturumlu.
- **Otomasyon:** Engelli. Engel: e-posta kodu (3: doğrulama kodu); erişilebilirlik düzeltmesi (3: kod penceresi, 5: ülke ve şehir seçicileri); onay gerekli (her koşuda test sunucusunda yeni hesap açar).

**Adımlar**
1. "Giriş / Kayıt" → "Kayıt Ol" sekmesi.
2. "E-posta adresiniz" alanına yeni adresi yaz, "Hesap oluştur"a dokun.
3. "Doğrulama kodunu gir" penceresine e-postayla gelen kodu yaz, "Devam Et"e dokun.
4. "Sizi biraz tanıyalım" ekranında Ad ve Soyad'ı yaz; kullanıcı adının kendiliğinden dolduğunu gör.
5. Şifre ve Şifreyi Onayla alanlarına aynı 8+ karakterlik şifreyi yaz. Ülke ve Şehir seç, onay kutusunu işaretle.
6. "Kaydı Tamamla"ya dokun.
7. "Kişisel hesabımla devam et" kartında "MediFinder'ı keşfet"e dokun.
8. Uygulamayı kapatıp yeniden aç. Sonra çıkış yapıp aynı e-posta ve şifreyle giriş yap.

**Beklenen sonuç**
- Kod penceresi adresi gösterir; bütün haneler dolmadan "Devam Et" pasiftir, doğrularken "Doğrulanıyor..." yazar.
- Kayıt ekranında e-posta salt okunur ve yanında yeşil tik vardır.
- Kullanıcı adı ad ve soyaddan üretilir; Türkçe harfler sadeleşir, harfler küçüktür.
- "Kaydı Tamamla" sonrası "Hoş geldiniz, {{name}}" ekranı: "Kişisel hesabımla devam et" ve "Profesyonel sayfa ekle" seçenekleri, kartta "@kullanıcıadı".
- ATT istemi kayıttan sonra bir kez çıkabilir.
- "MediFinder'ı keşfet" → Ana Sayfa, oturum açık. Yeniden açılışta oturum sürer, karşılama tekrar gelmez.
- Yeni hesapla giriş yapılabilir.

### TC-GIRIS-004 · Doğrulama kodu penceresi

- **Öncelik:** P1 · **Rol:** Oturumsuz · **İlgili risk:** #2
- **Ön koşul ve test verisi:** TC-GIRIS-003'ün 1–2. adımları (yeni adresle); kod pencerede açık.
- **Teknik:** Sınır değer analizi (hane sayısı; yeniden gönderme sayacı en çok 120 sn) ve durum geçişi (sayaç işliyor → tekrar gönderilebilir → yeniden işliyor).
- **Otomasyon:** Engelli. Engel: erişilebilirlik düzeltmesi (kod penceresi); e-posta kodu (4–5: gelen kodla doğrulama).

**Adımlar**
1. 5 hane yaz, "Devam Et"e bak. 6. haneyi yaz. 7. haneyi yazmayı dene. Harf yazmayı dene.
2. Yanlış bir 6 haneli kod gir, "Devam Et".
3. Sayacın metnini oku. Uygulamayı 30 sn arka plana alıp geri dön.
4. Sayaç bitince "Kodu tekrar gönder"e dokun. Yeni gelen kodla doğrula.
5. Yeni bir denemede kodu süresi dolana kadar bekletip gir.
6. Pencereyi aşağı çekerek kapat.

**Beklenen sonuç**
- 1: 5 hanede "Devam Et" pasif, 6 hanede aktif; 7. hane ve harfler kabul edilmez. Hane sayısı sunucudan gelir (gelmezse 6).
- 2: "Geçersiz kod".
- 3: "{{count}} saniye içinde tekrar gönder", en çok 120'den geri sayar. Arka plandan dönünce sayaç geçen süre kadar azalmıştır.
- 4: "Tekrar gönderiliyor..." → sayaç yeniden başlar (en çok 120 sn); başarı bildirimi çıkmaz. Yeni kod kabul edilir; eski kod reddedilmeli (doğrulanmalı).
- 5: Girilen kod silinir, "Kodu tekrar gönder" hemen açılır; sunucunun metni görünür (doğrulanmalı: metin Türkçe mi).
- 6: Akış durur, giriş ekranında kalınır, hesap açılmaz.
- İstemcide dakikalık kod sınırı yoktur; art arda isteklerde sunucunun metni görünmeli (doğrulanmalı).

### TC-GIRIS-005 · Kayıt formu doğrulamaları

- **Öncelik:** P1 · **Rol:** Oturumsuz · **İlgili risk:** #2
- **Ön koşul ve test verisi:** TC-GIRIS-003'ün 1–3. adımları; "Sizi biraz tanıyalım" ekranı açık.
- **Teknik:** Sınır değer analizi (ad 100, kullanıcı adı 3–50, şifre 8) ve denklik sınıfları (geçerli ve geçersiz karakterler).
- **Otomasyon:** Engelli. Engel: e-posta kodu (ekrana kod doğrulanmadan gelinemiyor); erişilebilirlik düzeltmesi (kod penceresi, 15–16: ülke ve şehir seçicileri).

**Adımlar**
Her satırda ilgili alanı değiştir, diğerlerini geçerli bırak ve "Kaydı Tamamla"ya dokun.

| # | Alan | Değer | Beklenen |
|---|---|---|---|
| 1 | Ad / Soyad | boş | "Ad zorunludur" / "Soyad zorunludur" |
| 2 | Ad | 100 harf | Kabul |
| 3 | Ad | 101 harf | "Lütfen geçerli bir ad girin." |
| 4 | Ad | `Ali3` | "Lütfen geçerli bir ad girin." |
| 5 | Ad | `Ayşe-Nur`, `O'Neil` | Kabul |
| 6 | Kullanıcı adı | `ab` | "Kullanıcı adı en az 3 karakter olmalıdır." |
| 7 | Kullanıcı adı | `abc` | Kabul |
| 8 | Kullanıcı adı | 51 karakter yazmayı dene | 50. karakterde kesilir |
| 9 | Kullanıcı adı | `Ali` | Küçük harfe çevrilir (`ali`) |
| 10 | Kullanıcı adı | `ali.`, `-ali`, `ali@1` | "Yalnızca küçük harf, rakam, nokta, tire ve alt çizgi kullanılabilir." |
| 11 | Şifre | 7 karakter | "Şifre en az 8 karakter olmalıdır." |
| 12 | Şifre | 8 harf (`abcdefgh`) | Kabul |
| 13 | Şifreyi Onayla | boş | "Lütfen şifreyi doğrulayın." |
| 14 | Şifreyi Onayla | farklı | "Şifreler eşleşmiyor." |
| 15 | Ülke | seçilmedi | "Lütfen ülke seçin." |
| 16 | Şehir | ülkenin şehir listesi dolu, şehir seçilmedi | "Lütfen şehir seçin." |
| 17 | Onay kutusu | işaretsiz | "Devam etmek için kullanım koşullarını ve gizlilik politikasını kabul edin." |

Ayrıca: ülkeyi değiştir; onay metnindeki iki bağlantıya dokunup geri dön.

**Beklenen sonuç**
- Bütün hatalar aynı anda gösterilir, düzeltilen alanın hatası kalkar.
- Ülke değişince seçili şehir silinir; şehir alanı ülke seçilmeden pasiftir.
- Bağlantılar kullanım koşullarını ve gizlilik metnini açar; geri dönünce form korunur.
- 12. satır: yardım metni "Harf, rakam ve özel karakterler dahil 8-32 karakter" diyor ama uygulama yalnız en az 8 karakter istiyor, üst sınır yok. Ürün kararı bekleyen tutarsızlık; ilk koşuda hata kaydına bağla.

### TC-GIRIS-006 · Kayıtlı e-postayla "Kayıt Ol"

- **Öncelik:** P1 · **Rol:** Oturumsuz · **İlgili risk:** #2
- **Ön koşul ve test verisi:** Hasta test hesabının e-postası.
- **Teknik:** Denklik sınıfları: kayıtlı ve kayıtsız e-posta.
- **Otomasyon:** Yazılabilir: hasta hesabının e-postasıyla; kod gönderilmez, hesap açılmaz (`maestro/flows/auth/register-tab.yaml` formu göndermiyor, genişletilebilir).

**Adımlar**
1. "Kayıt Ol" sekmesinde "E-posta adresiniz" alanına kayıtlı adresi yaz, "Hesap oluştur".
2. Alanın altındaki "Giriş yap" bağlantısına dokun.

**Beklenen sonuç**
- 1: Kod gönderilmez, pencere açılmaz; alanın altında "Bu e-posta zaten kayıtlı. Giriş yapabilirsiniz." ve "Giriş yap" bağlantısı.
- 2: "Giriş Yap" sekmesi açılır, e-posta korunur.

### TC-GIRIS-007 · Kullanıcı adı çakışması

- **Öncelik:** P2 · **Rol:** Oturumsuz · **İlgili risk:** #2
- **Ön koşul ve test verisi:** İki yeni e-posta adresi; ikisinde de aynı ad ve soyad.
- **Teknik:** Denklik sınıfları: kendiliğinden üretilmiş ve elle yazılmış kullanıcı adı.
- **Otomasyon:** Engelli. Engel: e-posta kodu (iki yeni adres için doğrulama kodu); erişilebilirlik düzeltmesi (kod penceresi); onay gerekli (her koşuda iki yeni hesap açar).

**Adımlar**
1. İlk adresle TC-GIRIS-003'ü tamamla, üretilen kullanıcı adını not et.
2. İkinci adresle aynı ad ve soyadı yaz, kullanıcı adına dokunmadan "Kaydı Tamamla".
3. Üçüncü bir denemede kullanıcı adı alanına 1. adımdaki adı elle yaz, "Kaydı Tamamla".

**Beklenen sonuç**
- 2: Kayıt hatasız tamamlanır; kullanıcı adının sonuna sessizce `-2` eklenir (en çok 3 deneme).
- 3: "Bu kullanıcı adı zaten alınmış." Kayıt tamamlanmaz.

### TC-GIRIS-008 · Eksik profil kapısı

- **Öncelik:** P1 · **Rol:** Profili eksik hasta · **İlgili risk:** #2
- **Ön koşul ve test verisi:** Ad, soyad, kullanıcı adı, ülke ya da şehirden biri eksik bir hesap. En kolay yol: ilk Apple ya da Google girişinde kayıt ekranı yarıda bırakılmış hesap, ya da geliştiricinin şehri boşalttığı test hesabı (doğrulanmalı: hangisi kolay).
- **Teknik:** Durum geçişi: oturumlu, profil eksik → (geri) oturumsuz; → (kaydet) yeni hesap karşılaması → oturumlu.
- **Otomasyon:** Engelli. Engel: test hesabı (profili eksik bir hesap, adım 3 onu tamamladığı için her koşuda yeniden eksiltilmeli).

**Adımlar**
1. Hesapla giriş yap.
2. Ekranın sol üstündeki geri okuna dokun.
3. Tekrar giriş yap. Eksik alanları doldur, onay kutusunu işaretle, kaydet.
4. Karşılamada "MediFinder'ı keşfet".

**Beklenen sonuç**
- 1: Ana sekmeler yerine yalnız "Profilini tamamla" ekranı açılır; iOS'ta kaydırarak geri gidilemez; şifre alanı yoktur; e-posta salt okunurdur.
- 2: Oturum kapanır, giriş ekranı açılır.
- 3: "Hoş geldiniz" karşılaması gelir (mevcut hesapta da).
- 4: Ana Sayfa.
- Açıklama metni "Daha önce girdiğin bilgiler burada değiştirilemez." diyor ama dolu alanlar düzenlenebiliyor (olası metin hatası).

### TC-GIRIS-009 · Karşılama ekranının kalıcılığı

- **Öncelik:** P2 · **Rol:** Yeni hasta · **İlgili risk:** #2
- **Ön koşul ve test verisi:** TC-GIRIS-003'ün 6. adımına kadar gelinmiş yeni hesap.
- **Teknik:** Durum geçişi: karşılama bekliyor → kapatıldı.
- **Otomasyon:** Engelli. Engel: e-posta kodu (yeni hesap için doğrulama kodu); erişilebilirlik düzeltmesi (kod penceresi); onay gerekli (her koşuda yeni hesap açar).

**Adımlar**
1. "Hoş geldiniz" ekranında uygulamayı kapatıp aç.
2. "Profesyonel sayfa ekle" kartında "Sayfa ekle"ye dokun.
3. Açılan ekrandan geri dön; uygulamayı yeniden aç.

**Beklenen sonuç**
- 1: Karşılama yeniden gelir.
- 2: Ana sekmeler açılır, hemen ardından "Sayfanı bulalım" ekranı.
- 3: Karşılama bir daha gelmez.

### TC-GIRIS-010 · Şifremi unuttum

- **Öncelik:** P1 · **Rol:** Oturumsuz; hasta · **İlgili risk:** #2
- **Ön koşul ve test verisi:** Hasta test hesabının e-postası; e-postanın geldiği kutuya erişim.
- **Teknik:** Denklik sınıfları: kimlik dolu, boş, kayıtsız.
- **Otomasyon:** Kısmen: `maestro/flows/auth/forgot-password-screen.yaml` ekranın açılmasını ve e-postanın taşınmasını kontrol eder, bağlantı istemez (1). Kalanı yazılabilir (2–5, adım 2 hastanın adresine sıfırlama e-postası gönderir). Engel: e-posta kodu (2: e-postanın gelişi posta kutusunda görülür).

**Adımlar**
1. Giriş ekranında hesabın e-postasını yaz, "Şifreni mi unuttun?"a dokun.
2. "Şifremi Unuttum" ekranında "Sıfırlama Bağlantısı Gönder"e dokun.
3. Geri dön, kimlik alanını boşalt, tekrar "Şifreni mi unuttun?" → düğmeye dokun.
4. Kayıtsız bir `example.com` adresiyle 1–2. adımları tekrarla.
5. Giriş yap; Sen → ayar simgesi → "Hesap bilgileri" → "Şifre" → "Şifremi unuttum".

**Beklenen sonuç**
- 1: "Hesap" alanı yazılan e-postayı salt okunur gösterir.
- 2: Düğme "Gönderiliyor..." olur, ardından "Bağlantı Gönderildi" / "Şifre sıfırlama bağlantısı e-postanıza gönderildi." Ekran yerinde kalır; e-posta birkaç dakika içinde gelir.
- 3: Alanda "Hesap seçilmedi"; düğmeye basınca satır içinde ve "İstek Başarısız" bildiriminde "Lütfen geri dönüp önce e-posta, telefon veya kullanıcı adınızı girin."
- 4: Sunucunun metni ya da "Bağlantı gönderilemedi" görünür. Not et: yanıt hesabın var olup olmadığını açık ediyorsa güvenlik bulgusu olarak yaz.
- 5: Ekran hesabın e-postasıyla açılır.

### TC-GIRIS-011 · Şifre sıfırlama bağlantısıyla yeni şifre

- **Öncelik:** P1 · **Rol:** Hasta · **İlgili risk:** #2, #9
- **Ön koşul ve test verisi:** TC-GIRIS-010 ile gelen sıfırlama e-postası. Gerçek cihazda e-postadaki bağlantının uygulamayı açması ayrıca TC-BILDIRIM-007'de denenir.
- **Teknik:** Durum geçişi (bağlantı: geçerli → kullanıldı) ve sınır değer analizi (şifre 7 / 8 karakter).
- **Otomasyon:** Kısmen: `maestro/flows/auth/deeplink-reset-password.yaml` uydurma kodla ekranın açıldığını kontrol eder, form gönderilmez (1). Kalanı yazılabilir (2–3, 7). Engel: e-posta kodu (4–6, 8: gerçek sıfırlama bağlantısı e-postayla gelir).

**Adımlar**
1. E-postadaki bağlantıyı aç. Gerçek cihazda Mail'den dokun. Simülatörde bağlantıyı şema biçimine çevirerek aç: `https://www.medifinder.com/tr/reset-password/<kod>?uidb64=<uid>` → `medifinder://auth/reset-password?token=<kod>&uidb64=<uid>`.
2. "Şifre Sıfırla" ekranında "Yeni Şifre"ye 7 karakter yaz ve alandan çık.
3. 8 karakter yaz; tekrar alanına farklı bir değer yaz.
4. İki alana aynı şifreyi yaz, "Şifreyi Güncelle"ye dokun.
5. Giriş ekranında önce eski, sonra yeni şifreyle giriş yap.
6. Aynı bağlantıyı yeniden aç ve yine şifre belirlemeyi dene.
7. Bağlantıyı kodsuz aç: `medifinder://auth/reset-password`.
8. Oturumluyken geçerli bir bağlantı açıp "Girişe Dön"e dokun.

**Beklenen sonuç**
- 2: "Şifre en az 8 karakter olmalıdır."; 3: "Şifreler eşleşmiyor."
- 4: "Şifre Güncellendi" / "Şifreniz başarıyla güncellendi. Lütfen giriş yapın." → giriş ekranı.
- 5: Eski şifre reddedilir, yeniyle girilir.
- 6: Satır içinde ve "Sıfırlama Başarısız" bildiriminde sunucunun metni ya da "Şifre sıfırlanamadı. Lütfen tekrar deneyin."
- 7: "Geçersiz veya süresi dolmuş şifre sıfırlama bağlantısı." ve "Şifreyi Güncelle" pasif.
- 8: Oturum kapanır (bilinen davranış: "Girişe Dön" oturumu da kapatıyor). Ürün kararı olarak not et.

### TC-GIRIS-012 · Giriş bağlantısının durumları

- **Öncelik:** P1 · **Rol:** Misafir → hasta · **İlgili risk:** #2, #14
- **Ön koşul ve test verisi:** Geçerli bir giriş bağlantısı: misafir teklif formunda hesap açtırınca (TC-TEKLIF-001) e-postaya ve WhatsApp'a gelir.
- **Teknik:** Durum geçişi: geçerli → harcanmış → yeni bağlantı istendi → geçerli.
- **Otomasyon:** Kısmen: `maestro/flows/auth/deeplink-login-link-invalid.yaml` geçersiz bağlantının hata ekranını kontrol eder (5). Engel: e-posta kodu (1–4: geçerli giriş bağlantısı e-postayla gelir).

**Adımlar**
1. Misafirken bağlantıyı aç.
2. Aynı bağlantıyı ikinci kez aç.
3. "Yeni bağlantı gönder"e dokun.
4. Yeni gelen bağlantıyı aç.
5. Uydurma kodlu bağlantıyı aç: `medifinder://login-link/gecersiz`.

**Beklenen sonuç**
- 1: "Giriş yapılıyor…" → oturum açılır. Bağlantının `next` alanında Talebim varsa "Talebim" ekranı, yoksa ana sekmeler açılır.
- 2: "Bu bağlantının süresi dolmuş" / "Giriş bağlantıları tek kullanımlıktır. Yeni bir bağlantı iste, hesabının e-postasına gönderelim." ve "Yeni bağlantı gönder". Alttaki düğme oturum açıksa "Ana sayfaya git", değilse "Giriş ekranına git".
- 3: Düğme "Yeni bağlantı gönderildi" olur ve pasifleşir; "Gelen kutunu kontrol et ve yeni bağlantıya dokun."
- 4: Giriş yapılır.
- 5: "Giriş yapılamadı" / "Bağlantı geçersiz ya da bir sorun oluştu. Tekrar dene veya e-postanla giriş yap." ve "Giriş ekranına git".

### TC-GIRIS-013 · Çıkış yap: misafire dönüş

- **Öncelik:** P0 · **Rol:** Hasta · **İlgili risk:** #2, #13
- **Ön koşul ve test verisi:** Hasta test hesabıyla oturum açık. "Ücretsiz teklif al" formu 2. adıma kadar doldurulup kapatılmış (taslak var).
- **Teknik:** Durum geçişi: oturumlu → misafir → (yeniden açılış) misafir.
- **Otomasyon:** Kısmen: `maestro/flows/auth/patient-sign-out.yaml` (1–3, 5). Engel: erişilebilirlik düzeltmesi (4: teklif formunun taslağı, 6: Hesabım penceresi).

**Adımlar**
1. Sen → ayar simgesi → "Ayarlar" → "Çıkış yap". Açılan pencerede "Vazgeç".
2. Tekrar "Çıkış yap" → "Çıkış yap".
3. Mesajlar ve Sen sekmelerine dokun.
4. Ana Sayfa'da "Ücretsiz teklif al"a dokun.
5. Uygulamayı kapatıp aç.
6. Tekrar giriş yap; bu kez Ana Sayfa'daki kimlik çipi → "Hesabım" → "Çıkış yap" → "Çıkış yap".

**Beklenen sonuç**
- 1: Pencere "Çıkış yapmak istiyor musun?" / "Hesabına istediğin zaman yeniden giriş yapabilirsin."; "Vazgeç" oturumu korur.
- 2: Ana Sayfa misafir görünümüyle açılır: üstte "Giriş yap", "Senin için" bölümü yok. Sunucuya istek gitmez.
- 3: Giriş penceresi açılır.
- 4: Taslak silinmiştir; form "Adım 1 / 4"ten boş başlar.
- 5: Karşılama değil, misafir ana sekmeleri açılır; uygulama dili korunur.
- 6: Pencere "Çıkış yapılsın mı?" / "Teklif ve mesaj bildirimleri bu cihazda durur. Tekrar giriş yaparak devam edebilirsin."; sonuç 2. adımla aynı.

### TC-GIRIS-014 · Misafirken giriş penceresiyle giriş

- **Öncelik:** P1 · **Rol:** Misafir → hasta · **İlgili risk:** #2
- **Ön koşul ve test verisi:** Misafir; hasta test hesabı.
- **Teknik:** Durum geçişi: misafir → giriş penceresi → oturumlu (aynı ekranda).
- **Otomasyon:** Kısmen: pencerenin açıldığını `maestro/flows/auth/guest-auth-guard.yaml`, `maestro/flows/profile/profile-tabs-and-guard.yaml`, `maestro/flows/community/community-create-guard.yaml` ve `maestro/flows/community/community-post-detail.yaml` kontrol eder (1). Engel: erişilebilirlik düzeltmesi (2–4: giriş penceresinin içeriği).

**Adımlar**
1. Ana Sayfa'da "diş" ara, ilk uzmanın profilini aç, "Takip et"e dokun.
2. Açılan pencerede e-posta ve şifreyle "Giriş Yap".
3. Tekrar "Takip et"e dokun.
4. Çıkış yap; başka bir aksiyonla pencereyi aç, bir şey yaz ve pencereyi aşağı çekerek kapat; yeniden aç.

**Beklenen sonuç**
- 2: Pencere kapanır, aynı profil ekranında kalınır. Takip kendiliğinden yapılmaz (bilinen davranış; tetikleyen aksiyonun sürdürülmesi ürün kararıdır).
- 3: Düğme "Takip ediliyor" olur.
- Hesabın profili eksikse ekran "Profilini tamamla"ya döner.
- 4: Pencere kapanınca yazılanlar kaybolur (doğrulanmalı).

### TC-GIRIS-015 · Giriş penceresinden yeni kayıt

- **Öncelik:** P2 · **Rol:** Misafir → yeni hasta · **İlgili risk:** #2, #14
- **Ön koşul ve test verisi:** Misafir; teklif formu 3. adıma kadar doldurulup kapatılmış; yeni bir e-posta adresi.
- **Teknik:** Durum geçişi: misafir → kod doğrulandı → oturumsuz kayıt akışı.
- **Otomasyon:** Engelli. Engel: erişilebilirlik düzeltmesi (giriş ve kod pencereleri, teklif formu); e-posta kodu (1: doğrulama kodu); onay gerekli (her koşuda yeni hesap açar).

**Adımlar**
1. Bir profilde "Takip et" → pencerede "Kayıt Ol" → yeni adres → "Hesap oluştur" → kod → "Devam Et".
2. "Sizi biraz tanıyalım" ekranında geri dön; bir kez daha geri dön.
3. Kaydı tamamla, Ana Sayfa'da "Ücretsiz teklif al"ı aç.

**Beklenen sonuç**
- 1: Pencere kapanır, tam ekran kayıt akışına geçilir; bulunulan profil ekranı kaybolur (bilinen davranış).
- 2: Önce tam ekran giriş ekranı, sonra karşılama ekranı açılır.
- 3: Misafirken doldurulan teklif taslağı silinmiştir (kayıt sırasında oturum sıfırlanıyor). Kullanıcının verisini kaybettiği için ürün sorusu olarak not et.

### TC-GIRIS-016 · Apple ile giriş

- **Öncelik:** P1 · **Rol:** Oturumsuz → hasta · **İlgili risk:** #2
- **Ön koşul ve test verisi:** Gerçek iPhone, TestFlight paketi; uygulamada hiç kullanılmamış bir test Apple kimliği.
- **Teknik:** Durum geçişi: ilk giriş (kayıt) → sonraki giriş (doğrudan).
- **Otomasyon:** Engelli. Engel: gerçek cihaz (Apple ile giriş ve test Apple kimliği).

**Adımlar**
1. Giriş ekranında "Apple ile giriş yap" → Apple penceresinde vazgeç.
2. Tekrar dene ve onayla (bir denemede e-postayı gizle, ayrı bir denemede paylaş).
3. Açılan kayıt ekranında Ad, Soyad, Ülke, Şehir, onay → "Kaydı Tamamla".
4. Çıkış yap, tekrar Apple ile gir.

**Beklenen sonuç**
- 1: Hiçbir mesaj çıkmaz, giriş ekranında kalınır.
- 3: Kayıt ekranında şifre alanları yoktur; e-posta geldiyse kilitlidir. Kayıt sonrası "Hoş geldiniz" ekranı.
- 4: Doğrudan Ana Sayfa (kayıt ekranı gelmez).
- Hata olursa düğmelerin altında "Apple ile giriş tamamlanamadı. Lütfen tekrar deneyin veya e-posta/telefon ile devam edin." Metindeki telefon seçeneği uygulamada yok (olası metin hatası).

### TC-GIRIS-017 · Google ile giriş

- **Öncelik:** P1 · **Rol:** Oturumsuz → hasta · **İlgili risk:** #2
- **Ön koşul ve test verisi:** Uygulamada hiç kullanılmamış bir test Google hesabı.
- **Teknik:** Durum geçişi: ilk giriş (kayıt) → sonraki giriş.
- **Otomasyon:** Engelli: 1 (vazgeçme) bugün yazılabilir. Engel: test hesabı (2–3: uygulamada hiç kullanılmamış test Google hesabı, sayfası sistem tarayıcısında açılır).

**Adımlar**
1. "Google ile devam et" → hesap seçicide vazgeç.
2. Tekrar dene, test hesabını seç; kayıt ekranını tamamla.
3. Çıkış yap, tekrar Google ile gir.

**Beklenen sonuç**
- 1: Mesaj çıkmaz.
- 2: Kayıt ekranında şifre alanı yok, e-posta kilitli; kayıt sonrası "Hoş geldiniz".
- 3: Doğrudan Ana Sayfa.
- Hata metni: "Google ile giriş tamamlanamadı. Lütfen tekrar deneyin veya e-posta/telefon ile devam edin."

### TC-GIRIS-018 · Oturumun korunması ve oturum düşmesi

- **Öncelik:** P1 · **Rol:** Hasta; kurum yöneticisi · **İlgili risk:** #2, #8
- **Ön koşul ve test verisi:** Kurum yöneticisi test hesabı (kişisel ve kurum kimliği var). 4. adım için geliştirici desteği: hesabın oturumunu sunucuda sonlandırmak.
- **Teknik:** Durum geçişi: oturumlu → (yeniden açılış) oturumlu; oturumlu → (oturum düştü) oturumsuz → (yeniden açılış) misafir.
- **Otomasyon:** Kısmen: `maestro/flows/auth/patient-sign-in.yaml` (2, hasta hesabıyla). Kalanı yazılabilir (1–3 kurum kimliğiyle, 3 için 30 dk bekleme). Engel: test verisi (4–5: oturumu geliştirici sunucuda sonlandırır).

**Adımlar**
1. Giriş yap, kurum kimliğine geç (TC-ROL-006).
2. Uygulamayı kapatıp aç.
3. Uygulamayı 30 dakika arka planda bırakıp geri dön, bir listeyi yenile.
4. Geliştirici oturumu sunucuda sonlandırsın; uygulamada bir ekranı aşağı çekerek yenile.
5. Uygulamayı kapatıp aç.

**Beklenen sonuç**
- 2–3: Oturum ve aktif kimlik korunur; karşılama ya da giriş ekranı gelmez; veriler yenilenir.
- 4: Giriş ekranına düşülür. Kullanıcıya hiçbir açıklama gösterilmiyor (olası hata: sessiz oturum düşmesi). Aynı sonuç mesaj soketi 4001 koduyla kapanınca da beklenir.
- 5: Misafir olarak açılır.
- Eski sürümün üzerine güncellemede oturumun korunması: TC-BILDIRIM-012.

### TC-GIRIS-019 · Oturum açıkken başka hesabın giriş bağlantısı

- **Öncelik:** P2 · **Rol:** Hasta A, hasta B · **İlgili risk:** #2
- **Ön koşul ve test verisi:** A hesabıyla oturum açık; B hesabı için geçerli bir giriş bağlantısı (TC-GIRIS-012).
- **Teknik:** Durum geçişi: A oturumlu → B'nin bağlantısı → ?
- **Otomasyon:** Engelli. Engel: e-posta kodu (B hesabının geçerli giriş bağlantısı e-postayla gelir).

**Adımlar**
1. B'nin bağlantısını aç.
2. Sen, Mesajlar, Sağlığım > Konsültasyonlar ve hesap menüsündeki ada bak.
3. 5 dakika sonra aynı ekranları tekrar kontrol et.

**Beklenen sonuç**
- Doğru davranış: ya B'ye temiz geçiş (A'nın hiçbir verisi görünmez) ya da geçişten önce onay istenir.
- Kod önceki oturumu kapatmadan token'ları değiştiriyor; profil verisi 5 dakikalık önbellek süresince A'nınki kalabilir, aktif kimlik ve üyelikler A'dan kalabilir (olası hata). Gözlenen sonucu ekran görüntüsüyle yaz.
