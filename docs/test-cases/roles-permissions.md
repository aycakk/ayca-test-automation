# Roller, yetkiler, profesyonel başvuru ve ekip

Kimlik öneki: `TC-ROL`. Misafir korumaları, rol × işlem kuralları, kimlik değiştirme, kurum üyesi modu, profesyonel sayfa başvurusu ve sahiplenme, ekip daveti ve üyelik. Okuma kuralları: `README.md`.

## Senaryo listesi

| Kimlik | Başlık | Öncelik | Otomasyon |
|---|---|---|---|
| TC-ROL-001 | Başvurularım: başvurunun gerçek durumu ve reddedilen başvurunun nedeni | P1 | engelli: test hesabı, test verisi |
| TC-ROL-002 | Sayfa başvurusunda hizmet önerileri kategoriye göre, hizmet listesi uzmanlığa göre gruplu | P1 | kısmen (Android) |

**Ortak ön koşullar**
- Test ortamı (apiv3): kullanımdaki test paketi. Emülatör `MF_QA_Pixel` (Türkçe).
- Başvurunun durumu (bekliyor, bilgi istendi, reddedildi) ekibin panelinden ilerletilir; tester kendisi değiştiremez.

### TC-ROL-001 · Başvurularım: başvurunun gerçek durumu ve reddedilen başvurunun nedeni

- **Durum:** Taslak (1.6.6 (40), `9ad24e77`): koddan yazıldı, ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Hasta · **İlgili risk:** #10
- **Sürüm:** 1.6.6 (40) ve sonrası (`9ad24e77`): durum rozeti ve reddedilen başvuru kartı bu sürümde geldi (MF-5404); önceki pakette rozet hep "Beklemede" yazıyor, reddedilen başvuru listeden kayboluyordu.
- **Ön koşul ve test verisi:** Kurum sayfası başvurusu yapmış bir hasta hesabı. Başvurulardan biri bekliyor, biri "bilgi istendi" durumunda, biri ret nedeniyle reddedilmiş (ekip panelden ayarlar).
- **Teknik:** Durum geçişi: bekliyor → bilgi istendi → reddedildi; karar tablosu: durum × rozet.
- **Otomasyon:** Engelli. Engel: test hesabı (başvurusu olan hesap yok); test verisi (başvuru durumlarını panelden ilerletme).

**Adımlar**
1. "Başvurularım" ekranını aç (doğrulanmalı: Sen sekmesindeki ya da kimlik menüsündeki giriş).
2. Kartlardaki durum rozetlerine bak.
3. Ekip bir başvuruyu panelden reddederken uygulamada başka bir ekrana geç, sonra "Başvurularım"a geri dön.
4. Hiç başvurusu olmayan bir hesapla ekranı aç.
5. İnterneti kapatıp ekranı aç (doğrulanmalı).

**Beklenen sonuç**
- 1: Başlık "Başvurularım".
- 2: Bekleyen başvuruda "Beklemede" (sarı), bilgi istenende "Bilgi istendi" (mavi), reddedilende "Reddedildi" (kırmızı) rozeti. Reddedilen kartın altında "Ret nedeni: {{not}}"; ekip not yazmadıysa bu satır görünmez. Kartta kurum adı ve şehir/ülke yazar.
- 3: Ekrana her dönüşte durum tazelenir; karara bağlanan başvuru "Beklemede" kalmaz.
- 4: "Bekleyen başvuru yok."
- 5: Hata görünümü ve "Tekrar dene" çıkar. Olası hata: reddedilen başvurular yüklenemezse bekleyen başvurular da hata görünümünün arkasında kalıyor (`MyApplicationsScreen.tsx`: `isError` yalnız ret listesine bağlı). Bekleyen başvurular görünmeliydi.

### TC-ROL-002 · Sayfa başvurusunda hizmet önerileri kategoriye göre, hizmet listesi uzmanlığa göre gruplu

- **Durum:** Taslak (1.6.6 (40), `9ad24e77`): koddan yazıldı, ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Hasta · **İlgili risk:** #10
- **Sürüm:** 1.6.6 (40) ve sonrası (`9ad24e77`): kategoriye göre hizmet önerisi ve uzmanlık başlıklı hizmet listesi bu sürümde geldi (MF-5356).
- **Ön koşul ve test verisi:** Oturumlu hesap, kurum sayfası başvurusu başlatılmış ve "Hangi alanlarda hizmet veriyorsun?" ekranına gelinmiş (Sen başlığındaki profil menüsü > "Profesyonel profil ekle" > "Şimdi ekleyin." > "Klinik / poliklinik" > "Sayfanın temel bilgileri" > "Devam et"). "Sayfanın temel bilgileri"ndeki "Devam et" hesabın kendi konumunu ve web sitesini değiştirir (BUG-006): formda hesabın "Hesap bilgileri"ndeki ülke ve şehrini seç, web sitesini boş bırak. Başvuru gönderilmez (son adım "Gönder"e dokunulmaz).
- **Teknik:** Denklik sınıfları: kategori seçilmemiş, önerisi olan kategori, önerisi boş kategori; hata tahmini: kaydırma seçimi.
- **Otomasyon:** Kısmen: `maestro/flows/roles/page-application-services.yaml` (1–5), yalnız Android; başvuru gönderilmez, formda hesabın kendi konumu seçilir ve sonunda "Hesap bilgileri"nde değişmediği kontrol edilir. 5. adımdaki küçük harfli "implant" araması `maestro/flows/roles/service-search-turkish-i.yaml`, `known-bug` etiketiyle: BUG-005 düzelene kadar kalır. Elle kalan: önerisi boş kategori (2), 6. adım. Engel: erişilebilirlik düzeltmesi (iOS'ta hizmet penceresinin içi görünmüyor); test verisi (önerisi boş bir kategori bilinmiyor; 6. adım için bekleyen bir sayfa başvurusu gerekir, göndermek onay ister).

**Adımlar**
1. Kategori seçmeden "Sunduğunuz hizmetler" çiplerine bak.
2. "Birincil kategori"de bir kategori seç (ör. diş kliniği); hizmet çiplerine yeniden bak. Bir ikincil kategori ekle; yine bak.
3. Bir öneri çipine dokun; çiplere bak.
4. Hizmet çiplerinin sonundaki "＋ Hizmetimi ekleyin" ile "Hizmetlerinizi seçin" penceresini aç (kategorilerin yanındaki "Ara…" kategori listesini açar); listeyi kaydırarak başlıklara bak. Pencerede hızlıca kaydır.
5. "Hizmet ara"ya bir hizmet adı yaz (ör. "Lazer"); sonra küçük harfle "implant" yaz.
6. Aynı ekranı ayarlardaki işletme türü düzenleyicisinden (bekleyen başvuru önizlemesi) aç (doğrulanmalı).

**Beklenen sonuç**
- 1: Popüler hizmetler önerilir (katalogda `is_popular` olanlar; test sunucusunda ör. "Bariatrik ve Metabolik Cerrahi", "Genel Kontrol").
- 2: Çipler birincil kategorinin önerilerine döner, tekrar eden çip olmaz (test sunucusunda "Diş Kliniği": "Diş İmplantları", "Estetik Diş Hekimliği", "Genel Diş Tedavileri", "Diş Beyazlatma (Bleaching)", "Gülüş Tasarımı (Hollywood Smile)"). İkincil kategorinin önerileri havuzda birincilinkilerin arkasına eklenir: birincilin önerileri beş çipi dolduruyorsa ikincil kategori eklenince çipler değişmez. Kategorilerin önerisi yoksa popüler hizmetler kalır.
- 3: Seçilen hizmet seçili olarak çiplerin başına geçer; diğer öneriler yerinde kalır ve çip sayısı beş kalır (seçilen hizmet zaten çiplerde olduğu için yerine yeni öneri gelmez).
- 4: Hizmetler uzmanlık başlıkları altında, başlıklar alfabetik; uzmanlığı olmayanlar en sonda "Diğer" başlığında (ör. "Medikal" aramasında "Medikal Estetik"ten sonra). Pencereyi açarken seçili olanlar başlıksız, işaretli olarak en üstte. Hızlı kaydırma hiçbir hizmeti seçmez (TC-ARAMA-002).
- 5: Eşleşen hizmetler kendi başlıklarıyla görünür ("Lazer": "Dermatoloji" altında üç hizmet, "Göz Hastalıkları" altında "Lazer Göz Ameliyatı"); boş kalan başlık çizilmez. "implant" de "Ağız, Diş ve Çene Cerrahisi" altında "Diş İmplantları"nı bulur. Bilinen hata (BUG-005): "İ" ile yazılan hizmetler küçük "i" ile bulunmuyor, "implant" yazınca "Öğe bulunamadı" çıkıyor.
- 6: Aynı gruplama ve öneriler.
