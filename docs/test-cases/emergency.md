# Acil durum penceresi

Kimlik öneki: `TC-ACIL`. Ana Sayfa > "Hızlı erişim" > "Acil durum" ile açılan "Acil Yardım" penceresi: ülkeye göre ambulans numarası, arama düğmesi, en yakın hastane ve eczane, konum izni. Okuma kuralları: `README.md`.

**Sürüm:** 1.6.5 (15) ve sonrası (`3d8d89e3`): Acil durum penceresi bu sürümde geldi; dosyadaki bütün senaryolar için geçerli.

## Güvenlik kuralı

- **Gerçek bir telefonda "{{number}} Acil Çağrı" düğmesine hiçbir koşulda dokunulmaz.** Acil numaralar SIM'siz ve uçak modunda da aranabilir; deneme amaçlı arama gerçek bir acil hattı meşgul eder.
- Arama düğmesi yalnız simülatörde denenir; simülatör arama yapamaz ve uyarı gösterir.
- Gerçek cihazda yalnız düğmenin metni okunur (doğru numara mı).

**Ortak ön koşullar**
- Pencere misafir dahil herkese açıktır. Simülatörde konum Features > Location menüsünden ayarlanır; test koşuları İstanbul'la başlar.
- Pencere içeriği erişilebilirlik ağacında görünmüyor: `emergency/emergency-sheet.yaml` yalnız pencerenin açıldığını görür, VoiceOver kullanıcıları içeriğe ulaşamıyor (`docs/testid-request.md` §1).
- Ülke tespiti: son 15 dakikadaki başarılı tespit → konum izni varsa GPS ve Google ile ülke kodu → hiçbiri yoksa 112. Cihaz bölgesi ve hesabın ülkesi kullanılmaz (`src/app/screens/emergency/hooks/useEmergencyActions.ts`, `src/hooks/useCurrentCountry.ts`).

## Senaryo listesi

| Kimlik | Başlık | Öncelik | Otomasyon |
|---|---|---|---|
| TC-ACIL-001 | Pencerenin içeriği | P0 | kısmen otomatik; kalanı yazılabilir; engel: erişilebilirlik düzeltmesi |
| TC-ACIL-002 | Ülkeye göre ambulans numarası | P0 | engelli: erişilebilirlik düzeltmesi |
| TC-ACIL-003 | Arama düğmesi (yalnız simülatör) | P1 | engelli: erişilebilirlik düzeltmesi |
| TC-ACIL-004 | Konum izni yokken | P1 | engelli: erişilebilirlik düzeltmesi |
| TC-ACIL-005 | En yakın hastane ve eczane | P0 | engelli: erişilebilirlik düzeltmesi |
| TC-ACIL-006 | Konum alınamazsa | P2 | engelli: erişilebilirlik düzeltmesi |
| TC-ACIL-007 | VoiceOver ile erişim | P1 | elle kalır |

---

### TC-ACIL-001 · Pencerenin içeriği

- **Öncelik:** P0 · **Rol:** Misafir; hasta · **İlgili risk:** #6, #11
- **Ön koşul ve test verisi:** Konum izni verilmiş, simülatör konumu İstanbul.
- **Teknik:** Denklik sınıfları: misafir ve girişli kullanıcı.
- **Otomasyon:** Kısmen: `maestro/flows/emergency/emergency-sheet.yaml` pencerenin açıldığını kontrol eder (1). Kalanı yazılabilir (3: aşağı çekerek ve arka plana dokunarak kapanış). Engel: erişilebilirlik düzeltmesi (2, 4: pencerenin içeriği).

**Adımlar**
1. Ana Sayfa → "Hızlı erişim" → "Acil durum".
2. Pencereyi oku; satırların dolmasını bekle.
3. Pencereyi aşağı çekerek kapat; yeniden aç ve arka plana dokunarak kapat.
4. Aynısını hasta hesabıyla yap.

**Beklenen sonuç**
- 1: "Hızlı erişim"in ilk öğesi "Acil durum"; dokununca "Acil Yardım" penceresi açılır.
- 2: Kırmızı düğme "112 Acil Çağrı" / "Doğrudan bağlan". Hastane ve eczane satırları: aranırken "En yakın aranıyor…", bulununca "{kategori} · {{km}} km" (bir ondalık); ad gelmezse "En Yakın Hastane" / "En Yakın Eczaneler".
- 3: Pencerede kapatma düğmesi yoktur; iki yolla da kapanır.
- 4: İçerik aynı.

### TC-ACIL-002 · Ülkeye göre ambulans numarası

- **Öncelik:** P0 · **Rol:** Misafir · **İlgili risk:** #11
- **Ön koşul ve test verisi:** Yalnız simülatör. Konum izni verilmiş. Her satırdan önce simülatör konumunu değiştir ve 15 dakikalık önbelleği aşmak için uygulamayı kapatıp aç.
- **Teknik:** Denklik sınıfları (ülke grupları) ve sınır değer analizi (15 dakikalık ülke önbelleği).
- **Otomasyon:** Engelli. Engel: erişilebilirlik düzeltmesi (numara pencere içinde).

**Adımlar**

| # | Simülatör konumu | Beklenen düğme |
|---|---|---|
| 1 | İstanbul | "112 Acil Çağrı" |
| 2 | Londra | "999 Acil Çağrı" |
| 3 | New York | "911 Acil Çağrı" |
| 4 | Paris | "15 Acil Çağrı" |
| 5 | Dubai | "998 Acil Çağrı" |
| 6 | Tokyo | "119 Acil Çağrı" |
| 7 | Sidney | "000 Acil Çağrı" |
| 8 | Konum izni yok (izni reddedilmiş kurulum) | "112 Acil Çağrı" (ülke bulunamazsa varsayılan) |
| 9 | Önce İstanbul'da pencereyi aç; uygulamayı kapatmadan konumu Londra yap ve 5 dk içinde yeniden aç | "112" kalır (önbellek); 15 dk sonra yeniden açınca "999" |

**Beklenen sonuç**
- Her satır tablodaki gibi (numaralar `src/constants/emergencyNumbers.ts`, 249 ülke).
- 9. satır: önbellek yüzünden ülke değişikliği 15 dakikaya kadar yansımayabilir. Sağlık turizmi uygulamasında yurt dışına inen kullanıcı için risk; gözlenen süreyi rapora yaz.
- Konum izni verildikten sonra açık pencerede numara yenilenmiyor; pencere kapatılıp açılmalı (olası hata, TC-ACIL-004).

### TC-ACIL-003 · Arama düğmesi (yalnız simülatör)

- **Öncelik:** P1 · **Rol:** Misafir · **İlgili risk:** #11
- **Ön koşul ve test verisi:** **Yalnız simülatör.**
- **Teknik:** Denklik sınıfları: arama başlatılabilir (gerçek cihaz, denenmez) ve başlatılamaz (simülatör).
- **Otomasyon:** Engelli: yalnız simülatörde; gerçek cihazda hiçbir koşulda otomatikleştirilmez. Engel: erişilebilirlik düzeltmesi (arama düğmesi pencere içinde).

**Adımlar**
1. Simülatörde pencereyi aç, "112 Acil Çağrı"ya dokun.
2. Gerçek cihazda yalnız düğmenin metnini oku; **dokunma**.

**Beklenen sonuç**
- 1: Uyarı "Çağrı açılamadı" / "Telefon çeviricisini açıp yerel acil tıbbi numarayı elle arayın." → "Tamam"; uygulama çalışmaya devam eder.
- 2: Numara TC-ACIL-002'deki ülkesiyle uyumlu.
- Not: uygulama `tel:` bağlantısını önceden kontrol etmeden açar ve kendi onay penceresini göstermez; gerçek cihazdaki davranış işletim sistemine bağlıdır ve test edilmez.

### TC-ACIL-004 · Konum izni yokken

- **Öncelik:** P1 · **Rol:** Misafir · **İlgili risk:** #11
- **Ön koşul ve test verisi:** Konum izni hiç sorulmamış temiz kurulum; ikinci koşuda izin "Asla" (reddedilmiş).
- **Teknik:** Durum geçişi: izin sorulmadı → verildi / reddedildi.
- **Otomasyon:** Engelli. Engel: erişilebilirlik düzeltmesi (izin düğmesi ve satırlar pencere içinde).

**Adımlar**
1. Pencereyi aç.
2. "Konum İznini Ver" → sistem penceresinde izin ver.
3. Pencereyi kapatıp yeniden aç.
4. İzni reddedilmiş kurulumda pencereyi aç → "Konum İznini Ver".
5. Aynı kurulumda "En Yakın Hastane" satırının yerine çıkan düğmeye ya da satıra dokun.

**Beklenen sonuç**
- 1: Satırların yerine "Konum İznini Ver" düğmesi; ambulans düğmesi "112 Acil Çağrı" ile görünür.
- 2: İzin verilir. Olası hata: pencere kendini yenilemiyor; satırlar ve ülkeye göre numara pencere kapatılıp açılana kadar görünmüyor.
- 3: Satırlar dolar.
- 4–5: Uyarı "Konum Hatası" / "Yakındaki tesisleri göstermek için lütfen konum erişimine izin verin."; Ayarlar'a götüren düğme yok.

### TC-ACIL-005 · En yakın hastane ve eczane

- **Öncelik:** P0 · **Rol:** Misafir; hasta · **İlgili risk:** #11
- **Ön koşul ve test verisi:** Konum izni verilmiş; simülatör konumu İstanbul. İzleme izni (ATT) hiç sorulmamış kurulum (ilk değer anında çıkar).
- **Teknik:** Denklik sınıfları: hastane (acil servisli önce) ve eczane.
- **Otomasyon:** Engelli: sonuç ekranı okunabilir, ama ona pencerenin satırlarından gidiliyor. Engel: erişilebilirlik düzeltmesi (1, 4: hastane ve eczane satırları pencere içinde).

**Adımlar**
1. Pencerede hastane satırına dokun.
2. ATT penceresi çıkarsa "Uygulamadan Takip Etmemesini İste".
3. Sonuç listesini oku; ilk üç sonucun şehrine ve mesafesine bak.
4. Geri dön, pencereyi aç, eczane satırına dokun.

**Beklenen sonuç**
- 1: Pencere hemen kapanır; arama sonuçları "Kuruluşlar" görünümünde, "En yakın" sıralı açılır.
- 2: ATT bu ekranın ilk açılışında bir kez çıkabilir; reddedince liste çalışmaya devam eder.
- 3: Sonuçlar İstanbul'daki hastaneler; acil servisli hastane 50 km içinde varsa yalnız acil servisliler gelir. İlk sonuç başka bir şehirde ya da ülkedeyse hata kaydı aç (bulgu: Keşfet > Doktor'da İstanbul konumuyla Amsterdam'daki bir doktor ilk sırada görüldü; doğrulanmalı).
- 4: Eczaneler en yakından sıralı.

### TC-ACIL-006 · Konum alınamazsa

- **Öncelik:** P2 · **Rol:** Misafir · **İlgili risk:** #11
- **Ön koşul ve test verisi:** Konum izni verilmiş; simülatör konumu "None".
- **Teknik:** Denklik sınıfları: izin var ama konum yok.
- **Otomasyon:** Engelli. Engel: erişilebilirlik düzeltmesi (hastane satırı pencere içinde).

**Adımlar**
1. Pencereyi aç; hastane satırına dokun.

**Beklenen sonuç**
- Doğru davranış: kullanıcıya konumun alınamadığı söylenir.
- Olası hata (kodda kesin): GPS 15 sn içinde yanıt vermezse dokunuş sessizce hiçbir şey yapmıyor; bekleme göstergesi de yok. Gözleneni yaz.

### TC-ACIL-007 · VoiceOver ile erişim

- **Öncelik:** P1 · **Rol:** Misafir · **İlgili risk:** #6
- **Ön koşul ve test verisi:** Gerçek iPhone, VoiceOver açık (Ayarlar > Erişilebilirlik). Bu senaryo erişilebilirlik düzeltmesi geldiğinde düzeltmenin doğrulamasıdır; bugün kalır.
- **Teknik:** Denklik sınıfları: dokunarak ve ekran okuyucuyla kullanım.
- **Otomasyon:** Elle kalır: VoiceOver'ı dinleyerek gerçek iPhone'da yapılır; erişilebilirlik düzeltmesinin doğrulamasıdır.

**Adımlar**
1. VoiceOver ile Ana Sayfa'da "Acil durum"u bul ve aç.
2. Sağa kaydırarak penceredeki öğeleri sırayla dinle.

**Beklenen sonuç**
- Doğru davranış: VoiceOver başlığı, "Ambulans Ara" etiketli arama düğmesini (numarasıyla) ve hastane, eczane satırlarını ayrı ayrı okur. **Arama düğmesini çift dokunarak etkinleştirme.**
- **Bilinen hata:** VoiceOver bugün yalnız "Bottom Sheet" diyor, içeriğe ulaşılamıyor. Düzeltme gelene kadar bu senaryo kalır ve raporda erişilebilirlik hatası olarak yer alır.
