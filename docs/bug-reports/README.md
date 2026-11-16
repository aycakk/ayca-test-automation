# Hata kayıtları

Geliştirici ekibine iletilecek hatalar, `docs/templates/bug-report.md` biçiminde. Her dosya tek hata ve olduğu gibi iletilebilir (`BUG-001-<kısa-ad>.md`).

| No | Başlık | Önem | Kaynak | Durum |
|---|---|---|---|---|
| [BUG-001](BUG-001-username-limit-message-150.md) | Kullanıcı adı 50 karakterle sınırlı ama uyarı "en fazla 150 karakter" diyor | Düşük | Cihaz (emülatör) ve otomatik test | Açık |
| [BUG-002](BUG-002-password-toggle-label-english.md) | Şifre göster/gizle düğmesinin etiketi Türkçe arayüzde İngilizce | Düşük | Cihaz (emülatör) ve kod | Açık |
| [BUG-003](BUG-003-android-signin-freezes-without-onesignal.md) | Android'de OneSignal anahtarı olmayan pakette girişten sonra uygulama açılış ekranında donuyor | Orta | Cihaz (emülatör) ve kod | Açık |
| [BUG-004](BUG-004-android-back-discards-question-without-asking.md) | Android'de geri tuşu, yazılmış soruyu "Gönderi silinsin mi?" diye sormadan siliyor | Orta | Cihaz (emülatör) ve kod | Açık |
| [BUG-005](BUG-005-service-search-misses-turkish-capital-i.md) | Hizmet seçme penceresinde "implant" araması "Diş İmplantları"nı bulmuyor (Türkçe "İ" küçük "i" ile eşleşmiyor) | Orta | Cihaz (emülatör) ve kod | Açık |
| [BUG-006](BUG-006-page-form-overwrites-personal-location.md) | Kurum sayfası formu "Kişisel hesabının bilgileri etkilenmez" diyor ama "Devam et" kişisel hesabın konumunu ve web sitesini değiştiriyor | Orta | Cihaz (emülatör) ve kod | Açık |
| [BUG-007](BUG-007-guest-tap-ignored-on-slow-first-launch.md) | İlk açılışta açılış istekleri yavaşken "Misafir olarak devam et"e dokunmak karşılık bulmuyor | Orta | Cihaz (simülatör), bir kez | Doğrulanmalı |
| [BUG-008](BUG-008-home-search-results-without-all-tab.md) | Ana Sayfa'daki aramanın sonuçları "Tümü" sekmesi olmadan "Uzmanlar"da açılıyor | Orta | Cihaz (emülatör) ve kod | Açık |
| [BUG-009](BUG-009-search-posts-empty-says-no-posts-yet.md) | Aramada "Gönderiler" sekmesi sonuç bulamayınca "Sonuç bulunamadı." yerine "Henüz gönderi yok" diyor | Düşük | Cihaz (emülatör) ve kod | Açık |
| [BUG-010](BUG-010-quote-kvkk-link-opens-terms.md) | "Ücretsiz teklif al" formunda "KVKK Aydınlatma Metni'ni" bağlantısı Hizmet Koşulları'nı açıyor | Orta | Cihaz (emülatör) ve kod | Açık |
| [BUG-011](BUG-011-emergency-number-stays-112-after-permission.md) | Acil Yardım penceresinde konum izni verilince ambulans numarası değişmiyor, pencere kapatılıp açılana kadar "112" kalıyor | Orta | Cihaz (emülatör) ve kod | Açık |
| [BUG-012](BUG-012-appointments-empty-title-cut-on-android.md) | Android'de Randevular'ın boş kartı "Yaklaşan randevu yok" yerine "Yaklaşan randevu" gösteriyor ("yok" kesiliyor) | Orta | Cihaz (emülatör) ve kod | Açık |
| [BUG-013](BUG-013-atlas-row-shows-credit-coming-soon.md) | İşletmem'de "Atlas Makaleleri"ne dokununca "Kredi satın alma çok yakında" bildirimi çıkıyor | Düşük | Cihaz (emülatör) ve kod | Açık |
| [BUG-014](BUG-014-explore-buttons-under-tab-bar.md) | Keşfet aramasında "tüm sonuçları gör" ve "Harita" butonlarının alt yarısı sekme çubuğunun altında kalıyor | Orta | Cihaz (emülatör ve telefon) ve kod | İletildi ([MF-5855](https://linear.app/lokalde/issue/MF-5855)) |
| [BUG-015](BUG-015-doctor-grid-last-card-wider.md) | Doktorlar sekmesinin ızgara görünümünde tek kalan son kart diğer kartlardan geniş görünüyor | Düşük | Cihaz (emülatör ve telefon) ve kod | İletildi ([MF-5856](https://linear.app/lokalde/issue/MF-5856)) |
| [BUG-016](BUG-016-type-filter-empty-state-wrong-message.md) | Tür çipiyle sonuç sıfırlanınca boş ekran "Yazımı kontrol et" diyor, "Filtreleri kaldır" çıkmıyor | Orta | Cihaz (emülatör ve telefon) ve kod | İletildi ([MF-5857](https://linear.app/lokalde/issue/MF-5857)) |
| [BUG-017](BUG-017-did-you-mean-missing-for-typo.md) | Yanlış yazılan aramada ("kardyoloji") "Bunu mu demek istediniz?" önerisi çıkmıyor | Orta | Cihaz (emülatör ve telefon) ve kod | İletildi ([MF-5858](https://linear.app/lokalde/issue/MF-5858)) |
| [BUG-018](BUG-018-doctor-card-missing-bookmark.md) | Arama sonuçlarındaki doktor kartlarında kaydet (yer imi) ikonu yok | Orta | Cihaz (emülatör ve telefon) ve kod | İletildi ([MF-5859](https://linear.app/lokalde/issue/MF-5859)) |
| [BUG-019](BUG-019-emergency-nearest-opens-unsorted-nationwide.md) | Acil Yardım'da en yakın eczaneye/hastaneye dokununca sonuçlar "Önerilen" sırayla ve bütün ülkeden açılıyor | Yüksek | Cihaz (telefon) ve kod | Açık |
| [BUG-020](BUG-020-practitioner-dashboard-appointments-load-error.md) | Takvimi olmayan hekimin Sen panosunda "Randevular" bölümü boş durum yerine "Yüklenemedi" gösteriyor | Orta | Cihaz (telefon) ve kod | Doğrulanmalı |
| [BUG-021](BUG-021-register-tab-shows-username-errors.md) | "Kayıt Ol" sekmesi @'siz girişte kullanıcı adı hataları gösteriyor (ve "150 karakter") | Düşük | Cihaz (telefon) ve kod | İletildi ([MF-5932](https://linear.app/lokalde/issue/MF-5932)) |
| [BUG-022](BUG-022-google-cancel-shows-error.md) | Google hesap seçicisi kapatılınca "Google ile giriş tamamlanamadı" hatası çıkıyor | Düşük | Cihaz (telefon) ve kod | İletildi ([MF-5936](https://linear.app/lokalde/issue/MF-5936)) |
| [BUG-023](BUG-023-quote-country-without-cities-sent-whole.md) | Teklif formunda şehirsiz bırakılan ülke "Ülkenin tamamı" görünüyor ve talebe bütünüyle giriyor | Orta | Cihaz (telefon) ve kod | İletildi ([MF-5933](https://linear.app/lokalde/issue/MF-5933)) |
| [BUG-024](BUG-024-clinic-invalid-website-silent-disable.md) | Klinik kaydında geçersiz web sitesi "Devam et"i uyarısız pasifleştiriyor | Düşük | Cihaz (telefon) ve kod | İletildi ([MF-5935](https://linear.app/lokalde/issue/MF-5935)) |
| [BUG-025](BUG-025-new-request-detail-crashes.md) | Hasta yeni teklif talebinin ayrıntısını açınca "Bir şeyler ters gitti" (ContactCard çöküyor) | Engelleyici | Cihaz (telefon) ve kod | Açık |
| [BUG-026](BUG-026-login-lock-raw-error-text.md) | Giriş kilidinde ham sunucu metni ("{'detail': ErrorDetail(…") gösteriliyor | Orta | Emülatör ve sunucu yanıtı | İletildi ([MF-5934](https://linear.app/lokalde/issue/MF-5934)) |
| [BUG-027](BUG-027-location-accuracy-dialog-loop.md) | "Konum Doğruluğu" kapalıyken konum penceresi sonsuz döngüde açılıyor | Yüksek | Emülatör ve kod | Açık |
| [BUG-028](BUG-028-username-capital-i-hidden-dot.md) | Kullanıcı adında büyük "İ" görünmez işarete dönüşüyor, kurala uyan ad hata veriyor | Düşük | Emülatör ve kod | Açık |

**Kaynak:** Cihaz (telefonda ya da simülatörde görüldü), Kod ya da Çeviri dosyası (kaynak kodda doğrulandı, cihazda denenemedi), Sunucu, Yapılandırma, Repo.

**Durum:** Açık · Doğrulanmalı (koddan bulundu, test hesabıyla ya da gerçek cihazda görülmeli) · İletildi · Düzeldi. Linear'a gönderilen kaydın durumu "İletildi" olur ve yanına işin numarası yazılır (`docs/linear.md`). Kaydı başka yoldan ilettiğinde durumunu sen "İletildi", düzeltme gelince "Düzeldi" yap; düzeldiğini doğrulayan testi de yaz.

