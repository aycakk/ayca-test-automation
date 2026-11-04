# Profil düzenleme, ayarlar ve hesap silme

Kimlik öneki: `TC-PROFIL`. Sen panosu (hasta), Ayarlar menüsü ve bölümleri, profil fotoğrafı ve profil alanları, e-posta, telefon ve şifre değiştirme, uygulama dili, saat dilimi ve bildirim tercihleri, engellenen kullanıcılar, bağlı hesaplar, destek talepleri, hesap silme ve engelleri. Çıkış: TC-GIRIS-013. Okuma kuralları: `README.md`.

## Senaryo listesi

| Kimlik | Başlık | Öncelik | Otomasyon |
|---|---|---|---|
| TC-PROFIL-001 | Girişten sonra ilaç ekleme, düzenleme, silme ve çıkış | P1 | engelli: test hesabı |
| TC-PROFIL-002 | Hesap silme engelleri: abonelik listesi ve her engeli sahibinin kimliğinde açma | P1 | engelli: test hesabı, test verisi |
| TC-PROFIL-003 | Kurum kimliğinde destek talepleri kurumun talepleridir | P1 | engelli: test hesabı |

**Ortak ön koşullar**
- Test ortamı (apiv3): `scripts/build-android.sh test` ile derlenen paket. Emülatör `MF_QA_Pixel` (Türkçe, konum İstanbul).
- Hesap gerektiren senaryolar panelin Hesaplar sayfasındaki hesapla koşulur; çalıştırma formu hangi hesabın kullanılacağını sorar. Şifre hiçbir yere yazılmaz.
- Test sunucusuna yalnız kendi test hesaplarımızın verisi yazılır ve senaryonun sonunda geri alınır.

### TC-PROFIL-001 · Girişten sonra ilaç ekleme, düzenleme, silme ve çıkış

- **Öncelik:** P1 · **Rol:** Hasta · **İlgili risk:** #2, #13
- **Ön koşul ve test verisi:** Test ortamında hasta hesabı (Hesaplar sayfası). İlaç adı her koşuda yenidir: "QA ilacı" ve rastgele harfler; böylece yarıda kalmış bir koşudan kalan kayıt bununla karışmaz. Senaryo kendi eklediği ilacı siler; hesapta önceki koşulardan kalan "QA ilacı" kayıtları da başta silinir.
- **Teknik:** Durum geçişi: oturum yok → oturum açık → ilaç yok → eklendi → düzenlendi → silindi → oturum kapalı.
- **Otomasyon:** Engelli. Engel: test hesabı (Hesaplar'daki hasta kaydı hekim kaydıyla aynı hesap ve ana kimliği hekim; yalnız hasta kimliği olan bir hesap gerekli). Gün ve saat seçicileri alttan açılan pencerede: iOS'ta yalnız Android'de yazılabilir.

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
- 6: "Çıkış yapmak istiyor musun?" sorulur; onaydan sonra uygulama misafir olarak açılır ve "Sen" sekmesinde "Giriş yap" görünür (doğrulanmalı).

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
