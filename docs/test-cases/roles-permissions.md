# Roller, yetkiler, profesyonel başvuru ve ekip

Kimlik öneki: `TC-ROL`. Misafir korumaları, rol × işlem kuralları, kimlik değiştirme, kurum üyesi modu, profesyonel sayfa başvurusu ve sahiplenme, ekip daveti ve üyelik. Okuma kuralları: `README.md`.

## Senaryo listesi

| Kimlik | Başlık | Öncelik | Otomasyon |
|---|---|---|---|
| TC-ROL-001 | Başvurularım: başvurunun gerçek durumu ve reddedilen başvurunun nedeni | P1 | engelli: test hesabı, test verisi |
| TC-ROL-002 | Sayfa başvurusunda hizmet önerileri kategoriye göre, hizmet listesi uzmanlığa göre gruplu | P1 | engelli: test hesabı, onay gerekli |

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
- **Ön koşul ve test verisi:** Oturumlu hesap, kurum sayfası başvurusu başlatılmış ve "Hangi alanlarda hizmet veriyorsun?" ekranına gelinmiş (Expertise ya da ProfileManualAdd > "Devam"). Başvuru gönderilmez (son adım "Gönder"e dokunulmaz).
- **Teknik:** Denklik sınıfları: kategori seçilmemiş, önerisi olan kategori, önerisi boş kategori; hata tahmini: kaydırma seçimi.
- **Otomasyon:** Engelli. Engel: test hesabı (Hesaplar'daki hasta kaydı hekim kaydıyla aynı hesap ve ana kimliği hekim; yalnız hasta kimliği olan bir hesap gerekli); onay gerekli (sayfa formundaki "Devam" hesabın konum ve web sitesini sunucuda değiştirir: `userService.patchProfile`).

**Adımlar**
1. Kategori seçmeden "Sunduğunuz hizmetler" çiplerine bak.
2. "Birincil kategori"de bir kategori seç (ör. diş kliniği); hizmet çiplerine yeniden bak. Bir ikincil kategori ekle; yine bak.
3. Bir öneri çipine dokun; çiplere bak.
4. "Ara…" ile "Hizmetlerinizi seçin" penceresini aç; listeyi kaydırarak başlıklara bak. Pencerede hızlıca kaydır.
5. "Hizmet ara"ya bir hizmet adı yaz.
6. Aynı ekranı ayarlardaki işletme türü düzenleyicisinden (bekleyen başvuru önizlemesi) aç (doğrulanmalı).

**Beklenen sonuç**
- 1: Popüler hizmetler önerilir.
- 2: Çipler seçilen kategorilerin en çok sunulan hizmetlerine döner, tekrar etmez; kategorinin önerisi yoksa popüler hizmetler kalır.
- 3: Seçilen hizmet çiplerin başına geçer, yerine sıradaki öneri gelir.
- 4: Hizmetler uzmanlık başlıkları altında, başlıklar alfabetik; uzmanlığı olmayanlar en sonda "Diğer" başlığında. Pencereyi açarken seçili olanlar başlıksız en üstte. Hızlı kaydırma hiçbir hizmeti seçmez (TC-ARAMA-002).
- 5: Eşleşen hizmetler kendi başlıklarıyla görünür; boş kalan başlık çizilmez.
- 6: Aynı gruplama ve öneriler.
