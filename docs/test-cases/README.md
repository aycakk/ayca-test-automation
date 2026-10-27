# Elle test senaryoları

Bu klasör, otomasyona henüz giremeyen kritik akışların yazılı senaryolarını tutar. Bu akışlar Maestro'ya alınana kadar her sürümde bu senaryolarla elle test edilir. Hangi ekranın otomatik, hangisinin elle test edildiği ve hangisinin neden beklediği: `docs/coverage.md`.

Senaryolar `mf-mobile` `9992edf8` (1.6.5, build 19) koduna göre yazıldı; tırnak içindeki ekran metinleri `src/i18n/tr.json`'dan, sınırlar, hata kodları ve durum geçişleri koddan alındı. Uygulamada bir metin ya da kural değişirse ilgili senaryo da güncellenir (sürüm etki raporu hangi senaryoların etkilendiğini gösterir).

## Dosyalar

| Dosya | Kimlik öneki | Kapsam | Senaryo (P0 / P1 / P2) |
|---|---|---|---|
| `auth-session.md` | TC-GIRIS | Karşılama, giriş, kayıt ve kod, şifre sıfırlama, giriş bağlantısı, çıkış, oturum | 19 (3 / 12 / 4) |
| `roles-permissions.md` | TC-ROL | Misafir korumaları, rol × işlem, kimlik değiştirme, profesyonel başvuru ve sahiplenme, ekip | 19 (4 / 12 / 3) |
| `payments-subscription.md` | TC-ODEME | Kredi, abonelik, ödeme web görünümü ve sonucu, Planım | 15 (4 / 6 / 5) |
| `list-sales.md` | TC-LISTE | Top 5 / Top 10 sıra satın alma, rezervasyon, abonelik ve talepler | 12 (2 / 7 / 3) |
| `lead-pool.md` | TC-LEAD | Lead havuzu ve satın alma, gelen konsültasyonlar, İşletmem | 12 (4 / 6 / 2) |
| `messaging.md` | TC-MESAJ | Gelen kutusu, sohbet, medya ve ses, gerçek zamanlı şerit, kurum gelen kutusu | 17 (2 / 11 / 4) |
| `my-request-quote.md` | TC-TEKLIF | "Ücretsiz teklif al" (misafir ve girişli), Talebim, konsültasyon formu ve listesi | 20 (5 / 10 / 5) |
| `emergency.md` | TC-ACIL | Acil durum penceresi, ülkeye göre ambulans numarası, en yakın hastane ve eczane | 7 (3 / 3 / 1) |
| `notifications-deeplinks.md` | TC-BILDIRIM | Gerçek cihaz isteyenler: push, universal link, güncelleme; ayrıca Bildirimler sekmesi | 14 (3 / 7 / 4) |
| `profile-settings.md` | TC-PROFIL | Sen panosu, profil düzenleme, ayarlar, destek, hesap silme | 16 (1 / 10 / 5) |
| **Toplam** | | | **151 (31 / 84 / 36)** |

## Bir senaryo nasıl okunur

Her dosya kısa bir kapsam, ortak ön koşullar ve bir senaryo listesiyle başlar. Her senaryoda:

- **Kimlik ve başlık:** `TC-<ALAN>-<sıra>`. Kimlik değişmez; kaldırılan senaryonun numarası yeniden kullanılmaz. Test raporunda kimlikle anılır.
- **Öncelik:** P0, P1 ya da P2 (aşağıda).
- **Rol:** Testin hangi kimlikle yapıldığı: misafir, hasta, hekim, kurum yöneticisi, kurum üyesi.
- **Ön koşul ve test verisi:** Başlamadan hazır olması gerekenler.
- **Teknik:** Kullanılan test tasarım tekniği (aşağıda).
- **Otomasyon:** Bugünkü durum (otomatik, kısmen otomatik ya da elle) ve otomasyonu bekleten engel.
- **İlgili risk:** `docs/app-map.md` bölüm 11.2'deki risk numarası.
- **Adımlar** ve **Beklenen sonuç:** numaralar birbirine karşılık gelir ("2:" = 2. adımın sonucu).

İşaretler:
- Tırnak içindeki metin ekranda birebir görünmelidir; `{{…}}` yerine gerçek değer gelir.
- "(doğrulanmalı)": koddan kesinleşmeyen davranış. İlk koşuda gözlenen sonuç senaryoya işlenir.
- "Bilinen hata": `docs/STATUS.md`'de kayıtlı ya da `known-bug` etiketli testle izlenen sorun; düzelene kadar o adım kalır.
- "Olası hata": kod okunurken görülen, cihazda henüz teyit edilmemiş sorun. Beklenen sonuç doğru davranışı yazar; uygulama farklı davranırsa hata kaydı açılır.
- "Durum: Taslak": yeni bir paketin sürüm etki raporu yazarken koddan çıkarılan senaryo. İlk koşuda gözden geçirilir; adımlar ve metinler doğrulanınca bu satır kaldırılır.

## Öncelikler

| Öncelik | Anlamı | Ne zaman koşulur |
|---|---|---|
| P0 | Yayını durdurur: kalırsa paket App Store'a gönderilmez | Her sürümde, hepsi |
| P1 | Önemli: kalırsa hata kaydı açılır, yayın kararı riske göre verilir | Sürüm etki raporu alana dokunuyorsa; zaman kalırsa her sürümde |
| P2 | İyi olur | Büyük sürümlerden önce ya da dönemsel |

## Otomasyon engelleri

| Engel | Anlamı |
|---|---|
| test hesabı | apiv3'te rol hesabı ya da gerekli test verisi yok (hesaplar `scripts/accounts.sh` ile Anahtar Zinciri'ne girer) |
| erişilebilirlik düzeltmesi | İçerik alttan açılan bir pencerede (`@gorhom/bottom-sheet`); Maestro içeriği göremiyor (`docs/testid-request.md` §1) |
| gerçek cihaz | Push, universal link, kamera, mikrofon, Apple ile giriş, uçak modu, SMS gibi simülatörün yapamadıkları |
| yok | Bugün otomasyona alınabilir |

Android henüz kurulmadı; senaryolar iOS içindir ve Android'de ayrıca koşulmalıdır.

## Test tasarım teknikleri

- **Sınır değer analizi:** Sınırın hemen altı, kendisi ve hemen üstü denenir (ör. mesajda 999 / 1000 / 1001 karakter, görselde 10 MB'ın altı ve üstü).
- **Denklik sınıfları:** Aynı davranışı beklediğimiz girdiler gruplanır, her gruptan bir örnek denenir (ör. geçerli, eksik ve yanlış ülkeli telefon).
- **Durum geçişi:** Bir nesnenin durumları ve aralarındaki geçişler sırayla denenir (ör. talep: gönderildi → teklifler geliyor → klinik seçildi).
- **Karar tablosu:** Koşulların her birleşimi için beklenen sonuç tabloda verilir (ör. rol × işlem, misafir × işlem).

## Ortam ve güvenlik kuralları

- **Test ortamı:** apiv3. Gerçek cihazda TestFlight paketi, simülatörde `scripts/build-ios-sim.sh test` paketi. Simülatör paketlerinde push, analitik ve OTA kapalıdır; push senaryoları yalnız TestFlight paketiyle yapılır.
- **Canlı (App Store paketi, api.medifinder.com) yalnız okuma içindir:** mesaj, talep, gönderi, ödeme ya da hesap açma yapılmaz.
- **Ödeme:** Yalnız test ortamı ve Stripe'ın herkese açık test kartları (`payments-subscription.md`). Stripe sayfasında test modu etiketi görünmüyorsa ödeme yapılmaz.
- **Acil çağrı:** "112 Acil Çağrı" düğmesine gerçek cihazda asla dokunulmaz. Profillerdeki ve lead'lerdeki "Hemen ara" / "Telefonla ara"ya da gerçek cihazda dokunulmaz (gerçek bir numara aranır).
- **Hesap silme:** Yalnız o test için açılmış tek kullanımlık hesapla.
- **Gizli bilgi:** Şifre, kod, token ve kart bilgisi senaryolara, raporlara ve sohbete yazılmaz.
- **Kişisel veri:** Hesap ve talep açan senaryolarda her denemede yeni bir e-posta (ekibin test posta kutusunun takma adı) ve telefon olarak ekibin kendi numarası kullanılır; sunucu gerçek e-posta ve WhatsApp mesajı gönderebilir. Gerçek kişilerin bilgisi kullanılmaz.

## Bağlantı açmak

- Simülatörde: `xcrun simctl openurl booted "medifinder://…"` ya da bağlantıyı simülatördeki Safari'nin adres çubuğuna yazıp iOS'un "“MediFinder” ile Açılsın mı?" sorusuna "Aç" demek.
- Gerçek cihazda https bağlantılarını Notlar, Mail ya da Mesajlar'dan dokunarak aç (`notifications-deeplinks.md`, TC-BILDIRIM-007).

## Gerekli test verisi (geliştirici ekibinden)

- apiv3'te dört rol hesabı: hasta, hekim, kurum yöneticisi, kurum üyesi (yöneticinin kurumuna üye bir hekim). Bir kurum ücretli planda, bir kurum ve hekim Free planda.
- Kod, şifre sıfırlama ve giriş bağlantısı e-postalarının okunabildiği bir test posta kutusu; kurumsal başvuru için kurumsal bir posta kutusu.
- Havuzda satın alınabilir lead'ler; en az iki kurumun lead'ini aldığı (teklifli) bir talep.
- Satışa açık bir liste ve boş sıra; liste talebi, başvuru ve talep durumlarını panelden ilerletme.
- Test push'u gönderme yolu; ödeme webhook'unu geciktirme, zorunlu güncelleme sürümünü değiştirme ve oturumu sunucuda sonlandırma desteği.

## Sonuçların kaydı

Koşulan senaryolar test raporuna (`docs/templates/test-report.md`) kimlikleriyle yazılır: geçti, kaldı ya da koşulamadı (nedeniyle). Kalan senaryoda adım numarası ve ekran görüntüsü eklenir. Hatalar önem derecesiyle kaydedilir; P0 senaryodaki kalış "Engelleyici" sayılır.
