# Profil düzenleme, ayarlar ve hesap silme

Kimlik öneki: `TC-PROFIL`. Sen panosu (hasta), Ayarlar menüsü ve bölümleri, profil fotoğrafı ve profil alanları, e-posta, telefon ve şifre değiştirme, uygulama dili, saat dilimi ve bildirim tercihleri, engellenen kullanıcılar, bağlı hesaplar, destek talepleri, hesap silme ve engelleri. Çıkış: TC-GIRIS-013. Okuma kuralları: `README.md`.

## Senaryo listesi

| Kimlik | Başlık | Öncelik | Otomasyon |
|---|---|---|---|
| TC-PROFIL-001 | Girişten sonra ilaç ekleme, düzenleme, silme ve çıkış | P1 | otomatik (Android) |
| TC-PROFIL-002 | Hesap silme engelleri: abonelik listesi ve her engeli sahibinin kimliğinde açma | P1 | engelli: test hesabı, test verisi |
| TC-PROFIL-003 | Kurum kimliğinde destek talepleri kurumun talepleridir | P1 | engelli: test hesabı |
| TC-PROFIL-004 | Hastanın Sen panosu ve Sağlığım menüsü | P1 | otomatik (Android) |
| TC-PROFIL-005 | Ayarlar: kimliğe göre bölümler ve Hesap bilgileri satırları | P1 | kısmen (1–5, Android); engelli: test hesabı (6) |
| TC-PROFIL-006 | Şifre değiştirme: zorunlu alan, 8 karakter sınırı, eşleşmeyen ve yanlış mevcut şifre | P1 | yazılabilir |
| TC-PROFIL-007 | E-posta ve telefon değiştirme: alan doğrulaması ve doğrulama kodu | P1 | yazılabilir (1–4) |
| TC-PROFIL-008 | Uygulama dilini değiştirme ve geri alma | P2 | yazılabilir |
| TC-PROFIL-009 | Bildirim tercihleri: "Tümü" ve kanallar | P2 | yazılabilir |
| TC-PROFIL-010 | Destek talepleri: liste, filtreler ve yeni talep formu | P1 | kısmen (1–4); engelli: onay gerekli (5–6) |
| TC-PROFIL-011 | Hesap silme: basılı tutmayı erken bırakmak ve onaydan vazgeçmek hesabı silmez | P1 | yazılabilir |
| TC-PROFIL-012 | Hesap silme: engeli olmayan tek kullanımlık hesap silinir ve oturum kapanır | P1 | engelli: test hesabı, e-posta kodu |
| TC-PROFIL-013 | Randevularım: yaklaşan ve geçmiş randevular, durum ve "Görüşmeye katıl" | P1 | engelli: test verisi |
| TC-PROFIL-014 | Ana uzmanlık değişikliği onaya düşer ve talep geri çekilir | P1 | engelli: onay gerekli |
| TC-PROFIL-015 | Randevularım: takvimde güne dokununca liste o güne süzülür | P1 | engelli: test verisi |
| TC-PROFIL-016 | Ayarlar: "Yorum daveti" günü (1–365) kaydedilir ve boş bırakılınca varsayılan | P1 | yazılabilir |
| TC-PROFIL-017 | "Bağlı işletme": bir kliniği ana lokasyon yapma ve geri alma | P1 | engelli: test verisi |

**Ortak ön koşullar**
- Test ortamı (apiv3): `scripts/build-android.sh test` ile derlenen paket. Emülatör `MF_QA_Pixel` (Türkçe, konum İstanbul).
- Hesap gerektiren senaryolar panelin Hesaplar sayfasındaki hesapla koşulur; çalıştırma formu hangi hesabın kullanılacağını sorar. Şifre hiçbir yere yazılmaz.
- Test sunucusuna yalnız kendi test hesaplarımızın verisi yazılır ve senaryonun sonunda geri alınır (dil, bildirim tercihleri, e-posta). Kayıtlı rol hesaplarının şifresi ve e-postası kalıcı olarak değiştirilmez: şifre senaryosunda mevcut şifre alanına bilerek yanlış değer yazılır.
- Hesap silme yalnız o test için açılmış tek kullanımlık hesapla yapılır (README, "Hesap silme"). Kayıtlı rol hesaplarında "Evet, hesabımı sil"e hiçbir koşulda dokunulmaz.
- Ayarlar'a üç yoldan girilir: "Sen" başlığındaki ayar düğmesi, Ana Sayfa'daki kimlik çipinin menüsünde "Ayarlar", profil tamamlama kartı. Bölüm ve satırlar seçili kimliğe göre değişir (TC-PROFIL-005).

### TC-PROFIL-001 · Girişten sonra ilaç ekleme, düzenleme, silme ve çıkış

- **Öncelik:** P1 · **Rol:** Hasta · **İlgili risk:** #2, #13
- **Ön koşul ve test verisi:** Test ortamında hasta hesabı (Hesaplar sayfası). İlaç adı her koşuda yenidir: "QA ilacı" ve rastgele harfler; böylece yarıda kalmış bir koşudan kalan kayıt bununla karışmaz. Senaryo kendi eklediği ilacı siler; hesapta önceki koşulardan kalan "QA ilacı" kayıtları da başta silinir.
- **Teknik:** Durum geçişi: oturum yok → oturum açık → ilaç yok → eklendi → düzenlendi → silindi → oturum kapalı.
- **Otomasyon:** Otomatik: `maestro/flows/account/medication-add-edit-delete.yaml` (1–6), yalnız Android: gün ve saat seçicileri alttan açılan pencerede ve iOS'ta içerikleri Maestro'ya görünmüyor.

**Adımlar**
1. Hasta hesabının e-postası ve şifresiyle giriş yap.
2. "Sen" sekmesine geç; "İlaçlar" bölümünde "Tümünü gör"e dokun.
3. "İlaç ekle"ye dokun. "İlaç adı"na yeni adı yaz; "Alınması gereken günler"de bir gün seçip "Onayla"ya dokun; "Gün içinde alınması gereken adet"i 1'e indir; "Alınması gereken saat"te "Onayla"ya dokun; "Kaydet"e dokun.
4. Kaydedilen ilaca dokun ve "Düzenle"yi seç; adın sonuna bir kelime ekleyip "Kaydet"e dokun.
5. İlaca dokun ve "Sil"i seç; açılan pencerede yeniden "Sil"e dokun.
6. "Sen" sekmesindeki ayarlar düğmesinden "Ayarlar"ı aç; "Çıkış yap"a dokun ve onayla.

**Beklenen sonuç**
- 1: Ana sekmeler açılır ("Ana Sayfa").
- 2: "İlaçlarım" ekranı açılır.
- 3: Form kapanır; ilaç "Kayıtlı ilaçlarım" altında yazılan adla görünür.
- 4: Liste yeni adı gösterir.
- 5: "İlacı sil" penceresi "\"{{ad}}\" silinsin mi? Bu işlem geri alınamaz." diye sorar; onaydan sonra ilaç listeden kalkar.
- 6: "Çıkış yapmak istiyor musun?" sorulur; onaydan sonra misafirin ana sayfası açılır ("Hoş geldin" ve "Giriş yap"), "Sen" sekmesi artık giriş penceresini açar. (Cihazda görüldü, 2026-11-04.)

### TC-PROFIL-002 · Hesap silme engelleri: abonelik listesi ve her engeli sahibinin kimliğinde açma

- **Durum:** Taslak (1.6.6 (40), `9ad24e77`): koddan yazıldı, ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Kurum yöneticisi · **İlgili risk:** #1, #13
- **Sürüm:** 1.6.6 (40) ve sonrası (`9ad24e77`): sunucunun bütün engellerini listeleyen ekran ve engelin sahibinin kimliğine geçiş bu sürümde geldi (MF-4560). Önceki pakette açılışta abonelik uyarısı ("{{plan}} aboneliğin devam ediyor…", "Aboneliğin {{date}} tarihinde sona eriyor…") çıkıyordu; bu metinler kaldırıldı.
- **Ön koşul ve test verisi:** Yalnız bu test için açılmış tek kullanımlık hesap (README, "Hesap silme"). Hesapta kişisel ücretli bir plan, yönettiği bir kurumun ücretli planı ve otomatik yenilenen bir liste satışı. Bir de iptal emri verilmiş (dönem sonunda bitecek) bir plan.
- **Teknik:** Karar tablosu: sahip (kişisel, kurum) × tür (plan, liste) × iptal emri (var, yok).
- **Otomasyon:** Engelli. Engel: test hesabı (tek kullanımlık hesap); test verisi (ücretli plan ve liste satışı).

**Adımlar**
1. Ayarlar > hesap silme ("Hesabını sil") ekranını aç; metinlere bak.
2. "Hesabımı sil"i 3 saniye basılı tut; "Hesabın silinsin mi?" penceresinde "Evet, hesabımı sil"e dokun.
3. Listedeki kişisel plan satırının "Aboneliği yönet" düğmesine dokun; sonra geri dön.
4. Kurum planı satırının "Aboneliği yönet" düğmesine dokun. Hangi kimlikte olduğuna bak; geri dön.
5. Liste satışı satırının "Liste aboneliğini yönet" düğmesine dokun.
6. Bütün abonelikleri iptal et (iptal emri verilmiş plan dahil) ve 2. adımı yeniden yap.

**Beklenen sonuç**
- 1: "Hesabını silmek üzeresin", açıklama ve basılı tutma ipucu. Abonelik uyarısı açılışta görünmez.
- 2: Pencere kapanır; ekranda "Hesabını silmeden önce şu abonelikleri iptal etmen gerekiyor:" ve altında her engel ayrı satırda: sahip ("Kişisel hesap" ya da kurumun adı) · plan adı, sunucunun açıklaması ve yönetme düğmesi. Kişisel engel önce gelir. Hesap silinmez, oturum açık kalır.
- 3: Kişisel kimlikte Planım ekranı açılır.
- 4: Uygulama önce o kurumun kimliğine geçer, sonra kurumun Planım ekranı açılır (boş ya da "plan yok" görünmez). Geri dönüldüğünde kurum kimliğinde kalınır (doğrulanmalı: kullanıcı bunu fark ediyor mu).
- 5: Engelin sahibinin kimliğinde o satışın ayrıntısı açılır; "liste sıranız yok" görünmez.
- 6: İptal emri verilmiş plan engel sayılmaz (sunucunun kararı, doğrulanmalı); engel kalmadıysa hesap silinir ve oturum kapanır. Olası hata: sunucunun satır açıklaması ham, İngilizce gelebilir; ekranda olduğu gibi yazılıyor (`DeleteBlockerList.tsx`).

### TC-PROFIL-003 · Kurum kimliğinde destek talepleri kurumun talepleridir

- **Durum:** Taslak (1.6.6 (40), `9ad24e77`): koddan yazıldı, ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Kurum yöneticisi · **İlgili risk:** #4, #13
- **Sürüm:** 1.6.6 (40) ve sonrası (`9ad24e77`): talep listesinin aktif kimliğe göre çekilmesi bu sürümde geldi (MF-4022); önceki pakette kurum adına açılan talepler hiçbir kimlikte görünmüyordu.
- **Ön koşul ve test verisi:** Bir kurumu yöneten hesap. Kişisel kimlikte açılmış bir destek talebi ve kurum kimliğinde açılmış bir destek talebi.
- **Teknik:** Karar tablosu: kimlik (kişisel, kurum) × talebin sahibi (kişi, kurum).
- **Otomasyon:** Engelli. Engel: test hesabı (kurum yöneticisi hesabı yok).

**Adımlar**
1. Kişisel kimlikte Ayarlar > destek taleplerini aç (doğrulanmalı: bölümün adı).
2. Kimliği kuruma çevir ve destek taleplerini yeniden aç.
3. Kurum kimliğinde yeni bir talep aç; listeye dön.
4. Kişisel kimliğe dönüp listeye bak.

**Beklenen sonuç**
- 1: Yalnız kişisel kimlikte açılan talepler görünür.
- 2: Yalnız kurumun talepleri görünür; kişisel talepler bu listede yoktur.
- 3: Yeni talep kurum listesinin başında görünür.
- 4: Kurum talebi kişisel listede görünmez. Kimlik değişince liste eski kimliğin verisini göstermez.

### TC-PROFIL-004 · Hastanın Sen panosu ve Sağlığım menüsü

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Hasta · **İlgili risk:** #13
- **Ön koşul ve test verisi:** Hasta hesabı. Profil doluluğu, ilaç, konsültasyon ve ziyaret verisi hesaba göre değişir; senaryo dolu ve boş hâli ayrı ayrı kabul eder. Yalnız okunur.
- **Teknik:** Ekran denetimi; durum geçişi: Sen → alt ekran → Sen.
- **Otomasyon:** Otomatik: `maestro/flows/profile/patient-you-dashboard-health.yaml` (1–6), yalnız Android: alt ekranlardan sistemin geri tuşuyla döner. Randevular boş kartında "yok"un ekranda kesilmesi (BUG-012) erişilebilirlik metninde görünmez, ekran görüntüsünde kalır.

**Adımlar**
1. Hasta hesabıyla "Sen" sekmesini aç; üst bölüme bak.
2. "Profilini tamamla" kartı görünüyorsa dokun; açılan ayar ekranından geri dön.
3. "Profil önizlemesini gör"e dokun; geri dön.
4. Aşağı kaydır; "Konsültasyonlar", "İlaçlar" ve "Randevular" bölümlerinin "Tümünü gör"üne sırayla dokun, her birinden geri dön.
5. "Sağlığım"a dokun; her satırı açıp geri dön.
6. "Randevular" ekranına bak.

**Beklenen sonuç**
- 1: Üstte ad, profil menüsü ve ayar düğmesi; altında "Sağlığım" ve "Gönderilerim" kutucukları ve "Profil önizlemesini gör". Yarıda kalmış bir ödeme varsa uyarı şeridi. Plan, kredi ve "İşletmem" yoktur.
- 2: Kart "Profilini tamamla" ve "%{{n}}" ilerlemesiyle görünür; dokununca ilk eksik alanın ayar ekranı açılır. Profil %100 doluysa kart hiç görünmez.
- 3: Kendi profili ziyaretçinin göreceği biçimde açılır.
- 4: Konsültasyonlar "Konsültasyonlar" ekranını (TC-TEKLIF-011), İlaçlar "İlaçlarım"ı, Randevular "Randevular"ı açar. Boş bölümler: "Henüz konsültasyon yok", "Henüz ilaç eklenmedi" ("İlaç ekle" düğmesiyle), "Yaklaşan randevu yok" (Android'de "yok" ekranda kesiliyor: BUG-012). "Son ziyaret" bölümü yalnız ziyaret varsa görünür. "Dokümanlar" bölümü uygulamada gizli (`you/user/index.tsx`, yorum satırında); görünmez.
- 5: "Sağlığım" başlığı ve satırlar: "Konsültasyonlar", "İlaçlarım", "Randevular", "Değerlendirmeler", "Kaydedilenler"; "Dokümanlar" ve "Mesajlar" yoktur. Her satır kendi ekranını açar ("Değerlendirmeler" → "Değerlendirmelerim", "Kaydedilenler" → "Profiller" ve "Gönderiler" sekmeleri; 2026-11-06 emülatörde görüldü).
- 6: Aylık takvim ve "Randevularım"; liste her zaman boştur: "Yaklaşan randevu yok" ve "Randevu aldığında burada listelenecek." (randevu ucu sunucuda yok; "Randevu al" düğmesi bilerek kapalı).

### TC-PROFIL-005 · Ayarlar: kimliğe göre bölümler ve Hesap bilgileri satırları

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): 1–5 emülatörde doğrulandı (2026-11-06); 6. adım kurum yöneticisi hesabıyla ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Hasta, hekim, kurum yöneticisi · **İlgili risk:** #13, #4
- **Ön koşul ve test verisi:** Hasta, hekim ve kurum yöneticisi hesapları (kurum yöneticisinde kurumsal profil seçili). Yalnız okunur: satırlar açılır, hiçbir şey kaydedilmez; "Bağla", "Kaldır", "Engeli kaldır" ve "Hesabımı sil"e dokunulmaz.
- **Teknik:** Karar tablosu: kimlik × Ayarlar bölümü (aşağıda).
- **Otomasyon:** Kısmen: `maestro/flows/profile/settings-sections-person.yaml` (1–5), yalnız Android; yalnız okur. 6. adımın testi yazıldı ama koşamadı: `maestro/flows/profile/settings-sections-business.yaml`. Engel: test hesabı (Hesaplar sayfasındaki kurum yöneticisi hesabı girişte "E-posta/Kullanıcı Adı veya şifre hatalı." alıyor, 2026-11-06).

**Adımlar**
1. Hasta hesabıyla Ayarlar'ı aç; bölümleri oku.
2. "Hesap bilgileri"ni aç; satırları ve değerlerini oku.
3. "Engellenen kullanıcılar"ı, sonra "Bağlı sosyal medya hesabı"nı aç; geri dön.
4. "Uygulama ayarları"nı aç; satırları oku.
5. Hekim hesabıyla Ayarlar'ı aç; bölümleri oku ve "Profesyonel bilgiler"i aç.
6. Kurum yöneticisiyle kurumsal profilde Ayarlar'ı aç; bölümleri oku ve "İşletme bilgileri"ni aç. "Hesabı sil" satırını aç, metni oku, düğmeye dokunmadan geri dön.

**Beklenen sonuç**
- 1: Başlık "Ayarlar"; bölümler tablodaki gibi; en altta "Çıkış yap".
- 2: "E-posta", "Telefon numarası", "Kullanıcı adı", "Konum", "Şifre" (şifre varsa "••••••••"), "Bağlı sosyal medya hesabı", "Engellenen kullanıcılar" ve kırmızı "Hesabı sil". Değerler hesabın kendi bilgileridir.
- 3: "Engellenen kullanıcılar" ekranında engellenenler "Engeli kaldır" düğmesiyle listelenir; kimse yoksa "Henüz kimseyi engellemediniz." "Sosyal medya hesapları" ekranında "Google" ve "Apple", bağlıysa "Kaldır", değilse "Bağla" (Android'de "Apple" satırı pasif).
- 4: "Bildirimler", "Konum ve saat dilimi" (değer hesabın saat dilimi), "Uygulama dili" (ör. "Türkçe"), "Destek".
- 5: Hekimde "Profesyonel bilgiler" satırları: "Uzmanlık", "Hizmetler", "Konum", "Bağlı işletme", "İletişim bilgileri", "Konuşulan diller", "Eğitim", "Sertifikalar", "Üyelikler", "Sigortalar", "Uluslararası Hasta Hizmetleri", "Sık Sorulan Sorular". Hesap incelemedeyse üstte "Hesabınızı doğrulamak için bilgilerinizi inceliyoruz. …" ve incelenen satırlar kilitli.
- 6: "İşletme bilgileri": "İşletme adı", "Kullanıcı adı", "İşletme türü", "Biyografi", "Konum", "Hizmetler", "Hesabı sil". "Hesabı sil" ekranı ("Hesabını sil") kişisel hesabın silineceğini söyler. Olası hata: kurum bölümündeki bu satır kurumun sayfasını değil yöneticinin kişisel hesabını siler (`settings/config.ts` 195–197 → `DeleteAccountEditor`, DELETE `/user/me/delete/`); yönetici kurum sayfasını sildiğini sanabilir (doğrulanmalı: ürün kararı).

| Ayarlar bölümü | Hasta | Hekim | Kurum yöneticisi (kurumsal profil) |
|---|---|---|---|
| "Hesap bilgileri" | Var | Var | Var ("Kullanıcı adı" bu bölümde yok) |
| "Bilgilerim" ("Ad soyad", "Cinsiyet"; hekimde "Biyografi" de) | Var | Var | Yok |
| "Profesyonel bilgiler" | Yok | Var | Yok |
| "İşletme bilgileri" | Yok | Yok | Var |
| "İşletme detayları" | Yok | Yok | Var |
| "Uygulama ayarları" | Var | Var | Var |
| "Çıkış yap" | Var | Var | Var |

### TC-PROFIL-006 · Şifre değiştirme: zorunlu alan, 8 karakter sınırı, eşleşmeyen ve yanlış mevcut şifre

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Hasta · **İlgili risk:** #13, #2
- **Ön koşul ve test verisi:** Şifresi olan hasta hesabı. Mevcut şifre alanına HER ZAMAN bilerek yanlış bir değer yazılır; böylece şifre değişmez. Denenecek yeni şifreler: 7 karakter ("Qa12345"), 8 karakter ("Qa123456").
- **Teknik:** Sınır değer analizi: yeni şifrede 7 / 8 karakter; denklik sınıfları: boş, eşleşmeyen, yanlış mevcut şifre.
- **Otomasyon:** Yazılabilir: hasta hesabıyla; şifre değişmez. Sunucu art arda yanlış denemede hesabı kilitleyebilir (doğrulanmalı); senaryo bir koşuda tek yanlış gönderim yapar.

**Adımlar**
1. Ayarlar > "Hesap bilgileri" > "Şifre"yi aç.
2. Hiçbir alanı doldurmadan "Kaydet"e dokun.
3. "Mevcut şifre"ye yanlış bir değer, "Yeni şifre"ye 7 karakter yaz; "Kaydet"e dokun.
4. Yeni şifreyi 8 karaktere çıkar, "Yeni şifre (tekrar)"a farklı bir değer yaz; "Kaydet"e dokun.
5. Tekrar alanını yeni şifreyle aynı yap; "Kaydet"e dokun.
6. Göz simgesine dokun; sonra "Şifremi unuttum"a dokun ve geri dön.
7. Çıkış yapıp hesabın asıl şifresiyle giriş yap.

**Beklenen sonuç**
- 1: Başlık "Şifre değiştir"; alanlar "Mevcut şifre", "Yeni şifre", "Yeni şifre (tekrar)", "Şifremi unuttum" bağlantısı ve "Kaydet".
- 2: "Bu alan zorunludur."; istek gitmez.
- 3: "Şifre en az 8 karakter olmalı."; istek gitmez.
- 4: "Şifreler eşleşmiyor."; istek gitmez.
- 5: İstek gider ve sunucu reddeder; hata ekranda görünür (sunucunun metni, yoksa "Bir şeyler ters gitti. Lütfen tekrar deneyin."). "Güncellendi" bildirimi çıkmaz, ekran açık kalır.
- 6: Şifreler görünür hâle gelir. "Şifremi unuttum" şifre sıfırlama ekranını açar (TC-GIRIS-015); geri dönülebilir.
- 7: Asıl şifreyle giriş olur: şifre değişmemiştir. Şifresiz hesapta (yalnız Google/Apple) başlık "Şifre oluştur" olur, "Mevcut şifre" alanı yoktur; doğrulanmış e-posta ya da telefon da yoksa yalnız "Şifre oluşturmak için lütfen önce e-posta adresinizi veya telefon numaranızı doğrulayın." yazar (doğrulanmalı, bu hesap türü kayıtlı değil).

### TC-PROFIL-007 · E-posta ve telefon değiştirme: alan doğrulaması ve doğrulama kodu

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Hasta · **İlgili risk:** #13, #2
- **Ön koşul ve test verisi:** Hasta hesabı. 5–6. adımlar için ekibin test posta kutusunun yeni bir takma adı; senaryonun sonunda e-posta asıl adrese geri çevrilir (yine kodla).
- **Teknik:** Denklik sınıfları: boş, geçersiz, geçerli değer; durum geçişi: yeni adres → kod → güncellendi.
- **Otomasyon:** Yazılabilir: hasta hesabıyla, 1–4 (yalnız alan doğrulaması; kod istenmez). Engel: e-posta kodu (5–6: yeni adrese gelen kod).

**Adımlar**
1. Ayarlar > "Hesap bilgileri" > "E-posta"yı aç.
2. "Yeni e-posta adresi"ni boş bırakıp "Kaydet"e dokun; sonra "qa@" yazıp yeniden dokun.
3. Geri dön; "Telefon numarası"nı aç.
4. Yeni numara olarak "123" yazıp "Kaydet"e dokun.
5. E-posta ekranında yeni takma adı yazıp "Kaydet"e dokun; gelen kodu gir.
6. Kodu süresi dolduktan sonra girmeyi dene (doğrulanmalı: süre); sonra e-postayı asıl adrese geri çevir.

**Beklenen sonuç**
- 1: Başlık "E-posta adresi değiştir"; "E-posta adresi" alanında mevcut adres (doğrulanmışsa işaretli), "Yeni e-posta adresi" ("ornek@gmail.com") ve "Kaydet".
- 2: Boşta "Bu alan zorunludur.", "qa@"da "Geçerli bir e-posta adresi girin."; istek gitmez. Yazmaya başlayınca hata kalkar.
- 3: Başlık "Telefon numarası değiştir"; mevcut numara ülke koduyla ("+90 …"); ülke seçimi hesabın ülkesinden gelir. Mevcut numara doğrulanmamışsa "Telefon numaran doğrulanmadı. Tüm özelliklere erişmek için" ve "telefon numaranı şimdi doğrula." bağlantısı.
- 4: "Geçerli bir telefon numarası girin."; kod istenmez.
- 5: Değer henüz yazılmaz; kod penceresi açılır ve kod yeni adrese gider. Doğru koddan sonra "Güncellendi" / "Değişiklikleriniz kaydedildi." ve "Hesap bilgileri"nde yeni adres görünür.
- 6: "Doğrulamanın süresi doldu. Yeni kod iste." (geçersiz kodda "Doğrulama artık geçerli değil. Yeni kod iste."). Senaryo sonunda adres asıl hâlindedir.

### TC-PROFIL-008 · Uygulama dilini değiştirme ve geri alma

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** Hasta · **İlgili risk:** #13
- **Ön koşul ve test verisi:** Hasta hesabı, uygulama dili Türkçe. Senaryonun sonunda dil yeniden "Türkçe" yapılır.
- **Teknik:** Durum geçişi: Türkçe → English → (uygulama yeniden açılır) → Türkçe.
- **Otomasyon:** Yazılabilir: hasta hesabıyla; kendi tercihini yazar ve sonunda geri alır.

**Adımlar**
1. Ayarlar > "Uygulama ayarları" > "Uygulama dili"ni aç; listeye bak.
2. Hiçbir şey değiştirmeden "Kaydet"e bak.
3. "English"i seç ve "Kaydet"e dokun.
4. Ayarlar'ı ve Ana Sayfa'yı gez; uygulamayı kapatıp aç.
5. Dili yeniden "Türkçe" yap.

**Beklenen sonuç**
- 1: Başlık "Uygulama dili"; diller kendi adlarıyla ve altında İngilizce adlarıyla (ör. "Türkçe" / "Turkish", "English", "Deutsch", "العربية"); seçili olan "Türkçe".
- 2: Seçim değişmeden "Kaydet" pasif.
- 3: Arayüz hemen İngilizceye döner; başarı bildirimi ve önceki ekrana dönüş; "Uygulama dili" satırının değeri "English".
- 4: Bütün ekranlar İngilizce; yeniden açılışta da İngilizce kalır (tercih sunucuya yazılmıştır).
- 5: Arayüz Türkçeye döner, satır değeri "Türkçe". Arapça seçilirse düzen sağdan sola dönmeyebilir (app-map §11.2 ek gözlem, doğrulanmalı; bu senaryoda seçilmez).

### TC-PROFIL-009 · Bildirim tercihleri: "Tümü" ve kanallar

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** Hasta · **İlgili risk:** #13
- **Ön koşul ve test verisi:** Hasta hesabı. Başlangıçtaki anahtar durumları not edilir ve senaryonun sonunda geri yüklenir.
- **Teknik:** Durum geçişi ve karar tablosu: "Tümü" × e-posta / SMS / anlık bildirim anahtarları.
- **Otomasyon:** Yazılabilir: hasta hesabıyla; kendi tercihini yazar ve sonunda geri alır.

**Adımlar**
1. Ayarlar > "Uygulama ayarları" > "Bildirimler"i aç.
2. "Tümü"nü kapat.
3. Yalnız "SMS bildirimleri"ni aç.
4. "SMS bildirimleri"ni yeniden kapat.
5. "E-posta bildirimleri"ni açık, diğerlerini kapalı bırakıp "Kaydet"e dokun; ekranı yeniden aç.
6. Sayfanın altına kaydır.
7. Başlangıç durumunu geri yükleyip kaydet.

**Beklenen sonuç**
- 1: Başlık "Bildirimler"; anahtarlar "Tümü", "E-posta bildirimleri", "SMS bildirimleri", "Anlık bildirimler" hesabın kayıtlı değerleriyle (yüklenene kadar gösterge döner, varsayılanlar görünmez).
- 2: Dört anahtar birden kapanır.
- 3: "SMS bildirimleri" ve "Tümü" açılır; diğer ikisi kapalı kalır.
- 4: Bütün kanallar kapalı olduğu için "Tümü" de kapanır.
- 5: "Güncellendi" / "Değişiklikleriniz kaydedildi." bildirimi ve önceki ekrana dönüş; yeniden açınca "E-posta bildirimleri" ve "Tümü" açık, diğerleri kapalı.
- 6: Hastada yalnız kanal anahtarları vardır. Olası hata: hastaya da "Soru bildirimleri" bölümü ("Anlık", "Günlük özet", "Kapalı"; "Bildirim yok; sorular Açık sorularda kalır"), "Servis filtresi" ve "Sessiz saat" gösteriliyor (`NotificationsEditor.tsx` 192 ve sonrası, kimlik kontrolü yok); "Açık sorular" yalnız hekim ve kurumda var.
- 7: Tercihler başlangıçtaki hâline döner.

### TC-PROFIL-010 · Destek talepleri: liste, filtreler ve yeni talep formu

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Hasta · **İlgili risk:** #13
- **Ön koşul ve test verisi:** Hasta hesabı (kişisel profil). Talep gönderimi (5–6) destek ekibine düşer; yalnız tester karar verince ve konu satırında "QA testi" yazarak yapılır. Kurum kimliğindeki ayrım: TC-PROFIL-003.
- **Teknik:** Denklik sınıfları: boş liste, filtrede boş, dolu liste; form: boş, yalnız boşluk, dolu alan.
- **Otomasyon:** Kısmen: `maestro/flows/profile/patient-support-tickets-form.yaml` (1–4; "Talebi gönder"e dokunulmaz). Engel: onay gerekli (5–6: talep destek ekibine düşer). Hasta hesabında talep olmadığı için koşularda boş liste ve filtrelerde "Bu filtreye uyan talep yok." görüldü; dolu listedeki rozet ve süre bilgisi elle bakılır.

**Adımlar**
1. Ayarlar > "Uygulama ayarları" > "Destek"i aç (ya da Ana Sayfa kimlik çipi menüsünde "Yardım ve destek").
2. "Tümü", "Açık", "Çözüldü" filtrelerine sırayla dokun.
3. Sağ üstteki "Yeni talep"e dokun; forma bak.
4. "Konu"ya ve "Mesaj"a yalnız boşluk yaz; sonra "Konu"yu doldur, "Mesaj"ı boş bırak; düğmeye bak.
5. Konuyu ve mesajı doldurup bir kategori ve aciliyet seç; "Talebi gönder"e dokun.
6. Açılan talepte yanıt yaz ve gönder; listeye dön.

**Beklenen sonuç**
- 1: Talep listesi; hiç talep yoksa "Henüz bir destek talebi açmadın." ve "Ekibimize ulaşmak için "Yeni talep"e dokun." Yüklenemezse hata ve "Tekrar dene".
- 2: Liste duruma göre süzülür; filtreye uyan yoksa "Bu filtreye uyan talep yok." Kartlarda durum rozeti ("Açık" / "Çözüldü"), süre bilgisi ("{{n}} sa kaldı" ya da "Gecikti").
- 3: "Konu" ("Sorunu kısaca özetle"), "Kategori" ("Dönüş yok", "Rahatsız edici temas", "Faturalama", "Moderasyon", "Kişisel veri (KVKK)", "Diğer"; "Diğer" seçili), "Aciliyet" ("Düşük", "Normal", "Yüksek"; "Normal" seçili), "Mesaj" ("Ne olduğunu anlat..."), "Talebi gönder".
- 4: Konu ve mesajın ikisi de dolu olmadan (yalnız boşluk dolu sayılmaz) "Talebi gönder" pasiftir. Konu 255 karakterde durur.
- 5: "Talep gönderildi" ve "Referans: {{referans}}" bildirimi; talebin ayrıntısı açılır: "Destek talebi", "Yazışma", "{{tarih}} tarihinde oluşturuldu", yanıt alanı "Yanıt yaz...".
- 6: Yanıt yazışmaya "Sen" olarak eklenir; talep listenin başındadır. Çözülmüş bir talepte yanıt alanı yoktur, "Bu talep çözüldü." yazar.

### TC-PROFIL-011 · Hesap silme: basılı tutmayı erken bırakmak ve onaydan vazgeçmek hesabı silmez

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Hasta · **İlgili risk:** #13
- **Ön koşul ve test verisi:** Hasta hesabı. "Evet, hesabımı sil"e DOKUNULMAZ; yalnız "Vazgeç" kullanılır.
- **Teknik:** Sınır değer analizi: basılı tutma 3 saniyenin altı / 3 saniye; durum geçişi: ekran → onay penceresi → vazgeç.
- **Otomasyon:** Yazılabilir: hasta hesabıyla; onay penceresinde yalnız "Vazgeç"e dokunulur (testte "Evet" düğmesine dokunan adım olmamalı).

**Adımlar**
1. Ayarlar > "Hesap bilgileri" > "Hesabı sil"i aç; metinleri oku.
2. "Hesabımı sil"e kısa dokun.
3. Düğmeyi yaklaşık 1 saniye basılı tutup bırak.
4. Düğmeyi 3 saniyeden uzun basılı tut.
5. Açılan pencerede "Vazgeç"e dokun.
6. Geri dönüp Ana Sayfa'ya bak.

**Beklenen sonuç**
- 1: Başlık "Hesabını sil"; "Hesabını silmek üzeresin", "Bu işlemi 30 gün içinde geri alabilirsin. Hesabın silindikten sonra bir daha erişemezsin." ve "Devam etmek için aşağıdaki butonu 3 saniye basılı tut; ardından onayın istenecek." (iki cümle birbiriyle çelişiyor gibi okunuyor; metin ürün ekibine sorulmalı, doğrulanmalı). Açılışta abonelik uyarısı yoktur.
- 2: Hiçbir şey olmaz.
- 3: Basılıyken "Onay için basılı tut…" görünür; bırakınca düğme eski hâline döner, pencere açılmaz, istek gitmez.
- 4: 3 saniye dolunca "Hesabın silinsin mi?" penceresi: "Hesabın silinecek ve oturumun kapatılacak. 30 gün içinde geri alabilirsin.", "Evet, hesabımı sil" ve "Vazgeç".
- 5: Pencere kapanır; istek gitmez, ekran açık kalır.
- 6: Oturum açıktır; hesap silinmemiştir.

### TC-PROFIL-012 · Hesap silme: engeli olmayan tek kullanımlık hesap silinir ve oturum kapanır

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Hasta · **İlgili risk:** #13, #2
- **Ön koşul ve test verisi:** Yalnız bu test için açılmış, aboneliği ve liste satışı olmayan tek kullanımlık hasta hesabı (yeni takma adla kayıt, TC-GIRIS-1xx). Kayıtlı rol hesapları kullanılmaz. Aboneliği olan hesabın engelleri: TC-PROFIL-002.
- **Teknik:** Durum geçişi: oturum açık → silme onayı → hesap silindi → oturum kapalı.
- **Otomasyon:** Engelli. Engel: test hesabı (her koşuda yeni tek kullanımlık hesap); e-posta kodu (hesabı açarken e-postayla gelen kod).

**Adımlar**
1. Tek kullanımlık hesabı aç ve giriş yap.
2. Ayarlar > "Hesap bilgileri" > "Hesabı sil"de "Hesabımı sil"i 3 saniye basılı tut; "Evet, hesabımı sil"e dokun.
3. Açılan ekrana bak.
4. Aynı e-posta ve şifreyle giriş yapmayı dene.
5. İnterneti kapatıp 2. adımı başka bir tek kullanımlık hesapla dene (isteğe bağlı).

**Beklenen sonuç**
- 2: Düğmede ve pencerede yükleniyor göstergesi; ardından hesap silinir.
- 3: Oturum kapanır ve giriş ekranı açılır (misafir ana sayfası değil; doğrulanmalı). Hesaba bağlı yerel veri (teklif taslağı, kimlik) temizlenmiştir.
- 4: Giriş olmaz ya da sunucu hesabın silinme sürecinde olduğunu bildirir (30 gün geri alma, doğrulanmalı: görünen metin).
- 5: Pencere kapanır, ekranda hata metni görünür (sunucunun metni ya da "Bir şeyler ters gitti. Lütfen tekrar deneyin."); oturum açık kalır. Aktif aboneliği olan hesapta (409) engel listesi gelir (TC-PROFIL-002).

### TC-PROFIL-013 · Randevularım: yaklaşan ve geçmiş randevular, durum ve "Görüşmeye katıl"

- **Durum:** Taslak (1.6.7 (250), `0942703b`): koddan yazıldı, ilk koşuda gözden geçirilecek.
- **Sürüm:** 1.6.7 (42) ve sonrası (`0942703b`): randevular sunucudan bu sürümde gelmeye başladı (önceden liste hep boştu).
- **Öncelik:** P1 · **Rol:** Hasta · **İlgili risk:** #13
- **Ön koşul ve test verisi:** Hasta hesabı. Randevusu olmayan bir hesap ve TC-UZMAN-013 ile talep göndermiş (ya da geçmiş randevusu olan) bir hesap (test verisi). Online randevu için toplantı bağlantısı olan yaklaşan bir randevu.
- **Teknik:** Denklik sınıfları: randevu yok / yalnız yaklaşan / yalnız geçmiş / ikisi; durumlar: bekliyor, onaylandı, tamamlandı, iptal, gelinmedi.
- **Otomasyon:** Engelli. Engel: test verisi (randevusu olan hesap). `maestro/flows/profile/patient-you-dashboard-health.yaml` 13 Kasım 2026'da güncellendi: ekranın açıldığını ve listenin boş kartını ya da "Yaklaşan"/"Geçmiş" bölümlerini denetler; durum rozetleri ve "Görüşmeye katıl" elle kalır.

**Adımlar**
1. Randevusu olmayan hesapla Sen > "Randevular" bölümüne bak; "Tümünü gör"e dokun.
2. "Randevular" ekranına bak.
3. Randevusu olan hesapla 1–2'yi tekrarla.
4. Yaklaşan online randevuda "Görüşmeye katıl"a dokun.
5. İnterneti kapatıp ekranı yeniden aç; "Tekrar dene"ye dokun, interneti açıp yeniden dokun.

**Beklenen sonuç**
- 1: Bölümde "Yaklaşan randevu yok" ve "Randevu aldığında burada listelenecek." (BUG-012: Android'de "yok" kesik görünebilir). Yüklenirken gri iskelet.
- 2: Başlık "Randevular", aylık takvim. Randevu yokken altında yalnız boş kart; "Randevularım", "Yaklaşan" ya da "Geçmiş" başlığı yoktur.
- 3: Sen panosunda yalnız yaklaşanların ilk üçü (en çok 3 kart); karta dokununca "Randevular" açılır. Ekranda önce "Yaklaşan" (yaklaşan yoksa altında boş kart), varsa "Geçmiş". Her kartta hizmet adı, durum rozeti ("Yanıt bekliyor", "Onaylandı", "Tamamlandı", "İptal edildi", "Gelinmedi"), hekim ve uzmanlık, yer (online'da "Online"), tarih ve saat aralığı. Takvimde randevu günleri işaretlidir; ay değiştirmek liste isteği atmaz.
- 4: Toplantı bağlantısı tarayıcıda ya da uygulamasında açılır; açılamazsa "Görüşme bağlantısı açılamadı.". Geçmiş ya da yüz yüze randevuda düğme yoktur.
- 5: Hata görünümü ve "Tekrar dene"; bağlantı gelince liste yüklenir. Bilinen yayın engeli: canlı sunucuda randevu ucu yok (`/practitioner/booking/appointments/`, 404); canlıda her üyede bu hata görünümü çıkar.

### TC-PROFIL-014 · Ana uzmanlık değişikliği onaya düşer ve talep geri çekilir

- **Durum:** Taslak (1.6.7 (250), `0942703b`): koddan yazıldı, ilk koşuda gözden geçirilecek.
- **Sürüm:** 1.6.6 (40) ve sonrası (`e1302fb3`): ana uzmanlık değişikliği talebi bu commit'le geldi.
- **Öncelik:** P1 · **Rol:** Hekim · **İlgili risk:** #13, #10
- **Ön koşul ve test verisi:** Ana uzmanlığı olan onaylı hekim hesabı. Talep sunucuda incelemeye düşer (onay gerekli); senaryo sonunda geri çekilir.
- **Teknik:** Durum geçişi: talep yok → onay bekliyor → geri çekildi; hata tahmini: açık talep varken ikinci değişiklik.
- **Otomasyon:** Engelli. Engel: onay gerekli.

**Adımlar**
1. Ayarlar > "Profesyonel bilgiler" > "Uzmanlık"ı aç.
2. Başka bir ana uzmanlık seçip kaydet.
3. "Uzmanlık" düzenleyicisini yeniden aç.
4. Yeni bir uzmanlık seçmeyi dene.
5. "Talebi geri çek"e dokun.

**Beklenen sonuç**
- 1: Açık talep yoksa düzenleyici her zamanki gibi; bilgi bandı yok. Talep sorgusu yüklenirken kısa bir gösterge; hata olursa "Tekrar dene".
- 2: "Kaydedildi" denmez: "Onaya gönderildi" başlıklı, "Ana uzmanlığınız talep incelendikten sonra değişecek." metinli bildirim; düzenleyici kapanır. Profildeki ana uzmanlık değişmez.
- 3: Üstte "Değişiklik onay bekliyor" bandı: "Ana uzmanlığınızı {{name}} olarak değiştirme talebiniz inceleniyor."; onayda düşecek alt uzmanlıklar varsa "Onaylanırsa şu alt uzmanlıklar kaldırılacak: {{names}}"; "Talebi geri çek" düğmesi.
- 4: Kaydet düğmesi açık talep varken pasiftir.
- 5: Düğmede yükleniyor göstergesi, sonra "Talep geri çekildi" bildirimi; bant kaybolur, kaydet yeniden kullanılabilir. Geri çekme başarısız olursa sunucunun mesajı ya da genel hata metni düzenleyicide görünür.

### TC-PROFIL-015 · Randevularım: takvimde güne dokununca liste o güne süzülür

- **Durum:** Taslak (1.6.7 (256), `a93674e7`): koddan yazıldı, ilk koşuda gözden geçirilecek.
- **Sürüm:** 1.6.7 (43) ve sonrası (`453cb782`): Randevularım takvimindeki günler dokunulabilir oldu (MF-5779).
- **Öncelik:** P1 · **Rol:** Hasta · **İlgili risk:** #13
- **Ön koşul ve test verisi:** En az iki farklı günde randevusu olan hasta hesabı (TC-UZMAN-013 ile oluşturulabilir).
- **Teknik:** Durum geçişi: süzgeç yok → gün seçili → aynı güne dokunma / "Tümünü göster".
- **Otomasyon:** Engelli. Engel: test verisi (randevusu olan hasta hesabı).

**Adımlar**
1. Sen > Randevularım'ı aç; takvimde randevulu bir güne dokun.
2. Aynı güne yeniden dokun.
3. Randevusu olmayan bir güne dokun.
4. "Tümünü göster"e dokun.
5. Önceki ayın soluk görünen bir gününe dokun.

**Beklenen sonuç**
- 1: Liste yalnız o günün randevularını saat sırasıyla gösterir (Yaklaşan/Geçmiş başlıkları yok); üstte tarih ve "Tümünü göster". Seçili gün çerçeveli.
- 2: Süzgeç kalkar.
- 3: "Bu günde randevu yok" ve "Seçtiğin günde randevun bulunmuyor.".
- 4: Yaklaşan ve Geçmiş bölümleri geri gelir.
- 5: O güne süzülür. Bugün randevu varsa "bugün" yazısı ve nokta yan yana görünür.

### TC-PROFIL-016 · Ayarlar: "Yorum daveti" günü (1–365) kaydedilir ve boş bırakılınca varsayılan

- **Durum:** Taslak (1.6.7 (256), `a93674e7`): koddan yazıldı, ilk koşuda gözden geçirilecek.
- **Sürüm:** 1.6.7 (46) ve sonrası (`a93674e7`): yorum davetinin estetik tedaviden kaç gün sonra gideceği ayarı geldi (MF-5843).
- **Öncelik:** P1 · **Rol:** Hekim, Kurum yöneticisi · **İlgili risk:** #9
- **Ön koşul ve test verisi:** Hekim hesabı; ikinci koşu kurum sayfası kimliğiyle. Hasta hesabı (satır görünmemeli).
- **Teknik:** Sınır değer: 0, 1, 365, 366, boş.
- **Otomasyon:** Yazılabilir: hekim hesabıyla; kendi ayarını değiştirir, sonunda boşa döndürür.

**Adımlar**
1. Hekimle Sen > Ayarlar > "Profesyonel bilgiler"e gir; "İletişim bilgileri"nin altındaki "Yorum daveti"ne dokun.
2. "0" yaz, sonra "366" yaz.
3. "45" yaz, "Devam et"e dokun; satırı yeniden aç.
4. Alanı temizle, "Devam et"; yeniden aç.
5. Kurum kimliğinde Ayarlar > "İşletme detayları" altında aynı satıra bak.
6. Hasta hesabında Ayarlar'a bak.

**Beklenen sonuç**
- 1: "Estetik tedaviden sonra kaç gün" alanı, ipucu "30", yalnız rakam klavyesi; açıklama "Yorum daveti, estetik tedaviden bu kadar gün sonra gider. Boş bırakırsan varsayılan (30 gün) uygulanır…".
- 2: "1 ile 365 arasında bir tam sayı gir."; kaydedilmez. Dörtüncü rakam yazılmaz.
- 3: Kaydedilir; yeniden açınca 45.
- 4: Boş kaydedilir; ipucu yine 30.
- 5: Satır "İletişim bilgileri" ile "Sık Sorulan Sorular" arasında.
- 6: Satır yok.

### TC-PROFIL-017 · "Bağlı işletme": bir kliniği ana lokasyon yapma ve geri alma

- **Durum:** Taslak (1.6.7 (256), `a93674e7`): koddan yazıldı, ilk koşuda gözden geçirilecek.
- **Sürüm:** 1.6.7 (46) ve sonrası (`a93674e7`): hekim bağlı kliniklerinden birini ana lokasyon seçebiliyor (MF-5820).
- **Öncelik:** P1 · **Rol:** Hekim · **İlgili risk:** #9
- **Ön koşul ve test verisi:** En az iki etkin bağlı kliniği olan hekim hesabı.
- **Teknik:** Durum geçişi: ana yok → A ana → B ana → ana yok.
- **Otomasyon:** Engelli. Engel: test verisi (iki etkin bağlı kliniği olan hekim).

**Adımlar**
1. Sen > Ayarlar > "Bağlı işletme"yi aç; ipucunu oku.
2. Bir kliniğin "Ana lokasyon yap" düğmesine dokun.
3. Diğer klinikte "Ana lokasyon yap".
4. Herkese açık profilinde şehir bilgisine bak.
5. "Ana lokasyon olmaktan çıkar".

**Beklenen sonuç**
- 1: "Profilinde ve Google'da görünen şehir ana lokasyonundan gelir. Seçmezsen kendi adresin kullanılır."
- 2: Klinikte "Ana lokasyon" rozeti çıkar, en üste geçer; onay sorulmaz.
- 3: Rozet yeni kliniğe geçer, eskisinden kalkar.
- 4: Şehir ana lokasyonun şehridir.
- 5: Rozet kalkar; profil şehri hekimin kendi adresine döner. Etkin olmayan bağda düğme yoktur.
