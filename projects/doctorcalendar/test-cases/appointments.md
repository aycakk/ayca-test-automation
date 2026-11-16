# Randevu: oluşturma, detay, iptal, çakışma, çevrimdışı kuyruk ve mesaj geçmişi

Kimlik öneki: `TC-DC-RANDEVU`. Randevu Oluştur formu (Randevu / Görüşme / Etkinlik / Not), Randevu Detayı ("Hassas randevu", iptal, "Saati değiştir"), başka biri değiştirdikten sonra yapılan düzenleme (409 `stale_version`), çevrimdışı değişiklik kuyruğu ve "Çakışma" ekranı, Randevular sekmesindeki ⋮ menüsünde "Geldi olarak işaretle" ve randevunun mesaj geçmişi ("Tekrar gönder", elle SMS sınırı).

Senaryolar dc-mobile `origin/dev` `e12b821` (12 Kasım 2026) kodundan yazıldı: `src/app/(app)/appointments/new.tsx`, `src/app/(app)/appointments/[id]/index.tsx`, `[id]/reschedule.tsx`, `[id]/conflict.tsx`, `[id]/messages.tsx`, `src/features/appointments/` (`queries.ts`, `offline.ts`, `model.ts`, `sections/appointment-detail-cards.tsx`, `sections/offline-change-banner.tsx`, `sections/offline-sync.tsx`, `sections/appointment-actions-sheet.tsx`), `src/features/offline/`, `src/app/(app)/messages/[id]/index.tsx` (MediFinder davet kartı), `src/app/dev-offline.tsx`, `scripts/e2e-offline.sh`. Tırnak içindeki metinler `src/i18n/locales/tr.json`'dan. Kabul ölçütleri Linear DOC-815, DOC-854, DOC-701, DOC-700, DOC-639 ve DOC-622'den.

## Güvenlik kuralı

- Yalnız adı `QA-TEST` ile başlayan test hastaları ve bu hastalara açılmış test randevuları kullanılır. Gerçek hastanın kaydına dokunulmaz; bir adımın listesinde `QA-TEST` dışında bir kayıt görünürse adım durdurulur.
- Şu işlemler hastaya gerçek SMS ya da e-posta gönderir: Oluştur'da "Hastaya SMS gönder" / "Hastaya e-posta gönder" açıkken randevu kaydetmek, "İptal et ve hastaya haber ver", "Saati değiştir" ile kaydetmek (sunucu yeni saati hastaya bildirir), çakışmada "Benimkini uygula", "Tekrar gönder" ve mesaj geçmişinden "Gönder". Bu adımlar yalnız telefonu ve e-postası testi yapan kişiye ait bir `QA-TEST` hastasıyla yapılır. Böyle bir hasta yoksa adım koşulmaz; otomasyonu "Engelli. Engel: onay gerekli" kalır.
- Oluştur formunda "Hastaya SMS gönder" varsayılan olarak işaretlidir. Mesaj gitmesi gerekmeyen her senaryoda kaydetmeden önce bu kutu kaldırılır.
- Senaryonun yazdığı her şey sonunda geri alınır (anahtar kapatılır, rol eski hâline döner, not silinir). Geri alınamayan işlemler (iptal, "Geldi") yalnız o senaryo için açılmış tek kullanımlık `QA-TEST` randevusunda yapılır. Hasta kartı API'de silinemez; yeni açılan test hastaları `QA-TEST` adıyla kalır.
- Şifre, token ve hesap bilgisi senaryoya, rapora ve sohbete yazılmaz.

## Senaryo listesi

| Kimlik | Başlık | Linear | Öncelik | Otomasyon |
|---|---|---|---|---|
| TC-DC-RANDEVU-001 | Başka biri değiştirdikten sonra "Hassas randevu": çakışma uyarısı ve güncel hâl | DOC-815 | P1 | engelli |
| TC-DC-RANDEVU-002 | Başka biri değiştirdikten sonra iptal: randevu iptal olmaz, mesaj gitmez | DOC-815 | P1 | engelli |
| TC-DC-RANDEVU-003 | "İptal et ve hastaya haber ver": sonuçta mesajın gittiği yazar | DOC-815 | P1 | engelli |
| TC-DC-RANDEVU-004 | "İptal et, haber verme", "Vazgeç" ve hastasız kaydın iptali | DOC-815 | P1 | yazılabilir |
| TC-DC-RANDEVU-005 | Görüşme: özel başlık ve katılımcılar | DOC-815 | P1 | yazılabilir |
| TC-DC-RANDEVU-006 | Etkinlik başlığı ve katılımcılar, Not'ta "Yalnızca ben görebilirim" | DOC-815 | P2 | kısmen |
| TC-DC-RANDEVU-007 | Oluştur'da en erken randevu bilgisi | DOC-815 | P2 | yazılabilir |
| TC-DC-RANDEVU-008 | Oluştur'da "Hassas randevu": varsayılan kapalı, açıklama ve kilit işareti | DOC-854 | P1 | yazılabilir |
| TC-DC-RANDEVU-009 | Detayda "Hassas randevu" anahtarı: aç, işaret gelir, kapat | DOC-854 | P1 | kısmen |
| TC-DC-RANDEVU-010 | Hassas randevu, telefon yakınına ait: randevu mesajı gitmez | DOC-854 | P0 | engelli |
| TC-DC-RANDEVU-011 | Yakını / Aracı kartında MediFinder daveti yerine açıklama | DOC-854 | P2 | yazılabilir |
| TC-DC-RANDEVU-012 | Oluştur'da "Telefon kime ait" Aracı: kaydedilir, detayda ve profilde görünür | DOC-701 | P1 | kısmen |
| TC-DC-RANDEVU-013 | Rolü yeniden "Kendisi" yapmak ve randevu geçmişi | DOC-701 | P2 | yazılabilir |
| TC-DC-RANDEVU-014 | Yeni hasta ya da bağlantıyla seçilen hastada rolün doğru gösterilmesi | DOC-701 | P2 | yazılabilir |
| TC-DC-RANDEVU-015 | Aracı numarasına giden randevu linkinde "MediFinder'da takvimime ekle" yok | DOC-701 | P2 | engelli |
| TC-DC-RANDEVU-016 | Çevrimdışı saat değişikliği kuyruğa girer | DOC-700 | P1 | kısmen |
| TC-DC-RANDEVU-017 | Bağlantı gelince çakışma: iki hâl ve "Güncel kaydı koru" | DOC-700 | P0 | kısmen |
| TC-DC-RANDEVU-018 | Çakışmada "Benimkini uygula" | DOC-700 | P1 | kısmen |
| TC-DC-RANDEVU-019 | Çakışma ekranı bağlantı yokken ve çakışma kalmayınca | DOC-700 | P2 | yazılabilir |
| TC-DC-RANDEVU-020 | Kuyruk uygulama kapanınca korunur, bağlantı gelince çakışmasız gider | DOC-700 | P1 | yazılabilir |
| TC-DC-RANDEVU-021 | Çevrimdışı yeni randevu oluşturulamaz | DOC-700 | P2 | yazılabilir |
| TC-DC-RANDEVU-022 | "Geldi olarak işaretle" randevudan bir saatten erken menüde yok | DOC-639 | P1 | yazılabilir |
| TC-DC-RANDEVU-023 | Son bir saatte "Geldi olarak işaretle" görünür ve çalışır | DOC-639 | P1 | yazılabilir |
| TC-DC-RANDEVU-024 | Sunucu erken "Geldi"yi reddeder | DOC-639 | P2 | elle kalır |
| TC-DC-RANDEVU-025 | Mesaj geçmişi: durum, hata nedeni ve "Tekrar gönder"in göründüğü satırlar | DOC-622 | P1 | engelli |
| TC-DC-RANDEVU-026 | "Tekrar gönder": yeni satır eklenir, düğme 60 sn bekler | DOC-622 | P1 | engelli |
| TC-DC-RANDEVU-027 | "Tekrar gönder"de sunucunun 409 mesajı | DOC-622 | P2 | engelli |
| TC-DC-RANDEVU-028 | Elle SMS'te 155 karakter sınırı | DOC-622 | P1 | yazılabilir |

**Ortak ön koşullar**
- Paket: Google Play'deki 1.0.2 (21), Android emülatöründe, Türkçe arayüz. API: `apiv3.doctorcalendar.com`. Hekim hesabıyla giriş yapılmış (hesap panelin Hesaplar sayfasından; bilgileri buraya yazılmaz).
- testID'ler `e12b821` kodunda var. Play paketi 1.0.2 (21)'in bu commit'i (ve DOC-854, DOC-700, DOC-701, DOC-622, DOC-815 değişikliklerini) içerip içermediği (doğrulanmalı). İçermiyorsa senaryo koşulmaz, "Bu pakette yok" yazılır.
- Geliştiricinin `doctorcalendar://dev-login` ve `doctorcalendar://dev-offline` bağlantıları yalnız geliştirme paketinde çalışır; Play paketinde ana sayfaya döner. Play paketinde giriş arayüzden yapılır, çevrimdışı durum uçak moduyla (Maestro `setAirplaneMode`) kurulur. `.maestro/subflows/login.yaml` bu yüzden Play paketinde kullanılamaz.
- Ekranlar bağlantıyla açılabilir: `doctorcalendar://appointments/<randevu-id>`, `doctorcalendar://appointments/<randevu-id>/messages`, `doctorcalendar://appointments/new?patientId=<hasta-id>&patientName=<ad>`, `doctorcalendar://patients/<hasta-id>`.
- Test hastaları: `QA-TEST Kendisi` (telefon ve e-posta testi yapan kişinin, rol "Kendisi"), `QA-TEST Yakını` (telefon testi yapan kişinin, rol "Yakını"). Test randevuları en az bir gün sonraya, başka randevusu olmayan bir saate açılır.
- Uygulama sunucudan gelen veriyi 30 saniyede bir ve öne gelince tazeler; "başka biri değiştirdi" senaryolarında uygulama arka plana alınmaz.

### TC-DC-RANDEVU-001 · Başka biri değiştirdikten sonra "Hassas randevu": çakışma uyarısı ve güncel hâl

- **Linear:** `DOC-815`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `QA-TEST Kendisi` hastasına açılmış onaylı bir test randevusu; "Hassas randevu" kapalı, notu boş. Aynı randevuyu ikinci bir yerden değiştirmek için web paneli (`dev.doctorcalendar.com`, doğrulanmalı) ya da API.
- **Teknik:** Durum geçişi: telefonun yüklediği sürüm → sunucuda yeni sürüm → eski sürümle yazma (409).
- **Otomasyon:** Engelli. Seçiciler: `openLink: doctorcalendar://appointments/<randevu-id>`, `id: appointment-detail-screen`, `id: appointment-details-sensitive`, `id: appointment-detail-note`, `id: appointment-patient-sensitive`, uyarı metni `text:`. Engel: test verisi (2. adımdaki değişiklik ikinci bir istemciden gelmeli; `scripts/e2e-offline.sh`'teki gibi API'den PATCH ile yapılabilir).

**Adımlar**
1. Randevu Detayı'nı aç. "Hassas randevu" anahtarının kapalı, notun "Not eklenmedi." olduğunu gör.
2. Uygulamayı arka plana almadan web panelinden aynı randevunun notunu "QA-TEST web notu" yap.
3. Telefonda "Hassas randevu" anahtarını aç.
4. Uyarıyı kapat; Not kartına ve anahtara bak.
5. "Hassas randevu" anahtarını yeniden aç.
6. Geri al: anahtarı kapat, web panelinden notu sil.

**Beklenen sonuç**
- 1: Ekran "Randevu Detayı" başlığıyla açılır; anahtar kapalı, hasta kartında kilit ve "Hassas randevu" yok.
- 2: Web'de not kaydedilir; telefonda henüz bir şey değişmez.
- 3: "Bir sorun oluştu" başlıklı uyarıda "Siz düzenlerken başka biri bu kaydı değiştirdi. Güncel hâli yüklendi; kontrol edip tekrar deneyin." yazar. Telefonun değişikliği kaydedilmez, web'deki not ezilmez.
- 4: Not kartında "QA-TEST web notu" görünür (güncel hâl); anahtar kapalıdır.
- 5: Bu kez kaydedilir: hasta kartında kilit ve "Hassas randevu" görünür, not "QA-TEST web notu" olarak kalır.
- 6: Anahtar kapanır, kilit kalkar; not boşalır.

### TC-DC-RANDEVU-002 · Başka biri değiştirdikten sonra iptal: randevu iptal olmaz, mesaj gitmez

- **Linear:** `DOC-815`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `QA-TEST Kendisi` hastasına açılmış tek kullanımlık onaylı randevu. Web paneli ya da API. Hasta telefonu testi yapan kişinin (adım beklenmedik biçimde geçerse mesaj ona gider).
- **Teknik:** Durum geçişi: onaylı → (sunucuda değişti) → iptal isteği reddedilir.
- **Otomasyon:** Engelli. Seçiciler: `openLink: doctorcalendar://appointments/<randevu-id>`, `id: appointment-detail-cancel`, `text: "İptal et, haber verme"`, `id: appointment-patient-status`, `id: appointment-history-card`. Engel: test verisi (2. adımdaki değişiklik ikinci istemciden, API ile yapılabilir).

**Adımlar**
1. Randevu Detayı'nı aç.
2. Uygulamayı arka plana almadan web panelinden randevunun notunu "QA-TEST web notu" yap.
3. Telefonda "Randevuyu iptal et"e dokun; çıkan soruda "İptal et, haber verme"yi seç.
4. Uyarıyı kapat; durum etiketine, nota ve "Durum yönetimi" listesine bak.
5. Geri al: web panelinden notu sil. Randevu bir sonraki senaryoda iptal edilmek üzere kalabilir; yoksa "İptal et, haber verme" ile iptal et.

**Beklenen sonuç**
- 1: Randevu "Onaylı" görünür.
- 3: "Bir sorun oluştu" uyarısında "Siz düzenlerken başka biri bu kaydı değiştirdi. Güncel hâli yüklendi; kontrol edip tekrar deneyin." yazar. "Randevu iptal edildi" sonucu çıkmaz.
- 4: Durum "Onaylı" kalır; Not kartında "QA-TEST web notu" görünür. "Durum yönetimi"nde "Randevu iptal edildi" satırı yoktur. Hastanın telefonuna iptal mesajı gelmez.
- 5: Not boşalır.

### TC-DC-RANDEVU-003 · "İptal et ve hastaya haber ver": sonuçta mesajın gittiği yazar

- **Linear:** `DOC-815`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Telefonu testi yapan kişiye ait `QA-TEST Kendisi` hastasına açılmış tek kullanımlık onaylı randevu. Testi yapan kişinin telefonu yanında.
- **Teknik:** Karar tablosu: hasta var × "haber ver" seçildi → mesaj gitti.
- **Otomasyon:** Engelli. Seçiciler: `openLink: doctorcalendar://appointments/<randevu-id>`, `id: appointment-detail-cancel`, `text: "İptal et ve hastaya haber ver"`, `text: "Hastaya iptal mesajı gönderildi."`. Engel: onay gerekli (gerçek SMS gider); gerçek cihaz (SMS'in geldiği testi yapan kişinin telefonunda görülür).

**Adımlar**
1. Randevu Detayı'nı aç; "Randevuyu iptal et"e dokun.
2. Sorudaki seçeneklere bak; "İptal et ve hastaya haber ver"i seç.
3. Sonuç uyarısını kapat; durum etiketine ve "Durum yönetimi"ne bak.
4. Testi yapan kişinin telefonunu kontrol et.
5. "Hastaya mesaj gönder"e dokun; mesaj geçmişine bak.

**Beklenen sonuç**
- 1: "Randevu iptal edilsin mi?" sorusu açılır, altında "Hastaya iptal mesajı gönderilsin mi?" yazar.
- 2: Seçenekler: "Vazgeç", "İptal et ve hastaya haber ver", "İptal et, haber verme".
- 3: "Randevu iptal edildi" başlıklı uyarıda "Hastaya iptal mesajı gönderildi." yazar. Durum "İptal" olur; "Durum yönetimi"nde "Randevu iptal edildi" satırı eklenir. "Randevuyu iptal et" düğmesi kalkar.
- 4: İptal SMS'i gelir (metin doğrulanmalı).
- 5: Geçmişte iptal mesajı satırı görünür (doğrulanmalı).

### TC-DC-RANDEVU-004 · "İptal et, haber verme", "Vazgeç" ve hastasız kaydın iptali

- **Linear:** `DOC-815`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Telefonu testi yapan kişiye ait `QA-TEST Kendisi` hastasına açılmış tek kullanımlık onaylı randevu; aynı gün "QA-TEST etkinlik" başlıklı bir Etkinlik (hastasız kayıt).
- **Teknik:** Karar tablosu: hasta var / yok × haber ver / verme / vazgeç.
- **Otomasyon:** Yazılabilir: mesaj gitmeyen seçenekler; telefonu testi yapan kişiye ait hastayla. Seçiciler: `openLink: doctorcalendar://appointments/<randevu-id>`, `id: appointment-detail-cancel`, `text: "Vazgeç"`, `text: "İptal et, haber verme"`, `text: "Hastaya mesaj gönderilmedi."`, `id: appointment-patient-status`.

**Adımlar**
1. Hastalı randevunun detayında "Randevuyu iptal et"e dokun; "Vazgeç"i seç.
2. Yeniden "Randevuyu iptal et"e dokun; "İptal et, haber verme"yi seç.
3. Etkinliğin detayını aç; "Randevuyu iptal et"e dokun.
4. "Randevuyu iptal et"i seç.

**Beklenen sonuç**
- 1: Soru kapanır; randevu "Onaylı" kalır, hiçbir şey kaydedilmez.
- 2: "Randevu iptal edildi" uyarısında "Hastaya mesaj gönderilmedi." yazar; durum "İptal" olur. Hastanın telefonuna mesaj gelmez.
- 3: "Randevu iptal edilsin mi?" sorusunda açıklama yoktur; seçenekler yalnız "Vazgeç" ve "Randevuyu iptal et"tir.
- 4: Etkinlik iptal edilir; sonuç uyarısı çıkmaz (hastasız kayıtta mesaj sorusu yok). Etkinlikte "Randevuyu iptal et" düğmesi hiç yoksa bu adım "uygulanamaz" yazılır (doğrulanmalı: sunucunun izin verdiği geçişler).

### TC-DC-RANDEVU-005 · Görüşme: özel başlık ve katılımcılar

- **Linear:** `DOC-815`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Klinik hesabı; ekipte daveti kabul edilmiş en az bir üye. Online görüşme açık (Ayarlar › Randevu Sayfası'nda görüşme linki var). Hasta `QA-TEST Kendisi`.
- **Teknik:** Ekran denetimi; denklik sınıfları: başlık boş / dolu.
- **Otomasyon:** Yazılabilir: SMS ve e-posta kutuları kapalıyken; kaydı görmek için web paneli gerekir (doğrulanmalı). Seçiciler: `openLink: doctorcalendar://appointments/new?patientId=<hasta-id>&patientName=<ad>`, `id: appointment-form-kind-option-consultation`, `id: appointment-form-custom-title`, `id: appointment-form-participants-card`, `id: appointment-form-participant-<üye-id>`, `id: appointment-form-sms-notify`, `id: appointment-form-email-notify`, `id: appointment-form-date`, `id: appointment-form-time`, `id: appointment-form-time-sheet-manual`, `id: appointment-form-time-sheet-start`, `id: appointment-form-time-sheet-apply`, `id: appointment-form-footer-primary`, `id: appointment-details-mode`.

**Adımlar**
1. Oluştur'u aç, üstte "Görüşme"yi seç. Hasta olarak `QA-TEST Kendisi`yi seç.
2. Formdaki alanlara bak.
3. "Başlık (isteğe bağlı)" alanına "QA-TEST görüşme" yaz. "Katılımcılar" kartında bir üyeyi işaretle.
4. "Hastaya SMS gönder" kutusunu kaldır ("Hastaya e-posta gönder" kapalı kalsın). Yarına bir saat seç; "Görüşmeyi Oluştur"a dokun.
5. Açılan detaya bak.
6. Web panelinde randevunun başlığına ve katılımcısına, katılımcı üyenin takvimine bak.
7. Geri al: randevuyu "İptal et, haber verme" ile iptal et.

**Beklenen sonuç**
- 2: "Başlık (isteğe bağlı)" alanında "Boş bırakılırsa hasta adı ve hizmet" yazar. "Katılımcılar" kartının altında "Seçilen ekip üyelerinin takviminde de bu saat dolu görünür." yazar ve ekip üyeleri onay kutusu olarak listelenir (kendin ve daveti bekleyenler yok). Bildirim kartında "Online görüşme: hastaya Ayarlar › Randevu Sayfası'ndaki görüşme linkin gönderilir." yazar.
- 3: Başlık en çok 150 karakter alır; üye işaretlenir. En çok 10 üye işaretlenebilir, 11. dokunuş yok sayılır (ekip yeterliyse).
- 4: Kayıt olur, Randevu Detayı açılır.
- 5: "Görüşme şekli" satırında "Online · Görüşmeye katıl" ya da "Online" yazar.
- 6: Başlık "QA-TEST görüşme"dir; katılımcı üye kayıtlıdır ve onun takviminde bu saat dolu görünür. Mobilde başlık ve katılımcılar hiçbir ekranda gösterilmiyor; burada web'den bakılır (doğrulanmalı).
- 7: Randevu "İptal" olur.

### TC-DC-RANDEVU-006 · Etkinlik başlığı ve katılımcılar, Not'ta "Yalnızca ben görebilirim"

- **Linear:** `DOC-815`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip), hekim (üye)
- **Ön koşul ve test verisi:** TC-DC-RANDEVU-005'teki klinik hesabı; aynı klinikte üye hekimin hesabı (gizli notun onda görünmediğini görmek için).
- **Teknik:** Denklik sınıfları: başlık boş / dolu, saat var / yok; karar tablosu: gizli not × sahibi / başka üye.
- **Otomasyon:** Kısmen: 1–5 yazılabilir. Seçiciler: `openLink: doctorcalendar://appointments/new`, `id: appointment-form-kind-option-personal`, `id: appointment-form-kind-option-note`, `id: appointment-form-title`, `id: appointment-form-title-error`, `id: appointment-form-time-error`, `id: appointment-form-participant-<üye-id>`, `id: appointment-form-private`, `id: appointment-form-footer-primary`, `id: appointment-patient-name`. Engel: test hesabı (6. adım için aynı klinikte üye hekim).

**Adımlar**
1. Oluştur'u aç, "Etkinlik"i seç. Başlık ve saat girmeden "Etkinliği Oluştur"a dokun.
2. "Başlık" alanına "QA-TEST etkinlik" yaz, bir ekip üyesini işaretle, yarına bir saat seç, "Etkinliği Oluştur"a dokun.
3. Geri dön; Oluştur'u yeniden aç, "Not"u seç. Formdaki alanlara bak.
4. "Not" alanına "QA-TEST gizli not" yaz, "Yalnızca ben görebilirim"i işaretle, saat seçmeden "Notu Kaydet"e dokun.
5. Takvim'de o günün listesine bak.
6. Üye hekimin hesabıyla aynı günün takvimine bak.
7. Geri al: etkinliği ve notu iptal et ya da sil.

**Beklenen sonuç**
- 1: Kayıt olmaz. "Başlık" alanının altında "Başlık girin.", "Saat" alanının altında "Saat seçin." yazar. Etkinlikte hasta, "İşlem", "Öncelik" ve bildirim kutuları yoktur.
- 2: Detay açılır; başlık yerinde "QA-TEST etkinlik", iletişim satırında "Kişisel blok" yazar. Katılımcı üyenin takviminde bu saat dolu görünür (doğrulanmalı).
- 3: "Not" alanında "Takvime not yaz" yazar; "Yalnızca ben görebilirim" kutusu var. Saat alanında "Tüm gün (isteğe bağlı saat)" yazar; "Katılımcılar" kartı yoktur.
- 4: Saat seçilmeden kaydedilir (tüm gün notu).
- 5: Etkinlik ve not o günün listesinde görünür.
- 6: Gizli not üye hekimde görünmez; etkinlik katılımcıysa onun takviminde dolu görünür (doğrulanmalı).
- 7: Kayıtlar listeden kalkar ya da "İptal" görünür.

### TC-DC-RANDEVU-007 · Oluştur'da en erken randevu bilgisi

- **Linear:** `DOC-815`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Müsaitlik › "Randevu Kuralları" › "En erken randevu" 120 dakika (ekranda "2 s sonra"). Senaryo sonunda eski değerine döner.
- **Teknik:** Denklik sınıfları: kural 0 / kural > 0; form türü Randevu, Görüşme / Etkinlik, Not.
- **Otomasyon:** Yazılabilir: 1–4 yalnız okur; 5 kural ayarını değiştirir ve geri alır. Seçiciler: `openLink: doctorcalendar://appointments/new`, `id: appointment-form-min-notice`, `id: appointment-form-kind-option-consultation`, `id: appointment-form-kind-option-personal`, `id: appointment-form-kind-option-note`, `openLink: doctorcalendar://availability`, `id: availability-rule-notice`.

**Adımlar**
1. Oluştur'u aç ("Randevu" seçili). Türlerin altına bak.
2. "Görüşme"yi seç.
3. "Etkinlik"i, sonra "Not"u seç.
4. "Randevu"ya dön. `QA-TEST Kendisi`yi seç, bugünden 30 dakika sonrasına saat gir, "Hastaya SMS gönder"i kaldır, "Randevuyu Oluştur"a dokun.
5. "En erken randevu"yu 0 yap; Oluştur'u yeniden aç.
6. Geri al: 4'teki randevuyu "İptal et, haber verme" ile iptal et; kuralı eski değerine getir.

**Beklenen sonuç**
- 1: Türlerin hemen altında kırmızı metinle "Hastalar en erken 2 s sonrasına randevu alabilir; panelden bu kuralın dışında randevu veriyorsunuz." yazar. Gün ya da hizmet seçilmeden de görünür (doğrulanmalı).
- 2: Aynı metin görünür.
- 3: Metin kaybolur.
- 4: Panel kuraldan muaftır: randevu 30 dakika sonrasına kaydedilir, Randevu Detayı açılır.
- 5: Metin görünmez.
- 6: Randevu "İptal" olur; kural eski değerindedir.

### TC-DC-RANDEVU-008 · Oluştur'da "Hassas randevu": varsayılan kapalı, açıklama ve kilit işareti

- **Linear:** `DOC-854`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Hasta `QA-TEST Kendisi`. Yarın boş bir saat.
- **Teknik:** Ekran denetimi; durum geçişi: kapalı → açık kaydedildi.
- **Otomasyon:** Yazılabilir: SMS kutusu kaldırılarak. Seçiciler: `openLink: doctorcalendar://appointments/new?patientId=<hasta-id>&patientName=<ad>`, `id: appointment-form-sensitive`, `id: appointment-form-sensitive-hint`, `id: appointment-form-sms-notify`, `id: appointment-form-footer-primary`, `id: appointment-patient-sensitive`, `id: appointment-details-sensitive`, `id: tab-calendar`, `id: calendar-month-grid-day-<YYYY-AA-GG>`, `id: calendar-appointment-<randevu-id>-sensitive`, `id: tab-appointments`, `id: appointments-week-strip-day-<YYYY-AA-GG>`, `id: appointments-item-<randevu-id>-sensitive`.

**Adımlar**
1. Oluştur'u aç, `QA-TEST Kendisi`yi seç. Hasta kartının altına bak.
2. "Etkinlik"i, sonra "Not"u seç; "Randevu"ya dön.
3. "Hassas randevu"yu işaretle. "Hastaya SMS gönder"i kaldır, yarına saat seç, "Randevuyu Oluştur"a dokun.
4. Açılan detaya bak.
5. Takvim sekmesinde yarını seç; gün listesine bak.
6. Randevular sekmesinde haftalık şeritte yarına dokun; listeye bak.
7. Geri al: randevuyu "İptal et, haber verme" ile iptal et.

**Beklenen sonuç**
- 1: "Hassas randevu" onay kutusu işaretsizdir. Altında "Hastanın telefonu bir yakınına aitse randevu mesajları gönderilmez." yazar.
- 2: Etkinlik ve Not'ta "Hassas randevu" yoktur; Randevu'ya dönünce kutu yine işaretsizdir. Görüşme'de de vardır (doğrulanmalı: kabul ölçütü yalnız "Randevu" diyor).
- 3: Kayıt olur.
- 4: Hasta kartında adın altında kilit simgesi ve "Hassas randevu" yazar. "Randevu ayrıntıları" kartının sonunda "Hassas randevu" anahtarı açıktır.
- 5: Randevu satırında hasta adının yanında küçük kilit simgesi görünür.
- 6: Randevu satırında hasta adının yanında kilit simgesi görünür.
- 7: Randevu "İptal" olur.

### TC-DC-RANDEVU-009 · Detayda "Hassas randevu" anahtarı: aç, işaret gelir, kapat

- **Linear:** `DOC-854`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `QA-TEST Kendisi` hastasına açılmış onaylı randevu, hassas değil. Aynı gün bir Etkinlik.
- **Teknik:** Durum geçişi: kapalı → açık → kapalı.
- **Otomasyon:** Kısmen: `.maestro/flows/appointment-sensitive.yaml` (1–3; geliştirme paketi girişiyle, Play paketinde giriş arayüzden yapılmalı). 4–5 yazılabilir. Seçiciler: `openLink: doctorcalendar://appointments/<randevu-id>`, `id: appointment-details-sensitive`, `id: appointment-details-sensitive-hint`, `id: appointment-patient-sensitive`, `id: calendar-appointment-<randevu-id>-sensitive`, `id: appointment-details-sensitive-row`.

**Adımlar**
1. Randevu Detayı'nı aç. "Randevu ayrıntıları" kartının sonuna in.
2. "Hassas randevu" anahtarını aç; hasta kartına bak.
3. Anahtarı kapat; hasta kartına bak.
4. Anahtarı yeniden aç, Takvim'de o günün listesine bak; detaya dönüp anahtarı kapat.
5. Etkinliğin detayını aç.

**Beklenen sonuç**
- 1: "Hassas randevu" anahtarı kapalı; altında "Hastanın telefonu bir yakınına aitse randevu mesajları gönderilmez." yazar.
- 2: Kaydedilirken anahtar kısa süre pasif olur. Hasta kartında kilit ve "Hassas randevu" görünür. Hastaya mesaj gitmez.
- 3: Kilit ve "Hassas randevu" kaybolur.
- 4: Takvim satırında kilit görünür; anahtar kapanınca kaybolur.
- 5: Etkinlikte "Hassas randevu" satırı yoktur.

### TC-DC-RANDEVU-010 · Hassas randevu, telefon yakınına ait: randevu mesajı gitmez

- **Linear:** `DOC-854`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P0 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `QA-TEST Yakını` (rol "Yakını") ve `QA-TEST Kendisi` (rol "Kendisi"); ikisinin de telefonu testi yapan kişinin. Testi yapan kişinin telefonu yanında.
- **Teknik:** Karar tablosu: hassas açık / kapalı × telefon Kendisi / Yakını.
- **Otomasyon:** Engelli. Seçiciler: `openLink: doctorcalendar://appointments/new?patientId=<hasta-id>&patientName=<ad>`, `id: appointment-form-sensitive`, `id: appointment-form-sms-notify`, `id: appointment-form-footer-primary`, `id: appointment-detail-messages`. Engel: onay gerekli (karşılaştırma için gerçek SMS gönderilir); gerçek cihaz (SMS'in gelip gelmediği telefonda görülür).

**Adımlar**
1. Oluştur'da `QA-TEST Yakını`yı seç; "Telefon kime ait"te "Yakını" seçili olduğunu gör. "Hassas randevu"yu işaretle, "Hastaya SMS gönder" işaretli kalsın; yarına saat seç ve kaydet.
2. Birkaç dakika bekle; testi yapan kişinin telefonuna ve randevunun "Hastaya mesaj gönder" ekranındaki geçmişe bak.
3. Aynısını `QA-TEST Kendisi` ile yap ("Hassas randevu" işaretli).
4. `QA-TEST Yakını` ile "Hassas randevu" işaretsiz bir randevu aç; sonra detayda anahtarı aç.
5. Geri al: üç randevuyu "İptal et, haber verme" ile iptal et.

**Beklenen sonuç**
- 1: Kayıt olur, detayda kilit görünür.
- 2: Onay SMS'i gelmez; geçmişte gönderilmiş satır yoktur (doğrulanmalı: sunucu satırı hiç açmıyor mu, iptal edilmiş mi gösteriyor).
- 3: Telefon hastanın kendisinin olduğu için onay SMS'i gelir (hassas işaret yalnız yakını ya da aracı numarasında mesajı keser).
- 4: İlk kayıtta onay SMS'i gelir. Anahtar açıldıktan sonra kuyruktaki hatırlatmalar gönderilmez (doğrulanmalı: hatırlatma saatine kadar izlenir).
- 5: Randevular "İptal" olur, iptal mesajı gitmez.

### TC-DC-RANDEVU-011 · Yakını / Aracı kartında MediFinder daveti yerine açıklama

- **Linear:** `DOC-854`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Hesabın MediFinder profili bağlı (Mesajlar sekmesi açık). MediFinder hesabı olmayan `QA-TEST Kendisi` hastası.
- **Teknik:** Karar tablosu: rol Kendisi / Yakını / Aracı × davet düğmesi.
- **Otomasyon:** Yazılabilir: davet düğmesine dokunulmaz (dokunmak gerçek SMS gönderir). Seçiciler: `openLink: doctorcalendar://messages/new?patientId=<hasta-id>&name=<ad>`, `id: chat-invite`, `id: chat-invite-send`, `id: chat-invite-blocked`, `id: chat-invite-blocked-description`, `openLink: doctorcalendar://patients/<hasta-id>`, `id: patient-profile-card-link`, `id: patient-edit-contact-role-option-relative`, `id: patient-edit-contact-role-option-intermediary`, `id: patient-edit-contact-role-option-patient`, `id: patient-edit-footer-primary`.

**Adımlar**
1. Mesajlar'da yeni mesaj başlat ve `QA-TEST Kendisi`yi seç (ya da bağlantıyla aç).
2. Hasta Profili › "Bilgileri düzenle"de "Telefon kime ait"i "Yakını" yap, kaydet. Sohbeti yeniden aç.
3. Rolü "Aracı" yap, kaydet; sohbeti yeniden aç.
4. Hasta Profili'ne bak.
5. Geri al: rolü "Kendisi" yap.

**Beklenen sonuç**
- 1: Yazma alanı yerine "QA-TEST Kendisi henüz MediFinder'da değil" kartı ve "MediFinder'da yazışmaya davet et" düğmesi görünür (dokunulmaz).
- 2: Düğme yoktur. Kartta "Bu kartın telefonu hastanın bir yakınına ait. MediFinder daveti hastanın kendi numarasına gönderilebilir; önce kartı düzenleyin." yazar.
- 3: Düğme yoktur; "Bu kartın telefonu bir aracıya ait. MediFinder daveti hastanın kendi numarasına gönderilebilir; önce kartı düzenleyin." yazar.
- 4: Hasta Profili'nde davet düğmesi zaten yoktur; davet yalnız sohbette. Kabul ölçütü "hasta kartında" diyor (doğrulanmalı: ürünün kastettiği yer bu sohbet kartı mı).
- 5: Sohbette davet düğmesi geri gelir.

### TC-DC-RANDEVU-012 · Oluştur'da "Telefon kime ait" Aracı: kaydedilir, detayda ve profilde görünür

- **Linear:** `DOC-701`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `QA-TEST Kendisi` (rol "Kendisi"). Yarın boş bir saat.
- **Teknik:** Durum geçişi: Kendisi → Aracı; ekran denetimi (detay, profil, düzenleme formu).
- **Otomasyon:** Kısmen: `.maestro/flows/appointment-contact-role.yaml` (2–4; hastayı bağlantıyla seçer, geliştirme paketi girişiyle). 1 ve 5–6 yazılabilir. Seçiciler: `openLink: doctorcalendar://appointments/new`, `id: appointment-form-patient`, `id: appointment-form-patient-sheet-search`, `id: appointment-form-patient-sheet-item-<hasta-id>`, `id: appointment-form-contact-role`, `id: appointment-form-contact-role-option-intermediary`, `id: appointment-form-sms-notify`, `id: appointment-form-footer-primary`, `id: appointment-patient-contact`, `openLink: doctorcalendar://patients/<hasta-id>`, `id: patient-profile-identity`, `id: patient-profile-card-link`, `id: patient-edit-contact-role-option-intermediary`.

**Adımlar**
1. Oluştur'u aç; hasta seçmeden forma bak. Sonra "Hasta seç"e dokun, `QA-TEST`'i ara ve `QA-TEST Kendisi`yi seç.
2. "Telefon kime ait"te "Aracı"yı seç. "Hastaya SMS gönder"i kaldır, yarına saat seç, "Randevuyu Oluştur"a dokun.
3. Detaydaki iletişim satırına bak.
4. Geri dön, randevuyu listeden yeniden aç.
5. Hastanın profilini aç; "İletişim"e bak.
6. "Bilgileri düzenle"ye dokun; "Telefon kime ait"e bak, değiştirmeden "Vazgeç".

**Beklenen sonuç**
- 1: Hasta seçilmeden "Telefon kime ait" satırı yoktur. Seçince "Kendisi", "Yakını", "Aracı" seçenekleriyle görünür, "Kendisi" seçilidir.
- 2: Kayıt olur, Randevu Detayı açılır.
- 3: İletişim satırında telefonun yanında "(Aracı)" yazar.
- 4: "(Aracı)" yine görünür.
- 5: "İletişim"de telefon ve "· Aracı" yazar.
- 6: "Aracı" seçilidir.

### TC-DC-RANDEVU-013 · Rolü yeniden "Kendisi" yapmak ve randevu geçmişi

- **Linear:** `DOC-701`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** TC-DC-RANDEVU-012'den sonra: `QA-TEST Kendisi`nin rolü "Aracı", yarın ona açılmış randevu var.
- **Teknik:** Durum geçişi: Aracı → Kendisi.
- **Otomasyon:** Yazılabilir: SMS kutusu kaldırılarak. Seçiciler: `id: appointment-form-patient-sheet-item-<hasta-id>`, `id: appointment-form-contact-role-option-patient`, `id: appointment-form-footer-primary`, `id: appointment-patient-contact`, `id: appointment-history-card`.

**Adımlar**
1. Oluştur'u aç, `QA-TEST Kendisi`yi hasta seçiciden seç. "Telefon kime ait"e bak.
2. "Kendisi"yi seç. "Hastaya SMS gönder"i kaldır, yarına başka bir saat seç, kaydet.
3. Yeni randevunun iletişim satırına bak; TC-DC-RANDEVU-012'deki randevuyu aç ve iletişim satırına bak.
4. İki randevunun "Durum yönetimi" listesine bak.
5. Geri al: iki randevuyu "İptal et, haber verme" ile iptal et.

**Beklenen sonuç**
- 1: "Aracı" seçili gelir (kartın kayıtlı rolü).
- 2: Kayıt olur; rol hasta kartına yazılır.
- 3: İki randevuda da telefonun yanında rol yazmaz (rol hasta kartındadır, randevuya özel değildir).
- 4: Linear'a göre rol değişikliği geçmişte görünür. Olası hata: kodda randevu geçmişi için rol değişikliği satırı yok (`src/i18n/locales/tr.json` `appointmentDetail.event`, `src/features/appointments/sections/appointment-detail-cards.tsx`); rol hasta kartında değişiyor, randevu geçmişine düşmüyor.
- 5: Randevular "İptal" olur.

### TC-DC-RANDEVU-014 · Yeni hasta ya da bağlantıyla seçilen hastada rolün doğru gösterilmesi

- **Linear:** `DOC-701`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Kullanılmayan bir telefon numarası (testi yapan kişinin). Yeni açılan hasta kartı silinemez; adı `QA-TEST Yenirol` olur.
- **Teknik:** Durum geçişi: Yeni Hasta (Yakını) → Oluştur'a dönüş.
- **Otomasyon:** Yazılabilir: hasta kartı yazar, silinemez. Seçiciler: `openLink: doctorcalendar://appointments/new`, `id: appointment-form-new-patient`, `id: patient-new-first-name`, `id: patient-new-last-name`, `id: patient-new-phone`, `id: patient-new-contact-role-option-relative`, `id: patient-new-footer-primary`, `id: appointment-form-patient-added`, `id: appointment-form-contact-role-option-relative`, `id: appointment-form-contact-role-option-patient`, `openLink: doctorcalendar://patients/<hasta-id>`.

**Adımlar**
1. Oluştur'da "+ Yeni Hasta"ya dokun. Ad "QA-TEST", soyad "Yenirol", telefon gir; "Telefon kime ait"te "Yakını"yı seç; "Hastayı Ekle"ye dokun.
2. Oluştur'a dönünce "Telefon kime ait"e bak.
3. "Kendisi"yi seç; "Hastaya SMS gönder"i kaldır, yarına saat seç, kaydet.
4. Hastanın profilinde "İletişim"e bak.
5. Geri al: randevuyu "İptal et, haber verme" ile iptal et.

**Beklenen sonuç**
- 1: Oluştur'a dönülür, "Hasta eklendi ve seçildi" görünür.
- 2: "Yakını" seçili olmalıdır. Olası hata: kod dönen hastayı rolsüz alıyor ve "Kendisi"yi seçili gösteriyor (`src/app/(app)/appointments/new.tsx:83-86`, `:145`). Aynısı hasta bağlantıyla verildiğinde de olur (`appointments/new?patientId=…`).
- 3: Kayıt olur.
- 4: Rol "Kendisi" olmalıdır ("· Yakını" yazmamalı). Olası hata: kod rolü değişmemiş sanıyor ve hasta kartını güncellemiyor (`new.tsx:237`); profilde "· Yakını" kalır.
- 5: Randevu "İptal" olur.

### TC-DC-RANDEVU-015 · Aracı numarasına giden randevu linkinde "MediFinder'da takvimime ekle" yok

- **Linear:** `DOC-701`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Telefonu testi yapan kişiye ait `QA-TEST Kendisi`. Testi yapan kişinin telefonu yanında.
- **Teknik:** Karar tablosu: rol Aracı / Kendisi × linkte MediFinder önerisi.
- **Otomasyon:** Engelli. Seçiciler: `id: appointment-form-contact-role-option-intermediary`, `id: appointment-form-sms-notify`, `id: appointment-form-footer-primary`. Engel: onay gerekli (gerçek SMS); gerçek cihaz (link telefonda açılır).

**Adımlar**
1. Oluştur'da `QA-TEST Kendisi`yi seç, rolü "Aracı" yap; "Hastaya SMS gönder" işaretli kalsın, yarına saat seç, kaydet.
2. Gelen SMS'teki randevu linkini telefonda aç.
3. Rolü "Kendisi" yapıp başka bir saate yine SMS'li randevu aç; linki aç.
4. Geri al: iki randevuyu "İptal et, haber verme" ile iptal et; rol "Kendisi" kalsın.

**Beklenen sonuç**
- 1: Kayıt olur, onay SMS'i gelir.
- 2: Randevu sayfasında "MediFinder'da takvimime ekle" görünmez.
- 3: Bu kez "MediFinder'da takvimime ekle" görünür (doğrulanmalı: sayfa metni web tarafında).
- 4: Randevular "İptal" olur.

### TC-DC-RANDEVU-016 · Çevrimdışı saat değişikliği kuyruğa girer

- **Linear:** `DOC-700`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Telefonu testi yapan kişiye ait `QA-TEST Kendisi` hastasına yarın 10:00'a açılmış onaylı randevu (kuyruk sonradan gönderilirse sunucu yeni saati hastaya bildirir).
- **Teknik:** Durum geçişi: çevrimiçi → çevrimdışı → kuyrukta.
- **Otomasyon:** Kısmen: `.maestro/flows/offline/1-queue-reschedule.yaml` (2–5; çevrimdışılığı geliştirme bağlantısıyla kurar, Play paketinde `setAirplaneMode: enabled` kullanılmalı). Seçiciler: `openLink: doctorcalendar://appointments/<randevu-id>`, `id: appointment-detail-reschedule`, `id: reschedule-time`, `id: reschedule-time-sheet-manual`, `id: reschedule-time-sheet-start`, `id: reschedule-time-sheet-apply`, `id: reschedule-footer-primary`, `text: "OK|Tamam"` (sistem uyarısının düğmesi), `id: appointment-detail-offline`, `id: appointment-detail-offline-title`, `id: appointment-detail-offline-body`. Engel: onay gerekli (kuyruk gönderilirse hastaya gerçek SMS gider; TC-DC-RANDEVU-017 ile birlikte koşulursa gitmez).

**Adımlar**
1. Bağlantı varken Randevu Detayı'nı aç.
2. Cihazı uçak moduna al. "Saati değiştir"e dokun.
3. "Yeni saat"e dokun, "Saati elle gir" ile 12:00 gir, "Uygula"; "Kaydet"e dokun.
4. Uyarıyı kapat; detayın üstüne bak.
5. Saat kartına bak.
6. Bu senaryo TC-DC-RANDEVU-017 ile devam eder; tek başına koşulduysa geri al: uçak modunu kapat, değişiklik gidince saati 10:00'a geri al (hastaya iki mesaj gider).

**Beklenen sonuç**
- 2: "Saati değiştir" ekranı açılır: "Şu anki zaman" kartında hasta adı ve yarın 10:00; "Yeni gün" ve "Yeni saat" ("Saat seç"). "Kaydet" saat seçilene kadar pasiftir.
- 3: Uygun saatler bağlantı olmadığı için gelmeyebilir; elle girilen saat kabul edilir.
- 4: "Kaydedildi" başlıklı uyarıda "Bağlantı gelince gönderilecek." yazar; detaya dönülür. Detayın en üstünde turuncu çerçeveli bantta "1 değişiklik bekliyor" ve "Bağlantı gelince gönderilecek." yazar.
- 5: Saat kartı yeni saati (12:00) gösterir; değişiklik henüz sunucuda değildir.

### TC-DC-RANDEVU-017 · Bağlantı gelince çakışma: iki hâl ve "Güncel kaydı koru"

- **Linear:** `DOC-700`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P0 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** TC-DC-RANDEVU-016 bitmiş: telefon uçak modunda, randevunun 12:00'ye taşınması kuyrukta. Web paneli ya da API. Web tarafındaki değişiklik saat ise sunucu hastaya mesaj atar; otomasyonda bunun yerine not değiştirilir (`scripts/e2e-offline.sh` gibi).
- **Teknik:** Durum geçişi: kuyrukta → çakışma → güncel kayıt seçildi; kabul kriteri (Given / When / Then).
- **Otomasyon:** Kısmen: `.maestro/flows/offline/2-conflict-keep-current.yaml` ve `scripts/e2e-offline.sh` (2–6; sunucu tarafında not değiştirir, geliştirme paketiyle). Play paketinde `setAirplaneMode: disabled` kullanılmalı. Seçiciler: `text: "Kapat"`, `text: "İki hâli gör"`, `id: appointment-detail-offline-review`, `id: conflict-screen`, `id: conflict-intro`, `id: conflict-mine`, `id: conflict-current`, `id: conflict-mine-time`, `id: conflict-current-time`, `id: conflict-current-note`, `id: conflict-footer-secondary`, `id: appointment-detail-offline`. Engel: test verisi (1. adım ikinci istemciden, API ile yapılabilir).

**Adımlar**
1. Telefon uçak modundayken web panelinden aynı randevuyu yarın 11:00'e taşı (otomasyonda: notunu "QA-TEST web notu" yap).
2. Telefonda uçak modunu kapat; birkaç saniye bekle.
3. Uyarıda "Kapat"a dokun; detayın üstündeki banda bak.
4. Banttaki "İki hâli gör"e dokun.
5. "Güncel kaydı koru"ya dokun.
6. Detaya ve saat kartına bak. Web panelinde randevunun saatine bak.
7. Geri al: web panelinden randevuyu 10:00'a, notu boşa getir.

**Beklenen sonuç**
- 1: Web'de kaydedilir.
- 2: Uygulama kuyruğu gönderir, sunucu reddeder. "Değişikliğin güncel kayıtla çakıştı" başlıklı uyarıda "Sen bağlantısızken bu randevu başka bir yerden değiştirildi. Hangisinin geçerli olacağını seç." yazar; seçenekler "Kapat" ve "İki hâli gör".
- 3: Kırmızı çerçeveli bantta aynı başlık ve metin, altında "İki hâli gör" düğmesi var. Randevu henüz değişmemiştir.
- 4: "Çakışma" ekranı açılır: hasta adı ve "Seçim yapana kadar randevu değişmez. Hastaya yalnız seçtiğin değişiklik için mesaj gider." "Senin değişikliğin" ("Bu telefon") kartında "Saat" 12:00; "Güncel kayıt" ("Sunucu") kartında "Saat" 11:00. Yalnız farklı olan alanlar görünür ("Saat", "Durum", "Not", "Hassas randevu"; otomasyon sürümünde "Saat" ve "Not").
- 5: Ekran kapanır, detaya dönülür.
- 6: Bant kalkar; saat kartı web'deki saati (11:00) gösterir. Web'de saat 11:00 kalır; telefondaki 12:00 gönderilmez, kuyruk boşalır. Telefonun değişikliği için hastaya mesaj gitmez.
- 7: Randevu eski hâline döner.

### TC-DC-RANDEVU-018 · Çakışmada "Benimkini uygula"

- **Linear:** `DOC-700`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** TC-DC-RANDEVU-016 ve TC-DC-RANDEVU-017'nin 1–4. adımları tekrarlanmış: "Çakışma" ekranı açık. Telefonu testi yapan kişiye ait hasta.
- **Teknik:** Durum geçişi: çakışma → telefonun değişikliği uygulandı.
- **Otomasyon:** Kısmen: `.maestro/flows/offline/2-conflict-keep-mine.yaml` (1–2; geliştirme paketiyle). Seçiciler: `id: conflict-footer-primary`, `id: conflict-screen`, `id: appointment-detail-offline`, `id: appointment-time-span`, `id: appointment-time-previous`. Engel: onay gerekli (yeni saat hastaya gerçek SMS ile bildirilir).

**Adımlar**
1. "Çakışma" ekranında "Benimkini uygula"ya dokun.
2. Detaya ve saat kartına bak.
3. Web panelinde randevunun saatine ve notuna bak; testi yapan kişinin telefonunu kontrol et.
4. Geri al: randevuyu 10:00'a, notu boşa getir.

**Beklenen sonuç**
- 1: Düğmede kısa bir yükleme görünür; ekran kapanır.
- 2: Bant kalkar; saat 12:00 olur. Altında "Önceki saat: …" satırı görünebilir.
- 3: Web'de saat 12:00'dir; web'de yapılan not değişikliği korunur (telefon yalnız kendi değiştirdiği alanı gönderir). Hastaya yalnız bu yeni saat için mesaj gelir.
- 4: Randevu eski hâline döner.

### TC-DC-RANDEVU-019 · Çakışma ekranı bağlantı yokken ve çakışma kalmayınca

- **Linear:** `DOC-700`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Bir randevuda çakışma oluşmuş, "Çakışma" ekranı açık (TC-DC-RANDEVU-017'nin 1–4. adımları; otomasyonda not değişikliğiyle ve "Hassas randevu" anahtarıyla, mesajsız).
- **Teknik:** Durum geçişi: çakışma × bağlantı var / yok; çözüldükten sonra yeniden açma.
- **Otomasyon:** Yazılabilir: kuyruğa "Hassas randevu" değişikliği alınırsa mesaj gitmez; sunucu tarafı değişikliği API ile. Seçiciler: `setAirplaneMode`, `id: conflict-offline`, `id: conflict-footer-primary`, `id: conflict-footer-secondary`, `openLink: doctorcalendar://appointments/<randevu-id>/conflict`, `id: conflict-none`.

**Adımlar**
1. "Çakışma" ekranı açıkken cihazı uçak moduna al.
2. "Benimkini uygula"ya dokunmayı dene.
3. "Güncel kaydı koru"ya dokun.
4. Çakışma ekranını bağlantıyla yeniden aç.
5. Uçak modunu kapat.

**Beklenen sonuç**
- 1: Tanıtım kartında turuncu "Kendi değişikliğini uygulamak için bağlantı gerekiyor." yazar.
- 2: "Benimkini uygula" pasiftir, bir şey olmaz.
- 3: Bağlantı yokken de çalışır: ekran kapanır, bant kalkar, sunucudaki hâl görünür.
- 4: "Çakışma" başlığı altında "Çözülecek çakışma kalmadı." yazar.
- 5: Kuyrukta bu randevu için bir şey kalmamıştır; yeni uyarı çıkmaz.

### TC-DC-RANDEVU-020 · Kuyruk uygulama kapanınca korunur, bağlantı gelince çakışmasız gider

- **Linear:** `DOC-700`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `QA-TEST Kendisi` hastasına açılmış onaylı randevu, hassas değil, notu boş. Arada başka yerden değişiklik yapılmaz.
- **Teknik:** Durum geçişi: kuyrukta (iki değişiklik) → uygulama kapandı → bağlantı geldi → gönderildi.
- **Otomasyon:** Yazılabilir: mesaj gitmeyen değişikliklerle. Seçiciler: `openLink: doctorcalendar://appointments/<randevu-id>`, `setAirplaneMode`, `id: appointment-details-sensitive`, `id: appointment-detail-edit-note`, not ekranında `text: "Randevu notu…"` ve `text: "Kaydet"` (bu ekranda testID yok), `id: appointment-detail-offline-title`, `id: appointment-detail-offline-body`, `stopApp`, `launchApp` (`clearState: false`), `id: appointment-patient-sensitive`, `id: appointment-detail-note`.

**Adımlar**
1. Bağlantı varken detayı aç; cihazı uçak moduna al.
2. "Hassas randevu"yu aç. "Not ekle"ye dokun, "QA-TEST çevrimdışı not" yaz ve kaydet.
3. Detayın üstüne bak.
4. Uygulamayı tamamen kapat, uçak modundayken yeniden aç ve randevuyu aç.
5. Uçak modunu kapat; detayı izle.
6. Web panelinde randevuya bak.
7. Geri al: anahtarı kapat, notu sil.

**Beklenen sonuç**
- 2: Her değişiklik ekranda hemen görünür; hata çıkmaz.
- 3: Bantta "2 değişiklik bekliyor" ve "Bağlantı gelince gönderilecek." yazar.
- 4: Bant ve değişiklikler kalır (kuyruk kapanıp açılınca silinmez). Bu sırada oturumu kapatıp açmak kuyruğu siler; yapılmaz.
- 5: Kısa süre "Gönderiliyor…" görünebilir; sonra bant kalkar, uyarı çıkmaz.
- 6: Web'de randevu hassas, notu "QA-TEST çevrimdışı not"tur.
- 7: Randevu eski hâline döner.

### TC-DC-RANDEVU-021 · Çevrimdışı yeni randevu oluşturulamaz

- **Linear:** `DOC-700`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Hasta `QA-TEST Kendisi`.
- **Teknik:** Denklik sınıfları: kuyruğa giren değişiklik / kuyruğa girmeyen oluşturma.
- **Otomasyon:** Yazılabilir: SMS kutusu kaldırılarak. Seçiciler: `openLink: doctorcalendar://appointments/new?patientId=<hasta-id>&patientName=<ad>`, `setAirplaneMode`, `id: appointment-form-sms-notify`, `id: appointment-form-time-sheet-manual`, `id: appointment-form-footer-primary`, `text: "İnternet bağlantınızı kontrol edin."`.

**Adımlar**
1. Oluştur'u bağlantıyla aç; cihazı uçak moduna al.
2. "Hastaya SMS gönder"i kaldır, yarına elle saat gir, "Randevuyu Oluştur"a dokun.
3. Uçak modunu kapat, "Randevuyu Oluştur"a yeniden dokun.
4. Geri al: randevuyu "İptal et, haber verme" ile iptal et.

**Beklenen sonuç**
- 2: "Bir sorun oluştu" uyarısında "İnternet bağlantınızı kontrol edin." yazar; form ve girilenler yerinde kalır. Yeni randevu kuyruğa alınmaz (DOC-700 yalnız var olan randevunun değişikliklerini kapsar).
- 3: Randevu kaydedilir, detay açılır.
- 4: Randevu "İptal" olur.

### TC-DC-RANDEVU-022 · "Geldi olarak işaretle" randevudan bir saatten erken menüde yok

- **Linear:** `DOC-639`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `QA-TEST Kendisi` hastasına yarın 21:00'e açılmış onaylı randevu.
- **Teknik:** Sınır değer analizi (zaman penceresi): çok erken.
- **Otomasyon:** Yazılabilir: yalnız okur. Seçiciler: `id: tab-appointments`, `id: appointments-week-strip-day-<YYYY-AA-GG>`, `id: appointments-item-<randevu-id>-more`, `text: "Geldi olarak işaretle"` (`assertNotVisible`), `text: "Muayeneye al"`.

**Adımlar**
1. Randevular sekmesinde haftalık şeritte yarına dokun.
2. Randevunun ⋮ menüsünü aç; seçeneklere bak.
3. Menüyü kapat. Gün listesinin altındaki "+N Randevu" ile Tüm Randevular açılıyorsa aynı randevunun menüsüne orada da bak.

**Beklenen sonuç**
- 2: Menü başlığında hasta adı var. "Geldi olarak işaretle" ve "Muayeneye al" yoktur; sunucunun izin verdiği diğer seçenekler (ör. "İptal et") görünür.
- 3: Tüm Randevular'da da aynı kural geçerlidir.

### TC-DC-RANDEVU-023 · Son bir saatte "Geldi olarak işaretle" görünür ve çalışır

- **Linear:** `DOC-639`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `QA-TEST Kendisi` hastasına bugün, şu andan 65 dakika sonrasına açılmış tek kullanımlık onaylı randevu. "Geldi" geri alınamaz.
- **Teknik:** Sınır değer analizi: 61 dakika önce (yok), 60 dakika ve altı (var).
- **Otomasyon:** Yazılabilir: randevu bekleme süresi kısa tutulursa (ör. 61 dakika sonrasına açıp 1–2 dakika beklemek). Seçiciler: `id: tab-appointments`, `id: appointments-item-<randevu-id>-more`, `text: "Geldi olarak işaretle"`, `id: appointment-patient-status`.

**Adımlar**
1. Randevular sekmesinde bugünü aç; randevunun ⋮ menüsüne bak. Menüyü kapat.
2. Randevuya 60 dakikadan az kalana kadar ekran açık bekle; menüyü yeniden aç.
3. "Geldi olarak işaretle"ye dokun.
4. Randevunun detayını aç.

**Beklenen sonuç**
- 1: "Geldi olarak işaretle" yoktur.
- 2: "Geldi olarak işaretle" ve "Muayeneye al" görünür (menü saat ilerledikçe kendini günceller, ekranı yenilemek gerekmez). Linear 30 ya da 60 dakika diyor; kod 60 dakika kullanıyor.
- 3: Satırdaki durum "Geldi" olur.
- 4: Durum "Geldi"; "Durum yönetimi"nde "Durum güncellendi" satırı var.

### TC-DC-RANDEVU-024 · Sunucu erken "Geldi"yi reddeder

- **Linear:** `DOC-639`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `QA-TEST Kendisi` hastasına yarın açılmış tek kullanımlık onaylı randevu. Web paneli ya da API.
- **Teknik:** Karar tablosu: istemci kuralı × sunucu kuralı.
- **Otomasyon:** Elle kalır: adım uygulama dışında (web paneli ya da API); uygulamada yalnız sonuç okunur (`openLink: doctorcalendar://appointments/<randevu-id>`, `id: appointment-patient-status`).

**Adımlar**
1. Web panelinden (ya da API'den) randevuyu "Geldi" yapmayı dene.
2. Uygulamada randevunun detayını aç.

**Beklenen sonuç**
- 1: Sunucu reddeder ya da uyarır (Linear: kural sunucuda da uygulanır). Olası hata: sunucu `arrived` geçişini saatten bağımsız kabul ediyor; mobil yalnız menüde gizliyor (`BACKEND_TODO.md` #56, `src/features/appointments/model.ts:169-172`).
- 2: Durum "Onaylı" kalır.

### TC-DC-RANDEVU-025 · Mesaj geçmişi: durum, hata nedeni ve "Tekrar gönder"in göründüğü satırlar

- **Linear:** `DOC-622`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Telefonu testi yapan kişiye ait `QA-TEST Kendisi` hastasına açılmış bir randevu; geçmişinde gönderilmiş, başarısız (ör. sağlayıcı hatası) ve sırada bekleyen birer mesaj.
- **Teknik:** Karar tablosu: satır durumu (gönderildi / başarısız / sırada / iptal) × "Tekrar gönder".
- **Otomasyon:** Engelli. Seçiciler: `openLink: doctorcalendar://appointments/<randevu-id>/messages`, `text: "Tekrar gönder"`, `text: "Gönderilemedi"`, `text: "Sırada"`. Bu ekranda testID yok (ekran, mesaj satırları, yazma alanı, "Gönder"); geliştiriciden istenmeli. Engel: test verisi (başarısız ve sırada satırı üretmek); onay gerekli (satırları üretmek gerçek SMS gönderir).

**Adımlar**
1. Randevu Detayı'nda "Hastaya mesaj gönder"e dokun.
2. Gönderilmiş satıra bak.
3. Başarısız satıra bak.
4. Sırada bekleyen satıra bak.

**Beklenen sonuç**
- 1: "Sohbet · {{hasta adı}}" ekranı açılır; üstte hasta adı ve "{{hizmet}} · Hasta". Altta "Hastanın yanıtları ve iki yönlü sohbet Mesajlar sekmesinde (MediFinder)." yazar. Mesaj yoksa "Henüz mesaj gönderilmedi."
- 2: Satırda gönderilen metin ve saat var, durum etiketi yok; altında "Tekrar gönder" bağlantısı var.
- 3: "Gönderilemedi" etiketi ve sunucunun verdiği neden (ör. yanlış numara) var; "Tekrar gönder" var.
- 4: "Sırada" etiketi var; "Tekrar gönder" yoktur. İptal edilmiş satırlarda da yoktur (doğrulanmalı: iptal satırının etiketi kodda "Sırada" olarak düşüyor).

### TC-DC-RANDEVU-026 · "Tekrar gönder": yeni satır eklenir, düğme 60 sn bekler

- **Linear:** `DOC-622`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** TC-DC-RANDEVU-025'teki randevu; geçmişte gönderilmiş bir satır. Testi yapan kişinin telefonu yanında.
- **Teknik:** Durum geçişi: gönderildi → yeni satır sırada → gönderildi; bekleme süresi.
- **Otomasyon:** Engelli. Seçiciler: `openLink: doctorcalendar://appointments/<randevu-id>/messages`, `text: "Tekrar gönder"`, `text: "Tekrar gönder \\(\\d+ sn\\)"`. Engel: onay gerekli (gerçek SMS); gerçek cihaz (SMS'in geldiği telefonda görülür).

**Adımlar**
1. Gönderilmiş satırda "Tekrar gönder"e dokun.
2. Listeyi ve satırların bağlantılarını izle (onay sorusu yok).
3. 4–5 saniye bekle.
4. 60 saniye dolunca bağlantıya bak.

**Beklenen sonuç**
- 1: Onay sorulmadan istek gider.
- 2: Eski satır yerinde kalır; aynı metinle yeni bir "Sırada" satırı eklenir. Dokunulan satırın ve aynı metinli kopyanın bağlantısı "Tekrar gönder (60 sn)" olur, saniye saniye azalır ve pasiftir.
- 3: Liste kendini yeniler; yeni satır gönderildi olur (etiket kalkar). Telefon SMS'i alır.
- 4: Bağlantı yeniden "Tekrar gönder" olur.

### TC-DC-RANDEVU-027 · "Tekrar gönder"de sunucunun 409 mesajı

- **Linear:** `DOC-622`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** TC-DC-RANDEVU-025'teki randevu; ayrıca gönderilmiş mesajı olan tek kullanımlık ikinci bir `QA-TEST Kendisi` randevusu.
- **Teknik:** Denklik sınıfları: 10 sn içinde ikinci istek, iptal edilmiş randevu.
- **Otomasyon:** Engelli. Seçiciler: `openLink: doctorcalendar://appointments/<randevu-id>/messages`, `text: "Tekrar gönder"`, `text: "Bir sorun oluştu"`. Engel: onay gerekli (ilk dokunuş gerçek SMS gönderir).

**Adımlar**
1. Gönderilmiş satırda "Tekrar gönder"e dokun; hemen geri çık ve ekranı yeniden aç (uygulamadaki 60 sn bekleme sıfırlanır). 10 saniye dolmadan aynı satırda "Tekrar gönder"e yeniden dokun.
2. İkinci randevuyu "İptal et, haber verme" ile iptal et; mesaj geçmişini aç ve gönderilmiş satırda "Tekrar gönder"e dokun.

**Beklenen sonuç**
- 1: "Bir sorun oluştu" uyarısında sunucunun mesajı yazar (metin doğrulanmalı). Yeni satır eklenmez; bağlantı hemen yeniden kullanılabilir olur.
- 2: "Bir sorun oluştu" uyarısında sunucunun iptal edilmiş randevu mesajı yazar; mesaj gitmez.

### TC-DC-RANDEVU-028 · Elle SMS'te 155 karakter sınırı

- **Linear:** `DOC-622`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `QA-TEST Kendisi` hastasına açılmış randevu. 155 ve 156 karakterlik iki hazır metin (yalnız harf ve rakam).
- **Teknik:** Sınır değer analizi: 154 / 155 / 156 karakter; baş ve sondaki boşluklar.
- **Otomasyon:** Yazılabilir: "Gönder"e dokunulmaz. Seçiciler: `openLink: doctorcalendar://appointments/<randevu-id>/messages`, yazma alanı `text: "Mesaj yaz…"` (testID yok), `text: "155/155"`, `text: "156/155"`, `text: "SMS en fazla 155 karakter olabilir."`, `text: "Gönder"` (`enabled: false`).

**Adımlar**
1. Mesaj geçmişini aç; yazma alanı boşken sayaca ve "Gönder"e bak.
2. 155 karakterlik metni yaz.
3. Bir karakter daha ekle (156).
4. Son karakteri sil; metnin başına ve sonuna birer boşluk ekle.
5. Hazır mesaj düğmelerinden birine dokun (varsa).
6. Yazma alanını temizle.

**Beklenen sonuç**
- 1: Sayaçta "0/155" yazar; "Gönder" pasiftir.
- 2: Sayaç "155/155", gri; uyarı yok; "Gönder" etkindir (dokunulmaz).
- 3: Sayaç "156/155" kırmızı olur; solunda "SMS en fazla 155 karakter olabilir." yazar; "Gönder" pasiftir.
- 4: Boşluklar sayılmaz: sayaç "155/155" olur, "Gönder" etkindir.
- 5: Hazır metin hasta adı, tarih ve saatle doldurulur; sayaç onun uzunluğunu gösterir. 155'i geçerse aynı uyarı çıkar.
- 6: Sayaç "0/155", "Gönder" pasif.
