# Geliştirici ekibine: erişilebilirlik ve testID isteği

Bu belge, iOS otomasyon testlerini kalıcı ve dilden bağımsız hâle getirmek için uygulamada yapılması gereken küçük değişiklikleri listeler. Değişiklikler kullanıcıya görünmez; ilk madde ise aynı zamanda gerçek bir erişilebilirlik hatasını düzeltir.

## 1. Öncelikli: alttan açılan pencerelerin içeriği erişilebilir değil

**Ne oluyor:** `@gorhom/bottom-sheet` (5.2.9) varsayılan olarak `accessible={true}` ve `accessibilityLabel="Bottom Sheet"` ile geliyor. iOS'ta erişilebilir bir kapsayıcı, içindeki her şeyi tek bir öğeye dönüştürür. Uygulamada bu ayar hiçbir yerde değiştirilmemiş (55 dosyada sheet kullanılıyor).

**Sonucu:**
- VoiceOver kullanan bir kişi giriş penceresine, "Ücretsiz teklif al" formuna ve acil durum (112) penceresine ulaşamıyor; ekran okuyucu yalnızca "Bottom Sheet" diyor.
- Test araçları (Maestro/XCUITest) da pencerenin içini göremiyor. Bu yüzden testlerimiz şimdilik yalnızca "pencere açıldı" kontrolü yapabiliyor.

**Kanıt:** 2026-10-27'de simülatörde misafir olarak "Sen" sekmesine dokunulduğunda erişilebilirlik ağacında yalnızca şu öğeler var: `Bottom sheet backdrop`, `Bottom sheet handle`, `Bottom Sheet`. Pencerede görünen başlık, e-posta ve şifre alanları ile Apple ve Google düğmeleri ağaçta yok.

**Önerilen düzeltme:** `BottomSheet` ve `BottomSheetModal` kullanımlarına `accessible={false}` vermek; en kolayı ortak bir sarmalayıcı bileşende tek seferde yapmak.

## 2. Topluluk: etiketsiz düğme ve tek parça kartlar

**Ne oluyor (simülatör, test sunucusu, 2026-10-27):**
- Topluluk başlığındaki "+" (gönderi oluştur) düğmesinin erişilebilirlik etiketi yok. Ekran okuyucu onu adsız okur; testler ona ancak ekrandaki konumuyla dokunabiliyor.
- Akıştaki her kart tek bir erişilebilir öğe: yazar, tarih, tür, başlık, metin ve sayılar tek bir etikette birleşiyor. Kartın içindeki beğeni, yorum, kaydet ve "…" düğmelerine VoiceOver ile ayrı ayrı ulaşılamıyor; test araçları da bunlara dokunamıyor.
- "Öncesi & Sonrası" filtresindeki iki fotoğraflı (kaydırmalı) kart erişilebilirlik ağacında hiç yer almıyor; hemen altındaki tek fotoğraflı kart yer alıyor. Ekran okuyucu bu kartı atlıyor.

**Önerilen düzeltme:** "+" düğmesine `accessibilityLabel` ("Gönderi oluştur") ve `testID="community.create"`; kartın kapsayıcısına `accessible={false}`, içteki düğmelere `accessibilityRole="button"` ve birer etiket.

### Ayarlar, geri ve gönder düğmeleri; çıkış ve mesaj silme pencereleri (2026-10-27, BUG-026)

- Sen başlığındaki dişli (Ayarlar) ve "Hesap bilgileri", "Bilgilerim", "Yeni mesaj gönder", sohbet gibi ekranların geri okları adsız. Testler bunlara ekrandaki konumuyla dokunuyor.
- Sohbetin gönder düğmesi adsız; test mesajı klavyenin "Gönder" tuşuyla gönderiyor.
- "Çıkış yap" ve "Mesajı Sil" pencereleri tek birer erişilebilir öğe; "Vazgeç" / "Çıkış yap" ve "İptal" / "Sil" ayrı seçilemiyor, testler konumla dokunuyor.

**Önerilen düzeltme:** dişliye `accessibilityLabel="Ayarlar"` ve `testID="you.settings"`, geri düğmelerine `accessibilityLabel="Geri"`, gönder düğmesine `accessibilityLabel="Gönder"` ve `testID="chat.send"`; pencerelerin kapsayıcısına `accessible={false}`, düğmelerine birer `testID` (`signout.confirm`, `signout.cancel`, `chat.delete.confirm`, `chat.delete.cancel`).

## 3. Ortak bileşenlere testID desteği

`Button`, `TextField`, `PasswordInput` ve `PressableCard` dokunma ve girdi prop'larını alt bileşene zaten iletiyor; `testID`'yi de iletmeleri tek satırlık iş.

`SearchBar`, `Chip`, `OptionCard` ve alt sekme düğmesi (`TabNavIconButton`) `testID` iletmiyor; önce bu bileşenlere `testID` prop'u eklenmeli.

## 4. İsim düzeni

`<ekran>.<öğe>` biçiminde, İngilizce, küçük harf, çevrilmeyen sabit adlar. Örnekler: `tab.inbox`, `signin.email`, `search.result-card`.

Liste öğelerinde sıra numarası yerine kimlik kullanılabilir (ör. `search.result-card.<id>`); testler genelde ilk öğeyi seçer.

## 5. Öncelik sırası ve önerilen adlar

| Öncelik | Akış | Öğeler ve önerilen testID |
|---|---|---|
| 1 | Alt sekmeler | `tab.home`, `tab.explore`, `tab.community`, `tab.inbox`, `tab.profile` |
| 2 | Karşılama ve giriş | `welcome.signin`, `welcome.guest`, `signin.tab-signin`, `signin.tab-register`, `signin.email`, `signin.password`, `signin.submit`, `signin.forgot-password`, `signin.apple`, `signin.google` |
| 3 | Kayıt | `register.email`, `otp.code`, `otp.continue`, `otp.resend`, `profile-create.first-name`, `profile-create.last-name`, `profile-create.username`, `profile-create.password`, `profile-create.terms`, `profile-create.submit` |
| 4 | Arama | `home.search`, `search.input`, `search.tab-practitioners`, `search.tab-providers`, `search.result-count`, `search.result-card.<id>`, `search.filter-country`, `search.filter-services`, `search.filter-role` |
| 5 | Profil | `profile.consultation`, `profile.contact`, `profile.follow`, `profile.message`, `profile.more`, `profile.bookmark`, `profile.tab-overview`, `profile.tab-about` |
| 6 | Mesajlaşma | `inbox.tab-messages`, `inbox.tab-notifications`, `inbox.thread.<id>`, `chat.input`, `chat.send`, `chat.attach` |
| 7 | Teklif al | `quote.close`, `quote.step`, `quote.category.<slug>`, `quote.next`, `quote.back`, `quote.phone`, `quote.kvkk`, `quote.submit` |
| 8 | Acil durum | `emergency.call-112`, `emergency.nearest-hospital`, `emergency.nearest-pharmacy` |
| 9 | Ödeme | `plan.card.<plan>`, `plan.interval-toggle`, `order-summary.pay`, `checkout.close`, `payment-result.cta` |
| 10 | Topluluk | `community.create`, `community.segment-feed`, `community.segment-reels`, `community.filter.<key>`, `community.sort`, `community.post-card.<id>`, `post.like`, `post.comment`, `post.bookmark`, `post.more`, `comments.input`, `comments.send` |

Dosya yolları ve eksik öğelerin tam listesi: test projesindeki `docs/app-map.md`, bölüm 9.
