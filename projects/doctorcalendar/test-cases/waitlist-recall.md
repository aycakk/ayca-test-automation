# Bekleme listesi ve Geri Çağırma

Kimlik öneki: `TC-DC-BEKLEME` (Bekleme Listesi, Randevu İsteği, bekleme kaydı formu ve bölüm detayı) ve `TC-DC-GERICAGIRMA` (Ayarlar › Geri Çağırma'daki takipler ve "Takip ekle"). Bekleme kaydına uyan boş saatin randevuya çevrilmesi, zamanı gelen takiplerin listelenip kapatılması ve bölüm detayında hekimler (DOC-812), bekleme kaydını düzenleme (DOC-881), bekleme formunda geçersiz saat uyarısı (DOC-550), elle takip ekleme ve mesaj önizlemesi (DOC-882). Okuma kuralları: `/Users/ayca/Desktop/ayca-test-automation/docs/test-cases/README.md` (biçim oradan alındı).

Senaryolar dc-mobile `origin/dev` `e12b821` (12 Kasım 2026) kodundan yazıldı. Tırnak içindeki metinler `src/i18n/locales/tr.json`'dan; davranışlar `src/app/(app)/waitlist/index.tsx`, `waitlist/[id].tsx`, `waitlist/new.tsx`, `src/features/waitlist/` (`queries.ts`, `model.ts`), `src/components/ui/time-input.tsx`, `src/app/(app)/departments/[id]/index.tsx`, `src/features/departments/model.ts`, `src/app/(app)/settings/recall/index.tsx`, `settings/recall/follow-up.tsx`, `src/features/settings/recall.ts` ve `src/app/(app)/patients/[id]/index.tsx` kodundan alındı. Geliştiricinin Maestro akışları: `.maestro/flows/waitlist-edit.yaml`, `waitlist-any-doctor.yaml`, `follow-up-new.yaml`.

## Güvenlik kuralı

- **Bekleme kaydından randevu oluşturmak ("Randevu onayla", "Randevuyu onayla") gerçek bir randevu açar ve hastaya randevu mesajı gidebilir.** Yalnız ekibin kendi numarasıyla açılmış test hastasının kaydında yapılır; gerçek hastası olan kayıtta dokunulmaz.
- **Takip eklemek, takip gününde hastaya gerçek SMS, e-posta ya da WhatsApp gönderir** (ilk kanal o gün 10:00'da, SMS yedeği iki gün sonra). Takip yalnız test hastasına eklenir ve test bitince "Takibi kapat" ile kapatılır. Gerçek hastanın takibi kapatılmaz.
- "Randevuyu iptal et" bekleme kaydını siler; yalnız testin kendi açtığı kayıtta kullanılır.
- Bu adımlar test hastası dışında "Engelli. Engel: onay gerekli" sayılır.

## Senaryo listesi

| Kimlik | Başlık | Linear | Öncelik | Otomasyon |
|---|---|---|---|---|
| TC-DC-BEKLEME-001 | Bekleme kaydı kartında talebe uyan boş saatler | DOC-812 | P1 | yazılabilir |
| TC-DC-BEKLEME-002 | Karttaki saati seçip "Randevu onayla": randevu açılır, kayıt listeden çıkar | DOC-812 | P0 | engelli |
| TC-DC-BEKLEME-003 | Randevu İsteği'nde saat seçip "Randevuyu onayla" | DOC-812 | P1 | engelli |
| TC-DC-BEKLEME-004 | Uyan saat yokken "Talebe uyan boş saat yok"; seçimi geri alma ve "+N Zaman" | DOC-812 | P2 | yazılabilir |
| TC-DC-BEKLEME-005 | Bölüm detayında bölümün bütün hekimleri listelenir | DOC-812 | P1 | engelli |
| TC-DC-BEKLEME-006 | "Talebi düzenle": form kaydın bilgileriyle dolu açılır, hasta değiştirilemez | DOC-881 | P1 | kısmen |
| TC-DC-BEKLEME-007 | Düzenleme kaydedilince liste ve eşleşen saatler yenilenir | DOC-881 | P1 | kısmen |
| TC-DC-BEKLEME-008 | Düzenlemede doktoru "Fark etmez" yapmak | DOC-881 | P2 | kısmen |
| TC-DC-BEKLEME-009 | Düzenlemeden "Vazgeç" ile çıkınca kayıt değişmez | DOC-881 | P2 | yazılabilir |
| TC-DC-BEKLEME-010 | Bulunamayan kaydın düzenleme bağlantısı | DOC-881 | P2 | yazılabilir |
| TC-DC-BEKLEME-011 | Başlangıçta geçersiz saat (24:00): tek uyarı, kayıt yok | DOC-550 | P1 | yazılabilir |
| TC-DC-BEKLEME-012 | İki alanda geçersiz saat (24:00 / 29:00): her alanın altında kendi uyarısı | DOC-550 | P1 | yazılabilir |
| TC-DC-BEKLEME-013 | Saat sınırları: 00:00, 23:59, 23:60, eksik saat | DOC-550 | P2 | yazılabilir |
| TC-DC-BEKLEME-014 | Geçerli saatlerde başlangıç ≥ bitiş ve tek alanlı aralık uyarısı | DOC-550 | P1 | yazılabilir |
| TC-DC-BEKLEME-015 | Düğme metinleri: "Bekleme listesine ekle" ve "Listeye ekle" | DOC-550 | P2 | yazılabilir |
| TC-DC-BEKLEME-016 | Düzenleme formunda da geçersiz saat kuralı | DOC-550 | P2 | yazılabilir |
| TC-DC-GERICAGIRMA-001 | "Zamanı gelen takipler": satır, rozet, mesaj metni | DOC-812 | P1 | yazılabilir |
| TC-DC-GERICAGIRMA-002 | "Hastayı aç" hastanın profilini açar | DOC-812 | P2 | yazılabilir |
| TC-DC-GERICAGIRMA-003 | "Takibi kapat": onay sorusu, vazgeçme ve kapatma | DOC-812 | P1 | yazılabilir |
| TC-DC-GERICAGIRMA-004 | Zamanı gelen takipte mesaj gönderme | DOC-812 | P1 | engelli |
| TC-DC-GERICAGIRMA-005 | Takip yokken "Yaklaşan takip yok" | DOC-812 | P2 | yazılabilir |
| TC-DC-GERICAGIRMA-006 | Hasta profilinden "Takip ekle": varsayılanlar, önizleme ve kayıt | DOC-882 | P0 | kısmen |
| TC-DC-GERICAGIRMA-007 | Geri Çağırma'dan "Takip ekle": hasta seçimi zorunlu | DOC-882 | P1 | yazılabilir |
| TC-DC-GERICAGIRMA-008 | "Bir süre sonra": süre sınırları 0 / 1 / 60 / 61 ve birimler | DOC-882 | P1 | yazılabilir |
| TC-DC-GERICAGIRMA-009 | "Belirli bir gün": gün zorunlu, en erken yarın | DOC-882 | P1 | yazılabilir |
| TC-DC-GERICAGIRMA-010 | Kanallar ve SMS yedeği | DOC-882 | P1 | yazılabilir |
| TC-DC-GERICAGIRMA-011 | İsteğe bağlı başlık ve hizmet | DOC-882 | P2 | yazılabilir |
| TC-DC-GERICAGIRMA-012 | Önizleme bir alan değişince eskir | DOC-882 | P2 | yazılabilir |
| TC-DC-GERICAGIRMA-013 | "Vazgeç" ile çıkınca takip kaydedilmez | DOC-882 | P2 | yazılabilir |

**Ortak ön koşullar**
- Paket: Google Play'deki 1.0.2 (21), Android emülatöründe. API `apiv3.doctorcalendar.com` (test sunucusu). Bir hekim hesabıyla giriş yapılmış.
- Test hesapları: `dolu` (verili, tek hekimli, yazmaya uygun) ve `bos` (boş, yalnız okunur). Şifreler senaryoya yazılmaz. `dolu`'da ekibin kendi numarasıyla açılmış bir test hastası ("QA Test Hasta" gibi) ve onun açık bir bekleme kaydı hazırlanır; testten sonra silinir.
- Seçiciler `e12b821`'deki `testID`'lerdir; Play paketinin bu `testID`'leri taşıyıp taşımadığı (doğrulanmalı). Bekleme Listesi ana ekranında, kartlarında ve bölüm ekranlarında `testID` yok; buralarda Maestro metinle seçer.
- `doctorcalendar://dev-login?account=…` bağlantısı ve geliştiricinin `.maestro/subflows/login.yaml` akışı yalnız geliştirme (`__DEV__`) paketinde çalışır (`src/app/dev-login.tsx`); Play paketinde Ana Sayfa'ya döner. Play paketinde otomasyon, giriş ekranında "E-posta ile giriş yap" arayüzünden metinle giriş yapar. Geliştiricinin akışları bu yüzden Play paketinde giriş adımı değiştirilmeden koşmaz.
- Yollar: Bekleme Listesi = Daha Fazla › "Bekleme Listesi" (`id: tab-more`, `id: more-waitlist`) ya da `doctorcalendar://waitlist`; Randevu İsteği `doctorcalendar://waitlist/<id>`; düzenleme `doctorcalendar://waitlist/new?edit=<id>`; Geri Çağırma = Ayarlar › "Geri Çağırma (Recall)" (`id: settings-row-settingsRecall`) ya da `doctorcalendar://settings/recall`; Takip ekle `doctorcalendar://settings/recall/follow-up` (hastayla: `?patient=<id>`); hasta profili `doctorcalendar://patients/<id>`; Bölümler Daha Fazla › "Bölümler" (`id: more-departments`, bireysel hesapta yok) ya da `doctorcalendar://departments/<id>`.
- Haftanın günleri formda `waitlist-form-day-0` (Pzt) … `waitlist-form-day-6` (Paz).

### TC-DC-BEKLEME-001 · Bekleme kaydı kartında talebe uyan boş saatler

- **Linear:** `DOC-812`
- **Durum:** Taslak (koddan, 2026-11-13, e12b821): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `dolu`'da test hastasının açık bekleme kaydı: hizmeti seçili, günleri ve saat aralığı önümüzdeki 14 günde boş saati olan bir pencere (ör. Pzt 09:00–12:00). Hekimin o günlerde çalışma saati var.
- **Teknik:** Ekran denetimi.
- **Otomasyon:** Yazılabilir: `dolu` ile; yalnız okur. Seçiciler: `id: more-waitlist`; kartlarda `testID` yok: `text: "<hasta adı>"`, `text: "Uygun zaman seç:"`, saat çipleri `text: "09:00"`, `text: "\\+\\d+ Zaman"`.

**Adımlar**
1. Bekleme Listesi'ni aç; üstteki özet kartına bak.
2. Test hastasının kartına bak.
3. Kartta listelenen günleri ve saatleri say.

**Beklenen sonuç**
- 1: Özette "{{count}} hasta bekliyor" (ör. "3 hasta bekliyor"), altında "Uygun zaman oluştuğunda talebi randevuya dönüştür." ve "Bekleme listesine ekle" düğmesi.
- 2: Kartta hasta adı, "{{count}} gündür bekliyor", hizmet adı ve süresi; altında "Uygun zaman seç:" ve gün satırları ("gg.aa.yy", ör. "17.11.26") ile saat çipleri.
- 3: En çok iki gün ve gün başına en çok dört saat görünür. Gizli kalan saat varsa "+{{count}} Zaman" bağlantısı vardır. Saatler kaydın gün ve saat penceresinin içindedir.

### TC-DC-BEKLEME-002 · Karttaki saati seçip "Randevu onayla": randevu açılır, kayıt listeden çıkar

- **Linear:** `DOC-812`
- **Durum:** Taslak (koddan, 2026-11-13, e12b821): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P0 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** TC-DC-BEKLEME-001'deki kayıt; hasta ekibin numarasıyla açılmış test hastası. Oluşan randevu testten sonra iptal edilir.
- **Teknik:** Durum geçişi: bekliyor → saat seçildi → randevu.
- **Otomasyon:** Engelli. Engel: onay gerekli (gerçek randevu açılır ve hastaya mesaj gidebilir; yalnız test hastasıyla yazılabilir). Seçiciler: saat çipi `text: "<saat>"`, `text: "Randevu onayla"`, `id: appointment-detail-screen`.

**Adımlar**
1. Test hastasının kartında bir saate dokun.
2. Aynı saate yeniden dokun; sonra başka bir saate dokun.
3. "Randevu onayla"ya dokun.
4. Randevu detayındaki tarih, saat ve hizmete bak.
5. Bekleme Listesi'ne dön.

**Beklenen sonuç**
- 1: Saat seçili görünür; kartın altında "Randevu onayla" düğmesi çıkar.
- 2: İlk dokunuşta seçim kalkar ve düğme kaybolur; yeni saate dokununca o saat seçilir ve düğme geri gelir.
- 3: Randevu açılır ve o randevunun detayı açılır.
- 4: Tarih ve saat seçilen saat; hizmet kaydın hizmeti; öncelik "Normal".
- 5: Test hastasının kartı listede yok; özet sayısı bir azalmış. Bu saat diğer kartların önerilerinden de düşer.

### TC-DC-BEKLEME-003 · Randevu İsteği'nde saat seçip "Randevuyu onayla"

- **Linear:** `DOC-812`
- **Durum:** Taslak (koddan, 2026-11-13, e12b821): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Test hastasının açık bekleme kaydı (uyan boş saati var). Oluşan randevu testten sonra iptal edilir.
- **Teknik:** Durum geçişi: saat yok → saat seçildi → randevu.
- **Otomasyon:** Engelli. Engel: onay gerekli (yalnız test hastasıyla yazılabilir). Seçiciler: `doctorcalendar://waitlist/<id>`, `id: waitlist-request-screen`, `id: waitlist-request-time`, `id: waitlist-request-slot-sheet`, `id: waitlist-request-slots-option-<ISO saat>`, `id: waitlist-request-footer-primary`, `id: appointment-detail-screen`.

**Adımlar**
1. Bekleme Listesi'nde test hastasının adına dokun (kartta saat seçmeden).
2. Ekrandaki bilgilere bak.
3. Saat seçmeden "Randevuyu onayla"ya dokun.
4. Açılan pencerede bir saate dokun.
5. "Randevuyu onayla"ya dokun.

**Beklenen sonuç**
- 1: "Randevu İsteği" ekranı açılır.
- 2: Hasta kartı (ad, telefon, yaş ve e-posta varsa), saat kartında "Saat seç", altında "İşlem" (hizmet), "Öncelik" ("Normal"), "Doktor", "Klinik"; en altta "Talebi düzenle". Altta "Randevuyu iptal et" ve "Randevuyu onayla".
- 3: Randevu açılmaz; "Uygun zaman seç:" penceresi açılır ve bütün uyan saatleri gün gün listeler.
- 4: Pencere kapanır; saat kartında seçilen gün ("gün ay yıl, hafta günü") ve "SS:DD – SS:DD (süre)" yazar.
- 5: Randevu açılır; Randevu İsteği ekranı randevu detayıyla yer değiştirir (geri dönünce Bekleme Listesi gelir).

### TC-DC-BEKLEME-004 · Uyan saat yokken "Talebe uyan boş saat yok"; seçimi geri alma ve "+N Zaman"

- **Linear:** `DOC-812`
- **Durum:** Taslak (koddan, 2026-11-13, e12b821): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** İki test kaydı: biri hekimin çalışmadığı bir günde (ör. yalnız Pazar), diğeri iki günden fazla ya da günde dörtten fazla uyan saati olan geniş bir pencerede.
- **Teknik:** Denklik sınıfları: saat yok / az saat / çok saat.
- **Otomasyon:** Yazılabilir: `dolu` ile; kayıtları test hazırlar ve sonunda siler. Seçiciler: `text: "Talebe uyan boş saat yok"`, `text: "\\+\\d+ Zaman"`.

**Adımlar**
1. Bekleme Listesi'nde Pazar kaydının kartına bak.
2. Geniş pencereli kaydın kartında "+{{count}} Zaman"a dokun.

**Beklenen sonuç**
- 1: Saat çipleri yerine "Talebe uyan boş saat yok" yazar; "Randevu onayla" düğmesi yok.
- 2: Kart genişler; önümüzdeki 14 günün bütün uyan saatleri görünür ve "+N Zaman" bağlantısı kalkar.

### TC-DC-BEKLEME-005 · Bölüm detayında bölümün bütün hekimleri listelenir

- **Linear:** `DOC-812`
- **Durum:** Taslak (koddan, 2026-11-13, e12b821): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** klinik yöneticisi
- **Ön koşul ve test verisi:** Çok hekimli bir organizasyon (bireysel olmayan hesap); en az üç hekimli bir bölüm, hekimlerden biri bugün çalışmıyor ya da bu hafta randevusu yok. Karşılaştırma için web panelinde aynı bölümün hekim listesi.
- **Teknik:** Ekran denetimi; denklik sınıfları (yükü olan / olmayan hekim).
- **Otomasyon:** Engelli. Engel: test hesabı (çok hekimli organizasyon; `dolu` tek hekimli); bölüm ekranlarında `testID` yok. Seçiciler: `id: more-departments`, `text: "<bölüm adı>"`, `text: "Doktorlar"`, `text: "Takvimi Aç"`.

**Adımlar**
1. Daha Fazla › "Bölümler"de bölüme dokun.
2. "Doktorlar" kartındaki hekimleri say ve web panelindeki listeyle karşılaştır.
3. Bugün çalışmayan hekimin satırına bak.
4. Çalışan bir hekimin satırına bak.
5. Bir hekimin altındaki "Takvimi Aç"a dokun.

**Beklenen sonuç**
- 1: Bölüm detayı açılır: bölüm adı, "{{count}} aktif doktor", "Bölümü Düzenle", dört sayaç ("Aktif doktor", "Bugünkü randevu", "Bu hafta randevu", "Doluluk").
- 2: Kartın başlığı "Doktorlar", altında "Bugünkü randevu ve çalışma saati · Haftalık doluluk". Bölüme atanmış bütün hekimler listelenir; sayı web paneliyle aynı.
- 3: Satırda "Bugün kapalı" yazar; yük bilgisi yoksa yüzde rozeti ve çubuk yoktur ama hekim listededir.
- 4: Satırda "{{count}} randevu · {{hours}}" (ör. "4 randevu · 09:00–17:00"), haftalık doluluk rozeti ("%NN"; %90 ve üstü turuncu) ve çubuk.
- 5: Takvim sekmesi açılır (doğrulanmalı: o hekimin takvimine mi, genel takvime mi açıldığı; kod genel takvimi açıyor).

### TC-DC-BEKLEME-006 · "Talebi düzenle": form kaydın bilgileriyle dolu açılır, hasta değiştirilemez

- **Linear:** `DOC-881`
- **Durum:** Taslak (koddan, 2026-11-13, e12b821): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Test hastasının bekleme kaydı: hizmet, Pzt seçili, 09:00–12:00, son gün ve not dolu.
- **Teknik:** Ekran denetimi.
- **Otomasyon:** Kısmen: `.maestro/flows/waitlist-edit.yaml` (1–2: formun dolu açılması, "09:00"; geliştirme paketinde). Kalanı yazılabilir. Seçiciler: `doctorcalendar://waitlist/<id>`, `id: waitlist-request-edit`, `id: waitlist-form-screen`, `id: waitlist-form-patient`, `id: waitlist-form-service`, `id: waitlist-form-day-0`, `id: waitlist-form-from`, `id: waitlist-form-to`, `id: waitlist-form-until`, `id: waitlist-form-note`.

**Adımlar**
1. Kaydın Randevu İsteği ekranında "Talebi düzenle"ye dokun.
2. Formdaki alanlara bak.
3. "Hasta" alanına dokun.

**Beklenen sonuç**
- 1: Başlığı "Talebi düzenle" olan form açılır; üst satırda "Bekleme Listesi".
- 2: Hasta, hizmet, seçili günler ("Pzt" seçili), "Başlangıç" 09:00, "Bitiş" 12:00, "Son gün" ve "Not" kayıttaki değerlerle dolu. Alttaki düğmeler "Vazgeç" ve "Kaydet".
- 3: Hasta seçme penceresi açılmaz; hasta değiştirilemez.

### TC-DC-BEKLEME-007 · Düzenleme kaydedilince liste ve eşleşen saatler yenilenir

- **Linear:** `DOC-881`
- **Durum:** Taslak (koddan, 2026-11-13, e12b821): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** TC-DC-BEKLEME-006'daki kayıt; hekim Çarşamba öğleden sonra çalışıyor ve boş saati var.
- **Teknik:** Durum geçişi: eski talep → düzenlenmiş talep.
- **Otomasyon:** Kısmen: `.maestro/flows/waitlist-edit.yaml` (Çarşamba ve not eklenip kaydedilmesi, Randevu İsteği'ne dönüş). Saatlerin değiştiğinin denetimi yazılabilir. Seçiciler: `id: waitlist-form-day-2`, `id: waitlist-form-from`, `id: waitlist-form-to`, `id: waitlist-form-note`, `id: waitlist-form-footer-primary`, `id: waitlist-request-screen`, `id: waitlist-request-time`, `id: waitlist-request-slot-sheet`.

**Adımlar**
1. Düzenleme formunda Pzt'yi kaldır, "Çar"ı seç; "Başlangıç" 13:00, "Bitiş" 17:00 yap; notu "QA düzenlendi" yap.
2. "Kaydet"e dokun.
3. Saat kartına dokunup listelenen saatlere bak.
4. Bekleme Listesi'ne dön ve kaydın kartına bak.

**Beklenen sonuç**
- 1: Seçimler formda görünür; uyarı yok.
- 2: Form kapanır, Randevu İsteği ekranına dönülür.
- 3: Saatler yalnız Çarşamba 13:00–17:00 arasındadır; Pazartesi sabah saatleri yoktur.
- 4: Karttaki önerilen saatler de yeni talebe göredir.

### TC-DC-BEKLEME-008 · Düzenlemede doktoru "Fark etmez" yapmak

- **Linear:** `DOC-881`
- **Durum:** Taslak (koddan, 2026-11-13, e12b821): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** klinik yöneticisi
- **Ön koşul ve test verisi:** En az iki hekimli bir hesapta doktoru seçili bir bekleme kaydı (test hastası).
- **Teknik:** Denklik sınıfları: belirli doktor / "Fark etmez".
- **Otomasyon:** Kısmen: `.maestro/flows/waitlist-any-doctor.yaml` (1–3; geliştirme paketinde). Engel: test hesabı (iki hekimli hesap; `dolu`'da doktor alanı görünmez). Seçiciler: `doctorcalendar://waitlist/new?edit=<id>`, `id: waitlist-form-doctor`, `id: waitlist-form-doctor-sheet-option-all`, `id: waitlist-form-footer-primary`, `id: waitlist-request-facts`.

**Adımlar**
1. Kaydın düzenleme formunu aç; "Doktor" alanına dokun.
2. Pencerede "Fark etmez"e dokun.
3. "Kaydet"e dokun.
4. Randevu İsteği'nde "Doktor" satırına bak.

**Beklenen sonuç**
- 1: "Doktor" penceresi açılır: "Fark etmez" ve hekimler.
- 2: Alanda "Fark etmez" yazar.
- 3: Form kapanır.
- 4: "Doktor" satırında hekim adı yerine "—" yazar; önerilen saatler bütün hekimlerin boş saatleri olur.

### TC-DC-BEKLEME-009 · Düzenlemeden "Vazgeç" ile çıkınca kayıt değişmez

- **Linear:** `DOC-881`
- **Durum:** Taslak (koddan, 2026-11-13, e12b821): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Test hastasının bekleme kaydı.
- **Teknik:** Durum geçişi: düzenleme → vazgeç.
- **Otomasyon:** Yazılabilir: `dolu` ile; kaydı değiştirmez. Seçiciler: `id: waitlist-request-edit`, `id: waitlist-form-note`, `id: waitlist-form-footer-secondary`.

**Adımlar**
1. "Talebi düzenle"yi aç; notu değiştir ve bir gün ekle.
2. "Vazgeç"e dokun.
3. "Talebi düzenle"yi yeniden aç.

**Beklenen sonuç**
- 1: Değişiklikler formda görünür.
- 2: Form soru sormadan kapanır; Randevu İsteği'ne dönülür.
- 3: Form eski değerlerle açılır; değişiklik kaydedilmemiştir.

### TC-DC-BEKLEME-010 · Bulunamayan kaydın düzenleme bağlantısı

- **Linear:** `DOC-881`
- **Durum:** Taslak (koddan, 2026-11-13, e12b821): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Silinmiş ya da randevuya çevrilmiş bir bekleme kaydının kimliği (ör. TC-DC-BEKLEME-002'den kalan).
- **Teknik:** Denklik sınıfları: açık kayıt / kapanmış kayıt.
- **Otomasyon:** Yazılabilir: `dolu` ile; yalnız okur. Seçiciler: `doctorcalendar://waitlist/<id>`, `id: waitlist-request-not-found`, `doctorcalendar://waitlist/new?edit=<id>`, `id: waitlist-form-footer-primary`.

**Adımlar**
1. Kapanmış kaydın Randevu İsteği bağlantısını aç.
2. Aynı kaydın düzenleme bağlantısını aç.

**Beklenen sonuç**
- 1: "Bekleme kaydı bulunamadı" yazar.
- 2: Kullanıcıya kaydın bulunamadığı söylenir ve kayıt yapılamaz (doğrulanmalı).
- **Olası hata:** kod kayıt açık listede yoksa "Talebi düzenle" formunu boş açıyor ve "Kaydet"i uyarısız pasif bırakıyor (`src/app/(app)/waitlist/new.tsx:44`, `:134`); kullanıcı nedenini göremiyor.

### TC-DC-BEKLEME-011 · Başlangıçta geçersiz saat (24:00): tek uyarı, kayıt yok

- **Linear:** `DOC-550`
- **Durum:** Taslak (koddan, 2026-11-13, e12b821): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `dolu`'da test hastası ve aktif bir hizmet.
- **Teknik:** Denklik sınıfları: geçersiz saat; sınır değer (24:00).
- **Otomasyon:** Yazılabilir: `dolu` ile; kayıt oluşmamalı. Seçiciler: `id: more-waitlist`, `text: "Bekleme listesine ekle"`, `id: waitlist-form-patient`, `id: patient-picker-search`, `id: patient-picker-item-<id>`, `id: waitlist-form-service`, `id: waitlist-form-service-sheet-option-<id>`, `id: waitlist-form-from`, `id: waitlist-form-to`, `id: waitlist-form-footer-primary`, `id: waitlist-form-range-error` (görünmemeli), `id: waitlist-form-error` (görünmemeli), `text: "Geçerli bir saat girin \\(00:00–23:59\\)\\."`.

**Adımlar**
1. Bekleme Listesi'nde "Bekleme listesine ekle"ye dokun; hasta ve hizmet seç.
2. "Başlangıç" alanına 2400 yaz.
3. "Bitiş" alanına 1200 yaz.
4. "Listeye ekle"ye dokun.
5. Ekrandaki uyarıları say.
6. "Başlangıç"ı 0900 yap ve "Listeye ekle"ye dokun.

**Beklenen sonuç**
- 1: "Bekleme listesine ekle" formu açılır; hasta ve hizmet dolar.
- 2: Alan "24:00" olur; altında hemen "Geçerli bir saat girin (00:00–23:59)." yazar.
- 3: "Bitiş" "12:00" olur; altında uyarı yok.
- 4: Kayıt yapılmaz; form açık kalır.
- 5: Uyarı yalnız "Başlangıç" alanının altında, bir kez görünür. Satırın altında "Başlangıç bitişten önce olmalı; ikisini birlikte gir." ya da formun altında başka bir uyarı yok.
- 6: Uyarı kalkar; kayıt eklenir, Bekleme Listesi'ne dönülür ve kayıt listededir (testten sonra silinir).

### TC-DC-BEKLEME-012 · İki alanda geçersiz saat (24:00 / 29:00): her alanın altında kendi uyarısı

- **Linear:** `DOC-550`
- **Durum:** Taslak (koddan, 2026-11-13, e12b821): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** TC-DC-BEKLEME-011'deki gibi.
- **Teknik:** Denklik sınıfları: iki geçersiz saat (Linear'daki tekrarlama adımları).
- **Otomasyon:** Yazılabilir: `dolu` ile; kayıt oluşmamalı. Seçiciler: TC-DC-BEKLEME-011'dekiler.

**Adımlar**
1. Formda hasta ve hizmet seç; "Başlangıç" 2400, "Bitiş" 2900 yaz.
2. "Listeye ekle"ye dokun.
3. Uyarıları say.
4. Bekleme Listesi'ne dön.

**Beklenen sonuç**
- 1: Her iki alanın altında "Geçerli bir saat girin (00:00–23:59)." yazar.
- 2: Kayıt yapılmaz.
- 3: Tam iki uyarı var, her alanın altında bir tane; formun altında üçüncü bir tekrar yok.
- 4: Hasta için yeni kayıt yok; "her saat" diye kaydedilmiş bir kayıt da yok.

### TC-DC-BEKLEME-013 · Saat sınırları: 00:00, 23:59, 23:60, eksik saat

- **Linear:** `DOC-550`
- **Durum:** Taslak (koddan, 2026-11-13, e12b821): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** TC-DC-BEKLEME-011'deki gibi.
- **Teknik:** Sınır değer analizi (saat 23/24, dakika 59/60); denklik sınıfları (eksik giriş).
- **Otomasyon:** Yazılabilir: `dolu` ile; kayıtlar test sonunda silinir. Seçiciler: `id: waitlist-form-from`, `id: waitlist-form-to`, `id: waitlist-form-footer-primary`.

**Adımlar**
1. "Başlangıç" 0000, "Bitiş" 2359 yaz.
2. "Bitiş"i 2360 yap.
3. "Bitiş"i 23 yap (yalnız iki rakam) ve "Listeye ekle"ye dokun.
4. "Bitiş"i 2359 yap ve "Listeye ekle"ye dokun.

**Beklenen sonuç**
- 1: Alanlar "00:00" ve "23:59"; uyarı yok. Rakamlar yazıldıkça iki nokta kendiliğinden eklenir.
- 2: "23:60" altında "Geçerli bir saat girin (00:00–23:59)." çıkar.
- 3: Yazarken uyarı çıkmaz; "Listeye ekle"de "Bitiş" alanının altında aynı uyarı çıkar ve kayıt yapılmaz.
- 4: Kayıt eklenir (00:00–23:59).

### TC-DC-BEKLEME-014 · Geçerli saatlerde başlangıç ≥ bitiş ve tek alanlı aralık uyarısı

- **Linear:** `DOC-550`
- **Durum:** Taslak (koddan, 2026-11-13, e12b821): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** TC-DC-BEKLEME-011'deki gibi.
- **Teknik:** Sınır değer (başlangıç = bitiş, bir dakika fark); denklik sınıfları (yalnız bir alan dolu, ikisi boş).
- **Otomasyon:** Yazılabilir: `dolu` ile. Seçiciler: `id: waitlist-form-from`, `id: waitlist-form-to`, `id: waitlist-form-range-error`, `id: waitlist-form-footer-primary`.

**Adımlar**
1. "Başlangıç" 1000, "Bitiş" 0900 yaz; "Listeye ekle"ye dokun.
2. "Bitiş"i 1000 yap; "Listeye ekle"ye dokun.
3. "Bitiş"i sil (yalnız başlangıç dolu); "Listeye ekle"ye dokun.
4. "Başlangıç"ı da sil; "Listeye ekle"ye dokun.

**Beklenen sonuç**
- 1: Satırın altında bir kez "Başlangıç bitişten önce olmalı; ikisini birlikte gir." yazar; alanların altında saat uyarısı yok; kayıt yapılmaz.
- 2: Aynı uyarı (eşit saatler de geçersiz); kayıt yapılmaz.
- 3: Aynı uyarı; kayıt yapılmaz.
- 4: Uyarı yok; kayıt "her saat uygun" olarak eklenir (testten sonra silinir).

### TC-DC-BEKLEME-015 · Düğme metinleri: "Bekleme listesine ekle" ve "Listeye ekle"

- **Linear:** `DOC-550`
- **Durum:** Taslak (koddan, 2026-11-13, e12b821): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `bos` ya da `dolu`.
- **Teknik:** Ekran denetimi (Linear yorumu: düğme eskiden "Yeni randevu oluştur" yazıyordu).
- **Otomasyon:** Yazılabilir: yalnız okur. Seçiciler: `id: more-waitlist`, `text: "Bekleme listesine ekle"`, `assertNotVisible: text: "Yeni randevu oluştur"`, `id: waitlist-form-screen`, `id: waitlist-form-footer-primary`.

**Adımlar**
1. Bekleme Listesi'ni aç; özet kartındaki düğmeyi oku.
2. Düğmeye dokun; form başlığını ve alttaki düğmeleri oku.
3. Kayıt yokken (`bos`) ekranın ortasına bak.

**Beklenen sonuç**
- 1: Düğmede "Bekleme listesine ekle" yazar; "Yeni randevu oluştur" yok.
- 2: Form başlığı "Bekleme listesine ekle"; düğmeler "Vazgeç" ve "Listeye ekle".
- 3: "Bekleme listesi boş" ve "Hastalar uygun saat beklerken burada görünür; bir randevu iptal olunca saat otomatik önerilir."; özet kartında "Bekleyen hasta yok".

### TC-DC-BEKLEME-016 · Düzenleme formunda da geçersiz saat kuralı

- **Linear:** `DOC-550`
- **Durum:** Taslak (koddan, 2026-11-13, e12b821): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Test hastasının bekleme kaydı (09:00–12:00).
- **Teknik:** Denklik sınıfları: geçersiz saat (düzenlemede).
- **Otomasyon:** Yazılabilir: `dolu` ile; kayıt değişmemeli. Seçiciler: `doctorcalendar://waitlist/new?edit=<id>`, `id: waitlist-form-to`, `id: waitlist-form-footer-primary`, `id: waitlist-form-screen`.

**Adımlar**
1. Kaydın düzenleme formunu aç; "Bitiş"i 2900 yap.
2. "Kaydet"e dokun.
3. "Vazgeç" ile çık; Randevu İsteği'nde ve kartta saat penceresine bak.

**Beklenen sonuç**
- 1: "Bitiş" altında "Geçerli bir saat girin (00:00–23:59)." yazar.
- 2: Kayıt yapılmaz; form açık kalır; uyarı bir kez görünür.
- 3: Kayıt eski haliyle (09:00–12:00) durur.

### TC-DC-GERICAGIRMA-001 · "Zamanı gelen takipler": satır, rozet, mesaj metni

- **Linear:** `DOC-812`
- **Durum:** Taslak (koddan, 2026-11-13, e12b821): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `dolu`'da önümüzdeki 30 gün içinde günü gelen en az bir takip (TC-DC-GERICAGIRMA-006 ile test hastasına eklenir); mümkünse biri bugün, biri zaten gönderilmiş.
- **Teknik:** Ekran denetimi; denklik sınıfları (planlandı / gönderildi).
- **Otomasyon:** Yazılabilir: `dolu` ile; yalnız okur. Seçiciler: `doctorcalendar://settings/recall`, `id: recall-screen`, `id: recall-follow-ups`, `id: recall-follow-up-<id>`.

**Adımlar**
1. Ayarlar › "Geri Çağırma (Recall)"ı aç.
2. "Zamanı gelen takipler" kartının başlığını ve açıklamasını oku.
3. Bir takip satırına bak.
4. Bugünkü ve gönderilmiş takiplere bak.

**Beklenen sonuç**
- 1: Üstte açıklama kartı, altında "Zamanı gelen takipler" kartı, sonra "Geri çağırma kuralı ekle" düğmesi ve kurallar.
- 2: "Zamanı gelen takipler"; altında "Önümüzdeki 30 günde mesajı gidecek ya da gitmiş takipler. Mesaj takip gününde otomatik gönderilir."
- 3: Satırda hasta adı; altında "başlık ya da hizmet · {{count}} gün sonra · {{date}}" (ör. "6 aylık kontrol · 5 gün sonra · 18 Kasım"); mavi "Planlandı" rozeti; gidecek mesajın metni (en çok üç satır); "Hastayı aç" ve "Takibi kapat" düğmeleri. Satırlar en yakın günden uzağa sıralı.
- 4: Günü bugün olanda "Bugün"; gönderilmiş olanda yeşil "Gönderildi" rozeti.

### TC-DC-GERICAGIRMA-002 · "Hastayı aç" hastanın profilini açar

- **Linear:** `DOC-812`
- **Durum:** Taslak (koddan, 2026-11-13, e12b821): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** TC-DC-GERICAGIRMA-001'deki takip.
- **Teknik:** Durum geçişi: Geri Çağırma → Hasta Profili → Geri Çağırma.
- **Otomasyon:** Yazılabilir: `dolu` ile; yalnız okur. Seçiciler: `id: recall-follow-up-<id>-open-patient`, `id: patient-profile-screen`.

**Adımlar**
1. Takipte "Hastayı aç"a dokun.
2. Geri dön.

**Beklenen sonuç**
- 1: Takibin hastasının Hasta Profili açılır.
- 2: Geri Çağırma'ya dönülür; liste yerinde.

### TC-DC-GERICAGIRMA-003 · "Takibi kapat": onay sorusu, vazgeçme ve kapatma

- **Linear:** `DOC-812`
- **Durum:** Taslak (koddan, 2026-11-13, e12b821): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Bu test için test hastasına eklenmiş bir takip. Başka takip kapatılmaz.
- **Teknik:** Durum geçişi: planlandı → (vazgeç) planlandı → kapatıldı.
- **Otomasyon:** Yazılabilir: `dolu` ile, yalnız testin eklediği takipte. Seçiciler: `id: recall-follow-up-<id>-close`, `text: "Takip kapatılsın mı?"`, `text: "Vazgeç"`, `text: "Takibi kapat"`, `assertNotVisible: id: recall-follow-up-<id>`.

**Adımlar**
1. Takipte "Takibi kapat"a dokun.
2. "Vazgeç"e dokun.
3. Yeniden "Takibi kapat"a, sorudaki "Takibi kapat"a dokun.
4. Ana Sayfa'daki "Yaklaşan takipler" kartına bak.

**Beklenen sonuç**
- 1: "Takip kapatılsın mı?" sorusu çıkar; metninde hastanın adı, düğmeler "Vazgeç" ve kırmızı "Takibi kapat".
- 2: Soru kapanır; takip listede kalır.
- 3: Takip listeden kalkar; başka takip yoksa "Yaklaşan takip yok" görünür.
- 4: Takip Ana Sayfa'da da yok. Takibin günü gelince hastaya mesaj gitmez (doğrulanmalı: sunucu tarafı).

### TC-DC-GERICAGIRMA-004 · Zamanı gelen takipte mesaj gönderme

- **Linear:** `DOC-812`
- **Durum:** Taslak (koddan, 2026-11-13, e12b821): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Günü bugün olan, ekibin numarasıyla açılmış test hastasına ait bir takip.
- **Teknik:** Durum geçişi: planlandı → gönderildi.
- **Otomasyon:** Engelli. Engel: onay gerekli (hastaya gerçek mesaj gider); gerçek cihaz (SMS'in ulaştığı telefonda görülür). Seçici: kodda gönderme düğmesi yok.

**Adımlar**
1. Geri Çağırma'da günü bugün olan takibin satırına bak.
2. Takibin mesajını hastaya gönder.
3. Listeyi yenile.

**Beklenen sonuç**
- 1: Satırda takibin mesajını göndermenin bir yolu var (Linear: "mesaj gönderilip takip kapatılabiliyor").
- 2: Mesaj ekibin telefonuna ulaşır.
- 3: Rozet "Gönderildi" olur.
- **Olası hata:** kod takipte yalnız "Hastayı aç" ve "Takibi kapat" sunuyor; elle gönderme yok, mesajı sunucu takip gününde 10:00'da kendisi gönderiyor (`src/app/(app)/settings/recall/index.tsx:25-26`, `src/features/settings/recall.ts:54-56`). Ürünle doğrulanmalı: Linear'daki "mesaj gönderilip" otomatik gönderim mi, elle gönderim mi?

### TC-DC-GERICAGIRMA-005 · Takip yokken "Yaklaşan takip yok"

- **Linear:** `DOC-812`
- **Durum:** Taslak (koddan, 2026-11-13, e12b821): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `bos`.
- **Teknik:** Denklik sınıfları: boş liste.
- **Otomasyon:** Yazılabilir: `bos` ile; yalnız okur. Seçiciler: `doctorcalendar://settings/recall`, `id: recall-follow-ups-state-empty`, `id: recall-follow-up-add`.

**Adımlar**
1. Geri Çağırma'yı aç; "Zamanı gelen takipler" kartına bak.

**Beklenen sonuç**
- 1: Kartta "Yaklaşan takip yok" yazar; kartın altında "Takip ekle" düğmesi durur.

### TC-DC-GERICAGIRMA-006 · Hasta profilinden "Takip ekle": varsayılanlar, önizleme ve kayıt

- **Linear:** `DOC-882`
- **Durum:** Taslak (koddan, 2026-11-13, e12b821): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P0 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `dolu`'da ekibin numarasıyla açılmış test hastası. Takip test bitince kapatılır (TC-DC-GERICAGIRMA-003).
- **Teknik:** Durum geçişi: form → önizleme → kayıt.
- **Otomasyon:** Kısmen: `.maestro/flows/follow-up-new.yaml` (1, 3–6: 1 hafta sonrası, önizleme, kayıt; geliştirme paketinde). Engel: onay gerekli (takip gününde hastaya mesaj gider; yalnız test hastasıyla). Seçiciler: `doctorcalendar://patients/<id>`, `id: patient-profile-follow-up`, `id: follow-up-screen`, `id: follow-up-patient`, `id: follow-up-delay`, `id: follow-up-unit-option-week`, `id: follow-up-channel-sms`, `id: follow-up-sms-fallback`, `id: follow-up-preview-hint`, `id: follow-up-preview-action`, `id: follow-up-preview-meta`, `id: follow-up-preview-text`, `id: follow-up-footer-primary`, `text: "OK|Tamam"`, `id: patient-profile-screen`.

**Adımlar**
1. Test hastasının profilinde en alta kaydır ve "Takip ekle"ye dokun.
2. Formun varsayılanlarına bak.
3. "Süre"yi 1, birimi "Hafta" yap.
4. "Mesajı önizle"ye dokun.
5. "Kaydet"e dokun.
6. Uyarıyı kapat; Geri Çağırma'yı aç.

**Beklenen sonuç**
- 1: "Takip Ekle" ekranı açılır; üst satırda "Geri Çağırma (Recall)".
- 2: "Hasta" alanında hastanın adı (değiştirilemez); "Ne zaman"da "Bir süre sonra" seçili, "Süre" 6, "Birim" "Ay"; "Kanallar"da yalnız "SMS" işaretli; "SMS yedeği" açık ("Hasta 2 gün içinde randevu almazsa SMS de gider."); "Mesaj önizlemesi" kartında "Kaydetmeden önce hastaya gidecek mesajı görebilirsiniz."
- 3: Alan "1", "Hafta" seçili.
- 4: Önizleme kartında "{{date}} · {{channel}}" (ör. "20 Kasım 2026 · SMS"; gün bugünden bir hafta sonrası) ve hastaya gidecek mesajın metni görünür. Kanal için metin yoksa "Bu kanal için mesaj metni yok."
- 5: "Takip eklendi" uyarısı çıkar.
- 6: Hasta profiline dönülür. Geri Çağırma'da "Zamanı gelen takipler"de bu takip "Planlandı" rozetiyle, "7 gün sonra · <gün>" diye listelenir.

### TC-DC-GERICAGIRMA-007 · Geri Çağırma'dan "Takip ekle": hasta seçimi zorunlu

- **Linear:** `DOC-882`
- **Durum:** Taslak (koddan, 2026-11-13, e12b821): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `dolu`'da test hastası. Kaydedilen takip test sonunda kapatılır.
- **Teknik:** Denklik sınıfları: hasta yok / hasta seçili.
- **Otomasyon:** Yazılabilir: `dolu` ile, yalnız test hastasıyla; takip sonunda kapatılır. Seçiciler: `doctorcalendar://settings/recall`, `id: recall-follow-up-add`, `id: follow-up-patient`, `id: patient-picker-search`, `id: patient-picker-item-<id>`, `id: follow-up-preview-action`, `id: follow-up-footer-primary`, `text: "Hasta seçin\\."`.

**Adımlar**
1. Geri Çağırma'da "Zamanı gelen takipler" kartının altındaki "Takip ekle"ye dokun.
2. Hasta seçmeden "Mesajı önizle"ye dokun.
3. Hasta seçmeden "Kaydet"e dokun.
4. "Hasta" alanına dokun; test hastasını arayıp seç.
5. "Kaydet"e dokun.

**Beklenen sonuç**
- 1: "Takip Ekle" açılır; "Hasta" alanında "Hasta seçin" yazar ve dokunulabilir.
- 2: Alanın altında "Hasta seçin." uyarısı; önizleme gelmez.
- 3: Aynı uyarı; kayıt yapılmaz.
- 4: Hasta seçme penceresi açılır; seçilince alan hastanın adını gösterir ve uyarı kalkar.
- 5: "Takip eklendi"; Geri Çağırma'ya dönülür ve takip listededir (30 gün içindeyse; varsayılan 6 ay sonrası listede görünmez, doğrulanmalı).

### TC-DC-GERICAGIRMA-008 · "Bir süre sonra": süre sınırları 0 / 1 / 60 / 61 ve birimler

- **Linear:** `DOC-882`
- **Durum:** Taslak (koddan, 2026-11-13, e12b821): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Test hastasıyla açılmış "Takip Ekle" formu. Yalnız önizleme kullanılır; kayıt yapılmaz.
- **Teknik:** Sınır değer analizi (0, 1, 60, 61); denklik sınıfları (gün / hafta / ay).
- **Otomasyon:** Yazılabilir: `dolu` ile; kaydetmez. Seçiciler: `id: follow-up-delay`, `id: follow-up-unit-option-day`, `id: follow-up-unit-option-week`, `id: follow-up-unit-option-month`, `id: follow-up-preview-action`, `id: follow-up-preview-meta`, `text: "1 ile 60 arasında bir sayı girin\\."`.

**Adımlar**
1. "Süre"yi 0 yap; "Mesajı önizle"ye dokun.
2. "Süre"yi 61 yap; "Mesajı önizle"ye dokun.
3. "Süre"yi 1 yap, birim "Gün"; önizle.
4. "Süre"yi 60 yap, birim "Ay"; önizle.
5. "Süre"yi sil (boş); önizle.
6. Alana harf ya da 3 haneli sayı yazmayı dene.

**Beklenen sonuç**
- 1: "Süre" altında "1 ile 60 arasında bir sayı girin."; önizleme gelmez.
- 2: Aynı uyarı.
- 3: Uyarı yok; önizlemedeki gün yarın.
- 4: Uyarı yok; önizlemedeki gün bugünden 60 ay sonra.
- 5: Aynı uyarı.
- 6: Alan yalnız rakam kabul eder ve en çok iki hane alır.

### TC-DC-GERICAGIRMA-009 · "Belirli bir gün": gün zorunlu, en erken yarın

- **Linear:** `DOC-882`
- **Durum:** Taslak (koddan, 2026-11-13, e12b821): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Test hastasıyla açılmış "Takip Ekle" formu. Kayıt yapılırsa takip test sonunda kapatılır.
- **Teknik:** Sınır değer (bugün / yarın); denklik sınıfları (gün yok / gün var).
- **Otomasyon:** Yazılabilir: `dolu` ile. Seçiciler: `id: follow-up-when-mode-option-date`, `id: follow-up-date`, `id: follow-up-date-sheet`, `id: follow-up-date-sheet-grid-day-<YYYY-AA-GG>`, `id: follow-up-date-sheet-nav-next`, `id: follow-up-preview-action`, `id: follow-up-preview-meta`, `text: "Gün seçin\\."`.

**Adımlar**
1. "Ne zaman"da "Belirli bir gün"e dokun.
2. Gün seçmeden "Mesajı önizle"ye dokun.
3. "Gün" alanına dokun; bugünü seçmeyi dene.
4. Yarından sonraki bir günü seç; önizle.

**Beklenen sonuç**
- 1: "Süre" ve "Birim" yerine "Gün" alanı gelir; içinde "Gün seçin".
- 2: Alanın altında "Gün seçin."; önizleme gelmez.
- 3: Takvim penceresi açılır; bugün ve önceki günler seçilemez (en erken yarın).
- 4: Alan seçilen günü "gün ay yıl" gösterir; önizlemedeki gün aynı.

### TC-DC-GERICAGIRMA-010 · Kanallar ve SMS yedeği

- **Linear:** `DOC-882`
- **Durum:** Taslak (koddan, 2026-11-13, e12b821): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Test hastasıyla (e-postası dolu) açılmış "Takip Ekle" formu. Kayıt yapılırsa takip test sonunda kapatılır.
- **Teknik:** Karar tablosu (kanal seçimi × SMS yedeği).
- **Otomasyon:** Yazılabilir: `dolu` ile. Seçiciler: `id: follow-up-channel-sms`, `id: follow-up-channel-email`, `id: follow-up-channel-whatsapp`, `id: follow-up-channels-error`, `id: follow-up-sms-fallback`, `id: follow-up-preview-action`, `id: follow-up-preview-meta`.

**Adımlar**
1. "SMS"in işaretini kaldır (hiç kanal yok); "Mesajı önizle"ye dokun.
2. "E-posta" ve "WhatsApp"ı işaretle; önizle.
3. "SMS yedeği"ni kapat; önizle ve kaydet.
4. Kaydedilen takibi Geri Çağırma'da bul.

**Beklenen sonuç**
- 1: Kanalların altında "En az bir kanal seçin."; önizleme gelmez.
- 2: Uyarı kalkar; önizlemede kanal "E-posta, WhatsApp" (seçim sırasıyla) yazar.
- 3: "Takip eklendi".
- 4: Takip listede; SMS yedeği kapalı kaydedilmiştir (doğrulanmalı: listede gösterilmiyor, web panelinde ya da API'de bakılır).

### TC-DC-GERICAGIRMA-011 · İsteğe bağlı başlık ve hizmet

- **Linear:** `DOC-882`
- **Durum:** Taslak (koddan, 2026-11-13, e12b821): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Test hastası; hesapta aktif bir hizmet. Takipler test sonunda kapatılır.
- **Teknik:** Denklik sınıfları: başlık var / yok, hizmet var / yok.
- **Otomasyon:** Yazılabilir: `dolu` ile. Seçiciler: `id: follow-up-title`, `id: follow-up-service`, `id: follow-up-service-sheet`, `id: follow-up-service-sheet-option-<id>`, `id: follow-up-service-sheet-option-all`, `id: follow-up-delay`, `id: follow-up-unit-option-day`, `id: follow-up-footer-primary`, `id: recall-follow-up-<id>`.

**Adımlar**
1. Formda başlık ve hizmet boşken alanlara bak.
2. Başlık yazmadan "Hizmet (isteğe bağlı)"dan bir hizmet seç; "Süre" 2 "Gün" yap ve kaydet.
3. Yeni bir takipte "Başlık (isteğe bağlı)"a "QA kontrol" yaz, hizmeti "Hizmet yok" bırak; 3 "Gün" ile kaydet.
4. Geri Çağırma'da iki takibin alt satırına bak.

**Beklenen sonuç**
- 1: "Başlık (isteğe bağlı)" alanında "Örn. 6 aylık kontrol"; "Hizmet (isteğe bağlı)" alanında "Hizmet yok". Boş bırakmak uyarı vermez.
- 2: Hizmet penceresinde "Hizmet yok" ve aktif hizmetler var; seçilen hizmet alanda görünür; kayıt yapılır.
- 3: Kayıt yapılır.
- 4: İlk takipte hizmetin adı, ikincide "QA kontrol" yazar (ör. "QA kontrol · 3 gün sonra · <gün>").

### TC-DC-GERICAGIRMA-012 · Önizleme bir alan değişince eskir

- **Linear:** `DOC-882`
- **Durum:** Taslak (koddan, 2026-11-13, e12b821): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Test hastasıyla açılmış "Takip Ekle" formu; kayıt yapılmaz.
- **Teknik:** Durum geçişi: önizleme yok → önizleme → eskidi → yeni önizleme.
- **Otomasyon:** Yazılabilir: `dolu` ile; kaydetmez. Seçiciler: `id: follow-up-preview-action`, `id: follow-up-preview-meta`, `id: follow-up-preview-hint`, `id: follow-up-unit-option-day`.

**Adımlar**
1. "Mesajı önizle"ye dokun.
2. Birimi "Gün" yap.
3. Yeniden "Mesajı önizle"ye dokun.

**Beklenen sonuç**
- 1: Önizleme (gün · kanal ve metin) görünür.
- 2: Önizleme kalkar; yerine yeniden "Kaydetmeden önce hastaya gidecek mesajı görebilirsiniz." yazar.
- 3: Yeni gün önizlemede görünür (ör. "6 Ay" yerine bugünden 6 gün sonra).

### TC-DC-GERICAGIRMA-013 · "Vazgeç" ile çıkınca takip kaydedilmez

- **Linear:** `DOC-882`
- **Durum:** Taslak (koddan, 2026-11-13, e12b821): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Test hastası.
- **Teknik:** Durum geçişi: form → vazgeç.
- **Otomasyon:** Yazılabilir: `dolu` ile; kaydetmez. Seçiciler: `id: patient-profile-follow-up`, `id: follow-up-delay`, `id: follow-up-footer-secondary`, `id: patient-profile-screen`, `doctorcalendar://settings/recall`.

**Adımlar**
1. Test hastasının profilinden "Takip ekle"yi aç; "Süre"yi 2, birimi "Gün" yap ve önizle.
2. "Vazgeç"e dokun.
3. Geri Çağırma'yı aç.

**Beklenen sonuç**
- 1: Önizleme görünür.
- 2: Form soru sormadan kapanır; hasta profiline dönülür.
- 3: Listede bu hasta için 2 gün sonrasına yeni takip yok.
