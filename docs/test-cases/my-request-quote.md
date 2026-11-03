# "Ücretsiz teklif al", Talebim ve konsültasyon talepleri

Kimlik öneki: `TC-TEKLIF`. Ana Sayfa'daki "Ücretsiz teklif al" formu (misafir ve girişli), sonuç ve bütçe, form taslağı, KVKK bağlantıları, teklif → hesap → giriş bağlantısı → Talebim zinciri, Talebim'de klinik seçimi, profilden ve arama sonuçlarından açılan konsültasyon formu (`GeneralConsultation`), hastanın konsültasyon listesi ve iptal. Kurum tarafı (onay, ret, lead): `lead-pool.md`. Okuma kuralları: `README.md`.

## Senaryo listesi

| Kimlik | Başlık | Öncelik | Otomasyon |
|---|---|---|---|
| TC-TEKLIF-001 | Teklif özetinde seçilen yerler ülkeye göre gruplu | P1 | yazılabilir |
| TC-TEKLIF-002 | Kategori kartında "Popüler" rozeti adın üstünde | P2 | elle kalır |
| TC-TEKLIF-003 | Konsültasyon formunda Android geri tuşu bir önceki adıma döner | P1 | yazılabilir |

**Ortak ön koşullar**
- Test ortamı (apiv3): kullanımdaki test paketi. Emülatör `MF_QA_Pixel` (Türkçe, konum İstanbul).
- Misafir yeterlidir (TC-GIRIS-016). Form gönderilmez: gönderim test hesaplarımızın dışında görünen veri yazar (onay gerekli).
- Yerler, kategoriler ve kurumlar sunucudan gelir; senaryolar ekranda ilk görüneni kullanır.

### TC-TEKLIF-001 · Teklif özetinde seçilen yerler ülkeye göre gruplu

- **Durum:** Taslak (1.6.6 (40), `9ad24e77`): koddan yazıldı, ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Misafir · **İlgili risk:** #14
- **Sürüm:** 1.6.6 (40) ve sonrası (`9ad24e77`): ülkeye göre gruplu özet bu sürümde geldi (MF-5390); önceki pakette şehirler ülkesiz, tek virgülle yazılıyordu.
- **Ön koşul ve test verisi:** Misafir ana sayfası. En az iki ülkeden yer seçilecek (ör. öne çıkan bir Türkiye şehri ve "başka ülke"den bir Almanya şehri).
- **Teknik:** Denklik sınıfları: tek ülke, iki ülke, ülkenin tamamı, aynı ülkeye iki yoldan seçim.
- **Otomasyon:** Yazılabilir: misafir; form gönderilmez.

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
