# Ana sayfa ve Raporlar

Kimlik öneki: `TC-DC-ANASAYFA` (Ana Sayfa ve kurulum kartı) ve `TC-DC-RAPOR` (Raporlar › Gelmeme). Ana Sayfa'daki MediFinder kutusu (DOC-816), Ana Sayfa'daki "Yaklaşan takipler" kartı (DOC-812), "Takvim · İlk kullanım" ekranındaki kurulum adımlarının ipucu (DOC-584) ve Raporlar'daki gelmeme raporu (DOC-883). Okuma kuralları: `/Users/ayca/Desktop/ayca-test-automation/docs/test-cases/README.md` (biçim oradan alındı).

Senaryolar dc-mobile `origin/dev` `e12b821` (12 Kasım 2026) kodundan yazıldı. Tırnak içindeki metinler `src/i18n/locales/tr.json`'dan; davranışlar `src/app/(app)/(tabs)/index.tsx`, `src/features/home/`, `src/features/settings/recall.ts` (`useUpcomingFollowUps`), `src/app/(app)/first-use.tsx`, `src/app/(app)/(tabs)/calendar.tsx`, `src/app/(app)/reports.tsx`, `src/features/reports/` (`sections/no-show-card.tsx`, `model.ts`, `queries.ts`) ve `src/components/domain/dashboard/no-show-heatmap.tsx` kodundan alındı. Geliştiricinin Maestro akışı: `.maestro/flows/reports-no-show.yaml`.

## Güvenlik kuralı

- Bu dosyadaki senaryolar çoğunlukla yalnız okur. Yazan adımlar (hizmete ücret girmek, takip eklemek ya da kapatmak) yalnız ekibin test hesabında ve ekibin kendi numarasıyla açılmış test hastasında yapılır.
- Gerçek hastası olan bir hesapta takip eklenmez ve kapatılmaz: takip gününde hastaya gerçek SMS, e-posta ya da WhatsApp gider.
- "CSV İndir" bu dosyanın kapsamında değil; dışa aktarılan dosya hasta verisi içerir, paylaşılmaz.
- MediFinder'a bağlı bir hesapla çalışırken MediFinder profilinde hiçbir şey değiştirilmez (hastalara görünür).

## Senaryo listesi

| Kimlik | Başlık | Linear | Öncelik | Otomasyon |
|---|---|---|---|---|
| TC-DC-ANASAYFA-001 | MediFinder'a bağlı hesapta "MediFinder · Bugün gelen" kutusu | DOC-816 | P1 | engelli |
| TC-DC-ANASAYFA-002 | MediFinder'a bağlı olmayan hesapta MediFinder kutusu yok | DOC-816 | P1 | yazılabilir |
| TC-DC-ANASAYFA-003 | "Yaklaşan takipler" kartı: satırlar, rozetler, en çok üç satır | DOC-812 | P1 | engelli |
| TC-DC-ANASAYFA-004 | "Yaklaşan takipler" satırına dokunma: randevu ya da Geri Çağırma | DOC-812 | P2 | engelli |
| TC-DC-ANASAYFA-005 | Takip yokken "Yaklaşan takipler" kartı görünmez | DOC-812 | P2 | yazılabilir |
| TC-DC-ANASAYFA-006 | Eklenen ve kapatılan takip Ana Sayfa'ya yansır | DOC-812 | P2 | yazılabilir |
| TC-DC-ANASAYFA-007 | Kurulum kartı: yalnız ücretsiz yerleşik hizmeti olan hesapta "Hizmet tanımla" ipucu | DOC-584 | P1 | engelli |
| TC-DC-ANASAYFA-008 | Kurulum kartı: tamamlanan ve ipucusuz adımlar, adıma dokunma | DOC-584 | P2 | yazılabilir |
| TC-DC-ANASAYFA-009 | Hizmete ücret girilince ipucu kalkar, adım "Tamamlandı" olur | DOC-584 | P2 | engelli |
| TC-DC-ANASAYFA-010 | Takvim'deki "Kuruluma devam et" ve "Kurulumu daha sonra tamamla" | DOC-584 | P2 | yazılabilir |
| TC-DC-RAPOR-001 | Gelmeme bölümü: haftalık oran, ısı haritası, riskli hastalar | DOC-883 | P1 | kısmen |
| TC-DC-RAPOR-002 | Isı haritası hücreleri: gün, saat, oran ve randevu sayısı | DOC-883 | P2 | yazılabilir |
| TC-DC-RAPOR-003 | Riskli hastaya dokununca hasta profili açılır | DOC-883 | P1 | yazılabilir |
| TC-DC-RAPOR-004 | Gelmeme raporu dönem seçimine uyar (30 gün / 3 ay / 6 ay) | DOC-883 | P1 | yazılabilir |
| TC-DC-RAPOR-005 | Boş durumlar: veri olmayan dönem, riskli hastası olmayan dönem | DOC-883 | P2 | yazılabilir |
| TC-DC-RAPOR-006 | Bağlantı yokken gelmeme kartlarında hata ve "Tekrar dene" | DOC-883 | P2 | elle kalır |
| TC-DC-RAPOR-007 | Gelmeme raporu ödeme duvarı olmadan herkese açık (üye hekim) | DOC-883 | P2 | engelli |

**Ortak ön koşullar**
- Paket: Google Play'deki 1.0.2 (21), Android emülatöründe. API `apiv3.doctorcalendar.com` (test sunucusu). Bir hekim hesabıyla giriş yapılmış.
- Test hesapları: `dolu` (verili, yazmaya uygun, MediFinder'a bağlı değil) ve `bos` (boş, yalnız okunur). Şifreler senaryoya yazılmaz.
- Seçiciler `e12b821`'deki `testID`'lerdir; Play paketinin bu `testID`'leri taşıyıp taşımadığı (doğrulanmalı). Ana Sayfa (`src/app/(app)/(tabs)/index.tsx`) ve "Takvim · İlk kullanım" ekranında `testID` yok; bu ekranlarda Maestro metinle seçer.
- `doctorcalendar://dev-login?account=…` bağlantısı ve geliştiricinin `.maestro/subflows/login.yaml` akışı yalnız geliştirme (`__DEV__`) paketinde çalışır (`src/app/dev-login.tsx`); Play paketinde Ana Sayfa'ya döner. Play paketinde otomasyon, giriş ekranında "E-posta ile giriş yap" arayüzünden metinle giriş yapar.
- Sekmeler: `id: tab-index` (Ana Sayfa), `id: tab-calendar`, `id: tab-appointments`, `id: tab-more`. Raporlar: Daha Fazla › "Raporlar" (`id: more-reports`) ya da `doctorcalendar://reports`.

### TC-DC-ANASAYFA-001 · MediFinder'a bağlı hesapta "MediFinder · Bugün gelen" kutusu

- **Linear:** `DOC-816`
- **Durum:** Taslak (koddan, 2026-11-13, e12b821): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Hesabı MediFinder'a bağlı bir DC test hesabı. Bugün MediFinder'dan alınmış en az bir randevu (sayıyı bilmek için web panelinde ya da Randevular'da kaynağı MediFinder olan bugünkü randevuları say).
- **Teknik:** Karar tablosu (MF'e bağlı × kutu görünür); ekran denetimi.
- **Otomasyon:** Engelli. Engel: test hesabı (MediFinder'a bağlı DC test hesabı yok; `dolu` bağlı değil, BACKEND_TODO madde 64). Seçiciler: `id: tab-index`; kutuda `testID` yok, `text: "MediFinder"` ve `text: "Bugün gelen"`; dokununca `id: tab-appointments` sekmesi seçili olmalı.

**Adımlar**
1. Uygulamayı aç; Ana Sayfa'da üstteki sayaç kutularına bak.
2. MediFinder kutusundaki sayıyı bugünkü MediFinder randevularının sayısıyla karşılaştır.
3. MediFinder kutusuna dokun.

**Beklenen sonuç**
- 1: "Randevu · Bugün" ve "Bekleyen · Onay" kutularının altında ikinci satırda mavi bir kutu var: başlığı "MediFinder", altında "Bugün gelen".
- 2: Sayı bugün MediFinder'dan gelen randevu sayısına eşit. Hiç yoksa kutu yine görünür ve "0" yazar.
- 3: Randevular sekmesi açılır.

### TC-DC-ANASAYFA-002 · MediFinder'a bağlı olmayan hesapta MediFinder kutusu yok

- **Linear:** `DOC-816`
- **Durum:** Taslak (koddan, 2026-11-13, e12b821): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `dolu` (MediFinder'a bağlı değil) ile giriş yapılmış.
- **Teknik:** Karar tablosu (MF'e bağlı değil × kutu gizli).
- **Otomasyon:** Yazılabilir: `dolu` ile; yalnız okur. Seçiciler: `id: tab-index`, `assertVisible: text: "Bekleyen"`, `assertNotVisible: text: "Bugün gelen"`.

**Adımlar**
1. Ana Sayfa'yı aç; sayaç kutularına bak.
2. Sayfayı aşağı çekip yenile; yeniden bak.

**Beklenen sonuç**
- 1: Yalnız "Randevu · Bugün" ve "Bekleyen · Onay" kutuları var. "MediFinder · Bugün gelen" kutusu yok; yerinde boşluk kalmaz.
- 2: Kutu yenilemeden sonra da görünmez.

### TC-DC-ANASAYFA-003 · "Yaklaşan takipler" kartı: satırlar, rozetler, en çok üç satır

- **Linear:** `DOC-812`
- **Durum:** Taslak (koddan, 2026-11-13, e12b821): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Hesapta yaklaşan en az dört takip: en az bir kontrol randevusu ve en az bir geri çağırma takibi; biri bugün. Takip TC-DC-GERICAGIRMA-006 ile, ekibin numarasıyla açılmış test hastasına eklenebilir.
- **Teknik:** Ekran denetimi; sınır değer (gün sayısı 0 / 1 / birkaç).
- **Otomasyon:** Engelli. Engel: test verisi (`dolu`'da yaklaşan takip olup olmadığı bilinmiyor; kartta ve satırlarda `testID` yok). Seçiciler: `text: "Yaklaşan takipler"`, satırlar hasta adıyla.

**Adımlar**
1. Ana Sayfa'yı aç ve "Yaklaşan takipler" kartına kadar kaydır.
2. Bir satırın yazılarına ve rozetine bak.
3. Bugünkü takibin rozetine bak.
4. Satır sayısını say.

**Beklenen sonuç**
- 1: Hafta kartının ve sıradaki randevu kartının altında "Yaklaşan takipler" başlıklı bir kart var. Yüklenirken iki iskelet satır görünür.
- 2: Satır başlığı hastanın adı; altında "takip başlığı · gün ay" (ör. "6 aylık kontrol · 20 Kasım") yazar. Sağdaki rozet "{{count}} gün" (ör. "5 gün"). Geri çağırma takibinin rozeti mor, kontrol randevusununki mavidir.
- 3: Günü bugün olan (ya da geçmiş) takibin rozetinde "Bugün" yazar.
- 4: Kartta en çok üç satır görünür; "tümünü gör" bağlantısı yoktur (doğrulanmalı: Linear daha fazlası için bir yol istemiyor).

### TC-DC-ANASAYFA-004 · "Yaklaşan takipler" satırına dokunma: randevu ya da Geri Çağırma

- **Linear:** `DOC-812`
- **Durum:** Taslak (koddan, 2026-11-13, e12b821): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** TC-DC-ANASAYFA-003'teki veri: kartta bir kontrol randevusu ve bir geri çağırma takibi.
- **Teknik:** Durum geçişi: Ana Sayfa → hedef ekran → Ana Sayfa.
- **Otomasyon:** Engelli. Engel: test verisi. Seçiciler: satır hasta adıyla; randevu detayı `id: appointment-detail-screen`; Geri Çağırma `id: recall-screen`.

**Adımlar**
1. Kontrol randevusu satırına (mavi rozet) dokun.
2. Geri dön. Geri çağırma satırına (mor rozet) dokun.
3. Geri dön.

**Beklenen sonuç**
- 1: O randevunun "Randevu Detayı" ekranı açılır.
- 2: Ayarlar › "Geri Çağırma (Recall)" ekranı açılır; takip "Zamanı gelen takipler" kartında listelenir (günü 30 günden yakınsa).
- 3: Ana Sayfa'ya dönülür; kart yerinde.

### TC-DC-ANASAYFA-005 · Takip yokken "Yaklaşan takipler" kartı görünmez

- **Linear:** `DOC-812`
- **Durum:** Taslak (koddan, 2026-11-13, e12b821): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `bos` (takibi ve randevusu olmayan hesap).
- **Teknik:** Denklik sınıfları: boş liste.
- **Otomasyon:** Yazılabilir: `bos` ile; yalnız okur. Seçiciler: `id: tab-index`, `assertNotVisible: text: "Yaklaşan takipler"`.

**Adımlar**
1. Ana Sayfa'yı aç; sayfanın sonuna kadar kaydır.

**Beklenen sonuç**
- 1: Yükleme bittikten sonra "Yaklaşan takipler" kartı hiç görünmez; boş kart ya da "takip yok" yazısı da yok. "Yapılacaklar" ve "Notlar" kartları yerinde.

### TC-DC-ANASAYFA-006 · Eklenen ve kapatılan takip Ana Sayfa'ya yansır

- **Linear:** `DOC-812`
- **Durum:** Taslak (koddan, 2026-11-13, e12b821): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `dolu` hesabında ekibin numarasıyla açılmış bir test hastası. Kapatılacak takip bu testte eklenir; başka takip kapatılmaz.
- **Teknik:** Durum geçişi: takip yok → planlandı → kapatıldı.
- **Otomasyon:** Yazılabilir: `dolu` ile, yalnız test hastasında; takip testin sonunda kapatılır. Seçiciler: `doctorcalendar://patients/<id>`, `id: patient-profile-follow-up`, `id: follow-up-delay`, `id: follow-up-unit-option-day`, `id: follow-up-footer-primary`, `text: "OK|Tamam"`, `id: tab-index`, `doctorcalendar://settings/recall`, `id: recall-follow-up-<id>-close`. Benzer akış: `.maestro/flows/follow-up-new.yaml`.

**Adımlar**
1. Test hastasının profilinden "Takip ekle"yi aç; "Süre" 3, birim "Gün", başlık "QA ana sayfa" gir; "Kaydet"e dokun.
2. Ana Sayfa'ya geç ve "Yaklaşan takipler" kartına bak.
3. Ayarlar › "Geri Çağırma (Recall)"de bu takipte "Takibi kapat"a, açılan soruda "Takibi kapat"a dokun.
4. Ana Sayfa'ya dön.

**Beklenen sonuç**
- 1: "Takip eklendi" uyarısı çıkar; profile dönülür.
- 2: Kartta test hastasının satırı var: "QA ana sayfa · <3 gün sonrası>", mor rozette "3 gün". Ekranı yenilemeye gerek kalmaz.
- 3: Takip "Zamanı gelen takipler" listesinden kalkar.
- 4: Satır Ana Sayfa'dan da kalkar; başka takip yoksa kart kaybolur.

### TC-DC-ANASAYFA-007 · Kurulum kartı: yalnız ücretsiz yerleşik hizmeti olan hesapta "Hizmet tanımla" ipucu

- **Linear:** `DOC-584`
- **Durum:** Taslak (koddan, 2026-11-13, e12b821): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Kurulumu bitmemiş bir hesap: hizmetlerinin hepsi MediFinder'dan aktarılmış ücretsiz yerleşik hizmet (ücreti girilmemiş), kendi eklediği hizmet yok. Seçili günde randevu yok.
- **Teknik:** Karar tablosu (adım tamamlanmadı × `hint` var).
- **Otomasyon:** Engelli. Engel: test hesabı (kurulumu bitmemiş, yalnız ücretsiz yerleşik hizmeti olan hesap). Seçiciler: `id: tab-calendar`, `id: calendar-empty-setup` ya da `doctorcalendar://first-use`; "Takvim · İlk kullanım" ekranında `testID` yok, `text: "Kuruluma devam et"`, `text: "Hizmet tanımla"` (adım adı sunucudan gelir).

**Adımlar**
1. Takvim sekmesini aç; randevusuz bir günde "Kuruluma devam et"e dokun.
2. "Kuruluma devam et" kartındaki adımlara bak.
3. "Hizmet tanımla" adımının alt satırını oku.

**Beklenen sonuç**
- 1: "Takvim · İlk kullanım" ekranı açılır: üstte "İlk randevunu oluştur" kartı, altında "Kuruluma devam et" kartı ve "Hastaların senden randevu alabilmesi için kurulumu tamamla." yazısı.
- 2: "{{done}}/{{total}} tamamlandı · %{{percent}}" satırı (ör. "1/4 tamamlandı · %25"), ilerleme çubuğu ve dört adım görünür.
- 3: "Hizmet tanımla" adımının altında "Bekliyor" yerine sunucunun ipucu yazar: "Bir hizmetin ücretini girin ya da kendi hizmetinizi ekleyin." (doğrulanmalı: metin sunucudan gelir, Linear'daki örnek bu).

### TC-DC-ANASAYFA-008 · Kurulum kartı: tamamlanan ve ipucusuz adımlar, adıma dokunma

- **Linear:** `DOC-584`
- **Durum:** Taslak (koddan, 2026-11-13, e12b821): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Kurulumu bitmemiş bir hesap; en az bir adım tamamlanmış, en az biri tamamlanmamış.
- **Teknik:** Denklik sınıfları: tamamlandı / tamamlanmadı ipuçlu / tamamlanmadı ipucusuz.
- **Otomasyon:** Yazılabilir: kurulumu bitmemiş bir test hesabıyla (`bos` olabilir, doğrulanmalı); yalnız okur. Seçiciler: `doctorcalendar://first-use`, adımlar metinle.

**Adımlar**
1. "Takvim · İlk kullanım" ekranını aç.
2. Tamamlanmış bir adımın alt satırına bak ve adıma dokun.
3. İpucu olmayan, tamamlanmamış bir adımın alt satırına bak.
4. Tamamlanmamış bir adıma dokun (ör. "Müsaitlik").

**Beklenen sonuç**
- 1: Adımlar listelenir.
- 2: Alt satır yeşil "Tamamlandı". Dokununca hiçbir şey olmaz.
- 3: Alt satır gri "Bekliyor".
- 4: Adımın ekranı açılır: profil adımı Profil, hizmet adımı Hizmetler, müsaitlik adımı Müsaitlik, ilk randevu adımı Randevu Oluştur.

### TC-DC-ANASAYFA-009 · Hizmete ücret girilince ipucu kalkar, adım "Tamamlandı" olur

- **Linear:** `DOC-584`
- **Durum:** Taslak (koddan, 2026-11-13, e12b821): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** TC-DC-ANASAYFA-007'deki hesap. Bu test hesabın hizmetine ücret yazar; MediFinder'a bağlıysa ücret hastalara görünebilir.
- **Teknik:** Durum geçişi: ipuçlu bekliyor → tamamlandı.
- **Otomasyon:** Engelli. Engel: test hesabı; onay gerekli (hizmet ücreti MediFinder profilinde hastalara görünebilir).

**Adımlar**
1. "Takvim · İlk kullanım"da "Hizmet tanımla" adımına dokun.
2. Bir hizmetin ücretini gir ve kaydet.
3. Geri dönüp "Takvim · İlk kullanım" ekranına bak.

**Beklenen sonuç**
- 1: Hizmetler ekranı açılır.
- 2: Hizmet kaydedilir.
- 3: "Hizmet tanımla" adımının altında "Tamamlandı" yazar; ipucu kalkar. Sayaç bir artar (ör. "2/4 tamamlandı · %50").

### TC-DC-ANASAYFA-010 · Takvim'deki "Kuruluma devam et" ve "Kurulumu daha sonra tamamla"

- **Linear:** `DOC-584`
- **Durum:** Taslak (koddan, 2026-11-13, e12b821): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** Kurulumu bitmemiş hesap; Takvim'de randevusuz bir gün seçili.
- **Teknik:** Durum geçişi: kurulum çağrısı görünür → ertelendi.
- **Otomasyon:** Yazılabilir: kurulumu bitmemiş test hesabıyla; yalnız cihazda bir tercih yazar. Seçiciler: `id: tab-calendar`, `id: calendar-day-state-empty`, `id: calendar-empty-setup`, `text: "Kurulumu daha sonra tamamla"`, `id: calendar-empty-create`.

**Adımlar**
1. Takvim'de randevusuz bir gün seç.
2. "Kuruluma devam et"e dokun; açılan ekranda "Kurulumu daha sonra tamamla"ya dokun.
3. Takvim'de aynı boş güne bak.

**Beklenen sonuç**
- 1: Boş gün kartında "Kuruluma devam et" düğmesi var.
- 2: "Takvim · İlk kullanım" açılır; düğmeyle Takvim'e geri dönülür.
- 3: Boş gün kartında artık "Kuruluma devam et" yerine "Randevu Oluştur" düğmesi var. Uygulamanın verisi silinmedikçe bu tercih kalır (doğrulanmalı: kodda "kontrol listesi değişene kadar" diye not var).

### TC-DC-RAPOR-001 · Gelmeme bölümü: haftalık oran, ısı haritası, riskli hastalar

- **Linear:** `DOC-883`
- **Durum:** Taslak (koddan, 2026-11-13, e12b821): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `dolu` hesabı; son 3 ayda "Gelmedi" işaretli randevuları olan, en az bir hastası birden çok kez gelmemiş.
- **Teknik:** Ekran denetimi.
- **Otomasyon:** Kısmen: `.maestro/flows/reports-no-show.yaml` (1 ve 2'de üç kartın görünmesi; geliştirme paketinde, `dolu` ile). Kalanı yazılabilir. Seçiciler: `id: tab-more`, `id: more-reports`, `id: reports-no-show-trend`, `id: reports-no-show-trend-chart`, `id: reports-no-show-heatmap`, `id: reports-no-show-heatmap-grid`, `id: reports-no-show-at-risk`, `id: reports-no-show-at-risk-<hastaId>`.

**Adımlar**
1. Daha Fazla › "Raporlar"ı aç. "Günlere göre randevu" kartının altına kaydır.
2. Üç kartın başlıklarını ve açıklamalarını oku.
3. "Haftalık gelmeme oranı" grafiğindeki sütunları say ve etiketlerine bak.
4. "Riskli hastalar" kartındaki bir satıra bak.

**Beklenen sonuç**
- 1: "Gün ve saate göre gelmeme" ve "Riskli hastalar" kartları "Günlere göre randevu" kartının altında, "Doktor performansı" kartının üstünde.
- 2: "Haftalık gelmeme oranı" ("Dönemin son 8 haftası, yüzde olarak."), "Gün ve saate göre gelmeme" ("Koyu hücre, o gün ve saatte gelmeyenlerin oranının yüksek olduğunu gösterir."), "Riskli hastalar".
- 3: En çok 8 sütun; etiketler haftanın başlangıç günü ("gün.ay", ör. "3.11"); değerler yüzde (tam sayı).
- 4: Satırda hastanın adı, kırmızı rozette "{{count}} kez gelmedi" (ör. "3 kez gelmedi"); altında sıradaki randevusu varsa "Sıradaki randevu: {{date}}", yoksa telefonu.

### TC-DC-RAPOR-002 · Isı haritası hücreleri: gün, saat, oran ve randevu sayısı

- **Linear:** `DOC-883`
- **Durum:** Taslak (koddan, 2026-11-13, e12b821): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** TC-DC-RAPOR-001'deki hesap. Karşılaştırma için web panelinde ya da API'de (`/reports/no-show/`) aynı dönemin değerleri.
- **Teknik:** Ekran denetimi; erişilebilirlik etiketiyle veri karşılaştırması.
- **Otomasyon:** Yazılabilir: `dolu` ile; yalnız okur. Hücre seçicisi `id: reports-no-show-heatmap-grid-cell-<gün>-<saat>` (gün 0 = Pazartesi), hücre metni erişilebilirlik etiketinde.

**Adımlar**
1. Raporlar'da "Gün ve saate göre gelmeme" kartına kaydır.
2. Satır ve sütun etiketlerine bak.
3. Koyu bir hücrenin erişilebilirlik etiketini oku (TalkBack ya da Maestro hiyerarşisi).
4. Aynı gün ve saatin değerini web paneli ya da API ile karşılaştır.

**Beklenen sonuç**
- 1: Satırlar haftanın günleri ("Pzt" … "Paz"), sütunlar saatler.
- 2: Sütunlar verisi olan ilk saatten son saate kadar sürer; saat etiketi yalnız çift saatlerde yazar.
- 3: Etiket "{{day}} {{hour}} · %{{rate}} ({{count}} randevu)" biçiminde, ör. "Salı 14:00 · %25 (4 randevu)".
- 4: Oran ve randevu sayısı aynı.

### TC-DC-RAPOR-003 · Riskli hastaya dokununca hasta profili açılır

- **Linear:** `DOC-883`
- **Durum:** Taslak (koddan, 2026-11-13, e12b821): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** TC-DC-RAPOR-001'deki hesap; "Riskli hastalar" listesi dolu.
- **Teknik:** Durum geçişi: Raporlar → Hasta Profili → Raporlar.
- **Otomasyon:** Yazılabilir: `dolu` ile; yalnız okur. Seçiciler: `id: reports-no-show-at-risk`, ilk `id: reports-no-show-at-risk-.*` satırı, `id: patient-profile-screen`.

**Adımlar**
1. Raporlar'da "Riskli hastalar" kartındaki ilk satıra dokun.
2. Profildeki adı satırdaki adla karşılaştır.
3. Geri dön.

**Beklenen sonuç**
- 1: O hastanın Hasta Profili açılır.
- 2: Ad aynı.
- 3: Raporlar'a dönülür; seçili dönem değişmemiştir.

### TC-DC-RAPOR-004 · Gelmeme raporu dönem seçimine uyar (30 gün / 3 ay / 6 ay)

- **Linear:** `DOC-883`
- **Durum:** Taslak (koddan, 2026-11-13, e12b821): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `dolu` hesabı; son 30 günde ve 30–180 gün önce farklı sayıda gelmeme.
- **Teknik:** Denklik sınıfları: üç dönem.
- **Otomasyon:** Yazılabilir: `dolu` ile; yalnız okur. Seçiciler: `id: reports-period`, `id: reports-period-sheet-option-30`, `id: reports-period-sheet-option-90`, `id: reports-period-sheet-option-180`, `id: reports-no-show-trend-chart`, `id: reports-no-show-at-risk`.

**Adımlar**
1. Raporlar'ı aç; dönem çipine bak.
2. Çipe dokun; "Dönem" penceresinde "Son 30 gün"ü seç.
3. Gelmeme kartlarına bak.
4. Dönemi "Son 6 ay" yap; kartlara yeniden bak.

**Beklenen sonuç**
- 1: Çipte "Son 3 ay" (varsayılan); yanında tarih aralığı ("gün ay – gün ay yıl").
- 2: Çip "Son 30 gün" olur; tarih aralığı son 30 güne döner.
- 3: Haftalık grafik ve ısı haritası yeniden yüklenir; grafik yalnız son 30 günün haftalarını (5 civarı sütun) gösterir. "Riskli hastalar" bu döneme göre değişir.
- 4: Grafik yine en çok 8 sütun gösterir (dönemin son 8 haftası); ısı haritası ve riskli hastalar 6 aylık veriye göre değişir.

### TC-DC-RAPOR-005 · Boş durumlar: veri olmayan dönem, riskli hastası olmayan dönem

- **Linear:** `DOC-883`
- **Durum:** Taslak (koddan, 2026-11-13, e12b821): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `bos` (randevusuz). İkinci adım için randevusu olan ama aynı hastanın tekrar gelmediği bir dönem (doğrulanmalı: `dolu`'da "Son 30 gün").
- **Teknik:** Denklik sınıfları: veri yok / veri var, riskli hasta yok.
- **Otomasyon:** Yazılabilir: `bos` ve `dolu` ile; yalnız okur. Seçiciler: `id: reports-state-empty`, `id: reports-no-show-at-risk-empty`, `id: reports-no-show-trend-state-empty`.

**Adımlar**
1. `bos` ile Raporlar'ı aç.
2. `dolu` ile riskli hastası olmayan bir dönemi seç; "Riskli hastalar" kartına bak.

**Beklenen sonuç**
- 1: İstatistikler ve gelmeme kartları yerine "Bu dönemde veri yok" ve "Seçili aralıkta randevu bulunmuyor." görünür.
- 2: Kartta "Bu dönemde tekrar gelmeyen hasta yok." yazar. Grafikte veri yoksa grafik yerine "Bu dönemde veri yok." görünür.

### TC-DC-RAPOR-006 · Bağlantı yokken gelmeme kartlarında hata ve "Tekrar dene"

- **Linear:** `DOC-883`
- **Durum:** Taslak (koddan, 2026-11-13, e12b821): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (sahip)
- **Ön koşul ve test verisi:** `dolu` hesabı; emülatörde ağ kapatılabilir.
- **Teknik:** Durum geçişi: hata → yeniden deneme → veri.
- **Otomasyon:** Elle kalır: yalnız gelmeme isteğini düşürmek için ağ ya da vekil sunucuyla oynamak gerekir (genel rapor isteği de düşerse bütün sayfa hata gösterir). Seçiciler: `id: reports-no-show-trend-state-error`, `id: reports-no-show-trend-state-retry`.

**Adımlar**
1. Raporlar açıkken ağı kapat; dönemi değiştir.
2. Ağı aç; gelmeme kartındaki "Tekrar dene"ye dokun.

**Beklenen sonuç**
- 1: Gelmeme kartlarında "Bir sorun oluştu" başlığı, hata açıklaması ve "Tekrar dene" görünür (genel rapor da düşerse sayfanın tamamı hata gösterir).
- 2: Kartlar yeniden yüklenir ve veri görünür.

### TC-DC-RAPOR-007 · Gelmeme raporu ödeme duvarı olmadan herkese açık (üye hekim)

- **Linear:** `DOC-883`
- **Durum:** Taslak (koddan, 2026-11-13, e12b821): emülatörde ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** hekim (üye)
- **Ön koşul ve test verisi:** Çok üyeli bir klinikte sahip olmayan, Doktor rolündeki bir hekim hesabı; ücretsiz planda.
- **Teknik:** Karar tablosu (rol × rapor erişimi).
- **Otomasyon:** Engelli. Engel: test hesabı (üye hekim hesabı yok). Seçiciler: `id: more-reports`, `id: reports-no-show-trend`.

**Adımlar**
1. Üye hekimle Daha Fazla › "Raporlar"ı aç.
2. Gelmeme kartlarına kaydır.

**Beklenen sonuç**
- 1: Raporlar açılır; abonelik ya da "Yakında" duvarı yoktur.
- 2: Üç gelmeme kartı görünür; veriler bu hekimin göreceği kapsamdadır (doğrulanmalı: üye hekim kurumun tamamını mı, kendi takvimini mi görür).
