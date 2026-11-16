# Lead, giriş, kayıt, klinik kaydı: alan kuralları ve edge case listesi

- **Paket:** MF 1.6.7 (256), commit `a93674e7`, test sunucusu (apiv3)
- **Backend:** 53b4a3f0 → f6abe9f4 canlıda (`docs/backend-releases/2026-11-13-53b4a3f0-f6abe9f4.md`)
- **Kaynak:** kodun okunması (13 Kasım 2026) ve telefonda deneme. "Şüpheli" = koddan çıktı, cihazda henüz görülmedi. "Doğrulandı" = telefonda görüldü.
- Ayrıntılı İngilizce notlar: `edge-cases-notes.md` (bu klasör).

## 1. Lead: "Ücretsiz teklif al" (4 adım) ve profilden "Talep Gönder"

| Adım | Alan | Zorunlu mu | Kural / hata metni | Otomatik gelen |
|---|---|---|---|---|
| 1 Kategori | Ana kategori | Evet (tek) | Seçilmeden "Devam →" pasif, metin yok | — |
| 2 Servis | Alt işlemler | Evet (en az 1, üst sınır yok) | Arama eşleşmezse "“x” işlem olarak ekle" (en çok 255 karakter) | Alt işlemi olmayan kategori kendini seçenek olarak getirir |
| 3 Nerede | Yer (yakınım / öne çıkan / ülke-şehir) | Evet (en az 1) | "En az bir yer seç"; ülke başına en çok 5 şehir | "Yakınımda" konum izni verilince işaretli gelir; taslakta saklanır |
| 3 | Ne zaman? | Hayır | — | "En kısa sürede" |
| 3 | Bütçen (USD) | Hayır | — | boş |
| 3 | İsteğini kısaca açıkla | Hayır | en çok 500 karakter, boşluklar kırpılır | — |
| 4 İletişim | Adın / Soyadın | Evet | "Adını yaz." / "Soyadını yaz." (karakter kuralı yok) | Girişliyse hesaptan |
| 4 | Uyruğun | Evet | "Uyruğunu seç." | Girişliyse **ikamet ülkesinden** |
| 4 | Telefon numaran | Evet | "Telefon numaranı yaz."; "Numara eksik görünüyor; haneleri kontrol et." | Ülke kodu **hep Türkiye**; numara gelmez |
| 4 | E-posta adresin | Misafirde evet, girişlide hayır | "E-postanı yaz." / "Geçerli bir e-posta yaz." | Girişliyse hesaptan |
| 4 | "Formu tamamladığımda hesabım da oluşturulsun" | Misafirde görünür | — | İşaretli |
| 4 | KVKK onayı | Evet | "Devam etmek için KVKK ve gizlilik onayını işaretle." | İşaretsiz |

Profildeki "Talep Gönder" formu farklı kurallara sahip: "Ad soyad" tek alan, en az iki kelime ve yalnız harf; e-posta misafirde de girişlide de zorunlu; telefon ülke kodu yalnız konum izni önceden verilmişse geliyor, Türkiye varsayılanı yok; hesap kutusu yok.

## 2. Giriş

| Alan | Zorunlu mu | Kural / hata metni | Otomatik |
|---|---|---|---|
| E-posta veya kullanıcı adı | Evet | "@" varsa e-posta (yalnız ASCII) → "Lütfen geçerli bir e-posta adresi girin"; yoksa kullanıcı adı 3–50, harf/rakam/._- → "Kullanıcı adı en az 3 karakter olmalıdır." / "…en fazla 150 karakter…" (yanlış, BUG-001) | Hatırlanan e-posta yok; yalnız sistem otomatik doldurması |
| Şifre | Evet | "Şifre zorunludur"; uygulama şifrenin baş ve sonundaki boşlukları **siler**; üst sınır yok | — |
| Şifreni mi unuttun? | — | Hesap alanı salt okunur; geçersiz biçim de sunucuya gider; her durumda "Bağlantı Gönderildi" | — |

Sunucu hatası olduğu gibi gösterilir. Hata metni yoksa her durum (internet yok, zaman aşımı, 5xx, mesajsız 429) "Giriş yapılamadı. Bilgilerinizi kontrol edin." olur. Kilitte bekleme süresi (Retry-After) okunmuyor.

## 3. Kayıt

| Adım | Alan | Zorunlu mu | Kural / hata metni | Otomatik |
|---|---|---|---|---|
| Kayıt Ol sekmesi | E-posta adresiniz | Evet | Kayıtlıysa "Bu e-posta zaten kayıtlı. Giriş yapabilirsiniz."; "@" yoksa **kullanıcı adı hataları** çıkıyor | — |
| Kod | 6 haneli kod | Evet | "Geçersiz kod" yalnız İngilizce sunucu metninde; tekrar gönderme 120 sn'ye kadar | — |
| Sizi biraz tanıyalım | E-posta | Kilitli | — | Önceki adımdan |
| | Ad / Soyad | Evet | "Ad zorunludur" / "Soyad zorunludur" / "Lütfen geçerli bir ad girin."; en çok 100, en az sınırı yok | Google/Apple'dan |
| | Kullanıcı adı | Evet | 3–50, küçük harf/rakam/._-; "Bu kullanıcı adı zaten alınmış." | **Addan üretilir** (Türkçe harfler ASCII'ye), olmazsa e-postanın başından |
| | Şifre / Şifreyi onayla | Evet (e-posta yolunda) | En az 8; "Şifreler eşleşmiyor."; ipucu "8-32, harf, rakam, özel karakter" diyor ama `12345678` ve 33+ kabul ediliyor | — |
| | Ülke / Şehir | Evet / şehir listesi varsa evet | "Lütfen ülke seçin." / "Lütfen şehir seçin." | **Konum izni önceden verilmişse GPS'ten**; IP'den gelmez |
| | Koşullar onayı | Evet | "Devam etmek için kullanım koşullarını ve gizlilik politikasını kabul edin." | İşaretsiz |
| | Fotoğraf | Hayır | yükleme hatası yalnız bildirim | — |

## 4. Klinik kaydı ("Profil ekle" / "Sayfa ekle")

| Adım | Alan | Zorunlu mu | Kural / hata metni | Otomatik |
|---|---|---|---|---|
| Sayfanı bulalım | Profil/Kurum adı (arama) | — | 2+ karakterde arama, **en çok 10 sonuç, sayfa yok** | — |
| Tür | Bağımsız hekim / Klinik / Hastane / Eczane / Laboratuvar / Veteriner / Güzellik merkezi | Evet | Hekim profili varsa "Zaten bağımsız hekim profiliniz var." | — |
| Sayfanın temel bilgileri | Kurum adı | Evet | en çok 120 | **Aramada yazılan ad taşınmıyor** |
| | Sayfa künyesi | Evet | 3–50, küçük harf/rakam/._-; "Bu künye zaten alınmış." | — |
| | Ülke / Şehir | Evet / şehir listesi varsa evet | — | Boş (hesaptan gelmez) |
| | Web sitesi | Hayır | "Geçerli bir web sitesi adresi girin." | — |
| Hizmetler | Birincil kategori | Evet (türün kategorisi varsa) | — | — |
| | İkincil kategoriler | Kalan kategori varsa **evet** (başlık "ekleyebilirsin" dese de), en çok 5 | "En fazla 5 ikincil kategori seçebilirsiniz." | — |
| | Sunduğunuz hizmetler | Hayır, üst sınır yok | **Bütün hizmetler** listeleniyor, kategori dışı uyarısı yok; tek serbest metin | Kategoriye göre öneri çipleri |
| Yetki | Kurumsal e-posta | Evet | "Kurumsal e-posta adresini gir." | Boş |
| | Belge | Evet | en çok 20 MB; "Desteklenmeyen dosya türü…" | — |
| Gönder | E-posta kodu | Evet | 6 hane, kodu tester girer | — |

"Devam et" (temel bilgiler) kişisel hesabın konumunu ve web sitesini değiştiriyor (BUG-006, hâlâ var). Ekranda telefon/e-posta/adres alanı yok; ancak aynı oturumda telefonla kayıt olunduysa kişisel telefon kurum telefonu olarak gidebilir (şüpheli).

## 5. Edge case listesi (öncelik sırasıyla)

| # | Akış | Durum | Ne denenir | Beklenen | Şüphe |
|---|---|---|---|---|---|
| K1 | Kayıt | **Doğrulandı (BUG-021)** | Kayıt Ol sekmesine "ab" ya da 52 karakter (@'siz) | E-posta hatası | "Kullanıcı adı en az 3 karakter…" / "Kullanıcı adı en fazla 150 karakter…" çıkıyor |
| G1 | Giriş | **Doğrulandı (BUG-026)** | Art arda yanlış şifre (var olmayan test e-postasıyla, emülatör) | Kilit ve bekleme süresi Türkçe | 5 denemeden sonra 429; alanın altında ham metin "{'detail': ErrorDetail(string='Çok fazla…')…}". Kilit e-postaya bağlı, süre kademeli artıyor (60 → 116 sn); uygulama geri sayım göstermiyor |
| G2 | Giriş | Denenecek | Ayarlar'da baş/sonda boşluklu şifre koyup aynısıyla giriş | Giriş olur | Uygulama girişte boşlukları sildiği için giriş olmaz |
| G3 | Giriş | **Doğrulandı (BUG-022)** | Google hesap seçicisini kapatmak | Sessizce kapanır | "Google ile giriş tamamlanamadı…" |
| G4 | Giriş | Denendi: çökme yok | "Şifreni mi unuttun?" geçersiz biçimle ("abc@") | Uyarı | "Gönderilen veriler geçersiz."; alan salt okunur, düzeltmek için geri dönmek gerekiyor (küçük) |
| G5 | Giriş | Denenecek | İnternet kapalı giriş | "İnternet yok" | "Bilgilerinizi kontrol edin" (yanıltıcı) |
| L1 | Lead | **Doğrulandı (BUG-023)** | Ülke seçip "Şehir seç"e geçip hiç şehir seçmemek + başka bir yer | Ülke gönderilmez | Ülke bütünüyle gönderiliyor |
| L8 | Lead | **Doğrulandı (BUG-025, engelleyici)** | Hasta yeni talep gönderip "Teklifleri gör"e ya da Konsültasyonlar'daki yeni kartına dokunur | Talep ayrıntısı açılır | "Bir şeyler ters gitti" (ContactCard, ad boş geliyor); listede kart "GT Genel talep" başlığıyla, 3/3 |
| L2 | Lead | Denenecek | Yer seçip geri dönüp kategori değiştirmek | Yerler temizlenir ya da özet doğru | Eski yerler gönderiliyor, özette görünmüyor |
| L3 | Lead | Denenecek | Girişli hasta, e-postayı silip adım değiştirip dönmek | Boş kalır | Geri doluyor |
| L4 | Lead | Doğrulanmalı | Yurt dışı telefon (+49 yapıştır) | Ülke kodu anlaşılır ya da uyarı | adb ile "+4915112345678" yazınca alan biçimlenmeden "4915112" kaldı ve gönderimde uyarı çıkmadı; "53212" doğru uyarıyı aldı. Gerçek yapıştırmayla tester denemeli |
| L5 | Lead | Denenecek | Gönderirken pencereyi aşağı çekmek | Sonuç gösterilir / Talebim'de görünür | Sonuç kayboluyor, taslak siliniyor |
| L6 | Lead | Denenecek | Soyadı boş (sunucu artık kabul ediyor) | — | Uygulama hâlâ zorunlu tutuyor (bilgi) |
| L7 | Lead | Denenecek | Uygulama İngilizce/Arapça, serbest metin işlem | Arama ve ekleme çipi çalışır | Latin dışı harflerde hiçbir şey olmuyor |
| R2 | Kayıt | **Doğrulandı (BUG-028)** | Kullanıcı adında büyük "İ" | Kabul / dönüştürme | Alan "ilkqa1113" gösteriyor ama metin "i̇" (i + U+0307) ile başlıyor; gönderimde "Yalnızca küçük harf…" hatası |
| R3 | Kayıt | Sonuç bekleniyor | Kodu "555 555" diye yapıştırmak | 123456 | Kodu tester girdi; boşluklu yapıştırma sonucu bildirilmedi |
| R4 | Kayıt | Denenecek | Misafir talebiyle hesap açılmış e-postayla "Kayıt Ol" | Şifre belirleme yolu | "Zaten kayıtlı" + şifresiz hesapla çıkmaz yol |
| C1 | Klinik | **Doğrulandı (BUG-024)** | Web sitesine "abc" | Hata metni | Düğme sessizce pasif |
| C2 | Klinik | **Doğrulandı (BUG-028)** | Künyeye "İstanbul" | Dönüştürme ya da açık hata | Alan "istanbul" gösteriyor, metin "i̇stanbul"; "Yalnızca küçük harf…" hatası |
| C3 | Klinik | **Doğrulandı (BUG-024 notu, 2. kez)** | Aramada yazılan ad | "Kurum adı"na taşınır | Boş geliyor (yeni hesapla, emülatörde de) |
| C4 | Klinik | Denenecek | Geri dönüp ilerlemek (hizmetler, belge) | Seçimler korunur | Hepsi siliniyor |
| C5 | Klinik | Kısmen denendi | "Klinik / poliklinik" ve "Veteriner" kartlarının kategorileri | Doğru tür | Veteriner seçilince sonraki adımda "Veteriner" rozeti doğru; kategori listesi "Devam et" (BUG-006) yüzünden görülmedi |
| C6 | Klinik | Denenecek | Belgeye .doc / .webm / büyük foto | Yalnız PDF/JPG/PNG | Diğerleri de kabul ediliyor |

Gönderim gerektirenler (yeni başvuru, gerçek talep, kilit testi, e-posta kodu) her biri ayrı onayla ve yalnız test hesaplarıyla yapılır.

## 6. Ek gözlemler (13 Kasım, telefon)

- **Arama son harf:** aramada yazıp hemen Enter'a basınca sorgu son harfi olmadan gidiyor ("dis" → sonuç kutusunda "di"). Maestro koşularında görüldü; elle hızlı yazıp Enter ile doğrulanmalı (doğrulanmalı).
- **Seçim penceresi + otomasyon:** pencere açılırken (animasyon sürerken) satıra dokunan Maestro başka bir satırı seçebiliyor (Türkiye yerine Almanya/ABD). Uygulama hatası değil; akışlara animasyon beklemesi eklenmeli (`roles/page-application-services.yaml`).
- **BUG-023 sunucu etkisi (kısmi):** İzmir + şehirsiz Türkiye ile gönderilen talebin sonucu ve özeti yalnız "Türkiye" gösteriyor; İzmir kayboluyor. Kayıtlı hedefler yönetim panelinden doğrulanacak.
- **BUG-027 (konum penceresi döngüsü):** Google "Konum Doğruluğu" kapalıyken pencere her "Hayır"dan sonra 4 sn içinde geri geliyor (5/5); emülatör yeniden açıldıktan sonra kayda devam edilemedi.
- **Kayıt (emülatör, 13:10):** yeni test hesabı `ilkqa1113` tamamlandı. Form uzun açık kalınca e-posta doğrulaması süresi doluyor ve "Kaydı Tamamla"da kod yeniden isteniyor; kod girilince kayıt kendiliğinden tamamlanıyor (tasarım gereği). Yarım bırakılan kayıt hesap oluşturmuyor (aynı e-postayla yeniden "Hesap oluştur" kod ekranına gidiyor).
- Videolar ve görüntüler: `reports/manual/2026-11-13-edge/phone/` (E02 videosunda kişisel Google hesapları görünür).
