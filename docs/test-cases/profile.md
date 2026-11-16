# Uzman profili

Kimlik öneki: `TC-UZMAN`. Hekim ve kurum profili (üst kart, "Ücretsiz konsültasyon talep et", "İletişim", "Takip et", kaydetme, "⋯" menüsü, sahiplenme şeridi, sekmeler: Genel Bakış, Hakkında, Medya, Akış, Makaleler), profilden konsültasyon formuna geçiş, değerlendirme yazma ve düzenleme (Değerlendirmelerim), kullanıcı adıyla açılan profil (kişisel kullanıcı görünümü), bulunamayan profil. Hesabın kendi ayarları ve profil düzenleme: `profile-settings.md` (TC-PROFIL). Konsültasyon formunun kendisi: `my-request-quote.md`. Sahiplenme ve başvuru akışı: `roles-permissions.md`. Topluluktaki gönderi ve takip: `community.md`. Okuma kuralları: `README.md`.

Tırnak içindeki metinler Türkçe arayüzden (`src/i18n/tr.json`, `9ad24e77`), davranışlar `src/app/screens/profile/`, `src/app/screens/you/health/reviews/` ve `src/services/api/review/` kodundan alındı. Bütün senaryolar taslaktır.

## Senaryo listesi

| Kimlik | Başlık | Öncelik | Otomasyon |
|---|---|---|---|
| TC-UZMAN-001 | Misafirin hekim ve kurum profili: ilk görünüm ve sekmeler | P1 | otomatik |
| TC-UZMAN-002 | Misafirde profilde konsültasyon formu açılır, diğer işlemler giriş penceresini açar | P1 | otomatik |
| TC-UZMAN-003 | Misafirde hizmetin "Teklif al"ı ile üst düğme aynı kurala uymalı | P2 | kısmen |
| TC-UZMAN-004 | Hastanın profilden konsültasyon formuna geçişi | P1 | kısmen (Android) |
| TC-UZMAN-005 | Hastada "İletişim" penceresi ve eczanede "Hemen ara" | P2 | yazılabilir |
| TC-UZMAN-006 | Profili kaydetme ve Kaydedilenler > Profiller | P2 | yazılabilir |
| TC-UZMAN-007 | Değerlendirme formu: puan zorunlu, yorum sınırı, gönderilmeden çıkış | P1 | yazılabilir |
| TC-UZMAN-008 | Değerlendirme gönderme, ikinci değerlendirme ve kendi profili | P1 | engelli: onay gerekli, test verisi |
| TC-UZMAN-009 | Değerlendirmelerim: düzenleme ve korunan kriter puanları | P2 | engelli: test verisi, onay gerekli |
| TC-UZMAN-010 | Bulunamayan profil: "Profil bulunamadı" | P2 | yazılabilir |
| TC-UZMAN-011 | Kişisel kullanıcı profili: görünüm, korumalı profil ve misafir işlemleri | P2 | yazılabilir |
| TC-UZMAN-012 | Randevu kartı: hekim profilinde hizmet seçimi ve "Randevu al" | P1 | engelli: test verisi, erişilebilirlik düzeltmesi |
| TC-UZMAN-013 | Randevu talebi uçtan uca: hizmet, tarih ve saat, onay, sonuç | P1 | engelli: test verisi, onay gerekli |
| TC-UZMAN-014 | Randevu: kilit süresi, geri dönüş, dolu saat ve doğrulanmamış telefon | P1 | engelli: test verisi, test hesabı |
| TC-UZMAN-015 | Klinik profilinde randevu: hekim seçimi | P2 | engelli: test verisi |
| TC-UZMAN-016 | Profil randevu kartında aylık takvim: gün seçip "Randevu al" ile o güne açılır | P1 | engelli: test verisi |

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

### TC-UZMAN-002 · Misafirde profilde konsültasyon formu açılır, diğer işlemler giriş penceresini açar

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Misafir · **İlgili risk:** #12, #2
- **Ön koşul ve test verisi:** Misafir, bir hekim profili açık (sahiplenme şeridi olan bir profil tercih edilir).
- **Sürüm:** 1.6.6 (40) ve sonrası (`e1302fb3`): konsültasyon düğmesi misafire formu açıyor (MF-5397); önceki paketlerde giriş penceresini açıyordu.
- **Teknik:** Karar tablosu: misafir × işlem (konsültasyon, takip, kaydetme, iletişim kanalları, şikâyet, engelleme, paylaşma, değerlendirme, sahiplenme).
- **Otomasyon:** Otomatik: `maestro/flows/profile/guest-profile-actions-auth.yaml` (adım 1–7; yalnız Android). Yer iminin rengi ve "İletişim" satırları ekran görüntüsünde kalır; "Siteyi ziyaret et" yalnız ilk hekimin sitesi varsa denenir; "Hemen ara"ya dokunulmaz.

**Adımlar**
1. "Ücretsiz konsültasyon talep et"e dokun; açılan formu göndermeden geri dön.
2. "Takip et"e dokun; pencereyi kapat.
3. Sağ üstteki kaydet (yer imi) simgesine dokun; pencereyi kapat.
4. "İletişim"e dokun ve satırlara bak; "Direkt mesaj gönder"e dokun. Pencereyi kapat, "İletişim"i yeniden aç ve varsa "Siteyi ziyaret et"e dokun. "Hemen ara" satırına dokunma.
5. "⋯"ya dokun ve seçeneklere bak; "Kullanıcıyı bildir"e dokun. Menüyü yeniden aç, "Engelle"ye dokun.
6. "Genel Bakış"ta "Değerlendirme yaz"a dokun.
7. Şerit varsa "Sahiplen"e dokun.

**Beklenen sonuç**
- 1: Giriş penceresi değil, "Talep Gönder" formu açılır (profil notu, "Sonraki Adım (1/2)"; TC-TEKLIF-013). Geri dönünce profil.
- 2, 3, 6, 7: Her biri alttan giriş penceresini açar ("Medifinder'a Hoş Geldiniz"). Değerlendirme ekranı ve sahiplenme formu açılmaz; "Takip et" ve yer imi değişmez.
- 4: Pencerede kanallara göre satırlar: "Direkt mesaj gönder" (vurgulu), "Siteyi ziyaret et", "Hemen ara" (altında numara), "E-posta gönder", WhatsApp için "Mesaj gönder" / "WhatsApp üzerinden". "Direkt mesaj gönder" ve "Siteyi ziyaret et" pencereyi kapatıp giriş penceresini açar. Telefonla arama misafire de açıktır (kod kararı); bu senaryoda denenmez.
- 5: Menüde "Kullanıcıyı bildir", "Engelle" (yalnız hekim ve kişisel profillerde; kurum profilinde yok) ve "Paylaş". "Kullanıcıyı bildir" ve "Engelle" şikâyet ya da onay penceresi açmadan giriş penceresini açar.

### TC-UZMAN-003 · Misafirde hizmetin "Teklif al"ı ile üst düğme aynı kurala uymalı

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** Misafir · **İlgili risk:** #12, #14
- **Ön koşul ve test verisi:** Misafir, hizmet listesi olan bir hekim ya da klinik profili açık.
- **Teknik:** Karar tablosu: misafir × iki konsültasyon girişi; hata tahmini: tutarsız koruma.
- **Sürüm:** 1.6.6 (40) ve sonrası (`e1302fb3`): üst düğme de formu açıyor (MF-5397).
- **Otomasyon:** Kısmen: `maestro/flows/quote/guest-consultation-entry-points.yaml` (1 ve 3; 2. adım yalnız ana sayfanın ilk kartının profilinde hizmet varsa denenir; yalnız Android). Kalanı yazılabilir (hizmeti olan bir profilde 2: ör. kendi test hekimimizin profili).

**Adımlar**
1. Üstteki "Ücretsiz konsültasyon talep et"e dokun; açılan pencereyi kapat.
2. "Genel Bakış"taki hizmetlerden birinin "Teklif al"ına dokun.
3. Form açıldıysa hiçbir şey seçmeden geri dön.

**Beklenen sonuç**
- 1: Giriş penceresi değil, "Talep Gönder" formu açılır (MF-5397 kararı: misafir talep oluşturabilir). Geri dönünce profil.
- 2: Hizmetin "Teklif al"ı da aynı formu açar; iki giriş misafirde aynı davranır. 1.6.6 (40) `e1302fb3` öncesinde üst düğme giriş penceresini açıyordu.
- 3: Form açıldıysa üstte "Talep Gönder" başlığı, profil notu ("MediFinder, sizi mevcut en iyi kliniklerle eşleştirmek için ziyaret ettiğiniz profili referans olarak kullanacak.") ve seçilen hizmet seçili gelir; geri dönünce profile dönülür, hiçbir şey gönderilmez.

### TC-UZMAN-004 · Hastanın profilden konsültasyon formuna geçişi

- **Durum:** Taslak (koddan, 2026-11-05, `9ad24e77`): ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Hasta · **İlgili risk:** #12, #14
- **Ön koşul ve test verisi:** Hasta hesabıyla oturum. Hastanın açık konsültasyonu olmayan bir hekim profili. 5. adım için hastanın açık konsültasyonu olan bir profil (test verisi; yoksa adım atlanır).
- **Teknik:** Durum geçişi: profil → form → profil; denklik sınıfları: talep yok, açık talep var.
- **Otomasyon:** Kısmen: `maestro/flows/profile/patient-profile-consultation-form.yaml` (adım 1–4; yalnız Android). Form gönderilmez. 2. adımda listenin profille sınırlı olduğu, katalogdaki "Anjiyo ve Stent"in "anjiyo" aramasında çıkmamasıyla denetlenir; 3. adımda talep oluşmadığı, düğmenin etkin kalmasıyla. 5. adımın üst düğme kısmı `maestro/flows/quote/patient-consultation-submit-cancel.yaml`de (TC-TEKLIF-015 4: kendi hekimimize talep gönderilip yenilenince düğme pasif). Kalanı yazılabilir (5: hizmetlerin "Teklif al"ının pasifliği, aynı akışa eklenebilir).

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

### TC-UZMAN-012 · Randevu kartı: hekim profilinde hizmet seçimi ve "Randevu al"

- **Durum:** Taslak (1.6.7 (250), `0942703b`): koddan yazıldı, ilk koşuda gözden geçirilecek.
- **Sürüm:** 1.6.7 (42) ve sonrası (`0942703b`): profildeki randevu kartı bu sürümde geldi.
- **Öncelik:** P1 · **Rol:** Misafir, hasta · **İlgili risk:** #12
- **Ön koşul ve test verisi:** Test sunucusunda DoctorCalendar'a bağlı ve randevu alınabilen (`calendar.bookable`) bir hekim profili; hangi hekim olduğu ekipten öğrenilir (test verisi). Varsa iki takvimli (muayenehane ve klinik) bir hekim. Misafir için temiz başlangıç; hasta için Hesaplar sayfasındaki hasta hesabı.
- **Teknik:** Ekran denetimi; denklik sınıfları: randevu alınabilen hekim / alınamayan hekim / kendi profili; misafir × üye.
- **Otomasyon:** Engelli. Engel: test verisi (randevu alınabilen hekim); erişilebilirlik düzeltmesi (randevu penceresi alttan açılır).

**Adımlar**
1. Hasta olarak randevu alınabilen hekimin profilini aç; üst kartın altına kaydır.
2. Hizmet seçmeden "Randevu al"a bak.
3. Bir hizmete dokun, sonra "Randevu al"a dokun.
4. Pencereyi kapat. Hekimin ikiden çok hizmeti varsa "Tüm hizmetleri göster ({{total}})" bağlantısına dokun.
5. İki takvimli hekimde üstteki yer çiplerinden diğerine dokun.
6. Randevu alınamayan bir hekimin profiline ve hekim hesabıyla kendi profiline bak.
7. Misafir olarak 1 ve 3'ü yap; açılan giriş penceresinden hasta hesabıyla giriş yap.

**Beklenen sonuç**
- 1: Kart başlığı "Randevu için hizmet seç", altında "Tarihi bir sonraki adımda seçersin". En çok iki hizmet satırı (ad, "{{minutes}} dakika", "Klinikte" / "Online" / "Klinikte / Online", fiyat ya da "Ücretsiz", varsa "En erken {{date}}"). Altta "Randevu al" ve "Talebin kuruluşa iletilir; onaydan sonra randevun netleşir." Hizmetler yüklenirken gri iskelet; hizmet yoksa "Şu an online randevu alınamıyor."; hata olursa "Tekrar dene".
- 2: "Randevu al" pasiftir.
- 3: Alttan "Randevu talebi oluşturun" penceresi doğrudan "Tarih ve saat" adımında açılır ("Adım 2 / 3"); başlık altında hekimin adı.
- 4: Pencere "Hizmet seçimi" adımında ("Adım 1 / 3") bütün hizmetlerle açılır.
- 5: Seçili hizmet düşer, hizmet listesi o yerin hizmetleriyle yenilenir. Boş saati olmayan yerin çipi soluk ve dokunulamaz.
- 6: Randevu kartı hiç görünmez.
- 7: Misafirde "Randevu al" giriş penceresini açar ("Medifinder'a Hoş Geldiniz"). Giriş tamamlanıp pencere kapanınca randevu penceresi aynı hizmetle açılır. Giriş yapmadan kapatılırsa randevu penceresi açılmaz.

### TC-UZMAN-013 · Randevu talebi uçtan uca: hizmet, tarih ve saat, onay, sonuç

- **Durum:** Taslak (1.6.7 (250), `0942703b`): koddan yazıldı, ilk koşuda gözden geçirilecek.
- **Sürüm:** 1.6.7 (42) ve sonrası (`0942703b`): randevu talebi bu sürümde geldi.
- **Öncelik:** P1 · **Rol:** Hasta · **İlgili risk:** #12
- **Ön koşul ve test verisi:** TC-UZMAN-012'deki hekim. Telefonu doğrulanmış hasta hesabı. Talep hekimin gerçek takvimine düşer: hangi hekim ve saatle deneneceği ekiple konuşulur (onay gerekli).
- **Teknik:** Durum geçişi: hizmet → tarih ve saat → onay (5 dakikalık kilit) → sonuç.
- **Otomasyon:** Engelli. Engel: test verisi; onay gerekli; erişilebilirlik düzeltmesi.

**Adımlar**
1. Kartta hizmet seçmeden "Tüm hizmetleri göster"le pencereyi aç; "Devam et"e bak, bir hizmet seçip "Devam et"e dokun.
2. "Tarih ve saat" adımında gün şeridine ve saat ızgarasına bak; hizmet online da veriliyorsa "Online"a dokun.
3. Bir saat seçip "Devam et"e dokun.
4. "Onay" adımına bak.
5. "Talebi gönder"e dokun.
6. "Kapat"a dokun; Sen > "Randevular"a ve "Randevular" ekranına bak (TC-PROFIL-013).

**Beklenen sonuç**
- 1: Hizmet seçilmeden "Devam et" pasiftir; seçince "Tarih ve saat" adımı açılır. "Vazgeç" pencereyi kapatır.
- 2: Başlık "Tarih ve saat seçiniz". Gün şeridi bugünden başlar, bugün "Bugün" diye yazar; boş saati olmayan gün soluktur. İlk boş gün seçili gelir. Dolu saatler soluk ve dokunulamaz. Kurumun saat dilimi cihazınkinden farklıysa "Saatler kurumun yerel saatine göre gösteriliyor.". Hiç boş saat yoksa "Önümüzdeki haftalarda boş saat yok.". "Klinikte" / "Online" değişince seçili gün ve saat düşer.
- 3: Saat seçilmeden "Devam et" pasiftir; dokununca düğmede yükleniyor göstergesi, sonra "Onay" adımı ("Adım 3 / 3").
- 4: "Talebinizi kontrol edin"; "{{ad}} olarak devam ediyorsunuz" ve maskeli telefonla "· doğrulanmış". "Randevu talebi özeti": Hizmet, Tarih ve saat, (iki takvimli hekimde) Kurum, Görüşme türü, Ücret. Altında "Bu saat sizin için {{mm:ss}} boyunca ayrıldı" (5 dakikadan geri sayar) ve "Bu bir kesinleşmiş randevu değildir. Kuruluş onayından sonra randevunuz netleşir."
- 5: "Randevu talebiniz iletildi"; "Talep detayları"nda "Talep no" (#…), hizmet, tarih ve saat, görüşme türü; onay bekliyorsa "Yanıt bekliyor" rozeti. "Talep detaylarını telefon numaranıza gönderdik." ve kesinleşmemiş uyarısı. Olası hata: SMS gerçekten gitmese de bu satır her zaman görünür (`ResultStep.tsx`); telefona SMS gelip gelmediğine bak.
- 6: Pencere kapanır. Talep "Yaklaşan" listesinde "Yanıt bekliyor" rozetiyle görünür (liste talep gönderilince yenilenir).

### TC-UZMAN-014 · Randevu: kilit süresi, geri dönüş, dolu saat ve doğrulanmamış telefon

- **Durum:** Taslak (1.6.7 (250), `0942703b`): koddan yazıldı, ilk koşuda gözden geçirilecek.
- **Sürüm:** 1.6.7 (42) ve sonrası (`0942703b`): randevu talebi bu sürümde geldi.
- **Öncelik:** P1 · **Rol:** Hasta · **İlgili risk:** #12
- **Ön koşul ve test verisi:** TC-UZMAN-012'deki hekim. Telefonu doğrulanmış bir hasta hesabı ve telefonu olmayan ya da doğrulanmamış ikinci bir hasta hesabı (test hesabı). 4. adım için aynı saati aynı anda isteyen ikinci bir cihaz ya da hesap.
- **Teknik:** Durum geçişi (kilit: alındı → bırakıldı / süresi doldu); hata tahmini: yarış durumu.
- **Otomasyon:** Engelli. Engel: test verisi; test hesabı; erişilebilirlik düzeltmesi.

**Adımlar**
1. Onay adımına gel (TC-UZMAN-013, 1–3); "Geri"ye dokun, aynı saati yeniden seç ve "Devam et"e dokun.
2. Onay adımında Android geri tuşuna bas; sonra pencereyi aşağı çekerek kapat ve kartı yeniden aç.
3. Onay adımında 5 dakika bekle.
4. İki hesapta aynı saati seç; birinde "Devam et"e dokunduktan sonra diğerinde dokun.
5. Telefonu doğrulanmamış hesapla bir saat seçip "Devam et"e dokun; "Telefonu doğrula"ya dokun.

**Beklenen sonuç**
- 1: "Geri" saati bırakır ve "Tarih ve saat" adımına döner; aynı saat yeniden seçilebilir ve kilit yeniden alınır.
- 2: Geri tuşu "Tarih ve saat" adımına döner (ilk adımda ve sonuçta pencereyi kapatır). Kapatınca kilit bırakılır; yeniden açılan pencerede aynı saat boş görünür.
- 3: Süre dolunca "Saat ayırma süresi doldu. Lütfen saati yeniden seçin." bildirimi; "Tarih ve saat" adımına dönülür, seçili saat düşer, saatler yenilenir.
- 4: İkinci hesapta sunucunun mesajıyla hata bildirimi (409 `slot_taken`); seçili saat düşer ve saatler yenilenir, saat artık dolu görünür. Bildirimde ham tarih listesi görünmez.
- 5: Kilit alınmadan "Onay" adımı açılır: kimlik kutusu uyarı renginde, "Randevu için telefon numaranızı doğrulayın." ve "Telefonu doğrula"; "Talebi gönder" pasif. "Telefonu doğrula" ya da "Değiştir" pencereyi kapatır ve Ayarlar'daki telefon düzenleyicisini açar.

### TC-UZMAN-015 · Klinik profilinde randevu: hekim seçimi

- **Durum:** Taslak (1.6.7 (250), `0942703b`): koddan yazıldı, ilk koşuda gözden geçirilecek.
- **Sürüm:** 1.6.7 (42) ve sonrası (`0942703b`): profildeki randevu kartı bu sürümde geldi.
- **Öncelik:** P2 · **Rol:** Hasta · **İlgili risk:** #12
- **Ön koşul ve test verisi:** Test sunucusunda randevu alınabilen (`calendar.bookable`) ve DoctorCalendar'a bağlı hekimleri olan bir klinik profili (test verisi).
- **Teknik:** Ekran denetimi; denklik sınıfları: boş saati olan hekim / olmayan hekim / hekim yok.
- **Otomasyon:** Engelli. Engel: test verisi; erişilebilirlik düzeltmesi.

**Adımlar**
1. Kliniğin profilini aç; randevu kartına bak.
2. Hekim seçmeden "Randevu al"a bak; bir hekim seç ve "Randevu al"a dokun.
3. Pencerede hizmet seçip tarih ve saat adımına geç, sonra pencereyi kapat.

**Beklenen sonuç**
- 1: Kart başlığı "Randevu için hekim seç", altında "Hizmeti ve tarihi sonraki adımlarda seçersin". Her satırda hekimin fotoğrafı ve adı; boş saati olmayan hekim soluk, altında "Şu an randevu alınamıyor", seçilemez. Hekim yoksa "Şu an randevu alan hekim yok.".
- 2: Hekim seçilmeden "Randevu al" pasiftir. Pencere "Hizmet seçimi" adımında açılır; başlık altında hekimin adı ve kliniğin adı.
- 3: Akış TC-UZMAN-013 gibidir; onay adımında "Kurum" satırı kliniğin adını gösterir.

### TC-UZMAN-016 · Profil randevu kartında aylık takvim: gün seçip "Randevu al" ile o güne açılır

- **Durum:** Taslak (1.6.7 (256), `a93674e7`): koddan yazıldı, ilk koşuda gözden geçirilecek.
- **Sürüm:** 1.6.7 (43) ve sonrası (`453cb782`): profil randevu kartına aylık takvim geldi. TC-UZMAN-012'deki "Tarihi bir sonraki adımda seçersin" ifadesi ve TC-UZMAN-015'in açılış adımı gözden geçirilmeli.
- **Öncelik:** P1 · **Rol:** Hasta, Misafir · **İlgili risk:** #13
- **Ön koşul ve test verisi:** Randevu alınabilen (DoctorCalendar takvimli) hekim ve klinik profili; hasta hesabı.
- **Teknik:** Denklik sınıfları: hizmet seçili / değil; uygun gün / soluk gün; misafir / hasta.
- **Otomasyon:** Engelli. Engel: test verisi (randevu alınabilen hekim ve klinik profili).

**Adımlar**
1. Hekim profilinde randevu kartındaki takvime bak; ipucunu oku.
2. Hizmet seçmeden noktalı bir güne dokun; sonra soluk bir güne dokun.
3. "Randevu al"a dokun.
4. Pencereyi kapatıp hizmeti değiştir.
5. Uygun günü olmayan bir aya geç.
6. Misafirken gün seçip "Randevu al", giriş yap.
7. Klinik profilinde doktor seç, takvimden gün seç, "Randevu al".

**Beklenen sonuç**
- 1: "Randevu alınabilen günler işaretli. Bir gün seç, sonra Randevu al'a dokun."
- 2: Noktalı gün seçilir ve ilk hizmet kendiliğinden seçilir; soluk güne dokunmak bir şey yapmaz.
- 3: Pencere "Adım 2 / 3" tarih ve saat adımında, seçilen gün seçili açılır.
- 4: Gün seçimi temizlenir.
- 5: "Bu ay uygun gün yok."
- 6: Girişten sonra pencere aynı günle açılır.
- 7: Pencere saat adımında o günle açılır; gün seçmeden "Randevu al" hizmet adımında açılır.
