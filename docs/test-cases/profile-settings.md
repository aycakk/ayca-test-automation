# Profil düzenleme, ayarlar ve hesap silme

Kimlik öneki: `TC-PROFIL`. Sen panosu (hasta), Ayarlar menüsü ve bölümleri, profil fotoğrafı ve profil alanları, e-posta, telefon ve şifre değiştirme, uygulama dili, saat dilimi ve bildirim tercihleri, engellenen kullanıcılar, bağlı hesaplar, destek talepleri, hesap silme ve engelleri. Çıkış: TC-GIRIS-013. Okuma kuralları: `README.md`.

## Senaryo listesi

| Kimlik | Başlık | Öncelik | Otomasyon |
|---|---|---|---|
| TC-PROFIL-001 | Girişten sonra ilaç ekleme, düzenleme, silme ve çıkış | P1 | engelli: test hesabı |

**Ortak ön koşullar**
- Test ortamı (apiv3): `scripts/build-android.sh test` ile derlenen paket. Emülatör `MF_QA_Pixel` (Türkçe, konum İstanbul).
- Hesap gerektiren senaryolar panelin Hesaplar sayfasındaki hesapla koşulur; çalıştırma formu hangi hesabın kullanılacağını sorar. Şifre hiçbir yere yazılmaz.
- Test sunucusuna yalnız kendi test hesaplarımızın verisi yazılır ve senaryonun sonunda geri alınır.

### TC-PROFIL-001 · Girişten sonra ilaç ekleme, düzenleme, silme ve çıkış

- **Öncelik:** P1 · **Rol:** Hasta · **İlgili risk:** #2, #13
- **Ön koşul ve test verisi:** Test ortamında hasta hesabı (Hesaplar sayfası). İlaç adı her koşuda yenidir: "QA ilacı" ve rastgele harfler; böylece yarıda kalmış bir koşudan kalan kayıt bununla karışmaz. Senaryo kendi eklediği ilacı siler; hesapta önceki koşulardan kalan "QA ilacı" kayıtları da başta silinir.
- **Teknik:** Durum geçişi: oturum yok → oturum açık → ilaç yok → eklendi → düzenlendi → silindi → oturum kapalı.
- **Otomasyon:** Engelli. Engel: test hesabı (Hesaplar'da test ortamı için hasta hesabı yok).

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
