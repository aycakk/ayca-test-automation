# Arama ve keşif

Kimlik öneki: `TC-ARAMA`. Arama sonuçlarının filtreleri (ülke ve şehir), sonuç kartlarındaki konum satırı. Arama, Keşfet ve profil açma otomatik testlerle kontrol ediliyor (`maestro/flows/search/`, `docs/coverage.md`). Bu dosya otomatik testlerin dokunmadığı kısımları tutar. Okuma kuralları: `README.md`.

## Senaryo listesi

| Kimlik | Başlık | Öncelik | Otomasyon |
|---|---|---|---|
| TC-ARAMA-001 | "Tümü" sekmesinde uzmanlar ve kuruluşlar kendi kartlarıyla | P1 | yazılabilir |
| TC-ARAMA-002 | Filtre penceresinde hızlı kaydırma satır seçmez | P1 | yazılabilir |
| TC-ARAMA-003 | Ülke ve hizmet filtresinde yalnız listelenebilir kayıtlar | P2 | yazılabilir |
| TC-ARAMA-004 | "En yakın" sıralaması: konum izni reddedilince "Konum izni gerekli" penceresi | P1 | yazılabilir |

**Ortak ön koşullar**
- Test ortamı (apiv3): kullanımdaki test paketi. Emülatör `MF_QA_Pixel` (Türkçe, konum İstanbul).
- Misafir yeterlidir: karşılama ekranında "Misafir olarak devam et" (TC-GIRIS-016), sonra Ana Sayfa'daki arama kutusu.
- Sonuçlar sunucudan gelir ve değişebilir; senaryolar belirli bir ad beklemez. Arama sözcüğü olarak sonuçta hem uzman hem kurum getiren genel bir sözcük kullanılır (ör. "diş").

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
