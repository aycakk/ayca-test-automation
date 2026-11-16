# "Ücretsiz teklif al", Talebim ve konsültasyon talepleri

Kimlik öneki: `TC-TEKLIF`. Ana Sayfa'daki "Ücretsiz teklif al" formu (misafir ve girişli), sonuç ve bütçe, form taslağı, KVKK bağlantıları, teklif → hesap → giriş bağlantısı → Talebim zinciri, Talebim'de klinik seçimi, profilden ve arama sonuçlarından açılan konsültasyon formu (`GeneralConsultation`), hastanın konsültasyon listesi ve iptal. Kurum tarafı (onay, ret, lead): `lead-pool.md`. Okuma kuralları: `README.md`.

## Senaryo listesi

| Kimlik | Başlık | Öncelik | Otomasyon |
|---|---|---|---|
| TC-TEKLIF-001 | Teklif özetinde seçilen yerler ülkeye göre gruplu | P1 | otomatik |
| TC-TEKLIF-002 | Kategori kartında "Popüler" rozeti adın üstünde | P2 | elle kalır |
| TC-TEKLIF-003 | Konsültasyon formunda Android geri tuşu bir önceki adıma döner | P1 | yazılabilir |
| TC-TEKLIF-004 | Teklif formu: adım geçişleri, "Devam" kilitleri ve "En az bir yer seç" | P1 | otomatik |
| TC-TEKLIF-005 | Servis ve yer adımlarının sınırları: listede olmayan işlem, en fazla 5 yer, zaman ve bütçe | P2 | yazılabilir |
| TC-TEKLIF-006 | İletişim adımı: misafirde ve girişli hastada alanlar ve doğrulamalar | P1 | otomatik |
| TC-TEKLIF-007 | Taslak: kapatıp açınca kaldığı yerden sürer, KVKK bağlantıları, çıkışta silinir | P1 | otomatik |
| TC-TEKLIF-008 | Teklif gönderimi ve sonuç ekranı: hesap açılır, giriş yapınca Konsültasyonlar açılır | P1 | engelli: onay gerekli, e-posta kodu |
| TC-TEKLIF-009 | Talebim: durum, özet, teklif sıralaması ve geri alınamaz klinik seçimi | P1 | engelli: test verisi, onay gerekli |
| TC-TEKLIF-010 | Talebim bağlantısı: başka hesabın talebi ve misafir | P2 | yazılabilir |
| TC-TEKLIF-011 | Hastanın Konsültasyonlar listesi: filtreler, ayrıntı penceresi ve talebi iptal etme | P1 | kısmen (1–2 otomatik) |
| TC-TEKLIF-012 | Konsültasyon formu: adım doğrulamaları ve gönderim sonucu | P2 | yazılabilir (1–4) |
| TC-TEKLIF-013 | Misafirde ana sayfa kartı ve profil düğmesi aynı konsültasyon formunu açar | P1 | otomatik |
| TC-TEKLIF-014 | Misafir profilden konsültasyon talebi gönderir | P1 | otomatik (known-bug) |
| TC-TEKLIF-015 | Hasta profilden konsültasyon talebi gönderir, talebi görür ve iptal eder | P1 | otomatik (Android) |

**Ortak ön koşullar**
- Test ortamı (apiv3): kullanımdaki test paketi. Emülatör `MF_QA_Pixel` (Türkçe, konum İstanbul).
- Misafir yeterlidir (TC-GIRIS-016). Form gönderilmez: gönderim test hesaplarımızın dışında görünen veri yazar (onay gerekli). Gönderen senaryolar (008, 009, 011'in iptal kısmı, 012'nin gönderim kısmı) yalnız tester karar verince koşulur; 014 ve 015 talebi yalnız kendi test hekim hesabımıza gönderir (tester 2026-11-11'de onayladı), 015 talebi sonunda iptal eder; her denemede yeni bir e-posta (ekibin test posta kutusunun takma adı) ve telefon olarak ekibin kendi numarası kullanılır (README, "Kişisel veri").
- Yerler, kategoriler ve kurumlar sunucudan gelir; senaryolar ekranda ilk görüneni kullanır.
- "Ücretsiz teklif al" formunun taslağı cihazda kalır (`quote-sheet-draft`): form kapatılıp açılınca kaldığı adımdan sürer. Temiz başlamak için uygulama verisi silinir ya da çıkış yapılır (çıkış taslağı siler). Form alttan açılan bir penceredir; iOS'ta içi Maestro'ya görünmüyor (`docs/testid-request.md` §1), Android'de görünüyor.
- Hasta senaryoları panelin Hesaplar sayfasındaki hasta hesabıyla koşulur.

### TC-TEKLIF-001 · Teklif özetinde seçilen yerler ülkeye göre gruplu

- **Durum:** Taslak (1.6.6 (40), `9ad24e77`): koddan yazıldı, ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Misafir · **İlgili risk:** #14
- **Sürüm:** 1.6.6 (40) ve sonrası (`9ad24e77`): ülkeye göre gruplu özet bu sürümde geldi (MF-5390); önceki pakette şehirler ülkesiz, tek virgülle yazılıyordu.
- **Ön koşul ve test verisi:** Misafir ana sayfası. En az iki ülkeden yer seçilecek (ör. öne çıkan bir Türkiye şehri ve "başka ülke"den bir Almanya şehri).
- **Teknik:** Denklik sınıfları: tek ülke, iki ülke, ülkenin tamamı, aynı ülkeye iki yoldan seçim.
- **Otomasyon:** Otomatik: `maestro/flows/quote/places-summary-by-country.yaml` (1–5). Yalnız Android: form alttan açılan bir pencere, iOS içini Maestro'dan gizliyor. Akış öne çıkan ilk iki Türkiye şehrini ve Almanya'nın ilk eyaletini ("Tüm <eyalet>") seçer; 5. adımda Türkiye'yi "Başka bir ülke"den aynı şehirle ekler.

**Adımlar**
1. Ana Sayfa'daki "Teklif al" kartından "Ücretsiz teklif al"ı aç; "Ne için teklif istiyorsun?" adımında bir kategori seçip ilerle.
2. "Tedaviyi nerede olmak istersin?" adımında öne çıkan yerlerden iki Türkiye şehri seç; başka bir ülke ekleyip o ülkeden bir şehir seç.
3. Özet adımına kadar ilerle ve yer satırını oku (doğrulanmalı: satırın adı).
4. Geri dönüp ikinci ülkenin "tamamı"nı seç; özete yeniden bak.
5. Aynı ülkeyi hem öne çıkan yerlerden hem "başka ülke"den seç; özete bak.

**Beklenen sonuç**
- 3: Yerler ülkeye göre gruplanır, gruplar noktalı virgülle ayrılır: ör. "Türkiye: İzmir, Ankara; Almanya: München". İlk seçilen ülke önce yazılır.
- 4: Tamamı seçilen ülke yalnız adıyla yazılır (ör. "Türkiye: İzmir, Ankara; Almanya").
- 5: Aynı ülkenin yerleri tek grupta birleşir; ülke iki kez yazılmaz, aynı şehir tekrar etmez.

### TC-TEKLIF-002 · Kategori kartında "Popüler" rozeti adın üstünde

- **Durum:** Taslak (1.6.6 (40), `9ad24e77`): koddan yazıldı, ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** Misafir · **İlgili risk:** #14
- **Sürüm:** 1.6.6 (40) ve sonrası (`9ad24e77`): rozet bu sürümde adın üstüne taşındı (MF-5399).
- **Ön koşul ve test verisi:** Misafir ana sayfası. Mümkünse dar ekranlı cihaz; uzun tek kelimelik kategori adlarını görmek için uygulama dili İngilizce de denenir ("Ophthalmology").
- **Teknik:** Hata tahmini: dar ekranda uzun ad.
- **Otomasyon:** Elle kalır: kelimenin bölünmesi görsel yargıdır.

**Adımlar**
1. "Ücretsiz teklif al"ı aç; "Ne için teklif istiyorsun?" adımındaki kartlara bak.
2. Rozetli bir kartı seç.

**Beklenen sonuç**
- 1: "Popüler" rozeti taşıyan kartlarda rozet adın üstünde durur, ad tam genişlikte yazılır ve kelime ortasından bölünmez. Rozetsiz kartlar eskisi gibi tek satırdır.
- 2: Seçili kartın kenarı ve zemini vurgu rengine döner; rozet yerinde kalır.

### TC-TEKLIF-003 · Konsültasyon formunda Android geri tuşu bir önceki adıma döner

- **Durum:** Taslak (1.6.6 (40), `9ad24e77`): koddan yazıldı, ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Misafir · **İlgili risk:** #14
- **Sürüm:** 1.6.6 (40) ve sonrası (`9ad24e77`): donanım geri tuşunun adım geri alması bu sürümde geldi (MF-5395); önceki pakette geri tuşu formu kapatıp girilenleri siliyordu.
- **Ön koşul ve test verisi:** Misafir. Konsültasyon formu ("Konsültasyon" başlıklı ekran) bir profilden ya da "Yakınımdakiler" kartından açılır (TC-ANASAYFA-009).
- **Teknik:** Durum geçişi: adım 3 → 2 → 1 → ekran kapanır; açık seçim penceresi → kapanır.
- **Otomasyon:** Yazılabilir: misafir, yalnız Android; form gönderilmez.

**Adımlar**
1. Konsültasyon formunu aç; ilk adımda bir seçim penceresini (ör. hizmet seçimi) aç (doğrulanmalı: alanın adı).
2. Pencere açıkken sistemin geri tuşuna bas.
3. İlk adımı doldurup ikinci, sonra üçüncü adıma geç.
4. Geri tuşuna bas; sonra bir kez daha bas.
5. İlk adımda geri tuşuna bas.
6. Formu kurum profilinden açarak (kurum modu: ikinci adım atlanır) üçüncü adıma geç ve geri tuşuna bas (doğrulanmalı).

**Beklenen sonuç**
- 2: Yalnız seçim penceresi kapanır; form yerinde, ilk adımda kalır.
- 4: Önce ikinci, sonra ilk adıma dönülür; girilen bilgiler silinmez.
- 5: Form kapanır, açıldığı ekrana dönülür.
- 6: Geri tuşu üçüncü adımdan doğrudan ilk adıma döner. Ekrandaki geri oku her durumda geri tuşuyla aynı davranır.

### TC-TEKLIF-004 · Teklif formu: adım geçişleri, "Devam" kilitleri ve "En az bir yer seç"

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Misafir · **İlgili risk:** #14, #6
- **Ön koşul ve test verisi:** Misafir ana sayfası, temiz taslak (uygulama verisi silinmiş).
- **Teknik:** Durum geçişi: adım 1 → 2 → 3 → 4 → 3 → 2 → kapanış; karar tablosu: adım × seçim × "Devam" düğmesi.
- **Otomasyon:** Otomatik: `maestro/flows/quote/step-navigation-locks.yaml` (1–8). Yalnız Android: form alttan açılan bir pencere, iOS içini Maestro'dan gizliyor. Akış "Saç Ekimi"ni, "DHI Saç Ekimi" ve "FUE Saç Ekimi"ni ve öne çıkan ilk Türkiye şehrini seçer; "Devam →"un pasifliğini düğmenin erişilebilirlik durumundan okur. 7. adımdaki "soluk görünmez" yalnız ekran görüntüsünde (`teklif-geri-adim-2`) bakılır.

**Adımlar**
1. Ana Sayfa'daki "Ücretsiz teklif al"a dokun; başlığa, ilerleme satırına ve alttaki düğmeye bak.
2. "Uzmanlık ara · örn. Saç ekimi, Diş, Göz" alanına eşleşmeyecek bir metin yaz (ör. "qqqq"); sonra alanı temizle.
3. Bir kategori kartına dokun, sonra "Devam →"a dokun.
4. Hiç işlem seçmeden alttaki düğmeye bak; sonra listeden iki işlem seç.
5. "Devam →"a dokun. "Tedaviyi nerede olmak istersin?" adımında hiçbir yer seçmeden "Devam →"a dokun.
6. Öne çıkan yerlerden birine dokun.
7. "Devam →"a dokun. İletişim adımında başlıktaki geri okuna, sonra Android geri tuşuna bas.
8. İlk adıma gelene kadar geri tuşuna bas; ilk adımda bir kez daha bas.

**Beklenen sonuç**
- 1: Pencerenin başlığı "Ücretsiz teklif al", ilerleme "Adım 1 / 4"; adım adları "Kategori", "Servis", "Nerede", "İletişim" (doğrulanmalı: gösterim biçimi). Soru "Ne için teklif istiyorsun?". Kategori seçilmeden alttaki "Devam →" pasiftir.
- 2: Liste yerine "Eşleşen alan yok." görünür; alan temizlenince kategoriler geri gelir.
- 3: Seçilen kartın kenarı ve zemini vurgu rengine döner; "Devam →" etkinleşir. Dokununca "Adım 2 / 4": soru "{{kategori}} · hangi işlemler?", açıklama "Birden fazla seçebilirsin. Listede yoksa aşağıya yaz."
- 4: Seçim yokken düğme "Devam →" ve pasif. İki seçimden sonra "Devam → · 2 seçildi" ve etkin; seçilenler "Seçtiklerin (2)" başlığı altında görünür.
- 5: "Adım 3 / 4"; açıklama "Yaşadığın yeri değil, tedaviye GİDECEĞİN yeri soruyoruz. Birden fazla seçebilirsin." Bu adımda "Devam →" pasif görünmez; dokununca ilerlenmez, "En az bir yer seç" kartı ve "Yakınını, öne çıkan yerleri ya da başka bir ülkeyi seçebilirsin; birden fazla seçim olur." çıkar.
- 6: Hata kartı kalkar.
- 7: "Adım 4 / 4": "Teklif özetin" kartı ve "Teklifler nereye gelsin?" sorusu. Geri oku 3. adıma, geri tuşu 2. adıma döner; seçilen işlemler ve yer korunur. Önceki adımın "Devam →" düğmesi soluk görünmez (önceki pakette pasiften etkine geçişte soluk kalıyordu).
- 8: Geri tuşu her basışta bir adım geri gider; ilk adımda pencere kapanır ve ana sayfa görünür.

### TC-TEKLIF-005 · Servis ve yer adımlarının sınırları: listede olmayan işlem, en fazla 5 yer, zaman ve bütçe

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** Misafir · **İlgili risk:** #14
- **Ön koşul ve test verisi:** Misafir, temiz taslak. "Başka bir ülke"de şehir seçilen bir ülke (ör. Almanya) ve eyalet seçilen bir ülke (ör. ABD); 255 ve 256 karakterlik iki hazır metin.
- **Teknik:** Sınır değer analizi: ülke başına 5 / 6. yer, serbest işlem adında 255 / 256 karakter; denklik sınıfları: katalogda olan ve olmayan işlem.
- **Otomasyon:** Yazılabilir: misafir, yalnız Android; teklif gönderilmez. Engel: erişilebilirlik düzeltmesi (iOS'ta pencerenin içi görünmüyor).

**Adımlar**
1. Bir kategori seçip 2. adıma geç. "Servis ara · örn. DHI, PRP" alanına listede olan bir işlemin adının bir kısmını yaz.
2. Alana listede olmayan bir ad yaz (ör. "QA deneme işlemi").
3. Önerilen "“{{ad}}” işlem olarak ekle" çipine dokun; aynı adı büyük harfle bir kez daha yaz.
4. Alana 256 karakterlik metni yapıştır; sonra 255 karakterlik metni yapıştır.
5. Bir işlemle 3. adıma geç. "Başka bir ülke" kartında "Ülke seç"ten Almanya'yı seç, "Şehir seç"e dokun ve altı şehir seçmeye çalış.
6. Bir şehri kaldır, başka birini seç. Sonra aynı ülkede "{{ülke}} tamamı"nı seç.
7. "+ Başka ülke ekle" ile ABD'yi ekle ve "Eyalet seç"e dokun.
8. "Ne zaman?" ve "Bütçen" çiplerine bak; bir bütçe çipine iki kez dokun. "İsteğini kısaca açıkla" alanına 500'den uzun bir metin yapıştır.

**Beklenen sonuç**
- 1: Liste süzülür ve "{{sayı}} sonuç · seçtiklerin aramadan sonra da korunur" yazar. Eşleşme varken ekleme çipi çıkmaz.
- 2: "Listede eşleşen işlem yok." ve "Farklı bir kelime dene ya da aşağıdan öneri olarak ekle." altında "“QA deneme işlemi” işlem olarak ekle".
- 3: İşlem seçilenlere eklenir ve düğme "Devam → · 1 seçildi" olur. Aynı ad büyük harfle yazılınca ekleme çipi çıkmaz (birebir eşleşme var); aynı işlem iki kez eklenmez.
- 4: 256 karakterde ekleme çipi görünmez; 255 karakterde görünür (sunucu sınırı 255).
- 5: Şehir listesinde beş şehir seçilir; "5 / 5 seçildi" ve "En fazla 5 şehir seçebilirsin. Değiştirmek için birini kaldır." görünür, altıncı şehir seçilemez (pasif).
- 6: Kaldırınca yeni şehir seçilebilir. "Almanya'nın tamamı" (ülke adı tamlayan ekiyle) seçilince "Talebin Almanya içindeki tüm doğrulanmış doktor ve kliniklere iletilir." notu çıkar (doğrulanmalı: şehir seçimlerinin silinip silinmediği).
- 7: "ABD içinde eyalet seçilir · en fazla 5"; sınır eyalette de 5'tir ("En fazla 5 eyalet seçebilirsin…").
- 8: "Ne zaman?": "En kısa sürede" (varsayılan seçili), "1–3 ay", "3–6 ay". "Bütçen" yanında "USD" rozeti; çipler "0 - 5.000", "5.000 - 10.000", "10.000 >"; varsayılan seçim yok, ikinci dokunuş seçimi kaldırır. Not alanı 500 karakterde durur ve "Opsiyonel" etiketi taşır.

### TC-TEKLIF-006 · İletişim adımı: misafirde ve girişli hastada alanlar ve doğrulamalar

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Misafir, hasta · **İlgili risk:** #14
- **Ön koşul ve test verisi:** Önce misafir (temiz taslak), sonra hasta hesabı. Telefon ülkesi Türkiye; eksik numara için 9 hane (ör. "532 123 45"), geçerli numara için ekibin kendi numarası. Gönderim yapılmaz: geçerli bir formda "Teklifleri başlat →"a dokunulmaz.
- **Teknik:** Denklik sınıfları: misafir / girişli; boş, geçersiz, geçerli alan; karar tablosu: alan × hata metni.
- **Otomasyon:** Otomatik: `maestro/flows/quote/contact-step-validation.yaml` (1–7). Yalnız Android: form alttan açılan bir pencere, iOS içini Maestro'dan gizliyor. KVKK kutusu hiç işaretlenmez, bu yüzden form hiçbir adımda gönderilemez; telefon uydurma bir numaradır (532 123 45 67). 5. adımın "her alana bir harf" kısmı ad ve soyadla, boş form hatalarından hemen sonra yapılır. Hasta hesabında ad ve soyadın dolu geldiği 7. adımda hata çıkmamasıyla doğrulanır (Maestro alanın ipucunu da okuyor).

**Adımlar**
1. Misafirken 1–3. adımları doldurup iletişim adımına geç; alanlara ve etiketlerine bak.
2. Hiçbir alanı doldurmadan "Teklifleri başlat →"a dokun.
3. Telefon alanına eksik numarayı yaz ve alandan çık.
4. Numarayı geçerli numarayla değiştir. E-posta alanına "qa@" yaz ve "Teklifleri başlat →"a dokun.
5. Ad ve soyadı doldur, uyruğu seç, e-postayı düzelt, KVKK kutusunu işaretlemeden "Teklifleri başlat →"a dokun. Hatalardan sonra her alana bir harf yazıp hatanın kalktığına bak.
6. Uygulama verisini silip hasta hesabıyla giriş yap; formu baştan doldurup iletişim adımına geç.
7. Hasta hesabında e-posta alanını boşalt ve diğer alanlar doluyken KVKK'yı işaretlemeden "Teklifleri başlat →"a dokun.

**Beklenen sonuç**
- 1: Üstte "Teklif özetin" kartı ("Servis", "Yer", "Zaman" ve "Düzenle"). Alanlar: "Adın", "Soyadın", "Uyruğun", "Telefon numaran", "E-posta adresin"; hepsinde "Gerekli" etiketi. Telefonun altında "Teklifler ve giriş linkin buraya gelir. Doktorlar ve klinikler sana bu numaradan ulaşır.", e-postanın altında "Giriş bilgilerin ve tekliflerin buraya gelir." "Formu tamamladığımda hesabım da oluşturulsun" işaretli gelir. KVKK satırı "KVKK Aydınlatma Metni'ni ve Gizlilik Sözleşmesi'ni okudum, onaylıyorum."
- 2: İstek gitmez; alanların altında "Adını yaz.", "Soyadını yaz.", "Uyruğunu seç.", "Telefon numaranı yaz.", "E-postanı yaz." ve "Devam etmek için KVKK ve gizlilik onayını işaretle." görünür. Boş formda düğme pasif değildir.
- 3: Alandan çıkınca "Numara eksik görünüyor; haneleri kontrol et." çıkar ve "Teklifleri başlat →" pasifleşir.
- 4: Geçerli numarada uyarı kalkar, düğme etkinleşir. E-postanın altında "Geçerli bir e-posta yaz."
- 5: Yalnız KVKK hatası kalır; istek gitmez. Bir alana yazınca o alanın hatası hemen kalkar.
- 6: Girişli hastada ad, soyad, e-posta ve uyruk hesaptan dolu gelir (yalnız boş alanlar doldurulur; telefon doldurulmaz). E-posta etiketinde "isteğe bağlı", altında "Giriş bilgilerini e-postana da yollarız; boş geçebilirsin." "Formu tamamladığımda hesabım da oluşturulsun" kutusu yoktur.
- 7: E-posta boşken hata çıkmaz (girişli kullanıcıda isteğe bağlı); yalnız KVKK hatası görünür.

### TC-TEKLIF-007 · Taslak: kapatıp açınca kaldığı yerden sürer, KVKK bağlantıları, çıkışta silinir

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Misafir, hasta · **İlgili risk:** #14, #6
- **Ön koşul ve test verisi:** Misafir, temiz taslak; sonra hasta hesabı. Gönderim yapılmaz.
- **Teknik:** Durum geçişi: form açık → kapalı → açık; uygulama kapanıp açılır; giriş → çıkış.
- **Otomasyon:** Otomatik: `maestro/flows/quote/draft-resume-legal-signout.yaml` (1–6; yalnız Android, teklif gönderilmez). KVKK bağlantısının açtığı belge BUG-010: `maestro/flows/quote/draft-kvkk-link-document.yaml` (known-bug). Gizlilik metninin içeriği erişilebilirlik ağacında yok; yalnız başlığına ve Hizmet Koşulları olmadığına bakılır, içerik ekran görüntüsünde.

**Adımlar**
1. Formu iletişim adımına kadar doldur; ad alanına bir ad yaz. Pencereyi aşağı kaydırarak kapat ve "Ücretsiz teklif al"ı yeniden aç.
2. Uygulamayı tamamen kapatıp yeniden aç; formu aç.
3. KVKK satırındaki "KVKK Aydınlatma Metni'ni" bağlantısına dokun; açılan sayfanın başlığına ve içeriğine bak; geri dön.
4. Formu yeniden aç ve "Gizlilik Sözleşmesi'ni" bağlantısına dokun; geri dön.
5. Özet kartındaki "Düzenle"ye dokun.
6. Hasta hesabıyla giriş yap, formu iletişim adımına kadar doldur; sonra Ayarlar'dan çıkış yap ve misafir olarak formu aç.

**Beklenen sonuç**
- 1: Form 4. adımdan açılır; seçimler ve yazılan ad yerindedir. İletişim adımının en altında, onay kutularının altında "Yazdıkların kaydedilir; geri gelirsen kaldığın yerden devam eder." notu görünür.
- 2: Taslak uygulama kapanınca da korunur; form aynı adımdan açılır.
- 3: Teklif penceresi kapanır, yasal belge ekranı "KVKK Aydınlatma Metni'ni" başlığıyla açılır. İçerik KVKK aydınlatma metnidir. Bugün Hizmet Koşulları açılıyor: BUG-010 (`ContactStep.tsx` 275: `SeoRouteKey.TermsOfService`; uygulamada KVKK için ayrı bir belge anahtarı yok). Geri dönünce pencere kendiliğinden açılmaz.
- 4: Gizlilik politikası açılır. Form yeniden açılınca 4. adımdan, girilenlerle sürer.
- 5: 2. adıma (servis) dönülür; seçimler korunur.
- 6: Çıkıştan sonra form temiz başlar ("Adım 1 / 4", seçim yok, iletişim alanları boş): hesaba bağlı ad, telefon ve e-posta cihazda kalmaz.

### TC-TEKLIF-008 · Teklif gönderimi ve sonuç ekranı: hesap açılır, giriş yapınca Konsültasyonlar açılır

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Misafir, hasta · **İlgili risk:** #14, #2
- **Ön koşul ve test verisi:** Test ortamı. Misafir, temiz taslak. A: hiç kullanılmamış yeni bir e-posta (ekibin test posta kutusunun takma adı), telefon olarak ekibin kendi numarası. B: hasta hesabının e-postası (kayıtlı adres). C: hasta hesabıyla giriş yapılmış. Gönderilen talepler test sunucusundaki kurumlara iletilir; koşudan sonra ekibe bildirilir.
- **Teknik:** Denklik sınıfları: yeni e-posta (hesap açılır), kayıtlı e-posta (e-posta onayı), girişli hasta; durum geçişi: gönderiliyor → sonuç → giriş → Konsültasyonlar.
- **Otomasyon:** Engelli. Engel: onay gerekli (talep test sunucusundaki kurumlara iletilir); e-posta kodu (giriş bilgileri ve onay bağlantısı e-postayla gelir).

**Adımlar**
1. A verisiyle formu doldur: bir kategori, bir işlem, öne çıkan bir yer, bir bütçe çipi; "Formu tamamladığımda hesabım da oluşturulsun" işaretli. "Teklifleri başlat →"a dokun.
2. Sonuç ekranını oku.
3. "Giriş yap, teklifleri gör"e dokun; giriş penceresinde e-postayla gelen bilgilerle giriş yap.
4. Pencereyi yeniden aç.
5. Misafir olarak B verisiyle (kayıtlı e-posta) aynı akışı gönder.
6. C: hasta hesabıyla formu doldurup gönder; sonuç ekranındaki düğmeye dokun.
7. İnterneti kapatıp bir formu göndermeyi dene.

**Beklenen sonuç**
- 1: Düğmede yükleniyor göstergesi; ardından sonuç ekranı.
- 2: İlerleme satırında "Tamamlandı". Başlık "Talebin {{sayı}} doğrulanmış doktor ve kliniğe iletildi" (sunucu sayı göndermezse "Talebin doğrulanmış doktor ve kliniklere iletildi"). Altında "{{işlemler}} · {{yerler}} · {{zaman}}. Hepsi lisansı doğrulanmış." Yeşil kutuda "Hesabın açıldı · {{telefonun ilk 3 hanesi}} ••• •• {{son 2 hane}} · {{e-posta}}" ve "Giriş bilgilerin e-postana gitti. Giriş yap." Zaman çizelgesi: "Şimdi / Talep düştü", "Bugün / İlk teklifler", "48 saat / Tüm teklifler uygulamanda". Alttaki düğme "Giriş yap, teklifleri gör".
- 3: Teklif penceresi kapanır, giriş penceresi açılır. Giriş tamamlanınca "Konsültasyonlar" ekranı açılır ve bu talebin ayrıntı penceresi gelir (doğrulanmalı). Giriş penceresi girişsiz kapatılırsa yönlendirme düşer, misafir ana sayfasında kalınır.
- 4: Form temiz başlar ("Adım 1 / 4"); önceki seçimler yoktur.
- 5: Başlık "Talebini e-postandan onayla"; mavi kutuda "Bu e-postayla kayıtlı bir hesabın var" ve "Talebini onaylaman için {{e-posta}} adresine bir bağlantı gönderdik. Onayladığında talebin doktor ve kliniklere iletilir." Hesap açıldı kutusu yoktur.
- 6: Hesap kutusu yoktur; düğme "Teklifleri gör" ve doğrudan "Konsültasyonlar" ekranını açar. Seçilen bütçe talebe yazılır (Talebim'de "Bütçe aralığı", TC-TEKLIF-009; doğrulanmalı).
- 7: İletişim adımında kalınır; üstte "Talebin gönderilemedi" ve "Bilgilerini kontrol edip tekrar dene; sorun sürerse WhatsApp'tan yazabilirsin." Girilenler silinmez. Sunucu bir alanı reddederse (ör. e-posta) hata o alanın altında sunucunun metniyle görünür, genel kart çıkmaz.

### TC-TEKLIF-009 · Talebim: durum, özet, teklif sıralaması ve geri alınamaz klinik seçimi

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Hasta · **İlgili risk:** #14
- **Ön koşul ve test verisi:** Hasta hesabına ait, en az iki kurumun teklif verdiği bir talep (biri fiyatlı, biri fiyatsız; puanları farklı) ve teklifsiz ikinci bir talep; talep numaraları bilinir. Talebim'i uygulamada açan düğme yoktur: `medifinder://my-request/{{numara}}` bağlantısıyla, giriş bağlantısının devamıyla ya da push ile açılır (README, "Bağlantı açmak").
- **Teknik:** Durum geçişi: talep gönderildi → teklifler geliyor → klinik seçildi; karar tablosu: teklif sayısı × sıralama.
- **Otomasyon:** Engelli. Engel: test verisi (kurumların teklif verdiği talep, durumları panelden ilerletme); onay gerekli (klinik seçimi geri alınamaz ve kuruma görünür).

**Adımlar**
1. Hasta hesabıyla girişliyken teklifsiz talebin bağlantısını aç.
2. Teklifli talebin bağlantısını aç; üst kartı ve "Talep özeti"ni oku.
3. "Fiyata göre" ve "Puana göre" çiplerine sırayla dokun.
4. Bir teklifte "Mesaj gönder"e dokun; geri dön.
5. Bir teklifte "Bu kliniği seç"e dokun; açılan pencereyi kapat. Yeniden dokun ve "Evet, seç"e dokun.
6. Diğer tekliflere bak; ekranı aşağı çekerek yenile.
7. Aynı talepte başka bir cihazdan ya da panelden seçim yapılmışken eski ekrandan başka bir kliniği seçmeyi dene (doğrulanmalı: nasıl kurulur).

**Beklenen sonuç**
- 1: Başlık "Talebim". Durum kartı "Talep gönderildi" (mavi) ve "{{n}} kliniğe iletildi · en fazla 3". Teklif listesi "Teklifler (0)", altında "Henüz teklif yok" ve "Klinikler genellikle 48 saat içinde yanıt verir. Teklif gelince sana haber vereceğiz." Yüklenirken iskelet görünür.
- 2: Durum "Teklifler geliyor". "Talep özeti" satırları: "İşlem", "Şehir / ülke", "Bütçe aralığı", "Ne zaman" (Türkçe, ör. "En kısa sürede"), "Talep tarihi"; boş değerde ham "null" görünmez. Durum "48 saatte teklif gelmedi, yeni kliniklere iletildi" ise kart turuncu, "Tamamlandı" ise yeşildir.
- 3: Sıralama çipleri yalnız birden çok teklifte görünür. "Fiyata göre" düşükten yükseğe, fiyatsız teklifler sonda ("Fiyat belirtilmedi"); "Puana göre" yüksekten düşüğe, puansızlar sonda.
- 4: O kurumla, talebe bağlı sohbet açılır.
- 5: Pencerede "{{klinik}} seçilsin mi? Bu seçim sonradan değiştirilemez." ve "Evet, seç". Kapatınca hiçbir şey değişmez. Onaydan sonra "Klinik seçildi" bildirimi; kartta "Seçilen klinik".
- 6: Diğer tekliflerde "Bu kliniği seç" kilitlidir; yenilemeden sonra seçim korunur. Açık talepte ekran 60 saniyede bir kendini tazeler.
- 7: Seçim yapılmaz; "Bu talep için zaten bir klinik seçilmiş." bilgisi çıkar ve ekran tazelenip gerçek seçimi gösterir. Talebim'de iptal düğmesi yoktur.

### TC-TEKLIF-010 · Talebim bağlantısı: başka hesabın talebi ve misafir

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** Hasta, misafir · **İlgili risk:** #14, #9
- **Ön koşul ve test verisi:** Hasta hesabı; hesaba ait olmayan ya da var olmayan bir talep numarası (ör. 99999999). Bağlantı `medifinder://my-request/99999999` (Android'de `adb shell am start -a android.intent.action.VIEW -d …`).
- **Teknik:** Hata tahmini: başkasının kaydı, var olmayan kayıt, oturumsuz erişim.
- **Otomasyon:** Yazılabilir: hasta hesabıyla ve misafir; bağlantıyla açılır, yalnız okur.

**Adımlar**
1. Hasta hesabıyla girişliyken bağlantıyı aç.
2. Geri dön.
3. Çıkış yapıp misafirken aynı bağlantıyı aç.

**Beklenen sonuç**
- 1: "Talebim" başlıklı ekranda "Talep bulunamadı" ve "Bu talep bu hesaba ait değil ya da artık yok."; "Tekrar dene" yoktur. Sunucu 404 yerine 403 dönerse genel hata ve "Tekrar dene" çıkar (doğrulanmalı).
- 2: Açıldığı yere ya da ana sekmelere dönülür.
- 3: Misafire giriş penceresi açılır ya da "Talep bulunamadı" gösterilir; ekran boş kalmaz. Olası hata: misafirde talep sorgusu hiç çalışmıyor (`consultation/hooks.ts` 293–301, `enabled` oturuma bağlı) ve bağlantı çözücüsünde misafir kontrolü yok (`utils/deeplink.ts` 164–166); ekranda yalnız "Talebim" başlığı ve boş alan kalıyor olabilir.

### TC-TEKLIF-011 · Hastanın Konsültasyonlar listesi: filtreler, ayrıntı penceresi ve talebi iptal etme

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Hasta · **İlgili risk:** #14, #6
- **Ön koşul ve test verisi:** Hasta hesabı. 3–6. adımlar için hesapta bir kuruma ya da hekime gönderilmiş, "Beklemede" durumunda bir talep (profilden gönderilir, TC-TEKLIF-012) ve yanıtlanmış (onaylı) bir talep.
- **Teknik:** Durum geçişi: beklemede → iptal edildi; karar tablosu: durum × düğmeler.
- **Otomasyon:** Kısmen: `maestro/flows/quote/patient-consultations-filters.yaml` (1–2: başlık, sayılı çipler, Tümü = Yeni + Yanıtlandı, çipe göre süzme, talep yoksa boş durum, aşağı çekerek yenileme); `maestro/flows/quote/patient-consultation-submit-cancel.yaml` (3–4: kendi hekimimize gönderilen talebin kartı, ayrıntısı, "Vazgeç" ve iptal; yalnız Android, TC-TEKLIF-015). Engel: test verisi (yanıtlanmış talep: 6. adım); erişilebilirlik düzeltmesi (iOS'ta ayrıntı penceresinin içi görünmüyor).

**Adımlar**
1. "Sen" sekmesinde "Konsültasyonlar" bölümünün "Tümünü gör"üne dokun (ya da "Sağlığım" > "Konsültasyonlar").
2. "Tümü", "Yeni", "Yanıtlandı" çiplerine sırayla dokun; listeyi aşağı çekerek yenile.
3. Beklemedeki talebin kartına bak, sonra karta dokun.
4. "Talebi iptal et"e dokun; açılan pencerede "Vazgeç"e dokun. Yeniden aç ve "Talebi iptal et"i onayla.
5. İptal edilen talebi yeniden aç.
6. Yanıtlanmış talebin kartındaki "Mesajlara Git"e dokun.

**Beklenen sonuç**
- 1: Başlık "Konsültasyonlar"; çipler sayılarıyla: "Tümü (n)", "Yeni (n)", "Yanıtlandı (n)". Talep yoksa "Henüz konsültasyon yok" ve "Bir doktordan onay aldığında burada görünecek." Yüklenemezse hata ve "Tekrar dene".
- 2: Liste çipe göre süzülür; çip sayıları toplamla tutarlıdır.
- 3: Kartta kurumun ya da hekimin adı (genel talepte "Genel talep"), işlem, durum "Beklemede" ve pasif "Yanıt bekleniyor" düğmesi. Dokununca "Konsültasyon Detayı" penceresi: "Konsültasyon #{{numara}}", altta "Talebi iptal et" ve "Mesaj gönder". Olası hata: ayrıntı yüklenemezse pencere sonsuza dek dönen göstergede kalıyor (`ConsultationDetailSheet.tsx` 229: `isLoading || !entity`); hata ve "Tekrar dene" görünmeli.
- 4: "Talep iptal edilsin mi?", "Bu işlem geri alınamaz. Klinik bu talebe artık yanıt veremez.", "Vazgeç" / "Talebi iptal et". Vazgeç hiçbir şey değiştirmez. Onaydan sonra "Talep iptal edildi" / "Konsültasyon talebiniz iptal edildi." bildirimi; kartta "İptal edildi".
- 5: Pencerede "Talebi iptal et" yoktur; iptal edilmiş talebe mesaj düğmesi pasif kalır.
- 6: Kurumla, talebe bağlı sohbet açılır.

### TC-TEKLIF-012 · Konsültasyon formu: adım doğrulamaları ve gönderim sonucu

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** Misafir, hasta · **İlgili risk:** #14, #12
- **Ön koşul ve test verisi:** Genel form: arama sonuçlarındaki teklif kartından ya da "Yakınımdakiler" kartından açılır (doğrulanmalı: ekranda ilk görünen giriş). Hedefli form: bir hekim ya da kurum profilinin "Genel bakış" sekmesindeki hizmet "Teklif al"ı. Gönderim adımları (5–7) yalnız tester karar verince, yeni e-posta ve ekibin numarasıyla.
- **Teknik:** Denklik sınıfları: genel / hedefli form; ad soyad tek kelime, iki kelime; geçersiz e-posta; hata tahmini: aynı kuruma ikinci talep.
- **Otomasyon:** Yazılabilir: misafir, 1–4 (yalnız doğrulamalar; gönderilmez). Engel: onay gerekli (5–7: talep kuruma iletilir).

**Adımlar**
1. Genel formu aç ("Konsültasyon" başlığı). Servis seçmeden "Sonraki Adım (1/3)"e dokun.
2. Bir servis seçip ilerle; ülke seçmeden "Sonraki Adım (2/3)"e dokun.
3. Bir ülke seçip ilerle. "Ad soyad"a tek kelime, "E-posta adresi"ne "qa@" yaz, telefonu boş bırak ve "Konsültasyon talebi oluştur"a dokun.
4. Hedefli formu bir profilden aç; ilk adımın düğmesine bak.
5. Genel formu geçerli bilgilerle gönder; açılan pencerede "Geri dön"e dokun.
6. Hedefli formu gönder ve 5 saniye bekle.
7. Aynı kuruma, ilk talep yanıtlanmadan ikinci bir talep gönder.

**Beklenen sonuç**
- 1: "Hangi tedavi ile ilgileniyorsunuz?" adımında kalınır; "Lütfen en az bir servis seçin".
- 2: "Tedavi konumunu seçin" adımında "Lütfen bir ülke seçin"; "Bütçe aralığı" ve "Zaman aralığı" alanları bu adımdadır.
- 3: "Size nasıl ulaşabiliriz?" adımında "Adınızı ve soyadınızı girin", "Geçerli bir e-posta adresi girin", "Telefon numarası gerekli". Girişli hastada ad soyad ve e-posta hesaptan dolu gelir.
- 4: Hedefli formda ülke adımı yoktur: düğme "Sonraki Adım (1/2)"; ilk adımda "MediFinder, sizi mevcut en iyi kliniklerle eşleştirmek için ziyaret ettiğiniz profili referans olarak kullanacak." notu görünür.
- 5: "Talebiniz alındı" ve "Sizi uygun sağlık profesyonelleri ve kliniklerle eşleştiriyoruz."; "Geri dön" Ana Sayfa'yı açar.
- 6: Tam ekran başarı görünür ve 5 saniyede kendiliğinden kapanır; profilden önceki ekrana dönülür.
- 7: "Gönderim başarısız" ve "Bu sağlayıcı için zaten bekleyen bir konsültasyon talebiniz var. Yeni bir talep göndermeden önce yanıt beklemeniz gerekiyor." Bağlantı yokken metin "Talep gönderilemedi. Lütfen bağlantınızı kontrol edip tekrar deneyin."; girilenler silinmez.

### TC-TEKLIF-013 · Misafirde ana sayfa kartı ve profil düğmesi aynı konsültasyon formunu açar

- **Öncelik:** P1 · **Rol:** Misafir · **İlgili risk:** #12, #14
- **Sürüm:** 1.6.6 (40) ve sonrası (`e1302fb3`): profilin "Ücretsiz konsültasyon talep et"i misafire de formu açıyor (MF-5397); önceki paketlerde giriş penceresini açıyordu, ana sayfa kartı ise formu.
- **Ön koşul ve test verisi:** Misafir ana sayfası. "Yakınımdakiler"de en az bir kurum ya da hekim kartı (sunucudan gelir; ilk kart kullanılır).
- **Teknik:** Karar tablosu: misafir × üç konsültasyon girişi (ana sayfa kartı, profilin üst düğmesi, hizmetin "Teklif al"ı); hata tahmini: girişe göre değişen koruma.
- **Otomasyon:** Otomatik: `maestro/flows/quote/guest-consultation-entry-points.yaml` (1–4; yalnız Android). Kartın adı kartın etiketinden okunur ve profilde aranır. 4. adım yalnız ilk kartın profilinde hizmet varsa denenir. Hiçbir form gönderilmez.

**Adımlar**
1. Ana Sayfa'da "Yakınımdakiler"in ilk kartında "Konsültasyon al"a dokun; açılan ekrana bak, gönderme ve geri dön.
2. Aynı kartın "Profil"ine dokun.
3. Profilde "Ücretsiz konsültasyon talep et"e dokun; açılan ekrana bak, gönderme ve geri dön.
4. Profilde hizmet varsa, "Genel Bakış"taki ilk hizmetin "Teklif al"ına dokun; geri dön.

**Beklenen sonuç**
- 1: Giriş penceresi ("Medifinder'a Hoş Geldiniz") açılmaz. "Talep Gönder" başlıklı form açılır: profil notu ("MediFinder, sizi mevcut en iyi kliniklerle eşleştirmek için ziyaret ettiğiniz profili referans olarak kullanacak."), "Hangi tedavi ile ilgileniyorsunuz?", "Servis seçin", "Ek Not" ve "Sonraki Adım (1/2)". Geri dönünce ana sayfa.
- 2: Kartta yazan kurumun ya da hekimin profili açılır.
- 3: 1. adımdaki formun aynısı açılır; giriş penceresi açılmaz. Geri dönünce profil.
- 4: Aynı form, dokunulan hizmet seçili olarak ("Servis seçin" yerine hizmetin adı) açılır.

### TC-TEKLIF-014 · Misafir profilden konsültasyon talebi gönderir

- **Öncelik:** P1 · **Rol:** Misafir · **İlgili risk:** #12, #14
- **Sürüm:** 1.6.6 (40) ve sonrası (`e1302fb3`): misafir profilden forma ulaşabiliyor (MF-5397). Sunucu tarafı: MF-5380 (misafir talebi kabul eden servis).
- **Ön koşul ve test verisi:** Misafir. Hedef profil: kendi test hekim hesabımızın profili (talep yalnız bizim hesabımıza düşer; otomasyon kullanıcı adını, adı ve ilk hizmeti koşu sırasında sunucudan okur). E-posta: ekibin test posta kutusunun takma adı (otomasyonda hasta hesabının adresine "+misafir" eklenir). Telefon: hiçbir operatörün kullanmadığı +90 500 000 53 97 (README'deki "ekibin numarası" kuralından bilinçli sapma: talep yalnız bizim hekimimize gider).
- **Teknik:** Durum geçişi: profil → form (2 adım) → gönderim → sonuç; denklik sınıfı: oturumsuz kullanıcı.
- **Otomasyon:** Otomatik: `maestro/flows/quote/guest-consultation-submit.yaml` (1–4; known-bug, yalnız Android). Bilinen hata düzelince akış etiketi regression olur; misafir talebi iptal edemediği için her koşu hekimimizde bekleyen bir talep bırakır.

**Adımlar**
1. Hekim profilini aç ve "Ücretsiz konsültasyon talep et"e dokun.
2. Profilin hizmetlerinden birini seç, "Ek Not"a kısa bir not yaz ve "Sonraki Adım (1/2)"ye dokun.
3. "Size nasıl ulaşabiliriz?" adımına bak; "Ad soyad", "E-posta adresi", telefon kodu ve numarası, "Bulunduğunuz ülke" alanlarını doldur.
4. "Konsültasyon talebi oluştur"a dokun.

**Beklenen sonuç**
- 1: Giriş penceresi değil, "Talep Gönder" formu açılır (TC-TEKLIF-013).
- 2: Seçilen hizmet alanda görünür; ikinci adıma geçilir.
- 3: Ad soyad ve e-posta boş gelir (ipuçları "Adınız ve soyadınız", "E-posta adresiniz"). Telefon kodu ve ülke boş ("Kod", "Ülke seçin") ya da cihaza göre "+90" ve "Türkiye" dolu gelebilir (emülatörde iki türlü de görüldü). Doldurulunca alan hatası kalmaz.
- 4: Tam ekran "Talebiniz alındı" ve "Sizi uygun sağlık profesyonelleri ve kliniklerle eşleştiriyoruz." görünür; 5 saniyede kendiliğinden kapanır ve profilden önceki ekrana dönülür. Bilinen hata (2026-11-11, 1.6.7 (250), test sunucusu): "Gönderim başarısız" ve "Authentication credentials were not provided." açılır, talep oluşmaz. Sunucu `POST /consultation/create/` isteğini oturumsuz olarak 401 ile reddediyor (şemada yalnız oturumlu); MF-5380 "Done" görünse de test sunucusunda etkin değil. Aynı sonuç ana sayfa kartından açılan formda da görülür.

### TC-TEKLIF-015 · Hasta profilden konsültasyon talebi gönderir, talebi görür ve iptal eder

- **Öncelik:** P1 · **Rol:** Hasta · **İlgili risk:** #12, #14, #6
- **Ön koşul ve test verisi:** Hasta hesabıyla oturum. Hedef profil: kendi test hekim hesabımızın profili (talep yalnız bizim hesabımıza düşer ve sonunda iptal edilir). Hastanın bu hekime bekleyen talebi olmamalı (varsa önce iptal edilir; otomasyon bunu kendisi yapar). Hesapta telefon yoksa +90 500 000 53 97 yazılır.
- **Teknik:** Durum geçişi: talep yok → beklemede → iptal edildi; karar tablosu: durum × profil düğmesi.
- **Otomasyon:** Otomatik: `maestro/flows/quote/patient-consultation-submit-cancel.yaml` (1–8; yalnız Android: hizmet listesi, ayrıntı ve iptal sorusu alttan açılan pencereler). Hekim hesabının kullanıcı adı, adı ve ilk hizmeti koşu sırasında sunucudan okunur (`maestro/scripts/account-profile.js`). Yarıda kalmış bir koşunun bıraktığı bekleyen talebi başta iptal eder.

**Adımlar**
1. Hekim profilinde "Ücretsiz konsültasyon talep et"e dokun; profilin hizmetlerinden birini seç, "Ek Not"a kısa bir not yaz ve "Sonraki Adım (1/2)"ye dokun.
2. "Size nasıl ulaşabiliriz?" adımına bak; boş alan varsa doldur.
3. "Konsültasyon talebi oluştur"a dokun ve 5 saniye bekle.
4. Hekimin profilini yeniden aç; düğmeye bak. Profili aşağı çekerek yenile ve düğmeye yeniden bak.
5. "Sen" > "Konsültasyonlar" bölümünün "Tümünü gör"üne dokun.
6. Bu hekimin "Beklemede" kartına dokun; ayrıntıya bak. "Talebi iptal et"e, açılan soruda "Vazgeç"e dokun.
7. Kartı yeniden aç; "Talebi iptal et"e ve soruda "Talebi iptal et"e dokun.
8. Hekimin profilini yeniden açıp yenile; düğmeye bak.

**Beklenen sonuç**
- 1: "Talep Gönder" formu profil notuyla açılır; seçilen hizmet alanda görünür; ikinci adıma geçilir.
- 2: Ad soyad ve e-posta hesaptan dolu gelir (e-posta hesabın adresi); telefon kodu "+90" ve ülke hesaptan gelir. Hesapta telefon yoksa numara alanı boştur.
- 3: Tam ekran "Talebiniz alındı" ve "Sizi uygun sağlık profesyonelleri ve kliniklerle eşleştiriyoruz."; 5 saniyede kendiliğinden kapanır, form ve profil kapanır, profilden önceki ekrana dönülür.
- 4: "Ücretsiz konsültasyon talep et" pasiftir (soluk). Olası hata (2026-11-11, 1.6.7 (250), iki koşuda görüldü): yenilemeden önce düğme hâlâ etkin (mavi) görünüyor; sunucu o anda `has_consultation: true` diyor, aşağı çekip yenileyince pasifleşiyor. Etkin görünen düğmeyle ikinci talep gönderilirse "zaten bekleyen bir konsültasyon talebiniz var" hatası beklenir (doğrulanmalı; TC-TEKLIF-012 7).
- 5: En üstte hekimin kartı: "<hekimin adı>", seçilen hizmet, "TR", "Beklemede", tarih ve pasif "Yanıt bekleniyor".
- 6: "Konsültasyon Detayı": "Konsültasyon #<numara>", "Yeni", hastanın adı, telefonu ve e-postası, "Talep özeti" ("İlgilendiği işlemler"de seçilen hizmet), "Hastanın mesajı"nda not; altta "Talebi iptal et" ve "Mesaj gönder". Soru: "Talep iptal edilsin mi?", "Bu işlem geri alınamaz. Klinik bu talebe artık yanıt veremez.", "Vazgeç" / "Talebi iptal et". "Vazgeç" soruyu ve ayrıntıyı kapatır; kart "Beklemede" kalır.
- 7: "Talep iptal edildi" / "Konsültasyon talebiniz iptal edildi." bildirimi; kart "İptal edildi" olur.
- 8: Düğme yeniden etkindir; yeni bir talep gönderilebilir.
