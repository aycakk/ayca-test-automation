# Randevu ve planlar

Kimlik öneki: `TC-SER` (Linear SER task'ının numarası ve senaryo sırası). Kapsam: Planlarım, uzman panelinde planlar, randevu ve iş onayı.

Senaryolar `~/sw/test_cases/sevenwright/` altındaki YAML case'lerinden çevrildi (12 Kasım 2026, uygulama 0.1.33 (27) + OTA). Seçiciler (`id:`) mobil kaynak koddan (`7wright-mobile`, `85a1857`) alındı; cihazda tek tek doğrulanmadı. Kanıtlar (`Kanıt:`) `~/sw` altındaki test klasörlerinde kalır.

**Ortam:** 7W'nin tek sunucusu `apiv3.sevenwright.com`, uygulamanın canlı (production) ortamıdır. Veri yazan adımlar yalnız test hesaplarıyla ve tester onayıyla yapılır.

### TC-SER-1576-01 · Uzman Paneli › Planlar 'Bu Hafta' ve 'Bu Ay' sekmelerinde planlı işler listelenir

- **Linear:** `SER-1576`
- **Modül:** Uzman Paneli › Planlar
- **Rol:** uzman
- **Platform:** android
- **Ön koşul ve test verisi:** Uzmanın bu hafta içinde tarihli en az bir işi/randevusu var
- **Otomasyon:** Yazılabilir: otomatikleşir; yalnız okur. Panelde sekmeye dokunduktan sonra sayfa kayıyor; her dokunuştan sonra yeniden konum bulun
- **Son koşu:** 2026-11-12 · 0.1.33 (27) + OTA 01a1cc0d · geçti · Bugün 7, Bu Hafta 14, Bu Ay 19. Satırlarda gün bilgisi yok. · Kanıt: `~/sw/retest_1112/linear/SER-1576_planlar.jpg`

**Adımlar**
1. uzman: Panel › Sıradaki İş'i not et (`id: panel-next-job`)
2. uzman: Planlar › Bugün (`id: panel-plan-range-${item}`)
3. uzman: Planlar › Bu Hafta ("Bu Hafta")
4. uzman: Planlar › Bu Ay ("Bu Ay")
5. uzman: Takvim sekmesi

**Beklenen sonuç**
- 1: En yakın onaylı iş
- 2: Bugünkü planlar; '+N plan daha' ile tam liste (panel-plans-sheet)
- 3: Bu haftanın planları listelenir ('Bu aralıkta plan yok.' değil)
- 4: Bu ayın planları listelenir
- 5: Aynı planlar

**Kabul ölçütü:** Planlar, Sıradaki İş ve Takvim aynı veriyi gösterir

### TC-SER-2234-01 · Randevular ve Planlar'da tarih görünür

- **Linear:** `SER-2234`
- **Modül:** Müşteri Planlarım / Ana sayfa Planlarım
- **Rol:** müşteri
- **Platform:** android
- **Otomasyon:** Yazılabilir: otomatikleşir; yalnız okur. Ana sayfada uiautomator dump çalışmıyor; Maestro inspect_screen ya da ekran görüntüsü
- **Son koşu:** 2026-11-11 ·  · geçti · Ana sayfa tek kart: 13 Ekim tarihsiz iş.
- **Son koşu:** 2026-11-12 · 0.1.33 (27) + OTA 01a1cc0d · geçti · Ana sayfa tek kart 'Planlanmayı bekliyor · 19:06' (13.10.2026); en yakın 'Bugün 17:00' görünmüyor. · Kanıt: `~/sw/retest_1112/linear/SER-2234_planlarim.jpg`

**Adımlar**
1. müşteri: Planlarım › Randevular (`id: plans-appointments-section`)
2. müşteri: Planlarım › Planlar (Devam Eden, Yaklaşan) ("Planlar")

**Beklenen sonuç**
- 1: Kartlarda '13 Kas / Yarın / 10:00' gibi tarih
- 2: Kartlarda '3 Kas Salı 14:00', 'Bugün 17:00' gibi tarih

### TC-SER-2234-02 · Ana sayfanın ilk plan kartı en yakın plandır

- **Linear:** `SER-2234`
- **Modül:** Müşteri Planlarım / Ana sayfa Planlarım
- **Rol:** müşteri
- **Platform:** android
- **Ön koşul ve test verisi:** Bugün veya yarın planı olan müşteri; ayrıca tarihsiz bir iş
- **Otomasyon:** Yazılabilir: otomatikleşir; yalnız okur. Ana sayfada uiautomator dump çalışmıyor; Maestro inspect_screen ya da ekran görüntüsü
- **Son koşu:** 2026-11-11 ·  · kaldı · Ana sayfa tek kart: 13 Ekim tarihsiz iş.
- **Son koşu:** 2026-11-12 · 0.1.33 (27) + OTA 01a1cc0d · kaldı · Ana sayfa tek kart 'Planlanmayı bekliyor · 19:06' (13.10.2026); en yakın 'Bugün 17:00' görünmüyor. · Kanıt: `~/sw/retest_1112/linear/SER-2234_planlarim.jpg`

**Adımlar**
1. müşteri: Planlar › Yaklaşan'ın ilk kartını not et
2. müşteri: Ana sayfa › Planlarım bölümü (`id: home-screen`)

**Beklenen sonuç**
- 1: Ör. 'Bugün 17:00'
- 2: İlk kart Yaklaşan'ın ilk kartı (yolda/başlamış plan varsa o önce)

**Kabul ölçütü:** Listelerde tarih var; Ana sayfa en yakın planı öne alır

### TC-SER-895-01 · Saati gelmiş randevu, iki taraf onayıyla Tamamlandı

- **Linear:** `SER-895`
- **Modül:** Randevu / Planlarım / İş Onayı
- **Rol:** müşteri; uzman
- **Platform:** android
- **Ön koşul ve test verisi:** Ayca Deneme'nin bugün boş saati var Test verisi: {"category":"Marangoz","service":"Montaj","slot":"en yakın boş saat (bugün)"}
- **Otomasyon:** Engelli. Engel: onay gerekli (canlı sunucuda veri yazar). Not: İki cihaz/hesap gerekir Randevu saatini beklemek gerekir (en az ~1 saatlik slot sonrası değil, slot başlangıcı yeterli) Değerlendirme gönderilirse kalıcı yorum oluşur; göndermeyin
- **Son koşu:** 2026-11-12 · 0.1.33 (27) + OTA 01a1cc0d · geçti · Randevu 16:00; uzman 16:26, müşteri 16:27 onay. Adım 5'te müşteri onayından önce Geçmiş'te 'Tamamlandı' ve 'İş tamamlandı' bildirimi görüldü. · Kanıt: `~/sw/retest_1112/linear/SER-895_a_onaylar.jpg`, `~/sw/retest_1112/linear/SER-895_b_listeler.jpg`

**Adımlar**
1. müşteri: Ana sayfa › Randevu Oluştur › Marangoz › Ayca Deneme › Montaj › Bugün › saat › Randevu Talebi Gönder (`id: booking-submit`)
2. uzman: Bildirimler › 'Yeni randevu talebi' › Randevuyu Onayla ("Randevuyu Onayla")
3. system: Randevu saatini bekle
4. uzman: İşlerim › randevu › Detay › Evet, Tamamlandı › Evet, Tamamla ("Evet, Tamamla")
5. müşteri: Randevular › Geçmiş'e bak (müşteri onaylamadan) (`id: plans-appointments-filter-${option.key}`)
6. müşteri: Randevu kartı › İş Onayı › Evet, Tamamlandı › Evet, Onayla (`id: job-approval-confirm`)
7. müşteri: Değerlendirme göndermeden geri; Randevular › Yaklaşan ve Geçmiş; Planlar › Devam Eden (`id: plans-appointments-section`)
8. uzman: İşlerim

**Beklenen sonuç**
- 1: 'Randevu Talebin Gönderildi' (booking-success-screen)
- 2: Panel Planlar › Bugün'de randevu 'Onaylı'
- 3: Tamamlama butonları aktifleşir (SER-2001)
- 4: 'İş tamamlandı · Müşterinin onayı bekleniyor'
- 5: Not: 12.11'de burada 'Tamamlandı' görüldü; beklenti netleştirilmeli
- 6: 'İki taraf da onayladı. DoneWright mührü işlendi.'; 'Deneyimini Paylaş' açılır
- 7: Yaklaşan'da ve Devam Eden'de yok; Geçmiş'te 'Tamamlandı'
- 8: Kart 'Tamamlandı'

**Kabul ölçütü:** İki taraf onayında durum 'Tamamlandı'; Aktif/yaklaşan listelerden çıkar, geçmişe taşınır; Değerlendirme akışı tetiklenir
