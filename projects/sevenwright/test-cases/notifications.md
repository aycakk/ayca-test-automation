# Bildirimler

Kimlik öneki: `TC-SER` (Linear SER task'ının numarası ve senaryo sırası). Kapsam: Bildirimler ve hesap onayı.

Senaryolar `~/sw/test_cases/sevenwright/` altındaki YAML case'lerinden çevrildi (12 Kasım 2026, uygulama 0.1.33 (27) + OTA). Seçiciler (`id:`) mobil kaynak koddan (`7wright-mobile`, `85a1857`) alındı; cihazda tek tek doğrulanmadı. Kanıtlar (`Kanıt:`) `~/sw` altındaki test klasörlerinde kalır.

**Ortam:** 7W'nin tek sunucusu `apiv3.sevenwright.com`, uygulamanın canlı (production) ortamıdır. Veri yazan adımlar yalnız test hesaplarıyla ve tester onayıyla yapılır.

### TC-SER-779-01 · Hesap onaylandığında push bildirim ve e-posta gönderilir

- **Linear:** `SER-779`
- **Modül:** Bildirimler / Hesap onayı
- **Rol:** uzman; yönetici (panel)
- **Platform:** android
- **Ön koşul ve test verisi:** Uygulama bildirim izni açık Uzman hesabının e-postasına erişim var
- **Otomasyon:** Engelli. Engel: onay gerekli (canlı sunucuda veri yazar). Not: Admin adımı API ile yapılmalı Push doğrulaması: adb shell dumpsys notification --noredact | grep -A40 pkg=com.sevenwright.app
- **Son koşu:** 2026-11-12 ·  · engelli · Admin onayı olmadığı için koşulmadı.

**Adımlar**
1. uzman: Profili oluştur ve doğrulamaya gönder
2. yönetici (panel): Hesabı/kimliği onayla
3. uzman: Bildirim panelini kontrol et (adb dumpsys notification)
4. uzman: E-posta kutusu (spam dahil)
5. uzman: Bildirime dokun

**Beklenen sonuç**
- 1: Onay bekliyor
- 2: -
- 3: 'Hesabın onaylandı!' / 'Artık profilini yayına alıp iş almaya başlayabilirsin.'
- 4: Onay e-postası var
- 5: Profil/panel ekranı açılır
