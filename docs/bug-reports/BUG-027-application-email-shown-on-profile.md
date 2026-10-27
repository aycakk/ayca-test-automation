# BUG-027: Başvuruda "yayımlanmaz" denen kurumsal e-posta, onaylı hekim sayfasının "İletişim" penceresinde görünüyor

| | |
|---|---|
| Önem | Yüksek |
| Öncelik | Bu sürümde |
| Paket | 1.6.5 (19), commit `9992edf8` |
| Ortam | Test (apiv3) |
| Cihaz | Simülatör "MF QA iPhone 17" (iOS 26.3) |
| Dil ve hesap | Türkçe; onaylı hekim sayfası (test hesabı), sayfaya hasta test hesabıyla ve misafir olarak bakıldı |
| Sıklık | Her seferinde |
| İlgili test | `TC-ROL-010` (hekim başvurusu), `TC-MESAJ-001` adım 1 |

## Adımlar

1. Bir hesapla Sen > "Profesyonel sayfa ekle" ile hekim başvurusunu doldur. "Sayfayı yönetme yetkini doğrula" adımındaki metni oku: "Kurumsal e-posta ve belgeler yalnızca doğrulama ekibi tarafından görüntülenir ve profesyonel sayfanda yayımlanmaz." "Kurumsal e-posta adresiniz" alanına adresi yaz, başvuruyu gönder.
2. Başvuru onaylandıktan sonra başka bir hesapla hekimin profilini aç (`medifinder://users/<hekimin kullanıcı adı>` ya da aramadan).
3. "İletişim"e dokun.

## Beklenen

Başvurudaki kurumsal e-posta sayfada görünmez; başvuru ekranı bunun sözünü veriyor. "İletişim" penceresinde yalnızca hekimin sayfası için kendisinin eklediği iletişim kanalları olur.

## Gerçekleşen

Pencerede "E-posta gönder" satırı var. Giriş yapmış bir kullanıcıya (hasta test hesabı) altında e-posta adresi açıkça yazıyor; misafire aynı adres yıldızlarla maskeli gösteriliyor. Bizim başvurumuzda kurumsal e-posta olarak hesabın e-postası yazılmıştı; görünen adres bu.

## Kanıt

- Ekran görüntüleri (yerel): `reports/manual/2026-10-27-messaging/2-iletisim-penceresi-eposta-gorunuyor.png` (hasta hesabıyla; adres okunuyor, ekiple paylaşmadan önce üstünü kapat), `21-misafir-iletisim-penceresi.png` (misafir; adres maskeli)
- Kod: `src/app/screens/auth/UploadFileScreen.tsx` kurumsal e-postayı taslağa `contactEmail` olarak yazıyor. `src/app/screens/auth/hooks/useRegistrationApplicationSubmit.ts` onu hekim başvurusunda `contact_email`, kurum başvurusunda `email` alanıyla gönderiyor; alan boşsa hesabın e-postası gidiyor. `src/app/screens/profile/profile-details/components/ContactModal.tsx` sayfanın `emails` listesindeki her adresi bir "E-posta gönder" satırı yapıyor ve adresi alt satıra yazıyor.

## Notlar

- Kişisel veri: kullanıcıya "yayımlanmaz" denen bir adres, herkese açık sayfada. Hekimler kurumsal adres olarak çoğu zaman kendi adreslerini yazar.
- Misafire adres maskeli geliyor. Uygulama kodunda maske yok (`ContactModal.tsx` sunucunun verdiği adresi yazıyor), yani maskeyi sunucu uyguluyor: adresin hassas olduğu biliniyor, ama giriş yapmış her kullanıcıya açık veriliyor. Kayıt herkese açık olduğu için adres pratikte herkese açık.
- Bizim başvurumuzda kurumsal e-posta ile hesabın e-postası aynıydı. Adresin başvurudan mı, hesaptan mı geldiğini ayırmak için ekip farklı bir kurumsal e-postayla başvurup sayfaya bakmalı. Sonuç ne olursa olsun, kullanıcı yayımlamayı seçmediği bir adresi sayfasında görüyor.
- Kurum başvurusu da aynı adresi `email` alanıyla gönderiyor; onaylı kurum sayfasının "İletişim" penceresi de kontrol edilmeli.
- Düzeltme için iki yol var: doğrulama e-postası ayrı bir alanla gönderilir ve sayfaya yazılmaz, ya da ekran adresin sayfada görüneceğini söyler ve kullanıcıya sorar.
