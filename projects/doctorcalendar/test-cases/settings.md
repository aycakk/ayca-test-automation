# Ayarlar

Kimlik öneki: `TC-DC-AYAR`. Ayarlar ekranı ve altındaki ekranlar: Hesap (dondur / kapat), Paketler (Faz 2, kilitli), Bağlı Takvimler (Google, Apple, Outlook), Yardım & Destek (makale araması), dil (Português (Brasil)), hizmet kataloğu (aynı hizmetin ikinci kez eklenmesi), Medifinder (hesap bağlama, birleştirme, profil, kanallar, değerlendirmeler) ve Hatırlatmalar (doktor notu, kota, randevunun hatırlatmaları). Okuma kuralları: panelin `projects/medifinder/test-cases/README.md` biçimi.

Senaryolar dc-mobile `origin/dev` commit `e12b821`'in (12 Kasım 2026) kodundan yazıldı. Tırnak içindeki metinler `src/i18n/locales/tr.json`'dan (Portekizce olanlar `pt-BR.json`'dan), davranışlar şu dosyalardan: `src/app/(app)/settings/index.tsx`, `settings/account.tsx`, `settings/calendars.tsx`, `settings/support/index.tsx`, `settings/reminders.tsx`, `settings/reviews.tsx`, `settings/medifinder/{index,merge,profile}.tsx`, `settings/services/{index,[id]}.tsx`, `src/app/(app)/services.tsx`, `src/features/settings/` (`account-closure.ts`, `reminders.ts`, `reviews.ts`, `queries.ts`, `sections/preferences-sheet.tsx`), `src/features/medifinder/queries.ts`, `src/features/services/` (`model.ts`, `sections/catalog-steps.tsx`, `sections/service-form-sheet.tsx`), `src/features/support/content.ts`, `src/i18n/index.ts`, `src/api/language.ts`, `src/app/(app)/appointments/[id]/messages.tsx`. Geliştiricinin Maestro akışları: `.maestro/flows/account-closure.yaml`, `calendars-google-connect.yaml`, `language-pt-br.yaml`.

## Güvenlik kuralı

- **"Hesabı kapat" düğmesine ortak bir hesapta (dolu, bos ya da ekibin başka bir hesabı) hiçbir koşulda dokunulmaz.** Kapatma geri alınamaz; hesabı ve kliniği kalıcı olarak kapatır. Kapatma akışı yalnız o test için açılmış tek kullanımlık bir hesapla denenir.
- "Hesabı dondur" hesabın takvimini ve randevu sayfasını durdurur. Yalnız tester onayıyla ve test sonunda "Dondurmayı kaldır" ile geri açılarak denenir.
- Medifinder işlemleri hastaların gördüğü yere yazar: hesap bağlama ve birleştirme, "MediFinder profilimi aç", biyografi, dil, fotoğraf ve kanal değişikliği, yorum yanıtı ve "Bildir". Bunlar yalnız MF'e bağlı bir test hesabıyla ve tester onayıyla yapılır; değişen alan test sonunda eski haline döndürülür.
- Google Takvim bağlantısı yalnız ekibin test Google hesabıyla kurulur; kişisel takvim bağlanmaz. Test sonunda "Bağlantıyı kes" yapılır.
- Doktor notu gerçek hatırlatma mesajlarının sonuna eklenir. Not değiştirilen hesapta yalnız ekibin kendi numarasıyla açılmış test hastaları olmalı; test sonunda not eski haline döndürülür.
- Şifre, kod ve token senaryolara, raporlara ve sohbete yazılmaz.

## Senaryo listesi

| Kimlik | Başlık | Linear | Öncelik | Otomasyon |
|---|---|---|---|---|
| TC-DC-AYAR-001 | Ayarlar › Hesap: durum kartı, kapatma engelleri, "Hesabı kapat" pasif | DOC-878 | P0 | yazılabilir |
| TC-DC-AYAR-002 | Dondurma onayında "Vazgeç" hesabı değiştirmez | DOC-878 | P1 | yazılabilir |
| TC-DC-AYAR-003 | Hesabı dondur ve dondurmayı kaldır | DOC-878 | P1 | engelli |
| TC-DC-AYAR-004 | Hesabı kapat: iki onay sorusu, kapanış ve oturumun kapanması | DOC-878 | P0 | engelli |
| TC-DC-AYAR-005 | Çok üyeli klinikte sahip olmayan kişi: sunucunun nedeni | DOC-878 | P1 | engelli |
| TC-DC-AYAR-006 | Hesap ekranı yüklenemezse hata ve "Tekrar dene" | DOC-878 | P2 | yazılabilir |
| TC-DC-AYAR-007 | Paketler satırı "Yakında" ile kilitli | DOC-817 | P1 | yazılabilir |
| TC-DC-AYAR-008 | Randevu ve hasta ekranlarında paket bakiyesi yok | DOC-817 | P1 | yazılabilir |
| TC-DC-AYAR-009 | Ayarlar aramasında Paketler ve doğrudan bağlantı | DOC-817 | P2 | yazılabilir |
| TC-DC-AYAR-010 | Google Takvim "Bağla" Google girişini açar | DOC-533 | P1 | yazılabilir |
| TC-DC-AYAR-011 | Google Takvim'i bağlama, senkron ve bağlantıyı kesme | DOC-533 | P1 | elle kalır |
| TC-DC-AYAR-012 | Apple Takvim "Bağla": DrCalendar linkine abonelik | DOC-533 | P2 | elle kalır |
| TC-DC-AYAR-013 | Outlook "Yakında"; Google kapalıyken bilgi penceresi | DOC-533 | P2 | kısmen |
| TC-DC-AYAR-014 | Yardım & Destek: makale araması bu sürümde yok | DOC-536 | P2 | yazılabilir |
| TC-DC-AYAR-015 | Yardım makalesi aramasında başlıkta birebir geçen kelime önce | DOC-536 | P2 | engelli |
| TC-DC-AYAR-016 | Dil › Português (Brasil): Portekizce metinler, çevrilmeyenler İngilizce | DOC-702 | P1 | yazılabilir |
| TC-DC-AYAR-017 | Português (Brasil)'da tarih biçimi gg/aa/yyyy | DOC-702 | P1 | yazılabilir |
| TC-DC-AYAR-018 | Português (Brasil)'da Randevu Oluştur'da İngilizce metin kalmaz | DOC-702 | P1 | elle kalır |
| TC-DC-AYAR-019 | Dil tercihi yeniden açılışta korunur, "Sistem"e döner | DOC-702 | P2 | yazılabilir |
| TC-DC-AYAR-020 | Katalog seçicide ekli hizmet "Ekli" işaretli | DOC-810 | P1 | yazılabilir |
| TC-DC-AYAR-021 | Ayarlar › Hizmetler: aynı hizmeti yeniden eklemek "Bu hizmet zaten ekli" | DOC-810 | P1 | yazılabilir |
| TC-DC-AYAR-022 | 409 penceresinde "Düzenle" var olan hizmeti açar | DOC-810 | P1 | yazılabilir |
| TC-DC-AYAR-023 | Hizmet Kataloğu (Daha fazla › Hizmetler): 409 ve "Düzenle" | DOC-810 | P1 | yazılabilir |
| TC-DC-AYAR-024 | Düzenlemede başka bir hizmeti ekli hizmete çevirmek | DOC-810 | P1 | yazılabilir |
| TC-DC-AYAR-025 | Düzenlenen hizmetin kendi kalemi "Ekli" görünmez | DOC-810 | P2 | yazılabilir |
| TC-DC-AYAR-026 | Medifinder: bağlı olmayan hesapta bağlama ve profil açma seçenekleri | DOC-814 | P1 | yazılabilir |
| TC-DC-AYAR-027 | "MediFinder hesabımı bağla": MF sayfası ve dönüşte "Bağlı" | DOC-814 | P1 | engelli |
| TC-DC-AYAR-028 | İki hesap varken birleştirme ekranı | DOC-814 | P1 | engelli |
| TC-DC-AYAR-029 | "MediFinder profilimi aç" ve e-postası MF'te kayıtlı hesap | DOC-814 | P1 | engelli |
| TC-DC-AYAR-030 | Bağlı hesapta profil, diller ve kanalların okunması | DOC-814 | P1 | engelli |
| TC-DC-AYAR-031 | Biyografi ve dilleri düzenleyip kaydetme | DOC-814 | P1 | engelli |
| TC-DC-AYAR-032 | MF profil fotoğrafını değiştirme | DOC-814 | P2 | engelli |
| TC-DC-AYAR-033 | İletişim kanalı ekleme ve silme | DOC-814 | P2 | engelli |
| TC-DC-AYAR-034 | Değerlendirmeler: bağlı olmayan hesapta açıklama | DOC-814 | P2 | yazılabilir |
| TC-DC-AYAR-035 | Değerlendirmelerde "4.0+ puan" süzgeci ve sıralama | DOC-814 | P1 | engelli |
| TC-DC-AYAR-036 | Değerlendirmeyi "Bildir" | DOC-814 | P1 | engelli |
| TC-DC-AYAR-037 | Hatırlatmalar: "Doktor notu" yazma, sınır ve kaydetme | DOC-816 | P1 | yazılabilir |
| TC-DC-AYAR-038 | Hatırlatma kotası ve yenilenme tarihi | DOC-816 | P1 | yazılabilir |
| TC-DC-AYAR-039 | Randevunun hatırlatma planı | DOC-816 | P1 | yazılabilir |
| TC-DC-AYAR-040 | Doktor notu hatırlatma mesajının sonunda gider | DOC-816 | P2 | engelli |
| TC-DC-AYAR-041 | Doktor notu kaydedilemezse hata | DOC-816 | P2 | yazılabilir |

**Ortak ön koşullar**
- Paket: Google Play'deki 1.0.2 (21), Android emülatöründe. API `https://apiv3.doctorcalendar.com` (test sunucusu), MF web `https://dash.medifinder.com`. Play paketinin `e12b821`'deki ekranları ve testID'leri taşıyıp taşımadığı (doğrulanmalı): ilk koşuda Ayarlar'da "Hesap" grubunun ve Medifinder satırının varlığına bakılır; yoksa senaryolar bir sonraki pakete kalır.
- Bir hekim hesabıyla (sahip) giriş yapılmış. Ekibin test hesapları: `dolu` (dolu veri, yazmaya izinli, yaklaşan randevusu var, MF'e bağlı değil) ve `bos` (boş hesap, yalnız okuma).
- Giriş: geliştiricinin akışlarındaki `doctorcalendar://dev-login?account=…` bağlantısı yalnız geliştirme paketinde çalışır (`__DEV__`); Play paketinde ana sayfaya yönlendirip hiçbir şey yapmaz. Play paketinde otomasyon giriş ekranından "E-posta ile giriş yap" ile girer (giriş ekranlarında testID yok, metinle seçilir; ayrıntı `auth.md`). Geliştiricinin `.maestro/flows/*` akışları bu yüzden Play paketinde giriş adımı değiştirilmeden koşmaz.
- Ayarlar'a yol: alt sekme "Daha fazla" (`id: tab-more`) › Ayarlar (`id: more-settings`), ya da `doctorcalendar://settings`. Alt ekranlar: `doctorcalendar://settings/account`, `…/settings/calendars`, `…/settings/services`, `…/settings/reminders`, `…/settings/medifinder`, `…/settings/reviews`, `…/settings/support`; Hizmet Kataloğu `doctorcalendar://services`. Satırların testID'si `settings-row-<anahtar>`: `settings-row-settingsAccount`, `settings-row-settingsPackages`, `settings-row-settingsCalendars`, `settings-row-settingsServices`, `settings-row-settingsReminders`, `settings-row-medifinder`, `settings-row-settingsReviews`, `settings-row-settingsSupport`, `settings-row-language`; arama kutusu `settings-search`.
- Kodda testID'si olmayan ekranlar (Maestro'da metinle seçilir): Hizmet Kataloğu ve Ayarlar › Hizmetler (form, katalog seçici, 409 penceresi), Yardım & Destek, Hatırlatmalar, Medifinder (ana ekran, birleştirme, profil), Değerlendirmeler. Sistem uyarı pencereleri (`Alert`) zaten metinle seçilir.
- MF'e bağlı hesap gerektiren senaryolar (030–033, 035, 036) için MF'e bağlı, yorumu olan bir DC test hesabı gerekir; `dolu` bağlı değil (geliştiricinin `BACKEND_TODO.md` madde 64).
- Hesabı kapatma senaryosu (004) için her denemede yeni, tek kullanımlık bir hekim hesabı gerekir.

### TC-DC-AYAR-001 · Ayarlar › Hesap: durum kartı, kapatma engelleri, "Hesabı kapat" pasif

- **Linear:** `DOC-878`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P0 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `dolu` ile giriş yapılmış; hesap dondurulmamış ve yaklaşan en az bir randevusu var (sunucu `can_close: false` ve `upcoming_appointments` engeli döner).
- **Teknik:** Ekran denetimi; karar tablosu: engel var → kapatma pasif.
- **Otomasyon:** Yazılabilir: yalnız okur, "Hesabı kapat"a dokunulmaz. Seçiciler: `doctorcalendar://settings` › `id: settings-group-account`, `id: settings-row-settingsAccount`; ya da `doctorcalendar://settings/account`; `id: account-screen`, `id: account-status`, `id: account-status-badge`, `id: account-status-description`, `id: account-freeze`, `id: account-freeze-action`, `id: account-close`, `id: account-close-blockers`, `id: account-close-blocker-upcoming_appointments`, `id: account-close-action` (`enabled: false`). Geliştirici akışı `.maestro/flows/account-closure.yaml` ilk iki kontrolü yapıyor (dev-login ile).

**Adımlar**
1. Ayarlar'ı aç, sayfanın sonuna kaydır.
2. "Hesap" satırına dokun.
3. Durum kartına bak.
4. "Hesabı dondur" kartına bak.
5. "Hesabı kapat" kartına ve düğmesine bak; düğmeye dokunmayı dene (yalnız pasifse).

**Beklenen sonuç**
- 1: En altta "Hesap" başlıklı grup ve içinde "Hesap" satırı var.
- 2: "Hesap" başlıklı ekran açılır; yüklenirken iskelet satırlar görünür.
- 3: "Hesap durumu" yanında yeşil "Aktif" rozeti; altında "Hesabın açık; takvimin ve randevu sayfan çalışıyor."
- 4: Başlık "Hesabı dondur", açıklama "Hesabını geçici olarak durdurur. Verilerin silinmez; istediğin zaman geri açabilirsin.", düğme "Hesabı dondur".
- 5: Başlık "Hesabı kapat", açıklama "Hesabını ve kliniğini kalıcı olarak kapatır. Bu işlem geri alınamaz." Altında "Kapatmadan önce:" ve uyarı simgeli satırlarda sunucunun engel metni (yaklaşan randevular için; metin sunucudan gelir, doğrulanmalı). "Hesabı kapat" düğmesi pasif; dokununca pencere açılmaz.

### TC-DC-AYAR-002 · Dondurma onayında "Vazgeç" hesabı değiştirmez

- **Linear:** `DOC-878`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `dolu`, hesap "Aktif".
- **Teknik:** Durum geçişi: aktif → onay sorusu → vazgeç → aktif.
- **Otomasyon:** Yazılabilir: istek gönderilmez. Seçiciler: `doctorcalendar://settings/account`, `id: account-freeze-action`, pencerede `text: "Vazgeç"`, `id: account-status-badge`.

**Adımlar**
1. Hesap ekranında "Hesabı dondur" düğmesine dokun.
2. Pencerede "Vazgeç"e dokun.

**Beklenen sonuç**
- 1: "Hesap dondurulsun mu?" penceresi açılır: "Hesabın geçici olarak durdurulur. Dondurmayı istediğin zaman kaldırabilirsin." Düğmeler "Vazgeç" ve "Dondur".
- 2: Pencere kapanır; rozet "Aktif" kalır, düğmede yükleniyor göstergesi çıkmaz.

### TC-DC-AYAR-003 · Hesabı dondur ve dondurmayı kaldır

- **Linear:** `DOC-878`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Test sahibi hesap, "Aktif". Tester dondurmaya onay vermiş. Test, dondurmayı kaldırarak biter.
- **Teknik:** Durum geçişi: aktif → dondurulmuş → aktif.
- **Otomasyon:** Engelli. Engel: onay gerekli (hesabın takvimini ve randevu sayfasını durdurur). Seçiciler: `doctorcalendar://settings/account`, `id: account-freeze-action`, `text: "Dondur"`, `text: "Yeniden aç"`, `id: account-status-badge`, `id: account-status-description`, `id: account-freeze-description`. Geliştirici akışı: `.maestro/flows/account-closure.yaml` (dondur ve kaldır, dev-login ile).

**Adımlar**
1. "Hesabı dondur"a dokun; pencerede "Dondur"a dokun.
2. Ekrana bak.
3. "Dondurmayı kaldır"a dokun.
4. Pencerede "Yeniden aç"a dokun.

**Beklenen sonuç**
- 1: Düğmede yükleniyor göstergesi görünür, istek bitince pencere kapalıdır; oturum açık kalır.
- 2: Rozet amber "Dondurulmuş"; altında "Hesabın dondurulmuş. İstediğin zaman dondurmayı kaldırabilirsin." İkinci kartın başlığı ve düğmesi "Dondurmayı kaldır", açıklaması "Hesabını yeniden açar; takvimin ve randevu sayfan kaldığı yerden devam eder."
- 3: "Hesap yeniden açılsın mı?" penceresi: "Hesabın dondurulmadan önceki haline döner." Düğmeler "Vazgeç" ve "Yeniden aç".
- 4: Rozet yeniden "Aktif", kart "Hesabı dondur" olur.

### TC-DC-AYAR-004 · Hesabı kapat: iki onay sorusu, kapanış ve oturumun kapanması

- **Linear:** `DOC-878`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P0 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Yalnız bu test için açılmış tek kullanımlık, tek üyeli hekim hesabı; yaklaşan randevusu yok (sunucu `can_close: true`, engel yok). Ortak hesaplarla bu senaryo koşulmaz (güvenlik kuralı).
- **Teknik:** Durum geçişi: aktif → 1. soru → 2. soru → kapalı → oturum kapalı; her soruda vazgeçme.
- **Otomasyon:** Engelli. Engel: test hesabı (her denemede yeni tek kullanımlık hesap); onay gerekli (geri alınamaz). Seçiciler: `doctorcalendar://settings/account`, `id: account-close-action`, `text: "Devam et"`, `text: "Vazgeç"`, `text: "Hesabı kapat"` (ikinci pencerede), `text: "Hesabın kapatıldı"`. Geliştirici akışı yok (`account-closure.yaml` kapatmaya dokunmuyor).

**Adımlar**
1. Hesap ekranında "Hesabı kapat" kartına bak.
2. "Hesabı kapat"a dokun; pencerede "Vazgeç"e dokun.
3. "Hesabı kapat"a yeniden dokun; "Devam et"e dokun.
4. İkinci pencerede "Vazgeç"e dokun.
5. 3. adımı tekrarla; ikinci pencerede "Hesabı kapat"a dokun.
6. Bilgi penceresini kapat.
7. Aynı hesapla yeniden girmeyi dene.

**Beklenen sonuç**
- 1: "Kapatmadan önce:" listesi yok; "Hesabı kapat" düğmesi etkin.
- 2: "Hesap kapatılsın mı?" penceresi: "Hesabın ve kliniğin kalıcı olarak kapatılır. Bu işlem geri alınamaz." Düğmeler "Vazgeç" ve "Devam et". "Vazgeç"ten sonra ekran değişmez.
- 3: İkinci pencere "Emin misin?": "Hesabı kapattıktan sonra geri açamazsın ve oturumun kapanır." Düğmeler "Vazgeç" ve "Hesabı kapat".
- 4: Pencere kapanır; hesap açık kalır.
- 5: Düğmede yükleniyor göstergesi; ardından "Hesabın kapatıldı" penceresi: "Hesabın kapatıldı ve oturumun sonlandırıldı."
- 6: Uygulama giriş ekranına döner.
- 7: Giriş yapılamaz; sunucunun kapalı hesap mesajı görünür (metin doğrulanmalı).

### TC-DC-AYAR-005 · Çok üyeli klinikte sahip olmayan kişi: sunucunun nedeni

- **Linear:** `DOC-878`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (üye), klinik yöneticisi
- **Ön koşul ve test verisi:** Çok üyeli bir klinikte sahip olmayan bir hekim (Doktor rolü) ve bir Yönetici hesabı.
- **Teknik:** Karar tablosu: rol (sahip / yönetici / doktor) × ekran.
- **Otomasyon:** Engelli. Engel: test hesabı (aynı klinikte sahip olmayan iki hesap). Seçiciler: `doctorcalendar://settings/account`, `id: account-state-error`, `id: account-state-retry`, `id: account-freeze-action` ve `id: account-close-action` görünmemeli.

**Adımlar**
1. Sahip olmayan hekimle Ayarlar'ı aç ve sonuna kaydır.
2. "Hesap"a dokun.
3. "Tekrar dene"ye dokun.
4. 1–3'ü Yönetici hesabıyla tekrarla.

**Beklenen sonuç**
- 1: "Hesap" satırı görünür (kod satırı rolle gizlemiyor).
- 2: Durum ve işlem kartları görünmez; "Bir sorun oluştu" başlığı altında sunucunun nedeni (403 mesajı, metin doğrulanmalı) ve "Tekrar dene" düğmesi görünür. "Hesabı dondur" ve "Hesabı kapat" düğmeleri yok.
- 3: Aynı hata yeniden görünür.
- 4: Aynı sonuç (doğrulanmalı: Yönetici'nin 403 alıp almadığı sunucuya bağlı).

### TC-DC-AYAR-006 · Hesap ekranı yüklenemezse hata ve "Tekrar dene"

- **Linear:** `DOC-878`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `dolu`. Emülatörde uçak modu açılıp kapatılabiliyor.
- **Teknik:** Durum geçişi: çevrimdışı → hata → çevrimiçi → yüklendi.
- **Otomasyon:** Yazılabilir: yalnız Android (`setAirplaneMode`). Seçiciler: `doctorcalendar://settings/account`, `id: account-state-error`, `id: account-state-retry`, `id: account-status-badge`.

**Adımlar**
1. Uygulamayı kapat, uçak modunu aç, uygulamayı açıp Hesap ekranına git.
2. Uçak modunu kapat, "Tekrar dene"ye dokun.

**Beklenen sonuç**
- 1: "Bir sorun oluştu" ve bağlantı hatası metni ("İnternet bağlantınızı kontrol edin." doğrulanmalı), "Tekrar dene" düğmesi. Uygulama çökmez.
- 2: Durum kartı ve "Aktif" rozeti yüklenir.

### TC-DC-AYAR-007 · Paketler satırı "Yakında" ile kilitli

- **Linear:** `DOC-817`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `dolu`.
- **Teknik:** Ekran denetimi.
- **Otomasyon:** Yazılabilir: yalnız okur. Seçiciler: `doctorcalendar://settings`, `id: settings-group-billing`, `id: settings-row-settingsPackages`, satırın içinde `text: "Yakında"`; dokunduktan sonra `id: settings-screen` görünür kalmalı.

**Adımlar**
1. Ayarlar'da "Ödeme ve abonelik" grubuna kaydır.
2. "Paketler & Üyelikler" satırına bak.
3. Satıra dokun.

**Beklenen sonuç**
- 1: Grupta "Ödemeler", "Plan" (PRO rozetiyle), "Faturalar" ve "Paketler & Üyelikler" satırları "Yakında" rozetiyle görünür.
- 2: "Paketler & Üyelikler" satırında "Yakında" rozeti var, sağda ok yok.
- 3: Hiçbir ekran açılmaz; Ayarlar'da kalınır. "Aktif Bakiyeler" menüde hiç yok.

### TC-DC-AYAR-008 · Randevu ve hasta ekranlarında paket bakiyesi yok

- **Linear:** `DOC-817`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `dolu`; en az bir randevusu olan bir hasta.
- **Teknik:** Ekran denetimi (negatif).
- **Otomasyon:** Yazılabilir: yalnız okur. Seçiciler: `id: tab-appointments`, `id: appointments-add` (Randevu Oluştur, kaydetmeden geri), `doctorcalendar://appointments/<id>` › `id: appointment-detail-screen`, `doctorcalendar://patients/<id>` › `id: patient-profile-screen`; her ekranda `assertNotVisible: text: ".*(Paket|paket|Bakiye|bakiye).*"`.

**Adımlar**
1. Randevular'da "+" ile Randevu Oluştur'u aç, bir hasta seç; formu sonuna kadar kaydır, kaydetmeden geri dön.
2. Bir randevunun detayını aç ve sonuna kadar kaydır.
3. Aynı hastanın profilini aç ve sonuna kadar kaydır.

**Beklenen sonuç**
- 1–3: Hiçbir ekranda paket, seans hakkı ya da bakiye bilgisi yok.

### TC-DC-AYAR-009 · Ayarlar aramasında Paketler ve doğrudan bağlantı

- **Linear:** `DOC-817`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `dolu`.
- **Teknik:** Denklik sınıfları: menüden, aramadan, bağlantıdan erişim.
- **Otomasyon:** Yazılabilir: yalnız okur. Seçiciler: `id: settings-search`, `id: settings-row-settingsPackages`, `doctorcalendar://settings/packages`.

**Adımlar**
1. Ayarlar'da arama kutusuna "Paket" yaz.
2. Çıkan satıra dokun.
3. Aramayı temizle. Uygulama dışından `doctorcalendar://settings/packages` bağlantısını aç.

**Beklenen sonuç**
- 1: Yalnız "Paketler & Üyelikler" satırı "Yakında" rozetiyle kalır.
- 2: Ekran açılmaz.
- 3: Doğru davranış: Faz 1'de paket ekranı gösterilmez. Kodda paket ekranlarının rotası duruyor; bağlantı "Paketler & Üyelikler" ekranını açabilir (doğrulanmalı). Açılırsa hata kaydı için ürünle konuşulur (menüde kilitli olduğu için Linear ölçütü karşılanıyor sayılabilir).

### TC-DC-AYAR-010 · Google Takvim "Bağla" Google girişini açar

- **Linear:** `DOC-533`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `dolu`, Google Takvim bağlı değil.
- **Teknik:** Durum geçişi: bağlı değil → Google giriş sayfası.
- **Otomasyon:** Yazılabilir: Google giriş sayfasında durur, giriş yapılmaz. Seçiciler: `doctorcalendar://settings/calendars`, `id: calendars-screen`, `id: calendars-summary`, `id: calendars-connect`, `id: calendars-provider-google`, `id: calendars-provider-google-connect`; sonra `text: ".*(Google|Sign in|Oturum aç).*"` ve `assertNotVisible: id: calendars-screen`. Geliştirici akışı: `.maestro/flows/calendars-google-connect.yaml` (aynı adımlar, `manual` etiketli).

**Adımlar**
1. Ayarlar › "Bağlı Takvimler"i aç.
2. "Takvim bağla" kartında "Google Takvim" satırının "Bağla" düğmesine dokun.

**Beklenen sonuç**
- 1: Özet kartında "Bağlı takvim yok" ve "Kişisel takvimlerin DoctorCalendar ile iki yönlü senkronize olur. Çakışan saatler otomatik kapanır." "Takvim bağla" kartında "Google Takvim" ("Bağlı değil", "Bağla"), "Apple Takvim" ("DrCalendar linkine abone olur", "Bağla"), "Outlook" ("Bağlı değil", "Yakında").
- 2: Tarayıcıda Google'ın giriş sayfası açılır. "Google Takvim yakında" ya da "Bir sorun oluştu" penceresi çıkmaz.

### TC-DC-AYAR-011 · Google Takvim'i bağlama, senkron ve bağlantıyı kesme

- **Linear:** `DOC-533`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Ekibin test Google hesabı (takviminde bir meşgul etkinlik). `dolu` ya da test sahibi hesap.
- **Teknik:** Durum geçişi: bağlı değil → bağlı → senkron → kesildi.
- **Otomasyon:** Elle kalır: Google hesabıyla giriş ve izin ekranı Google'ın sayfası. Sonrası için seçiciler: `id: calendars-connection-google`, `id: calendars-connection-google-synced`, `id: calendars-connection-google-sync`, `id: calendars-connection-google-disconnect`, `id: calendars-connection-google-error`, `id: calendars-connection-google-reconnect`.

**Adımlar**
1. "Google Takvim" › "Bağla"; Google'da test hesabıyla gir ve takvim iznini ver.
2. Uygulamaya dön (tarayıcıyı kapat ya da uygulamaya geç).
3. "Şimdi senkronize et"e dokun.
4. "Bağlantıyı kes"e dokun; pencerede "Vazgeç"e, sonra yeniden "Bağlantıyı kes" › "Bağlantıyı kes"e dokun.

**Beklenen sonuç**
- 1: İzin verildikten sonra takvim bağlanır. Doğru davranış: tarayıcı kendiliğinden uygulamaya döner. Bilinen eksik (geliştiricinin `BACKEND_TODO.md` madde 58, DOC-914): sunucu her sonuçta web paneline yönlendiriyor; kullanıcı tarayıcıda kalır.
- 2: Ekran öne gelince yenilenir: özet "1 takvim bağlı"; "Google Takvim" kartında hesabın e-postası ve yeşil "Son senkron: {{time}}" (ör. "13 Kas 10:42"); "Takvim bağla" kartından Google satırı kalkar.
- 3: İstek biter, hata çıkmaz; "Son senkron" saati güncellenir (doğrulanmalı).
- 4: "Bağlantı kesilsin mi?" penceresi: "Google takvimindeki meşgul saatler artık randevu saatlerinden düşülmez." "Vazgeç" bir şey değiştirmez; onaydan sonra kart kalkar, özet "Bağlı takvim yok" olur, Google satırı "Bağla" ile geri gelir. Bağlantı hata durumundaysa kartta kırmızı hata metni ve "Yeniden bağlan" düğmesi görünür.

### TC-DC-AYAR-012 · Apple Takvim "Bağla": DrCalendar linkine abonelik

- **Linear:** `DOC-533`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `dolu`; "DrCalendar Linki" kartında link dolu. iOS adımı için iPhone ya da simülatör.
- **Teknik:** Denklik sınıfları: iOS (Takvim uygulaması var) / Android (webcal'ı açan uygulama yok).
- **Otomasyon:** Elle kalır: sonuç sistemin Takvim penceresi ya da Android'in uygulama seçicisi. Seçiciler: `id: calendars-provider-apple-connect`, `id: calendars-ics`, `id: calendars-ics-url`.

**Adımlar**
1. "DrCalendar Linki" kartında linke bak.
2. iOS'ta "Apple Takvim" › "Bağla"ya dokun.
3. Android'de "Apple Takvim" › "Bağla"ya dokun.

**Beklenen sonuç**
- 1: Link `https://…/ics/<token>.ics` biçiminde; altında "Bu linki Google, Apple veya Outlook takvimine abone olarak ekleyebilirsin. Link sızarsa yenile; eski link hemen çalışmaz olur."
- 2: Takvim uygulamasının "Abone ol" penceresi aynı linkle (webcal) açılır; onaylanınca randevular Apple Takvim'de görünür.
- 3: Doğru davranış: kullanıcıyı ne yapacağı konusunda bilgilendiren bir sonuç (ör. linki kopyalama önerisi) ya da linki açabilen bir uygulama. Olası hata (doğrulanmalı): kod Android'de de `webcal://` adresini açmaya çalışıyor (`src/app/(app)/settings/calendars.tsx:62`); açacak uygulama yoksa "Bir sorun oluştu" ve teknik bir hata metni çıkabilir.

### TC-DC-AYAR-013 · Outlook "Yakında"; Google kapalıyken bilgi penceresi

- **Linear:** `DOC-533`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `dolu`. 2. adım için Google başlatma isteğine 503 döndüren bir ağ vekili (ör. mitmproxy) ya da sunucu ayarı.
- **Teknik:** Denklik sınıfları: hazır olmayan sağlayıcı / sunucuda kapalı sağlayıcı.
- **Otomasyon:** Kısmen: 1 yazılabilir (`id: calendars-provider-outlook`, `id: calendars-provider-outlook-soon`, `assertNotVisible: id: calendars-provider-outlook-connect`). Kalanı Engel: test verisi (sunucunun Google başlatmaya 503 dönmesi).

**Adımlar**
1. "Takvim bağla" kartında "Outlook" satırına bak.
2. Google başlatma isteği 503 dönerken "Google Takvim" › "Bağla"ya dokun.

**Beklenen sonuç**
- 1: "Outlook" satırında "Bağlı değil" ve "Yakında" rozeti var; "Bağla" düğmesi yok.
- 2: "Google Takvim yakında" penceresi: "Google Takvim bağlantısı henüz açılmadı. O zamana kadar DrCalendar linkini Google Takvim'e abone olarak ekleyebilirsin." Başka bir hata kodunda "Bir sorun oluştu" ve sunucunun mesajı görünür.

### TC-DC-AYAR-014 · Yardım & Destek: makale araması bu sürümde yok

- **Linear:** `DOC-536`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `dolu`.
- **Teknik:** Ekran denetimi.
- **Otomasyon:** Yazılabilir: yalnız okur, talep gönderilmez. Seçiciler: `doctorcalendar://settings/support` (ekranda testID yok), `text: "Aktif destek talepleri"`, `text: "Destek Talebi Oluştur"`, `assertNotVisible: text: "Hesap doğrulama"`.

**Adımlar**
1. Ayarlar › "Yardım & Destek"i aç.

**Beklenen sonuç**
- 1: Ekranda yalnız özet kartı var: "Yaşadığın sorunla ilgili makaleleri incele veya destek ekibine ulaş.", "Aktif destek talepleri" ve açık talep sayısı, "Destek Talebi Oluştur" düğmesi. Yardım makaleleri ve arama alanı yok: kodda yardım merkezi Faz 2'ye bırakıldı (DOC-499). DOC-536'nın sıralaması bu yüzden ekranda denenemez (TC-DC-AYAR-015). Açıklamadaki "makaleleri incele" ifadesi makale yokken yanıltıcı olabilir (doğrulanmalı).

### TC-DC-AYAR-015 · Yardım makalesi aramasında başlıkta birebir geçen kelime önce

- **Linear:** `DOC-536`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Yardım makaleleri ve araması ekranda olan bir paket (Faz 2). Kodda hazır duran makale listesi: "Hesap doğrulama", "Hesabımı nasıl kapatırım?", "KDV nasıl hesaplanır?" vb.
- **Teknik:** Denklik sınıfları: başlıkta tam kelime / kelime başı / kelime içi / yalnız içerikte.
- **Otomasyon:** Engelli. Engel: test verisi (yardım merkezi ve araması bu pakette ekranda yok, DOC-499). Seçiciler ekran gelince belirlenir.

**Adımlar**
1. Yardım makaleleri arama alanına "Hesap" yaz.
2. Aramayı "hesap" (küçük harf) ve " Hesap " (boşluklu) ile tekrarla.
3. Aramayı temizle.

**Beklenen sonuç**
- 1: Başlığında "Hesap" kelimesi birebir geçen "Hesap doğrulama" en üstte. "Hesap" ile başlayan bir kelime içerenler sonra, başlıkta kelimenin parçası olarak geçen "KDV nasıl hesaplanır?" daha sonra, yalnız içerikte geçenler en sonda. Aynı derecedekiler konu sırasıyla.
- 2: Sıra aynı (büyük-küçük harf ve baştaki/sondaki boşluk fark etmez).
- 3: Sonuç listesi boşalır.

### TC-DC-AYAR-016 · Dil › Português (Brasil): Portekizce metinler, çevrilmeyenler İngilizce

- **Linear:** `DOC-702`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `dolu`; dil tercihi "Sistem", cihaz Türkçe.
- **Teknik:** Denklik sınıfları: çevrilmiş anahtar / çevrilmemiş anahtar.
- **Otomasyon:** Yazılabilir: yalnız telefonda yerel ayar, test sonunda "Sistem"e döner. Seçiciler: `doctorcalendar://settings`, `id: settings-row-language` (`scrollUntilVisible`, `centerElement: true`), `id: settings-preferences-sheet`, `id: settings-preferences-sheet-language-pt-BR`, `id: settings-preferences-sheet-language-system`, `text: "Português \\(Brasil\\)"`, `text: "Sistema"`. Geliştirici akışı: `.maestro/flows/language-pt-br.yaml` (aynı adımlar, dev-login ile).

**Adımlar**
1. Ayarlar'da "Tercihler ve destek" grubundaki "Dil" satırına dokun.
2. "Português (Brasil)"a dokun.
3. Pencereyi kapat; Ayarlar'ı ve alt sekmeleri gez.
4. Dil penceresini yeniden aç, "Sistema"ya dokun.

**Beklenen sonuç**
- 1: Alttan dil penceresi açılır: başlık "Dil", düğmeler "Sistem", "Türkçe", "English", "Português (Brasil)"; seçili olan "Sistem".
- 2: Pencere başlığı "Idioma", düğmeler "Sistema", "Türkçe", "English", "Português (Brasil)"; "Português (Brasil)" seçili. Dil satırının değeri "Português (Brasil)".
- 3: Doğru davranış (Linear): ekranlar Portekizce. Bilinen eksik: PT-BR metin dosyası (DOC-677) henüz gelmedi, `pt-BR.json`'da yalnız dil seçimi ve "Paciente adicionado e selecionado" var; geri kalan bütün metinler İngilizce (Türkçe değil) görünür. Türkçe metin kalırsa hata.
- 4: Uygulama yeniden Türkçe olur; satırın değeri "Sistem".

### TC-DC-AYAR-017 · Português (Brasil)'da tarih biçimi gg/aa/yyyy

- **Linear:** `DOC-702`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `dolu`; Müsaitlik'te ayın 12'sinden sonraki bir güne ait bir özel tarih (izin) kaydı var (gün ve ay karışmasın diye, ör. 25 Aralık). Dil "Português (Brasil)".
- **Teknik:** Denklik sınıfları: sayısal tarih / ay adlı tarih.
- **Otomasyon:** Yazılabilir: yalnız okur. Seçiciler: `id: tab-more`, `id: more-availability`, `id: availability-screen`, `id: availability-exception-<yyyy-mm-dd>` (alt metni), `id: tab-calendar`.

**Adımlar**
1. Daha fazla › Müsaitlik'i aç; özel tarihler listesinde kayda bak.
2. Takvim sekmesini aç; ay ve gün başlıklarına bak.
3. Dili "Türkçe" yapıp 1'i tekrarla.

**Beklenen sonuç**
- 1: Tarih "25/12/2026" biçiminde (gün/ay/yıl).
- 2: Ay ve gün adları Portekizce (ör. "dezembro"); sayısal tarih varsa gg/aa/yyyy. Hafta günü kısaltmaları İngilizce kalabilir (metin dosyası gelmedi).
- 3: Tarih "25.12.2026" (Türkçe biçim).

### TC-DC-AYAR-018 · Português (Brasil)'da Randevu Oluştur'da İngilizce metin kalmaz

- **Linear:** `DOC-702`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** PT-BR metin dosyası (DOC-677) bağlanmış bir paket. Dil "Português (Brasil)".
- **Teknik:** Ekran denetimi (dil).
- **Otomasyon:** Elle kalır: metinlerin çevrilip çevrilmediği görsel yargı. Seçiciler: `id: tab-appointments`, `id: appointments-add`.

**Adımlar**
1. Randevular › "+" ile Randevu Oluştur'u aç; formu sonuna kadar kaydır, hasta, tarih ve saat pencerelerini açıp kapat.
2. Ana menüyü (alt sekmeler, Daha fazla) gez.

**Beklenen sonuç**
- 1: İngilizce kalan metin yok. Bu pakette (`e12b821`) beklenen: metin dosyası gelmediği için form İngilizce; bu durum hata sayılmaz, Linear'ın ön koşulu karşılanmadı (açık soru).
- 2: Menü Portekizce. Sunucudan gelen metinler (hizmet adları, hata mesajları) İngilizce gelir: API Portekizce bilmediği için uygulama ona İngilizce soruyor (geliştiricinin notu, DOC-895).

### TC-DC-AYAR-019 · Dil tercihi yeniden açılışta korunur, "Sistem"e döner

- **Linear:** `DOC-702`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `dolu`. 3. adım için emülatörün ya da uygulamanın dili Portekizce (Portekiz) yapılabiliyor (`adb shell cmd locale set-app-locales com.doctorcalendar.app --locales pt-PT`).
- **Teknik:** Durum geçişi: tercih → yeniden açılış; denklik sınıfları: pt-BR / pt-PT cihaz dili.
- **Otomasyon:** Yazılabilir: yalnız Android, yerel ayar. Seçiciler: `id: settings-row-language`, `id: settings-preferences-sheet-language-pt-BR`, `id: settings-preferences-sheet-language-system`, `stopApp` / `launchApp`.

**Adımlar**
1. Dili "Português (Brasil)" yap; uygulamayı tamamen kapatıp aç.
2. Dili "Sistema" yap.
3. Uygulamanın dilini Portekizce (Portekiz) yap, uygulamayı aç; Ayarlar › Dil satırına bak.
4. Uygulamanın dilini eski haline getir.

**Beklenen sonuç**
- 1: Uygulama Portekizce / İngilizce açılır; dil satırında "Português (Brasil)".
- 2: Uygulama cihaz diline (Türkçe) döner.
- 3: Tercih "Sistem" olduğu halde arayüz Português (Brasil) kurallarıyla açılır (her Portekizce cihaz pt-BR'ye düşer); dil satırının değeri "Sistema".
- 4: Arayüz Türkçe.

### TC-DC-AYAR-020 · Katalog seçicide ekli hizmet "Ekli" işaretli

- **Linear:** `DOC-810`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `dolu`; katalogda MediFinder kataloğundan seçilmiş en az bir hizmet (ör. "Muayene"; adı ilk koşuda hesaptan alınır).
- **Teknik:** Ekran denetimi; denklik sınıfları: ekli kalem / ekli olmayan kalem.
- **Otomasyon:** Yazılabilir: kaydetmeden çıkar. Seçiciler (testID yok): `doctorcalendar://settings/services`, `text: "Hizmet Ekle"`, `text: "MediFinder kataloğundan seç"`, `text: "Hizmet ara"`, `text: "Ekli"`, `text: "Vazgeç"`.

**Adımlar**
1. Ayarlar › "Hizmetler"de "Hizmet Ekle"ye dokun.
2. "Hizmet" alanına ("MediFinder kataloğundan seç") dokun.
3. Arama kutusuna ekli hizmetin adını yaz.
4. Ekli olmayan bir hizmetin adını yaz.
5. Pencereyi kapat, "Vazgeç"e dokun.

**Beklenen sonuç**
- 1: "Yeni Hizmet" formu açılır.
- 2: Katalog penceresi açılır (arama kutusu "Hizmet ara", altta "Listede yok mu?").
- 3: Hizmetin satırında yeşil "Ekli" rozeti var. Satır seçilebilir durumda (kayıt 409 ile karşılanır, TC-DC-AYAR-021).
- 4: Satırda "Ekli" rozeti yok. Eşleşme yoksa "Eşleşen hizmet yok."
- 5: Form kapanır, hiçbir hizmet eklenmez.

### TC-DC-AYAR-021 · Ayarlar › Hizmetler: aynı hizmeti yeniden eklemek "Bu hizmet zaten ekli"

- **Linear:** `DOC-810`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** TC-DC-AYAR-020 ile aynı.
- **Teknik:** Denklik sınıfları: yeni kalem (201) / ekli kalem (409 `service_exists`).
- **Otomasyon:** Yazılabilir: `dolu`; doğru davranışta hiçbir şey yazılmaz. Hata olursa ikinci bir hizmet oluşur, test sonunda silinir. Seçiciler: `doctorcalendar://settings/services`, `text: "Hizmet Ekle"`, `text: "MediFinder kataloğundan seç"`, ekli hizmetin adı, `text: "Kaydet"`, `text: "Bu hizmet zaten ekli"`, `text: "Vazgeç"`.

**Adımlar**
1. "Hizmet Ekle" › "Hizmet" alanında "Ekli" işaretli hizmeti seç.
2. Gerekli alanları (süre, ücret) doldur, "Kaydet"e dokun.
3. Pencerede "Vazgeç"e dokun.
4. Formdan "Vazgeç" ile çık; hizmet listesine bak.

**Beklenen sonuç**
- 1: Hizmet alanında seçilen kalemin adı görünür.
- 2: "Bu hizmet zaten ekli" penceresi: "Aynı hizmeti ikinci kez ekleyemezsiniz. Mevcut hizmeti düzenleyebilirsiniz." Düğmeler "Vazgeç" ve "Düzenle". Hizmet alanının altında kırmızı "Bu hizmet zaten ekli".
- 3: Pencere kapanır, form dolu kalır; alanın altındaki hata durur.
- 4: Listede aynı hizmetten yalnız bir tane var.

### TC-DC-AYAR-022 · 409 penceresinde "Düzenle" var olan hizmeti açar

- **Linear:** `DOC-810`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** TC-DC-AYAR-021'in 2. adımındaki pencere açık.
- **Teknik:** Durum geçişi: yeni hizmet formu → var olan hizmetin düzenleme ekranı.
- **Otomasyon:** Yazılabilir: kaydetmeden çıkar. Seçiciler: `text: "Düzenle"` (pencerede), `text: "Hizmet Düzenle"`, `text: "Hizmeti sil"`, hizmetin adı.

**Adımlar**
1. Pencerede "Düzenle"ye dokun.
2. Geri dön.

**Beklenen sonuç**
- 1: Yeni hizmet formunun yerine var olan hizmetin "Hizmet Düzenle" ekranı açılır; alanlar o hizmetin kayıtlı değerleriyle dolu, altta "Hizmeti sil" var.
- 2: Hizmetler listesine dönülür (yeni hizmet formuna değil).

### TC-DC-AYAR-023 · Hizmet Kataloğu (Daha fazla › Hizmetler): 409 ve "Düzenle"

- **Linear:** `DOC-810`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** TC-DC-AYAR-020 ile aynı.
- **Teknik:** Denklik sınıfları: ikinci giriş noktası (alttan açılan form).
- **Otomasyon:** Yazılabilir: doğru davranışta yazmaz. Seçiciler: `id: tab-more`, `id: more-services` ya da `doctorcalendar://services`; `text: "Yeni hizmet oluştur"`, `text: "MediFinder kataloğundan seç"`, `text: "Ekli"`, `text: "Kaydet"`, `text: "Bu hizmet zaten ekli"`, `text: "Düzenle"`, `text: "Hizmeti düzenle"`.

**Adımlar**
1. Daha fazla › Hizmetler'i aç; "Yeni hizmet oluştur"a dokun.
2. "Hizmet" alanında "Ekli" işaretli kalemi seç, süreyi gir, "Kaydet"e dokun.
3. Pencerede "Düzenle"ye dokun.
4. Formu kapat.

**Beklenen sonuç**
- 1: "Hizmet Kataloğu" ekranında alttan "Yeni hizmet" formu açılır.
- 2: "Bu hizmet zaten ekli" penceresi ("Vazgeç", "Düzenle"); alanın altında "Bu hizmet zaten ekli".
- 3: Form, var olan hizmetin değerleriyle "Hizmeti düzenle" başlığıyla yeniden açılır (hizmet başka cihazdan eklendiyse liste yenilenip yine açılır).
- 4: Listede aynı hizmetten yalnız bir tane var.

### TC-DC-AYAR-024 · Düzenlemede başka bir hizmeti ekli hizmete çevirmek

- **Linear:** `DOC-810`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `dolu`; katalogdan seçilmiş en az iki hizmet (A ve B).
- **Teknik:** Denklik sınıfları: PATCH ile 409 `service_exists`.
- **Otomasyon:** Yazılabilir: doğru davranışta yazmaz; hata olursa B'nin kalemi değişir, test sonunda geri alınır. Seçiciler: `doctorcalendar://settings/services`, `text: "Düzenle"` (B'nin kartında), `text: "MediFinder kataloğundan seç"` ya da B'nin kalem adı, A'nın adı, `text: "Kaydet"`, `text: "Bu hizmet zaten ekli"`, `text: "Düzenle"`.

**Adımlar**
1. Ayarlar › Hizmetler'de B'nin "Düzenle"sine dokun.
2. "Hizmet" alanını aç; A'nın kalemine bak ve seç.
3. "Kaydet"e dokun.
4. Pencerede "Düzenle"ye dokun.
5. Geri dön, B'yi yeniden aç.

**Beklenen sonuç**
- 1: B'nin "Hizmet Düzenle" ekranı açılır.
- 2: A'nın kalemi "Ekli" işaretli.
- 3: "Bu hizmet zaten ekli" penceresi; alanın altında "Bu hizmet zaten ekli".
- 4: A'nın "Hizmet Düzenle" ekranı açılır.
- 5: B'nin kalemi değişmemiş.

### TC-DC-AYAR-025 · Düzenlenen hizmetin kendi kalemi "Ekli" görünmez

- **Linear:** `DOC-810`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `dolu`; katalogdan seçilmiş hizmet A.
- **Teknik:** Sınır durumu: kendisiyle çakışma.
- **Otomasyon:** Yazılabilir: A'yı değiştirmeden kaydeder. Seçiciler: `doctorcalendar://settings/services`, A'nın adı, `text: "Ekli"`, `text: "Kaydet"`.

**Adımlar**
1. A'nın "Düzenle"sine dokun; "Hizmet" alanını aç ve A'nın kendi kalemine bak.
2. Kalemi seç (değiştirmeden), "Kaydet"e dokun.

**Beklenen sonuç**
- 1: A'nın kalemi seçili görünür, "Ekli" rozeti yok (diğer ekli hizmetlerde var).
- 2: Kayıt hatasız biter, listeye dönülür; 409 penceresi çıkmaz.

### TC-DC-AYAR-026 · Medifinder: bağlı olmayan hesapta bağlama ve profil açma seçenekleri

- **Linear:** `DOC-814`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `dolu` (MF'e bağlı değil; sunucu `mf_not_linked` döner).
- **Teknik:** Ekran denetimi; karar tablosu: bağlı değil → bağla / aç.
- **Otomasyon:** Yazılabilir: yalnız okur, düğmelere dokunulmaz. Seçiciler: `doctorcalendar://settings`, `id: settings-row-medifinder` ya da `doctorcalendar://settings/medifinder` (ekranda testID yok); `text: "Bağlı değil"`, `text: "MediFinder'a bağlan"`, `text: "MediFinder hesabımı bağla"`, `text: "MediFinder profilimi aç"`; `assertNotVisible: text: "Profil ve kanallar"`.

**Adımlar**
1. Ayarlar'da "Tercihler ve destek" grubundaki "Medifinder" satırına dokun.
2. Ekrana bak.

**Beklenen sonuç**
- 1: "Medifinder" ekranı açılır; "Yakında" yazısı yok (DOC-542'deki eski durum).
- 2: Gri "Bağlı değil" rozeti ve "MediFinder hesabınızı bağlayın: randevu talepleri, mesajlar ve değerlendirmeler buraya gelir, profiliniz tek yerden yönetilir." "MediFinder'a bağlan" kartında "MediFinder'da hesabınız varsa giriş yaparak bağlayın. Sayfa tarayıcıda açılır; bağlantı bitince uygulamaya dönün.", "MediFinder hesabımı bağla" düğmesi, "MediFinder'da profiliniz yoksa bu hesabın bilgileriyle ücretsiz bir profil açın." ve "MediFinder profilimi aç" düğmesi. "MediFinder profili" grubu (Profil ve kanallar, Değerlendirmeler) yok.

### TC-DC-AYAR-027 · "MediFinder hesabımı bağla": MF sayfası ve dönüşte "Bağlı"

- **Linear:** `DOC-814`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Şifreyle giren, MF'e bağlı olmayan bir test hekim hesabı ve onunla eşleşecek bir MF test hesabı (DC'de profil verisi MF'tekinden farklı değilse birleştirme çıkmaz). Tester onay vermiş.
- **Teknik:** Durum geçişi: bağlı değil → MF sayfası → uygulamaya dönüş → bağlı.
- **Otomasyon:** Engelli. Engel: test hesabı (MF'e bağlanacak DC + MF hesap çifti); onay gerekli (bağlantı kalıcı, MF profili hastalara görünür). Seçiciler: `doctorcalendar://settings/medifinder`, `text: "MediFinder hesabımı bağla"`, `text: "Bağlı"`, `text: "Profil ve kanallar"`.

**Adımlar**
1. "MediFinder hesabımı bağla"ya dokun.
2. MF sayfasında MF test hesabıyla giriş yapıp bağlantıyı onayla.
3. Uygulamaya geri dön.
4. 1'i bağlantı adresinin süresi (10 dakika) geçtikten sonra tamamlamayı dene (ayrı bir denemede).

**Beklenen sonuç**
- 1: Düğmede yükleniyor göstergesi; tarayıcıda MF'in bağlama sayfası açılır.
- 2: MF hesabı doğrular; sonra web paneline yönlenir (uygulamaya kendiliğinden dönmez, doğrulanmalı).
- 3: Ekran öne gelince yenilenir: yeşil "Bağlı" rozeti, "Hesabınız MediFinder'a bağlı. Profil bilgileriniz, kanallarınız ve değerlendirmeleriniz buradan yönetilir." "MediFinder'a bağlan" kartı kalkar; "MediFinder profili" grubunda "Profil ve kanallar", "Değerlendirmeler" ve (profil adresi varsa) "Profili MediFinder'da aç". İki profil arasında fark varsa "Profil birleştirme" kartı görünür (TC-DC-AYAR-028).
- 4: MF sayfası süre dolduğunu söyler; uygulamada durum "Bağlı değil" kalır (doğrulanmalı).

### TC-DC-AYAR-028 · İki hesap varken birleştirme ekranı

- **Linear:** `DOC-814`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** TC-DC-AYAR-027'den sonra, DC ve MF profillerinde ad, ana uzmanlık, biyografi ya da dillerden en az biri farklı; birleştirme henüz yapılmamış. Tester onay vermiş.
- **Teknik:** Durum geçişi: fark var → seçim → birleştirildi (bir kez); karar tablosu: alan × seçilen taraf.
- **Otomasyon:** Engelli. Engel: test hesabı; onay gerekli (MF profilini değiştirir, bir kez yapılır). Seçiciler: `doctorcalendar://settings/medifinder` ya da `doctorcalendar://settings/medifinder/merge`; `text: "Profil birleştirme"`, `text: "Farkları gör"`, `text: "DoctorCalendar: .*"`, `text: "MediFinder: .*"`, `text: "Birleştir"`, `text: "İptal Et"`.

**Adımlar**
1. Medifinder ekranındaki "Profil birleştirme" kartına bak.
2. "Farkları gör"e dokun.
3. Ad alanına bak.
4. "İptal Et"e dokun; "Farkları gör" ile yeniden aç.
5. Bir alanda önerilmeyen tarafı seç, "Birleştir"e dokun.
6. Medifinder ekranına bak; birleştirme ekranını bağlantıyla yeniden aç.

**Beklenen sonuç**
- 1: "DoctorCalendar ve MediFinder profilinizde {{count}} alan farklı. Her biri için hangisinin kalacağını seçin; bu bir kez yapılır." ve "Farkları gör".
- 2: "Profil birleştirme" ekranı: "Her alan için tutulacak değeri seçin. Önerilen değer seçili gelir." Her farklı alan için ("Ad", "Ana uzmanlık", "Biyografi", "Diller") "DoctorCalendar: …" ve "MediFinder: …" seçenekleri; boş değer "(boş)". MF'te yönetilen alanlar için "… MediFinder'dan gelir ve orada düzenlenir." ve "MediFinder'da düzenle".
- 3: Ad için "Ad MediFinder'da belgeyle doğrulanır; buradan değiştirilemez." (DC tarafı seçilemez, doğrulanmalı).
- 4: Hiçbir şey kaydedilmeden Medifinder ekranına dönülür; kart durur.
- 5: "Profil birleştirildi" penceresi; uzmanlık değiştiyse altında "Uzmanlık değişikliği MediFinder incelemesinde." Medifinder ekranına dönülür.
- 6: "Profil birleştirme" kartı artık yok. Birleştirme ekranı "Birleştirilecek fark yok" der.

### TC-DC-AYAR-029 · "MediFinder profilimi aç" ve e-postası MF'te kayıtlı hesap

- **Linear:** `DOC-814`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** (a) MF'te e-postası olmayan, yeni açılmış bir test hekim hesabı; (b) e-postası MF'te kayıtlı ama bağlı olmayan bir test hesabı. Tester onay vermiş.
- **Teknik:** Denklik sınıfları: yeni profil / e-posta MF'te kayıtlı (`mf_email_taken`) / MF kapalı (`mf_unavailable`).
- **Otomasyon:** Engelli. Engel: test hesabı (her denemede yeni hesap); onay gerekli (MF'te hastalara açık bir profil açar). Seçiciler: `doctorcalendar://settings/medifinder`, `text: "MediFinder profilimi aç"`, `text: "Profili aç"`, `text: "Vazgeç"`, `text: "MediFinder profiliniz açıldı"`, `text: "Bu e-posta MediFinder'da kayıtlı"`, `text: "MediFinder hesabımı bağla"`.

**Adımlar**
1. (a) hesabıyla "MediFinder profilimi aç"a dokun; "Vazgeç"e dokun.
2. Yeniden dokun, "Profili aç"a dokun.
3. Pencereyi kapat; ekrana bak.
4. (b) hesabıyla 2'yi tekrarla.

**Beklenen sonuç**
- 1: "MediFinder profili açılsın mı?" penceresi: "Adınız, uzmanlığınız ve iletişim bilgilerinizle ücretsiz bir MediFinder profili açılır ve hesabınıza bağlanır." "Vazgeç" bir şey yapmaz.
- 2: "MediFinder profiliniz açıldı" penceresinde profilin adresi ya da kullanıcı adı.
- 3: Ekran "Bağlı" olur; "MediFinder profili" grubu ve "Profili MediFinder'da aç" görünür.
- 4: "Bu e-posta MediFinder'da kayıtlı" penceresi: "Mevcut MediFinder hesabınızı giriş yaparak bağlayın." Düğmeler "Vazgeç" ve "MediFinder hesabımı bağla"; ikincisi TC-DC-AYAR-027'deki bağlamayı başlatır. Başka hatalarda "Bir sorun oluştu" ve sunucunun mesajı.

### TC-DC-AYAR-030 · Bağlı hesapta profil, diller ve kanalların okunması

- **Linear:** `DOC-814`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** MF'e bağlı bir test hekim hesabı; MF profilinde biyografi, en az bir dil, en az bir kanal ve fotoğraf var.
- **Teknik:** Ekran denetimi: MF'teki değerlerle karşılaştırma.
- **Otomasyon:** Engelli. Engel: test hesabı (MF'e bağlı DC hesabı, `dolu` bağlı değil). Yalnız okur. Seçiciler (testID yok): `doctorcalendar://settings/medifinder/profile`, `text: "Profil ve kanallar"`, `text: "Biyografi"`, `text: "Diller"`, `text: "İletişim kanalları"`, `text: "Ana"`, `text: "Profili kaydet"` (`enabled: false`).

**Adımlar**
1. Medifinder › "Profil ve kanallar"ı aç.
2. Değerleri MF'teki profille karşılaştır.
3. Medifinder'a dön, "Profili MediFinder'da aç"a dokun.

**Beklenen sonuç**
- 1: Üstte profil fotoğrafı ve "Fotoğrafı değiştir"; "Biyografi" kutusu ve altında "{{count}} karakter kaldı" (2000'den kalan); "Diller" altında "Dil ekle" ve dil çipleri; "Profili kaydet" pasif; "İletişim kanalları" altında kanallar (değer, altında türü, ana kanalda "Ana" rozeti) ve "Kanal ekle". Kanal yoksa "Kanal eklenmemiş".
- 2: Biyografi, diller, kanallar ve fotoğraf MF'tekiyle aynı.
- 3: Tarayıcıda hekimin MF profili açılır.

### TC-DC-AYAR-031 · Biyografi ve dilleri düzenleyip kaydetme

- **Linear:** `DOC-814`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** TC-DC-AYAR-030'daki hesap. Eski biyografi ve diller not edilir, test sonunda geri yazılır. 2000 karakterlik bir metin hazır. Tester onay vermiş.
- **Teknik:** Sınır değer analizi: biyografide 1999 / 2000 / 2001 karakter; durum geçişi: değişmedi → değişti → kaydedildi.
- **Otomasyon:** Engelli. Engel: test hesabı; onay gerekli (MF profilinde hastalara görünür). Seçiciler: `doctorcalendar://settings/medifinder/profile`, `text: "Hastalarınıza kendinizi tanıtın"` ya da biyografi metni, `text: ".* karakter kaldı"`, `text: "Dil ekle"`, `text: "Profili kaydet"`, `text: "Profil kaydedildi"`.

**Adımlar**
1. Biyografiye bir kelime ekle.
2. Eklenen kelimeyi sil.
3. Biyografiye 2000 karakterlik metni yapıştır, bir karakter daha yazmayı dene.
4. "Dil ekle"ye dokun, listeden bir dil seç; bir dilin çipindeki çarpıya dokun.
5. "Profili kaydet"e dokun.
6. Ekrandan çıkıp yeniden gir; MF profiline bak.
7. Eski değerleri geri yazıp kaydet.

**Beklenen sonuç**
- 1: "Profili kaydet" etkinleşir; kalan karakter sayısı azalır.
- 2: Metin ilk haline dönünce "Profili kaydet" yeniden pasif (doğrulanmalı: baştaki/sondaki boşluk farkı).
- 3: 2000'de durur; "0 karakter kaldı".
- 4: Seçilen dil çip olarak eklenir ve listeden düşer; çarpıya dokunulan çip kalkar.
- 5: "Profil kaydedildi" penceresi.
- 6: Yeni biyografi ve diller hem uygulamada hem MF profilinde görünür.
- 7: Eski değerler geri gelir.

### TC-DC-AYAR-032 · MF profil fotoğrafını değiştirme

- **Linear:** `DOC-814`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** TC-DC-AYAR-030'daki hesap; galeride kare kırpılabilecek bir test görseli ve eski fotoğraf. Tester onay vermiş.
- **Teknik:** Durum geçişi: seçim → yükleme → güncel fotoğraf; seçimden vazgeçme.
- **Otomasyon:** Engelli. Engel: test hesabı; onay gerekli (hastalara görünen fotoğraf). Seçiciler: `doctorcalendar://settings/medifinder/profile`, `text: "Fotoğrafı değiştir"`; galeri sistemin penceresi.

**Adımlar**
1. "Fotoğrafı değiştir"e dokun; galeriden vazgeç.
2. Yeniden dokun, test görselini seç ve kare kırp.
3. Yükleme bitince ekrandan çıkıp gir; MF profiline bak.
4. Eski fotoğrafı aynı yolla geri yükle.

**Beklenen sonuç**
- 1: Galeri kapanır; hiçbir şey değişmez.
- 2: Düğmede yükleniyor göstergesi; bittiğinde hata yok.
- 3: Yeni fotoğraf uygulamada ve MF profilinde görünür. Yükleme başarısızsa "Bir sorun oluştu" ve hata metni (doğrulanmalı: metin teknik olabilir, ör. "upload_failed_…").
- 4: Eski fotoğraf geri gelir.

### TC-DC-AYAR-033 · İletişim kanalı ekleme ve silme

- **Linear:** `DOC-814`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** TC-DC-AYAR-030'daki hesap; eklenecek kanal ekibin kendi web adresi ya da kullanıcı adı. Tester onay vermiş.
- **Teknik:** Denklik sınıfları: dolu değer / boş değer; durum geçişi: eklendi → silindi.
- **Otomasyon:** Engelli. Engel: test hesabı; onay gerekli (MF profilinde hastalara görünür). Seçiciler: `doctorcalendar://settings/medifinder/profile`, `text: "Kanal ekle"`, `text: "Kanal türü"`, `text: "Web sitesi"`, `text: "Numara, adres ya da kullanıcı adı"`, `text: "Ekle"`, `text: "Kanal silinsin mi?"`, `text: "Sil"`, `text: "Vazgeç"`.

**Adımlar**
1. "Kanal ekle"ye dokun; tür düğmesine dokunup "Web sitesi"ni seç.
2. Değeri boş bırakıp "Ekle"ye dokun.
3. Değere test adresini yaz, "Ekle"ye dokun.
4. Yeni kanalın satırına dokun; "Vazgeç"e dokun.
5. Satıra yeniden dokun, "Sil"e dokun.

**Beklenen sonuç**
- 1: Alttan "Kanal ekle" penceresi; tür listesi "Kanal türü" başlıklı ("Telefon", "WhatsApp", "E-posta", "Web sitesi", "Instagram", "Facebook", "LinkedIn", "YouTube", "TikTok", "X (Twitter)", "Telegram", "Acil telefon").
- 2: Hiçbir şey olmaz, pencere açık kalır. Doğru davranış: alanın altında zorunluluk uyarısı (doğrulanmalı; kod sessizce yok sayıyor).
- 3: Pencere kapanır; kanal listede "Web sitesi" türüyle görünür.
- 4: "Kanal silinsin mi?" penceresi, altında "Web sitesi · <adres>"; "Vazgeç" bir şey değiştirmez.
- 5: Kanal listeden kalkar. Not: satıra dokunmak yalnız silmeyi açıyor, değeri düzenleme yok (Linear "düzenlenebiliyor" diyor; açık soru).

### TC-DC-AYAR-034 · Değerlendirmeler: bağlı olmayan hesapta açıklama

- **Linear:** `DOC-814`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `dolu` (MF'e bağlı değil).
- **Teknik:** Ekran denetimi.
- **Otomasyon:** Yazılabilir: yalnız okur. Seçiciler: `doctorcalendar://settings`, `id: settings-row-settingsReviews` ya da `doctorcalendar://settings/reviews` (ekranda testID yok); `text: "MediFinder profilin bağlı değil"`; `assertNotVisible: text: "4.0+ puan"`.

**Adımlar**
1. Ayarlar › "Değerlendirmeler"i aç.

**Beklenen sonuç**
- 1: "Hastalarının değerlendirmelerini ve yanıtlarını buradan yönet." altında boş durum: "MediFinder profilin bağlı değil" ve "Hasta değerlendirmeleri MediFinder profilinden gelir. Profilini web panelinde Ayarlar › MediFinder'dan bağladığında burada görünür ve yanıtlayabilirsin." Süzgeç ve sıralama yok. Olası hata (metin): bağlama artık uygulamada da yapılabiliyor (Ayarlar › Medifinder); metin yalnız web panelini gösteriyor (`src/i18n/locales/tr.json:1542`).

### TC-DC-AYAR-035 · Değerlendirmelerde "4.0+ puan" süzgeci ve sıralama

- **Linear:** `DOC-814`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** MF'e bağlı, farklı puanlarda (ör. 5, 4, 2) ve farklı tarihlerde en az üç yorumu olan test hesabı.
- **Teknik:** Karar tablosu: süzgeç (açık / kapalı) × sıralama (Önerilen / En yeni / En düşük).
- **Otomasyon:** Engelli. Engel: test hesabı; test verisi (yorumlu MF profili). Yalnız okur. Seçiciler: `doctorcalendar://settings/reviews`, `text: "4.0+ puan"`, `text: "Sırala:"`, `text: "Önerilen"`, `text: "En yeni"`, `text: "En düşük"`, `text: ".* / 5"`.

**Adımlar**
1. Değerlendirmeler'i aç; özet kartına ve listeye bak.
2. "4.0+ puan" çipine dokun.
3. Çipe yeniden dokun.
4. "Sırala:" alanına dokun, "En yeni"yi seç.
5. "En düşük"ü seç.
6. "Önerilen"i seç.

**Beklenen sonuç**
- 1: "Değerlendirme özeti", ortalama puan (ör. "3.7"), beş yıldız, "{{count}} Değerlendirme" ve 5'ten 1'e dağılım çubukları. Kartlarda yazar (yoksa "MediFinder kullanıcısı"), tarih, varsa başlık, "{{score}} / 5" (ör. "4.0 / 5"), metin, "Cevapla" ya da "Senin yanıtın", "Bildir". Varsayılan sıralama "Önerilen" (puana göre yüksekten düşüğe).
- 2: Çip seçili; yalnız 4 ve 5 puanlı yorumlar kalır. Özet kartındaki ortalama ve sayı değişmez. Olası hata (doğrulanmalı): dağılım çubukları süzülmüş listeden hesaplanıyor; süzgeç açıkken 1–3 puan çubukları 0'a iner (`src/app/(app)/settings/reviews.tsx:69-72`).
- 3: Bütün yorumlar geri gelir.
- 4: Sıralama penceresi "Sırala:" başlıklı; seçimden sonra alan "En yeni" der, yorumlar yeniden eskiye.
- 5: Düşük puandan yükseğe.
- 6: Yüksek puandan düşüğe.

### TC-DC-AYAR-036 · Değerlendirmeyi "Bildir"

- **Linear:** `DOC-814`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** TC-DC-AYAR-035'teki hesap; MF ekibiyle anlaşılmış, bildirilecek bir test yorumu. Tester onay vermiş.
- **Teknik:** Durum geçişi: bildirilmedi → neden seçimi → bildirildi; vazgeçme.
- **Otomasyon:** Engelli. Engel: test hesabı; onay gerekli (MF moderasyon kuyruğuna gerçek bildirim gider). Seçiciler: `doctorcalendar://settings/reviews`, `text: "Bildir"`, `text: "Yorumu neden bildiriyorsunuz?"`, `text: "Spam ya da reklam"`, `text: "Yorum bildirildi"`, `text: "Bildirildi"`.

**Adımlar**
1. Test yorumunun "Bildir"ine dokun; neden seçmeden pencereyi kapat.
2. "Bildir"e yeniden dokun, "Spam ya da reklam"ı seç.
3. Pencereyi kapat; yorumun kartına bak.
4. Ekrandan çıkıp yeniden gir.

**Beklenen sonuç**
- 1: "Yorumu neden bildiriyorsunuz?" penceresi; seçenekler "Spam ya da reklam", "Hakaret ya da uygunsuz dil", "Sahte ya da hasta olmayan biri", "Kişisel bilgi içeriyor", "Diğer". Kapatınca istek gitmez, düğme "Bildir" kalır.
- 2: "Yorum bildirildi" penceresi: "MediFinder ekibi inceleyip karar verecek."
- 3: Kartta "Bildirildi" yazar ve pasif.
- 4: Doğru davranış: yorum bildirilmiş görünmeye devam eder ya da ikinci bildirim sunucuda reddedilir. Olası hata (doğrulanmalı): "Bildirildi" yalnız ekran açıkken tutuluyor; yeniden girişte "Bildir" geri gelir ve aynı yorum yeniden bildirilebilir (`src/app/(app)/settings/reviews.tsx:55`).

### TC-DC-AYAR-037 · Hatırlatmalar: "Doktor notu" yazma, sınır ve kaydetme

- **Linear:** `DOC-816`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `dolu`; mevcut doktor notu not edilir, test sonunda geri yazılır. 300 karakterlik bir metin hazır.
- **Teknik:** Sınır değer analizi: 299 / 300 / 301 karakter; durum geçişi: değişmedi → değişti → kaydedildi.
- **Otomasyon:** Yazılabilir: `dolu`'nun notunu değiştirir ve geri yazar. Seçiciler (testID yok): `doctorcalendar://settings/reminders`, `text: "Doktor notu"`, `text: "Örn. Lütfen randevudan 10 dakika önce gelin."`, `text: ".*karakter kaldı"`, `text: "Notu kaydet"`.

**Adımlar**
1. Ayarlar › "Hatırlatmalar"ı aç, "Doktor notu" kartına kaydır.
2. Kutuya "Lütfen 10 dakika önce gelin." yaz.
3. 300 karakterlik metni yapıştır, bir karakter daha yazmayı dene.
4. Kutuya "Lütfen 10 dakika önce gelin." yazıp "Notu kaydet"e dokun.
5. Ekrandan çıkıp yeniden gir.
6. Notu eski haline getirip kaydet.

**Beklenen sonuç**
- 1: Başlık "Doktor notu", kutu boşsa "Örn. Lütfen randevudan 10 dakika önce gelin."; altında "Hatırlatma mesajının sonuna "Doktorunuzun notu" olarak eklenir · 300 karakter kaldı". Not değişmediği için "Notu kaydet" pasif.
- 2: Kalan sayı yazılanla azalır; "Notu kaydet" etkin.
- 3: Metin 300'de durur; "· 0 karakter kaldı".
- 4: Düğmede yükleniyor göstergesi; bittiğinde hata yok ve düğme yeniden pasif.
- 5: Kutuda kaydedilen not var.
- 6: Eski not geri gelir.

### TC-DC-AYAR-038 · Hatırlatma kotası ve yenilenme tarihi

- **Linear:** `DOC-816`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `dolu`; sunucunun bu ay için gönderilen hatırlatma sayısı, sınırı ve yenilenme günü (`GET /reminder-settings/` yanıtı) ağ izleyicisiyle ya da ekipten öğrenilir.
- **Teknik:** Karar tablosu: sınırlı / sınırsız kota × yenilenme günü var / yok.
- **Otomasyon:** Yazılabilir: yalnız okur (değerler hesaba göre değişir, kalıp metinle doğrulanır). Seçiciler: `doctorcalendar://settings/reminders`, `text: "Aylık hatırlatma kotası (Pro: sınırsız)"`, `text: "Bu ay .* hatırlatma gönderildi.*"`, `text: ".*tarihinde yenilenir"`.

**Adımlar**
1. Hatırlatmalar ekranında kota kartına bak.
2. Sunucunun değerleriyle karşılaştır.
3. (Sınırsız ya da yenilenme günü olmayan bir hesapla) 1'i tekrarla.

**Beklenen sonuç**
- 1: Başlık "Aylık hatırlatma kotası (Pro: sınırsız)"; amber çubuk ve sağında "{{used}} / {{limit}}"; altında "Bu ay {{count}} hatırlatma gönderildi · {{date}} tarihinde yenilenir" (tarih gün ve ay adıyla, ör. "1 Aralık").
- 2: Sayılar ve tarih sunucununkiyle aynı.
- 3: Sınırsızda çubuğun yanında "Sınırsız"; yenilenme günü yoksa "· Kota her ay yenilenir · Pro’da sınırsız hatırlatma".

### TC-DC-AYAR-039 · Randevunun hatırlatma planı

- **Linear:** `DOC-816`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `dolu`; Hatırlatmalar'da "24 saat önce" ve "2 saat önce" seçili; 2 günden ileride, hastası olan bir randevu (hasta ekibin kendi numarasıyla açılmış).
- **Teknik:** Ekran denetimi; Zamanlama ayarıyla karşılaştırma.
- **Otomasyon:** Yazılabilir: yalnız okur. Seçiciler: `doctorcalendar://settings/reminders` (`text: "Zamanlama"`, `text: "24 saat önce"`), `doctorcalendar://appointments/<id>`, `id: appointment-detail-screen`, `id: appointment-detail-messages`, `text: "Sırada"`.

**Adımlar**
1. Hatırlatmalar'da "Zamanlama" kartına bak.
2. Randevunun detayını aç.
3. "Hastaya mesaj gönder"e dokun; listeye bak.

**Beklenen sonuç**
- 1: "24 saat önce", "2 saat önce", "1 hafta önce" seçenekleri; seçili olanlar işaretli.
- 2: Doğru davranış (Linear): randevunun hatırlatma planı (hangi hatırlatma, hangi gün ve saatte, hangi kanaldan gidecek) görünür. Olası hata (doğrulanmalı): kodda randevu detayında hatırlatma planı yok; planlı hatırlatmalar yalnız mesaj geçmişinde "Sırada" satırları olarak görünüyor (`src/app/(app)/appointments/[id]/messages.tsx:94-96`).
- 3: "Sohbet · {{name}}" ekranında hatırlatmalar gönderim saatiyle sıralı; gönderilmemişlerde "Sırada", başarısızlarda "Gönderilemedi". Saatler Zamanlama'daki seçeneklere uyar (randevudan 24 ve 2 saat önce).

### TC-DC-AYAR-040 · Doktor notu hatırlatma mesajının sonunda gider

- **Linear:** `DOC-816`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** TC-DC-AYAR-037'deki not kayıtlı; hastası ekibin kendi telefonu ve e-postası olan, hatırlatma zamanı yakın (ör. 2 saat sonra) bir randevu. Tester onay vermiş.
- **Teknik:** Uçtan uca: ayar → giden mesaj.
- **Otomasyon:** Engelli. Engel: gerçek cihaz (SMS / WhatsApp); onay gerekli (gerçek hatırlatma mesajı gider). Seçiciler: `doctorcalendar://appointments/<id>/messages`, `text: "Hatırlatma"`.

**Adımlar**
1. Hatırlatmanın gönderilmesini bekle.
2. Ekibin telefonuna ve e-postasına gelen hatırlatmaya bak.
3. Randevunun mesaj geçmişine bak.

**Beklenen sonuç**
- 1: Hatırlatma zamanında gider.
- 2: E-postanın sonunda "Doktorunuzun notu: Lütfen 10 dakika önce gelin." (metin doğrulanmalı). SMS kısa metinle gider; notun SMS'te olup olmadığı doğrulanmalı (ürün kararı M4: hekimin notu SMS'te yok, e-postada var).
- 3: Satır "Gönderildi" olur (durum etiketi kalkar) ve gönderilen metni gösterir.

### TC-DC-AYAR-041 · Doktor notu kaydedilemezse hata

- **Linear:** `DOC-816`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `dolu`; emülatörde uçak modu açılıp kapatılabiliyor.
- **Teknik:** Durum geçişi: çevrimdışı kayıt → hata → çevrimiçi kayıt.
- **Otomasyon:** Yazılabilir: yalnız Android (`setAirplaneMode`). Seçiciler: `doctorcalendar://settings/reminders`, `text: "Notu kaydet"`, `text: "Hatırlatma ayarı kaydedilemedi."`.

**Adımlar**
1. Hatırlatmalar'da notu değiştir; uçak modunu aç; "Notu kaydet"e dokun.
2. Pencereyi kapat; uçak modunu kapat; "Notu kaydet"e yeniden dokun.
3. Notu eski haline getirip kaydet.

**Beklenen sonuç**
- 1: "Hatırlatma ayarı kaydedilemedi." penceresi ve altında bağlantı hatası metni; yazılan not kutuda durur, "Notu kaydet" etkin kalır.
- 2: Kayıt hatasız biter; düğme pasifleşir.
- 3: Eski not geri gelir.
