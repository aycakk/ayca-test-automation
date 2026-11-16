# Talepler ve işler

Kimlik öneki: `TC-SER` (Linear SER task'ının numarası ve senaryo sırası). Kapsam: Talep bırakma ve konumu, uzman panelinde talepler ve kredi, işlerim ve iş detayı.

Senaryolar `~/sw/test_cases/sevenwright/` altındaki YAML case'lerinden çevrildi (12 Kasım 2026, uygulama 0.1.33 (27) + OTA). Seçiciler (`id:`) mobil kaynak koddan (`7wright-mobile`, `85a1857`) alındı; cihazda tek tek doğrulanmadı. Kanıtlar (`Kanıt:`) `~/sw` altındaki test klasörlerinde kalır.

**Ortam:** 7W'nin tek sunucusu `apiv3.sevenwright.com`, uygulamanın canlı (production) ortamıdır. Veri yazan adımlar yalnız test hesaplarıyla ve tester onayıyla yapılır.

### TC-SER-1187-01 · Talep almadan önce kredi bedeli gösterilir ve onay sorulur

- **Linear:** `SER-1187`
- **Modül:** Uzman Paneli › Talepler / Talep detayı / Kredi Cüzdanı
- **Rol:** uzman; müşteri
- **Platform:** android
- **Ön koşul ve test verisi:** Uzman panelinde ücretli bir havuz talebi var (ör. '0,78 kredi · Al')
- **Otomasyon:** Engelli. Engel: onay gerekli (canlı sunucuda veri yazar). Not: Adım 7 test kredisi harcar ve talebi tüketir; ayrı koşulsun
- **Son koşu:** 2026-11-12 · 0.1.33 (27) + OTA 01a1cc0d · geçti · Adım 7 koşulmadı. '294,08' / '294.08' biçim farkı. · Kanıt: `~/sw/retest_1112/linear/SER-1187_kredi.jpg`

**Adımlar**
1. uzman: AD › Kredi Cüzdanı › bakiyeyi not et (`id: wallet-balance`)
2. uzman: Panel › Talepler › kartın başlığına dokun (`id: panel-request-${lead.id}`)
3. uzman: 'X kredi ile talebi al'a bas (`id: provider-request-take`)
4. uzman: Vazgeç ("Vazgeç")
5. uzman: Panel kartındaki 'Al' butonuna bas ("Al")
6. uzman: Kredi Cüzdanı (`id: wallet-balance`)
7. uzman: (İsteğe bağlı, kredi harcar) Onayla › Kredi Cüzdanı (`id: provider-request-claim-confirm`)

**Beklenen sonuç**
- 1: Ör. 294.08
- 2: Talep detayı: 'Tek hak bedeli X kredi', 'Bakiyeniz Y kredi'; buton 'X kredi ile talebi al'
- 3: 'Satın almayı onayla': Kesilecek tutar X, Mevcut bakiye Y, Kalan bakiye Y-X; 'Vazgeç' / 'Onayla · X kredi'
- 4: Pencere kapanır
- 5: Aynı onay penceresi açılır; Vazgeç
- 6: Bakiye değişmemiş, yeni hareket yok
- 7: Bakiye tam X azalır; 'Talebi aldın' hareketi

**Kabul ölçütü:** Kredi harcatan her butonda bedel görünür; Harcamadan önce bedel ve kalan bakiye ile onay adımı var

### TC-SER-1188-01 · Müşterinin haritada seçtiği nokta uzmana aynı noktada gösterilir

- **Linear:** `SER-1188`
- **Modül:** Talep Bırak › Konum / Uzman İş Detayı › Konum
- **Rol:** müşteri; uzman
- **Platform:** android
- **Ön koşul ve test verisi:** Müşterinin aktif talep sayısı 10'dan az Emülatör GPS Tire Test verisi: {"service":"Kapı açma (Çilingir)","point":"Tire, ilçe merkezinden uzak bir nokta (12.11: 'Bahçe Kahve Caddesi No:42A, Dere' — Park'ın güneyi, Hastane Cd. batısı)","address_title":"RT<tarih> Konum Testi","when":"Fark Etmez","contact":"Uygulama Mesajı"}
- **Otomasyon:** Engelli. Engel: onay gerekli (canlı sunucuda veri yazar). Not: Doğrulama görsel karşılaştırma (iki ekran görüntüsü) ile yapılır Yol Tarifi hedefi: adb logcat 'START u0 ... com.google.android.apps.maps' (URL redakte); Maps'te hedef alanını okuyun
- **Son koşu:** 2026-11-12 · 0.1.33 (27) + OTA 01a1cc0d · geçti · Talep 16:25, alındı 16:29. Yol Tarifi hedefi 'Parmaksızlar home, Dere…'. · Kanıt: `~/sw/retest_1112/linear/SER-1188_konum.jpg`

**Adımlar**
1. müşteri: Keşfet › 'Ayca Deneme' ara › profil › Talep Bırak › Kapı açma › kapsam › açıklama › Fark Etmez ("Talep Bırak")
2. müşteri: Konum seç › Yeni Adres Ekle (konum doğruluğu penceresinde 'Hayır, teşekkürler') › haritada ilçe merkezinden uzak noktaya dokun (`id: address-map-picker`)
3. müşteri: Bu Konumu Kullan › Konumu Onaylıyorum › Adres Başlığı › Adresi Kaydet › Uygulama Mesajı › Devam Et › Talebi Gönder ("Talebi Gönder")
4. uzman: Panel › Talepler › talebin başlığı (`id: provider-request-detail-screen`)
5. uzman: Talebi al (`id: provider-request-take`)
6. uzman: İşlerim › işin Detay'ı › Konum › Göster › haritaya dokun (tam ekran) (`id: job-show-location`)
7. uzman: Yol Tarifi (`id: job-detail-directions`)

**Beklenen sonuç**
- 1: Adım 4/4
- 2: 'Seçilen konum' sokak adresi gösterir; ekran görüntüsü al
- 3: 'Talebin İletildi'
- 4: Hizmet konumu yalnız 'Tire, İzmir' (almadan önce kesin konum gizli)
- 5: 'Talep alındı · Bu talep sende'
- 6: Pin müşterinin seçtiği noktada; çevre yer adları 2. adımdaki ekranla aynı
- 7: Google Haritalar hedefi seçilen noktanın mahallesi (ilçe merkezi değil)

**Kabul ölçütü:** Uzman müşterinin seçtiği noktayı görür; Yol Tarifi oraya yönlendirir

### TC-SER-1397-01 · Alt sayfa haritasında kaydırma, yakınlaştırma ve tam ekran

- **Linear:** `SER-1397`
- **Modül:** Uzman › İşlerim › İş Detayı › Konum
- **Rol:** uzman
- **Platform:** android
- **Ön koşul ve test verisi:** Uzmanın konumu olan en az bir işi var
- **Otomasyon:** Yazılabilir: kısmen otomatikleşir; yalnız okur. Pinch adb ile yapılamaz; Maestro'da da çift dokunuş kullanın Harita değişimini ekran görüntüsü farkıyla doğrulayın
- **Son koşu:** 2026-11-12 · 0.1.33 (27) + OTA 01a1cc0d · geçti · Pinch denenmedi; çift dokunuş yakınlaştırdı. · Kanıt: `~/sw/retest_1112/linear/SER-1397_harita.jpg`

**Adımlar**
1. uzman: İşlerim › bir işin Detay'ı (`id: job-detail-screen`)
2. uzman: Konum satırında Göster (`id: job-show-location`, "Göster")
3. uzman: Harita üzerinde tek parmakla kaydır (`id: ${testID}-map`)
4. uzman: Çift dokun (ya da iki parmakla yakınlaştır) (`id: ${testID}-map`)
5. uzman: Haritaya tek dokun (`id: ${testID}-fullscreen`)
6. uzman: Tam ekranda kaydır, sonra X (`id: ${testID}-fullscreen-close`)
7. uzman: Haritayı kapat › Yol Tarifi (`id: job-detail-directions`)

**Beklenen sonuç**
- 1: İş Detayı açılır
- 2: Harita alt sayfası açılır (job-location-sheet)
- 3: Harita kayar
- 4: Harita yakınlaşır
- 5: Tam ekran harita açılır, pin ortada
- 6: Kayar; X ile alt sayfaya dönülür
- 7: Google Haritalar işin konumuna yol tarifiyle açılır

**Kabul ölçütü:** Harita yakınlaştırma/kaydırma alır veya dokununca tam ekran açılır

### TC-SER-1569-01 · Talep sihirbazında eklenen adres, kaydeden hesabın Adreslerim listesinde görünür

- **Linear:** `SER-1569`
- **Modül:** Talep sihirbazı › Konum Seç / Ayarlar › Konum (Adreslerim)
- **Rol:** müşteri
- **Platform:** android
- **Ön koşul ve test verisi:** A hesabı açık Aktif talep sayısı 10'dan az Test verisi: {"address_title":"RT<tarih> Konum Testi","city":"İzmir / Tire"}
- **Otomasyon:** Engelli. Engel: onay gerekli (canlı sunucuda veri yazar). Not: TC-03 giriş adımı içerdiği için otomasyonda test hesabı ve şifre yönetimi gerekir Konum seçimi harita dokunuşuyla yapılır; koordinat sabit kalsın diye harita üzerinde aynı noktaya dokunun
- **Son koşu:** 2026-11-12 · 0.1.33 (27) + OTA 01a1cc0d · geçti · lokalde: 'QA Test Lokalde 1102' + 'RT1112 Konum Testi'; kayacaliayca: yalnız 'QA Test Tire 1102'. · Kanıt: `~/sw/retest_1112/linear/SER-1569_adresler.jpg`

**Adımlar**
1. müşteri: Bir uzman profili › Talep Bırak; adım 1-3'ü doldur ("Talep Bırak")
2. müşteri: Konum seç'e dokun; 'Kayıtlı adreslerin' listesini kaydet ("Konum seç")
3. müşteri: Yeni Adres Ekle › haritada nokta seç › Bu Konumu Kullan › Konumu Onaylıyorum › Adres Başlığı gir › Adresi Kaydet (`id: address-save`)
4. müşteri: AK › Ayarlar › Konum (`id: addresses-screen`)

**Beklenen sonuç**
- 1: Adım 4/4 'Nerede?'
- 2: Yalnız A hesabının adresleri listelenir
- 3: Adres seçili hale gelir
- 4: Yeni adres listede (Adreslerim boş değil)

**Kabul ölçütü:** Kaydedilen adres yalnız kaydeden hesaba ait ve Adreslerim'de görünür

### TC-SER-1569-02 · B hesabı A hesabının adreslerini görmez

- **Linear:** `SER-1569`
- **Modül:** Talep sihirbazı › Konum Seç / Ayarlar › Konum (Adreslerim)
- **Rol:** müşteri
- **Platform:** android
- **Ön koşul ve test verisi:** TC-01 koşuldu
- **Otomasyon:** Yazılabilir: kısmen otomatikleşir; yalnız okur. TC-03 giriş adımı içerdiği için otomasyonda test hesabı ve şifre yönetimi gerekir Konum seçimi harita dokunuşuyla yapılır; koordinat sabit kalsın diye harita üzerinde aynı noktaya dokunun
- **Son koşu:** 2026-11-12 · 0.1.33 (27) + OTA 01a1cc0d · geçti · lokalde: 'QA Test Lokalde 1102' + 'RT1112 Konum Testi'; kayacaliayca: yalnız 'QA Test Tire 1102'. · Kanıt: `~/sw/retest_1112/linear/SER-1569_adresler.jpg`

**Adımlar**
1. müşteri: Ayarlar › Konum (Adreslerim) (`id: addresses-screen`)
2. müşteri: Talep sihirbazı › Konum seç ("Konum seç")

**Beklenen sonuç**
- 1: A hesabının adresleri yok
- 2: A hesabının adresleri yok

### TC-SER-1569-03 · Aynı cihazda çıkış yapıp diğer hesapla girince önceki hesabın adresleri listelenmez

- **Linear:** `SER-1569`
- **Modül:** Talep sihirbazı › Konum Seç / Ayarlar › Konum (Adreslerim)
- **Rol:** müşteri
- **Platform:** android
- **Ön koşul ve test verisi:** Aynı cihazda iki hesabın da giriş bilgisi hazır (giriş kullanıcı tarafından)
- **Otomasyon:** Yazılabilir: kısmen otomatikleşir; yalnız okur. TC-03 giriş adımı içerdiği için otomasyonda test hesabı ve şifre yönetimi gerekir Konum seçimi harita dokunuşuyla yapılır; koordinat sabit kalsın diye harita üzerinde aynı noktaya dokunun
- **Son koşu:** 2026-11-12 · 0.1.33 (27) + OTA 01a1cc0d · not_run · lokalde: 'QA Test Lokalde 1102' + 'RT1112 Konum Testi'; kayacaliayca: yalnız 'QA Test Tire 1102'. · Kanıt: `~/sw/retest_1112/linear/SER-1569_adresler.jpg`

**Adımlar**
1. müşteri: Ayarlar › Çıkış yap ("Çıkış yap")
2. müşteri: B hesabıyla giriş; talep sihirbazı › Konum seç ve Adreslerim ("Konum seç")

**Beklenen sonuç**
- 1: Giriş ekranı
- 2: A'nın adresleri görünmez

### TC-SER-2338-01 · Tarihsiz işte Yola Çıktım / İşe Başladım yapılamaz

- **Linear:** `SER-2338`
- **Modül:** Uzman İş Detayı / Müşteri bildirimleri
- **Rol:** müşteri; uzman
- **Platform:** android
- **Ön koşul ve test verisi:** Tarihi belirlenmemiş, uzmana atanmış bir iş (ör. özel talep, 'Fark Etmez')
- **Otomasyon:** Engelli. Engel: onay gerekli (canlı sunucuda veri yazar). Not: Sunucu reddi uygulamadan doğrulanamaz; API testi ayrıca yazılmalı
- **Son koşu:** 2026-11-12 · 0.1.33 (27) + OTA 01a1cc0d · geçti · İş 'Çilingir / RT1112 konum testi 1 kapi'. Adım çubuğunda 'Planlandı' hâlâ aktif (bilgi). · Kanıt: `~/sw/retest_1112/linear/SER-2338_tarihsiz.jpg`

**Adımlar**
1. uzman: İşlerim › işin Detay'ı (`id: job-detail-screen`)
2. uzman: Yola Çıktım ve İşe Başladım'ın durumuna bak ("Yola Çıktım")
3. uzman: İki butona da bas ("İşe Başladım")
4. müşteri: Bildirimler
5. uzman: (İsteğe bağlı) Tarih belirle › kaydet; saat gelince butonlar (`id: job-detail-schedule`)

**Beklenen sonuç**
- 1: Tarih, Saat 'Planlanmayı bekliyor'
- 2: İkisi de pasif; altında 'Yola çıkabilmek ve işe başlayabilmek için önce tarih ve saat belirle.'
- 3: Hiçbir şey değişmez
- 4: Bu iş için 'yola çıktı' / 'işe başladı' bildirimi yok
- 5: Butonlar aktifleşir

**Kabul ölçütü:** Tarihsiz işte iki adım pasif ve nedenini yazar; Müşteriye bildirim gitmez; İki tarafta iş 'Planlanmayı bekliyor'
