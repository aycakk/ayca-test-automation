# Giriş, MediFinder ile giriş ve şifre

Kimlik öneki: `TC-DC-GIRIS`. Giriş yöntemi seçimi (ilk ekran), "E-posta ile giriş" ve doğrulamaları, "doktor hesabı değil" (`not_practitioner`) hatası, "MediFinder ile giriş yap" (uygulama içi MF sayfası, dönüş bağlantısı, kod hataları), "Şifremi unuttum" (kodla şifre yenileme) ve Ayarlar › Profil › "Giriş ve güvenlik" › Şifre (şifre oluşturma ve değiştirme). Okuma kuralları: panelin `projects/medifinder/test-cases/README.md` biçimi.

Senaryolar dc-mobile `origin/dev` commit `e12b821`'in (12 Kasım 2026) kodundan yazıldı. Tırnak içindeki metinler `src/i18n/locales/tr.json`'dan (`auth.*`, `errors.*`, `profile.*`), davranışlar şu dosyalardan: `src/app/(auth)/login.tsx`, `email-login.tsx`, `forgot-password.tsx`, `medifinder.tsx`, `src/app/auth/mf.tsx`, `src/app/(app)/settings/password.tsx`, `src/app/(app)/settings/profile.tsx`, `src/features/auth/` (`medifinder.ts`, `use-medifinder-sign-in.ts`, `sections/login-form.tsx`, `password-field.tsx`, `medifinder-web-sheet.tsx`, `medifinder-result-dialog.tsx`), `src/api/errors.ts`, `src/lib/env.ts`, `app.json`, `eas.json`; bağlam için `BACKEND_TODO.md` (madde 54, 55), `docs/medifinder-web-login-intent.md`, `docs/well-known-doctorcalendar.md`. Geliştiricinin bu alanda Maestro akışı yok (`.maestro/subflows/login.yaml` yalnız geliştirme paketindeki `dev-login` bağlantısını kullanıyor).

**"Şifremi unuttum" nereye gidiyor:** `e12b821`'de "E-posta ile giriş" ekranındaki "Şifremi unuttum" uygulamanın kendi "Şifremi Unuttum" ekranını açıyor (DOC-602: kod gönder, kodu ve yeni şifreyi gir). DOC-636'da yazan MediFinder'ın şifre sıfırlama sayfasına yönlendirme artık bu ekranın altındaki "MediFinder şifremi yenile" bağlantısında duruyor. `auth.forgot.body` ve `auth.forgot.action` metinleri kodda kullanılmıyor.

## Güvenlik kuralı

- **Ortak test hesaplarının (`dolu`, `bos`) şifresi hiçbir koşulda değiştirilmez ve sıfırlanmaz.** Geliştiricinin `dev-login` bağlantısı ve otomatik testleri bu şifrelerle giriyor; değişirse hepsi kırılır. Şifre değiştirme, şifre oluşturma ve "Şifremi unuttum"un son adımı yalnız o test için açılmış tek kullanımlık bir hesapla yapılır.
- "Kod gönder" gerçek bir e-posta gönderir. Kod yalnız ekibin okuyabildiği bir posta kutusuna istenir; başkasının adresine kod istenmez. Kayıtsız adres denemelerinde ekibin test alanındaki, hesabı olmayan bir takma ad kullanılır.
- Yanlış şifre ve yanlış kod denemeleri senaryoda yazan sayıyı geçmez; ortak hesap sunucunun deneme sınırına takılırsa diğer testler de girişte kalır.
- "MediFinder ile giriş" yalnız ekibin MF test hesaplarıyla yapılır. WebView'daki MF oturumu kalıcıdır; testten sonra MF sayfasından çıkış yapılmazsa bir sonraki deneme aynı hesapla doğrudan geçer.
- Hesabı dondurmak (`account_inactive` senaryosu) yalnız tek kullanımlık hesapta ve tester onayıyla yapılır (`settings.md`, TC-DC-AYAR-003).
- Şifre, kod, token ve tek kullanımlık giriş bağlantısı senaryolara, raporlara ve sohbete yazılmaz. Maestro hesap bilgilerini ortam değişkeninden alır.

## Senaryo listesi

| Kimlik | Başlık | Linear | Öncelik | Otomasyon |
|---|---|---|---|---|
| TC-DC-GIRIS-001 | İlk ekran: logo, başlık, iki giriş düğmesi ve dipnot | DOC-636 | P1 | yazılabilir |
| TC-DC-GIRIS-002 | "E-posta ile giriş" ekranı: alanlar, bağlantılar, geri dönüş | DOC-636 | P1 | yazılabilir |
| TC-DC-GIRIS-003 | Boş alanlarla "Giriş yap": zorunlu alan uyarıları | DOC-636 | P1 | yazılabilir |
| TC-DC-GIRIS-004 | Geçersiz e-posta biçimleri | DOC-636 | P1 | yazılabilir |
| TC-DC-GIRIS-005 | Yanlış şifre: uyarı şifre alanının altında | DOC-636 | P1 | yazılabilir |
| TC-DC-GIRIS-006 | Doğru e-posta ve şifreyle giriş, ana sayfa | DOC-636 | P0 | yazılabilir |
| TC-DC-GIRIS-007 | Şifreyi göster / gizle | DOC-636 | P2 | yazılabilir |
| TC-DC-GIRIS-008 | "Şifremi unuttum" uygulama içi ekranı açar | DOC-636, DOC-602 | P1 | yazılabilir |
| TC-DC-GIRIS-009 | "MediFinder’a üye ol": MF kayıt sayfası ve "Girişe dön" | DOC-636 | P2 | yazılabilir |
| TC-DC-GIRIS-010 | Yalnız MediFinder'da olan hesapla e-posta girişi | DOC-636 | P2 | engelli |
| TC-DC-GIRIS-011 | Art arda yanlış şifre: sunucunun deneme sınırı | DOC-636 | P2 | engelli |
| TC-DC-GIRIS-012 | Şifreyle girişte "doktor hesabı değil" mesajı birebir | DOC-628 | P1 | engelli |
| TC-DC-GIRIS-013 | MediFinder ile girişte "doktor hesabı değil" mesajı | DOC-628 | P1 | engelli |
| TC-DC-GIRIS-014 | Dönüş bağlantısında (`/auth/mf`) "doktor hesabı değil" | DOC-628 | P2 | engelli |
| TC-DC-GIRIS-015 | "MediFinder ile giriş yap" MF giriş sayfasını açar, "Kapat" | DOC-611, DOC-553 | P1 | yazılabilir |
| TC-DC-GIRIS-016 | MF hesabıyla giriş: "Giriş başarılı" › "Devam et" › ana sayfa | DOC-611, DOC-553 | P0 | engelli |
| TC-DC-GIRIS-017 | MF oturumu açıkken: "Oturumunuz bulundu" | DOC-611 | P2 | engelli |
| TC-DC-GIRIS-018 | DC hesabı olmayan MF hesabı: hata ve öneriler | DOC-611, DOC-553 | P1 | engelli |
| TC-DC-GIRIS-019 | Hekim profili olmayan / üyeliği olmayan MF hesabı | DOC-553 | P2 | engelli |
| TC-DC-GIRIS-020 | Geçersiz ya da kullanılmış kodla dönüş bağlantısı | DOC-611, DOC-553 | P1 | yazılabilir |
| TC-DC-GIRIS-021 | Süresi dolmuş gerçek kod (60 sn) ve kodun ikinci kullanımı | DOC-611 | P2 | engelli |
| TC-DC-GIRIS-022 | Dondurulmuş ya da takvimsiz hesap (`account_inactive`) | DOC-611, DOC-553 | P1 | engelli |
| TC-DC-GIRIS-023 | Bağlantı yokken MF sayfası ve dönüş bağlantısı | DOC-611 | P2 | yazılabilir |
| TC-DC-GIRIS-024 | https dönüş bağlantısı (App Link) uygulamayı açar | DOC-553 | P2 | engelli |
| TC-DC-GIRIS-025 | Birden çok organizasyonlu hesap MF'in seçtiği organizasyonda açılır | DOC-553 | P2 | engelli |
| TC-DC-GIRIS-026 | MF sayfasında Google ile giriş (WebView) | DOC-611 | P2 | elle kalır |
| TC-DC-GIRIS-027 | Şifremi unuttum: kod, yeni şifre, "Şifreniz yenilendi", yeni şifreyle giriş | DOC-602 | P1 | engelli |
| TC-DC-GIRIS-028 | Şifremi unuttum: e-posta adımının doğrulamaları | DOC-602 | P2 | yazılabilir |
| TC-DC-GIRIS-029 | Kayıtsız e-posta: akış aynı, hesabın varlığı belli olmaz | DOC-602 | P1 | yazılabilir |
| TC-DC-GIRIS-030 | Doğrulama adımının yerel kuralları (kod, 7 / 8 karakter, tekrar) | DOC-602 | P2 | yazılabilir |
| TC-DC-GIRIS-031 | Hatalı kod (`otp_invalid`) | DOC-602 | P1 | engelli |
| TC-DC-GIRIS-032 | Süresi dolan kod (`otp_expired`) | DOC-602 | P2 | engelli |
| TC-DC-GIRIS-033 | Çok fazla hatalı kod (`otp_attempts_exceeded`) | DOC-602 | P2 | engelli |
| TC-DC-GIRIS-034 | "Kodu tekrar gönder" geri sayımı ve aynı adrese yeniden gönderim | DOC-602 | P2 | engelli |
| TC-DC-GIRIS-035 | Zayıf yeni şifre: sunucunun nedeni alanın altında | DOC-602 | P2 | engelli |
| TC-DC-GIRIS-036 | "MediFinder şifremi yenile" MF şifre sayfasını açar | DOC-602, DOC-636 | P2 | yazılabilir |
| TC-DC-GIRIS-037 | Profil › "Giriş ve güvenlik": MediFinder ve Şifre satırları | DOC-602 | P2 | yazılabilir |
| TC-DC-GIRIS-038 | "Şifre değiştir" ekranının yerel kuralları | DOC-602 | P2 | yazılabilir |
| TC-DC-GIRIS-039 | Yanlış mevcut şifre: uyarı "Mevcut şifre" alanının altında | DOC-602 | P1 | yazılabilir |
| TC-DC-GIRIS-040 | Şifreyi değiştir ve yeni şifreyle gir | DOC-602 | P1 | engelli |
| TC-DC-GIRIS-041 | Şifresiz (MF ile açılmış) hesapta "Şifre oluştur" | DOC-602 | P1 | engelli |

**Ortak ön koşullar**
- Paket: Google Play'deki 1.0.2 (21), Android emülatöründe. API `https://apiv3.doctorcalendar.com` (test sunucusu), MF web `https://dash.medifinder.com` (`eas.json`, bütün profiller). Play paketinin `e12b821`'deki giriş ekranlarını taşıyıp taşımadığı (doğrulanmalı): ilk koşuda "E-posta ile giriş" ekranındaki "Şifremi unuttum"un uygulama içi "Şifremi Unuttum" ekranını mı, MF sayfasını mı açtığına bakılır.
- Hesaplar: bir hekim hesabı (sahip, kendi takvimi var). Ekibin ortak hesapları `dolu` ve `bos` (MF'e bağlı değil, şifreli). Senaryoların istediği ek hesaplar senaryoda yazar (takvimsiz klinik yöneticisi, MF'e bağlı DC hesabı, şifresiz MF hesabı, tek kullanımlık hesap).
- Oturumsuz başlangıç: uygulama verisi silinir (`launchApp: clearState: true`). İlk açılışta tanıtım sayfaları gelir; "Atla" ile geçilir ve giriş yöntemi seçimi ekranı açılır. Oturum açıkken giriş ekranına dönmek için "Daha Fazla" (`id: tab-more`) › "Çıkış yap" (`id: more-sign-out`).
- Giriş: geliştiricinin `doctorcalendar://dev-login?account=…` bağlantısı yalnız geliştirme paketinde çalışır (`__DEV__`); Play paketinde ana sayfaya yönlendirip hiçbir şey yapmaz. Play paketinde otomasyon bu dosyadaki TC-DC-GIRIS-006 adımlarıyla girer; bu adımlar diğer dosyaların ortak giriş alt akışı olur.
- **Giriş ekranlarında testID yok** (`e12b821`): ilk ekran, "E-posta ile giriş", "Şifremi Unuttum", MF yönlendirme ekranı, MF sayfası, sonuç pencereleri, `/auth/mf` ekranı ve Ayarlar › Profil / Şifre. Maestro bunları metinle seçer (`text: "E-posta ile giriş yap"`). Alanlar etiketleriyle seçilir ("E-posta adresi", "Şifre"). Geliştiriciden testID istenmeli (AGENTS.md "her eleman testID taşır" kuralı); önerilen adlar senaryoların Otomasyon satırında "önerilen" diye geçer.
- Bağlantı açmak: `adb shell am start -a android.intent.action.VIEW -d "doctorcalendar://…"` ya da Maestro `openLink`. `doctorcalendar://auth/mf?code=…` oturum açıkken de, kapalıyken de açılır; `doctorcalendar://forgot-password` ve `doctorcalendar://email-login` yalnız oturum kapalıyken (doğrulanmalı).
- Ağ izleme gereken adımlar için emülatörde vekil (mitmproxy) kurulu olmalı; sunucunun hata kodunu görmek için kullanılır, zorunlu değil.

### TC-DC-GIRIS-001 · İlk ekran: logo, başlık, iki giriş düğmesi ve dipnot

- **Linear:** `DOC-636`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** misafir/oturumsuz
- **Ön koşul ve test verisi:** Uygulama verisi silinmiş; dil Türkçe.
- **Teknik:** Ekran denetimi.
- **Otomasyon:** Yazılabilir: oturumsuz, yalnız okur. Seçiciler: `launchApp: clearState: true`, `text: "Atla"`, `text: "Hesabınıza giriş yapın"`, `text: "MediFinder ile giriş yap"`, `text: "E-posta ile giriş yap"` (testID yok; önerilen `login-screen`, `login-medifinder`, `login-email`).

**Adımlar**
1. Uygulamayı aç; tanıtım sayfalarında "Atla"ya dokun.
2. Ekranın üstünden altına öğelere bak.

**Beklenen sonuç**
- 1: Giriş yöntemi seçimi ekranı açılır; alt sekmeler yoktur.
- 2: Üstte DoctorCalendar logosu, altında "Hesabınıza giriş yapın" başlığı ve "MediFinder hesabınızla güvenle devam edin." alt başlığı. Sonra MediFinder rozetli "MediFinder ile giriş yap" düğmesi ve zarf simgeli "E-posta ile giriş yap" düğmesi. En altta "DoctorCalendar’a MediFinder doktor hesabınızla erişebilirsiniz." "Test hesabıyla gir (dev)" görünmez (yalnız geliştirme paketinde).

### TC-DC-GIRIS-002 · "E-posta ile giriş" ekranı: alanlar, bağlantılar, geri dönüş

- **Linear:** `DOC-636`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** misafir/oturumsuz
- **Ön koşul ve test verisi:** Giriş yöntemi seçimi ekranı açık.
- **Teknik:** Ekran denetimi; durum geçişi: seçim → e-posta ekranı → seçim.
- **Otomasyon:** Yazılabilir: oturumsuz, yalnız okur. Seçiciler: `text: "E-posta ile giriş yap"`, `text: "E-posta ile giriş"`, `text: "E-posta adresi"`, `text: "Şifre"`, `text: "Göster"`, `text: "Şifremi unuttum"`, `text: "Giriş yap"`, `text: "Geri"` (testID yok; önerilen `email-login-email`, `email-login-password`, `email-login-submit`).

**Adımlar**
1. "E-posta ile giriş yap"a dokun.
2. Ekrandaki öğelere bak.
3. "Geri"ye dokun.

**Beklenen sonuç**
- 1: "E-posta ile giriş" başlıklı ayrı bir ekran açılır.
- 2: "MediFinder hesabınıza ait e-posta ve şifrenizi girin." açıklaması. "E-posta adresi" alanı (ipucu "ornek@klinik.com"), "Şifre" alanı (noktalı ipucu, sağında "Göster"). Sağa yaslı "Şifremi unuttum" bağlantısı, "Giriş yap" düğmesi, altta "MediFinder hesabınız yok mu? MediFinder’a üye ol" bağlantısı.
- 3: Giriş yöntemi seçimi ekranına dönülür.

### TC-DC-GIRIS-003 · Boş alanlarla "Giriş yap": zorunlu alan uyarıları

- **Linear:** `DOC-636`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** misafir/oturumsuz
- **Ön koşul ve test verisi:** "E-posta ile giriş" ekranı açık, iki alan boş.
- **Teknik:** Denklik sınıfları: iki alan boş / yalnız şifre boş / yalnız boşluk; istek gitmez.
- **Otomasyon:** Yazılabilir: oturumsuz, sunucuya istek gitmez. Seçiciler: `text: "Giriş yap"`, `text: "E-posta adresi zorunlu."`, `text: "Şifre zorunlu."`, `text: "E-posta adresi"` (alana yazmak için).

**Adımlar**
1. Alanlara bir şey yazmadan "Giriş yap"a dokun.
2. "E-posta adresi" alanına `a` yaz.
3. E-posta alanını temizleyip yalnız boşluk (`   `) yaz; şifreye `12345678` yaz; "Giriş yap"a dokun.

**Beklenen sonuç**
- 1: E-posta alanının altında "E-posta adresi zorunlu.", şifre alanının altında "Şifre zorunlu." görünür; alanlar hata görünümündedir. Ekran değişmez, yükleniyor göstergesi çıkmaz.
- 2: E-posta alanının uyarısı yazar yazmaz kaybolur; şifre uyarısı kalır.
- 3: Boşluklar kırpılır: e-posta altında yine "E-posta adresi zorunlu." görünür, şifre uyarısı yoktur; istek gitmez.

### TC-DC-GIRIS-004 · Geçersiz e-posta biçimleri

- **Linear:** `DOC-636`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** misafir/oturumsuz
- **Ön koşul ve test verisi:** "E-posta ile giriş" ekranı açık; şifre alanında `12345678`.
- **Teknik:** Denklik sınıfları: `@` yok, alan adı noktasız, boşluklu, başta/sonda boşluklu geçerli adres.
- **Otomasyon:** Yazılabilir: oturumsuz; 1–3'te istek gitmez. Seçiciler: `text: "E-posta adresi"`, `text: "Giriş yap"`, `text: "Geçerli bir e-posta adresi girin."`.

**Adımlar**
1. E-postaya `doktorklinik.com` yaz, "Giriş yap"a dokun.
2. E-postayı `doktor@klinik` yap, "Giriş yap"a dokun.
3. E-postayı `dok tor@klinik.com` yap, "Giriş yap"a dokun.
4. E-postayı ` hesabiolmayan@<test alanı> ` (başta ve sonda boşluk) yap, "Giriş yap"a dokun.

**Beklenen sonuç**
- 1: E-posta alanının altında "Geçerli bir e-posta adresi girin."; istek gitmez.
- 2: Aynı uyarı.
- 3: Aynı uyarı.
- 4: Biçim uyarısı çıkmaz (boşluklar kırpılır); istek gider ve şifre alanının altında "E-posta veya şifre hatalı. Tekrar deneyin." görünür.

### TC-DC-GIRIS-005 · Yanlış şifre: uyarı şifre alanının altında

- **Linear:** `DOC-636`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `dolu` hesabının e-postası; yanlış bir şifre (ör. `yanlis-sifre-1`). En çok iki yanlış deneme (güvenlik kuralı).
- **Teknik:** Denklik sınıfları: kayıtlı e-posta + yanlış şifre; durum geçişi: hata → düzeltme.
- **Otomasyon:** Yazılabilir: `dolu` ile, bir yanlış deneme. Seçiciler: `text: "E-posta adresi"`, `text: "Şifre"`, `text: "Giriş yap"`, `text: "E-posta veya şifre hatalı. Tekrar deneyin."`.

**Adımlar**
1. Kayıtlı e-postayı ve yanlış şifreyi yaz, "Giriş yap"a dokun.
2. Şifre alanına bir karakter ekle.
3. Şifreyi doğrusuyla değiştir ve "Giriş yap"a dokun.

**Beklenen sonuç**
- 1: Düğmede kısa bir yükleniyor göstergesi, sonra şifre alanının altında "E-posta veya şifre hatalı. Tekrar deneyin." E-posta alanında uyarı yok; formun altında ayrıca genel bir hata metni çıkmaz. Ekranda kalınır.
- 2: Şifre alanının uyarısı kaybolur.
- 3: Giriş yapılır, ana sayfa açılır (TC-DC-GIRIS-006).

### TC-DC-GIRIS-006 · Doğru e-posta ve şifreyle giriş, ana sayfa

- **Linear:** `DOC-636`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P0 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Oturumsuz, giriş yöntemi seçimi ekranı açık. `dolu` hesabının e-postası ve şifresi (Maestro ortam değişkeninden).
- **Teknik:** Durum geçişi: oturumsuz → oturum açık → uygulama yeniden açılınca oturum korunur.
- **Otomasyon:** Yazılabilir: `dolu` ile; Play paketinde bütün dosyaların ortak giriş alt akışı. Seçiciler: `text: "E-posta ile giriş yap"`, `text: "E-posta adresi"`, `text: "Şifre"`, `text: "Giriş yap"`, giriş sonrası `id: tab-index`; uygulamayı yeniden açmak için `stopApp` + `launchApp` (clearState olmadan).

**Adımlar**
1. "E-posta ile giriş yap"a dokun; e-postayı ve şifreyi yaz.
2. Klavyede "git"e (Enter) bas.
3. Uygulamayı tamamen kapatıp yeniden aç.

**Beklenen sonuç**
- 1: Uyarı görünmez.
- 2: Klavyeden de gönderilir; "Giriş yap" düğmesinde yükleniyor göstergesi, sonra alt sekmeli ana sayfa açılır (`tab-index`). Giriş ekranına geri dönülemez.
- 3: Uygulama doğrudan ana sayfada açılır; giriş istenmez.

### TC-DC-GIRIS-007 · Şifreyi göster / gizle

- **Linear:** `DOC-636`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** misafir/oturumsuz
- **Ön koşul ve test verisi:** "E-posta ile giriş" ekranı; şifre alanında `Deneme123`.
- **Teknik:** Durum geçişi: gizli → görünür → gizli.
- **Otomasyon:** Yazılabilir: oturumsuz, istek gitmez. Seçiciler: `text: "Göster"`, `text: "Gizle"`, `text: "Deneme123"` (görünürken); erişilebilirlik etiketi "Şifreyi göster" / "Şifreyi gizle".

**Adımlar**
1. Şifreyi yaz; alana bak.
2. "Göster"e dokun.
3. "Gizle"ye dokun.

**Beklenen sonuç**
- 1: Şifre noktalarla gizli; sağda "Göster".
- 2: Şifre düz metin olarak görünür; düğme "Gizle" olur. Yazılan değer ve imleç kaybolmaz.
- 3: Şifre yeniden gizlenir; düğme "Göster" olur.

### TC-DC-GIRIS-008 · "Şifremi unuttum" uygulama içi ekranı açar

- **Linear:** `DOC-636`, `DOC-602`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** misafir/oturumsuz
- **Ön koşul ve test verisi:** "E-posta ile giriş" ekranı açık.
- **Teknik:** Ekran denetimi; durum geçişi: e-posta ekranı → Şifremi Unuttum → geri.
- **Otomasyon:** Yazılabilir: oturumsuz, istek gitmez. Seçiciler: `text: "Şifremi unuttum"`, `text: "Şifremi Unuttum"`, `text: "Kod gönder"`, `text: "MediFinder şifremi yenile"`, `text: "Geri"`.

**Adımlar**
1. "Şifremi unuttum"a dokun.
2. Ekrandaki öğelere bak.
3. "Geri"ye dokun.

**Beklenen sonuç**
- 1: Uygulamanın içinde "Şifremi Unuttum" başlıklı ekran açılır; tarayıcı ya da MF sayfası açılmaz. (DOC-636 bu bağlantının MF sayfasına gittiğini yazıyordu; DOC-602 ile uygulama içi akışa döndü.)
- 2: "Hesabınıza ait e-posta adresini girin, şifrenizi yenilemeniz için bir doğrulama kodu gönderelim." açıklaması, "E-posta adresi" alanı, "Kod gönder" düğmesi. Altında "MediFinder ile giriş yapıyor ve DoctorCalendar şifresi oluşturmadıysanız kod gelmez. MediFinder ile giriş yapıp Profil › Şifre bölümünden şifre oluşturabilirsiniz." notu ve "MediFinder şifremi yenile" bağlantısı.
- 3: "E-posta ile giriş" ekranına dönülür; daha önce yazılan e-posta korunur (doğrulanmalı).

### TC-DC-GIRIS-009 · "MediFinder’a üye ol": MF kayıt sayfası ve "Girişe dön"

- **Linear:** `DOC-636`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** misafir/oturumsuz
- **Ön koşul ve test verisi:** "E-posta ile giriş" ekranı açık. Emülatörde Chrome var; MF uygulaması kurulu değil.
- **Teknik:** Durum geçişi: uygulama → tarayıcı → uygulama.
- **Otomasyon:** Yazılabilir: oturumsuz, MF sayfasında hiçbir şey gönderilmez. Seçiciler: `text: "MediFinder hesabınız yok mu? MediFinder’a üye ol"`, Chrome'da adres çubuğu (`id: com.android.chrome:id/url_bar`) `dash.medifinder.com/register`, `launchApp` (clearState olmadan) ile dönüş, `text: "MediFinder açılıyor"`, `text: "Girişe dön"`, `text: "MediFinder’ı tekrar aç"`.

**Adımlar**
1. "MediFinder hesabınız yok mu? MediFinder’a üye ol"a dokun.
2. Uygulamaya geri dön (son uygulamalar ya da `launchApp`).
3. "MediFinder’ı tekrar aç"a dokun, sonra uygulamaya dön.
4. "Girişe dön"e dokun.

**Beklenen sonuç**
- 1: Tarayıcıda MediFinder'ın kayıt sayfası açılır (`https://dash.medifinder.com/register/`).
- 2: Uygulamada "MediFinder açılıyor" ekranı: "İşlemi tamamladıktan sonra girişe dönün.", "Girişe dön" düğmesi, "MediFinder’ı tekrar aç" bağlantısı ve "MediFinder üyeliği ve doktor profili MediFinder uygulamasında tamamlanır." dipnotu.
- 3: Kayıt sayfası yeniden açılır; dönüşte aynı ekran görünür, "MediFinder açılamadı. Tekrar deneyin." çıkmaz.
- 4: "E-posta ile giriş" ekranına dönülür.

### TC-DC-GIRIS-010 · Yalnız MediFinder'da olan hesapla e-posta girişi

- **Linear:** `DOC-636`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** misafir/oturumsuz
- **Ön koşul ve test verisi:** MF'te hekim hesabı olan ama DC'de şifresi olmayan (ya da DC hesabı olmayan) bir test hesabının e-postası ve MF şifresi.
- **Teknik:** Denklik sınıfları: DC hesabı / yalnız MF hesabı.
- **Otomasyon:** Engelli. Engel: test hesabı (yalnız MF'te olan hekim hesabı). Seçiciler: `text: "E-posta adresi"`, `text: "Şifre"`, `text: "Giriş yap"`, `text: "E-posta veya şifre hatalı. Tekrar deneyin."`.

**Adımlar**
1. "E-posta ile giriş"te MF hesabının e-postasını ve MF şifresini yaz, "Giriş yap"a dokun.

**Beklenen sonuç**
- 1: Bilinen eksik (DOC-636, geliştiricinin `BACKEND_TODO.md` madde 55): ekran "MediFinder hesabınıza ait e-posta ve şifrenizi girin." dese de sunucu yalnız DC hesaplarını tanıyor. Şifre alanının altında "E-posta veya şifre hatalı. Tekrar deneyin." görünür; tasarımdaki "Doktor hesabınız yok" / "MediFinder üyeliği bulunamadı" durumları bu ekranda yok. Sonuç rapora bilinen eksik olarak yazılır, yeni hata açılmaz.

### TC-DC-GIRIS-011 · Art arda yanlış şifre: sunucunun deneme sınırı

- **Linear:** `DOC-636`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Tek kullanımlık hekim hesabı (ortak hesap kilitlenmesin). Sunucunun sınırı ve kilit süresi bilinmiyor (doğrulanmalı).
- **Teknik:** Sınır değer analizi: sınırın altı / üstü.
- **Otomasyon:** Engelli. Engel: test hesabı (tek kullanımlık hesap; sınır değeri geliştiriciden). Seçiciler: `text: "Giriş yap"`, `text: "Çok fazla deneme yaptınız, lütfen biraz bekleyin."`.

**Adımlar**
1. Aynı hesapla yanlış şifreyi sınır aşılana kadar tekrar gönder.
2. Sınırdan sonra doğru şifreyle gir.

**Beklenen sonuç**
- 1: Sınıra kadar her denemede şifre altında "E-posta veya şifre hatalı. Tekrar deneyin." Sınır aşılınca sunucu `throttled` dönerse "Giriş yap" düğmesinin üstünde "Çok fazla deneme yaptınız, lütfen biraz bekleyin." görünür (doğrulanmalı: sunucunun kodu ve metni).
- 2: Bekleme süresi bitene kadar aynı uyarı; sonra giriş yapılır (doğrulanmalı).

### TC-DC-GIRIS-012 · Şifreyle girişte "doktor hesabı değil" mesajı birebir

- **Linear:** `DOC-628`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** klinik yöneticisi
- **Ön koşul ve test verisi:** Kendi takvimi olmayan, şifreli bir klinik yöneticisi (ya da takvimsiz Yönetici) test hesabı. Sunucu 403 `not_practitioner` döner.
- **Teknik:** Karar tablosu: takvimi var → giriş; takvimi yok → sunucunun mesajı.
- **Otomasyon:** Engelli. Engel: test hesabı (takvimsiz klinik yöneticisi). Seçiciler: `text: "E-posta adresi"`, `text: "Şifre"`, `text: "Giriş yap"`, `text: "Bu hesap bir doktor hesabı değil. DoctorCalendar şimdilik yalnız doktorlara açık; kurum yönetimi yakında geliyor."`, `assertNotVisible: text: "E-posta veya şifre hatalı.*"`.

**Adımlar**
1. "E-posta ile giriş"te klinik yöneticisinin e-postasını ve doğru şifresini yaz, "Giriş yap"a dokun.
2. Şifre alanına bir karakter ekle.

**Beklenen sonuç**
- 1: Giriş yapılmaz. "Giriş yap" düğmesinin üstünde kırmızı metinle sunucunun mesajı birebir: "Bu hesap bir doktor hesabı değil. DoctorCalendar şimdilik yalnız doktorlara açık; kurum yönetimi yakında geliyor." (Metin sunucudan gelir; uygulamada karşılığı yok.) "E-posta veya şifre hatalı" ya da "Beklenmeyen bir hata oluştu." görünmez; alanların altında uyarı yok.
- 2: Mesaj yerinde kalır (alan hatası değil, form hatası; doğrulanmalı: yeni gönderime kadar kalıp kalmadığı).

### TC-DC-GIRIS-013 · MediFinder ile girişte "doktor hesabı değil" mesajı

- **Linear:** `DOC-628`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** klinik yöneticisi
- **Ön koşul ve test verisi:** DC'de takvimi olmayan klinik yöneticisi hesabına bağlı bir MF test hesabı. Kod değişiminde sunucu 403 `not_practitioner` döner.
- **Teknik:** Karar tablosu; durum geçişi: MF sayfası → sonuç penceresi.
- **Otomasyon:** Engelli. Engel: test hesabı (MF'e bağlı, takvimsiz klinik yöneticisi). Seçiciler: `text: "MediFinder ile giriş yap"`, MF sayfasındaki alanlar (WebView, metinle), `text: "Giriş yapılamadı"`, `text: "Bu hesap bir doktor hesabı değil.*"`, `text: "Tekrar dene"`, `text: "Kapat"`.

**Adımlar**
1. "MediFinder ile giriş yap"a dokun; MF sayfasında yöneticinin MF hesabıyla giriş yap.
2. Pencerede "Kapat"a dokun.

**Beklenen sonuç**
- 1: MF sayfası kapanır; kısa süre "Giriş başarılı" görünebilir, sonra pencere "Giriş yapılamadı" başlığına döner ve açıklamada sunucunun mesajı birebir yazar: "Bu hesap bir doktor hesabı değil. DoctorCalendar şimdilik yalnız doktorlara açık; kurum yönetimi yakında geliyor." Düğmeler "Tekrar dene" ve "Kapat". Oturum açılmaz.
- 2: Giriş yöntemi seçimi ekranında kalınır.

### TC-DC-GIRIS-014 · Dönüş bağlantısında (`/auth/mf`) "doktor hesabı değil"

- **Linear:** `DOC-628`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** klinik yöneticisi
- **Ön koşul ve test verisi:** TC-DC-GIRIS-013'teki hesap için 60 saniyelik geçerli bir kod (devserver'daki staff test sayfası `https://apiv3.doctorcalendar.com/api/test-login/` ya da MF'teki "Takvimim"). Kod sohbete ve rapora yazılmaz.
- **Teknik:** Karar tablosu.
- **Otomasyon:** Engelli. Engel: test hesabı (takvimsiz klinik yöneticisi; kod üretmek için staff hesabı). Seçiciler: `openLink: doctorcalendar://auth/mf?code=${CODE}`, `text: "Giriş yapılamadı"`, `text: "Bu hesap bir doktor hesabı değil.*"`, `text: "Giriş ekranına dön"`, `assertNotVisible: text: "Tekrar dene"`.

**Adımlar**
1. Oturum kapalıyken kodu `doctorcalendar://auth/mf?code=<kod>` ile aç (60 saniye içinde).
2. "Giriş ekranına dön"e dokun.

**Beklenen sonuç**
- 1: Önce "MediFinder ile giriş yapılıyor" / "Hesabınız açılıyor, bir saniye." görünür; sonra başlık "Giriş yapılamadı", altında sunucunun mesajı birebir. "Tekrar dene" yoktur, tek düğme "Giriş ekranına dön".
- 2: Giriş yöntemi seçimi ekranı açılır.

### TC-DC-GIRIS-015 · "MediFinder ile giriş yap" MF giriş sayfasını açar, "Kapat"

- **Linear:** `DOC-611`, `DOC-553`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** misafir/oturumsuz
- **Ön koşul ve test verisi:** Oturumsuz; WebView'da MF oturumu yok (uygulama verisi silinmiş).
- **Teknik:** Ekran denetimi; durum geçişi: seçim → MF sayfası → kapat.
- **Otomasyon:** Yazılabilir: oturumsuz, MF sayfasında gönderim yapılmaz. Seçiciler: `text: "MediFinder ile giriş yap"`, MF sayfasının giriş formu (WebView, metinle; doğrulanmalı), `text: "Kapat"`, Android geri tuşu (`back`).

**Adımlar**
1. "MediFinder ile giriş yap"a dokun.
2. Açılan sayfaya bak (ağ izleyici varsa açılan adrese de).
3. Üstteki "Kapat"a dokun.
4. Düğmeye yeniden dokun; bu kez Android geri tuşuna bas.

**Beklenen sonuç**
- 1: Tam ekran bir pencere açılır: üstte MediFinder kimlik satırı ve "Kapat", altında ince yükleme çizgisi ve MediFinder'ın giriş sayfası. Sayfa uygulamanın içinde açılır.
- 2: DOC-611 / DOC-553'e göre açılan sayfa `https://dash.medifinder.com/doctorcalendar/` olmalı; MF oturumu olmadığı için MF giriş formu (e-posta / şifre, Apple) görünür. Olası hata: kod (`src/features/auth/medifinder.ts:38`) `https://dash.medifinder.com/login/?intent=doctorcalendar` adresini açıyor; MF web'in bu parametreyi tanıyıp tanımadığı (MF-5674) doğrulanmalı. Ayrıca Linear sistem tarayıcısında (in-app browser) açılmasını istiyor, kod kendi WebView'ını kullanıyor (`medifinder-web-sheet.tsx`).
- 3: Pencere kapanır; giriş yöntemi seçimi ekranında kalınır, sonuç penceresi açılmaz.
- 4: Geri tuşu da pencereyi kapatır; uygulamadan çıkılmaz.

### TC-DC-GIRIS-016 · MF hesabıyla giriş: "Giriş başarılı" › "Devam et" › ana sayfa

- **Linear:** `DOC-611`, `DOC-553`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P0 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** DC hesabına bağlı, takvimi olan bir hekimin MF test hesabı (e-posta ve şifre). WebView'da MF oturumu yok.
- **Teknik:** Durum geçişi: MF sayfası → kod → değişim → oturum.
- **Otomasyon:** Engelli. Engel: test hesabı (MF'e bağlı DC hekim hesabı; `dolu` bağlı değil, `BACKEND_TODO.md` madde 64). Seçiciler: `text: "MediFinder ile giriş yap"`, MF formu (WebView, metinle), `text: "Giriş başarılı"`, `text: "Devam et"`, `id: tab-index`.

**Adımlar**
1. "MediFinder ile giriş yap"a dokun; MF sayfasında e-posta ve şifreyle giriş yap.
2. Penceredeki "Devam et" düğmesine bak.
3. "Devam et"e dokun.
4. Ayarlar › Profil'i aç; "Giriş ve güvenlik" kartına bak.

**Beklenen sonuç**
- 1: MF sayfası kendiliğinden kapanır (dönüş adresi `…doctorcalendar.com/auth/mf?code=…` tarayıcıda yüklenmez). Giriş ekranının üstünde MediFinder kimlikli "Giriş başarılı" penceresi: "Doktor hesabınız doğrulandı. DoctorCalendar’a yönlendiriliyorsunuz."
- 2: Kod değişimi bitene kadar "Devam et" yükleniyor gösterir, sonra dokunulabilir olur.
- 3: Ana sayfa açılır; tanıtım sayfaları gösterilmez.
- 4: "MediFinder" satırı "Bağlı". Şifresiz hesapta "Şifre" satırı "Tanımlı değil" (TC-DC-GIRIS-041).

### TC-DC-GIRIS-017 · MF oturumu açıkken: "Oturumunuz bulundu"

- **Linear:** `DOC-611`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** TC-DC-GIRIS-016 yapılmış, sonra "Çıkış yap" ile çıkılmış (uygulama verisi silinmemiş; WebView çerezleri duruyor).
- **Teknik:** Durum geçişi: MF oturumu var → form görünmeden dönüş.
- **Otomasyon:** Engelli. Engel: test hesabı (TC-DC-GIRIS-016 ile aynı). Seçiciler: `id: tab-more`, `id: more-sign-out`, `text: "MediFinder ile giriş yap"`, `text: "Oturumunuz bulundu"`, `text: "Devam et"`.

**Adımlar**
1. Giriş ekranında "MediFinder ile giriş yap"a dokun; sayfaya dokunma.
2. "Devam et"e dokun.

**Beklenen sonuç**
- 1: MF giriş formu görünmeden sayfa kapanır; pencere "Oturumunuz bulundu" / "MediFinder doktor oturumunuz doğrulandı. DoctorCalendar’a geçiliyor."
- 2: Aynı hesapla ana sayfa açılır.

### TC-DC-GIRIS-018 · DC hesabı olmayan MF hesabı: hata ve öneriler

- **Linear:** `DOC-611`, `DOC-553`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** misafir/oturumsuz
- **Ön koşul ve test verisi:** MF'te hekim hesabı olan, DC'de karşılığı olmayan bir MF test hesabı. MF web bu durumda `…/auth/mf?error=doctorcalendar_account_not_found` ile döner (`docs/medifinder-web-login-intent.md`; doğrulanmalı).
- **Teknik:** Karar tablosu: MF hesabı var + DC hesabı yok.
- **Otomasyon:** Engelli. Engel: test hesabı (DC hesabı olmayan MF hekim hesabı). Seçiciler: `text: "MediFinder ile giriş yap"`, `text: "Doktor hesabınız yok"`, `text: "Doktor hesabı oluştur"`, `text: "Başka hesapla devam et"`.

**Adımlar**
1. "MediFinder ile giriş yap"a dokun; MF sayfasında bu hesapla giriş yap.
2. Penceredeki seçeneklere bak.
3. "Başka hesapla devam et"e dokun.
4. Sayfayı kapat; adım 1'i yinele ve bu kez "Doktor hesabı oluştur"a dokun.

**Beklenen sonuç**
- 1: Oturum açılmaz; bir hata penceresi açılır.
- 2: DOC-553'e göre pencere MF hesabının DC'de bir hesaba bağlı olmadığını söyler ve kayıt (MF'teki "Takvimim") ya da şifreyle giriş önerir. Olası hata: kod (`src/features/auth/medifinder.ts:55`) bu durumu hekim profili olmayan hesapla aynı pencereye bağlıyor: "Doktor hesabınız yok" / "Bu MediFinder hesabında doktor profili bulunmuyor. Doktorsanız MediFinder’da doktor hesabınızı oluşturup tekrar giriş yapın." MF'te doktor profili olan kişi için metin yanlış; şifreyle giriş önerilmiyor. Düğmeler "Doktor hesabı oluştur" ve "Başka hesapla devam et".
- 3: MF sayfası açık oturuma rağmen giriş formuyla yeniden açılır (`prompt=login`).
- 4: "MediFinder açılıyor" ekranı açılır ve tarayıcıda MF'in hekim kayıt sayfası (`…/register/?role=doctor`, doğrulanmalı) açılır.

### TC-DC-GIRIS-019 · Hekim profili olmayan / üyeliği olmayan MF hesabı

- **Linear:** `DOC-553`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** misafir/oturumsuz
- **Ön koşul ve test verisi:** Hasta rolündeki bir MF test hesabı (MF `error=not_a_doctor` döner). Üyelik yok durumu için MF'in `error=medifinder_account_not_found` döndüğü bir yol (doğrulanmalı: MF bunu hangi durumda gönderiyor).
- **Teknik:** Denklik sınıfları: hekim değil / MF üyeliği yok.
- **Otomasyon:** Engelli. Engel: test hesabı (MF hasta hesabı; üyelik yok durumu için MF web desteği). Seçiciler: `text: "Doktor hesabınız yok"`, `text: "MediFinder üyeliği bulunamadı"`, `text: "MediFinder’a üye ol"`, `text: "Başka hesapla devam et"`.

**Adımlar**
1. "MediFinder ile giriş yap" ile MF hasta hesabına gir.
2. Pencereyi kapat (dışına dokun).
3. Üyelik yok dönüşü alınabiliyorsa onu dene.

**Beklenen sonuç**
- 1: "Doktor hesabınız yok" penceresi (TC-DC-GIRIS-018'deki metin ve düğmeler); oturum açılmaz.
- 2: Pencere kapanır, giriş ekranında kalınır.
- 3: "MediFinder üyeliği bulunamadı" / "Bu e-posta adresine bağlı bir MediFinder hesabı yok. Devam etmek için MediFinder’a üye olun." Düğmeler "MediFinder’a üye ol" (tarayıcıda MF kayıt sayfası) ve "Başka hesapla devam et".

### TC-DC-GIRIS-020 · Geçersiz ya da kullanılmış kodla dönüş bağlantısı

- **Linear:** `DOC-611`, `DOC-553`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** misafir/oturumsuz, hekim (sahip)
- **Ön koşul ve test verisi:** Uydurma bir kod (ör. `gecersiz-kod-123`). Sunucu 400 `invalid_link` döner.
- **Teknik:** Denklik sınıfları: oturumsuz / oturum açık; kodsuz bağlantı.
- **Otomasyon:** Yazılabilir: kodu kendisi üretir, hesap değişmez. Seçiciler: `openLink: doctorcalendar://auth/mf?code=gecersiz-kod-123`, `text: "Bağlantının süresi doldu"`, `text: "Bu giriş bağlantısı kullanılmış ya da süresi dolmuş. MediFinder üzerinden tekrar deneyin."`, `text: "Giriş ekranına dön"`, `text: "Uygulamaya devam et"`, `assertNotVisible: text: "Tekrar dene"`, `id: tab-index`.

**Adımlar**
1. Oturum kapalıyken `doctorcalendar://auth/mf?code=gecersiz-kod-123` bağlantısını aç.
2. "Giriş ekranına dön"e dokun.
3. `dolu` ile giriş yap; aynı bağlantıyı yeniden aç.
4. "Uygulamaya devam et"e dokun.
5. `doctorcalendar://auth/mf` bağlantısını kodsuz aç.

**Beklenen sonuç**
- 1: Kısa süre "MediFinder ile giriş yapılıyor" görünür; sonra başlık "Bağlantının süresi doldu", açıklama "Bu giriş bağlantısı kullanılmış ya da süresi dolmuş. MediFinder üzerinden tekrar deneyin." (DOC-553'teki "Bağlantının süresi doldu, tekrar deneyin" karşılığı). "Tekrar dene" yok; tek düğme "Giriş ekranına dön".
- 2: Giriş yöntemi seçimi ekranı açılır.
- 3: Aynı hata ekranı açılır; bu kez düğme "Uygulamaya devam et". Açık oturum kapanmaz.
- 4: Ana sayfaya, aynı hesapla dönülür.
- 5: Hata ekranı açılmaz; oturumun durumuna göre ana sayfa ya da giriş ekranı açılır.

### TC-DC-GIRIS-021 · Süresi dolmuş gerçek kod (60 sn) ve kodun ikinci kullanımı

- **Linear:** `DOC-611`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** MF'e bağlı DC hekim hesabı için iki geçerli kod (staff test sayfası `https://apiv3.doctorcalendar.com/api/test-login/`, simülasyon bölümü). Kodlar sohbete ve rapora yazılmaz.
- **Teknik:** Sınır değer analizi: 60 saniyenin altı / üstü; durum geçişi: kullanıldı → yeniden kullanım.
- **Otomasyon:** Engelli. Engel: test hesabı (MF'e bağlı DC hesabı; kod için staff hesabı). Seçiciler: `openLink: doctorcalendar://auth/mf?code=${CODE}`, `id: tab-index`, `text: "Bağlantının süresi doldu"`.

**Adımlar**
1. Oturum kapalıyken birinci kodu 60 saniye geçmeden aç.
2. Çıkış yap; aynı kodu yeniden aç.
3. İkinci kodu üret, 70 saniye bekle, aç.

**Beklenen sonuç**
- 1: "MediFinder ile giriş yapılıyor" sonra doğrudan ana sayfa (pencere yok); tanıtım sayfaları atlanır.
- 2: "Bağlantının süresi doldu" ekranı (tek kullanımlık).
- 3: "Bağlantının süresi doldu" ekranı.

### TC-DC-GIRIS-022 · Dondurulmuş ya da takvimsiz hesap (`account_inactive`)

- **Linear:** `DOC-611`, `DOC-553`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** MF'e bağlı, tek kullanımlık bir DC hesabı Ayarlar › Hesap'tan dondurulmuş (tester onayıyla). Sunucu kod değişiminde 403 `account_inactive` döner. Kod staff test sayfasından.
- **Teknik:** Karar tablosu: hesap aktif / dondurulmuş; iki giriş yolu.
- **Otomasyon:** Engelli. Engel: test hesabı (tek kullanımlık, MF'e bağlı); onay gerekli (hesabı dondurmak). Seçiciler: `openLink: doctorcalendar://auth/mf?code=${CODE}`, `text: "Giriş yapılamadı"`, `text: "Hesabınız dondurulmuş. Destek ekibiyle iletişime geçin."`, `text: "MediFinder ile giriş yap"`.

**Adımlar**
1. Oturum kapalıyken dondurulmuş hesabın kodunu `doctorcalendar://auth/mf?code=<kod>` ile aç.
2. "Giriş ekranına dön"e dokun; "MediFinder ile giriş yap" ile aynı MF hesabına gir.
3. Testten sonra hesabın dondurmasını kaldır (`settings.md`) ya da hesabı bırak.

**Beklenen sonuç**
- 1: Başlık "Giriş yapılamadı", açıklama "Hesabınız dondurulmuş. Destek ekibiyle iletişime geçin." "Tekrar dene" yok; düğme "Giriş ekranına dön".
- 2: Oturum açılmaz; pencere "Giriş yapılamadı". DOC-553'e göre aynı anlam gösterilmeli. Olası hata: bu yolda kod (`src/features/auth/use-medifinder-sign-in.ts:61`) sunucunun ham mesajını gösteriyor, 1. adımdaki "Hesabınız dondurulmuş…" metnini değil; metin sunucuya bağlı (doğrulanmalı).
- 3: Hesap yeniden "Aktif".

### TC-DC-GIRIS-023 · Bağlantı yokken MF sayfası ve dönüş bağlantısı

- **Linear:** `DOC-611`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** misafir/oturumsuz
- **Ön koşul ve test verisi:** Oturumsuz; emülatörde uçak modu açılıp kapatılabiliyor.
- **Teknik:** Durum geçişi: çevrimdışı → hata → çevrimiçi → tekrar.
- **Otomasyon:** Yazılabilir: oturumsuz, uydurma kod; uçak modu Maestro `setAirplaneMode` ile (doğrulanmalı). Seçiciler: `text: "MediFinder ile giriş yap"`, `text: "Sayfa yüklenemedi"`, `text: "İnternet bağlantınızı kontrol edip tekrar deneyin."`, `text: "Tekrar dene"`, `openLink: doctorcalendar://auth/mf?code=gecersiz-kod-123`, `text: "İnternet bağlantınızı kontrol edin."`, `text: "Bağlantının süresi doldu"`.

**Adımlar**
1. Uçak modunu aç; "MediFinder ile giriş yap"a dokun.
2. Uçak modunu kapat; "Tekrar dene"ye dokun. Sonra "Kapat".
3. Uçak modunu aç; `doctorcalendar://auth/mf?code=gecersiz-kod-123` bağlantısını aç.
4. Uçak modunu kapat; "Tekrar dene"ye dokun.

**Beklenen sonuç**
- 1: Pencerede wifi simgesi, "Sayfa yüklenemedi" ve "İnternet bağlantınızı kontrol edip tekrar deneyin.", altında "Tekrar dene".
- 2: MF giriş sayfası yüklenir. "Kapat" pencereyi kapatır.
- 3: Başlık "Giriş yapılamadı", açıklama "İnternet bağlantınızı kontrol edin."; düğmeler "Tekrar dene" ve "Giriş ekranına dön".
- 4: İstek yeniden gider; uydurma kod olduğu için "Bağlantının süresi doldu" ekranına geçilir.

### TC-DC-GIRIS-024 · https dönüş bağlantısı (App Link) uygulamayı açar

- **Linear:** `DOC-553`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** misafir/oturumsuz
- **Ön koşul ve test verisi:** `https://www.doctorcalendar.com/auth/mf?code=gecersiz-kod-123` bağlantısı bir notta ya da e-postada. Uygulama Play'den kurulu (imza parmak izi `assetlinks.json` ile eşleşmeli).
- **Teknik:** Durum geçişi: dışarıdaki bağlantı → uygulama.
- **Otomasyon:** Engelli. Engel: gerçek cihaz (dışarıdan açılan https bağlantısı); test verisi (`www.doctorcalendar.com/.well-known/assetlinks.json` bugün 404, geliştiricinin `docs/well-known-doctorcalendar.md`). Kontrol: `adb shell pm get-app-links com.doctorcalendar.app`.
- **Not:** Bu yol MF uygulamasındaki "Takvimim" içindir; giriş ekranındaki "MediFinder ile giriş yap" buna bağlı değil (dönüşü WebView yakalıyor).

**Adımlar**
1. Uygulamanın App Link doğrulamasına bak (`pm get-app-links`).
2. Bağlantıya telefondaki bir nottan dokun.

**Beklenen sonuç**
- 1: `www.doctorcalendar.com` "verified" olmalı. Olası hata: `assetlinks.json` yayımlanmadığı için doğrulama başarısız; ayrıca `app.json`'daki intent filter yalnız `www.doctorcalendar.com/auth/mf`'i kapsıyor, DOC-611'deki `dev.doctorcalendar.com` dönüşünü kapsamıyor.
- 2: Bağlantı tarayıcıda değil uygulamada açılır ve "Bağlantının süresi doldu" ekranı görünür. Doğrulama yoksa tarayıcıda DC web sayfası açılır (bilinen backend işi).

### TC-DC-GIRIS-025 · Birden çok organizasyonlu hesap MF'in seçtiği organizasyonda açılır

- **Linear:** `DOC-553`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (üye)
- **Ön koşul ve test verisi:** İki organizasyonda üyeliği olan, MF'e bağlı bir hekim hesabı; uygulamada en son ikinci organizasyon seçili bırakılmış. MF dönüşü birinci organizasyonu (`organization_id`) taşır.
- **Teknik:** Karar tablosu: seçili organizasyon = MF'in organizasyonu / farklı.
- **Otomasyon:** Engelli. Engel: test hesabı (iki organizasyonlu, MF'e bağlı hekim). Seçiciler: `text: "MediFinder ile giriş yap"`, `text: "Devam et"`, ana sayfadaki klinik seçici (`text: "Klinik seç"`, doğrulanmalı).

**Adımlar**
1. "MediFinder ile giriş yap" ile gir, "Devam et"e dokun.
2. Ana sayfanın üstündeki klinik adına bak.

**Beklenen sonuç**
- 1: Ana sayfa açılır.
- 2: MF'in seçtiği organizasyon seçili; geçiş hatası olursa da oturum açık kalır ve klinik elle değiştirilebilir (doğrulanmalı, geliştiricinin `BACKEND_TODO.md` madde 54).

### TC-DC-GIRIS-026 · MF sayfasında Google ile giriş (WebView)

- **Linear:** `DOC-611`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** misafir/oturumsuz
- **Ön koşul ve test verisi:** Oturumsuz, WebView'da MF oturumu yok. Ekibin test Google hesabı.
- **Teknik:** Keşif; denklik sınıfları: e-posta / Apple / Google.
- **Otomasyon:** Elle kalır: MF web sayfasının ve Google'ın davranışı; sonuç ekran görüntüsüyle kaydedilir.

**Adımlar**
1. "MediFinder ile giriş yap"a dokun; MF sayfasındaki giriş seçeneklerine bak.
2. Google düğmesi varsa dokun.
3. Apple düğmesi varsa dokun, "Kapat" ile çık.

**Beklenen sonuç**
- 1: DOC-611 MF girişinde e-posta / şifre, Google ve Apple'ı sayıyor. Google gömülü tarayıcıları reddettiği için uygulamanın sözleşmesi (`docs/medifinder-web-login-intent.md`) `intent=doctorcalendar` varken Google düğmesinin gizlenmesini istiyor: Google düğmesi görünmemeli (doğrulanmalı, MF web işi).
- 2: Düğme görünüyorsa Google'ın "403 disallowed_useragent" sayfası açılabilir. Olası hata: giriş sistem tarayıcısında değil uygulamanın WebView'ında (`src/features/auth/sections/medifinder-web-sheet.tsx:134`); MF web düğmeyi gizlemezse Google hesaplı hekim giremez.
- 3: Apple sayfası WebView'da açılır (doğrulanmalı).

### TC-DC-GIRIS-027 · Şifremi unuttum: kod, yeni şifre, "Şifreniz yenilendi", yeni şifreyle giriş

- **Linear:** `DOC-602`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Şifreli, tek kullanımlık bir hekim hesabı; e-postası ekibin okuyabildiği posta kutusunda. `dolu` / `bos` kullanılmaz (güvenlik kuralı).
- **Teknik:** Durum geçişi: e-posta → doğrulama → bitti → giriş.
- **Otomasyon:** Engelli. Engel: e-posta kodu; test hesabı (tek kullanımlık hesap). Seçiciler: `text: "Şifremi unuttum"`, `text: "E-posta adresi"`, `text: "Kod gönder"`, `text: "Doğrulama kodu"`, `text: "Yeni şifre"`, `text: "Yeni şifre (tekrar)"`, `text: "Şifreyi yenile"`, `text: "Şifreniz yenilendi"`, `text: "Girişe dön"`.

**Adımlar**
1. "E-posta ile giriş" › "Şifremi unuttum". Hesabın e-postasını yaz, "Kod gönder"e dokun.
2. Posta kutusundan kodu al; "Doğrulama kodu"na yaz. Yeni şifreyi (en az 8 karakter) iki alana yaz, "Şifreyi yenile"ye dokun.
3. "Girişe dön"e dokun.
4. Eski şifreyle "Giriş yap"ı dene; sonra yeni şifreyle gir.

**Beklenen sonuç**
- 1: Doğrulama adımı açılır: "<e-posta> adresi kayıtlıysa doğrulama kodu gönderdik. Kodu ve yeni şifrenizi girin." Alanlar "Doğrulama kodu", "Yeni şifre", "Yeni şifre (tekrar)"; "Şifreyi yenile" düğmesi; altında pasif "Kodu tekrar gönder (m:ss)" geri sayımı. Kod e-postası birkaç dakika içinde gelir.
- 2: Başlık "Şifreniz yenilendi", metin "Yeni şifrenizle e-posta ile giriş yapabilirsiniz.", düğme "Girişe dön".
- 3: "E-posta ile giriş" ekranına dönülür.
- 4: Eski şifrede şifre altında "E-posta veya şifre hatalı. Tekrar deneyin."; yeni şifreyle ana sayfa açılır.

### TC-DC-GIRIS-028 · Şifremi unuttum: e-posta adımının doğrulamaları

- **Linear:** `DOC-602`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** misafir/oturumsuz
- **Ön koşul ve test verisi:** "Şifremi Unuttum" ekranı açık.
- **Teknik:** Denklik sınıfları: boş, biçimsiz; istek gitmez.
- **Otomasyon:** Yazılabilir: oturumsuz, istek gitmez. Seçiciler: `text: "Kod gönder"`, `text: "E-posta adresi"`, `text: "E-posta adresi zorunlu."`, `text: "Geçerli bir e-posta adresi girin."`.

**Adımlar**
1. Alanı boş bırakıp "Kod gönder"e dokun.
2. `doktor@klinik` yaz, "Kod gönder"e dokun.
3. Alana bir karakter ekle.

**Beklenen sonuç**
- 1: Alanın altında "E-posta adresi zorunlu."; adım değişmez.
- 2: "Geçerli bir e-posta adresi girin."
- 3: Uyarı kaybolur.

### TC-DC-GIRIS-029 · Kayıtsız e-posta: akış aynı, hesabın varlığı belli olmaz

- **Linear:** `DOC-602`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** misafir/oturumsuz
- **Ön koşul ve test verisi:** Ekibin test alanında DC hesabı olmayan bir takma ad (ör. `dc-yok-<tarih>@<test alanı>`). Karşılaştırma için TC-DC-GIRIS-027'deki kayıtlı adresin ekranı (ekran görüntüsü).
- **Teknik:** Denklik sınıfları: kayıtlı / kayıtsız / şifresiz MF hesabı; hesap varlığının sızmaması.
- **Otomasyon:** Yazılabilir: oturumsuz; kayıtsız adrese e-posta gitmez. Seçiciler: `text: "Kod gönder"`, `text: ".*adresi kayıtlıysa doğrulama kodu gönderdik.*"`, `text: "Kodu tekrar gönder \\(.*\\)"`, `text: "Şifreyi yenile"`, `text: "Kod hatalı. Kontrol edip tekrar deneyin."`.

**Adımlar**
1. Kayıtsız adresi yaz, "Kod gönder"e dokun.
2. Ekranı kayıtlı adresin ekranıyla karşılaştır.
3. Koda `123456`, iki şifre alanına `YeniSifre123` yaz; "Şifreyi yenile"ye dokun.
4. Ağ izleyici varsa 1 ve 3'teki istekleri incele.

**Beklenen sonuç**
- 1: Hata çıkmaz; doğrulama adımı açılır: "<adres> adresi kayıtlıysa doğrulama kodu gönderdik. Kodu ve yeni şifrenizi girin."
- 2: Metin, alanlar ve geri sayım kayıtlı adresle aynı; hesabın olmadığını gösteren hiçbir fark yok. Geri sayım süresi de aynı olmalı (sunucunun `retry_after`'ı; doğrulanmalı).
- 3: Kod alanının altında "Kod hatalı. Kontrol edip tekrar deneyin." (kayıtlı adreste yanlış kodla aynı metin).
- 4: 1'de `send` isteği başarılı döner (`challenge_id` boş). 3'te sunucuya istek gitmez; yanıt uygulamada üretilir.

### TC-DC-GIRIS-030 · Doğrulama adımının yerel kuralları (kod, 7 / 8 karakter, tekrar)

- **Linear:** `DOC-602`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** misafir/oturumsuz
- **Ön koşul ve test verisi:** TC-DC-GIRIS-029'daki kayıtsız adresle doğrulama adımı açık (e-posta gitmez).
- **Teknik:** Sınır değer analizi: şifre 7 / 8 karakter; kod alanında rakam dışı ve 8'den uzun giriş.
- **Otomasyon:** Yazılabilir: oturumsuz, kayıtsız adresle. Seçiciler: `text: "Doğrulama kodu"`, `text: "Yeni şifre"`, `text: "Yeni şifre (tekrar)"`, `text: "Şifreyi yenile"`, `text: "Doğrulama kodu zorunlu."`, `text: "Yeni şifre zorunlu."`, `text: "Şifre en az 8 karakter olmalı."`, `text: "Şifreler eşleşmiyor."`.

**Adımlar**
1. Bütün alanlar boşken "Şifreyi yenile"ye dokun.
2. Koda `12ab34` yaz.
3. Koda `1234567890` yaz.
4. Şifreye `Abcdef1` (7 karakter) yaz, tekrar alanına aynısını; "Şifreyi yenile".
5. Şifreyi `Abcdef12` (8 karakter), tekrarı `Abcdef13` yap; "Şifreyi yenile".
6. Tekrarı `Abcdef12` yap; "Şifreyi yenile".

**Beklenen sonuç**
- 1: Kod altında "Doğrulama kodu zorunlu.", yeni şifre altında "Yeni şifre zorunlu."
- 2: Alanda yalnız rakamlar kalır: `1234`.
- 3: Alan 8 rakamda durur: `12345678`.
- 4: Yeni şifre altında "Şifre en az 8 karakter olmalı."
- 5: Kısalık uyarısı yok; tekrar alanının altında "Şifreler eşleşmiyor."
- 6: Yerel uyarı yok; kayıtsız adres olduğu için kod altında "Kod hatalı. Kontrol edip tekrar deneyin."

### TC-DC-GIRIS-031 · Hatalı kod (`otp_invalid`)

- **Linear:** `DOC-602`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** E-postası ekibin posta kutusunda olan şifreli bir test hesabı (kod gelir ama kullanılmaz; şifre değişmez). Bir yanlış deneme.
- **Teknik:** Denklik sınıfları: doğru / yanlış kod.
- **Otomasyon:** Engelli. Engel: test hesabı (posta kutusu ekibin olan hesap; `dolu`'nun kutusu geliştiricinin). Seçiciler: `text: "Kod gönder"`, `text: "Doğrulama kodu"`, `text: "Şifreyi yenile"`, `text: "Kod hatalı. Kontrol edip tekrar deneyin."`.

**Adımlar**
1. Hesabın e-postasıyla "Kod gönder"e dokun.
2. Koda gelen koddan farklı 6 rakam, iki şifre alanına `YeniSifre123` yaz; "Şifreyi yenile"ye dokun.
3. Kod alanını değiştir.

**Beklenen sonuç**
- 1: Doğrulama adımı açılır.
- 2: Kod alanının altında "Kod hatalı. Kontrol edip tekrar deneyin."; şifre değişmez.
- 3: Uyarı kaybolur.

### TC-DC-GIRIS-032 · Süresi dolan kod (`otp_expired`)

- **Linear:** `DOC-602`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** TC-DC-GIRIS-031'deki hesap. Kodun geçerlilik süresi bilinmiyor (doğrulanmalı; geliştiriciden).
- **Teknik:** Sınır değer analizi: süre dolmadan / dolduktan sonra.
- **Otomasyon:** Engelli. Engel: e-posta kodu; test hesabı. Seçiciler: `text: "Şifreyi yenile"`, `text: "Kodun süresi doldu. Yeni kod isteyin."`, `text: "Kodu tekrar gönder"`.

**Adımlar**
1. Kod iste; süre dolana kadar bekle.
2. Doğru kodu ve geçerli yeni şifreyi yaz, "Şifreyi yenile"ye dokun.
3. "Kodu tekrar gönder"e dokun; yeni kodla yinele.

**Beklenen sonuç**
- 1: Geri sayım bitince düğme "Kodu tekrar gönder" olur ve dokunulabilir.
- 2: Kod altında "Kodun süresi doldu. Yeni kod isteyin."; şifre değişmez.
- 3: Yeni kod gelir, kod alanı boşalır; şifre yenilenir ("Şifreniz yenilendi").

### TC-DC-GIRIS-033 · Çok fazla hatalı kod (`otp_attempts_exceeded`)

- **Linear:** `DOC-602`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Tek kullanımlık hesap. Deneme sınırı bilinmiyor (doğrulanmalı).
- **Teknik:** Sınır değer analizi: sınıra kadar yanlış kod, sonra doğru kod.
- **Otomasyon:** Engelli. Engel: e-posta kodu; test hesabı (tek kullanımlık). Seçiciler: `text: "Şifreyi yenile"`, `text: "Kod hatalı. Kontrol edip tekrar deneyin."`, `text: "Çok fazla hatalı deneme yaptınız. Yeni kod isteyin."`.

**Adımlar**
1. Kod iste; sınır aşılana kadar yanlış kod gönder.
2. Ardından doğru kodu gönder.
3. Geri sayım bitince yeni kod iste ve doğru kodla yenile.

**Beklenen sonuç**
- 1: Sınıra kadar "Kod hatalı. Kontrol edip tekrar deneyin."; sınır aşılınca kod altında "Çok fazla hatalı deneme yaptınız. Yeni kod isteyin."
- 2: Doğru kod da kabul edilmez; aynı uyarı (doğrulanmalı).
- 3: Şifre yenilenir.

### TC-DC-GIRIS-034 · "Kodu tekrar gönder" geri sayımı ve aynı adrese yeniden gönderim

- **Linear:** `DOC-602`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** TC-DC-GIRIS-031'deki hesap. En çok iki kod e-postası istenir.
- **Teknik:** Durum geçişi: geri sayım → hazır; sınır: süre dolmadan aynı adres.
- **Otomasyon:** Engelli. Engel: test hesabı (posta kutusu ekibin olan hesap). Seçiciler: `text: "Kodu tekrar gönder \\(.*\\)"` (`enabled: false`), `text: "Kodu tekrar gönder"`, `text: "Geri"`, `text: "Kod gönder"`, `text: "Çok fazla kod istediniz. Biraz bekleyip tekrar deneyin."`.

**Adımlar**
1. Kod iste; "Kodu tekrar gönder (m:ss)" düğmesine dokunmayı dene ve süreyi izle.
2. Süre dolmadan "Geri"ye dokun; aynı adresle "Kod gönder"e dokun.
3. "Geri"ye dokun; adresi başka bir kayıtlı test adresiyle değiştirip "Kod gönder"e dokun.
4. İlk adresin doğrulama adımında süre dolunca "Kodu tekrar gönder"e dokun.

**Beklenen sonuç**
- 1: Düğme pasif; süre `m:ss` biçiminde her saniye azalır (ör. "Kodu tekrar gönder (0:59)").
- 2: E-posta adımına dönülür; "Kod gönder" yeni istek göndermeden doğrulama adımını açar, geri sayım kaldığı yerden sürer; yeni e-posta gelmez.
- 3: Yeni adrese yeni bir kod gider; ikinci adresin geri sayımı başlar. Sunucu sık istek için 429 dönerse e-posta alanının altında "Çok fazla kod istediniz. Biraz bekleyip tekrar deneyin." (doğrulanmalı).
- 4: Yeni kod gelir; kod alanı boşalır ve geri sayım yeniden başlar.

### TC-DC-GIRIS-035 · Zayıf yeni şifre: sunucunun nedeni alanın altında

- **Linear:** `DOC-602`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** TC-DC-GIRIS-031'deki hesap ve geçerli bir kod. Zayıf ama 8 karakterlik şifreler: `12345678`, `password`.
- **Teknik:** Denklik sınıfları: yalnız rakam / yaygın şifre.
- **Otomasyon:** Engelli. Engel: e-posta kodu; test hesabı. Seçiciler: `text: "Yeni şifre"`, `text: "Şifreyi yenile"`.

**Adımlar**
1. Doğru kodla, yeni şifreye ve tekrarına `12345678` yaz; "Şifreyi yenile"ye dokun.
2. Şifreyi `password` yap, yinele.

**Beklenen sonuç**
- 1: Sunucu `errors.new_password` dönerse nedeni "Yeni şifre" alanının altında görünür (metin sunucudan; doğrulanmalı). Sunucu kabul ederse şifre yenilenir; sonuç rapora yazılır.
- 2: Aynı davranış.

### TC-DC-GIRIS-036 · "MediFinder şifremi yenile" MF şifre sayfasını açar

- **Linear:** `DOC-602`, `DOC-636`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** misafir/oturumsuz
- **Ön koşul ve test verisi:** "Şifremi Unuttum" ekranı açık; emülatörde Chrome var.
- **Teknik:** Durum geçişi: uygulama → tarayıcı → uygulama.
- **Otomasyon:** Yazılabilir: oturumsuz, MF sayfasında gönderim yapılmaz. Seçiciler: `text: "MediFinder şifremi yenile"`, Chrome adres çubuğu (`id: com.android.chrome:id/url_bar`) `dash.medifinder.com/forgot-password`, `text: "MediFinder açılıyor"`, `text: "Girişe dön"`.

**Adımlar**
1. "MediFinder şifremi yenile"ye dokun.
2. Uygulamaya dön; "Girişe dön"e dokun.

**Beklenen sonuç**
- 1: Tarayıcıda MediFinder'ın şifre sıfırlama sayfası açılır (`https://dash.medifinder.com/forgot-password/`). DOC-636'daki MF yönlendirmesi bu bağlantıda.
- 2: Uygulamada "MediFinder açılıyor" ekranı vardı; "Girişe dön" "Şifremi Unuttum" ekranına döndürür.

### TC-DC-GIRIS-037 · Profil › "Giriş ve güvenlik": MediFinder ve Şifre satırları

- **Linear:** `DOC-602`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `dolu` ile giriş yapılmış (şifreli, MF'e bağlı değil).
- **Teknik:** Karar tablosu: `has_password` × MF bağlı.
- **Otomasyon:** Yazılabilir: `dolu` ile, yalnız okur. Seçiciler: `id: tab-more`, `id: more-settings`, `id: settings-profile` (ya da `openLink: doctorcalendar://settings/profile`), `text: "Giriş ve güvenlik"`, `text: "MediFinder"`, `text: "Bağlı değil"`, `text: "Şifre"`, `text: "Tanımlı"` (Profil ekranında testID yok; önerilen `profile-security-password`).

**Adımlar**
1. Daha Fazla › Ayarlar › "Profili düzenle"ye dokun.
2. "Giriş ve güvenlik" kartına kaydır.
3. "MediFinder" satırına dokun.
4. "Şifre" satırına dokun.

**Beklenen sonuç**
- 1: "Profil" ekranı açılır.
- 2: Kartta "MediFinder" satırı "Bağlı değil", "Şifre" satırı "Tanımlı".
- 3: Satır dokunmaya yanıt vermez (ok işareti yok).
- 4: "Şifre değiştir" ekranı açılır (TC-DC-GIRIS-038).

### TC-DC-GIRIS-038 · "Şifre değiştir" ekranının yerel kuralları

- **Linear:** `DOC-602`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `dolu` ile giriş; "Şifre değiştir" ekranı açık. Bu senaryoda şifre değişmez (her adımda istek gitmez).
- **Teknik:** Sınır değer analizi: 7 / 8 karakter; zorunlu alanlar.
- **Otomasyon:** Yazılabilir: `dolu` ile; sunucuya istek gitmez. Seçiciler: `openLink: doctorcalendar://settings/password`, `text: "Şifre değiştir"`, `text: "Mevcut şifre"`, `text: "Yeni şifre"`, `text: "Yeni şifre (tekrar)"`, `text: "Şifreyi değiştir"`, `text: "Mevcut şifre zorunlu."`, `text: "Yeni şifre zorunlu."`, `text: "Şifre en az 8 karakter olmalı."`, `text: "Şifreler eşleşmiyor."` (testID yok; önerilen `password-current`, `password-new`, `password-repeat`, `password-footer-primary`).

**Adımlar**
1. Ekrana bak.
2. Alanlar boşken "Şifreyi değiştir"e dokun.
3. Mevcut şifreye `x`, yeni şifreye ve tekrarına `Abcdef1` (7 karakter) yaz; "Şifreyi değiştir".
4. Yeni şifreyi `Abcdef12`, tekrarı `Abcdef13` yap; "Şifreyi değiştir".
5. "Geri"ye dokun.

**Beklenen sonuç**
- 1: Başlık "Şifre değiştir"; kartta "Mevcut şifrenizi ve yeni şifrenizi girin.", "Mevcut şifre", "Yeni şifre", "Yeni şifre (tekrar)" alanları (her birinde "Göster"); altta "Şifreyi değiştir" düğmesi.
- 2: "Mevcut şifre zorunlu." ve "Yeni şifre zorunlu."
- 3: Mevcut şifre uyarısı yok; yeni şifre altında "Şifre en az 8 karakter olmalı."
- 4: Tekrar alanının altında "Şifreler eşleşmiyor."
- 5: Profil'e dönülür; "Şifre" satırı "Tanımlı" kalır.

### TC-DC-GIRIS-039 · Yanlış mevcut şifre: uyarı "Mevcut şifre" alanının altında

- **Linear:** `DOC-602`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `dolu` ile giriş; yanlış bir mevcut şifre (ör. `yanlis-sifre-1`). Tek deneme; sunucu 400 döner ve şifre değişmez.
- **Teknik:** Denklik sınıfları: doğru / yanlış mevcut şifre.
- **Otomasyon:** Yazılabilir: `dolu` ile, bir istek; şifre değişmez. Seçiciler: `openLink: doctorcalendar://settings/password`, `text: "Mevcut şifre"`, `text: "Yeni şifre"`, `text: "Yeni şifre (tekrar)"`, `text: "Şifreyi değiştir"`, sunucu metni için `text: "Şifre değiştir"` ekranında kalındığının kontrolü.

**Adımlar**
1. Mevcut şifreye yanlış şifreyi, yeni şifre ve tekrarına `YeniSifre123` yaz; "Şifreyi değiştir"e dokun.
2. "Mevcut şifre" alanına bir karakter ekle.
3. Çıkış yapıp `dolu`'nun bilinen şifresiyle gir.

**Beklenen sonuç**
- 1: Düğmede yükleniyor göstergesi; sonra "Mevcut şifre" alanının altında sunucunun nedeni (metin sunucudan, `errors.current_password`; doğrulanmalı). "Şifreniz değiştirildi." çıkmaz, ekranda kalınır.
- 2: Uyarı kaybolur.
- 3: Giriş yapılır; şifre değişmemiştir.

### TC-DC-GIRIS-040 · Şifreyi değiştir ve yeni şifreyle gir

- **Linear:** `DOC-602`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Şifreli, tek kullanımlık bir hekim hesabı (ortak hesap değil).
- **Teknik:** Durum geçişi: eski şifre → yeni şifre.
- **Otomasyon:** Engelli. Engel: test hesabı (tek kullanımlık hesap; ortak hesabın şifresi değiştirilmez). Seçiciler: `openLink: doctorcalendar://settings/password`, `text: "Şifreyi değiştir"`, `text: "Şifreniz değiştirildi."`, `text: "OK|Tamam"`, `id: more-sign-out`.

**Adımlar**
1. Doğru mevcut şifreyi ve geçerli yeni şifreyi (iki kez) yaz, "Şifreyi değiştir"e dokun.
2. Uyarıyı kapat.
3. Çıkış yap; eski şifreyle, sonra yeni şifreyle gir.

**Beklenen sonuç**
- 1: "Şifreniz değiştirildi." uyarısı.
- 2: Profil'e dönülür; "Şifre" satırı "Tanımlı".
- 3: Eski şifrede "E-posta veya şifre hatalı. Tekrar deneyin."; yeni şifreyle ana sayfa açılır.

### TC-DC-GIRIS-041 · Şifresiz (MF ile açılmış) hesapta "Şifre oluştur"

- **Linear:** `DOC-602`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** MF ile açılmış, DC şifresi olmayan (`has_password: false`) tek kullanımlık bir hekim hesabı; "MediFinder ile giriş yap" ile girilmiş.
- **Teknik:** Karar tablosu: `has_password` false → oluştur, true → değiştir; durum geçişi.
- **Otomasyon:** Engelli. Engel: test hesabı (şifresiz, MF'e bağlı tek kullanımlık DC hesabı). Seçiciler: `openLink: doctorcalendar://settings/profile`, `text: "Tanımlı değil"`, `text: "Şifre oluştur"`, `text: "Şifre oluşturursanız e-posta ve şifrenizle de giriş yapabilirsiniz."`, `text: "Şifreniz oluşturuldu."`, `text: "Şifre değiştir"`.

**Adımlar**
1. Ayarlar › Profil › "Giriş ve güvenlik" kartına bak.
2. "Şifre" satırına dokun.
3. Yeni şifreyi ve tekrarını yaz, "Şifre oluştur"a dokun; uyarıyı kapat.
4. "Şifre" satırına yeniden dokun.
5. Çıkış yap; "E-posta ile giriş" ile hesabın e-postası ve yeni şifreyle gir.

**Beklenen sonuç**
- 1: "MediFinder" satırı "Bağlı", "Şifre" satırı "Tanımlı değil".
- 2: Başlık "Şifre oluştur"; "Şifre oluşturursanız e-posta ve şifrenizle de giriş yapabilirsiniz." "Mevcut şifre" alanı yok; yalnız "Yeni şifre" ve "Yeni şifre (tekrar)"; düğme "Şifre oluştur".
- 3: "Şifreniz oluşturuldu." uyarısı; Profil'e dönülür, "Şifre" satırı "Tanımlı".
- 4: Ekran artık "Şifre değiştir" ve "Mevcut şifre" alanıyla açılır.
- 5: Ana sayfa açılır.
