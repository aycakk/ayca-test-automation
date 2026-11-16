# Giriş, kayıt ve oturum

Kimlik öneki: `TC-GIRIS`. Karşılama ekranı, e-posta ve şifreyle giriş, kayıt ve kod doğrulama, eksik profil, şifre sıfırlama, giriş bağlantısı, çıkış, giriş penceresi (misafirde açılan `AuthSheet`) ve oturumun korunması. Okuma kuralları: `README.md`.

Senaryolar `qa-automation` projesindeki giriş (LGN-…) ve kayıt (REG-…) senaryolarından aktarıldı (2026-10-29). Numaralar korundu: girişte `TC-GIRIS-0nn` = `LGN-0nn`, kayıtta `TC-GIRIS-1nn` = `REG-0nn`; her senaryonun "Kaynak" satırı eski kimliği verir. Tırnak içindeki metinler Türkçe arayüzden (`src/i18n/tr.json`, `956a6bac`), davranışlar koddan alındı ve otomatik olanlar emülatörde koşuldu.

**Ortak ön koşullar**
- Test ortamı (apiv3): `scripts/build-android.sh test` ile derlenen paket. Emülatör `MF_QA_Pixel` (Türkçe, konum İstanbul) ya da uygulama dili Türkçe olan telefon.
- Her otomatik test temiz başlar: uygulama verisi silinerek açılır, karşılama ekranı gelir.
- Doğrulama senaryolarında yazılan e-postalar `example.com` alan adındadır; hiçbir gerçek hesaba ait olamaz. "Dummy123!" bir şifre değil, örnek metindir.
- Hesap gerektiren senaryolar panelin Hesaplar sayfasındaki hasta hesabıyla koşulur (koşuya `MAESTRO_PATIENT_*` olarak geçer). Şifre ve kod hiçbir yere yazılmaz.
- "Sıfırlama Bağlantısı Gönder" ve yeni bir e-postayla "Hesap oluştur" gerçek e-posta gönderir: yalnız ekibin test posta kutusuyla ve onayla.
- Ekrandaki geri oku etiketsiz olduğu için geri dönüşler Android'in geri tuşuyla yapılır; bu testler `android-only` etiketlidir.

## Senaryo listesi

| Kimlik | Başlık | Öncelik | Otomasyon |
|---|---|---|---|
| TC-GIRIS-001 | Giriş ekranının ilk görünümü | P1 | otomatik |
| TC-GIRIS-003 | Boş formla giriş | P1 | otomatik |
| TC-GIRIS-004 | Geçersiz e-posta biçimiyle giriş | P1 | otomatik |
| TC-GIRIS-005 | Üç karakterden kısa kullanıcı adı | P1 | otomatik |
| TC-GIRIS-006 | Geçersiz karakterli kullanıcı adı | P1 | otomatik |
| TC-GIRIS-007 | Elli karakterden uzun kullanıcı adı | P2 | otomatik (bilinen hata) |
| TC-GIRIS-008 | Boş şifreyle giriş | P1 | otomatik |
| TC-GIRIS-009 | Yalnız boşluktan oluşan şifre | P2 | otomatik |
| TC-GIRIS-010 | Uyarının yazmaya başlayınca kaybolması | P2 | otomatik |
| TC-GIRIS-011 | Şifreyi göster ve gizle | P2 | otomatik |
| TC-GIRIS-012 | Yanlış şifreyle giriş | P1 | otomatik |
| TC-GIRIS-013 | E-posta ve şifreyle giriş | P1 | otomatik |
| TC-GIRIS-014 | Kullanıcı adı ve şifreyle giriş | P1 | engelli: test hesabı |
| TC-GIRIS-015 | Kimlik yazmadan "Şifremi Unuttum" | P2 | otomatik |
| TC-GIRIS-016 | Misafir olarak devam et | P2 | otomatik |
| TC-GIRIS-017 | Giriş ekranından geri dönüş | P2 | otomatik (Android) |
| TC-GIRIS-018 | Misafirin giriş penceresini geri tuşuyla kapatma | P2 | otomatik (Android) |
| TC-GIRIS-021 | Oturumun yeniden açılışta korunması | P2 | otomatik |
| TC-GIRIS-022 | Kimlikle şifre sıfırlama bağlantısı | P2 | engelli: e-posta kodu |
| TC-GIRIS-023 | Sekme değişince formun durumu | P2 | otomatik |
| TC-GIRIS-024 | "Şifremi Unuttum"dan geri dönüş | P2 | otomatik (Android) |
| TC-GIRIS-101 | "Kayıt Ol" sekmesi | P1 | otomatik |
| TC-GIRIS-102 | Kayıtta boş e-posta | P1 | otomatik |
| TC-GIRIS-103 | Kayıtta geçersiz e-posta biçimi | P1 | otomatik |
| TC-GIRIS-104 | Kayıtta kullanıcı adı | P2 | otomatik |
| TC-GIRIS-105 | Kayıtlı e-postayla "Kayıt Ol" | P1 | otomatik |
| TC-GIRIS-106 | Yeni e-postayla kod penceresi | P1 | engelli: e-posta kodu |
| TC-GIRIS-107 | Kod tamamlanmadan "Devam Et" | P2 | engelli: e-posta kodu |
| TC-GIRIS-108 | Yanlış doğrulama kodu | P1 | engelli: e-posta kodu |
| TC-GIRIS-109 | Kodu tekrar gönderme sayacı | P2 | engelli: e-posta kodu |
| TC-GIRIS-110 | Kayıt formu doğrulamaları | P1 | engelli: e-posta kodu |
| TC-GIRIS-111 | Kullanıcı adının kendiliğinden dolması | P2 | engelli: e-posta kodu |
| TC-GIRIS-112 | "Kullanım Koşulları" bağlantısı | P2 | engelli: e-posta kodu |
| TC-GIRIS-113 | Kayıt formundan geri dönüş | P2 | engelli: e-posta kodu |
| TC-GIRIS-114 | Kaydı tamamlama | P1 | engelli: e-posta kodu, onay gerekli |
| TC-GIRIS-115 | Kayıttan sonra keşfetme | P2 | engelli: e-posta kodu, onay gerekli |

### TC-GIRIS-001 · Giriş ekranının ilk görünümü

- **Öncelik:** P1 · **Rol:** Misafir · **İlgili risk:** #2
- **Kaynak:** qa-automation LGN-001, LGN-002, LGN-019, LGN-020
- **Ön koşul ve test verisi:** Temiz başlangıç, karşılama ekranı.
- **Teknik:** Ekran denetimi (smoke).
- **Otomasyon:** Otomatik: `maestro/flows/auth/signin-screen.yaml` (1).

**Adımlar**
1. Karşılama ekranında "Giriş / Kayıt"a dokun.

**Beklenen sonuç**
- 1: "Medifinder'a Hoş Geldiniz" ve "Sağlık ağımıza katılmak için giriş yapın veya kayıt olun." görünür. "Giriş Yap" sekmesi seçili, "Kayıt Ol" seçili değil. "E-posta veya kullanıcı adı" ve "Şifre" alanları, şifre göstergesi, "Şifreni mi unuttun?", "Giriş Yap" düğmesi ve "Google ile devam et" vardır. "Apple ile giriş yap" yalnız iOS'ta görünür, Android'de yoktur.

### TC-GIRIS-003 · Boş formla giriş

- **Öncelik:** P1 · **Rol:** Misafir · **İlgili risk:** #2
- **Kaynak:** qa-automation LGN-003
- **Ön koşul ve test verisi:** Giriş ekranı, alanlar boş.
- **Teknik:** Denklik sınıfları: boş girdi.
- **Otomasyon:** Otomatik: `maestro/flows/auth/signin-empty-identifier.yaml` (1).

**Adımlar**
1. Hiçbir şey yazmadan "Giriş Yap"a dokun.

**Beklenen sonuç**
- 1: "E-posta, kullanıcı adı veya telefon zorunludur" görünür; aynı anda "Şifre zorunludur" görünmez (önce kimlik denetlenir). Ekran değişmez, sunucuya istek gitmez.

### TC-GIRIS-004 · Geçersiz e-posta biçimiyle giriş

- **Öncelik:** P1 · **Rol:** Misafir · **İlgili risk:** #2
- **Kaynak:** qa-automation LGN-004
- **Ön koşul ve test verisi:** Giriş ekranı. Kimlik: `abc@`.
- **Teknik:** Denklik sınıfları: biçimi bozuk e-posta.
- **Otomasyon:** Otomatik: `maestro/flows/auth/signin-invalid-email.yaml` (1).

**Adımlar**
1. Kimlik alanına `abc@` yaz, "Giriş Yap"a dokun.

**Beklenen sonuç**
- 1: "Lütfen geçerli bir e-posta adresi girin" görünür; şifre uyarısı yoktur, ekran değişmez.

### TC-GIRIS-005 · Üç karakterden kısa kullanıcı adı

- **Öncelik:** P1 · **Rol:** Misafir · **İlgili risk:** #2
- **Kaynak:** qa-automation LGN-005
- **Ön koşul ve test verisi:** Giriş ekranı. Kimlik: `ab`.
- **Teknik:** Sınır değer analizi: en az 3 karakter; 2 karakter denenir.
- **Otomasyon:** Otomatik: `maestro/flows/auth/signin-username-too-short.yaml` (1).

**Adımlar**
1. Kimlik alanına `ab` yaz, "Giriş Yap"a dokun.

**Beklenen sonuç**
- 1: "Kullanıcı adı en az 3 karakter olmalıdır." görünür; ekran değişmez.

### TC-GIRIS-006 · Geçersiz karakterli kullanıcı adı

- **Öncelik:** P1 · **Rol:** Misafir · **İlgili risk:** #2
- **Kaynak:** qa-automation LGN-006
- **Ön koşul ve test verisi:** Giriş ekranı. Kimlik: `ab cd!`.
- **Teknik:** Denklik sınıfları: izin verilmeyen karakter (boşluk, ünlem).
- **Otomasyon:** Otomatik: `maestro/flows/auth/signin-username-invalid-chars.yaml` (1).

**Adımlar**
1. Kimlik alanına `ab cd!` yaz, "Giriş Yap"a dokun.

**Beklenen sonuç**
- 1: "Lütfen geçerli bir kullanıcı adı girin" görünür; ekran değişmez.

### TC-GIRIS-007 · Elli karakterden uzun kullanıcı adı

- **Öncelik:** P2 · **Rol:** Misafir · **İlgili risk:** #2
- **Kaynak:** qa-automation LGN-007
- **Ön koşul ve test verisi:** Giriş ekranı. Kimlik: 51 tane `a`.
- **Teknik:** Sınır değer analizi: en fazla 50 karakter (`src/constants/username.ts`); 51 karakter denenir.
- **Otomasyon:** Otomatik: `maestro/flows/auth/signin-username-too-long.yaml` (1), `known-bug` etiketiyle: BUG-001 düzelene kadar kalır.

**Adımlar**
1. Kimlik alanına 51 karakterlik `aaaa…a` yaz, "Giriş Yap"a dokun.

**Beklenen sonuç**
- 1: Kimlik reddedilir ve "Kullanıcı adı en fazla 50 karakter olmalıdır." görünür. Bilinen hata (BUG-001): mesaj "en fazla 150 karakter" diyor; uygulanan sınır 50.

### TC-GIRIS-008 · Boş şifreyle giriş

- **Öncelik:** P1 · **Rol:** Misafir · **İlgili risk:** #2
- **Kaynak:** qa-automation LGN-008
- **Ön koşul ve test verisi:** Giriş ekranı. Kimlik: `qa.validation@example.com`, şifre boş.
- **Teknik:** Denklik sınıfları: geçerli kimlik, boş şifre.
- **Otomasyon:** Otomatik: `maestro/flows/auth/signin-empty-password.yaml` (1).

**Adımlar**
1. Kimliği yaz, şifreyi boş bırakıp "Giriş Yap"a dokun.

**Beklenen sonuç**
- 1: Yalnız "Şifre zorunludur" görünür; kimlik uyarıları ("E-posta, kullanıcı adı veya telefon zorunludur", "Lütfen geçerli bir e-posta adresi girin") yoktur. Ekran değişmez, sunucuya istek gitmez.

### TC-GIRIS-009 · Yalnız boşluktan oluşan şifre

- **Öncelik:** P2 · **Rol:** Misafir · **İlgili risk:** #2
- **Kaynak:** qa-automation LGN-009
- **Ön koşul ve test verisi:** Giriş ekranı. Kimlik: `qa.validation@example.com`, şifre: üç boşluk.
- **Teknik:** Denklik sınıfları: yalnız boşluk (şifre denetimden önce kırpılır).
- **Otomasyon:** Otomatik: `maestro/flows/auth/signin-whitespace-password.yaml` (1–2).

**Adımlar**
1. Kimliği yaz, şifre alanına üç boşluk yaz.
2. "Giriş Yap"a dokun.

**Beklenen sonuç**
- 1: Şifre alanında üç gizli karakter görünür.
- 2: "Şifre zorunludur" görünür; ekran değişmez.

### TC-GIRIS-010 · Uyarının yazmaya başlayınca kaybolması

- **Öncelik:** P2 · **Rol:** Misafir · **İlgili risk:** #2
- **Kaynak:** qa-automation LGN-010
- **Ön koşul ve test verisi:** Giriş ekranı.
- **Teknik:** Durum geçişi: uyarı var → yazılınca yok.
- **Otomasyon:** Otomatik: `maestro/flows/auth/signin-error-clears-on-typing.yaml` (1–2).

**Adımlar**
1. Boş formla "Giriş Yap"a dokun.
2. Kimlik alanına tek bir harf (`q`) yaz.

**Beklenen sonuç**
- 1: "E-posta, kullanıcı adı veya telefon zorunludur" görünür.
- 2: Uyarı hemen kaybolur.

### TC-GIRIS-011 · Şifreyi göster ve gizle

- **Öncelik:** P2 · **Rol:** Misafir · **İlgili risk:** #2
- **Kaynak:** qa-automation LGN-011
- **Ön koşul ve test verisi:** Giriş ekranı. Şifre alanına örnek metin: `Dummy123!`.
- **Teknik:** Durum geçişi: gizli → açık → gizli.
- **Otomasyon:** Otomatik: `maestro/flows/auth/signin-password-visibility.yaml` (1–3).

**Adımlar**
1. Şifre alanına `Dummy123!` yaz.
2. Şifre göstergesine dokun.
3. Göstergeye bir kez daha dokun.

**Beklenen sonuç**
- 1: Şifre gizli (dokuz nokta) görünür, metin görünmez.
- 2: `Dummy123!` açıkça görünür; düğmenin erişilebilirlik etiketi "gizle"ye döner.
- 3: Şifre yine gizlenir; etiket "göster"e döner.
- Not (BUG-002): düğmenin etiketleri koddan İngilizce gelir ("Show password", "Hide password"); Türkçe arayüzde ekran okuyucu İngilizce okur.

### TC-GIRIS-012 · Yanlış şifreyle giriş

- **Öncelik:** P1 · **Rol:** Hasta · **İlgili risk:** #2
- **Kaynak:** qa-automation LGN-012
- **Ön koşul ve test verisi:** Hasta hesabının e-postası, bilerek yanlış yazılmış bir şifre. Tek deneme (hesabın kilitlenmemesi için).
- **Teknik:** Denklik sınıfları: kayıtlı kimlik, yanlış şifre.
- **Otomasyon:** Otomatik: `maestro/flows/auth/signin-wrong-password.yaml` (1). Her koşuda tek yanlış şifre denemesi, ardından doğru girişle başarısız deneme sayacı sıfırlanır (hesap kilitlenmesin).

**Adımlar**
1. Hesabın e-postasını ve yanlış bir şifreyi yazıp "Giriş Yap"a dokun.

**Beklenen sonuç**
- 1: Şifre alanının altında sunucunun mesajı "E-posta/Kullanıcı Adı veya şifre hatalı." görünür; aynı mesaj üstte "Hata" başlıklı bildirimde de çıkar (sunucu mesaj göndermezse yerine "Giriş yapılamadı. Bilgilerinizi kontrol edin."). Giriş ekranında kalınır. (Cihazda görüldü, 2026-11-04.)

### TC-GIRIS-013 · E-posta ve şifreyle giriş

- **Öncelik:** P1 · **Rol:** Hasta · **İlgili risk:** #2
- **Kaynak:** qa-automation LGN-013
- **Ön koşul ve test verisi:** Hasta hesabı (`MAESTRO_PATIENT_EMAIL`, `MAESTRO_PATIENT_PASSWORD`).
- **Teknik:** Denklik sınıfları: kayıtlı e-posta, doğru şifre.
- **Otomasyon:** Otomatik: `maestro/flows/auth/signin-email-password.yaml` (1). Android'de OneSignal anahtarı olmayan pakette giriş donar (BUG-003); bu yüzden Android test paketimiz OneSignal'a hiçbir projeye ait olmayan bir kimlik verir.

**Adımlar**
1. Hesabın e-postasını ve şifresini yazıp "Giriş Yap"a dokun.

**Beklenen sonuç**
- 1: Ana sekmeler açılır ("Ana Sayfa"); giriş ekranı kapanır.

### TC-GIRIS-014 · Kullanıcı adı ve şifreyle giriş

- **Öncelik:** P1 · **Rol:** Hasta · **İlgili risk:** #2
- **Kaynak:** qa-automation LGN-014
- **Ön koşul ve test verisi:** Hasta hesabının kullanıcı adı (`MAESTRO_PATIENT_USERNAME`) ve şifresi.
- **Teknik:** Denklik sınıfları: kimlik olarak kullanıcı adı.
- **Otomasyon:** Engelli. Engel: test hesabı (Hesaplar'da hasta hesabının kullanıcı adı kayıtlı değil).

**Adımlar**
1. Kullanıcı adını ve şifreyi yazıp "Giriş Yap"a dokun.

**Beklenen sonuç**
- 1: Ana sekmeler açılır ("Ana Sayfa").

### TC-GIRIS-015 · Kimlik yazmadan "Şifremi Unuttum"

- **Öncelik:** P2 · **Rol:** Misafir · **İlgili risk:** #2
- **Kaynak:** qa-automation LGN-015
- **Ön koşul ve test verisi:** Giriş ekranı, kimlik alanı boş.
- **Teknik:** Denklik sınıfları: kimliksiz istek.
- **Otomasyon:** Otomatik: `maestro/flows/auth/forgot-password-without-identifier.yaml` (1–2).

**Adımlar**
1. "Şifreni mi unuttun?"a dokun.
2. "Sıfırlama Bağlantısı Gönder"e dokun.

**Beklenen sonuç**
- 1: "Şifremi Unuttum" ekranı açılır; hesap yerinde "Hesap seçilmedi" yazar.
- 2: "Lütfen geri dönüp önce e-posta, telefon veya kullanıcı adınızı girin." görünür; ekran değişmez, e-posta gönderilmez.

### TC-GIRIS-016 · Misafir olarak devam et

- **Öncelik:** P2 · **Rol:** Misafir · **İlgili risk:** #2
- **Kaynak:** qa-automation LGN-016
- **Ön koşul ve test verisi:** Temiz başlangıç, karşılama ekranı.
- **Teknik:** Durum geçişi: oturumsuz → misafir.
- **Otomasyon:** Otomatik: `maestro/flows/auth/continue-as-guest.yaml` (1).

**Adımlar**
1. Karşılama ekranında "Misafir olarak devam et"e dokun.

**Beklenen sonuç**
- 1: Alttaki sekmeler görünür: "Ana Sayfa", "Keşfet", "Topluluk", "Mesajlar", "Sen". Ana sayfanın üstünde "Giriş yap" vardır; "Giriş / Kayıt" görünmez.

### TC-GIRIS-017 · Giriş ekranından geri dönüş

- **Öncelik:** P2 · **Rol:** Misafir · **İlgili risk:** #2
- **Kaynak:** qa-automation LGN-017
- **Ön koşul ve test verisi:** Giriş ekranı. Android (geri tuşu).
- **Teknik:** Durum geçişi: giriş ekranı → karşılama.
- **Otomasyon:** Otomatik: `maestro/flows/auth/signin-back-to-welcome.yaml` (1), yalnız Android.

**Adımlar**
1. Giriş ekranında geri tuşuna bas.

**Beklenen sonuç**
- 1: Karşılama ekranı geri gelir ("Giriş / Kayıt", "Misafir olarak devam et"); giriş ekranının başlığı görünmez.

### TC-GIRIS-018 · Misafirin giriş penceresini geri tuşuyla kapatma

- **Öncelik:** P2 · **Rol:** Misafir · **İlgili risk:** #2
- **Kaynak:** qa-automation LGN-018 (regresyon: `e955b5c6`, MF-4938)
- **Ön koşul ve test verisi:** Misafir ana sayfası. Android (geri tuşu).
- **Teknik:** Durum geçişi: pencere açık → kapalı.
- **Otomasyon:** Otomatik: `maestro/flows/auth/guest-auth-sheet-back.yaml` (1–2), yalnız Android.

**Adımlar**
1. Ana sayfanın üstündeki "Giriş yap"a dokun.
2. Geri tuşuna bas.

**Beklenen sonuç**
- 1: Alttan giriş penceresi açılır: "Medifinder'a Hoş Geldiniz" ve "E-posta veya kullanıcı adı" görünür.
- 2: Pencere kapanır, uygulama kapanmaz; misafir ana sayfası ("Ana Sayfa") görünür.

### TC-GIRIS-021 · Oturumun yeniden açılışta korunması

- **Öncelik:** P2 · **Rol:** Hasta · **İlgili risk:** #2
- **Kaynak:** qa-automation LGN-021
- **Ön koşul ve test verisi:** Hasta hesabıyla girilmiş oturum.
- **Teknik:** Durum geçişi: oturumlu → uygulama kapatılıp açılır.
- **Otomasyon:** Otomatik: `maestro/flows/auth/signin-session-kept.yaml` (1).

**Adımlar**
1. Uygulamayı kapat (verisini silmeden) ve yeniden aç.

**Beklenen sonuç**
- 1: Oturum açık kalır: ana sekmeler açılır, giriş ekranı gelmez.

### TC-GIRIS-022 · Kimlikle şifre sıfırlama bağlantısı

- **Öncelik:** P2 · **Rol:** Hasta · **İlgili risk:** #2
- **Kaynak:** qa-automation LGN-022
- **Ön koşul ve test verisi:** Hasta hesabının e-postası; e-posta ekibin test posta kutusuna gelir.
- **Teknik:** Denklik sınıfları: kayıtlı kimlik.
- **Otomasyon:** Engelli. Engel: e-posta kodu (bağlantı test posta kutusuna gelir).

**Adımlar**
1. Kimlik alanına hesabın e-postasını yaz, "Şifreni mi unuttun?"a dokun.
2. "Sıfırlama Bağlantısı Gönder"e dokun.

**Beklenen sonuç**
- 1: "Şifremi Unuttum" ekranı yazılan e-postayı gösterir.
- 2: "Bağlantı Gönderildi" bildirimi ve "Şifre sıfırlama bağlantısı e-postanıza gönderildi." görünür; e-posta test posta kutusuna gelir.

### TC-GIRIS-023 · Sekme değişince formun durumu

- **Öncelik:** P2 · **Rol:** Misafir · **İlgili risk:** #2
- **Kaynak:** qa-automation LGN-023
- **Ön koşul ve test verisi:** Giriş ekranı. Kimlik: `qa.tab@example.com`, şifre: `Dummy123!`.
- **Teknik:** Durum geçişi: Giriş Yap → Kayıt Ol → Giriş Yap (`handleAuthModeChange`, `WelcomeScreen.tsx`).
- **Otomasyon:** Otomatik: `maestro/flows/auth/signin-tab-switch-keeps-email.yaml` (1–3).

**Adımlar**
1. Kimliği yaz, şifre boşken "Giriş Yap"a dokun; sonra şifreyi yaz.
2. "Kayıt Ol" sekmesine geç.
3. "Giriş Yap" sekmesine geri dön.

**Beklenen sonuç**
- 1: "Şifre zorunludur" görünür; şifre yazılınca alan gizli karakterlerle dolar.
- 2: "Kayıt Ol" seçili; e-posta korunur, "Hesap oluştur" görünür. Şifre alanı, şifre uyarısı ve "Şifreni mi unuttun?" yoktur.
- 3: "Giriş Yap" seçili; e-posta korunur, şifre alanı geri gelir ama boştur; "Şifreni mi unuttun?" görünür.

### TC-GIRIS-024 · "Şifremi Unuttum"dan geri dönüş

- **Öncelik:** P2 · **Rol:** Misafir · **İlgili risk:** #2
- **Kaynak:** qa-automation LGN-024
- **Ön koşul ve test verisi:** Giriş ekranı. Kimlik: `qa.forgot@example.com`, şifre: `Dummy123!`. Android (geri tuşu). "Sıfırlama Bağlantısı Gönder"e dokunulmaz.
- **Teknik:** Durum geçişi: giriş ekranı → Şifremi Unuttum → giriş ekranı.
- **Otomasyon:** Otomatik: `maestro/flows/auth/forgot-password-back-keeps-form.yaml` (1–3), yalnız Android.

**Adımlar**
1. Kimliği ve şifreyi yaz.
2. "Şifreni mi unuttun?"a dokun.
3. Geri tuşuna bas.

**Beklenen sonuç**
- 1: Şifre gizli karakterlerle görünür.
- 2: "Şifremi Unuttum" ekranı yazılan e-postayı gösterir ("Hesap seçilmedi" değil); "Sıfırlama Bağlantısı Gönder" görünür.
- 3: Giriş ekranına dönülür; "Giriş Yap" sekmesi seçili, e-posta ve şifre yerinde durur.

### TC-GIRIS-101 · "Kayıt Ol" sekmesi

- **Öncelik:** P1 · **Rol:** Misafir · **İlgili risk:** #2
- **Kaynak:** qa-automation REG-001
- **Ön koşul ve test verisi:** Giriş ekranı.
- **Teknik:** Ekran denetimi (smoke).
- **Otomasyon:** Otomatik: `maestro/flows/auth/register-tab.yaml` (1).

**Adımlar**
1. "Kayıt Ol" sekmesine dokun.

**Beklenen sonuç**
- 1: "Kayıt Ol" seçili; "E-posta adresiniz" alanı, "Hesap oluştur" ve "Google ile devam et" görünür. Şifre alanı ve "Şifreni mi unuttun?" yoktur: kayıt yalnız e-postayla başlar.

### TC-GIRIS-102 · Kayıtta boş e-posta

- **Öncelik:** P1 · **Rol:** Misafir · **İlgili risk:** #2
- **Kaynak:** qa-automation REG-002
- **Ön koşul ve test verisi:** "Kayıt Ol" sekmesi, e-posta boş.
- **Teknik:** Denklik sınıfları: boş girdi.
- **Otomasyon:** Otomatik: `maestro/flows/auth/register-empty-email.yaml` (1).

**Adımlar**
1. E-posta boşken "Hesap oluştur"a dokun.

**Beklenen sonuç**
- 1: "E-posta, kullanıcı adı veya telefon zorunludur" görünür; kod penceresi açılmaz.
- Olası hata: alan yalnız e-posta kabul ettiği halde mesaj kullanıcı adı ve telefondan söz ediyor (ürün kararı bekliyor).

### TC-GIRIS-103 · Kayıtta geçersiz e-posta biçimi

- **Öncelik:** P1 · **Rol:** Misafir · **İlgili risk:** #2
- **Kaynak:** qa-automation REG-003
- **Ön koşul ve test verisi:** "Kayıt Ol" sekmesi. E-posta: `abc@`.
- **Teknik:** Denklik sınıfları: biçimi bozuk e-posta.
- **Otomasyon:** Otomatik: `maestro/flows/auth/register-invalid-email.yaml` (1).

**Adımlar**
1. `abc@` yaz, "Hesap oluştur"a dokun.

**Beklenen sonuç**
- 1: "Lütfen geçerli bir e-posta adresi girin" görünür; kod penceresi ("Doğrulama kodunu gir") açılmaz.

### TC-GIRIS-104 · Kayıtta kullanıcı adı

- **Öncelik:** P2 · **Rol:** Misafir · **İlgili risk:** #2
- **Kaynak:** qa-automation REG-004
- **Ön koşul ve test verisi:** "Kayıt Ol" sekmesi. Girdi: `testuser`.
- **Teknik:** Denklik sınıfları: e-posta yerine kullanıcı adı.
- **Otomasyon:** Otomatik: `maestro/flows/auth/register-username-rejected.yaml` (1).

**Adımlar**
1. `testuser` yaz, "Hesap oluştur"a dokun.

**Beklenen sonuç**
- 1: "Lütfen geçerli bir e-posta adresi girin" görünür; kod penceresi açılmaz.

### TC-GIRIS-105 · Kayıtlı e-postayla "Kayıt Ol"

- **Öncelik:** P1 · **Rol:** Hasta · **İlgili risk:** #2
- **Kaynak:** qa-automation REG-005
- **Ön koşul ve test verisi:** Hasta hesabının e-postası. Sunucu e-postanın kayıtlı olup olmadığına bakar; kod gönderilmez, hesap açılmaz.
- **Teknik:** Denklik sınıfları: kayıtlı e-posta.
- **Otomasyon:** Otomatik: `maestro/flows/auth/register-registered-email.yaml` (1–2).

**Adımlar**
1. "Kayıt Ol" sekmesinde kayıtlı e-postayı yaz, "Hesap oluştur"a dokun.
2. Alanın altındaki "Giriş yap"a dokun.

**Beklenen sonuç**
- 1: "Bu e-posta zaten kayıtlı. Giriş yapabilirsiniz." ve "Giriş yap" bağlantısı görünür; kod penceresi açılmaz.
- 2: "Giriş Yap" sekmesi açılır, e-posta korunur.

### TC-GIRIS-106 · Yeni e-postayla kod penceresi

- **Öncelik:** P1 · **Rol:** Misafir · **İlgili risk:** #2
- **Kaynak:** qa-automation REG-006
- **Ön koşul ve test verisi:** Ekibin test posta kutusunun daha önce kullanılmamış bir takma adı. Sunucu bu adrese kod gönderir.
- **Teknik:** Denklik sınıfları: kayıtsız e-posta.
- **Otomasyon:** Engelli. Engel: e-posta kodu (kod test posta kutusuna gelir; onayla koşulur).

**Adımlar**
1. "Kayıt Ol" sekmesinde yeni e-postayı yaz, "Hesap oluştur"a dokun.

**Beklenen sonuç**
- 1: "Doğrulama kodunu gir" penceresi açılır ve yazılan e-postayı gösterir.

### TC-GIRIS-107 · Kod tamamlanmadan "Devam Et"

- **Öncelik:** P2 · **Rol:** Misafir · **İlgili risk:** #2
- **Kaynak:** qa-automation REG-007
- **Ön koşul ve test verisi:** Kod penceresi açık (TC-GIRIS-106).
- **Teknik:** Sınır değer analizi: 6 hanelik kodun 5 hanesi.
- **Otomasyon:** Engelli. Engel: e-posta kodu (pencere ancak e-posta gönderilince açılır).

**Adımlar**
1. Koda 5 hane (`12345`) yaz.

**Beklenen sonuç**
- 1: "Devam Et" pasiftir; altı hane tamamlanınca etkinleşir.

### TC-GIRIS-108 · Yanlış doğrulama kodu

- **Öncelik:** P1 · **Rol:** Misafir · **İlgili risk:** #2
- **Kaynak:** qa-automation REG-008
- **Ön koşul ve test verisi:** Kod penceresi açık. Kod: `000000`.
- **Teknik:** Denklik sınıfları: yanlış kod.
- **Otomasyon:** Engelli. Engel: e-posta kodu.

**Adımlar**
1. Yanlış altı haneyi yaz, "Devam Et"e dokun.

**Beklenen sonuç**
- 1: "Geçersiz kod" görünür; kayıt formuna geçilmez.

### TC-GIRIS-109 · Kodu tekrar gönderme sayacı

- **Öncelik:** P2 · **Rol:** Misafir · **İlgili risk:** #2
- **Kaynak:** qa-automation REG-009
- **Ön koşul ve test verisi:** Kod penceresi yeni açılmış.
- **Teknik:** Durum geçişi: sayaç → tekrar gönderilebilir.
- **Otomasyon:** Engelli. Engel: e-posta kodu.

**Adımlar**
1. Pencereyi izle.

**Beklenen sonuç**
- 1: Önce "{{count}} saniye içinde tekrar gönder" geri sayar, sonra "Kodu tekrar gönder" etkinleşir.

### TC-GIRIS-110 · Kayıt formu doğrulamaları

- **Öncelik:** P1 · **Rol:** Misafir · **İlgili risk:** #2
- **Kaynak:** qa-automation REG-010
- **Ön koşul ve test verisi:** Doğru kodla açılmış kayıt formu (`CreateProfileScreen.tsx`).
- **Teknik:** Karar tablosu: boş ad ve soyad, kısa şifre, eşleşmeyen şifre, koşullar onaysız, ülke seçilmemiş.
- **Otomasyon:** Engelli. Engel: e-posta kodu.

**Adımlar**
1. Formu her seferinde bir eksikle gönder ("Kaydı Tamamla").

**Beklenen sonuç**
- 1: Her eksik için kendi mesajı görünür (doğrulanmalı: mesajlar ilk koşuda buraya işlenir); hesap açılmaz.

### TC-GIRIS-111 · Kullanıcı adının kendiliğinden dolması

- **Öncelik:** P2 · **Rol:** Misafir · **İlgili risk:** #2
- **Kaynak:** qa-automation REG-011
- **Ön koşul ve test verisi:** Kayıt formu.
- **Teknik:** Denklik sınıfları: ad ve soyad girilmiş.
- **Otomasyon:** Engelli. Engel: e-posta kodu.

**Adımlar**
1. Ad ve soyadı yaz.

**Beklenen sonuç**
- 1: Kullanıcı adı alanı küçük harflerle kendiliğinden dolar.

### TC-GIRIS-112 · "Kullanım Koşulları" bağlantısı

- **Öncelik:** P2 · **Rol:** Misafir · **İlgili risk:** #2
- **Kaynak:** qa-automation REG-012
- **Ön koşul ve test verisi:** Kayıt formu: e-postadaki kod girildikten sonra açılan profil formu, bazı alanlar dolu. Aynı onay satırı Google ile kayıtta ve eksik profilin tamamlanmasında da çıkar.
- **Teknik:** Durum geçişi: form → belge → form.
- **Otomasyon:** Engelli. Engel: e-posta kodu (onay satırı yalnız koddan sonraki profil formunda).

**Adımlar**
1. Formun altındaki onay cümlesinde ("Kullanım koşullarını ve gizlilik politikasını okudum, kabul ediyorum. Sağlık verilerim yalnızca açık rızamla işlenir.") "Kullanım koşullarını" bağlantısına dokun.
2. Belgeyi sol üstteki kapatma (X) simgesiyle kapat.

**Beklenen sonuç**
- 1: Kullanım koşulları belgesi tam ekran açılır, başlığı "Kullanım Koşulları"dır. Olası hata: kod başlığa bağlantının metnini veriyor, başlık "Kullanım koşullarını" çıkabilir. Bağlantıya dokunmak onay kutusunu işaretlemez (doğrulanmalı).
- 2: Forma dönülür, yazılanlar korunur (doğrulanmalı).

### TC-GIRIS-113 · Kayıt formundan geri dönüş

- **Öncelik:** P2 · **Rol:** Misafir · **İlgili risk:** #2
- **Kaynak:** qa-automation REG-013
- **Ön koşul ve test verisi:** Kayıt formu, bazı alanlar dolu.
- **Teknik:** Durum geçişi: form → giriş ekranı.
- **Otomasyon:** Engelli. Engel: e-posta kodu.

**Adımlar**
1. Geri dön.

**Beklenen sonuç**
- 1: Giriş ekranı açılır; kayıt taslağı silinir.

### TC-GIRIS-114 · Kaydı tamamlama

- **Öncelik:** P1 · **Rol:** Misafir · **İlgili risk:** #2
- **Kaynak:** qa-automation REG-014
- **Ön koşul ve test verisi:** Doğru kodla açılmış form; test posta kutusunun yeni bir takma adı. Gerçek bir hesap açar.
- **Teknik:** Durum geçişi: misafir → yeni hesap.
- **Otomasyon:** Engelli. Engel: e-posta kodu; onay gerekli (test sunucusunda gerçek hesap açılır).

**Adımlar**
1. Bütün alanları doldur, koşulları onayla, "Kaydı Tamamla"ya dokun.

**Beklenen sonuç**
- 1: "Hoş geldiniz, {{name}}" karşılaması açılır.

### TC-GIRIS-115 · Kayıttan sonra keşfetme

- **Öncelik:** P2 · **Rol:** Hasta · **İlgili risk:** #2
- **Kaynak:** qa-automation REG-015
- **Ön koşul ve test verisi:** TC-GIRIS-114 tamamlanmış.
- **Teknik:** Durum geçişi: karşılama → ana sekmeler.
- **Otomasyon:** Engelli. Engel: e-posta kodu; onay gerekli (TC-GIRIS-114'e bağlı).

**Adımlar**
1. "MediFinder'ı keşfet"e dokun.

**Beklenen sonuç**
- 1: Ana sekmeler açılır ("Ana Sayfa").

## Otomasyona alınmayanlar

| Konu | Neden |
|---|---|
| Telefonla giriş ve eski kayıt ekranı (`SignUp`) | `PHONE_LOGIN_ENABLED=false`: uygulamada ulaşılamaz |
| Apple ile giriş | Yalnız iOS; Apple hesabı ister |
| Google ile girişin tamamlanması | Google'ın kendi hesap ekranı; yalnız düğmenin varlığı denetlenir (TC-GIRIS-001) |
| Ekrandaki geri okları | Etiketsiz: seçmek için koordinat gerekir; Android'de geri tuşu kullanılır |
