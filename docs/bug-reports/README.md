# Hata kayıtları

Geliştirici ekibine iletilecek hatalar, `docs/templates/bug-report.md` biçiminde. Her dosya tek hata ve olduğu gibi iletilebilir (`BUG-001-<kısa-ad>.md`).

| No | Başlık | Önem | Kaynak | Durum |
|---|---|---|---|---|
| [BUG-001](BUG-001-username-limit-message-150.md) | Kullanıcı adı 50 karakterle sınırlı ama uyarı "en fazla 150 karakter" diyor | Düşük | Cihaz (emülatör) ve otomatik test | Açık |
| [BUG-002](BUG-002-password-toggle-label-english.md) | Şifre göster/gizle düğmesinin etiketi Türkçe arayüzde İngilizce | Düşük | Cihaz (emülatör) ve kod | Açık |
| [BUG-003](BUG-003-android-signin-freezes-without-onesignal.md) | Android'de OneSignal anahtarı olmayan pakette girişten sonra uygulama açılış ekranında donuyor | Orta | Cihaz (emülatör) ve kod | Açık |

**Kaynak:** Cihaz (telefonda ya da simülatörde görüldü), Kod ya da Çeviri dosyası (kaynak kodda doğrulandı, cihazda denenemedi), Sunucu, Yapılandırma, Repo.

**Durum:** Açık · Doğrulanmalı (koddan bulundu, test hesabıyla ya da gerçek cihazda görülmeli) · İletildi · Düzeldi. Linear'a gönderilen kaydın durumu "İletildi" olur ve yanına işin numarası yazılır (`docs/linear.md`). Kaydı başka yoldan ilettiğinde durumunu sen "İletildi", düzeltme gelince "Düzeldi" yap; düzeldiğini doğrulayan testi de yaz.

