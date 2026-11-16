# Uzman kurulumu ve profil

Kimlik öneki: `TC-SER` (Linear SER task'ının numarası ve senaryo sırası). Kapsam: Uzman profilinde bloklar, işletme profili ekleme.

Senaryolar `~/sw/test_cases/sevenwright/` altındaki YAML case'lerinden çevrildi (12 Kasım 2026, uygulama 0.1.33 (27) + OTA). Seçiciler (`id:`) mobil kaynak koddan (`7wright-mobile`, `85a1857`) alındı; cihazda tek tek doğrulanmadı. Kanıtlar (`Kanıt:`) `~/sw` altındaki test klasörlerinde kalır.

**Ortam:** 7W'nin tek sunucusu `apiv3.sevenwright.com`, uygulamanın canlı (production) ortamıdır. Veri yazan adımlar yalnız test hesaplarıyla ve tester onayıyla yapılır.

### TC-SER-1575-01 · Dil seçili değilken Blokları Düzenle › Kaydet hata vermez

- **Linear:** `SER-1575`
- **Modül:** Uzman profili › Blokları Düzenle / İşletme profili ekle (kurulum)
- **Rol:** uzman
- **Platform:** android
- **Ön koşul ve test verisi:** Uzman profili açık (Ayca Deneme), profilde 'Konuştuğun diller' boş
- **Otomasyon:** Engelli. Engel: onay gerekli (canlı sunucuda veri yazar). Not: adb input text Türkçe karakter yazamaz; aramada 'rkiye', 'zmir' gibi parçalar kullanılabilir TC-04 her koşuda yeni profil üretir; test hesabını kirletir
- **Son koşu:** 2026-11-12 · 0.1.33 (27) + OTA 01a1cc0d (11 Kas 22:19) · geçti · TC-04: Adım 4/4'te dil bloğu kapalı (içinde TR+EN işaretli); oluşturduktan sonra Profili Düzenle 'Seçilmedi', Blokları Düzenle'de dil yok. Profil: 'RT1112 Dil Testi'. · Kanıt: `~/sw/retest_1112/linear/SER-1575_a_bloklari_duzenle.jpg`, `~/sw/retest_1112/linear/SER-1575_b_kurulum_dili.jpg`

**Adımlar**
1. uzman: AD sekmesi › Blokları Düzenle'yi aç ("Blokları Düzenle")
2. uzman: Hiçbir şeyi değiştirmeden Kaydet'e bas (`id: block-selection-submit`, "Kaydet")

**Beklenen sonuç**
- 1: Blok listesi açılır
- 2: Hata çıkmaz, profil menüsüne dönülür

**Kabul ölçütü:** 'One or more language codes are invalid.' hatası çıkmaz

### TC-SER-1575-02 · Dil bloğu dil seçmeden açılamaz; Türkçe alan uyarısı gösterilir

- **Linear:** `SER-1575`
- **Modül:** Uzman profili › Blokları Düzenle / İşletme profili ekle (kurulum)
- **Rol:** uzman
- **Platform:** android
- **Ön koşul ve test verisi:** Ayca Deneme › Blokları Düzenle açık, 'Konuştuğun diller' kapalı
- **Otomasyon:** Yazılabilir: kısmen otomatikleşir; yalnız okur. adb input text Türkçe karakter yazamaz; aramada 'rkiye', 'zmir' gibi parçalar kullanılabilir TC-04 her koşuda yeni profil üretir; test hesabını kirletir
- **Son koşu:** 2026-11-12 · 0.1.33 (27) + OTA 01a1cc0d (11 Kas 22:19) · geçti · TC-04: Adım 4/4'te dil bloğu kapalı (içinde TR+EN işaretli); oluşturduktan sonra Profili Düzenle 'Seçilmedi', Blokları Düzenle'de dil yok. Profil: 'RT1112 Dil Testi'. · Kanıt: `~/sw/retest_1112/linear/SER-1575_a_bloklari_duzenle.jpg`, `~/sw/retest_1112/linear/SER-1575_b_kurulum_dili.jpg`

**Adımlar**
1. uzman: 'Konuştuğun diller' anahtarına bas (`id: block-${block.id}`, "Konuştuğun diller")
2. uzman: Türkçe'ye dokun (`id: block-spoken-languages-picker`, "Türkçe")
3. uzman: Türkçe'ye tekrar dokun (tek dili kaldır) ("Türkçe")

**Beklenen sonuç**
- 1: Kırmızı uyarı 'Bu bloğu açmak için önce en az bir dil seç.' ve dil listesi açılır; anahtar kapalı kalır
- 2: Türkçe işaretlenir, blok anahtarı açılır
- 3: Blok anahtarı kendiliğinden kapanır

**Kabul ölçütü:** Uyarı Türkçe ve alan bazında; 'Blok açık ama dil yok' durumu oluşmaz

### TC-SER-1575-03 · Dil kaldırılırken yapılan başka blok değişikliği kaybolmaz

- **Linear:** `SER-1575`
- **Modül:** Uzman profili › Blokları Düzenle / İşletme profili ekle (kurulum)
- **Rol:** uzman
- **Platform:** android
- **Ön koşul ve test verisi:** Ayca Deneme › Blokları Düzenle açık, 'Garanti' açık
- **Otomasyon:** Engelli. Engel: onay gerekli (canlı sunucuda veri yazar). Not: adb input text Türkçe karakter yazamaz; aramada 'rkiye', 'zmir' gibi parçalar kullanılabilir TC-04 her koşuda yeni profil üretir; test hesabını kirletir
- **Son koşu:** 2026-11-12 · 0.1.33 (27) + OTA 01a1cc0d (11 Kas 22:19) · geçti · TC-04: Adım 4/4'te dil bloğu kapalı (içinde TR+EN işaretli); oluşturduktan sonra Profili Düzenle 'Seçilmedi', Blokları Düzenle'de dil yok. Profil: 'RT1112 Dil Testi'. · Kanıt: `~/sw/retest_1112/linear/SER-1575_a_bloklari_duzenle.jpg`, `~/sw/retest_1112/linear/SER-1575_b_kurulum_dili.jpg`

**Adımlar**
1. uzman: Türkçe'yi seç, sonra kaldır ("Türkçe")
2. uzman: 'Garanti' anahtarını kapat ve Kaydet'e bas ("Kaydet")
3. uzman: Blokları Düzenle'yi yeniden aç ("Blokları Düzenle")
4. uzman: Temizlik: 'Garanti'yi aç ve kaydet ("Kaydet")

**Beklenen sonuç**
- 1: Dil bloğu kapalı
- 2: Hata çıkmaz
- 3: 'Garanti' kapalı görünür
- 4: Profil eski haline döner

**Kabul ölçütü:** Dil durumundan bağımsız olarak diğer blok değişiklikleri kaydedilir

### TC-SER-1575-04 · Kurulumda (Adım 3/4) seçilen diller profile kaydedilir

- **Linear:** `SER-1575`
- **Modül:** Uzman profili › Blokları Düzenle / İşletme profili ekle (kurulum)
- **Rol:** uzman
- **Platform:** android
- **Ön koşul ve test verisi:** kayacaliayca hesabı açık; hesapta yeni profil açılabilir Test verisi: {"profile_name":"RT<tarih> Dil Testi","type":"Bireysel","location":"Türkiye / İzmir / Tire","category":"Ev Tadilat & Yapı › Boyacı","languages":["Türkçe","İngilizce"],"service":"İç mekân boyama"}
- **Otomasyon:** Engelli. Engel: onay gerekli (canlı sunucuda veri yazar). Not: adb input text Türkçe karakter yazamaz; aramada 'rkiye', 'zmir' gibi parçalar kullanılabilir TC-04 her koşuda yeni profil üretir; test hesabını kirletir
- **Son koşu:** 2026-11-12 · 0.1.33 (27) + OTA 01a1cc0d (11 Kas 22:19) · kaldı · TC-04: Adım 4/4'te dil bloğu kapalı (içinde TR+EN işaretli); oluşturduktan sonra Profili Düzenle 'Seçilmedi', Blokları Düzenle'de dil yok. Profil: 'RT1112 Dil Testi'. · Kanıt: `~/sw/retest_1112/linear/SER-1575_a_bloklari_duzenle.jpg`, `~/sw/retest_1112/linear/SER-1575_b_kurulum_dili.jpg`

**Adımlar**
1. uzman: Profil › İşletme profili ekle › Bireysel › Devam Et ("İşletme profili ekle")
2. uzman: Kurumsal Ad ve Konum (Türkiye/İzmir/Tire) gir, Devam Et ("Devam Et")
3. uzman: Ev Tadilat & Yapı › Boyacı › Devam Et ("Boyacı")
4. uzman: KOBİ / esnaf, Adrese/eve gelir, Türkçe + İngilizce, bir Özellik seç; Devam Et ("Hangi dillerde hizmet verebilirsin?")
5. uzman: Hizmet listesi › Hizmet Ekle › İç mekân boyama; 'Konuştuğun diller' bloğunun durumuna bak ("Konuştuğun diller")
6. uzman: Profili Oluştur › Panele Git, Sonra Oluştur ("Profili Oluştur")
7. uzman: Profil › kalem (Profili Düzenle) › Konuştuğun diller (`id: edit-profile-languages`)
8. uzman: Blokları Düzenle › Konuştuğun diller ("Konuştuğun diller")

**Beklenen sonuç**
- 1: 'Seni Tanıyalım' açılır
- 2: Adım 1/4 Kategori
- 3: Adım 3/4 'Seni tanımlayan etiketler'
- 4: Adım 4/4 'Sana uyan blokları seç'
- 5: Blok açık ve Türkçe + İngilizce seçili olmalı
- 6: 'Temeller Hazır!' ekranı, sonra panel
- 7: Türkçe, İngilizce görünür (Seçilmedi değil)
- 8: Türkçe ve İngilizce işaretli

**Kabul ölçütü:** Kurulumda seçilen diller profile kaydedilir

**Temizlik:** Oluşan test profili hesapta kalır (silme seçeneği yok); adı RT<tarih> ile başlasın
