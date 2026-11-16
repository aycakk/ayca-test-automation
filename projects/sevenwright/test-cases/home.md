# Ana sayfa ve keşfet

Kimlik öneki: `TC-SER` (Linear SER task'ının numarası ve senaryo sırası). Kapsam: Müşteri ana sayfası, Keşfet araması, uzman ve işletme profilleri.

Senaryolar `~/sw/test_cases/sevenwright/` altındaki YAML case'lerinden çevrildi (12 Kasım 2026, uygulama 0.1.33 (27) + OTA). Seçiciler (`id:`) mobil kaynak koddan (`7wright-mobile`, `85a1857`) alındı; cihazda tek tek doğrulanmadı. Kanıtlar (`Kanıt:`) `~/sw` altındaki test klasörlerinde kalır.

**Ortam:** 7W'nin tek sunucusu `apiv3.sevenwright.com`, uygulamanın canlı (production) ortamıdır. Veri yazan adımlar yalnız test hesaplarıyla ve tester onayıyla yapılır.

### TC-SER-1051-01 · Ana sayfa Kullanıcı Yorumları bölümünde 'Tümü' bağlantısı

- **Linear:** `SER-1051`
- **Modül:** Müşteri Ana sayfa › Kullanıcı Yorumları
- **Rol:** müşteri
- **Platform:** android
- **Ön koşul ve test verisi:** Konum, yakında yorum olan bir yer (12.11: İstanbul Fatih 41.0082, 28.9784). Tire'de yorum yok.
- **Otomasyon:** Yazılabilir: otomatikleşir; yalnız okur. Konum değiştirmek için Google Haritalar'da konum iste + adb emu geo fix, sonra uygulamayı yeniden aç
- **Son koşu:** 2026-11-12 · 0.1.33 (27) + OTA 01a1cc0d · geçti · Kanıt: `~/sw/retest_1112/linear/SER-1051_tum_yorumlar.jpg`

**Adımlar**
1. müşteri: Ana sayfayı 'Kullanıcı Yorumları'na kadar kaydır (`id: home-reviews`)
2. müşteri: 'Tümü'ne dokun (`id: home-reviews-see-all`)

**Beklenen sonuç**
- 1: Başlığın sağında 'Tümü'
- 2: 'Kullanıcı Yorumları' ekranı (nearby-reviews-screen), yorum listesi (nearby-reviews-list)

### TC-SER-1051-02 · Yakında yorum yoksa boş durum

- **Linear:** `SER-1051`
- **Modül:** Müşteri Ana sayfa › Kullanıcı Yorumları
- **Rol:** müşteri
- **Platform:** android
- **Ön koşul ve test verisi:** Konum Tire
- **Otomasyon:** Yazılabilir: otomatikleşir; yalnız okur. Konum değiştirmek için Google Haritalar'da konum iste + adb emu geo fix, sonra uygulamayı yeniden aç
- **Son koşu:** 2026-11-12 · 0.1.33 (27) + OTA 01a1cc0d · geçti · Kanıt: `~/sw/retest_1112/linear/SER-1051_tum_yorumlar.jpg`

**Adımlar**
1. müşteri: Kullanıcı Yorumları bölümüne bak (`id: home-reviews-empty`)

**Beklenen sonuç**
- 1: 'Yakınında henüz yorum yok.'; 'Tümü' yok (tasarım gereği)

### TC-SER-1382-01 · Yayındaki profil: panel 'İş Almaya Açıksın' ve müşteri aramasında çıkar

- **Linear:** `SER-1382`
- **Modül:** Uzman Paneli / Keşfet araması
- **Rol:** uzman; müşteri
- **Platform:** android
- **Otomasyon:** Yazılabilir: kısmen otomatikleşir; yalnız okur. TC-03 admin adımı gerektirir; admin API/komutuyla otomatikleştirilebilir
- **Son koşu:** 2026-11-12 · 0.1.33 (27) + OTA 01a1cc0d · geçti · TC-03 admin onayı olmadığı için koşulmadı. Nnnnnqa panelinde iki farklı neden metni. · Kanıt: `~/sw/retest_1112/linear/SER-1382_yayin.jpg`

**Adımlar**
1. uzman: Ayca Deneme profiline geç › Panel (`id: panel-headline`)
2. müşteri: Keşfet › arama 'Ayca Deneme' ("Uzmanlık ara")

**Beklenen sonuç**
- 1: 'İş Almaya Açıksın'; İş Kabulü açılabilir (panel-availability)
- 2: 1 sonuç: Ayca Deneme

### TC-SER-1382-02 · Yayında olmayan profil: panel 'Henüz Yayında Değil / Kilitli' ve aramada çıkmaz

- **Linear:** `SER-1382`
- **Modül:** Uzman Paneli / Keşfet araması
- **Rol:** uzman; müşteri
- **Platform:** android
- **Otomasyon:** Yazılabilir: kısmen otomatikleşir; yalnız okur. TC-03 admin adımı gerektirir; admin API/komutuyla otomatikleştirilebilir
- **Son koşu:** 2026-11-12 · 0.1.33 (27) + OTA 01a1cc0d · geçti · TC-03 admin onayı olmadığı için koşulmadı. Nnnnnqa panelinde iki farklı neden metni. · Kanıt: `~/sw/retest_1112/linear/SER-1382_yayin.jpg`

**Adımlar**
1. uzman: Nnnnnqa (ya da doğrulaması eksik başka profil) › Panel (`id: panel-availability-lock`)
2. müşteri: Keşfet › arama 'Nnnnnqa' ("Uzmanlık ara")

**Beklenen sonuç**
- 1: 'Profilin Henüz Yayında Değil', İş Kabulü 'Kilitli'
- 2: 'Sonuç bulunamadı'

### TC-SER-1382-03 · Yeni profil yalnız telefonla yayında değil; kimlik onayından sonra yayına çıkar (Bilal'in senaryosu)

- **Linear:** `SER-1382`
- **Modül:** Uzman Paneli / Keşfet araması
- **Rol:** uzman; müşteri
- **Platform:** android
- **Ön koşul ve test verisi:** Admin panelinden kimlik onayı verilebilecek kişi hazır
- **Otomasyon:** Engelli. Engel: onay gerekli (canlı sunucuda veri yazar). Not: TC-03 admin adımı gerektirir; admin API/komutuyla otomatikleştirilebilir
- **Son koşu:** 2026-11-12 · 0.1.33 (27) + OTA 01a1cc0d · not_run · TC-03 admin onayı olmadığı için koşulmadı. Nnnnnqa panelinde iki farklı neden metni. · Kanıt: `~/sw/retest_1112/linear/SER-1382_yayin.jpg`

**Adımlar**
1. uzman: Yeni profil aç, yalnız telefon doğrula
2. uzman: Kimlik/vergi levhası doğrulamasını gönder
3. yönetici (panel): Kimliği onayla
4. uzman: Panel'e dön (yeniden başlatmadan)
5. müşteri: Profili ara

**Beklenen sonuç**
- 1: Panel 'Henüz Yayında Değil'; aramada yok
- 2: İnceleniyor
- 3: -
- 4: 'İş Almaya Açıksın'; İş Kabulü açılabilir
- 5: Aramada çıkar

### TC-SER-687-01 · Keşfet'ten açılan profilde Kaydet (bookmark) hatasız ve kalıcı

- **Linear:** `SER-687`
- **Modül:** Keşfet / Uzman–İşletme profili / Profesyonellerim
- **Rol:** müşteri
- **Platform:** android (orijinal rapor iOS)
- **Otomasyon:** Engelli. Engel: onay gerekli (canlı sunucuda veri yazar). Not: Profil sayfası kaydet ikonunun testID'si koddan bulunamadı; Maestro'da ekran konumu ya da erişilebilirlik etiketiyle hedefleyin
- **Son koşu:** 2026-11-12 · 0.1.33 (27) + OTA 01a1cc0d · geçti · Kaya Dfdsfdg Grup, Aksoy Arapça Öğretmeni, Aksoy Diafon, Boyaci Beyza; Profesyonellerim 4+5=9. · Kanıt: `~/sw/retest_1112/linear/SER-687_kaydet.jpg`

**Adımlar**
1. müşteri: Keşfet › Harita › bir kart › profil (`id: discover-map-card-${expert.key}`)
2. müşteri: Sağ üst kaydet ikonuna bas, 8 sn bekle ("(bookmark ikonu, testID bulunamadı)")
3. müşteri: Keşfet › Liste'den 2 işletme, aramadan 1 bireysel uzman için tekrarla (`id: discover-category-row-${professional.id}`)
4. müşteri: AK › Profesyonellerim (Uzmanlar / İşletmeler) (`id: favorites-screen`)

**Beklenen sonuç**
- 1: Profil açılır
- 2: İkon dolu kalır; 'Bulunamadı.' çıkmaz
- 3: Hepsinde ikon dolu kalır, uyarı yok
- 4: Kaydedilen profiller listede; toplam sayı profil kartındaki 'Favori Uzman' ile aynı

**Kabul ölçütü:** Kaydet işlemi hatasız tamamlanır; Hata olursa ikon dolu kalmaz ve uyarı ekranda takılı kalmaz
