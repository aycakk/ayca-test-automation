# Ekip, roller ve davet

Kimlik öneki: `TC-DC-EKIP`. Daha Fazla > "Roller ve Yetkiler": rol listesi ve arama, rol detayı, yetki ekranı, davet formu, Kişi Yetkisi ekranı (sahiplik devri, "Takvimi aç", MediFinder rolü), "MediFinder kliniği" kartı ve uygulamada açılan ekip davet bağlantısı.

Senaryolar dc-mobile `origin/dev` commit `e12b821` (12 Kasım 2026) kodundan yazıldı. Tırnak içindeki metinler `src/i18n/locales/tr.json`'dan; davranışlar `src/app/(app)/roles/` (liste, `[id]/index.tsx`, `[id]/permissions.tsx`, `members/[id].tsx`), `src/app/invite/[token].tsx`, `src/features/roles/` (`queries.ts`, `sections/invite-sheet.tsx`, `permission-list.tsx`, `permission-sheet.tsx`, `member-card.tsx`, `team-gate.tsx`) ve `BACKEND_TODO.md` (madde 59, 61, 62, 64) kaynaklı. Gereksinimler: Linear DOC-813, DOC-528, DOC-527, DOC-526.

## Güvenlik kuralı

- **Davet göndermek gerçek e-posta yollar.** Yalnız ekibin test posta kutusunun takma adlarına davet atılır; gerçek bir kişinin adresi yazılmaz. Davet gönderen adımlar: "Engelli. Engel: onay gerekli".
- **Sahipliği devretmek geri alınması zor bir işlemdir:** yalnız yeni Sahip geri alabilir. Yalnız bu iş için açılmış test organizasyonunda, iki test hesabıyla yapılır; ortak `dolu` hesabının organizasyonunda yapılmaz.
- **MediFinder kliniğine bağlama ve bağı kaldırma** MediFinder'daki gerçek bir kliniğin ekibini DoctorCalendar'a taşır. Yalnız test kliniğiyle ve onayla yapılır.
- "Takvimi aç" üyeye kalıcı bir takvim açar; yalnız test organizasyonunun üyesinde denenir.
- "Ekipten çıkar" bu dosyanın kapsamı dışında; ortak hesapta dokunulmaz.
- Şifre, davet bağlantısının belirteci (token) ve kodlar senaryoya, rapora ve sohbete yazılmaz.

## Senaryo listesi

| Kimlik | Başlık | Linear | Öncelik | Otomasyon |
|---|---|---|---|---|
| TC-DC-EKIP-001 | Rollerde arama: rol sayısı listelenen rol sayısına göre değişir | DOC-528 | P2 | yazılabilir |
| TC-DC-EKIP-002 | Sonuç yokken "Rol bulunamadı" ve "0 rol" | DOC-528 | P2 | yazılabilir |
| TC-DC-EKIP-003 | Arama temizlenince toplam rol sayısı geri gelir | DOC-528 | P2 | yazılabilir |
| TC-DC-EKIP-004 | Sahip Yetkileri: "Yakında" notu ve switch'lerin pasif görünümü | DOC-526 | P2 | elle kalır |
| TC-DC-EKIP-005 | Yetki switch'ine dokununca kısa bilgi açılır, switch değişmez | DOC-526 | P2 | yazılabilir |
| TC-DC-EKIP-006 | Henüz uygulanmayan yetki: "Yakında" rozeti ve kapalı switch | DOC-526 | P2 | engelli |
| TC-DC-EKIP-007 | Kişi Yetkisi'nde "Kişiye özel istisnalar": aynı salt okunur davranış | DOC-526 | P2 | yazılabilir |
| TC-DC-EKIP-008 | Davet formu doğrulaması: boş ad, geçersiz e-posta | DOC-527 | P2 | yazılabilir |
| TC-DC-EKIP-009 | Yönetici daveti: e-posta no-reply@mail.medifinder.com'dan katılım bağlantısıyla gelir | DOC-527 | P1 | engelli |
| TC-DC-EKIP-010 | Davet e-postasındaki bağlantı davet akışını açar | DOC-527, DOC-813 | P1 | engelli |
| TC-DC-EKIP-011 | E-posta gönderilemezse "Davet oluşturuldu" yerine hata | DOC-527 | P2 | engelli |
| TC-DC-EKIP-012 | Sunucunun reddettiği davet (zaten üye ya da davetli adres) | DOC-527 | P2 | engelli |
| TC-DC-EKIP-013 | Davet bağlantısı, oturum açık: davet özeti ve kabul | DOC-813 | P1 | engelli |
| TC-DC-EKIP-014 | Davet bağlantısı, hesabı olmayan e-posta: ad ve şifreyle hesap açarak kabul | DOC-813 | P1 | engelli |
| TC-DC-EKIP-015 | Davet bağlantısı, hesabı var ama oturum kapalı: önce giriş | DOC-813 | P2 | engelli |
| TC-DC-EKIP-016 | Geçersiz ya da kullanılmış davet bağlantısı: "Davet açılamadı" | DOC-813 | P2 | yazılabilir |
| TC-DC-EKIP-017 | "Sahipliği devret": kimde görünür, onay penceresi ve "Vazgeç" | DOC-813 | P1 | engelli |
| TC-DC-EKIP-018 | Sahipliği devretme: üye Sahip, devreden Yönetici olur | DOC-813 | P1 | engelli |
| TC-DC-EKIP-019 | Sahip olmayan kişi devri ve klinik kartını görmez | DOC-813 | P1 | engelli |
| TC-DC-EKIP-020 | Takvimi olmayan üyede "Takvimi aç" | DOC-813 | P1 | engelli |
| TC-DC-EKIP-021 | Organizasyonu MediFinder kliniğine bağlama | DOC-813 | P1 | engelli |
| TC-DC-EKIP-022 | MediFinder bağını kaldırma | DOC-813 | P1 | engelli |
| TC-DC-EKIP-023 | Bağlama reddedilince sunucunun nedeni görünür | DOC-813 | P2 | engelli |
| TC-DC-EKIP-024 | MediFinder'dan gelen üyede "MediFinder rolü" | DOC-813 | P1 | engelli |

**Ortak ön koşullar**
- Play paketi 1.0.2 (21), Android emülatörde. API `apiv3.doctorcalendar.com`. Bir hekim hesabıyla giriş yapılmış.
- Giriş: `doctorcalendar://dev-login?account=…` yalnız geliştirme (`__DEV__`) paketlerinde çalışır; Play paketinde ana sayfaya döner. Otomasyon Play paketinde giriş ekranından girer: "E-posta ile giriş yap" > "E-posta adresi" > "Şifre" > "Giriş yap".
- testID: `e12b821`'de Daha Fazla menüsünde `id: more-roles` var. **Roller ekranlarında (`roles/index.tsx`, `roles/[id]/*`, `roles/members/[id].tsx`) ve davet ekranında (`invite/[token].tsx`) hiç testID yok** (AGENTS.md kuralına aykırı); otomasyon bu ekranlarda metinle (`text:`) seçer. Play paketinin testID taşıyıp taşımadığı (doğrulanmalı).
- Hesap bir klinik olmalı: tek hekimli (bireysel) hesapta Daha Fazla'da "Roller ve Yetkiler" satırı yoktur ve ekran "Ekibini davet et" boş durumunu gösterir.
- Roller sunucudan sabit gelir: "Sahip", "Yönetici", "Doktor" (3 rol). Rol düzenleme Faz 2'de.
- Bağlantılar (adb: `adb shell am start -a android.intent.action.VIEW -d "<bağlantı>" com.doctorcalendar.app`): `doctorcalendar://roles`, `doctorcalendar://roles/owner`, `doctorcalendar://roles/admin`, `doctorcalendar://roles/owner/permissions`, `doctorcalendar://roles/members/<üye-id>`, `doctorcalendar://invite/<token>`.
- Davet bağlantısının belirteci yalnız davet e-postasında; `POST /team/invites/` yanıtı onu vermiyor ve e-postadaki https adresinin uygulamayı açıp açmadığı bilinmiyor (BACKEND_TODO 61).
- MediFinder'a bağlı, ekibi MF'ten gelmiş bir test organizasyonu yok (BACKEND_TODO 64); MF rolü ve klinik bağı senaryoları bunu bekliyor.
- Klinik yöneticisi rolüyle giriş için kişinin kendi takvimi olmalı: takvimsiz hesap girişte "doktor hesabı değil" hatası alır (DOC-628).

### TC-DC-EKIP-001 · Rollerde arama: rol sayısı listelenen rol sayısına göre değişir

- **Linear:** `DOC-528`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Klinik hesabı. Roller ve Yetkiler ekranı açık; arama kutusu boş.
- **Teknik:** Denklik sınıfları: tek rolle eşleşen kısa parça, tam ad, Türkçe büyük harf.
- **Otomasyon:** Yazılabilir: yalnız okur. Seçiciler: `id: more-roles` ya da `doctorcalendar://roles`; arama kutusu `text: "Rollerde Ara"`; sayı `text: "3 rol"`, `text: "1 rol"`; satırlar `text: "Sahip"`, `text: "Yönetici"`, `text: "Doktor"`. testID yok (istenmeli: arama kutusu, sayı, rol satırları). Geliştirici flow'u yok.

**Adımlar**
1. Daha Fazla > "Roller ve Yetkiler"i aç.
2. "Rollerde Ara" kutusuna "Yön" yaz.
3. Kutuyu temizleyip "doktor" yaz.
4. Kutuyu temizleyip "SAHİP" yaz.

**Beklenen sonuç**
- 1: Üstte "Klinik rollerini yönet" kartı ve "Özel Rol Oluştur" ("Yakında" etiketli). Altında "Roller ve Yetkiler" kartı, sağ üstünde "3 rol"; satırlar "Sahip", "Yönetici", "Doktor".
- 2: Yalnız "Yönetici" satırı kalır; sağ üstte "1 rol" yazar.
- 3: Yalnız "Doktor" kalır (büyük/küçük harf fark etmez); "1 rol".
- 4: Yalnız "Sahip" kalır (Türkçe "İ" doğru küçülür); "1 rol". Arama yalnız rol adında yapılır, açıklamada yapılmaz (doğrulanmalı: beklenen bu mu).

### TC-DC-EKIP-002 · Sonuç yokken "Rol bulunamadı" ve "0 rol"

- **Linear:** `DOC-528`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Roller ve Yetkiler ekranı açık.
- **Teknik:** Denklik sınıfları: hiçbir rolle eşleşmeyen metin; sınır: tek harf farkı ("Yo" ile "Yö").
- **Otomasyon:** Yazılabilir: yalnız okur. Seçiciler: `doctorcalendar://roles`; `text: "Rollerde Ara"`; `text: "Rol bulunamadı"`; `text: "0 rol"`. testID yok. Geliştirici flow'u yok.

**Adımlar**
1. Arama kutusuna "Yo" yaz (Linear'daki örnek).
2. Kutuyu temizleyip "xyz" yaz.

**Beklenen sonuç**
- 1: Liste yerine "Rol bulunamadı" görünür; sağ üstte "0 rol" yazar ("3 rol" kalmaz). "Yo", "Yönetici" ile eşleşmez (o ile ö ayrı harf).
- 2: Yine "Rol bulunamadı" ve "0 rol".

### TC-DC-EKIP-003 · Arama temizlenince toplam rol sayısı geri gelir

- **Linear:** `DOC-528`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Arama kutusunda "xyz" yazılı, "0 rol" görünüyor.
- **Teknik:** Durum geçişi: sonuç yok → arama boş → yalnız boşluk.
- **Otomasyon:** Yazılabilir: yalnız okur. Seçiciler: `text: "Rollerde Ara"` (temizleme `eraseText`); `text: "3 rol"`. testID yok. Geliştirici flow'u yok.

**Adımlar**
1. Arama kutusundaki metni tümüyle sil.
2. Kutuya yalnız iki boşluk yaz.
3. Ekrandan çıkıp yeniden aç.

**Beklenen sonuç**
- 1: Üç rol geri gelir; sağ üstte "3 rol".
- 2: Boşluk aramaya sayılmaz; üç rol ve "3 rol" kalır.
- 3: Arama boş açılır; "3 rol". Yükleme sırasında kısa bir an "0 rol" görünebilir (doğrulanmalı).

### TC-DC-EKIP-004 · Sahip Yetkileri: "Yakında" notu ve switch'lerin pasif görünümü

- **Linear:** `DOC-526`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Klinik hesabı.
- **Teknik:** Ekran denetimi (görsel).
- **Otomasyon:** Elle kalır: switch'lerin soluk görünüp görünmediği görsel yargıdır. Metinler için seçiciler: `doctorcalendar://roles/owner/permissions`; `text: "Sahip Yetkileri"`; `text: "Rol yetkileri şimdilik sabit; rolleri ve kişiye özel istisnaları düzenleme yakında geliyor."`; `text: "Yakında"`. testID yok.

**Adımlar**
1. Roller ve Yetkiler > "Sahip" satırına dokun.
2. "Sahip Yetkilerini Gör"e dokun.
3. Yetki kartlarındaki switch'lere bak; Hizmetler'deki gibi düzenlenebilir bir switch'le karşılaştır.

**Beklenen sonuç**
- 1: Rol ekranı açılır: "Sahip", açıklaması, "{{people}} kişi · {{open}}/{{total}} yetki açık" satırı. Sahip rolünde "Sahip Ekle" düğmesi yoktur (Sahip davet edilmez, devredilir).
- 2: "Sahip Yetkileri" ekranı açılır. En üstte "Yakında" rozeti ve yanında "Rol yetkileri şimdilik sabit; rolleri ve kişiye özel istisnaları düzenleme yakında geliyor." yazar. Her yetki bir kartta: ad, açıklama, switch.
- 3: Switch'ler pasif (soluk) görünür; düzenlenebilir bir switch'ten ayırt edilir. Olası hata: kod switch'lere pasif görünüm vermiyor; açık olanlar yeşil, kapalılar gri, normal switch gibi çiziliyor (`src/features/roles/sections/permission-list.tsx:68`, Kişi Yetkisi listesinde `:36`).

### TC-DC-EKIP-005 · Yetki switch'ine dokununca kısa bilgi açılır, switch değişmez

- **Linear:** `DOC-526`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** "Sahip Yetkileri" ekranı açık. Sunucunun uyguladığı (`enforced`) ve Sahip'te açık bir yetki (ör. listenin ilki).
- **Teknik:** Durum geçişi: switch'e dokunma → bilgi penceresi → kapatma; switch'in durumu değişmemeli.
- **Otomasyon:** Yazılabilir: yalnız okur. Seçiciler: `doctorcalendar://roles/owner/permissions`; yetki kartı `text: "<yetki adı>"`; switch Android'de erişilebilirlik adı yetki adıyla aynı (`accessibilityLabel`), `checked` durumu okunabilir; pencere metni `text: "Sahip rolünün yetkileri şimdilik sabit; rol düzenleme açıldığında buradan değiştirebileceksiniz."`, `text: "Açık"`, düğme `text: "Tamam"`. testID yok (switch ve pencere için istenmeli). Geliştirici flow'u yok.

**Adımlar**
1. Açık bir yetkinin switch'ine dokun.
2. "Tamam"a dokun.
3. Aynı yetkinin kartının metnine (switch dışında) dokun, pencereyi kapat.
4. Kapalı bir yetkinin switch'ine dokun.

**Beklenen sonuç**
- 1: Alttan kısa bir bilgi penceresi açılır: yetkinin adı, yanında yeşil "Açık" rozeti, yetkinin açıklaması ve "Sahip rolünün yetkileri şimdilik sabit; rol düzenleme açıldığında buradan değiştirebileceksiniz.", altta "Tamam". Switch açık kalır.
- 2: Pencere kapanır; switch değişmemiştir.
- 3: Aynı pencere açılır.
- 4: Pencerede "Kapalı" rozeti; switch kapalı kalır.

### TC-DC-EKIP-006 · Henüz uygulanmayan yetki: "Yakında" rozeti ve kapalı switch

- **Linear:** `DOC-526`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `GET /team/roles/` yanıtında `enforced: false` olan en az bir yetki (doğrulanmalı: apiv3'te var mı).
- **Teknik:** Denklik sınıfları: uygulanan / uygulanmayan yetki.
- **Otomasyon:** Engelli. Engel: test verisi (uygulanmayan yetki apiv3'te olmayabilir). Seçiciler: `doctorcalendar://roles/owner/permissions`; `text: "Yakında"`; `text: "Bu yetki henüz uygulanmıyor; yakında açılacak."`; `text: "Tamam"`.

**Adımlar**
1. "Sahip Yetkileri"nde "Yakında" rozetli bir yetki kartını bul.
2. Switch'ine dokun.

**Beklenen sonuç**
- 1: Kartta yetki adının yanında "Yakında"; switch Sahip'te bile kapalı.
- 2: Pencerede rozet yerine "Yakında" ve "Bu yetki henüz uygulanmıyor; yakında açılacak." yazar. Switch kapalı kalır.

### TC-DC-EKIP-007 · Kişi Yetkisi'nde "Kişiye özel istisnalar": aynı salt okunur davranış

- **Linear:** `DOC-526`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Organizasyonda Yönetici ya da Doktor rolünde bir üye.
- **Teknik:** Denklik sınıfları: rol ekranı / kişi ekranı.
- **Otomasyon:** Yazılabilir: yalnız okur; üye gerekir. Seçiciler: `doctorcalendar://roles/members/<üye-id>` ya da rol ekranında üye kartında `text: "Düzenle"`; `text: "Kişiye özel istisnalar"`; `text: "Yakında"`; `text: "Yönetici rolünün yetkileri şimdilik sabit; rol düzenleme açıldığında buradan değiştirebileceksiniz."`. testID yok.

**Adımlar**
1. Roller ve Yetkiler > "Yönetici" > bir üyenin kartında "Düzenle"ye dokun.
2. "Kişiye özel istisnalar" listesinde bir switch'e dokun.
3. "Tamam"a dokun.

**Beklenen sonuç**
- 1: "Düzenle" başlıklı Kişi Yetkisi ekranı: kişinin adı ve e-postası, "Rol" alanı, "Kişiye özel istisnalar" başlığı yanında "Yakında", yetki satırları, "Bu kişinin göreceği örnek satır".
- 2: Bilgi penceresi açılır; metin "Yönetici rolünün yetkileri şimdilik sabit; rol düzenleme açıldığında buradan değiştirebileceksiniz." Switch değişmez.
- 3: Pencere kapanır. Switch'ler pasif görünmelidir (TC-DC-EKIP-004'teki olası hata burada da geçerli).

### TC-DC-EKIP-008 · Davet formu doğrulaması: boş ad, geçersiz e-posta

- **Linear:** `DOC-527`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Klinik hesabı.
- **Teknik:** Denklik sınıfları: boş ad, boşluktan oluşan ad, "@" yok, nokta yok, geçerli biçim. Geçerli adla gönderim yapılmaz.
- **Otomasyon:** Yazılabilir: istek gitmeden biter; geçerli formda "Davet Gönder"e dokunulmaz. Seçiciler: `doctorcalendar://roles/admin`; `text: "Yönetici Ekle"`; pencere başlığı `text: "Yönetici davet et"`; alanlar `text: "Ad soyad"`, `text: "E-posta"`; `text: "Davet Gönder"`; hatalar `text: "Bu alan zorunlu"`, `text: "Geçerli bir e-posta gir"`. testID yok.

**Adımlar**
1. Roller ve Yetkiler > "Yönetici" > "Yönetici Ekle"ye dokun.
2. Alanları boş bırakıp "Davet Gönder"e dokun.
3. Ad soyad'a yalnız boşluk, E-posta'ya "test" yaz; "Davet Gönder"e dokun.
4. Ad soyad'a "Test Davet", E-posta'ya "test@ornek" yaz; "Davet Gönder"e dokun.
5. E-posta alanına bir harf ekle.
6. Pencereyi kapatıp "Yönetici Ekle"ye yeniden dokun.

**Beklenen sonuç**
- 1: Alttan "Yönetici davet et" penceresi açılır: "Ad soyad", "E-posta", "Davet Gönder".
- 2: "Ad soyad" altında "Bu alan zorunlu", "E-posta" altında "Geçerli bir e-posta gir". Davet gitmez.
- 3: İki hata da görünür (boşluk ad sayılmaz).
- 4: Yalnız E-posta altında "Geçerli bir e-posta gir" (nokta yok). Davet gitmez.
- 5: Alan değişince altındaki hata kalkar.
- 6: Form boş açılır; eski değerler ve hatalar yoktur.

### TC-DC-EKIP-009 · Yönetici daveti: e-posta no-reply@mail.medifinder.com'dan katılım bağlantısıyla gelir

- **Linear:** `DOC-527`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Test organizasyonu. Ekibin test posta kutusunda daha önce davet edilmemiş yeni bir takma ad.
- **Teknik:** Durum geçişi: form → davet oluşturuldu → üye listesinde bekleyen davet → e-posta.
- **Otomasyon:** Engelli. Engel: onay gerekli (gerçek e-posta gider); e-posta kodu (e-postanın gelişi posta kutusunda kontrol edilir). Seçiciler: `doctorcalendar://roles/admin`; `text: "Yönetici Ekle"`; `text: "Ad soyad"`, `text: "E-posta"`, `text: "Davet Gönder"`; `text: "Davet oluşturuldu"`; `text: "Davet gönderildi · bekliyor"` (Kişi Yetkisi'nde). testID yok.

**Adımlar**
1. "Yönetici" > "Yönetici Ekle"; ad ve test takma adını yaz, "Davet Gönder"e dokun.
2. Uyarıyı kapat; Yönetici üye listesine bak.
3. Yeni kişinin kartında "Düzenle"ye dokun.
4. Test posta kutusunu (gelen ve gereksiz) birkaç dakika içinde kontrol et.

**Beklenen sonuç**
- 1: Pencere kapanır; "Davet oluşturuldu" uyarısı: "{{email}} adresine katılım bağlantısı birkaç dakika içinde ulaşır. Gelmezse gereksiz klasörünü kontrol etmesini isteyin." (adres yazılan e-postadır). "Davet gönderildi" yazmaz.
- 2: Kişi Yönetici kartları arasında adı ve e-postasıyla görünür.
- 3: Kişinin altında "Davet gönderildi · bekliyor"; "Takvimi aç" ve "Sahipliği devret" görünmez.
- 4: `no-reply@mail.medifinder.com` adresinden davet e-postası gelir; içinde katılım bağlantısı vardır.

### TC-DC-EKIP-010 · Davet e-postasındaki bağlantı davet akışını açar

- **Linear:** `DOC-527`, `DOC-813`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** misafir/oturumsuz
- **Ön koşul ve test verisi:** TC-DC-EKIP-009'da gelen e-posta. Uygulama kurulu.
- **Teknik:** Durum geçişi: e-posta bağlantısı → uygulama (ya da web paneli) → davet ekranı.
- **Otomasyon:** Engelli. Engel: e-posta kodu (belirteç yalnız e-postada); gerçek cihaz (dışarıdan açılan https bağlantısı). Uygulama içi rota `doctorcalendar://invite/<token>`; e-postadaki https adresinin uygulamayı açması için `/invite` yolu AASA / Android assetlinks'e eklenmemiş (BACKEND_TODO 61). Seçiciler: `text: "Ekip daveti"`, `text: "Daveti kabul et"`. testID yok.

**Adımlar**
1. E-postadaki katılım bağlantısına telefonda dokun.
2. Bağlantının adresini not et (belirteci rapora yazma).

**Beklenen sonuç**
- 1: Kişi davet akışına yönlenir: uygulamada "Ekip daveti" ekranı ya da web panelinin davet sayfası (doğrulanmalı: hangisi). Uygulama açılmıyorsa adres https olduğu ve `/invite` yolu uygulama bağlantılarına eklenmediği içindir (bilinen açık, BACKEND_TODO 61).
- 2: Adres biçimi kaydedilir; `doctorcalendar://invite/<token>` ile uygulamada aynı davet açılabilmelidir (TC-DC-EKIP-013).

### TC-DC-EKIP-011 · E-posta gönderilemezse "Davet oluşturuldu" yerine hata

- **Linear:** `DOC-527`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Sunucunun e-posta gönderimini başarısız yapabilmesi (geliştirici ekibinden).
- **Teknik:** Hata tahmini.
- **Otomasyon:** Engelli. Engel: test verisi (gönderim hatası üretilemiyor); onay gerekli. Kabul ölçütünün bu maddesi backend'de açık: gönderim arka planda olduğu için davet anında sonuç bilinmiyor (DOC-527 yorumu, 5 Kasım).

**Adımlar**
1. Gönderim hatası açıkken bir test adresine davet gönder.

**Beklenen sonuç**
- 1: "Davet oluşturuldu" yerine hata uyarısı görünür. Bilinen açık: uygulama sunucu daveti kabul ettiği sürece her zaman "Davet oluşturuldu" gösteriyor; uyarı metni bu yüzden "gönderildi" yerine "oluşturuldu" ve gecikme notu taşıyor. Backend sonucu bildirene kadar bu adım kalır.

### TC-DC-EKIP-012 · Sunucunun reddettiği davet (zaten üye ya da davetli adres)

- **Linear:** `DOC-527`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Test organizasyonunda zaten üye olan bir test adresi; TC-DC-EKIP-009'da davet edilmiş, bekleyen bir test adresi.
- **Teknik:** Hata tahmini.
- **Otomasyon:** Engelli. Engel: onay gerekli (sunucu reddetmezse gerçek e-posta gider). Seçiciler: `doctorcalendar://roles/admin`; `text: "Yönetici Ekle"`; `text: "Davet Gönder"`; `text: "Bir sorun oluştu"`.

**Adımlar**
1. Zaten üye olan adrese Yönetici daveti gönder.
2. Bekleyen davetli adrese yeniden davet gönder.

**Beklenen sonuç**
- 1: Sunucu reddeder; neden alanla ilgiliyse "E-posta" altında, değilse "Bir sorun oluştu" uyarısında sunucunun mesajıyla görünür. Pencere açık kalır (doğrulanmalı: sunucu bu durumda hata mı veriyor).
- 2: Sunucunun yanıtına göre hata ya da "Davet oluşturuldu" (doğrulanmalı: yeniden davet yeni e-posta mı yollar).

### TC-DC-EKIP-013 · Davet bağlantısı, oturum açık: davet özeti ve kabul

- **Linear:** `DOC-813`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (üye)
- **Ön koşul ve test verisi:** İki test hesabı: davet eden organizasyonun Sahibi ve davet edilen e-postanın DC hesabı (kendi takvimi olan hekim). Davet edilen hesapla uygulamada oturum açık. Davetin belirteci e-postadan alınmış.
- **Teknik:** Durum geçişi: davet özeti → kabul → organizasyon değişir.
- **Otomasyon:** Engelli. Engel: e-posta kodu (belirteç); test hesabı (davet edilen ikinci hesap); onay gerekli (hesap başka organizasyona katılır). Seçiciler: `doctorcalendar://invite/<token>`; `text: "Ekip daveti"`, `text: "Bir organizasyona davet edildiniz."`, `text: "Organizasyon"`, `text: "Rol"`, `text: "Davet eden"`, `text: "E-posta"`, `text: "Daveti kabul et"`; sonrası `id: tab-index`. testID yok.

**Adımlar**
1. `doctorcalendar://invite/<token>` bağlantısını aç.
2. "Daveti kabul et"e dokun.
3. Ana sayfada organizasyonu kontrol et; davet edenin hesabında Yönetici üye listesine bak.

**Beklenen sonuç**
- 1: "Ekip daveti" başlığı, altında "Bir organizasyona davet edildiniz." Kartta: organizasyon adı ("Organizasyon"), rol ("Yönetici" / "Doktor"; "Rol"), davet edenin adı ("Davet eden"), davet edilen e-posta ("E-posta"). Altta "Daveti kabul et". Ad ve şifre alanları yoktur.
- 2: Düğme yükleniyor gösterir; ana sayfa açılır.
- 3: Uygulama yeni organizasyona geçmiştir (veriler yeni organizasyonun). Davet edenin listesinde kişi artık "Davet gönderildi · bekliyor" değil, aktif üyedir.

### TC-DC-EKIP-014 · Davet bağlantısı, hesabı olmayan e-posta: ad ve şifreyle hesap açarak kabul

- **Linear:** `DOC-813`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** misafir/oturumsuz
- **Ön koşul ve test verisi:** DC hesabı olmayan yeni bir test takma adına davet gönderilmiş. Uygulamada oturum kapalı.
- **Teknik:** Sınır değer analizi: şifre 7 / 8 karakter; denklik sınıfları: boş ad.
- **Otomasyon:** Engelli. Engel: e-posta kodu (belirteç); onay gerekli (yeni DC hesabı açılır). Seçiciler: `doctorcalendar://invite/<token>`; `text: "Bu e-postayla hesabınız yok. Adınızı ve bir şifre girin; hesabınız açılır ve ekibe katılırsınız."`; alanlar `text: "Ad soyad"`, `text: "Şifre (en az 8 karakter)"`; hatalar `text: "Adınızı girin"`, `text: "Şifre en az 8 karakter olmalı"`; `text: "Daveti kabul et"`. testID yok.

**Adımlar**
1. Bağlantıyı aç.
2. Ad soyad'ı sil, şifreye 7 karakter yaz; "Daveti kabul et"e dokun.
3. Ad soyad'a bir ad yaz, şifreyi 8 karaktere tamamla; "Daveti kabul et"e dokun.

**Beklenen sonuç**
- 1: Davet özeti; altında "Bu e-postayla hesabınız yok. Adınızı ve bir şifre girin; hesabınız açılır ve ekibe katılırsınız." "Ad soyad" davetteki adla dolu, "Şifre (en az 8 karakter)" boş.
- 2: "Ad soyad" altında "Adınızı girin", şifre altında "Şifre en az 8 karakter olmalı". İstek gitmez.
- 3: Hesap açılır, oturum açılır ve ana sayfa görünür. Sunucu şifreyi zayıf bulursa neden şifre alanının altında görünür.

### TC-DC-EKIP-015 · Davet bağlantısı, hesabı var ama oturum kapalı: önce giriş

- **Linear:** `DOC-813`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** misafir/oturumsuz
- **Ön koşul ve test verisi:** Davet edilen e-postanın DC hesabı var; uygulamada oturum kapalı.
- **Teknik:** Durum geçişi: oturumsuz → giriş → bağlantıyı yeniden açma.
- **Otomasyon:** Engelli. Engel: e-posta kodu (belirteç); test hesabı. Seçiciler: `doctorcalendar://invite/<token>`; `text: "Giriş yap"`; ipucu metni `text: "Daveti kabul etmek için önce .* hesabıyla giriş yapın, sonra bağlantıyı yeniden açın."`. testID yok.

**Adımlar**
1. Bağlantıyı aç.
2. "Giriş yap"a dokun; davet edilen hesapla giriş yap.
3. Bağlantıyı yeniden aç.

**Beklenen sonuç**
- 1: Davet özeti; altında "Daveti kabul etmek için önce {{email}} hesabıyla giriş yapın, sonra bağlantıyı yeniden açın." ve "Giriş yap". "Daveti kabul et" yoktur.
- 2: Giriş ekranı açılır; girişten sonra ana sayfa (davet kendiliğinden kabul edilmez).
- 3: TC-DC-EKIP-013'teki gibi "Daveti kabul et" görünür.

### TC-DC-EKIP-016 · Geçersiz ya da kullanılmış davet bağlantısı: "Davet açılamadı"

- **Linear:** `DOC-813`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** misafir/oturumsuz, hekim (sahip)
- **Ön koşul ve test verisi:** Uydurma bir belirteç (ör. `gecersiz-davet-123`). İsteğe bağlı: TC-DC-EKIP-013'te kabul edilmiş, kullanılmış bir bağlantı.
- **Teknik:** Denklik sınıfları: var olmayan belirteç, kullanılmış belirteç; oturum açık ve kapalı.
- **Otomasyon:** Yazılabilir: uydurma belirteçle, yalnız okur; oturum açık ve kapalı. Seçiciler: `doctorcalendar://invite/gecersiz-davet-123`; `text: "Davet açılamadı"`; `text: "Uygulamaya dön"`; sonrası `id: tab-index` (oturum açıkken). testID yok. Kullanılmış bağlantı adımı Engelli (e-posta kodu).

**Adımlar**
1. Oturum açıkken `doctorcalendar://invite/gecersiz-davet-123` bağlantısını aç.
2. "Uygulamaya dön"e dokun.
3. Oturum kapalıyken aynı bağlantıyı aç; "Uygulamaya dön"e dokun.
4. Kabul edilmiş bir davetin bağlantısını yeniden aç.

**Beklenen sonuç**
- 1: Başlık "Davet açılamadı", altında sunucunun hata mesajı (doğrulanmalı: metin). Davet kartı ve kabul düğmesi yoktur; "Uygulamaya dön" vardır.
- 2: Ana sayfa açılır.
- 3: Aynı ekran; "Uygulamaya dön" giriş ekranına götürür.
- 4: "Davet açılamadı" ve sunucunun nedeni (doğrulanmalı: kullanılmış davet hata mı döner, yoksa özet mi gösterilir).

### TC-DC-EKIP-017 · "Sahipliği devret": kimde görünür, onay penceresi ve "Vazgeç"

- **Linear:** `DOC-813`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Test organizasyonu: Sahip hesabı, aktif bir Yönetici ya da Doktor üye, bekleyen (davetli) bir üye.
- **Teknik:** Karar tablosu: aktif üye / davetli üye / kendisi / Sahip satırı × düğme görünür mü.
- **Otomasyon:** Engelli. Engel: test verisi (aktif ve davetli üyesi olan test organizasyonu); "Vazgeç"e kadar yazmaz. Seçiciler: `doctorcalendar://roles/members/<üye-id>`; `text: "Sahipliği devret"`; pencere `text: "Sahiplik .* kişisine devredilsin mi\\?"`; `text: "Vazgeç"`. testID yok.

**Adımlar**
1. Aktif bir üyenin Kişi Yetkisi ekranını aç.
2. Davetli (bekleyen) üyenin ekranını aç.
3. Sahip rolündeki kendi kaydını aç ("Sahip" > kendi kartı > "Düzenle").
4. Aktif üyenin ekranında "Sahipliği devret"e dokun; pencereyi oku.
5. "Vazgeç"e dokun.

**Beklenen sonuç**
- 1: "Sahipliği devret" düğmesi görünür.
- 2: Düğme görünmez; kişinin altında "Davet gönderildi · bekliyor".
- 3: Düğme görünmez; "Rol" alanı değiştirilemez, "Ekipten çıkar" yoktur.
- 4: Başlık "Sahiplik {{name}} kişisine devredilsin mi?" (üyenin adıyla). Mesaj: "{{name}} Sahip olur, siz Yönetici olursunuz. Bu işlemi yalnız yeni Sahip geri alabilir." (üyenin adıyla). Düğmeler "Vazgeç" ve kırmızı "Sahipliği devret". Olası hata: mesaj adsız çağrılıyor; "{{name}}" olduğu gibi ya da boş görünebilir (`src/app/(app)/roles/members/[id].tsx:106`).
- 5: Pencere kapanır; hiçbir şey değişmez.

### TC-DC-EKIP-018 · Sahipliği devretme: üye Sahip, devreden Yönetici olur

- **Linear:** `DOC-813`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Yalnız bu iş için açılmış test organizasyonu; iki test hesabı (Sahip A, aktif üye B). Geri almak için B ile giriş gerekir.
- **Teknik:** Durum geçişi: A Sahip → B Sahip, A Yönetici → (geri alma) A Sahip.
- **Otomasyon:** Engelli. Engel: onay gerekli (geri alınması zor); test hesabı (ikinci hesap). Seçiciler: `doctorcalendar://roles/members/<B-id>`; `text: "Sahipliği devret"` (iki kez: düğme ve pencere); sonra `doctorcalendar://roles/owner`. testID yok.

**Adımlar**
1. A ile: B'nin ekranında "Sahipliği devret" > penceredeki "Sahipliği devret".
2. Roller ve Yetkiler'de "Sahip" ve "Yönetici" rollerini aç.
3. Roller ve Yetkiler'in en altına bak; bir üyenin ekranını aç.
4. B ile giriş yap; A'ya sahipliği geri devret.

**Beklenen sonuç**
- 1: Önceki ekrana dönülür.
- 2: "Sahip" rolünde B, "Yönetici" rolünde A görünür.
- 3: A artık Sahip değil: "MediFinder kliniği" kartı ve üyelerde "Sahipliği devret" görünmez.
- 4: A yeniden Sahip olur. Sunucu reddederse "Bir sorun oluştu" ve sunucunun mesajı.

### TC-DC-EKIP-019 · Sahip olmayan kişi devri ve klinik kartını görmez

- **Linear:** `DOC-813`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** klinik yöneticisi, hekim (üye)
- **Ön koşul ve test verisi:** Aynı organizasyonda Yönetici rolünde (kendi takvimi olan) ve Doktor rolünde test hesapları.
- **Teknik:** Karar tablosu: rol (Sahip / Yönetici / Doktor) × "Sahipliği devret", "MediFinder kliniği" kartı.
- **Otomasyon:** Engelli. Engel: test hesabı (Yönetici ve Doktor rolünde hesaplar). Yalnız okur. Seçiciler: `id: more-roles`; `assertNotVisible text: "MediFinder kliniği"`; üye ekranında `assertNotVisible text: "Sahipliği devret"`. testID yok.

**Adımlar**
1. Yönetici hesabıyla Roller ve Yetkiler'i aç; en alta in.
2. Aktif bir Doktor üyenin ekranını aç.
3. Doktor hesabıyla Daha Fazla'yı ve Roller ve Yetkiler'i aç.

**Beklenen sonuç**
- 1: "MediFinder kliniği" kartı yoktur.
- 2: "Sahipliği devret" yoktur.
- 3: Doktor rolünde Roller ekranı açılırsa aynı şekilde devir ve klinik kartı yoktur; sunucunun reddettiği işlemler (rol değiştirme, çıkarma) sunucunun nedeniyle uyarı verir (doğrulanmalı: Doktor rolü bu ekranı görmeli mi).

### TC-DC-EKIP-020 · Takvimi olmayan üyede "Takvimi aç"

- **Linear:** `DOC-813`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Test organizasyonunda takvimi olmayan aktif bir üye (ör. MediFinder kliniğinden gelen, `has_calendar: false`); takvimi olan bir üye; davetli bir üye.
- **Teknik:** Karar tablosu: aktif + takvimsiz / aktif + takvimli / davetli; durum geçişi: takvimsiz → takvimli.
- **Otomasyon:** Engelli. Engel: test verisi (takvimsiz aktif üye); yazar (üyeye kalıcı takvim açılır). Seçiciler: `doctorcalendar://roles/members/<üye-id>`; `text: "Bu üyenin takvimi yok; randevu alabilmesi için takvim açın."`; `text: "Takvimi aç"`; `text: ".* için takvim açıldı."`. testID yok.

**Adımlar**
1. Takvimsiz aktif üyenin ekranını aç.
2. "Takvimi aç"a dokun; uyarıyı kapat.
3. Takvimi olan üyenin ve davetli üyenin ekranını aç.

**Beklenen sonuç**
- 1: Kişi kartının altında "Bu üyenin takvimi yok; randevu alabilmesi için takvim açın." ve "Takvimi aç".
- 2: "{{name}} için takvim açıldı." uyarısı (üyenin adıyla). Ekran yenilenince açıklama ve "Takvimi aç" kaybolur; üye takvim ve randevu ekranlarındaki hekim seçimlerinde görünür (doğrulanmalı). Ana sayfadaki kurulum kartı da yenilenir.
- 3: İkisinde de "Takvimi aç" yoktur.

### TC-DC-EKIP-021 · Organizasyonu MediFinder kliniğine bağlama

- **Linear:** `DOC-813`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Test organizasyonunun Sahibi; hesabı MediFinder'da şubenin test kliniğinin yöneticisi. Organizasyon henüz bağlı değil (hiçbir üyede MF rolü yok).
- **Teknik:** Durum geçişi: bağlı değil → bağlı.
- **Otomasyon:** Engelli. Engel: onay gerekli (MF kliniğinin ekibi DC'ye taşınır); test verisi (MF'e bağlı test kliniği, BACKEND_TODO 64). Seçiciler: `doctorcalendar://roles`; `scrollUntilVisible text: "MediFinder kliniği"`; `text: "MediFinder kliniğine bağla"`; `text: "Klinik bağlandı"`; `text: "Bağı kaldır"`. testID yok.

**Adımlar**
1. Roller ve Yetkiler'in en altındaki "MediFinder kliniği" kartını oku.
2. "MediFinder kliniğine bağla"ya dokun.
3. Uyarıyı kapat; rol listelerine ve kartlara bak.

**Beklenen sonuç**
- 1: "MediFinder kliniği" başlığı, altında "Organizasyonu şubenin MediFinder kliniğine bağlayın; kliniğin ekibi buraya gelir (yöneticiler Yönetici, hekimler Doktor olur). Takvimleri ayrıca açarsınız." ve mor "MediFinder kliniğine bağla".
- 2: Düğme yükleniyor gösterir; "Klinik bağlandı" uyarısı: "{{added}} kişi eklendi, {{updated}} kişi güncellendi, {{suspended}} kişi askıya alındı." (sayılarla).
- 3: Kliniğin yöneticileri Yönetici, hekimleri Doktor rolünde, takvimsiz görünür (TC-DC-EKIP-020, 024). Kart "Organizasyon MediFinder kliniğine bağlı. Bağı kaldırırsanız ekip kalır, MediFinder'daki değişiklikler artık yansımaz." ve çerçeveli "Bağı kaldır" olur.

### TC-DC-EKIP-022 · MediFinder bağını kaldırma

- **Linear:** `DOC-813`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** TC-DC-EKIP-021'de bağlanmış test organizasyonu.
- **Teknik:** Durum geçişi: bağlı → onay → bağlı değil.
- **Otomasyon:** Engelli. Engel: onay gerekli; test verisi (BACKEND_TODO 64). Seçiciler: `doctorcalendar://roles`; `text: "Bağı kaldır"`; pencere `text: "MediFinder bağı kaldırılsın mı?"`; `text: "Vazgeç"`. testID yok.

**Adımlar**
1. Karttaki "Bağı kaldır"a dokun.
2. "Vazgeç"e dokun.
3. Yeniden "Bağı kaldır" > penceredeki kırmızı "Bağı kaldır".
4. Rol listelerine ve karta bak.

**Beklenen sonuç**
- 1: Pencere: "MediFinder bağı kaldırılsın mı?" ve "Ekip olduğu gibi kalır; MediFinder'daki değişiklikler artık yansımaz." Düğmeler "Vazgeç" ve "Bağı kaldır".
- 2: Pencere kapanır; bağ durur.
- 3: Bağ kaldırılır.
- 4: Ekip olduğu gibi kalır. Kart yeniden "MediFinder kliniğine bağla" ve bağlanma açıklamasını gösterir. Olası hata (doğrulanmalı): kart bağ durumunu sunucudan değil, üyelerden birinde MF rolü olup olmamasından çıkarıyor; sunucu bağ kalktıktan sonra üyelerin MF rolünü silmezse kart "bağlı" ve "Bağı kaldır" olarak kalır (`src/app/(app)/roles/index.tsx:84`, BACKEND_TODO 62).

### TC-DC-EKIP-023 · Bağlama reddedilince sunucunun nedeni görünür

- **Linear:** `DOC-813`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Sahibi MediFinder'da bir kliniğin yöneticisi olmayan (ya da MF hesabına bağlı olmayan) test organizasyonu.
- **Teknik:** Hata tahmini.
- **Otomasyon:** Engelli. Engel: onay gerekli (sunucu reddetmezse gerçek bir kliniğin ekibi gelir); test verisi. Seçiciler: `doctorcalendar://roles`; `text: "MediFinder kliniğine bağla"`; `text: "Bir sorun oluştu"`.

**Adımlar**
1. "MediFinder kliniğine bağla"ya dokun.

**Beklenen sonuç**
- 1: "Bir sorun oluştu" uyarısı, altında sunucunun nedeni (ör. MF klinik yöneticisi değil; doğrulanmalı: metin). Kart değişmez; ekip değişmez.

### TC-DC-EKIP-024 · MediFinder'dan gelen üyede "MediFinder rolü"

- **Linear:** `DOC-813`
- **Durum:** Taslak (koddan, 2026-11-13, `e12b821`): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip), klinik yöneticisi
- **Ön koşul ve test verisi:** MediFinder kliniğine bağlı test organizasyonu: MF'te yönetici olan ve hekim olan birer üye; DC'de davetle eklenmiş bir üye.
- **Teknik:** Denklik sınıfları: MF yöneticisi / MF hekimi / DC'de eklenen üye.
- **Otomasyon:** Engelli. Engel: test verisi (MF'e bağlı test organizasyonu yok, BACKEND_TODO 64). Yalnız okur. Seçiciler: `doctorcalendar://roles/admin`, `doctorcalendar://roles/doctor`; `text: "MediFinder rolü: Yönetici"`, `text: "MediFinder rolü: Hekim"`; `doctorcalendar://roles/members/<üye-id>`. testID yok.

**Adımlar**
1. "Yönetici" rolünü aç; MF'ten gelen yöneticinin kartına bak.
2. "Doktor" rolünü aç; MF'ten gelen hekimin ve DC'de eklenen üyenin kartlarına bak.
3. MF hekiminin kartında "Düzenle"ye dokun.

**Beklenen sonuç**
- 1: Kartta ad ve e-postanın altında "MediFinder rolü: Yönetici".
- 2: MF hekiminde "MediFinder rolü: Hekim"; DC'de eklenen üyede bu satır yoktur. MF'in bilinmeyen bir rol değeri gelirse ham değer yazılır ("MediFinder rolü: <değer>").
- 3: Kişi Yetkisi ekranında da adın altında "MediFinder rolü: Hekim" görünür.
