# Elle test senaryoları

Bu klasör, otomasyona henüz giremeyen kritik akışların yazılı senaryolarını tutar. Bu akışlar Maestro'ya alınana kadar her sürümde bu senaryolarla elle test edilir. Hangi ekranın otomatik, hangisinin elle test edildiği ve hangisinin neden beklediği: `docs/coverage.md`.

Senaryolar uygulamanın koduna göre yazılır: tırnak içindeki ekran metinleri `src/i18n/tr.json`'dan, sınırlar, hata kodları ve durum geçişleri koddan alınır. Uygulamada bir metin ya da kural değişirse ilgili senaryo da güncellenir (test planı hangi senaryoların etkilendiğini gösterir).

## Dosyalar

| Dosya | Kimlik öneki | Kapsam | Senaryo (P0 / P1 / P2) |
|---|---|---|---|
| `onboarding.md` | TC-ACILIS | Açılış: karşılamanın tanıtım sayfaları, açılış dili, misafirliğin yeniden açılışta korunması, OTA güncellemesi | 5 (0 / 1 / 4) |
| `auth-session.md` | TC-GIRIS | Karşılama, giriş, kayıt ve kod, şifre sıfırlama, giriş bağlantısı, çıkış, oturum | 36 (0 / 17 / 19) |
| `home.md` | TC-ANASAYFA | Ana sayfa: üst kısım ve arama kutusu, popüler aramalar, hızlı erişim, teklif kartı, yakınımdakiler, önerilen uzmanlar, alana göre keşfet, destinasyonlar, topluluk önizlemesi, üyede "Senin için" | 22 (0 / 12 / 10) |
| `roles-permissions.md` | TC-ROL | Misafir korumaları, rol × işlem, kimlik değiştirme, profesyonel başvuru ve sahiplenme, ekip | 13 (0 / 11 / 2) |
| `payments-subscription.md` | TC-ODEME | Kredi, abonelik, ödeme web görünümü ve sonucu, Planım | 13 (2 / 8 / 3) |
| `list-sales.md` | TC-LISTE | Top 5 / Top 10 sıra satın alma, rezervasyon, abonelik ve talepler | 12 (1 / 9 / 2) |
| `lead-pool.md` | TC-LEAD | Lead havuzu ve satın alma, gelen konsültasyonlar, İşletmem | 12 (3 / 9 / 0) |
| `messaging.md` | TC-MESAJ | Gelen kutusu, sohbet, medya ve ses, gerçek zamanlı şerit, kurum gelen kutusu | 12 (0 / 8 / 4) |
| `my-request-quote.md` | TC-TEKLIF | "Ücretsiz teklif al" (misafir ve girişli), Talebim, konsültasyon formu, gönderimi (misafir ve hasta) ve listesi | 15 (0 / 11 / 4) |
| `emergency.md` | TC-ACIL | Acil durum penceresi, ülkeye göre ambulans numarası, en yakın hastane ve eczane | 9 (1 / 3 / 5) |
| `notifications-deeplinks.md` | TC-BILDIRIM | Bildirimler sekmesi, bildirim izni hatırlatması, push, bağlantılar (uygulama içi ve universal link), zorunlu güncelleme, bağlantı yok katmanı | 12 (0 / 8 / 4) |
| `profile-settings.md` | TC-PROFIL | Sen panosu, Randevularım, profil düzenleme, ayarlar (ana uzmanlık talebi dahil), destek, hesap silme | 17 (0 / 15 / 2) |
| `community.md` | TC-TOPLULUK | Topluluk akışı ve Reels, kart, tepkiler, ayrıntı ve yorumlar, gönderi oluşturma, misafir kapısı, takip, gönderi listeleri | 12 (0 / 8 / 4) |
| `search.md` | TC-ARAMA | Keşfet sekmesi, arama odağı ve son aramalar, sonuç sekmeleri, filtreler ve sıralama, ülke ve şehir | 12 (1 / 7 / 4) |
| `profile.md` | TC-UZMAN | Uzman profili: hekim ve kurum profili, profildeki randevu kartı ve randevu talebi, profilden konsültasyon, değerlendirme yazma ve düzenleme, kişisel kullanıcı profili | 16 (0 / 9 / 7) |
| **Toplam** | | | **218 (8 / 136 / 74)** |

## Bir senaryo nasıl okunur

Her dosya kısa bir kapsam, ortak ön koşullar ve bir senaryo listesiyle başlar. Her senaryoda:

- **Kimlik ve başlık:** `TC-<ALAN>-<sıra>`. Kimlik değişmez; kaldırılan senaryonun numarası yeniden kullanılmaz. Test raporunda kimlikle anılır.
- **Öncelik:** P0, P1 ya da P2 (aşağıda).
- **Rol:** Testin hangi kimlikle yapıldığı: misafir, hasta, hekim, kurum yöneticisi, kurum üyesi. Panelin rol çipleri senaryoyu bu satırdaki adlardan seçer, bu yüzden rolleri bu adlarla yaz; "oturumsuz" misafir, "başvuru sahibi" hasta, "kurum hesabı" kurum yöneticisi, "herkes" bütün roller sayılır.
- **Ön koşul ve test verisi:** Başlamadan hazır olması gerekenler.
- **Teknik:** Kullanılan test tasarım tekniği (aşağıda).
- **Otomasyon:** Senaryonun otomasyon durumu ve varsa engeli (aşağıda "Otomasyon durumu"). Panel bu satırı okur: durum rozetini, engeli ve "Otomasyona ekle" düğmesini buradan çıkarır.
- **İlgili risk:** `docs/app-map.md` bölüm 11.2'deki risk numarası.
- **Sürüm** (yalnız gerekenlerde): senaryonun anlattığı özelliğin ya da davranışın geldiği ilk uygulama sürümü ve onu getiren commit, ör. `- **Sürüm:** 1.6.4 (11) ve sonrası (`34971c65`): teklif formu bu sürümde geldi.` Dosyanın başında yazıyorsa dosyadaki bütün senaryolar için geçerlidir (ör. `list-sales.md`). Daha eski bir paketin test planı bu senaryoları "Bu pakette yok" diye ayrı gösterir; Senaryolar sayfasında sürüm çipi olarak görünür. Karar commit'le verilir: aynı sürüm numarası birkaç commit'te durabilir. Etiketi `node scripts/app-code.mjs since <kod yolu ya da TC-kimliği>` bulur. Özellik aynıyken yalnız birkaç metin değiştiyse etiket konmaz; o farkları test planı senaryonun nedenine yazar.
- **Adımlar** ve **Beklenen sonuç:** numaralar birbirine karşılık gelir ("2:" = 2. adımın sonucu).

İşaretler:
- Tırnak içindeki metin ekranda birebir görünmelidir; `{{…}}` yerine gerçek değer gelir.
- "(doğrulanmalı)": koddan kesinleşmeyen davranış. İlk koşuda gözlenen sonuç senaryoya işlenir.
- "Bilinen hata": `docs/STATUS.md`'de kayıtlı ya da `known-bug` etiketli testle izlenen sorun; düzelene kadar o adım kalır.
- "Olası hata": kod okunurken görülen, cihazda henüz teyit edilmemiş sorun. Beklenen sonuç doğru davranışı yazar; uygulama farklı davranırsa hata kaydı açılır.
- "Durum: Taslak": Claude'un bir test planı taraması (`/test-plan`) sırasında koddan çıkardığı yeni senaryo; planda "Yeni" etiketiyle görünür. İlk koşuda gözden geçirilir; adımlar ve metinler doğrulanınca bu satır kaldırılır.

## Öncelikler

| Öncelik | Anlamı | Ne zaman koşulur |
|---|---|---|
| P0 | Yayını durdurur: kalırsa paket App Store'a gönderilmez | Her sürümde, hepsi |
| P1 | Önemli: kalırsa hata kaydı açılır, yayın kararı riske göre verilir | Sürüm etki raporu alana dokunuyorsa; zaman kalırsa her sürümde |
| P2 | İyi olur | Büyük sürümlerden önce ya da dönemsel |

## Otomasyon durumu

"Otomasyon:" satırı şu beş durumdan biriyle başlar. Panel durumu bu ilk kelimelerden, engelleri "Engel:" sonrasından okur; bu yüzden biçim değişmemeli.

| Durum | Anlamı | Satır örneği |
|---|---|---|
| Otomatik | Senaryonun bütün adımlarını otomatik testler kontrol ediyor; elle koşmak gerekmez | `Otomatik: \`maestro/flows/roles/practitioner-business-menu.yaml\` (1–4).` |
| Kısmen | Bazı adımları otomatik bir test kontrol ediyor; kalanı yazılabilir ya da bir engel bekliyor | `Kısmen: \`quote/quote-sheet.yaml\` formun açıldığını kontrol eder. Kalanı yazılabilir.` |
| Yazılabilir | Engel yok: kayıtlı hesaplarla ve test sunucusuyla otomatik testi bugün yazılabilir | `Yazılabilir: hasta hesabıyla; yalnız okur.` |
| Engelli | Otomatik testini bir ya da birkaç engel bekletiyor | `Engelli. Engel: test verisi (ücretli plan).` |
| Elle kalır | Doğası gereği elle yapılır: görsel yargı, gerçek ödeme, keşif | `Elle kalır: 3D Secure penceresi bankanın sayfasıdır.` |

Engeller "Engel:" sonrasına yazılır; birden çoksa noktalı virgülle ayrılır, açıklaması parantez içinde:

| Engel | Anlamı | Kim çözer |
|---|---|---|
| erişilebilirlik düzeltmesi | İçerik alttan açılan bir pencerede (`@gorhom/bottom-sheet`); Maestro içeriği göremiyor (`docs/testid-request.md` §1) | Geliştirici ekibi |
| gerçek cihaz | Push, dışarıdan açılan https bağlantısı, kamera, mikrofon, Apple ile giriş, SMS, iki cihaz aynı anda gibi simülatörün yapamadıkları | Gerçek cihaz |
| test hesabı | Rolün hesabı Hesaplar sayfasında yok ya da aynı rolden ikinci bir hesap gerekiyor | Tester hesabı açar ve panelin Hesaplar sayfasına ekler (ortam, rol, e-posta, şifre) |
| test verisi | Test sunucusunda gereken veri yok ve test onu kendisi üretemiyor (ücretli plan, havuzda lead, gelen teklif…) | Tester ya da geliştirici ekibi |
| e-posta kodu | Bir adım e-postayla gelen bir kodu ya da bağlantıyı istiyor | Tester; test sunucusu için ekipten sabit kod |
| onay gerekli | Test, kendi test hesaplarımızın dışında görünen veri yazar (teklif isteği, gönderi, yorum, başvuru, ödeme) | Tester karar verir |

Yazılabilir senaryolar ve kalanı yazılabilir Kısmen senaryolar panelde "Otomasyona ekle" düğmesini taşır. Sıraya eklenenler için panel `/automate-case TC-…` komutunu kopyalar; Claude Code'a yapıştırılınca beceri testi yazar, çalıştırır ve bu satırı "Otomatik" ya da "Kısmen" yapar (`.claude/skills/automate-case/`).

Senaryolar iki platform için yazılır. Bu Mac'te testler Android'de koşar (emülatör `MF_QA_Pixel`, ya da telefon); yalnız bir platformda geçerli adım senaryoda belirtilir ve testi `android-only` ya da `ios-only` etiketlidir.

## Test tasarım teknikleri

- **Sınır değer analizi:** Sınırın hemen altı, kendisi ve hemen üstü denenir (ör. mesajda 999 / 1000 / 1001 karakter, görselde 10 MB'ın altı ve üstü).
- **Denklik sınıfları:** Aynı davranışı beklediğimiz girdiler gruplanır, her gruptan bir örnek denenir (ör. geçerli, eksik ve yanlış ülkeli telefon).
- **Durum geçişi:** Bir nesnenin durumları ve aralarındaki geçişler sırayla denenir (ör. talep: gönderildi → teklifler geliyor → klinik seçildi).
- **Karar tablosu:** Koşulların her birleşimi için beklenen sonuç tabloda verilir (ör. rol × işlem, misafir × işlem).

## Ortam ve güvenlik kuralları

- **Test ortamı:** apiv3. Android'de `scripts/build-android.sh test` paketi (emülatör ya da telefon), iOS'ta simülatörde `scripts/build-ios-sim.sh test` paketi, gerçek cihazda TestFlight paketi. Kaynaktan derlenen paketlerde push, analitik ve OTA kapalıdır; push senaryoları yalnız mağaza ve TestFlight paketleriyle yapılır.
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
