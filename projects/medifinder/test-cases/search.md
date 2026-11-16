# Arama ve keşif

Kimlik öneki: `TC-ARAMA`. Keşfet sekmesi (kategoriler, popüler aramalar, ülke çipleri, son ziyaretler), arama odağı (önizleme ve son aramalar), arama sonuçları (sekmeler, filtreler ve sıralama, boş durum), sonuç kartlarındaki konum satırı. Arama, Keşfet ve profil açma otomatik testlerle kontrol ediliyor (`maestro/flows/search/`, `docs/coverage.md`). Bu dosya otomatik testlerin dokunmadığı kısımları tutar. Okuma kuralları: `README.md`.

## Senaryo listesi

| Kimlik | Başlık | Öncelik | Otomasyon |
|---|---|---|---|
| TC-ARAMA-001 | "Tümü" sekmesinde uzmanlar ve kuruluşlar kendi kartlarıyla | P1 | yazılabilir |
| TC-ARAMA-002 | Filtre penceresinde hızlı kaydırma satır seçmez | P1 | yazılabilir |
| TC-ARAMA-003 | Ülke ve hizmet filtresinde yalnız listelenebilir kayıtlar | P2 | yazılabilir |
| TC-ARAMA-004 | "En yakın" sıralaması: konum izni reddedilince "Konum izni gerekli" penceresi | P1 | yazılabilir |
| TC-ARAMA-005 | Keşfet sekmesi: misafir ve hastanın ilk görünümü | P1 | otomatik |
| TC-ARAMA-006 | Keşfet'ten kategori, popüler arama ve ülkeyle sonuçlara geçiş | P2 | yazılabilir |
| TC-ARAMA-007 | Arama odağı: iki karakter sınırı, önizleme sekmeleri ve tüm sonuçlar | P1 | otomatik (bilinen hata BUG-008) |
| TC-ARAMA-008 | Son aramalar: misafirde cihazda, hastada hesapta | P2 | yazılabilir |
| TC-ARAMA-009 | Sonuçlarda "Kullanıcılar" ve "Gönderiler" sekmeleri, boş sonuç | P1 | yazılabilir |
| TC-ARAMA-010 | Uzman sonuçlarında filtre çipleri, sıralama ve "Filtreleri temizle" | P2 | yazılabilir |
| TC-ARAMA-011 | Ana sayfa aramasından Keşfet odağına, yazarken öneriler ve tüm sonuçlar | P0 | yazılabilir |
| TC-ARAMA-012 | Yeni sonuç ekranı: sekmeler, "Filtrele", "Sırala", "Doğrulanmış" ve boş sonuç | P1 | yazılabilir |

**Ortak ön koşullar**
- Test ortamı (apiv3): kullanımdaki test paketi. Emülatör `MF_QA_Pixel` (Türkçe, konum İstanbul).
- Misafir yeterlidir: karşılama ekranında "Misafir olarak devam et" (TC-GIRIS-016), sonra Ana Sayfa'daki arama kutusu.
- Sonuçlar sunucudan gelir ve değişebilir; senaryolar belirli bir ad beklemez. Arama sözcüğü olarak sonuçta hem uzman hem kurum getiren genel bir sözcük kullanılır (ör. "diş").
- Keşfet sekmesi (alttaki ikinci sekme) ile Ana Sayfa'nın arama kutusu ayrı ekranlar açar ama aynı arama odağını ve sonuç ekranını kullanır; senaryolar hangisinden başlandığını söyler.
- Hasta gerektiren adımlar panelin Hesaplar sayfasındaki hasta hesabıyla koşulur. Hastanın arama geçmişi sunucuda tutulur; senaryo kendi eklediği aramaları sonunda "Temizle" ile siler.
- iOS'ta Ana Sayfa'dan açılan ilk sonuç ekranında takip izni (ATT) sorusu çıkabilir (İngilizce, çevrilmemiş); bir kez yanıtlanınca bir daha çıkmaz.

### TC-ARAMA-001 · "Tümü" sekmesinde uzmanlar ve kuruluşlar kendi kartlarıyla

- **Durum:** Taslak (1.6.6 (40), `9ad24e77`): koddan yazıldı, ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Misafir · **İlgili risk:** #11
- **Sürüm:** 1.6.6 (40) ve sonrası (`9ad24e77`): "Tümü"de her bölümün kendi kartı bu sürümde geldi (MF-5396); önceki pakette iki bölüm aynı kart tipiyle çiziliyordu.
- **Ön koşul ve test verisi:** Misafir ana sayfası. Arama sözcüğü "diş".
- **Teknik:** Denklik sınıfları: "Tümü", "Uzman", "Kurum" sekmeleri.
- **Otomasyon:** Yazılabilir: misafir; yalnız okur.

**Adımlar**
1. Ana Sayfa'daki arama kutusuna dokun, "diş" yaz ve aramayı başlat.
2. Sonuçlarda "Tümü" sekmesinin seçili olduğuna bak; listeyi aşağı kaydırarak "Uzmanlar" ve "Kuruluşlar" bölümlerine bak.
3. "Kuruluşlar" bölümündeki ilk karta dokun, sonra geri dön.
4. "Uzman" ve "Kurum" sekmelerine sırayla geç.

**Beklenen sonuç**
- 1–2: Sonuçlar "Tümü" sekmesinde açılır. "Uzmanlar" başlığı altında uzman kartları (kişi fotoğrafı ve unvanıyla), "Kuruluşlar" başlığı altında kurum kartları (kurum görseli ve türüyle) ikili satırlar halinde görünür. Kurumlar uzman kartıyla ya da uzmanlar kurum kartıyla çizilmez; boş kart ya da eksik ad görünmez. Her 8 satırdan sonra teklif kartı araya girebilir.
- 3: Dokunulan kurumun profili açılır; geri dönünce liste aynı yerde durur.
- 4: Her sekme yalnız kendi türünü kendi kartıyla gösterir.

### TC-ARAMA-002 · Filtre penceresinde hızlı kaydırma satır seçmez

- **Durum:** Taslak (1.6.6 (40), `9ad24e77`): koddan yazıldı, ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Misafir · **İlgili risk:** #6, #11
- **Sürüm:** 1.6.6 (40) ve sonrası (`9ad24e77`): kaydırma koruması (`useScrollTapGuard`) bu sürümde geldi.
- **Ön koşul ve test verisi:** Arama sonuçları açık (TC-ARAMA-001 adım 1). Hiçbir filtre seçili değil.
- **Teknik:** Hata tahmini: kayan listeyi durduran dokunuş, sona dayanmış listede kaydırma.
- **Otomasyon:** Yazılabilir: misafir; Android'de hızlı kaydırma (swipe) ile. iOS'ta aynı davranış beklenir ama sorun Android'de görülmüştü.

**Adımlar**
1. Filtrelerden ülke seçimini aç (doğrulanmalı: çipin adı).
2. Listeyi parmakla hızlıca yukarı kaydır; liste kayarken bir satıra dokunarak durdur.
3. Listenin sonuna kadar hızlıca kaydır, sonra sona dayanmış listede bir kez daha kaydır.
4. Bir satıra normal (kaydırmadan) dokun.
5. Aynı adımları kayıt formundaki "Hizmetlerinizi seçin" penceresinde ve teklif/konsültasyon formunun seçim pencerelerinde tekrarla (erişilebiliyorsa).

**Beklenen sonuç**
- 2: Liste durur, dokunulan satır seçilmez; seçili sayısı değişmez.
- 3: Hiçbir satır seçilmez.
- 4: Satır seçilir (tek seçimli pencerede pencere kapanır, çoklu seçimde işaret çıkar).
- 5: Aynı davranış; kaydırma hiçbir pencerede seçim sayılmaz.

### TC-ARAMA-003 · Ülke ve hizmet filtresinde yalnız listelenebilir kayıtlar

- **Durum:** Taslak (1.6.6 (40), `9ad24e77`): koddan yazıldı, ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** Misafir · **İlgili risk:** #11
- **Sürüm:** 1.6.6 (40) ve sonrası (`9ad24e77`): seçicilerin listelenebilir kayıtlara süzülmesi bu sürümde geldi (MF-4573).
- **Ön koşul ve test verisi:** Arama sonuçları açık. Hangi ülkelerin ve hizmetlerin listelenebilir olduğunu (`is_listable`) ekipten öğren ya da canlıyla karşılaştır (doğrulanmalı).
- **Teknik:** Denklik sınıfları: listelenebilir, listelenemeyen, listelenemeyen ama seçili.
- **Otomasyon:** Yazılabilir: misafir; yalnız okur. Hangi kaydın listelenemediği sunucu verisine bağlıdır.

**Adımlar**
1. Ülke filtresini aç ve listeye bak.
2. Hizmet filtresini aç ve listeye bak.
3. Ana sayfadan listelenemeyen bir ülkeyle arama aç (ör. profil ülkesi listelenemeyen bir hesapla) ve ülke filtresini aç (doğrulanmalı).

**Beklenen sonuç**
- 1–2: Listelerde yalnız listelenebilir ülkeler ve hizmetler görünür.
- 3: Seçili gelen listelenemeyen ülke listede seçili olarak kalır; adı kartlarda ve çipte doğru yazılır.

### TC-ARAMA-004 · "En yakın" sıralaması: konum izni reddedilince "Konum izni gerekli" penceresi

- **Durum:** Taslak (1.6.6 (40), `9ad24e77`): koddan yazıldı, ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Misafir · **İlgili risk:** #11
- **Sürüm:** 1.6.6 (40) ve sonrası (`510ef2c0`): sıralamanın izin geri bildirimi ortak pencereye geçti; önceki pakette sistem uyarısı ("Location unavailable") çıkıyordu.
- **Ön koşul ve test verisi:** Arama sonuçları açık. Uygulamaya konum izni verilmemiş.
- **Teknik:** Durum geçişi: izin yok → reddedildi → izin verildi.
- **Otomasyon:** Yazılabilir: misafir, yalnız Android (sistem izin diyaloğu `home/nearby-location-denied.yaml`'daki gibi kimliğiyle bulunur).

**Adımlar**
1. "Sırala"ya dokun, "En yakın"ı seç. Sistemin sorduğu konum izninde "İzin verme"ye dokun.
2. Açılan pencerede "İptal"e dokun.
3. "Sırala" > "En yakın"ı yeniden seç; bu kez izni ver.

**Beklenen sonuç**
- 1: Alttan bir pencere açılır: başlık "Konum izni gerekli", altında "Yakınındaki yerleri gösterebilmemiz için Ayarlar'dan konum iznini aç.", düğmeler "Ayarları Aç" ve "İptal". Sıralama "En yakın"a geçmez.
- 2: Pencere kapanır; sonuçlar eski sırasında kalır.
- 3: Sonuçlar en yakından başlayarak sıralanır. Konum alınamazsa "Konumun alınamadı" penceresi çıkar ("Ayarlar'dan konum servislerini açıp tekrar dene.").

### TC-ARAMA-005 · Keşfet sekmesi: misafir ve hastanın ilk görünümü

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Misafir, hasta · **İlgili risk:** #11
- **Ön koşul ve test verisi:** a) Misafir; b) hasta hesabıyla oturum, hasta daha önce en az bir uzman ya da kurum profilini açmış (yoksa boş durum beklenir).
- **Teknik:** Karar tablosu: misafir × hasta ("Son ziyaretler" yalnız hastada); ekran denetimi.
- **Otomasyon:** Otomatik: `maestro/flows/search/explore-first-view.yaml` (adım 1–4; yalnız Android). Hastanın hiç ziyareti yoksa flow boş durumu doğrular, sonra "Doktor" kategorisinden ilk uzmanın profilini açıp adım 4'e geçer.

**Adımlar**
1. Misafir olarak alttaki "Keşfet" sekmesine dokun ve sayfayı en alta kadar kaydır.
2. Başka bir sekmeye geçip "Keşfet"e geri dön.
3. Hasta hesabıyla aynı sekmeyi aç, en alta kaydır.
4. "Son ziyaretler"deki ilk satıra dokun, sonra geri dön.

**Beklenen sonuç**
- 1: Üstte arama kutusu (ipucu metni "Doktor, klinik veya tedavi ara"; dönen öneri metinleri gösterebilir). Altında iki satır kategori: "Doktor", "Diş Hekimi", "Diyetisyen", "Psikolog", "Hemşire" / "Hastane", "Klinik", "Eczane", "Veteriner", "Laboratuvar". Sonra "Popüler aramalar" (en çok 8 çip; sunucudan gelir) ve "Ülke" başlığı altında iki satır bayraklı ülke çipi. Misafirde "Son ziyaretler" bölümü hiç görünmez.
- 2: Sekme baştan açılır (en üstte).
- 3: 1'deki bölümlere ek olarak en altta "Son ziyaretler": ziyaret edilen profiller; hiç yoksa "Henüz bir ziyaretin yok" ve "Ziyaret ettiğin profiller burada görünür. Keşfetmeye başla.". Yüklenemezse "Tekrar dene" görünür.
- 4: Ziyaret edilen profil açılır (hekim/kurum profili). Geri dönünce Keşfet aynı yerde.

### TC-ARAMA-006 · Keşfet'ten kategori, popüler arama ve ülkeyle sonuçlara geçiş

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** Misafir · **İlgili risk:** #11
- **Ön koşul ve test verisi:** Misafir, Keşfet sekmesi.
- **Teknik:** Denklik sınıfları: uzman kategorisi, kurum kategorisi, popüler arama, ülke.
- **Otomasyon:** Yazılabilir: misafir; yalnız okur.

**Adımlar**
1. "Diş Hekimi"ne dokun; sonuç ekranının sekmelerine ve filtre çubuğuna bak; geri dön.
2. "Hastane"ye dokun; geri dön.
3. İlk popüler arama çipinin metnini not et ve dokun; geri dön.
4. "Ülke" altındaki ilk ülke çipine dokun.

**Beklenen sonuç**
- 1: Sonuçlar "Uzmanlar" sekmesinde açılır; "Tümü" sekmesi yoktur (yalnız serbest metin aramasında çıkar). Kartlar diş hekimleridir; rol filtresi "Diş Hekimi" olarak seçili görünür (doğrulanmalı: çipin adı).
- 2: Sonuçlar "Kuruluşlar" sekmesinde, hastanelerle açılır.
- 3: Sonuçlar çipin konusuna göre süzülmüş açılır; hiçbir durumda boş beyaz sayfa çıkmaz (sonuç yoksa "Sonuç bulunamadı.").
- 4: Sonuçlar "Kuruluşlar" sekmesinde, ülke filtresi o ülke seçili olarak açılır; kartlardaki konum o ülkedir.

### TC-ARAMA-007 · Arama odağı: iki karakter sınırı, önizleme sekmeleri ve tüm sonuçlar

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Misafir · **İlgili risk:** #11
- **Ön koşul ve test verisi:** Misafir. Arama sözcükleri: "d", "di", "diş", eşleşmeyen bir sözcük (ör. "qzxqzx").
- **Teknik:** Sınır değer analizi: 1 / 2 karakter; durum geçişi: odak → sonuçlar (`replace`, geri ana sayfaya döner).
- **Otomasyon:** Otomatik: `maestro/flows/search/search-focus-preview.yaml` (1–7; `known-bug`, BUG-008: 4. adımda kalır, 5–7 hata adımı atlanarak denendi ve geçti). Android'de arama sözcüğü "dis" (Maestro Android'de "ş" yazamaz), iOS'ta "diş".
- **Bilinen hata:** BUG-008: Ana Sayfa'dan açılan sonuç ekranında "Tümü" sekmesi yok, "Uzmanlar" seçili açılıyor (4. adım).

**Adımlar**
1. Ana Sayfa'daki arama kutusuna dokun, "d" yaz ve bir saniye bekle.
2. "di"ye tamamla, sonra "diş" yap.
3. "Uzmanlar", "Kuruluşlar" ve "Kullanıcılar" sekmelerine geç, sonra "Tümü"ne dön.
4. Listenin altındaki "{{count}} sonucu göster"e dokun.
5. Geri tuşuna ya da geri okuna bas.
6. Arama kutusunu yeniden aç, "Uzmanlar" sekmesindeyken "diş" yazıp klavyeden ara.
7. Kutuyu temizleyip "qzxqzx" yaz.

**Beklenen sonuç**
- 1: Tek karakterde sunucuya arama gitmez; uzman/kurum önizlemesi, "{{count}} sonucu göster" ve "Sonuç bulunamadı." görünmez. Yazılan metin satırı tek başına "d, 0 sonuç" olarak görünür (emülatörde görüldü).
- 2: Yazmayı bıraktıktan kısa süre sonra (yaklaşık 0,4 sn) önizleme gelir: en üstte yazılan metin ve "{{n}} sonuç", altında uzman ve kurum satırları; en çok 10 satır. Üç ya da daha çok satır varsa altta "{{count}} sonucu göster" düğmesi.
- 3: Sekme başlıkları "Tümü", "Uzmanlar", "Kuruluşlar", "Kullanıcılar"; her sekme yalnız kendi türünü listeler: "Uzmanlar" ve "Kuruluşlar" satırlarındaki sayıların toplamı "Tümü" satırındaki sayıdır; "Kullanıcılar"da yazılan metin satırı yoktur.
- 4: Sonuç ekranı "Tümü" sekmesi seçili açılır; arama kutusunda "diş".
- 5: Arama odağına değil, Ana Sayfa'ya dönülür (odak ekranı sonuçlarla yer değiştirmişti).
- 6: Sonuçlar "Uzmanlar" sekmesinde açılır ve "Tümü" sekmesi yoktur.
- 7: (Sonuç ekranının kutusunda) "0 sonuç" ve "Sonuç bulunamadı."; uygulama hata göstermez.

### TC-ARAMA-008 · Son aramalar: misafirde cihazda, hastada hesapta

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** Misafir, hasta · **İlgili risk:** #11
- **Ön koşul ve test verisi:** a) Temiz başlangıç, misafir; b) hasta hesabı. Senaryo hastanın arama geçmişini sonunda temizler.
- **Teknik:** Durum geçişi: geçmiş boş → aramalar eklendi → yeniden açılış → temizlendi; karar tablosu: misafir × hasta.
- **Otomasyon:** Yazılabilir: misafir ve hasta; hasta yalnız kendi geçmişine yazar ve sonunda siler.

**Adımlar**
1. Misafir olarak arama kutusunu aç ve hiçbir şey yazmadan bak.
2. "Diş" ara, geri dön; "implant" ara, geri dön; "DİŞ " (büyük harf ve sonda boşlukla) ara, geri dön.
3. Arama kutusunu yeniden aç.
4. Uygulamayı kapatıp aç, arama kutusunu aç.
5. Son aramalardan "implant"a dokun.
6. Satırdaki silme simgesiyle bir aramayı sil; sonra "Temizle"ye dokun.
7. Hasta hesabıyla giriş yap ve arama kutusunu aç; iki arama yap. Sonra Keşfet sekmesindeki arama kutusunu aç.
8. Hesaptan çık (misafire düşer) ve arama kutusunu aç; sonra yeniden hasta olarak gir ve "Temizle"ye dokun.

**Beklenen sonuç**
- 1: "Son aramalar" başlığı altında "Henüz son arama yok."; "Temizle" görünmez.
- 3: "Son aramalar"da en yeni üstte; "diş" büyük/küçük harf ve boşluk farkına rağmen tek satır. Sağda "Temizle". Olası hata: tekrar ayıklama `toLocaleLowerCase()` ile yapılıyor (`search/hooks/useRecentSearches.ts:15`); cihaz dili Türkçe değilse "DİŞ" "di̇ş" olur ve "diş"ten ayrı satır kalabilir (BUG-005'teki büyük "İ" sorununa benzer, doğrulanmalı).
- 4: Misafir geçmişi cihazda kalır; liste aynı.
- 5: "implant" arama kutusuna yazılır ve önizleme gelir.
- 6: Silinen satır kalkar; "Temizle" sonrası "Henüz son arama yok.".
- 7: Hastanın geçmişi hesabındakidir (misafirdeki aramalar görünmez). Ana Sayfa ve Keşfet'in arama kutuları aynı listeyi gösterir; yeni arama ikisinde de hemen görünür.
- 8: Çıkıştan sonra misafir listesi görünür, hastanın aramaları görünmez. Yeniden girişte hastanın listesi geri gelir; "Temizle" onu boşaltır.

### TC-ARAMA-009 · Sonuçlarda "Kullanıcılar" ve "Gönderiler" sekmeleri, boş sonuç

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Misafir · **İlgili risk:** #11, #7
- **Ön koşul ve test verisi:** Misafir. Hem kullanıcı hem gönderi getiren bir sözcük (ör. "saç"); eşleşmeyen bir sözcük ("qzxqzx").
- **Teknik:** Denklik sınıfları: dört sonuç sekmesi; hata tahmini: sıfır sonuç.
- **Otomasyon:** Kısmen: `maestro/flows/search/results-users-posts-empty.yaml` (1–5; yalnız Android). Arama Keşfet sekmesinden başlar (Ana Sayfa'dan "Tümü" yok, BUG-008), sözcük "test" (Android'de "ç" yazılamaz), boş sonuç aramasına geri tuşuyla Keşfet'ten geçilir. "Gönderiler"in boş durumu "Henüz gönderi yok" (BUG-009). Elle kalan: 4. adımda aynı kartın iki kez görünmemesi ve teklif kartları ekran görüntüsünden bakılır. Engel: erişilebilirlik düzeltmesi (kartlar tek tek ayırt edilemiyor, kaydet simgesinin etiketi yok).

**Adımlar**
1. "saç" ara (Ana Sayfa'nın arama kutusu > klavyeden ara).
2. "Kullanıcılar" sekmesine geç; ilk kullanıcıya dokun, geri dön.
3. "Gönderiler" sekmesine geç; ilk gönderinin beğeni ve kaydet simgelerine dokun (her açılan pencereyi kapat); gönderinin metnine dokun, geri dön.
4. Listeyi en alta kadar kaydır.
5. Arama kutusunda sözcüğü "qzxqzx" yap ve ara; her sekmeye bak.

**Beklenen sonuç**
- 1: Sekmeler: "Tümü", "Uzmanlar", "Kuruluşlar", "Kullanıcılar", "Gönderiler".
- 2: Kullanıcı satırları (ad, kullanıcı adı); dokununca kişinin profili açılır.
- 3: Gönderi kartları topluluktaki kartın aynısıdır. Beğeni ve kaydet giriş penceresini açar, sayı değişmez. Metne dokununca gönderi ayrıntısı açılır.
- 4: Liste aşağıda yeni sayfaları yükler (altta kısa bir yükleniyor simgesi); aynı kart iki kez görünmez. Uzman ve kurum listelerinde her 8 satırda bir teklif kartı araya girebilir.
- 5: Her sekmede "Sonuç bulunamadı." ve "Daha genel bir anahtar kelime deneyin veya sekme değiştirin."; boş beyaz sayfa çıkmaz. "Uzmanlar" ve "Kuruluşlar"da filtre çubuğu görünür kalır.

### TC-ARAMA-010 · Uzman sonuçlarında filtre çipleri, sıralama ve "Filtreleri temizle"

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** Misafir · **İlgili risk:** #11, #6
- **Ön koşul ve test verisi:** Misafir. "diş" araması, "Uzmanlar" sekmesi.
- **Teknik:** Durum geçişi: filtresiz → filtreli → sıralı → temizlendi.
- **Otomasyon:** Yazılabilir: misafir; Android'de (iOS'ta seçim pencerelerinin içi görünmüyor). "En yakın" sıralamasının izin dalı TC-ARAMA-004'te.

**Adımlar**
1. "Uzmanlar" sekmesinde üstteki filtre çubuğuna bak.
2. "Servisler"e dokun, bir hizmet seç ve pencereyi kapat.
3. Sıralamaya dokun ("En ilgili"), "En yüksek puan"ı seç.
4. Filtre çipindeki "x" ile hizmet filtresini kaldır.
5. Yeniden bir hizmet seç; sonra "Filtreleri temizle"ye dokun.
6. "Kuruluşlar" sekmesine geç ve filtre çubuğuna bak.

**Beklenen sonuç**
- 1: Ülke seçici, "Servisler", rol seçici, "{{count}} sonuç" ve sıralama ("En ilgili"). Uzmanlık seçici yalnız uzmanlık isteyen bir rol seçilince görünür (doğrulanmalı).
- 2: Alttan "Servisler" penceresi ("Ara" kutusuyla). Seçimden sonra filtre çipi çıkar, sonuç sayısı ve liste değişir, liste başa döner.
- 3: Alttan "Sırala" penceresi: "En ilgili", "En yakın", "En yüksek puan", "En çok değerlendirilen", "En çok önerilen", "En yeni". Seçim sonrası etiket "En yüksek puan" olur ve kartlar puana göre sıralanır.
- 4: Çip kalkar; sonuçlar hizmet filtresi olmadan yeniden gelir, sıralama korunur.
- 5: Bütün filtre çipleri kalkar ve sıralama yeniden "En ilgili" olur.
- 6: "Kuruluşlar"ın kendi filtre çubuğu görünür; "Uzmanlar"daki seçimler buraya taşınmaz (doğrulanmalı).

### TC-ARAMA-011 · Ana sayfa aramasından Keşfet odağına, yazarken öneriler ve tüm sonuçlar

- **Durum:** Taslak (1.6.7 (256), `a93674e7`): koddan yazıldı, ilk koşuda gözden geçirilecek.
- **Sürüm:** 1.6.7 (45) ve sonrası (`a20f0b63`): arama yeniden yazıldı; ayrı arama odağı ekranı kalktı, ana sayfa araması Keşfet sekmesinde açılıyor.
- **Öncelik:** P0 · **Rol:** Misafir, Hasta · **İlgili risk:** #11
- **Ön koşul ve test verisi:** Misafir ana sayfası. Arama sözcükleri "d" (tek harf), "diş", "qqqzzz" (sonuçsuz).
- **Teknik:** Durum geçişi: boşta → odak → yazıyor → sonuç → geri. Sınır değer: 1 ve 2 karakter.
- **Otomasyon:** Yazılabilir: misafir; yalnız okur (arama popüler aramaları beslediği için canlıda koşmaz).

**Adımlar**
1. Ana Sayfa'daki arama kutusuna dokun.
2. Hiçbir şey yazmadan ekrana bak (son aramalar, "Türe göre ara", "Konuma göre ara", "Popüler aramalar").
3. "d" yaz, sonra "diş" yaz.
4. "“diş” için tüm sonuçları gör" düğmesine dokun.
5. Geri oku ile bir kez, sonra bir kez daha geri dön; Android'de aynısını sistem geri tuşuyla dene.
6. Yeniden aramayı aç ve "qqqzzz" yaz.

**Beklenen sonuç**
- 1: Alt sekme çubuğu görünür kalarak "Keşfet" sekmesi seçilir, arama kutusu odaklanmış ve klavye açık gelir. Kutunun ipucu "Doktor, klinik ya da tedavi ara".
- 2: Son arama yoksa "Son aramalar" bölümü hiç görünmez (eski "Henüz son arama yok." metni yok).
- 3: Tek harfte öneri listesi gelmez; "diş" ile en çok 4 katalog önerisi ("Aramaya ekle" ile), "{{n}} doktor · {{m}} kurum" satırı, "Doktorlar" ve "Kurumlar" bölümleri ve altta yapışık "“diş” için tüm sonuçları gör" düğmesi çıkar.
- 4: Sonuç ekranı "Tümü" sekmesinde açılır; üstte "Tümü", "Doktorlar · N", "Kurumlar · N" sekmeleri.
- 5: İlk geri sonuçtan Keşfet'e, ikinci geri Ana Sayfa'ya götürür; uygulama kapanmaz, boş ekran kalmaz.
- 6: "“qqqzzz” için öneri bulunamadı" ve "Bunu mu demek istediniz?" ile popüler arama çipleri görünür.

### TC-ARAMA-012 · Yeni sonuç ekranı: sekmeler, "Filtrele", "Sırala", "Doğrulanmış" ve boş sonuç

- **Durum:** Taslak (1.6.7 (256), `a93674e7`): koddan yazıldı, ilk koşuda gözden geçirilecek.
- **Sürüm:** 1.6.7 (45) ve sonrası (`a20f0b63`): sonuç ekranı yeniden yazıldı; "Kullanıcılar" ve "Gönderiler" sekmeleri kalktı.
- **Öncelik:** P1 · **Rol:** Misafir · **İlgili risk:** #11
- **Ön koşul ve test verisi:** TC-ARAMA-011 adım 4 ile "diş" sonuçları açık.
- **Teknik:** Denklik sınıfları: sekmeler; filtre var/yok; sonuç var/yok.
- **Otomasyon:** Yazılabilir: misafir; yalnız okur. Filtre ve sıralama pencereleri alttan açılır, içerikleri erişilebilirlik düzeltmesi isteyebilir (doğrulanmalı).

**Adımlar**
1. "Doktorlar · N" sekmesine geç; liste/ızgara düğmesine dokun.
2. "Kurumlar · N" sekmesine geç; tür çiplerine bak.
3. "Filtrele"ye dokun; "Mesafe", "Yalnızca doğrulanmış", "Puanı 4,5 ve üzeri" seçeneklerine ve alttaki "N sonucu göster" sayısına bak; "Yalnızca doğrulanmış"ı açıp uygula.
4. Sıralama etiketine dokun; seçenekleri oku, "En yüksek puan"ı seçip "Uygula".
5. Etkin filtre etiketindeki "Kaldır"a, sonra "Temizle"ye dokun.
6. Sonuç vermeyecek bir filtre birleşimi seç.

**Beklenen sonuç**
- 1: Görünüm liste ile ızgara arasında değişir; kartlar kaybolmaz.
- 2: Hastane, klinik, laboratuvar, eczane çipleri (test sunucusunda varsa veteriner kliniği de); sonucu 0 olan tür seçilemez.
- 3: Sayı seçime göre canlı değişir; uygulayınca "Doğrulanmış" çipi seçili görünür ve liste yenilenir.
- 4: Seçenekler "Önerilen", "En yakın", "En yüksek puan", "En çok değerlendirilen" ("En yeni" ve "En çok önerilen" yok). Kartlar puana göre sıralanır.
- 5: Filtreler kalkar, liste ilk hâline döner.
- 6: "Bu filtrelerle sonuç bulunamadı", "Filtreleri kaldır" ve "Asistana sor" görünür. Filtresiz sonuçsuz aramada "Sonuç bulunamadı" (sonunda nokta yok).
