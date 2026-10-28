# "Ücretsiz teklif al", Talebim ve konsültasyon talepleri

Kimlik öneki: `TC-TEKLIF`. Ana Sayfa'daki "Ücretsiz teklif al" formu (misafir ve girişli), sonuç ve bütçe, form taslağı, KVKK bağlantıları, teklif → hesap → giriş bağlantısı → Talebim zinciri, Talebim'de klinik seçimi, profilden ve arama sonuçlarından açılan konsültasyon formu (`GeneralConsultation`), hastanın konsültasyon listesi ve iptal. Kurum tarafı (onay, ret, lead): `lead-pool.md`. Okuma kuralları: `README.md`.

**Ortak ön koşullar**
- Test ortamı (apiv3). Teklif formu gerçek bir talep, "hesap açma" kutusu işaretliyse gerçek bir hesap oluşturur; canlıda asla gönderilmez.
- Her gönderimde yeni bir e-posta adresi (ekibin test posta kutusunun takma adı) ve telefon olarak ekibin kendi numarası: sunucu giriş bilgisini e-postayla ve WhatsApp'la gönderiyor.
- Form alttan açılan bir pencerededir (`QuoteSheetHost`); içeriği Maestro'ya kapalı (erişilebilirlik düzeltmesi). `quote/quote-sheet.yaml` yalnız açıldığını kontrol eder.
- Form taslağı cihazda saklanır (`quote-sheet-draft`): başarıda ve çıkışta silinir. Senaryo başında temiz durum gerekiyorsa uygulamayı silip kur.
- Telefon alanı seçili ülkeye göre doğrulanır (Türkiye için `532 123 45 67` geçerli, `532 123` geçersiz).

**Formun adımları:** "Adım 1 / 4" Kategori → "Adım 2 / 4" Servis → "Adım 3 / 4" Nerede ve "Ne zaman?" → "Adım 4 / 4" İletişim → "Tamamlandı" (sonuç ve bütçe).

## Senaryo listesi

| Kimlik | Başlık | Öncelik | Otomasyon |
|---|---|---|---|
| TC-TEKLIF-001 | Misafir teklif formu, hesap açma işaretli | P0 | kısmen otomatik; engel: erişilebilirlik düzeltmesi, onay gerekli, e-posta kodu |
| TC-TEKLIF-002 | Teklif → hesap → giriş bağlantısı → Talebim | P0 | engelli: e-posta kodu, erişilebilirlik düzeltmesi, onay gerekli |
| TC-TEKLIF-003 | İletişim adımı doğrulamaları | P1 | engelli: erişilebilirlik düzeltmesi |
| TC-TEKLIF-004 | Yer seçiminin sınırları | P1 | engelli: erişilebilirlik düzeltmesi |
| TC-TEKLIF-005 | Servis adımı ve serbest metin | P2 | engelli: erişilebilirlik düzeltmesi |
| TC-TEKLIF-006 | Form taslağı | P1 | engelli: erişilebilirlik düzeltmesi, onay gerekli |
| TC-TEKLIF-007 | Girişli teklif formu ve bütçe | P0 | engelli: erişilebilirlik düzeltmesi, onay gerekli |
| TC-TEKLIF-008 | Ön dolum davranışı | P2 | engelli: erişilebilirlik düzeltmesi |
| TC-TEKLIF-009 | Hekim ya da kurum kimliğiyle teklif | P2 | engelli: erişilebilirlik düzeltmesi, onay gerekli |
| TC-TEKLIF-010 | "Yakınımda" ve konum izni | P1 | engelli: erişilebilirlik düzeltmesi |
| TC-TEKLIF-011 | KVKK ve gizlilik bağlantıları | P1 | engelli: erişilebilirlik düzeltmesi |
| TC-TEKLIF-012 | Gönderim hataları | P1 | engelli: erişilebilirlik düzeltmesi, onay gerekli, test verisi |
| TC-TEKLIF-013 | "Teklif nasıl çalışır?" rehberi | P2 | engelli: erişilebilirlik düzeltmesi |
| TC-TEKLIF-014 | Talebim: teklifler ve klinik seçimi | P0 | engelli: test verisi, erişilebilirlik düzeltmesi, onay gerekli |
| TC-TEKLIF-015 | Talebim: yarış, yetki ve boş durumlar | P1 | kısmen otomatik; engel: gerçek cihaz, test verisi |
| TC-TEKLIF-016 | Talebim durum metinleri | P2 | engelli: test verisi |
| TC-TEKLIF-017 | Profilden konsültasyon talebi | P0 | engelli: erişilebilirlik düzeltmesi, onay gerekli |
| TC-TEKLIF-018 | Arama sonuçlarından genel talep ve doğrulamalar | P1 | engelli: erişilebilirlik düzeltmesi, onay gerekli |
| TC-TEKLIF-019 | Misafirin korumasız konsültasyon girişleri | P1 | yazılabilir |
| TC-TEKLIF-020 | Hastanın konsültasyon listesi ve iptal | P1 | kısmen otomatik; engel: onay gerekli, erişilebilirlik düzeltmesi |

---

### TC-TEKLIF-001 · Misafir teklif formu, hesap açma işaretli

- **Sürüm:** 1.6.4 (11) ve sonrası (`34971c65`): "Ücretsiz teklif al" formu bu sürümde geldi.
- **Öncelik:** P0 · **Rol:** Misafir · **İlgili risk:** #14
- **Ön koşul ve test verisi:** Temiz kurulum → "Misafir olarak devam et"; konum izni verilmemiş; yeni e-posta; ekibin telefon numarası.
- **Teknik:** Durum geçişi: adım 1 → 2 → 3 → 4 → sonuç.
- **Otomasyon:** Kısmen: `maestro/flows/quote/quote-sheet.yaml` formun açıldığını kontrol eder (1). Engel: erişilebilirlik düzeltmesi (2–7: form pencere içinde); onay gerekli (5: talep kliniklere gider ve hesap açar); e-posta kodu (8: giriş bağlantısı e-postaya ve WhatsApp'a gelir).

**Adımlar**
1. Ana Sayfa'da "Teklif al" bölümündeki "Ücretsiz teklif al"a dokun.
2. "Ne için teklif istiyorsun?": bir kategori kartına dokun.
3. "{{category}} · hangi işlemler?": iki işlem seç → "Devam → · 2 seçildi".
4. "Tedaviyi nerede olmak istersin?": öne çıkan bir yer ya da "Başka bir ülke" ile bir ülke seç; "Ne zaman?"da "1–3 ay" → "Devam →".
5. "Teklifler nereye gelsin?": "Teklif özetin"i oku; "Adın", "Soyadın", "Uyruğun", "Telefon numaran", "E-posta" ve not; "Formu tamamladığımda hesabım da oluşturulsun"u işaretli bırak; KVKK kutusunu işaretle → "Teklifleri başlat →".
6. Sonuç ekranını oku; bütçe çipleri görünüyorsa "2.500–7.500 $"ı seç → "Tamam".
7. Ana Sayfa'da "Ücretsiz teklif al"ı yeniden aç.
8. E-posta kutusunu ve WhatsApp'ı kontrol et.

**Beklenen sonuç**
- 1: Başlık "Ücretsiz teklif al", "Adım 1 / 4"; rozet "Ücretsiz · 1 dk"; en çok 8 kategori kartı ve "Tüm alanlar ({{count}})".
- 2: Kart seçilince doğrudan 2. adıma geçilir.
- 3: İşlem seçilmeden "Devam →" pasif.
- 5: Misafirde e-posta "Gerekli", ipucu "Giriş bilgilerin ve tekliflerin buraya gelir."; hesap kutusu varsayılan işaretli; KVKK kutusu işaretsiz gelir. Özet satırları "Servis", "Yer", "Zaman"; "Düzenle" 2. adıma döner.
- 6: Başlık "Tamamlandı"; "Talebin {{count}} doğrulanmış doktor ve kliniğe iletildi" (sayı gelmezse "Talebin doğrulanmış doktor ve kliniklere iletildi"); özet "… Hepsi lisansı doğrulanmış."; hesap kutusu "Hesabın açıldı · {{phone}} · {{email}}" / "Giriş bilgilerin e-postana ve WhatsApp'ına gitti." (telefon maskeli). Zaman çizelgesi "Şimdi · Talep düştü", "Bugün · İlk teklifler", "48 saat · Tüm teklifler uygulamanda". Bütçe bloğu ("BÜTÇEN VAR MI? …") misafirde yalnız sunucu bütçe anahtarı dönerse görünür; seçince "Bütçe kaydedildi." ve çipler kilitlenir.
- 7: Form "Adım 1 / 4"ten boş başlar (taslak silindi).
- 8: Giriş bağlantısı e-postaya ve WhatsApp'a gelir (TC-TEKLIF-002'de kullanılır). Uygulama misafir modda kalır.

### TC-TEKLIF-002 · Teklif → hesap → giriş bağlantısı → Talebim

- **Sürüm:** 1.6.4 (12) ve sonrası (`176ba1db`): Talebim bu sürümde geldi.
- **Öncelik:** P0 · **Rol:** Misafir → hasta · **İlgili risk:** #14, #2, #9
- **Ön koşul ve test verisi:** TC-TEKLIF-001'de gelen giriş bağlantısı (kullanılmamış); bağlantı yalnız bir kez çalışır. Gerçek cihazda e-postadaki bağlantının uygulamayı açması TC-BILDIRIM-007'de ayrıca denenir.
- **Teknik:** Durum geçişi: misafir → hesap açıldı → giriş bağlantısıyla oturum → Talebim.
- **Otomasyon:** Engelli. Engel: e-posta kodu (1: giriş bağlantısı e-postayla gelir); erişilebilirlik düzeltmesi (önceki halka TC-TEKLIF-001'in formu); onay gerekli (bağlantıyı üreten talep kliniklere gider).

**Adımlar**
1. Aynı cihazda, misafirken e-postadaki giriş bağlantısını aç (simülatörde şema biçimi: `medifinder://login-link/<kod>`).
2. Açılan ekranı izle.
3. Sen sekmesine ve Sağlığım → "Konsültasyonlar"a bak.
4. Uygulamayı kapatıp aç.
5. Sen → ayar simgesi → "Hesap bilgileri"nde e-postaya, kullanıcı adına ve şifre satırına bak.

**Beklenen sonuç**
- 2: "Giriş yapılıyor…" → oturum açılır. Bağlantı Talebim'e yönlendiriyorsa (bağlantının `next` alanı) "Talebim" ekranı: durum "Talep gönderildi" ya da "Teklifler geliyor", "Talep özeti"nde seçilen işlemler, yer ve "Ne zaman"; teklif yoksa "Henüz teklif yok" / "Klinikler genellikle 48 saat içinde yanıt verir. Teklif gelince sana haber vereceğiz."
- Hesabın profili eksikse önce "Profilini tamamla" gelir, Talebim kuyrukta bekler ve sonra açılır (doğrulanmalı).
- 3: Talep listede "Genel talep" olarak görünür (doğrulanmalı: havuz talebi bu listeye düşüyor mu).
- 4: Oturum açık kalır.
- 5: E-posta formdaki adres; kullanıcı adı üretilmiş; şifre satırı yoksa hesap şifresizdir (TC-PROFIL-008 ile şifre oluşturulabilmeli).
- Zincirin herhangi bir halkası koparsa (bağlantı gelmedi, oturum açılmadı, talep görünmüyor) yayını durduran hata olarak kaydet.

### TC-TEKLIF-003 · İletişim adımı doğrulamaları

- **Sürüm:** 1.6.4 (11) ve sonrası (`34971c65`): "Ücretsiz teklif al" formu bu sürümde geldi.
- **Öncelik:** P1 · **Rol:** Misafir; hasta (e-posta satırları için) · **İlgili risk:** #14
- **Ön koşul ve test verisi:** Formun 4. adımı açık; telefon ülkesi Türkiye.
- **Teknik:** Denklik sınıfları (boş, geçersiz, geçerli) ve sınır değer analizi (not 500 karakter).
- **Otomasyon:** Engelli: doğrulamalar istemcide çalışır, gönderilmeden denenir. Engel: erişilebilirlik düzeltmesi (form pencere içinde).

**Adımlar**
Her satırda diğer alanları geçerli bırak ve "Teklifleri başlat →"a dokun.

| # | Alan | Değer | Beklenen |
|---|---|---|---|
| 1 | Adın | boş ya da yalnız boşluk | "Adını yaz." |
| 2 | Soyadın | boş | "Soyadını yaz." |
| 3 | Uyruğun | seçilmedi | "Uyruğunu seç." |
| 4 | Telefon numaran | boş | "Telefon numaranı yaz." |
| 5 | Telefon numaran | `532 123` | Alandan çıkınca "Numara eksik görünüyor; haneleri kontrol et."; alt düğme hemen pasif |
| 6 | Telefon numaran | `532 123 45 67` | Kabul; geçerli numaradan sonra fazla hane yazılamaz |
| 7 | Telefon ülkesi | Almanya + `532 123 45 67` | Geçersiz (5. satırdaki metin) |
| 8 | E-posta (misafir) | boş | "E-postanı yaz." |
| 9 | E-posta | `ali@` | "Geçerli bir e-posta yaz." |
| 10 | E-posta (girişli) | boş | Kabul |
| 11 | KVKK kutusu | işaretsiz | "Devam etmek için KVKK ve gizlilik onayını işaretle." |
| 12 | NOT | 500 karakter | Kabul; 501. karakter yazılamaz (sayaç yok) |

**Beklenen sonuç**
- Her alanda yalnız ilk hata görünür; alan değişince o alanın hatası silinir.
- Telefon zorunlu ama yanında "Gerekli" etiketi yok (olası metin hatası).
- Sheet kapatılıp açılınca istemci hata metinleri ekranda kalıyor (olası hata).

### TC-TEKLIF-004 · Yer seçiminin sınırları

- **Sürüm:** 1.6.4 (11) ve sonrası (`34971c65`): "Ücretsiz teklif al" formu bu sürümde geldi.
- **Öncelik:** P1 · **Rol:** Misafir · **İlgili risk:** #14
- **Ön koşul ve test verisi:** Formun 3. adımı; şehir ya da eyalet listesi olan bir ülke (ör. Türkiye, Almanya; iki seviyeli ülke için ABD).
- **Teknik:** Sınır değer analizi: ülke başına 4, 5 ve 6. yer.
- **Otomasyon:** Engelli. Engel: erişilebilirlik düzeltmesi (form pencere içinde).

**Adımlar**
1. Hiçbir yer seçmeden "Devam →".
2. "Başka bir ülke" → "Ülke seç" → ülke.
3. "Şehir seç" (ya da "Eyalet seç") → sırayla 4 ve 5 yer seç; 6. yere dokunmayı dene.
4. Bir yeri kaldırıp başka bir yer seç → "Bitti".
5. "+ Başka ülke ekle" ile ikinci bir ülke ekle.
6. Yeni bir denemede "Eyalet seç"i açıp hiç yer seçmeden kapat ve "Devam →".

**Beklenen sonuç**
- 1: "En az bir yer seç" / "Yakınını, öne çıkan yerleri ya da başka bir ülkeyi seçebilirsin; birden fazla seçim olur."; adım ilerlemez.
- 2: "Tüm {{country}}" seçili gelir; "Talebin {{country}} içindeki tüm doğrulanmış doktor ve kliniklere iletilir."
- 3: Sayaç "4 / 5 seçildi", sonra "5 / 5 seçildi"; 5. seçimle birlikte "En fazla 5 şehir seçebilirsin. Değiştirmek için birini kaldır." çıkar ve seçilmemiş çipler pasifleşir; 6. çip seçilemez.
- 4: Kaldırınca çipler yeniden açılır.
- 5: Rozet "2 ülke"; ülke sayısında sınır yok.
- 6: Olası hata: rozet ve özet "Tamamı" / "Ülkenin tamamı" diyor ama "Devam →" "En az bir yer seç" hatası veriyor.
- İki seviyeli ülkede eyalet başlığı altında "Tüm {{region}}" ve şehirler; hepsi aynı 5 haktan düşer.

### TC-TEKLIF-005 · Servis adımı ve serbest metin

- **Sürüm:** 1.6.4 (11) ve sonrası (`34971c65`): "Ücretsiz teklif al" formu bu sürümde geldi.
- **Öncelik:** P2 · **Rol:** Misafir · **İlgili risk:** #14
- **Ön koşul ve test verisi:** Formun 2. adımı; 255 ve 256 karakterlik hazır metin.
- **Teknik:** Sınır değer analizi (serbest metin 255 karakter) ve denklik sınıfları (listede olan, olmayan işlem).
- **Otomasyon:** Engelli. Engel: erişilebilirlik düzeltmesi (form pencere içinde).

**Adımlar**
1. "Servis ara · örn. DHI, PRP" alanına listede olmayan bir işlem yaz → "“{{name}}” işlem olarak ekle".
2. Aynı metni büyük harflerle tekrar eklemeyi dene.
3. 255 karakterlik metni yapıştır; sonra 256 karakterlik metni.
4. Seçili bir çipe dokun.
5. Geri dönüp başka bir kategori seç.

**Beklenen sonuç**
- 1: Çip eklenir, "Seçtiklerin ({{count}})" artar; aramada "{{count}} sonuç · seçtiklerin aramadan sonra da korunur" ya da "Listede eşleşen işlem yok."
- 2: İkinci kez eklenmez.
- 3: 255'te ekleme çipi görünür, 256'da görünmez.
- 4: Seçim kalkar.
- 5: Servisler ve serbest metinler silinir; yer ve iletişim korunur.
- Yalnız serbest metinle gönderim mümkün; sunucunun bunu kabul edip etmediğini 4. adıma geçip gönderimle not et (doğrulanmalı).

### TC-TEKLIF-006 · Form taslağı

- **Sürüm:** 1.6.4 (11) ve sonrası (`34971c65`): "Ücretsiz teklif al" formu bu sürümde geldi.
- **Öncelik:** P1 · **Rol:** Misafir; hasta · **İlgili risk:** #14
- **Ön koşul ve test verisi:** Temiz kurulum, misafir.
- **Teknik:** Durum geçişi: taslak yok → var (adım n) → (başarı ya da çıkış) silindi.
- **Otomasyon:** Engelli. Engel: erişilebilirlik düzeltmesi (form pencere içinde); onay gerekli (4: gönderim kliniklere gider).

**Adımlar**
1. Formu 3. adıma kadar doldur, aşağı çekerek kapat; yeniden aç.
2. Uygulamayı tamamen kapatıp aç; formu aç.
3. 4. adımda bilgileri yaz, KVKK'yı işaretle, kapat; uygulamayı yeniden aç, formu aç.
4. Formu gönder, sonuçta "Tamam"; yeniden aç.
5. Misafirken 2. adıma kadar doldur, giriş yap (hasta), formu aç.
6. Girişliyken 2. adıma kadar doldur, çıkış yap, formu aç.

**Beklenen sonuç**
- 1–2: "Adım 3 / 4"ten seçimler korunarak devam edilir. Alt not "Yazdıkların kaydedilir; geri gelirsen kaldığın yerden devam."
- 3: Ad, telefon, e-posta, not ve KVKK işareti korunur.
- 4: "Adım 1 / 4", boş form.
- 5: Taslak silinmez (doğrulanmalı).
- 6: Taslak silinir.

### TC-TEKLIF-007 · Girişli teklif formu ve bütçe

- **Sürüm:** 1.6.4 (11) ve sonrası (`34971c65`): "Ücretsiz teklif al" formu bu sürümde geldi.
- **Öncelik:** P0 · **Rol:** Hasta · **İlgili risk:** #14
- **Ön koşul ve test verisi:** Hasta test hesabı; ad, soyad, e-posta ve konum ülkesi dolu.
- **Teknik:** Durum geçişi (bütçe: seçilmedi → kaydedildi ve kilitli) ve denklik sınıfları (bütçe seçenekleri).
- **Otomasyon:** Engelli. Engel: erişilebilirlik düzeltmesi (form pencere içinde); onay gerekli (talep kliniklere gider).

**Adımlar**
1. Ana Sayfa → "Ücretsiz teklif al" → 1–3. adımlar.
2. 4. adımda alanlara bak; telefonu yaz, KVKK'yı işaretle → "Teklifleri başlat →".
3. Sonuç ekranında "< 2.500 $" çipine dokun, ardından başka bir çipe dokunmayı dene.
4. Yeni bir talepte "Bilmiyorum"a dokun.
5. Sağlığım → "Konsültasyonlar"a ve Ana Sayfa'nın "Senin için" bölümüne bak.

**Beklenen sonuç**
- 2: Ad, soyad, e-posta ve uyruk hesaptan dolu gelir (uyruk hesabın konum ülkesidir); e-posta "isteğe bağlı", ipucu "Giriş bilgilerini e-postana da yollarız; boş geçebilirsin."; hesap açma kutusu görünmez.
- 3: Bütçe bloğu her zaman görünür; ilk seçimde "Bütçe kaydedildi." ve bütün çipler kilitlenir. Sunucu bütçenin zaten kayıtlı olduğunu söylerse çipler kilitlenir ama hiçbiri seçili görünmez (olası hata).
- 4: İstek gitmez, çipler kilitlenir, metin çıkmaz.
- 5: Talep listede görünür (doğrulanmalı); "Senin için"de "Teklifin iletildi" / "Teklifi aç" kartı Konsültasyonlar'ı açar.

### TC-TEKLIF-008 · Ön dolum davranışı

- **Sürüm:** 1.6.4 (11) ve sonrası (`34971c65`): "Ücretsiz teklif al" formu bu sürümde geldi.
- **Öncelik:** P2 · **Rol:** Hasta · **İlgili risk:** #14
- **Ön koşul ve test verisi:** TC-TEKLIF-007'deki hesap.
- **Teknik:** Denklik sınıfları: hesaptan dolan alan elle değiştirildi, elle boşaltıldı.
- **Otomasyon:** Engelli: form gönderilmez. Engel: erişilebilirlik düzeltmesi (form pencere içinde).

**Adımlar**
1. 4. adımda adı değiştir, soyadı tamamen sil.
2. 3. adıma dön, tekrar 4. adıma geç.

**Beklenen sonuç**
- Değiştirilen ad korunur.
- Olası hata: silinen soyad hesaptan yeniden dolduruluyor (ön dolum her girişte boş alanlara yeniden yazıyor). Kullanıcı bilerek boşalttıysa yine dolması hata olarak kaydedilir.

### TC-TEKLIF-009 · Hekim ya da kurum kimliğiyle teklif

- **Sürüm:** 1.6.4 (11) ve sonrası (`34971c65`): "Ücretsiz teklif al" formu bu sürümde geldi.
- **Öncelik:** P2 · **Rol:** Hekim; kurum yöneticisi · **İlgili risk:** #14, #4
- **Ön koşul ve test verisi:** Hekim ve kurum yöneticisi test hesapları.
- **Teknik:** Karar tablosu: aktif kimlik × talebin kimin adına açıldığı.
- **Otomasyon:** Engelli. Engel: erişilebilirlik düzeltmesi (form pencere içinde); onay gerekli (hekim ve kurum kimliğiyle talep gider).

**Adımlar**
1. Hekim kimliğiyle Ana Sayfa'da teklif kartını ara; formu gönder.
2. Kurum kimliğiyle aynısını yap.
3. Talebin hangi kimlikte göründüğüne bak (Sağlığım, kişisel kimlik).

**Beklenen sonuç**
- Kart bu kimliklerde de görünür; istek kimlik bilgisi taşımadan gider, talebin sahibini sunucu belirler. Gözlenen sahibi yaz; ürün sorusu: bu kimliklere kart gösterilmeli mi (sürüm raporu soru 15).

### TC-TEKLIF-010 · "Yakınımda" ve konum izni

- **Sürüm:** 1.6.4 (11) ve sonrası (`34971c65`): "Ücretsiz teklif al" formu bu sürümde geldi.
- **Öncelik:** P1 · **Rol:** Misafir · **İlgili risk:** #14
- **Ön koşul ve test verisi:** Konum izni hiç sorulmamış kurulum; simülatörde konum İstanbul. Ayrı bir koşuda simülatör konumu "None".
- **Teknik:** Durum geçişi: izin bekleniyor → konum aranıyor → bulundu; izin reddedildi; konum bulunamadı.
- **Otomasyon:** Engelli. Engel: erişilebilirlik düzeltmesi (form pencere içinde).

**Adımlar**
1. 3. adımda "Yakınımda" kartındaki "Konum izni ver" → sistem penceresinde izin ver.
2. Ayrı kurulumda izni reddet.
3. "Ayarları aç"a dokun, izni Ayarlar'dan ver, forma dön.
4. Konumu "None" olan simülatörde izin ver.

**Beklenen sonuç**
- 1: "Konumun bulunuyor…" → alt metin "{{place}} ve çevresi"; "Bulunduğum yerde" / "{{place}} · konumundan" işaretli gelir; rozet "1 seçili". Konum yalnız bu düğmeyle istenir.
- 2: "Konum izni verilmedi" / "Ayarlardan açabilir ya da aşağıdan yer seçebilirsin." ve "Ayarları aç".
- 3: Uygulama ayarları açılır. Dönüşte kart kendiliğinden yenilenmiyor; adımdan çıkıp girmek gerekiyor (olası hata).
- 4: "Konumun tespit edilemedi."; yeniden dene düğmesi yok (olası hata).

### TC-TEKLIF-011 · KVKK ve gizlilik bağlantıları

- **Sürüm:** 1.6.4 (11) ve sonrası (`34971c65`): "Ücretsiz teklif al" formu bu sürümde geldi.
- **Öncelik:** P1 · **Rol:** Misafir · **İlgili risk:** #14
- **Ön koşul ve test verisi:** Formun 4. adımı.
- **Teknik:** Denklik sınıfları: iki bağlantı ve kutunun bağlantı dışı alanı.
- **Otomasyon:** Engelli. Engel: erişilebilirlik düzeltmesi (form pencere içinde).

**Adımlar**
1. "KVKK Aydınlatma Metni'ni" bağlantısına dokun; açılan belgenin başlığını ve içeriğini oku; geri dön.
2. Ana Sayfa'da formu yeniden aç.
3. "Gizlilik Sözleşmesi'ni" bağlantısına dokun, oku, geri dön.
4. Satırın bağlantı dışındaki metnine dokun.

**Beklenen sonuç**
- 1: Form kapanır (taslak korunur), belge açılır. **Bilinen hata** (`docs/STATUS.md`): bağlantı KVKK aydınlatma metni yerine Kullanım Koşulları'nı açıyor; başlıkta "KVKK Aydınlatma Metni'ni" (ekli hâliyle) yazıyor. Düzelene kadar bu adım kalır.
- Geri dönünce form kendiliğinden açılmaz.
- 2: Form 4. adımdan, yazılanlarla açılır.
- 3: Gizlilik metni açılır.
- 4: KVKK kutusu işaretlenir.
- Belge yüklenemezse hata ve "Tekrar dene"; içerik boşsa boş içerik mesajı.

### TC-TEKLIF-012 · Gönderim hataları

- **Sürüm:** 1.6.4 (11) ve sonrası (`34971c65`): "Ücretsiz teklif al" formu bu sürümde geldi.
- **Öncelik:** P1 · **Rol:** Misafir · **İlgili risk:** #14
- **Ön koşul ve test verisi:** Kayıtlı bir hesabın e-postası (ör. hasta test hesabı); 60 karakterlik bir ad (sunucu sınırı geliştirici belgesine göre 50; doğrulanmalı).
- **Teknik:** Denklik sınıfları: sunucunun alan hatası, kayıtlı e-posta, genel hata.
- **Otomasyon:** Engelli. Engel: erişilebilirlik düzeltmesi (form pencere içinde); onay gerekli (gönderimler kliniklere gider); test verisi (4: sunucu hatası için geliştirici desteği).

**Adımlar**
1. Misafirken kayıtlı e-postayla formu gönder.
2. 60 karakterlik adla gönder.
3. Gönderim sürerken düğmeye ikinci kez dokun.
4. Sunucu hata dönerken (geliştirici desteğiyle ya da zayıf ağda) gönder.

**Beklenen sonuç**
- 1: Sunucu kabul yanıtı (202) dönüyor; sonuç ekranı açılır. Hesap kutusunun görünüp görünmediğini ve e-postaya ne geldiğini yaz (doğrulanmalı: kayıtlı adrese misafir talebi nasıl bağlanıyor).
- 2: Sunucunun metni "Adın" alanının altında görünür; genel hata kartı çıkmaz.
- 3: Düğme istek sürerken pasif; ikinci talep oluşmaz (doğrulanmalı).
- 4: Kırmızı kart "Talebin gönderilemedi" / "Bilgilerini kontrol edip tekrar dene; sorun sürerse WhatsApp'tan yazabilirsin."; 4. adımda kalınır, yazılanlar korunur. Geliştirici belgesine göre geçersiz misafir isteğinde sunucu 400 yerine 401 dönebiliyor; ekranda yine bu kart çıkar.

### TC-TEKLIF-013 · "Teklif nasıl çalışır?" rehberi

- **Sürüm:** 1.6.5 (15) ve sonrası (`3d8d89e3`): "Teklif nasıl çalışır?" rehberi bu sürümde geldi.
- **Öncelik:** P2 · **Rol:** Misafir · **İlgili risk:** #14, #6
- **Ön koşul ve test verisi:** Ana Sayfa.
- **Teknik:** Durum geçişi: rehber açık → kapandı → teklif formu açıldı.
- **Otomasyon:** Engelli. Engel: erişilebilirlik düzeltmesi (rehber ve form pencere içinde).

**Adımlar**
1. "Teklif al" bölümünde "Nasıl çalışır?".
2. İçeriği oku → "Ücretsiz teklif al".
3. Rehberi yeniden açıp aşağı çekerek kapat.

**Beklenen sonuç**
- 2: "Teklif nasıl çalışır?": "Ne istediğini yaz" / "Tedavi, yer ve zaman · 1 dakika"; "Teklifler gelsin" / "Doğrulanmış sağlayıcılar 48 saatte yanıtlar"; "Karşılaştır, seç" / "Numaran gizli kalır; ücret alınmaz". Düğmeye basınca rehber kapanır, tamamen kapandıktan sonra teklif formu açılır; iki pencere üst üste binmez.
- 3: Yalnız rehber kapanır.

### TC-TEKLIF-014 · Talebim: teklifler ve klinik seçimi

- **Sürüm:** 1.6.4 (12) ve sonrası (`176ba1db`): Talebim bu sürümde geldi.
- **Öncelik:** P0 · **Rol:** Hasta; iki kurum hesabı (teklif veren) · **İlgili risk:** #14
- **Ön koşul ve test verisi:** Hastanın havuz talebi ve bu talebin lead'ini satın almış en az iki kurum (kliniğin "teklifi" lead'i satın almasıdır; fiyat alanları şimdilik boş gelebilir). Talep kimliği (`id`).
- **Teknik:** Durum geçişi: teklifler açık → klinik seçildi (geri alınamaz).
- **Otomasyon:** Engelli. Engel: test verisi (iki kurumun lead'ini aldığı teklifli talep); erişilebilirlik düzeltmesi (5–6: seçim onay penceresi); onay gerekli (4, 6: kliniğe mesaj ve geri alınamaz klinik seçimi).

**Adımlar**
1. Hasta oturumu açıkken `medifinder://my-request/<id>` bağlantısını aç (uygulama içinde Talebim'e giden düğme yok; bağlantı, giriş bağlantısı ya da bildirim gerekir).
2. Durumu, "{{count}} kliniğe iletildi · en fazla 3" satırını ve "Talep özeti"ni oku.
3. "Teklifler ({{count}})": "Fiyata göre" ve "Puana göre" sıralamalarını dene.
4. Bir teklif kartında "Mesaj gönder" → geri dön.
5. Başka bir kartta "Bu kliniği seç" → onay penceresinde "İptal".
6. Tekrar "Bu kliniği seç" → "Evet, seç".
7. Ekranı aşağı çekerek yenile; uygulamayı kapatıp aç ve bağlantıyı yeniden aç.

**Beklenen sonuç**
- 2: Durum "Teklifler geliyor"; özet satırları "İşlem", "Şehir / ülke", "Bütçe aralığı", "Ne zaman", "Talep tarihi" (boş satır çizilmez; şehir yalnız sunucu adını gönderirse görünür).
- 3: Sıralama çipleri yalnız 2 ve üstü teklifte; fiyata göre artan (fiyatsız sonda), puana göre azalan.
- Kart: klinik adı (yoksa "Klinik"), doğrulanmış rozeti, "şehir, ülke", fiyat (yoksa "Fiyat belirtilmedi"), "{{rating}} ★ ({{count}} değerlendirme)".
- 4: Klinikle sohbet açılır.
- 5: "{{clinic}} seçilsin mi? Bu seçim sonradan değiştirilemez."; "İptal" hiçbir şey değiştirmez.
- 6: "Klinik seçildi"; seçilen kartta "Seçilen klinik"; diğer kartlarda "Bu kliniği seç" kaybolur, "Mesaj gönder" kalır.
- 7: Seçim kalıcı. Seçimden sonra durumun "Tamamlandı" olup olmadığını yaz (doğrulanmalı). İptal düğmesi yoktur.

### TC-TEKLIF-015 · Talebim: yarış, yetki ve boş durumlar

- **Sürüm:** 1.6.4 (12) ve sonrası (`176ba1db`): Talebim bu sürümde geldi.
- **Öncelik:** P1 · **Rol:** Hasta (iki cihaz); başka bir hasta; misafir · **İlgili risk:** #14, #9
- **Ön koşul ve test verisi:** TC-TEKLIF-014'teki talep (henüz seçim yapılmamış bir kopyası), başka bir hastanın talep kimliği, teklifi olmayan bir talep.
- **Teknik:** Denklik sınıfları (sahip, başka hesap, misafir) ve durum geçişi (iki cihazdan aynı anda seçim).
- **Otomasyon:** Kısmen: `maestro/flows/quote/deeplink-my-request-other-patient.yaml` (2, hasta hesabıyla), `maestro/flows/quote/deeplink-my-request-guest.yaml` (3, bilinen hata, bugün kalır). Engel: gerçek cihaz (1: iki cihaz aynı anda); test verisi (1, 4: hastanın teklifli ve teklifsiz talepleri, lead'i alan kurum).

**Adımlar**
1. Aynı hesap iki cihazda aynı talebi açar; ikisi de farklı klinikleri neredeyse aynı anda seçer.
2. Başka bir hastanın talep kimliğiyle bağlantıyı aç.
3. Misafirken `medifinder://my-request/1` bağlantısını aç.
4. Teklifi olmayan talebi açık bırak; bu sırada bir kurum lead'i satın alsın; 60 sn bekle.

**Beklenen sonuç**
- 1: İkinci seçimde "Bu talep için zaten bir klinik seçilmiş." ve talep yeniden yüklenir; yalnız ilk seçim geçerli.
- 2: "Talep bulunamadı" / "Bu talep bu hesaba ait değil ya da artık yok." (tekrar dene düğmesi yok).
- 3: Doğru davranış giriş penceresi. **Bilinen hata:** yalnız "Talebim" başlıklı boş bir ekran açılıyor.
- 4: Açık talep 60 sn'de bir yenilenir; yeni teklif en geç bir dakika içinde, sayfa yenilenmeden görünür.
- Diğer yükleme hatalarında "Yüklenemedi" / "Bu içerik yüklenirken bir sorun oluştu. Lütfen tekrar dene." ve "Tekrar dene".

### TC-TEKLIF-016 · Talebim durum metinleri

- **Sürüm:** 1.6.4 (12) ve sonrası (`176ba1db`): Talebim bu sürümde geldi.
- **Öncelik:** P2 · **Rol:** Hasta · **İlgili risk:** #14
- **Ön koşul ve test verisi:** Geliştiricinin talebin durumunu sırayla değiştirebilmesi.
- **Teknik:** Durum geçişi: talep gönderildi → teklifler geliyor → 48 saatte teklif gelmedi → tamamlandı; ayrıca iptal.
- **Otomasyon:** Engelli. Engel: test verisi (geliştiricinin sırayla değiştirdiği talep durumu).

**Adımlar**
1. Her durum değişikliğinden sonra Talebim'i yenile ve durum şeridini oku.

| Sunucu durumu | Beklenen metin |
|---|---|
| `submitted` | "Talep gönderildi" |
| `offers_open` | "Teklifler geliyor" |
| `rerouted_48h` | "48 saatte teklif gelmedi, yeni kliniklere iletildi" (uyarı rengi) |
| `completed` | "Tamamlandı" (yeşil) |
| konsültasyon `canceled` | "İptal edildi" (kırmızı); seçim düğmeleri yok |

**Beklenen sonuç**
- Tablodaki gibi. Bilinmeyen bir durum "Talep gönderildi" gibi gösterilir.
- Metinler "48 saat" derken ilgili bildirim "Talebiniz 72 saattir teklif almadı." diyor (olası metin tutarsızlığı).

### TC-TEKLIF-017 · Profilden konsültasyon talebi

- **Öncelik:** P0 · **Rol:** Hasta; hekim (karşı taraf) · **İlgili risk:** #14, #12
- **Ön koşul ve test verisi:** Hizmet tanımlı bir hekim ya da klinik profili; hasta test hesabı; bu sağlayıcıya bekleyen talep yok.
- **Teknik:** Durum geçişi: talep yok → beklemede (profil düğmesi pasif) → tekrar deneme reddedilir.
- **Otomasyon:** Engelli. Engel: erişilebilirlik düzeltmesi (2–3: servis ve ülke kodu seçicileri pencere içinde); onay gerekli (3–7: talep sağlayıcıya gider).

**Adımlar**
1. Profilde "Ücretsiz konsültasyon talep et".
2. "Talep Gönder" ekranında servis seç → "Sonraki Adım (1/2)".
3. "Size nasıl ulaşabiliriz?": "Ad soyad", "E-posta adresi", "Kod" ve "Telefon numarası", "Bulunduğunuz ülke" → "Konsültasyon talebi oluştur".
4. Başarı ekranını izle; dokunmadan 5 sn bekle.
5. Aynı profile dön; düğmeye bak.
6. Profil "Genel Bakış" sekmesindeki bir hizmet satırında "Teklif al" ile aynı sağlayıcıya ikinci talebi gönder.
7. Sağlığım → "Konsültasyonlar"; hekim hesabıyla İşletmem → "Konsültasyonlar".

**Beklenen sonuç**
- 2: Yalnız profilin servisleri listelenir; servis yoksa "Bu sağlayıcı henüz herhangi bir hizmet eklememiş. Kendi hizmetinizi eklemek için arama kutusuna yazabilirsiniz." Referans notu "MediFinder, sizi mevcut en iyi kliniklerle eşleştirmek için ziyaret ettiğiniz profili referans olarak kullanacak."
- 3: Ad soyad ve e-posta hesaptan dolu gelir (önbellekte yoksa boş kalabilir; doğrulanmalı).
- 4: Tam ekran "Talebiniz alındı" / "Sizi uygun sağlık profesyonelleri ve kliniklerle eşleştiriyoruz."; 5 sn sonra kendiliğinden kapanır ve profilden önceki ekrana döner ("Geri dön" ile de kapanır).
- 5: "Ücretsiz konsültasyon talep et" pasif.
- 6: Hata penceresi "Gönderim başarısız": "Bu sağlayıcı için zaten bekleyen bir konsültasyon talebiniz var. Yeni bir talep göndermeden önce yanıt beklemeniz gerekiyor."
- 7: Hastada "Beklemede", hekimde "Yeni" sekmesinde "Beklemede".

### TC-TEKLIF-018 · Arama sonuçlarından genel talep ve doğrulamalar

- **Öncelik:** P1 · **Rol:** Hasta · **İlgili risk:** #14
- **Ön koşul ve test verisi:** Arama sonuçlarında teklif kartı (her 8 satırda bir); hasta test hesabı.
- **Teknik:** Denklik sınıfları (ad soyad, e-posta, telefon) ve durum geçişi (3 adım → başarı).
- **Otomasyon:** Engelli: 1–2 bugün yazılabilir. Engel: erişilebilirlik düzeltmesi (3–5: servis, ülke ve telefon kodu seçicileri pencere içinde); onay gerekli (6: talep kliniklere gider).

**Adımlar**
1. Arama sonuçlarındaki kartta "Talep bırak".
2. Servis seçmeden "Sonraki Adım (1/3)".
3. Servis seç → ilerle; 2. adımda ülke seçmeden "Sonraki Adım (2/3)".
4. Ülke, bütçe aralığı ($0 - $50.000 kaydırıcısı), zaman ve not → ilerle.
5. İletişim adımında tablodaki değerleri dene.

| Alan | Değer | Beklenen |
|---|---|---|
| Ad soyad | boş | "Ad soyad zorunludur" |
| Ad soyad | `Ayşe` | "Adınızı ve soyadınızı girin" |
| Ad soyad | `Ayşe 3lmas` | "Geçerli bir ad soyad girin" |
| E-posta adresi | boş ya da `ali@` | "Geçerli bir e-posta adresi girin" |
| Kod | seçilmedi | "Bir ülke kodu seçin" |
| Telefon numarası | boş | "Telefon numarası gerekli" |
| Telefon numarası | `532 12` | "Geçerli bir telefon numarası girin" |

6. Geçerli değerlerle gönder → "Bitti".

**Beklenen sonuç**
- 2: "Lütfen en az bir servis seçin"; 3: "Lütfen bir ülke seçin".
- 4: Zaman seçenekleri "En yakın zamanda" (varsayılan), "1-3 ay", "3-6 ay", "Emin değilim". Bütçe kaydırıcısına dokunulmasa da 0–5.000 gönderiliyor (olası hata: kullanıcı seçmediği bir bütçeyle eşleştirilir).
- 6: "Talebiniz alındı" penceresi kendiliğinden kapanmaz; "Bitti" Ana Sayfa'ya döner.
- Ağ yokken gönderimde "Talep gönderilemedi. Lütfen bağlantınızı kontrol edip tekrar deneyin."
- Telefon kodu ve ülke yalnız konum izni önceden verildiyse kendiliğinden dolar.

### TC-TEKLIF-019 · Misafirin korumasız konsültasyon girişleri

- **Öncelik:** P1 · **Rol:** Misafir · **İlgili risk:** #14, #4
- **Ön koşul ve test verisi:** Misafir; test ortamı (gönderim test verisi oluşturur).
- **Teknik:** Karar tablosu: aynı amaçlı dört giriş × misafir (TC-ROL-001'in 8, 9, 11, 12. satırları).
- **Otomasyon:** Yazılabilir: misafirle 1–4, formun ya da giriş penceresinin açılması; 5 (gönderim) seçici pencerelerini ve onayı bekler.

**Adımlar**
1. Ana Sayfa "Yakınımdakiler" kartında "Konsültasyon al".
2. Arama sonuçlarında "Talep bırak".
3. Profil "Genel Bakış" sekmesinde bir hizmetin "Teklif al"ı.
4. Profil kartında "Ücretsiz konsültasyon talep et".
5. 1. adımdaki formu geçerli bilgilerle gönder.

**Beklenen sonuç**
- 1–3: Form oturum istemeden açılır; 4: giriş penceresi açılır. Tutarsızlık ürün kararına bağlıdır; raporda yer alır.
- 5: Sonucu kaydet: talep oluşuyor mu, hata mı dönüyor (form misafirde de `/user/me/` çağırıyor ve 401 alıyor; doğrulanmalı).

### TC-TEKLIF-020 · Hastanın konsültasyon listesi ve iptal

- **Öncelik:** P1 · **Rol:** Hasta; hekim (karşı taraf) · **İlgili risk:** #14
- **Ön koşul ve test verisi:** Biri "Beklemede", biri onaylanmış iki doğrudan talep; bir havuz talebi.
- **Teknik:** Durum geçişi: Beklemede → (hasta iptali) İptal edildi.
- **Otomasyon:** Kısmen: `maestro/flows/account/patient-you-panel.yaml` (1'in boş hâli). Engel: onay gerekli (talepleri hasta hesabıyla açmak gerekir); erişilebilirlik düzeltmesi (2–5: konsültasyon ayrıntı penceresi).

**Adımlar**
1. Sen → "Sağlığım" → "Konsültasyonlar": "Tümü (n)", "Yeni (n)", "Yanıtlandı (n)" çiplerini dene; satırları oku.
2. Bekleyen talebe dokun; ayrıntıyı oku.
3. "Talebi iptal et" → onay penceresinde "Vazgeç"; tekrar → "Talebi iptal et".
4. Onaylı talebe dokun; "Talebi iptal et" düğmesine bak.
5. Havuz talebine ("Genel talep") dokun.
6. Hekim hesabıyla iptal edilen talebe bak.

**Beklenen sonuç**
- 1: Satırlarda sağlayıcı adı (havuz talebinde "Genel talep"), servis, durum ("Beklemede", "Onaylandı", "Reddedildi", "İptal edildi"), tarih; düğme yanıt varsa "Mesajlara Git", yoksa pasif "Yanıt bekleniyor". Boşsa "Henüz konsültasyon yok" / "Bir doktordan onay aldığında burada görünecek."
- 2: "Konsültasyon Detayı" / "Konsültasyon #{{id}}": "İlgilendiği işlemler", "Tercih edilen şehir", "Tercih edilen zaman aralığı", "Tahmini bütçe", "Oluşturulma", "Hastanın mesajı".
- 3: "Talep iptal edilsin mi?" / "Bu işlem geri alınamaz. Klinik bu talebe artık yanıt veremez."; onayda "Talep iptal edildi" / "Konsültasyon talebiniz iptal edildi."; satır "İptal edildi".
- 4: İptal yalnız bekleyen talepte (ve sunucu izin veriyorsa) görünür.
- 5: Talebim değil, konsültasyon ayrıntısı açılıyor (bilinen davranış; ürün sorusu: havuz talebi Talebim'i açmalı mı).
- 6: Kurum tarafında "İptal edildi", "Mesaj gönder" pasif.
