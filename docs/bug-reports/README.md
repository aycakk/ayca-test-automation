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

**Kaynak:** Cihaz (telefonda ya da simülatörde görüldü), Kod ya da Çeviri dosyası (kaynak kodda doğrulandı, cihazda denenemedi), Sunucu, Yapılandırma, Repo.

**Durum:** Açık · Doğrulanmalı (koddan bulundu, test hesabıyla ya da gerçek cihazda görülmeli) · İletildi · Düzeldi. Linear'a gönderilen kaydın durumu "İletildi" olur ve yanına işin numarası yazılır (`docs/linear.md`). Kaydı başka yoldan ilettiğinde durumunu sen "İletildi", düzeltme gelince "Düzeldi" yap; düzeldiğini doğrulayan testi de yaz.

