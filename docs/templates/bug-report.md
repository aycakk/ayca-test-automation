# Hata kaydı: <neyin, nerede bozulduğu>

<!-- İyi başlık: "Misafir, Talebim bağlantısını açınca boş ekran görüyor". Kötü başlık: "Talebim çalışmıyor". -->

| | |
|---|---|
| Önem | Engelleyici / Yüksek / Orta / Düşük |
| Öncelik | Bu sürümde / Sonraki sürümde / Uygun bir zamanda |
| Paket | <sürüm (build)>, commit `<hash>` |
| Ortam | Test (apiv3) / Canlı (api) |
| Cihaz | Simülatör "MF QA iPhone 17" (iOS 26.4) / <gerçek cihaz ve iOS sürümü> |
| Dil ve hesap | Türkçe; misafir / hasta / hekim / kurum yöneticisi / kurum üyesi |
| Sıklık | Her seferinde / Bazen (x denemede y) / Bir kez görüldü |
| İlgili test | `projects/medifinder/maestro/flows/<dosya>.yaml` ya da `TC-<ALAN>-<no>` |
| Linear | — (kayıt Linear'a gönderilince işin numarası buraya yazılır; bkz. `docs/linear.md`) |

## Adımlar

1. 
2. 
3. 

## Beklenen

<!-- Beklentinin kaynağını da yaz: tasarım, uygulamanın başka bir ekranı, bir kural ya da önceki sürüm. -->

## Gerçekleşen

## Kanıt

- Ekran görüntüsü ya da video:
- Rapor: `reports/<çalıştırma>/report.html` (adımlar ve ekran görüntüleri)
- API yanıtı ya da konsol satırı (varsa):

## Notlar

<!-- Koddan bulunduysa dosya ve satır; ilk ne zaman görüldüğü; başka ekranlarda da olup olmadığı. -->

---

## Nasıl doldurulur

### Önem ve öncelik

Önem hatanın kullanıcıya etkisidir, öncelik ne zaman düzeltileceğidir. Önemi test eden yazar, önceliğe ekip birlikte karar verir. Düşük önemli bir yazım hatası ana sayfadaysa yüksek öncelikli olabilir.

| Önem | Ne zaman | Örnek |
|---|---|---|
| Engelleyici | Yayın durur: çökme, veri kaybı, giriş ya da ödeme çalışmıyor, güvenlik açığı | Uygulama açılışta çöküyor |
| Yüksek | Önemli bir akış çalışmıyor ya da yanlış sonuç veriyor, kullanıcının başka yolu yok | Reddedilen talep "Tamamlandı" görünüyor |
| Orta | Akış çalışıyor ama bozuk ya da yanıltıcı, başka bir yolu var | Hata bildirimi sonraki ekranda da kalıyor |
| Düşük | Görsel ya da metin kusuru, işlevi etkilemiyor | Almancada "Sie" ile "dich" karışık |

### İyi bir hata kaydı

- Bir kayıt, bir hata.
- Adımlar, uygulamayı hiç bilmeyen biri tekrarlayabilecek kadar açık. Test verisini de yaz: hangi hesap, hangi gönderi, hangi arama.
- Önce bir kez daha dene: her seferinde mi oluyor, bazen mi? Bir kez görüldüyse bunu açıkça yaz.
- Kanıt ekle: ekran görüntüsü, kısa video, panelde "Klasörü aç" ile çıkan dosyalar.
- Kayıtta kişi adı geçmez; kayıt hatayı anlatır, kimin yaptığını değil.
- Gizli bilgi geçmez: şifre, token ve `.env` değerleri kayda girmez.

Panelde kalan bir testin kartındaki "Hata kaydını kopyala" düğmesi bu şablonu o testin bilgileriyle doldurur; önemi, sıklığı ve adımları gözden geçirip yapıştırman yeterli.
