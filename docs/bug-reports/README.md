# Hata kayıtları

Geliştirici ekibine iletilecek hatalar, `docs/templates/bug-report.md` biçiminde. Her dosya tek hata ve olduğu gibi iletilebilir. Kayıtlar `9992edf8` (1.6.5, build 19) üzerinde, 2026-10-27'de yazıldı.

Toplam 30 kayıt: 8 yüksek, 10 orta, 12 düşük önemli. Engelleyici yok. BUG-018–023, test hesabıyla yapılan profesyonel sayfa başvurularından (TC-ROL-009, TC-ROL-010), BUG-024 onaylı hekim kimliğinden (TC-ROL-003), BUG-025 onay sonrasından (TC-ROL-015), BUG-026 hasta ekranlarının otomasyonundan, BUG-027–030 hastadan hekime mesaj testinden (TC-MESAJ-001, 007, 008) çıktı.

| No | Başlık | Önem | Kaynak | Durum |
|---|---|---|---|---|
| [BUG-001](BUG-001-guest-my-request-link.md) | Misafir, "Talebim" bağlantısını açınca boş bir ekran görüyor | Orta | Simülatör ve otomatik test | Açık |
| [BUG-002](BUG-002-invalid-team-invite-dead-end.md) | Geçersiz ya da süresi dolmuş ekip daveti bağlantısı, kullanıcıyı çıkışı olmayan bir ekranda bırakıyor | Orta | Simülatör ve kod | Açık |
| [BUG-003](BUG-003-list-request-status-swapped.md) | Liste talebinde "Reddedildi" ile "Tamamlandı" durumları ters gösteriliyor | Yüksek | Kod (çeviri dosyası) | Doğrulanmalı |
| [BUG-004](BUG-004-username-length-message.md) | Kullanıcı adı 50 karakteri geçince hata metni "en fazla 150 karakter" diyor | Düşük | Simülatör ve kod | Açık |
| [BUG-005](BUG-005-error-toast-persists.md) | Hatalı girişten sonra hata bildirimi sonraki ekranda da kalıp başlığı örtüyor | Düşük | Simülatör | Açık |
| [BUG-006](BUG-006-bottom-sheets-inaccessible.md) | Alttan açılan pencerelerin içeriği VoiceOver'a kapalı: giriş, teklif ve acil durum pencereleri kullanılamıyor | Yüksek | Simülatör (erişilebilirlik ağacı) ve kod | Açık |
| [BUG-007](BUG-007-community-accessibility.md) | Toplulukta "+" düğmesinin adı yok, gönderi kartlarındaki düğmelere ekran okuyucuyla ulaşılamıyor | Orta | Simülatör (erişilebilirlik ağacı) | Açık |
| [BUG-008](BUG-008-kvkk-link-opens-terms.md) | Teklif formundaki "KVKK Aydınlatma Metni" bağlantısı Kullanım Koşulları'nı açıyor | Yüksek | Kod | Doğrulanmalı |
| [BUG-009](BUG-009-missing-api-endpoints.md) | Uygulamanın çağırdığı 7 API ucu test ve canlı sunucuda yok | Yüksek | Sunucu | Doğrulanmalı |
| [BUG-010](BUG-010-testflight-uses-production-services.md) | TestFlight paketleri canlının analitik, bildirim ve Firebase projelerini kullanıyor | Yüksek | Yapılandırma | Açık |
| [BUG-011](BUG-011-tokens-in-asyncstorage.md) | Oturum anahtarları şifrelenmemiş AsyncStorage'da saklanıyor | Orta | Kod | Açık |
| [BUG-012](BUG-012-email-sent-to-crashlytics-onesignal.md) | Kullanıcının e-postası Crashlytics ve OneSignal'a gönderiliyor | Orta | Kod | Açık |
| [BUG-013](BUG-013-signing-key-and-env-in-git.md) | Android imza anahtarı ve ortam dosyaları git deposunda | Yüksek | Repo | Açık |
| [BUG-014](BUG-014-nearby-chips-raw-keys.md) | Ana sayfadaki "Yakınımdakiler" seçenekleri açılışta bir an İngilizce anahtar olarak görünüyor | Düşük | Simülatör | Açık |
| [BUG-015](BUG-015-translation-defects.md) | Çeviri kusurları: Almanca hitap karışık, bazı metinler İngilizce kalmış | Düşük | Çeviri dosyaları ve dil turu | Açık |
| [BUG-016](BUG-016-notification-prompt-on-first-launch.md) | Bildirim izni ilk açılışta, kullanıcı uygulamayı tanımadan isteniyor | Düşük | Simülatör | Açık (ürün önerisi) |
| [BUG-017](BUG-017-empty-mixpanel-token-crash.md) | Mixpanel anahtarı boşsa uygulama açılışta çöküyor | Düşük | Simülatör ve kod | Açık |
| [BUG-018](BUG-018-application-overwrites-personal-location.md) | Kurum başvurusu, kişisel hesabın konumunu ve web sitesini değiştiriyor; ekran tersini söylüyor | Yüksek | Simülatör ve kod | Açık |
| [BUG-019](BUG-019-practitioner-application-no-confirmation.md) | Hekim başvurusu gönderilince alındığı söylenmiyor, karşılama yeniden "Profesyonel sayfa ekle" öneriyor | Orta | Simülatör ve kod | Açık |
| [BUG-020](BUG-020-search-name-not-carried-to-form.md) | "Şimdi ekleyin." ile yeni sayfaya geçince aramada yazılan ad formda boş geliyor | Düşük | Simülatör ve kod | Açık |
| [BUG-021](BUG-021-gallery-document-uploaded-as-webp.md) | Başvuru belgesi galeriden seçilince WebP'ye çevrilip yükleniyor; ekran yalnız PDF, JPG ve PNG diyor | Düşük | Simülatör ve kod | Doğrulanmalı |
| [BUG-022](BUG-022-practitioner-services-copy-mentions-categories.md) | Hekim başvurusunun hizmet ekranı, hekimde olmayan kategori alanlarını anlatıyor | Düşük | Simülatör | Açık |
| [BUG-023](BUG-023-keyboard-hides-page-search-results.md) | "Sayfanı bulalım"da klavye açıkken alt düğmeler sonuçları ve "Şimdi ekleyin." bağlantısını örtüyor | Düşük | Simülatör | Açık |
| [BUG-024](BUG-024-atlas-articles-credit-toast.md) | İşletmem'de "Atlas Makaleleri"ne dokununca "Kredi satın alma çok yakında" yazıyor | Düşük | Simülatör ve kod | Açık |
| [BUG-025](BUG-025-verification-card-stays-after-approval.md) | Onaydan sonra ana sayfada "İncelemede – Profilin doğrulanıyor" kartı kalıyor | Orta | Simülatör ve kod | Doğrulanmalı (sunucu) |
| [BUG-026](BUG-026-unlabelled-settings-back-and-sign-out.md) | Ayarlar, geri ve mesaj gönderme düğmelerinin adı yok; çıkış ve mesaj silme pencerelerinin düğmelerine ekran okuyucuyla ulaşılamıyor | Orta | Simülatör (erişilebilirlik ağacı) ve kod | Açık |
| [BUG-027](BUG-027-application-email-shown-on-profile.md) | Başvuruda "yayımlanmaz" denen kurumsal e-posta, onaylı hekim sayfasının "İletişim" penceresinde görünüyor | Yüksek | Simülatör ve kod | Açık |
| [BUG-028](BUG-028-delete-message-only-for-sender.md) | "Mesajı Sil" mesajı yalnızca gönderenden siliyor, alıcıda kalıyor; pencere bunu söylemiyor | Orta | Simülatör ve otomatik test | Açık (ürün sorusu) |
| [BUG-029](BUG-029-long-numbers-masked-in-messages.md) | Mesajdaki uzun sayılar ve telefon numaraları, gönderene söylenmeden "***" oluyor | Düşük | Simülatör (sunucu) | Açık (ürün sorusu) |
| [BUG-030](BUG-030-deleted-conversation-returns-with-history.md) | Silinen sohbet, karşı taraf yeni mesaj yazınca silinmiş eski mesajlarıyla geri geliyor | Orta | Simülatör ve otomatik test | Açık |

**Kaynak:** Simülatör (cihazda görüldü), Kod ya da Çeviri dosyası (kaynak kodda doğrulandı, cihazda denenemedi), Sunucu, Yapılandırma, Repo.

**Durum:** Açık · Doğrulanmalı (koddan bulundu, test hesabıyla ya da gerçek cihazda görülmeli) · İletildi · Düzeldi. Linear'a gönderilen kaydın durumu "İletildi" olur ve yanına işin numarası yazılır (`docs/linear.md`). Kaydı başka yoldan ilettiğinde durumunu sen "İletildi", düzeltme gelince "Düzeldi" yap; düzeldiğini doğrulayan testi de yaz.

**Önerilen iletme sırası:** önce yüksek önemliler (BUG-003, 006, 008, 009, 010, 013, 018, 027), sonra ortalar. Güvenlik ve kişisel veri kayıtlarını (BUG-011, 012, 013, 027) herkese açık bir kanala değil, doğrudan sorumlu geliştiriciye ilet.
