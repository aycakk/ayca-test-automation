# Hesap ve ayarlar

Kimlik öneki: `TC-SER` (Linear SER task'ının numarası ve senaryo sırası). Kapsam: Hesap bilgileri ve doğrulama durumu.

Senaryolar `~/sw/test_cases/sevenwright/` altındaki YAML case'lerinden çevrildi (12 Kasım 2026, uygulama 0.1.33 (27) + OTA). Seçiciler (`id:`) mobil kaynak koddan (`7wright-mobile`, `85a1857`) alındı; cihazda tek tek doğrulanmadı. Kanıtlar (`Kanıt:`) `~/sw` altındaki test klasörlerinde kalır.

**Ortam:** 7W'nin tek sunucusu `apiv3.sevenwright.com`, uygulamanın canlı (production) ortamıdır. Veri yazan adımlar yalnız test hesaplarıyla ve tester onayıyla yapılır.

### TC-SER-778-01 · Hesap onay durumu uygulama yeniden başlatılmadan güncellenir

- **Linear:** `SER-778`
- **Modül:** Hesap / Doğrulama durumu
- **Rol:** uzman; yönetici (panel)
- **Platform:** android
- **Otomasyon:** Yazılabilir: kısmen otomatikleşir; yalnız okur. Admin adımı API ile yapılmalı
- **Son koşu:** 2026-11-12 ·  · engelli · Admin onayı olmadığı için koşulmadı.

**Adımlar**
1. uzman: Uygulama açıkken panel/doğrulama ekranında bekle
2. yönetici (panel): Kimliği onayla
3. uzman: Ekranı izle (yeniden başlatma yok)
4. uzman: Uygulamayı arka plana al, öne getir
5. uzman: Gerekirse aşağı çekip yenile

**Beklenen sonuç**
- 1: Onay bekliyor görünür
- 2: -
- 3: Adım durumu canlı güncellenir (soket)
- 4: Güncel durum görünür
- 5: Güncel durum görünür
