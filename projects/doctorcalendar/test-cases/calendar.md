# Takvim: günü boşalt

Kimlik öneki: `TC-DC-TAKVIM`. Takvim sekmesinde seçili günün listesinden açılan "Günü Boşalt" ekranı: günün önizlemesi (randevu, kişisel blok ve hasta sayısı, randevu listesi), üç seçenek (hastaya yeni saat linki, sonraki uygun güne kaydırma, iptal), isteğe bağlı neden, onay sorusu ve sonuç sayıları.

Senaryolar dc-mobile `origin/dev` `e12b821` (12 Kasım 2026) kodundan yazıldı: `src/app/(app)/(tabs)/calendar.tsx` (giriş noktası), `src/app/(app)/days/[day]/clear.tsx` (ekran), `src/features/appointments/queries.ts` (`useClearDayPreview`, `useClearDay`: `GET` ve `POST /days/{day}/clear/`), `src/components/ui/list-card.tsx`. Tırnak içindeki metinler `src/i18n/locales/tr.json` (`clearDay`) dosyasından. Kabul ölçütleri Linear DOC-884'ten. Geliştiricinin akışı: `.maestro/flows/clear-day.yaml`.

## Güvenlik kuralı

- Yalnız adı `QA-TEST` ile başlayan test hastaları ve onlara açılmış test randevuları kullanılır. Boşaltılacak gün, yalnız bu senaryo için açılmış `QA-TEST` randevularını taşıyan, ileri tarihli bir gündür. Önizleme listesinde `QA-TEST` dışında tek bir kayıt görünürse "Günü boşalt"a dokunulmaz.
- Üç seçeneğin üçü de hastaya gerçek mesaj gönderir: "Hastaya yeni saat linki gönder" link SMS'i, "Sonraki uygun güne kaydır" ve "İptal et" bildirim gönderir. Bu adımlar yalnız telefonu ve e-postası testi yapan kişiye ait `QA-TEST` hastalarıyla yapılır; böyle hastalar yoksa adım koşulmaz ve otomasyonu "Engelli. Engel: onay gerekli" kalır.
- İşlem geri alınamaz. İptal edilen test randevuları iptal kalır; kaydırılanlar senaryo sonunda iptal edilir ("İptal et, haber verme").
- Şifre, token ve hesap bilgisi senaryoya, rapora ve sohbete yazılmaz.

## Senaryo listesi

| Kimlik | Başlık | Linear | Öncelik | Otomasyon |
|---|---|---|---|---|
| TC-DC-TAKVIM-001 | Takvimde "Günü boşalt" yalnız aktif randevulu günde | DOC-884 | P1 | yazılabilir |
| TC-DC-TAKVIM-002 | Önizleme: sayılar, randevu listesi ve seçenekler | DOC-884 | P1 | yazılabilir |
| TC-DC-TAKVIM-003 | Onay sorusunda ve ekranda "Vazgeç": hiçbir şey değişmez | DOC-884 | P0 | yazılabilir |
| TC-DC-TAKVIM-004 | "İptal et" ve neden: sonuç ekranı iptal sayısını gösterir | DOC-884 | P1 | kısmen |
| TC-DC-TAKVIM-005 | "Sonraki uygun güne kaydır": kaydırılan randevular ve yeni saatleri | DOC-884 | P1 | engelli |
| TC-DC-TAKVIM-006 | "Hastaya yeni saat linki gönder": hastaya link gider | DOC-884 | P1 | engelli |
| TC-DC-TAKVIM-007 | Boş gün: boşaltılacak randevu yok, düğme pasif | DOC-884 | P2 | yazılabilir |
| TC-DC-TAKVIM-008 | Bağlantı yokken önizleme ve boşaltma hatası | DOC-884 | P2 | yazılabilir |
| TC-DC-TAKVIM-009 | Çok hekimli klinikte hangi takvimin boşaltıldığı | DOC-884 | P2 | engelli |

**Ortak ön koşullar**
- Paket: Google Play'deki 1.0.2 (21), Android emülatöründe, Türkçe arayüz. API: `apiv3.doctorcalendar.com`. Hekim hesabıyla giriş yapılmış (hesap panelin Hesaplar sayfasından).
- testID'ler `e12b821` kodunda var. Play paketi 1.0.2 (21)'in bu commit'i ve "Günü boşalt"ı içerip içermediği (doğrulanmalı). `.maestro/subflows/login.yaml` geliştirme paketinin `dev-login` bağlantısını kullanır; Play paketinde çalışmaz, giriş arayüzden yapılır.
- Ekran bağlantıyla açılabilir: `doctorcalendar://days/<YYYY-AA-GG>/clear`.
- Test günü: bugünden en az bir hafta sonraki, başka kaydı olmayan bir gün (ör. ayın 30'u). Senaryo başında o güne iki `QA-TEST` randevusu (telefonları testi yapan kişinin) ve bir "QA-TEST blok" Etkinliği açılır; randevular açılırken "Hastaya SMS gönder" kaldırılır.
- Takvim varsayılan olarak "Aylık" görünümde açılır; gün listesi ayın altında, seçili günün tarihiyle görünür.

### TC-DC-TAKVIM-001 · Takvimde "Günü boşalt" yalnız aktif randevulu günde

- **Linear:** `DOC-884`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Test günü hazır (iki randevu, bir etkinlik). Bir de hiç kaydı olmayan gün ve yalnız iptal edilmiş randevusu olan bir gün.
- **Teknik:** Denklik sınıfları: aktif randevulu gün / boş gün / yalnız iptalli gün.
- **Otomasyon:** Yazılabilir: yalnız okur. Seçiciler: `id: tab-calendar`, `id: calendar-view-option-month`, `id: calendar-month-grid-day-<YYYY-AA-GG>`, `id: calendar-day-list`, `id: calendar-day-list-more`, `id: clear-day-screen`.

**Adımlar**
1. Takvim sekmesinde test gününe dokun; gün listesinin altına bak.
2. "Günü boşalt"a dokun.
3. Geri dön; hiç kaydı olmayan güne dokun.
4. Yalnız iptal edilmiş randevusu olan güne dokun.
5. "Haftalık" ve "Günlük" görünümlerde test gününe bak.

**Beklenen sonuç**
- 1: Liste başlığında tarih ve "{{n}} randevu" yazar; listenin altında "Günü boşalt" bağlantısı var.
- 2: "Günü Boşalt" ekranı açılır.
- 3: "Bu gün randevu yok" boş hâli görünür; "Günü boşalt" yoktur.
- 4: "Günü boşalt" yoktur (iptal edilenler sayılmaz).
- 5: "Günü boşalt" her görünümde gün listesinin altında yer alır.

### TC-DC-TAKVIM-002 · Önizleme: sayılar, randevu listesi ve seçenekler

- **Linear:** `DOC-884`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Test günü hazır: iki `QA-TEST` randevusu (ayrı hastalar), bir "QA-TEST blok" Etkinliği.
- **Teknik:** Ekran denetimi.
- **Otomasyon:** Yazılabilir: yalnız okur. Seçiciler: `openLink: doctorcalendar://days/<YYYY-AA-GG>/clear`, `id: clear-day-summary`, `id: clear-day-counts`, `id: clear-day-appointment-<randevu-id>`, `id: clear-day-strategy`, `id: clear-day-strategy-reschedule_link`, `id: clear-day-strategy-auto_shift`, `id: clear-day-strategy-cancel_refund`, `id: clear-day-reason`, `id: clear-day-warning`, `id: clear-day-footer-primary`, `id: clear-day-footer-secondary`.

**Adımlar**
1. Test gününün "Günü Boşalt" ekranını aç; yükleme bitene kadar bekle.
2. Özet kartına bak.
3. "Randevular ne olsun?" kartına bak.
4. "Sonraki uygun güne kaydır"a, sonra "İptal et"e dokun.
5. "Neden (isteğe bağlı)" alanına 201 karakterlik bir metin yapıştır.
6. Alt çubuğa bak. Hiçbir şeyi onaylamadan "Vazgeç"e dokun.

**Beklenen sonuç**
- 1: Yüklenirken özet kartında gölge satırlar görünür.
- 2: Kartın başında günün uzun tarihi (ör. "30 Kasım 2026 Pazartesi", biçim doğrulanmalı). Altında "2 randevu · 1 kişisel blok · 2 hasta". Her randevu bir satır: başlıkta hasta adı, altında saat; etkinlik satırının başlığı "Kişisel blok".
- 3: Üç seçenek alt alta: "Hastaya yeni saat linki gönder" ("Hastalara uygun yeni bir saat seçmeleri için link gönderilir."), "Sonraki uygun güne kaydır" ("Her randevu sıradaki boş saate taşınır ve hastaya bildirilir."), "İptal et" ("Randevular iptal edilir ve hastaya bildirilir."). İlki seçili gelir. Altında "Neden (isteğe bağlı)" alanı ("Örn. Hastalık") ve kırmızı "Bu işlem geri alınamaz." yazar.
- 4: Seçim işareti dokunulan seçeneğe geçer; aynı anda yalnız biri seçilidir.
- 5: Alan en çok 200 karakter alır.
- 6: Alt çubukta "Vazgeç" ve "Günü boşalt" var. "Vazgeç" ekranı kapatır, takvime dönülür; hiçbir randevu değişmez.

### TC-DC-TAKVIM-003 · Onay sorusunda ve ekranda "Vazgeç": hiçbir şey değişmez

- **Linear:** `DOC-884`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P0 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Test günü hazır (iki randevu, bir etkinlik).
- **Teknik:** Durum geçişi: önizleme → onay sorusu → vazgeç.
- **Otomasyon:** Yazılabilir: onay verilmez, yazmaz. Seçiciler: `openLink: doctorcalendar://days/<YYYY-AA-GG>/clear`, `id: clear-day-strategy-cancel_refund`, `id: clear-day-footer-primary`, `text: "Gün boşaltılsın mı?"`, `text: "Vazgeç"`, `id: clear-day-counts`, `id: tab-calendar`.

**Adımlar**
1. Test gününün ekranında "İptal et"i seç, nedene "QA-TEST vazgeç" yaz; alt çubuktaki "Günü boşalt"a dokun.
2. Sorudaki metne ve seçeneklere bak; "Vazgeç"e dokun.
3. Ekranda kal; özet kartına bak. Sonra geri dön ve takvimde test gününe bak.

**Beklenen sonuç**
- 1: "Gün boşaltılsın mı?" sorusu açılır.
- 2: Soruda "{{gün}} günündeki 2 randevu için seçtiğin işlem uygulanacak. Bu geri alınamaz." yazar ({{gün}} = özet kartındaki tarih; sayı yalnız randevuları sayar, kişisel blok sayılmaz). Seçenekler "Vazgeç" ve "Boşalt". "Vazgeç" soruyu kapatır.
- 3: Ekran aynı kalır, sonuç ekranı açılmaz. Takvimde iki randevu ve etkinlik eskisi gibi durur; hastalara mesaj gitmez.

### TC-DC-TAKVIM-004 · "İptal et" ve neden: sonuç ekranı iptal sayısını gösterir

- **Linear:** `DOC-884`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Test günü hazır; iki randevunun hastasının da telefonu testi yapan kişinin. Testi yapan kişinin telefonu yanında.
- **Teknik:** Durum geçişi: önizleme → onay → sonuç.
- **Otomasyon:** Kısmen: `.maestro/flows/clear-day.yaml` (1, 3–5; tek randevulu günle, neden yazmadan; geliştirme paketi girişiyle). Seçiciler: `openLink: doctorcalendar://days/<YYYY-AA-GG>/clear`, `id: clear-day-strategy-cancel_refund`, `id: clear-day-reason`, `id: clear-day-footer-primary`, `text: "Boşalt"`, `id: clear-day-result`, `id: clear-day-result-counts`, `id: clear-day-failed-<randevu-id>`, `id: clear-day-done-primary`. Engel: onay gerekli (iptal bildirimi hastaya gerçek SMS ile gider).

**Adımlar**
1. Test gününün ekranında "İptal et"i seç.
2. "Neden (isteğe bağlı)" alanına "QA-TEST hastalık" yaz.
3. "Günü boşalt" › "Boşalt"a dokun.
4. Sonuç ekranına bak.
5. "Tamam"a dokun; takvimde test gününe bak.
6. Testi yapan kişinin telefonunu kontrol et.
7. Test gününün ekranını yeniden aç.

**Beklenen sonuç**
- 3: "Günü boşalt" düğmesinde yükleme görünür; sonra sonuç ekranı açılır.
- 4: Yeşil onay simgesi, "{{gün}} boşaltıldı" ve "2 iptal edildi · 0 kaydırıldı · 0 yapılamadı" yazar. Yapılamayan randevu olursa her biri için sunucunun nedeni kırmızı satır olarak listelenir. Kişisel bloğun sonucu (doğrulanmalı: sayıya girmiyor, blok yerinde mi kalıyor).
- 5: Takvime dönülür. İki randevu "İptal" görünür; "Günü boşalt" bağlantısı kalkar (aktif randevu kalmadıysa).
- 6: İki iptal bildirimi gelir; mesajda neden yazıyor mu (doğrulanmalı).
- 7: Kişisel blok kaldıysa yalnız o listelenir; hiçbir şey kalmadıysa "Bu günde boşaltılacak randevu yok." görünür.

### TC-DC-TAKVIM-005 · "Sonraki uygun güne kaydır": kaydırılan randevular ve yeni saatleri

- **Linear:** `DOC-884`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Yeni bir test günü (iki `QA-TEST` randevusu, telefonları testi yapan kişinin). Sonraki günlerde müsaitlik açık.
- **Teknik:** Durum geçişi: önizleme → onay → sonuç (kaydırıldı).
- **Otomasyon:** Engelli. Seçiciler: `id: clear-day-strategy-auto_shift`, `id: clear-day-footer-primary`, `text: "Boşalt"`, `id: clear-day-result-counts`, `id: clear-day-shifted-<randevu-id>`, `id: clear-day-done-primary`. Engel: onay gerekli (yeni saat hastaya gerçek SMS ile bildirilir).

**Adımlar**
1. Test gününün ekranında "Sonraki uygun güne kaydır"ı seç; "Günü boşalt" › "Boşalt"a dokun.
2. Sonuç ekranına bak.
3. "Tamam"a dokun; takvimde yeni günlere bak; bir randevunun detayını aç.
4. Testi yapan kişinin telefonunu kontrol et.
5. Geri al: kaydırılan iki randevuyu "İptal et, haber verme" ile iptal et.

**Beklenen sonuç**
- 2: "0 iptal edildi · 2 kaydırıldı · 0 yapılamadı" yazar. Her kaydırılan randevu için "{{eski saat}} → {{yeni gün ve saat}}" satırı var (ör. "10:00 → 1 Aralık 10:00", biçim doğrulanmalı).
- 3: Randevular yeni günlerde görünür; detayda "Önceki saat: …" satırı eski saati gösterir.
- 4: Her hasta için yeni saat bildirimi gelir.
- 5: Randevular "İptal" olur.

### TC-DC-TAKVIM-006 · "Hastaya yeni saat linki gönder": hastaya link gider

- **Linear:** `DOC-884`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Yeni bir test günü (bir `QA-TEST` randevusu, telefonu testi yapan kişinin).
- **Teknik:** Durum geçişi: önizleme → onay → sonuç; denklik sınıfı: varsayılan seçenek.
- **Otomasyon:** Engelli. Seçiciler: `id: clear-day-strategy-reschedule_link`, `id: clear-day-footer-primary`, `text: "Boşalt"`, `id: clear-day-result-counts`. Engel: onay gerekli (hastaya gerçek link SMS'i); gerçek cihaz (link telefonda açılır).

**Adımlar**
1. Test gününün ekranında seçeneği değiştirmeden (varsayılan "Hastaya yeni saat linki gönder") "Günü boşalt" › "Boşalt"a dokun.
2. Sonuç ekranına bak.
3. "Tamam"a dokun; takvimde test gününe ve randevunun detayına bak.
4. Testi yapan kişinin telefonuna gelen linki aç (yeni saat seçmeden).
5. Geri al: randevu hâlâ açıksa "İptal et, haber verme" ile iptal et.

**Beklenen sonuç**
- 2: Sonuç sayıları görünür. Bu seçenekte randevunun "iptal edildi" mi yoksa başka bir sayıda mı sayıldığı (doğrulanmalı: ekranda yalnız iptal, kaydırma ve yapılamadı sayısı var).
- 3: Randevunun durumu sunucunun kararına göre değişir (doğrulanmalı).
- 4: SMS'te hastanın yeni saat seçebileceği bir link var; açılınca uygun saatler görünür.
- 5: Randevu kapanır.

### TC-DC-TAKVIM-007 · Boş gün: boşaltılacak randevu yok, düğme pasif

- **Linear:** `DOC-884`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Hiç kaydı olmayan ileri tarihli bir gün.
- **Teknik:** Denklik sınıfı: boş gün (takvimde giriş noktası yok, bağlantıyla açılır).
- **Otomasyon:** Yazılabilir: yalnız okur. Seçiciler: `openLink: doctorcalendar://days/<YYYY-AA-GG>/clear`, `id: clear-day-empty`, `id: clear-day-strategy` (`assertNotVisible`), `id: clear-day-footer-primary` (`enabled: false`).

**Adımlar**
1. Boş günün ekranını bağlantıyla aç.
2. "Günü boşalt"a dokunmayı dene.

**Beklenen sonuç**
- 1: Özet kartında tarih ve "Bu günde boşaltılacak randevu yok." yazar. Seçenekler, neden alanı ve uyarı görünmez.
- 2: "Günü boşalt" pasiftir; soru açılmaz.

### TC-DC-TAKVIM-008 · Bağlantı yokken önizleme ve boşaltma hatası

- **Linear:** `DOC-884`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Test günü hazır.
- **Teknik:** Denklik sınıfları: önizleme yüklenemedi / istek gitmedi.
- **Otomasyon:** Yazılabilir: istek sunucuya ulaşmaz. Seçiciler: `setAirplaneMode`, `openLink: doctorcalendar://days/<YYYY-AA-GG>/clear`, `id: clear-day-state-error`, `id: clear-day-state-retry`, `id: clear-day-footer-primary`, `text: "Boşalt"`, `text: "İnternet bağlantınızı kontrol edin."`.

**Adımlar**
1. Cihazı uçak moduna al; test gününün ekranını bağlantıyla aç (takvimden daha önce açılmamış olsun).
2. Uçak modunu kapat; "Tekrar dene"ye dokun.
3. "İptal et"i seç. Uçak moduna al; "Günü boşalt" › "Boşalt"a dokun.
4. Uyarıyı kapat; uçak modunu kapat ve ekrandan "Vazgeç" ile çık.

**Beklenen sonuç**
- 1: Özet kartında hata hâli ve "İnternet bağlantınızı kontrol edin." ile "Tekrar dene" görünür; "Günü boşalt" pasiftir.
- 2: Önizleme yüklenir.
- 3: "Bir sorun oluştu" uyarısında "İnternet bağlantınızı kontrol edin." yazar; sonuç ekranı açılmaz, seçim ve neden yerinde kalır. Gün boşaltma çevrimdışı kuyruğa alınmaz.
- 4: Takvimde randevular değişmemiştir.

### TC-DC-TAKVIM-009 · Çok hekimli klinikte hangi takvimin boşaltıldığı

- **Linear:** `DOC-884`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** klinik yöneticisi, hekim (üye)
- **Ön koşul ve test verisi:** İki hekimli klinik. Test gününde yöneticinin değil, üye hekimin takviminde bir `QA-TEST` randevusu; yöneticinin kendi takviminde bir `QA-TEST` randevusu.
- **Teknik:** Karar tablosu: oturum açan rol × randevunun sahibi.
- **Otomasyon:** Engelli. Seçiciler: `id: calendar-day-list-more`, `id: clear-day-appointment-<randevu-id>`, `id: clear-day-counts`. Engel: test hesabı (aynı klinikte yönetici ve üye hekim); onay gerekli (boşaltma mesaj gönderir).

**Adımlar**
1. Klinik yöneticisiyle Takvim'de test gününe bak; "Günü boşalt"a dokun ve önizlemeye bak.
2. Önizlemede yalnız kendi randevusu varsa "Vazgeç"le çık; üye hekimle aynı günü aç.
3. Üye hekimle "Günü boşalt"ı aç; önizlemeye bak.

**Beklenen sonuç**
- 1: Takvim listesi iki hekimin randevularını gösteriyorsa önizleme hangilerini listeliyor (doğrulanmalı: uygulama isteğe hekim seçimi koymuyor, sunucu oturum açanın takvimini boşaltıyor olabilir). Liste ile önizleme aynı randevuları göstermelidir; göstermiyorsa hangi takvimin boşaltılacağı ekranda belirtilmelidir.
- 2: Önizleme yalnız ilgili hekimin randevularını sayar.
- 3: Üye hekim kendi gününü boşaltabilir ya da yetkisi yoksa sunucunun hata mesajı görünür (doğrulanmalı: rol yetkisi).
