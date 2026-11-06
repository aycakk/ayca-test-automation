# Uzman profili

Kimlik öneki: `TC-UZMAN`. Hekim ve kurum profili (üst kart, "Ücretsiz konsültasyon talep et", "İletişim", "Takip et", kaydetme, "⋯" menüsü, sahiplenme şeridi, sekmeler: Genel Bakış, Hakkında, Medya, Akış, Makaleler), profilden konsültasyon formuna geçiş, değerlendirme yazma ve düzenleme (Değerlendirmelerim), kullanıcı adıyla açılan profil (kişisel kullanıcı görünümü), bulunamayan profil. Hesabın kendi ayarları ve profil düzenleme: `profile-settings.md` (TC-PROFIL). Konsültasyon formunun kendisi: `my-request-quote.md`. Sahiplenme ve başvuru akışı: `roles-permissions.md`. Topluluktaki gönderi ve takip: `community.md`. Okuma kuralları: `README.md`.

Tırnak içindeki metinler Türkçe arayüzden (`src/i18n/tr.json`, `9ad24e77`), davranışlar `src/app/screens/profile/`, `src/app/screens/you/health/reviews/` ve `src/services/api/review/` kodundan alındı. Bütün senaryolar taslaktır.

## Senaryo listesi

| Kimlik | Başlık | Öncelik | Otomasyon |
|---|---|---|---|
| TC-UZMAN-001 | Misafirin hekim ve kurum profili: ilk görünüm ve sekmeler | P1 | otomatik |
| TC-UZMAN-002 | Misafirde profil işlemleri giriş penceresini açar | P1 | otomatik |
| TC-UZMAN-003 | Misafirde hizmetin "Teklif al"ı ile üst düğme aynı kurala uymalı | P2 | yazılabilir |
| TC-UZMAN-004 | Hastanın profilden konsültasyon formuna geçişi | P1 | kısmen (Android) |
| TC-UZMAN-005 | Hastada "İletişim" penceresi ve eczanede "Hemen ara" | P2 | yazılabilir |
| TC-UZMAN-006 | Profili kaydetme ve Kaydedilenler > Profiller | P2 | yazılabilir |
| TC-UZMAN-007 | Değerlendirme formu: puan zorunlu, yorum sınırı, gönderilmeden çıkış | P1 | yazılabilir |
| TC-UZMAN-008 | Değerlendirme gönderme, ikinci değerlendirme ve kendi profili | P1 | engelli: onay gerekli, test verisi |
| TC-UZMAN-009 | Değerlendirmelerim: düzenleme ve korunan kriter puanları | P2 | engelli: test verisi, onay gerekli |
| TC-UZMAN-010 | Bulunamayan profil: "Profil bulunamadı" | P2 | yazılabilir |
| TC-UZMAN-011 | Kişisel kullanıcı profili: görünüm, korumalı profil ve misafir işlemleri | P2 | yazılabilir |

**Ortak ön koşullar**
- Test ortamı (apiv3): kullanımdaki test paketi. Emülatör `MF_QA_Pixel` (Türkçe, konum İstanbul).
- Profiller sunucudan gelir ve değişebilir; senaryolar belirli bir ad beklemez. Hekim profili için Ana Sayfa'daki arama kutusunda "diş" aranır, "Uzmanlar" sekmesindeki ilk karta dokunulur; kurum profili için "Kuruluşlar" sekmesindeki ilk kart kullanılır (`search.md`).
- Misafir senaryoları temiz başlar: uygulama verisi silinir, karşılama ekranında "Misafir olarak devam et" (TC-GIRIS-016).
- Hesap gerektiren senaryolar panelin Hesaplar sayfasındaki hasta ya da hekim hesabıyla koşulur. Şifre hiçbir yere yazılmaz.
- Takip, değerlendirme, şikâyet, engelleme ve mesaj test hesaplarımızın dışında görünen veri yazar (onay gerekli). Kaydetme yalnız hesabın kendisine görünür; senaryo kaydettiğini sonunda kaldırır.
- "Hemen ara" ve "Acili Ara"ya gerçek cihazda dokunulmaz (gerçek bir numara aranır). Emülatörde de dokunmak gerekmez; düğmenin etkin ya da pasif olduğu görülür.
- "İletişim", "⋯" ve seçim pencereleri alttan açılır; içleri iOS'ta Maestro'ya görünmüyor (`docs/testid-request.md` §1). Otomatik testler önce Android'de yazılır.

### TC-UZMAN-001 · Misafirin hekim ve kurum profili: ilk görünüm ve sekmeler

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Misafir · **İlgili risk:** #12
- **Ön koşul ve test verisi:** Misafir. "diş" araması açık.
- **Teknik:** Ekran denetimi; denklik sınıfları: hekim profili, kurum profili.
- **Otomasyon:** Otomatik: `maestro/flows/profile/guest-profile-first-view.yaml` (adım 1–5; yalnız Android). İlk karedeki iskelet, "Makaleler"in bir an görünüp kaybolması, üst çubuğun etiketsiz simgeleri, kapak görselinin kayması ve "Ekip" / "Bağlı Klinikler" bölümü ekran görüntüsünde kalır; eczane kuralı yalnız ilk kurum eczaneyse denetlenir.

**Adımlar**
1. "Uzmanlar" sekmesindeki ilk karta dokun ve profilin açılmasını izle.
2. Üst karta bak.
3. "Hakkında", "Medya", "Akış" sekmelerine ve görünüyorsa "Makaleler"e sırayla dokun; sonra "Genel Bakış"a dön ve sayfayı en alta kaydır.
4. Sayfanın tepesinde aşağı çekerek yenile.
5. Geri dön; "Kuruluşlar" sekmesindeki ilk karta dokun ve 2–3'ü tekrarla.

**Beklenen sonuç**
- 1: Önce gri iskelet, sonra profil. Sekme çubuğu ilk karede son halindedir: "Makaleler" sekmesi bir an görünüp kaybolmaz.
- 2: Ad, uzmanlık, varsa doğrulanmış rozeti; puan ve "değerlendirme", "Girdi", "takipçi" sayıları; şehir, ülke ve bayrak. Düğmeler: "Ücretsiz konsültasyon talep et", "İletişim", "Takip et"; altında "Ücretsiz talep · Yükümlülük yok · Yanıt genellikle 24 saat içinde". Üstte geri, kaydet (yer imi) ve "⋯". Sahibi olmayan profilde şerit: hekimde "Bu profil size mi ait?", kurumda türüne göre "Bu kliniği siz mi yönetiyorsunuz?" (ya da hastane, eczane, laboratuvar, güzellik merkezi) ve "Sahiplen".
- 3: Sekmeler "Genel Bakış", "Hakkında", "Medya", "Akış"; "Makaleler" yalnız Atlas yazısı olan profilde. Boş sekmeler boş durum gösterir ("Henüz detay eklenmemiş", "Henüz medya yok"); hata ya da sonsuz yükleniyor görünmez. Genel Bakış'ta hizmetler (her hizmette "Teklif al"), konum ve çalışma saatleri, "Hasta Değerlendirmeleri" (değerlendirme yoksa "Bu profil MediFinder’da yeni!" ve "Değerlendirme yaz").
- 4: Profil yenilenir, sayfa yerinde kalır.
- 5: Kurum profilinde kategori rozeti (ör. "Klinik"), kapak görseli kaydırmayla birlikte kayar; varsa "Ekip" ya da "Bağlı Klinikler" bölümü. Eczane profilinde ana düğme "Ücretsiz konsültasyon talep et" değil "Hemen ara"dır ve alttaki "Ücretsiz talep…" notu yoktur.

### TC-UZMAN-002 · Misafirde profil işlemleri giriş penceresini açar

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Misafir · **İlgili risk:** #12, #2
- **Ön koşul ve test verisi:** Misafir, bir hekim profili açık (sahiplenme şeridi olan bir profil tercih edilir).
- **Teknik:** Karar tablosu: misafir × işlem (konsültasyon, takip, kaydetme, iletişim kanalları, şikâyet, engelleme, paylaşma, değerlendirme, sahiplenme).
- **Otomasyon:** Otomatik: `maestro/flows/profile/guest-profile-actions-auth.yaml` (adım 1–7; yalnız Android). Yer iminin rengi ve "İletişim" satırları ekran görüntüsünde kalır; "Siteyi ziyaret et" yalnız ilk hekimin sitesi varsa denenir; "Hemen ara"ya dokunulmaz.

**Adımlar**
1. "Ücretsiz konsültasyon talep et"e dokun; açılan pencereyi kapat.
2. "Takip et"e dokun; pencereyi kapat.
3. Sağ üstteki kaydet (yer imi) simgesine dokun; pencereyi kapat.
4. "İletişim"e dokun ve satırlara bak; "Direkt mesaj gönder"e dokun. Pencereyi kapat, "İletişim"i yeniden aç ve varsa "Siteyi ziyaret et"e dokun. "Hemen ara" satırına dokunma.
5. "⋯"ya dokun ve seçeneklere bak; "Kullanıcıyı bildir"e dokun. Menüyü yeniden aç, "Engelle"ye dokun.
6. "Genel Bakış"ta "Değerlendirme yaz"a dokun.
7. Şerit varsa "Sahiplen"e dokun.

**Beklenen sonuç**
- 1, 2, 3, 6, 7: Her biri alttan giriş penceresini açar ("Medifinder'a Hoş Geldiniz"). Konsültasyon formu, değerlendirme ekranı ve sahiplenme formu açılmaz; "Takip et" ve yer imi değişmez.
- 4: Pencerede kanallara göre satırlar: "Direkt mesaj gönder" (vurgulu), "Siteyi ziyaret et", "Hemen ara" (altında numara), "E-posta gönder", WhatsApp için "Mesaj gönder" / "WhatsApp üzerinden". "Direkt mesaj gönder" ve "Siteyi ziyaret et" pencereyi kapatıp giriş penceresini açar. Telefonla arama misafire de açıktır (kod kararı); bu senaryoda denenmez.
- 5: Menüde "Kullanıcıyı bildir", "Engelle" (yalnız hekim ve kişisel profillerde; kurum profilinde yok) ve "Paylaş". "Kullanıcıyı bildir" ve "Engelle" şikâyet ya da onay penceresi açmadan giriş penceresini açar.

### TC-UZMAN-003 · Misafirde hizmetin "Teklif al"ı ile üst düğme aynı kurala uymalı

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** Misafir · **İlgili risk:** #12, #14
- **Ön koşul ve test verisi:** Misafir, hizmet listesi olan bir hekim ya da klinik profili açık.
- **Teknik:** Karar tablosu: misafir × iki konsültasyon girişi; hata tahmini: tutarsız koruma.
- **Otomasyon:** Yazılabilir: misafir; form açılırsa hiçbir şey gönderilmeden geri dönülür.

**Adımlar**
1. Üstteki "Ücretsiz konsültasyon talep et"e dokun; açılan pencereyi kapat.
2. "Genel Bakış"taki hizmetlerden birinin "Teklif al"ına dokun.
3. Form açıldıysa hiçbir şey seçmeden geri dön.

**Beklenen sonuç**
- 1: Giriş penceresi açılır.
- 2: Aynı konsültasyon isteğine giden iki giriş misafirde aynı davranır (ürün kararına göre ikisi de giriş penceresi ya da ikisi de form; doğrulanmalı). Olası hata: üst düğme misafiri giriş penceresine gönderirken (`ProfileInfoSection.tsx:101`) hizmetin "Teklif al"ı misafiri doğrudan "Talep Gönder" formuna götürüyor (`ProfileOverviewDetails.tsx:52`).
- 3: Form açıldıysa üstte "Talep Gönder" başlığı, profil notu ("MediFinder, sizi mevcut en iyi kliniklerle eşleştirmek için ziyaret ettiğiniz profili referans olarak kullanacak.") ve seçilen hizmet seçili gelir; geri dönünce profile dönülür, hiçbir şey gönderilmez.

### TC-UZMAN-004 · Hastanın profilden konsültasyon formuna geçişi

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Hasta · **İlgili risk:** #12, #14
- **Ön koşul ve test verisi:** Hasta hesabıyla oturum. Hastanın açık konsültasyonu olmayan bir hekim profili. 5. adım için hastanın açık konsültasyonu olan bir profil (test verisi; yoksa adım atlanır).
- **Teknik:** Durum geçişi: profil → form → profil; denklik sınıfları: talep yok, açık talep var.
- **Otomasyon:** Kısmen: `maestro/flows/profile/patient-profile-consultation-form.yaml` (adım 1–4; yalnız Android). Form gönderilmez. 2. adımda listenin profille sınırlı olduğu, katalogdaki "Anjiyo ve Stent"in "anjiyo" aramasında çıkmamasıyla denetlenir; 3. adımda talep oluşmadığı, düğmenin etkin kalmasıyla. Elle kalan: 5. adım. Engel: test verisi (hastanın açık konsültasyonu olan bir profil gerekir, talep göndermek onay ister).

**Adımlar**
1. Hekim profilinde "Ücretsiz konsültasyon talep et"e dokun.
2. Formdaki hizmet seçimini aç ve listeye bak.
3. Hiçbir şey göndermeden geri dön.
4. "Genel Bakış"ta bir hizmetin "Teklif al"ına dokun, sonra geri dön.
5. Açık konsültasyonu olan profili aç; üstteki düğmeye ve hizmetlerin "Teklif al"ına bak, dokun.

**Beklenen sonuç**
- 1: "Talep Gönder" başlıklı konsültasyon formu açılır; ilk adımda profil notu ("MediFinder, sizi mevcut en iyi kliniklerle eşleştirmek için ziyaret ettiğiniz profili referans olarak kullanacak.") görünür.
- 2: Seçilebilecek hizmetler yalnız bu profilin sunduklarıdır (başka hizmet seçilirse sunucu doğrulama hatası verirdi).
- 3: Profile dönülür; hiçbir talep oluşmaz.
- 4: Form, dokunulan hizmet seçili olarak açılır.
- 5: "Ücretsiz konsültasyon talep et" ve hizmetlerin "Teklif al"ı pasiftir (soluk); dokunmak bir şey açmaz.

### TC-UZMAN-005 · Hastada "İletişim" penceresi ve eczanede "Hemen ara"

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** Hasta · **İlgili risk:** #12, #8
- **Ön koşul ve test verisi:** Hasta hesabıyla oturum. Web sitesi kayıtlı bir kurum profili; telefonu kayıtlı ve kayıtsız (ya da kilitli) birer eczane profili (Keşfet > "Eczane").
- **Teknik:** Denklik sınıfları: kanal türleri; numara var / yok.
- **Otomasyon:** Yazılabilir: hasta; mesaj gönderilmez, arama yapılmaz. "Direkt mesaj gönder" sunucuda boş bir konuşma açıyorsa (doğrulanmalı) 3. adım onay ister.

**Adımlar**
1. Kurum profilinde "İletişim"e dokun ve satırlara bak.
2. "Siteyi ziyaret et"e dokun, sonra tarayıcıyı kapat.
3. "İletişim" > "Direkt mesaj gönder"e dokun; hiçbir şey yazmadan geri dön.
4. Numarası kayıtlı eczane profilini aç ve ana düğmeye bak (dokunma).
5. Numarası olmayan eczane profilini aç ve ana düğmeye bak.

**Beklenen sonuç**
- 1: Pencere kurumun kanallarını listeler ("Direkt mesaj gönder", "Siteyi ziyaret et", varsa "Hemen ara", "E-posta gönder", "Mesaj gönder"); kayıtlı olmayan kanalın satırı çıkmaz. Varsa altta "Sosyal" hesaplar.
- 2: Pencere kapanır, site uygulama içi tarayıcıda açılır; kapatınca profile dönülür.
- 3: Kurumla sohbet ekranı açılır (yazılmadan geri dönülür, mesaj gönderilmez).
- 4: Eczanede ana düğme "Hemen ara" ve etkindir.
- 5: "Hemen ara" pasiftir; numara maskeliyse ("+*****") de pasiftir.

### TC-UZMAN-006 · Profili kaydetme ve Kaydedilenler > Profiller

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** Hasta · **İlgili risk:** #12
- **Ön koşul ve test verisi:** Hasta hesabıyla oturum, kaydedilmemiş bir hekim profili.
- **Teknik:** Durum geçişi: kaydedilmedi → kaydedildi → listede → kaldırıldı.
- **Otomasyon:** Yazılabilir: hasta; kaydetme yalnız bu hesaba görünür ve senaryo sonunda geri alınır.

**Adımlar**
1. Profilde sağ üstteki kaydet (yer imi) simgesine dokun.
2. Profilden çık, aynı profili yeniden aç.
3. "Sen" > "Sağlığım" > "Kaydedilenler"e git; "Profiller" sekmesine bak.
4. Listedeki profile dokun; kaydet simgesine yeniden dokun ve geri dön.
5. Listeyi aşağı çekerek yenile.

**Beklenen sonuç**
- 1: Simge hemen dolar; hata uyarısı ("Kaydetme durumu güncellenemedi") çıkmaz.
- 2: Simge dolu kalır.
- 3: "Kaydedilenler" ekranında "Profiller" sekmesinde kaydedilen profil adı ve türüyle görünür ("Doktor #{{id}}" gibi yedek ad yerine gerçek ad).
- 4: Profil açılır; simge boşalır.
- 5: Profil listeden kalkar; başka kayıt yoksa "Henüz kaydedilmiş profil yok.".

### TC-UZMAN-007 · Değerlendirme formu: puan zorunlu, yorum sınırı, gönderilmeden çıkış

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Hasta · **İlgili risk:** #12
- **Ön koşul ve test verisi:** Hasta hesabıyla oturum, hastanın daha önce değerlendirmediği bir hekim profili.
- **Teknik:** Sınır değer analizi: puan 0 / 1, yorum 1999 / 2000 / 2001 karakter; karar tablosu: kategorilerden yalnız biri puanlı.
- **Otomasyon:** Yazılabilir: hasta; değerlendirme gönderilmez.

**Adımlar**
1. Profilin "Genel Bakış"ında "Değerlendirme yaz"a dokun.
2. Formdaki bölümlere ve alttaki düğmeye bak.
3. Yalnız "Tedavi" kategorisine 4 yıldız ver.
4. "Deneyiminizi yazın" alanına 2001 karakterlik bir metin yapıştır.
5. Formu üstteki kapatma düğmesiyle kapat; "Değerlendirme yaz"ı yeniden aç.

**Beklenen sonuç**
- 1: Değerlendirme ekranı açılır; üstte profilin adı, türü ve konumu (varsa "Açık" / "Kapalı" rozeti).
- 2: Dört kategori ve yıldızları: "Tedavi", "Personel", "İletişim", "Tesis". "Medya Ekle" alanı, "Deneyiminizi yazın" ("Düşüncelerinizi paylaşın") ve altında "0/2000" sayacı. "Değerlendirmeyi paylaş" pasif (hiç puan yokken gönderilemez).
- 3: "Değerlendirmeyi paylaş" etkinleşir; tek kategori puanı yeterlidir (gönderimde puanlanmayan kategoriler ortalamayla dolar).
- 4: Metin 2000 karakterde kesilir, sayaç "2000/2000".
- 5: Form kapanır, hiçbir şey gönderilmez. Yeniden açılınca puanlar ve metin boştur (doğrulanmalı: yazılanlar kapatırken sorulmadan siliniyor; uzun bir metin için "silinsin mi?" sorusu beklenebilir).

### TC-UZMAN-008 · Değerlendirme gönderme, ikinci değerlendirme ve kendi profili

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Hasta, hekim · **İlgili risk:** #12
- **Ön koşul ve test verisi:** Hasta hesabıyla oturum. Değerlendirilmemiş bir test profili (ekipten; gerçek bir kuruma değerlendirme yazılmaz). Cihaz galerisinde en az 6 fotoğraf. Hekim hesabı (5. adım).
- **Teknik:** Durum geçişi: değerlendirilmedi → gönderildi → ikinci deneme; sınır değer analizi: medya 5 / 6.
- **Otomasyon:** Engelli. Engel: onay gerekli (değerlendirme profilde herkese görünür); test verisi (değerlendirilmemiş test profili, galeride görseller).

**Adımlar**
1. Test profilinde "Değerlendirme yaz"; dört kategoriyi puanla, bir yorum yaz.
2. "Medya Ekle"den beş fotoğraf ekle; altıncıyı eklemeyi dene.
3. "Değerlendirmeyi paylaş"a dokun; çıkan pencerede "Kapat"a dokun.
4. Aynı profilde yeniden "Değerlendirme yaz"a dokun, puan ver ve gönder.
5. Hekim hesabıyla, hekim kimliğindeyken kendi profilini aç ("Profilim") ve "Değerlendirme yaz"a dokun; puan verip gönder.

**Beklenen sonuç**
- 2: Beşinci görselden sonra ekleme düğmesi kaybolur; en çok 5 medya.
- 3: Gönderim sürerken düğme pasif. "Değerlendirmeniz gönderildi" ve "Teşekkürler! Değerlendirmenizi işliyoruz. Bu birkaç gün sürebilir, sabrınız için teşekkür ederiz."; "Kapat" ile profile dönülür ve profil tazelenir (değerlendirme onaylanana kadar listede görünmeyebilir).
- 4: "Bu profili zaten değerlendirdiniz" uyarısı; ikinci değerlendirme oluşmaz.
- 5: Kendi profilinde "Değerlendirme yaz" hiç görünmemeli ya da gönderimde "Kendi profilinizi değerlendiremezsiniz" uyarısı çıkmalı; değerlendirme oluşmaz (doğrulanmalı: kodda düğme kendi profilde de gösteriliyor, engel gönderimde).

### TC-UZMAN-009 · Değerlendirmelerim: düzenleme ve korunan kriter puanları

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** Hasta · **İlgili risk:** #12
- **Ön koşul ve test verisi:** Hasta hesabının daha önce yazdığı bir değerlendirme (TC-UZMAN-008'in ardından ya da ekipten).
- **Teknik:** Durum geçişi: liste → düzenleme → güncellendi.
- **Otomasyon:** Engelli. Engel: test verisi (hastanın değerlendirmesi); onay gerekli (güncelleme profilde görünür).

**Adımlar**
1. "Sen" > "Sağlığım" > "Değerlendirmeler"i aç.
2. Bir değerlendirmenin menüsünü aç.
3. "Düzenle"ye dokun; yıldızların durumuna bak.
4. Yalnız metni değiştir ve "Değerlendirmeyi güncelle"ye dokun.
5. Listeye dön.

**Beklenen sonuç**
- 1: "Değerlendirmelerim" ekranı; tarih, puan, metin, profil adı ve varsa medya ile kartlar. Hiç yoksa "Henüz değerlendirme yok" / "Yazdığın değerlendirmeler burada görünecek.".
- 2: Menüde yalnız "Düzenle" var; "Sil" bilerek yok (sunucu silmeyi kalıcı yapmıyordu).
- 3: Form "Değerlendirmeyi güncelle" düğmesiyle açılır. Kategori puanları yüklenene kadar yıldızlar boş ve kilitlidir; yüklenemezse "Kategori puanların korunuyor; yorum onaylanana kadar burada gösterilemiyor. Metni ve medyayı düzenleyebilirsin." yazar.
- 4: Güncelleme başarılı olur; dokunulmayan kategori puanları sunucuda değişmez.
- 5: Kartta yeni metin görünür.

### TC-UZMAN-010 · Bulunamayan profil: "Profil bulunamadı"

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** Misafir · **İlgili risk:** #12, #9
- **Ön koşul ve test verisi:** Misafir. Var olmayan bir kullanıcı adı (ör. `qa-yok-xq81z`).
- **Teknik:** Hata tahmini: 404 ile bağlantı hatası ayrımı; denklik sınıfları: var olmayan profil, bağlantı yok.
- **Otomasyon:** Yazılabilir: misafir; profil `medifinder://users/qa-yok-xq81z` bağlantısıyla açılır (doğrulanmalı: bağlantının bu biçimi). 4. adımda uçak modu Android'de açılır.

**Adımlar**
1. Uygulama açıkken `medifinder://users/qa-yok-xq81z` bağlantısını aç.
2. "Tekrar dene"ye dokun.
3. "Geri dön"e dokun.
4. Var olan bir profili açmadan önce interneti kes, profili aç; sonra interneti aç ve "Tekrar dene"ye dokun.

**Beklenen sonuç**
- 1: İskeletten sonra "Profil bulunamadı" ve "Aradığın profil bulunamadı veya kaldırılmış olabilir.". Olası hata: sunucunun 404 yanıtı hata sayılıyor ve ekranda "Bir şeyler ters gitti" / "Bağlantı ya da sistem kaynaklı bir sorun oluştu. Lütfen internet bağlantını kontrol et ve tekrar dene." çıkıyor olabilir (`profile/user/index.tsx:29`, `profile-details/index.tsx:34`); ayrıca 404 de iki kez yeniden denendiği için (`services/queryClient.ts:17`, `retry: 2`) ekran geç gelebilir.
- 2: Aynı ekran kalır; uygulama çökmez.
- 3: Bir önceki ekrana (yoksa ana sekmelere) dönülür.
- 4: Bağlantı yokken tam ekran "İnternet bağlantısı yok" katmanı ya da profilde "Bir şeyler ters gitti" çıkar; bağlantı gelince "Tekrar dene" profili açar.

### TC-UZMAN-011 · Kişisel kullanıcı profili: görünüm, korumalı profil ve misafir işlemleri

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** Misafir, hasta · **İlgili risk:** #12, #7
- **Ön koşul ve test verisi:** Toplulukta yazarı kişisel kullanıcı olan bir gönderi. Korumalı (gizli) bir kullanıcı hesabı varsa onun kullanıcı adı (yoksa 4. adım atlanır).
- **Teknik:** Karar tablosu: misafir × hasta; açık profil × korumalı profil.
- **Otomasyon:** Yazılabilir: misafir ve hasta; takip isteği gönderilmez, mesaj yazılmaz.

**Adımlar**
1. Misafir olarak Topluluk'ta kullanıcı yazarlı bir gönderinin yazar adına dokun.
2. "Takip et" ve "Mesaj"a dokun; her açılan pencereyi kapat.
3. Hasta hesabıyla aynı profili aç; "Mesaj"a dokun ve hiçbir şey yazmadan geri dön.
4. Korumalı bir kullanıcının profilini aç.

**Beklenen sonuç**
- 1: Kişisel kullanıcı görünümü açılır (hekim/kurum profilindeki konsültasyon düğmesi ve sekmeleri yoktur): ad, kullanıcı adı, "Gönderi" ve "takipçi" sayıları, "Mesaj" ve "Takip et" düğmeleri, altında kullanıcının gönderileri.
- 2: İkisi de giriş penceresini açar; takip durumu değişmez.
- 3: Kullanıcıyla sohbet ekranı açılır.
- 4: "Bu profil korumalı" ve "İstek göndermek için @{{username}} kullanıcısını takip et. Onaylandığında gönderilerini görebilirsin."; "Mesaj" düğmesi yoktur, gönderiler listelenmez. "Takip et"e basılırsa düğme "İstek gönderildi" olur (bu senaryoda basılmaz: onay gerekli).
