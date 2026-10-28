# Sürüm etki raporu: 1.6.3 (b094b311 → 1e573e01)

| | |
|---|---|
| Önceki paket | 1.6.2 (1), commit `b094b311`, kod tarihi 2026-10-08 |
| Yeni paket | 1.6.3 (5), commit `1e573e01`, kod tarihi 2026-10-09 |
| Kapsam | 5 commit ve 1 birleştirme commit'i, 350 dosya (+14.910 / −2.081 satır) |
| Güven | Kesin: iki paket de paket kütüphanesinde, bu commit'lerden derlendi |
| Hazırlanma | 2026-10-28, Claude'un `/test-plan` taraması: `scripts/release-diff.sh`, `scripts/affected-areas.mjs`, kod farkının okunması, `scripts/api-readiness.sh 1e573e01`. mf-mobile'ın yerel kopyası en son 2026-10-26'da güncellendi (GitHub'a bu Mac'ten erişilemiyor); iki commit de bu kopyada var |

## 1. Kısa özet

- Bu sürümün neredeyse tamamı Topluluk'un yeniden tasarımı (Topluluk v3). 350 dosyanın 176'sı Topluluk'ta: yeni akış, yeni kart ve tepkiler, yeni ayrıntı ekranı, Reels ve tam sayfa gönderi oluşturma.
- İkinci büyük değişiklik şehir verisi. Şehirler artık açılış verisinden değil, yeni bir servisten (`/city/`) geliyor. Kayıt, eksik profil kapısı, başvurular, arama filtresi, ayarlar ve kimlik menüsü buna bağlı.
- iOS'ta iki yeni yerel kütüphane (fotoğraf seçici, video küçük resmi) ve görsel önbelleği ayarı var. OTA çalışma sürümü 1.6.2'den 1.6.3'e geçti.
- En büyük riskler: hikâye uçları iki sunucuda da yok; gönderi ayrıntısı girişe göre iki farklı ekran; şehir servisi yavaşsa ya da hata verirse kayıt ve başvurularda şehir seçimi.
- Test önceliği: Topluluk'un P0 senaryoları (yeni taslaklar), kayıt ve başvurularda şehir seçimi, açılış ve gezinme.
- Dikkat: otomatik testler ve manuel senaryolar 1.6.5 (19) için yazıldı. 1.6.3 daha eski olduğu için bu plan yalnız 1.6.3'te geçerli olanları içeriyor (bölüm 8).

## 2. Yeni özellikler

| Özellik | Kullanıcı gözüyle ne yapıyor | Etkilenen ekranlar | Rol | Risk | Kanıt |
|---|---|---|---|---|---|
| Topluluk akışı v3 | Üstte "Akış" / "Reels" seçici ve hikâye şeridi. Altında "Sana özel ▾" (sıralama: Sana özel, Popüler, En yeni), "Soru-Cevap", "Deneyimler", "Öncesi & Sonrası" | `CommunityMain` | Herkes | Orta | `community/index.tsx`, `FeedTabs.tsx`, `FeedSortSheet.tsx`, `StoriesStrip.tsx` |
| Tepkiler | Dokununca "Beğendim"; basılı tutunca beş tepkiden biri (Beğendim, Geçmiş olsun, Başarılı, Tebrikler, Bilgilendirici); kartta özet satırı | Akış, ayrıntı, Reels, ana sayfa | Girişli | Orta | `ReactionPicker.tsx`, `/community/reactions/` |
| Yeni gönderi ayrıntısı | Gönderide "Paylaşım", soruda "Soru - Cevap" başlığı; soruda "Yorumlar" ve "Hekim Yanıtları" sekmeleri; "Sırala" | `CommunityPostDetailV3` (yeni rota) | Herkes okur | Yüksek | `postDetail/PostDetailScreen.tsx`, `RootNavigator.tsx` |
| Doğrulanmış hekim yanıtı | Soru kartında bir hekimin yanıtı ve "+{{count}} yanıtı gör" | Akış | Herkes | Düşük | `TopAnswerBlock.tsx` |
| Reels | Tam ekran video; alt sekme çubuğu etiketsiz küçük bir hapa döner; yorum penceresi | `CommunityMain` (Reels) | Herkes | Orta | `reels/`, `useReelsTabBarVariant.ts` |
| Gönderi oluşturma | Tam sayfa. Hasta: soru, gönderi, deneyim, video, öncesi-sonrası. Hekim ayrıca profiline fotoğraf ve video ekler. Tip değiştirme, kırpma, vazgeçme onayı | `Compose`, `ComposeCrop` (yeni rotalar) | Girişli | Yüksek | `compose/`, `package.json` (`expo-image-picker`, `expo-video-thumbnails`) |
| Soru sorma kuralları | Başlık 15–120 karakter, ayrıntı en az 80, hizmet zorunlu, günde 3 soru; benzer sorular uyarısı; anonim soru | `Compose` (soru) | Hasta | Orta | `QuestionCompose.tsx`, `useQuestionSubmit.ts`, `src/constants/community.ts` |
| Takip | Kartta, ayrıntıda ve Reels'te "Takip Et" / "Takip ediliyor" / "İstek gönderildi" | Akış, ayrıntı, Reels | Girişli | Düşük | `useAuthorFollow.ts` |
| Şehir servisi | Seçilen ülkenin şehirleri uygulama dilinde yükleniyor; aramada yalnız listelenebilir şehirler | Kayıt, profil tamamlama, başvurular, arama, ayarlar, kimlik menüsü | Herkes | Yüksek | `src/services/api/city/` |

## 3. Değişen davranışlar ve düzeltmeler

| Değişiklik | Etkilenen ekranlar | Neye dikkat | Kanıt |
|---|---|---|---|
| Ana sayfanın Topluluk bölümü yeni karta geçti; videolu gönderi artık Reels'i açmıyor | `ExploreHome` | Video kartta sessiz oynar; karta dokununca eski ayrıntı açılır | `home/index.tsx` |
| Gönderilerim, Kaydedilenler, profil ve kullanıcı sayfasındaki gönderiler yeni listede | `MyPosts`, `Bookmarks`, `ProfileDetailScreen`, `UserProfileScreen` | Karta dokununca eski ayrıntı açılır | `PostList.tsx`, `you/posts/index.tsx`, `ProfileFeedTabContent.tsx`, `UserBody.tsx` |
| Eksik profil kapısı şehir listesini `/city/`'den alıyor | Girişten sonra | Liste yüklenene kadar şehir zorunlu sayılmıyor; şehri eksik hesapta kapı geç çıkabilir ya da hiç çıkmayabilir (doğrulanmalı) | `useProfileCompletionGate.ts` |
| Şehir adları ayrı istekle geliyor | Arama kartları, ayarlar, kimlik menüsü, bağlı klinikler, sahiplenme, kurumun konsültasyon ayrıntısı | Şehir adı biraz geç gelebilir; servis hata verirse boş kalabilir | `SearchResultCard.tsx`, `AccountsSection.tsx`, `useIdentitySwitcher.ts`, `ProfileAssociatedOrTeamClinics.tsx`, `useProfileClaim.ts`, `ConsultationDetailSheet.tsx` |
| Çıkışta ve hesap değişiminde yeni Topluluk durumları sıfırlanıyor | Çıkış, kimlik değiştirme | Önceki hesabın taslağı, tepki seçicisi ve video durumu kalmamalı | `resetAppState.ts` |
| iOS görsel önbelleği ve çözme sınırı | FastImage kullanan bütün görseller: avatarlar, Topluluk, profil galerileri, Sen ekranları | Bellek 200 MB, disk 300 MB. Görseller ekran genişliğine göre (en az 1080 piksel) en fazla iki kat yükseklikte çözülüyor; en çok yakınlaştırmada yumuşama olabilir | `AppDelegate.swift`, `ios/Podfile` |
| Alt sekme çubuğu | Bütün sekmeler | Topluluk simgesi değişti; Reels'te çubuk küçülüyor | `src/app/navigation/MainTabNav/` |
| Değerlendirme yazma ekranının medya kancası eski Topluluk klasörüne taşındı | `WriteReview` | Yalnız dosya yolu değişti; fotoğraf ekleme aynı çalışmalı (düşük risk) | `WriteReviewScreen.tsx` |

Hata düzeltmesi yok: commit mesajlarında ve kod farkında bir hata kaydına bağlanan düzeltme görülmedi.

## 4. Kaldırılan ekranlar ve özellikler

- Eski Topluluk ekranları silinmedi, `community_legacy/` klasörüne taşındı. Eski ayrıntı ekranı (`CommunityPostDetails`) hâlâ ana sayfadan, gönderi listelerinden, bildirimlerden ve paylaşılan bağlantılardan açılıyor (`src/utils/deeplink.ts`, `PostList.tsx`, `home/index.tsx`). Kodun notuna göre iki ekran "F6'ya kadar" yan yana kalacak (`RootNavigator.tsx`).
- Ana sayfada videolu gönderiye dokununca Reels'in açılması kaldırıldı (`home/index.tsx`, `useOpenPostReels` çıkarıldı).
- Eski gönderi oluşturma rotaları (`CreatePost`, `SelectTopic`) duruyor; 1.6.3'te bir yerden açılıp açılmadıkları doğrulanmalı.

## 5. Riskli alanlar

| Alan | Neden riskli | Önerilen test |
|---|---|---|
| Hikâyeler | `/community/stories/` ve `/community/stories/me/` test ve canlı sunucuda yok (404). Geliştirme modunda örnek veri açık olduğu için fark edilmemiş olabilir (`src/services/api/community/mock/mockFlag.ts`) | TC-TOPLULUK-001 (2. adım); simülatör günlüğünde 404'lere bak |
| Gönderi ayrıntısı | Girişe göre iki farklı ekran açılıyor | TC-TOPLULUK-006, 007, TC-BILDIRIM-004, 007 |
| Şehir servisi | Kayıt, profil kapısı, başvurular, arama filtresi ve ayarlar aynı yeni servise bağlı | TC-GIRIS-003, 005, 008, TC-ROL-009–012, TC-ARAMA-001 |
| Gönderi oluşturma ve medya | Yeni yerel seçici, kırpma, yükleme sayacı | TC-TOPLULUK-009–012, gerçek cihazda da |
| Misafir kapısı | Tek karar noktasına taşındı; misafirde "⋯" menüsü korumasız olabilir | TC-TOPLULUK-013, TC-ROL-001 |
| iOS görselleri | Önbellek ve çözme sınırı bütün FastImage görsellerinde | TC-TOPLULUK-017, TC-PROFIL-003 |
| Erişilebilirlik | "+" düğmesinin adı yok, kart tek parça (BUG-007) | VoiceOver ile Topluluk'ta kısa bir tur |
| OTA | Çalışma sürümü 1.6.3 oldu | TC-BILDIRIM-012 |

## 6. Test planı

### 6.1 Büyüklük ve koşu planı

| | |
|---|---|
| Büyüklük | Büyük: yeni yerel kütüphaneler (`expo-image-picker`, `expo-video-thumbnails`), iOS yerel kodu (`AppDelegate.swift`, `Podfile`), gezinmede üç yeni rota (`Compose`, `ComposeCrop`, `CommunityPostDetailV3`) ve 9 alan |
| İlk geçiş | `scripts/affected-areas.mjs` de Büyük diyor. Sürüm numarası artışını yerel değişiklik saymıyorum, ama bu sürümde gerçek yerel değişiklikler var |
| Otomatik | Claude'un seçtiği 10 test (6.2) ve manuel senaryolara bağlı, 1.6.3'te koşabilen 9 test. Değişikliğe dokunan 11 test 1.6.3'te geçemez: plan onları ayırdı, sayfada gri görünürler ve çalışmazlar |
| Elle | Listede 108 senaryo. Sürüm etiketine göre 5'i bu pakette yok, sayılan 103 (P0 24, P1 74, P2 5). 0 düzeltme onayı, 19 yeni taslak |

### 6.2 Otomatik testler (Maestro)

Planın otomatik testleri, panelde "Koşulmayanları çalıştır" ile 1.6.3 paketinde koşar:

| Test | Öncelik | Neden |
|---|---|---|
| `onboarding/app-launch` | P0 | Yeni yerel kütüphaneler ve `AppDelegate.swift`: açılışta çökme |
| `community/community-post-detail` | P0 | Akıştan yeni ayrıntı ekranı; misafirin yorum kapısı |
| `community/community-create-guard` | P0 | Yeni gönderi oluşturma; misafirde "+" |
| `auth/patient-sign-in` | P1 | Eksik profil kapısı şehir listesini `/city/`'den alıyor |
| `account/patient-you-panel` | P1 | Gönderilerim ve Kaydedilenler yeni listede |
| `account/patient-settings` | P1 | Hesap bilgilerinde konum satırı `/city/`'den |
| `roles/provider-admin-business-menu` | P1 | Kimlik menüsünde şehir adı; işletme ayarları |
| `roles/practitioner-cannot-reapply` | P1 | Profesyonel profil eklemede şehir listesi ve kurum araması |
| `search/explore-category` | P1 | Keşfet sonuç kartlarında şehir adı |
| `search/search-turkish-i` | P1 | Arama sonuç satırlarında şehir adı |

Plan sayfası bunların yanında, plandaki manuel senaryolara bağlı otomatik testleri de gösterir ve çalıştırır (ör. TC-MESAJ-001 için `messaging/patient-practitioner-message`).

Değişikliğe dokunduğu halde 1.6.3'te geçemeyen testler. 1.6.5'e göre yazıldıkları için kırmızı çıkarlar; bu bir uygulama hatası değildir. Plan onları ayırdı (`plan.json`, `setAside`): sayfada "Bu pakette koşamaz" başlığı altında gri görünürler ve "Koşulmayanları çalıştır" onları atlar. Kapsadıkları adımlar manuel senaryolarla denenir.

| Test | Neden koşamaz |
|---|---|
| `community/community-tab`, `community/community-feed-filters` | 1.6.5'in "Popüler gönderiler" metnini bekliyor; 1.6.3'te ilk sekme "Sana özel" |
| `community/deeplink-post`, `community/deeplink-post-mixed-media` | "Paylaşım" başlığını bekliyor; 1.6.3'te bağlantı eski ayrıntıyı açıyor, orada bu başlık yok |
| `auth/patient-sign-out` | Çıkıştan sonra 1.6.5'in ana sayfasındaki "Hızlı erişim" bölümünü bekliyor |
| `home/guest-home`, `home/location-denied` | 1.6.5'in yeni ana sayfasını ("Hızlı erişim", "Yakınımdakiler") bekliyor |
| `search/search-result-tabs`, `search/search-to-profile`, `profile/profile-tabs-and-guard` | Ana sayfanın 1.6.5'teki arama kutusundan ("Doktor, klinik ya da tedavi ara") başlıyor; 1.6.3'te kutunun metni "Doktor, klinik veya ülke ara..." |
| `roles/practitioner-business-menu` | 1.6.3'te olmayan "Liste sıralamaları" satırını arıyor |

Metin farkları `node scripts/test-plan.mjs check-texts b094b311-1e573e01` ile bulundu. Bağlantı testlerinin farkı metinde değil, açılan ekranda; o fark koddan okundu.

Bu sürüm için yazılabilecek yeni akışlar: TC-TOPLULUK-010 (medya sınırları, `community/` klasörüne) ve TC-TOPLULUK-011'in paylaşmadan önceki adımları. "+" ve kartın içindeki düğmeler için önce BUG-007'nin düzeltmesi gerekiyor.

### 6.3 Manuel senaryolar

Büyük sürüm olduğu için 1.6.3'te bulunan bütün P0 ve P1 senaryoları, ayrıca değişikliğin tam üstündeki beş P2 senaryosu. Önce P0'lar. Her senaryonun nedeni panelde yazar.

Değişikliğe doğrudan dokunan senaryolar:

| Kimlik | Öncelik | Neden |
|---|---|---|
| TC-TOPLULUK-001, 004, 006, 009, 013 | P0 | Yeni Topluluk: akış, tepkiler, ayrıntı, gönderi oluşturma, misafir kapısı (taslak) |
| TC-TOPLULUK-002, 003, 005, 007, 008, 010, 011, 014, 015 | P1 | Yeni Topluluk: sıralama, kart, hekim yanıtı, iki ayrıntı ekranı, Reels, medya, soru, takip, listeler (taslak) |
| TC-TOPLULUK-012, 016, 017 | P2 | Vazgeçme ve yükleme, bulunamayan gönderi, iOS görselleri (taslak) |
| TC-ARAMA-001 | P1 | Filtrenin şehir listesi `/city/`'den (taslak) |
| TC-ARAMA-002 | P2 | Sonuç kartlarında şehir adı ve dil (taslak) |
| TC-GIRIS-001, 003 | P0 | Giriş sonrası profil kapısı; kayıtta şehir listesi |
| TC-GIRIS-005, 008, 014, 016, 017 | P1 | Kayıt formunda şehir zorunluluğu, profil kapısı, Topluluk'un açtığı giriş penceresi, Apple ve Google ile ilk kayıt |
| TC-GIRIS-013 | P0 | Çıkışta yeni Topluluk durumlarının sıfırlanması |
| TC-ROL-001, 006, 009 | P0 | Misafir kapısı; kimlik menüsünde şehir ve sıfırlanan durumlar; kurum başvurusunda şehir ve arama |
| TC-ROL-002, 003, 004, 008, 010, 011, 012, 014, 015 | P1 | Panolardaki gönderi listeleri, hekimin paylaşım seçenekleri, işletme konumu, üye modunda yazma, başvurular ve sahiplenme |
| TC-PROFIL-001, 002, 003, 011 | P1 | Sen panosu, Ayarlar'da şehir, profil fotoğrafı önbelleği, kullanıcı profili |
| TC-PROFIL-016 | P2 | İncelemedeki hesabın işletme konumu düzenleyicisi |
| TC-BILDIRIM-004, 007 | P0 | Bildirim ve bağlantılar eski ayrıntıyı açıyor |
| TC-BILDIRIM-006, 012 | P1 | Bildirimler sekmesinden gönderi; OTA çalışma sürümü ve 1.6.2'nin üzerine güncelleme |
| TC-LEAD-009 | P0 | Kurumun konsültasyon ayrıntısında şehir adları |
| TC-TEKLIF-017 | P0 | Konsültasyonda şehir adları |

Genel regresyon (Büyük sürüm, her seferinde): TC-BILDIRIM-002, 001, 003, 008, 009 · TC-LEAD-001–008, 010 · TC-MESAJ-001–005, 007–010, 012, 014–016 · TC-ODEME-001–006, 008, 009, 012, 013 · TC-PROFIL-004, 005, 007, 009, 013–015 · TC-ROL-005, 016–018 · TC-GIRIS-002, 004, 006, 010–012, 018 · TC-TEKLIF-018–020.

Beklenen sonucu değişen metin yok: 1.6.3'te var olan hiçbir Türkçe metin değişmedi, yalnız 51 yeni Topluluk metni eklendi. Ama senaryolar 1.6.5'e göre yazıldığı için 19 senaryoda 1.6.3'te olmayan metinler var. Bunların nedeninde "Senaryo 1.6.5'e göre yazıldı" notu ve eksik metinler yazar. O adımlar 1.6.3'teki karşılığıyla denenir; özellik yoksa senaryo "Atlandı" işaretlenir. Örnekler: lead satın alma metinleri (TC-LEAD-002, 006, 007), "Liste sıralamaları" (TC-ROL-002, 003), "Başvurularım" (TC-ROL-009, 010, 015), "Çıkış yapılsın mı?" (TC-GIRIS-013).

Sonradan gelen davranışı anlatan 5 senaryo sürüm etiketi taşıyor ve plan sayfasında "Bu pakette yok" başlığıyla gri görünüyor: lead hakları (TC-LEAD-001, 005: 1.6.4 (12)), aylık paket hakkı (TC-LEAD-003: 1.6.4 (11)), kredi miktar indirimi (TC-ODEME-002: 1.6.4 (11)) ve liste aboneliği engeli (TC-PROFIL-015: 1.6.3 (8)). Bunlar 1.6.3'te sonuç beklemez.

### 6.4 Düzeltme onayları

Bu sürümde bir hata kaydına bağlanan düzeltme yok. BUG-018 (kurum başvurusu kişisel konumu değiştiriyor, 1.6.5'te bulundu) bu sürümde değişen başvuru koduyla ilgili (`useRegistrationApplicationSubmit.ts`, `useSetupProviderController.ts`). TC-ROL-014'te 1.6.3'te de olup olmadığına bak.

### 6.5 Yeni senaryo taslakları

| Kimlik | Başlık | Dosya |
|---|---|---|
| TC-TOPLULUK-001 | Topluluk sekmesi: Akış, Reels ve hikâyeler | `docs/test-cases/community.md` |
| TC-TOPLULUK-002 | Kategori sekmeleri ve "Akışını seç" | `docs/test-cases/community.md` |
| TC-TOPLULUK-003 | Gönderi kartı: metin, medya ve rozetler | `docs/test-cases/community.md` |
| TC-TOPLULUK-004 | Tepkiler: seçici, özet ve geri alma | `docs/test-cases/community.md` |
| TC-TOPLULUK-005 | Soru kartı ve doğrulanmış hekim yanıtı | `docs/test-cases/community.md` |
| TC-TOPLULUK-006 | Yeni ayrıntı: yorumlar, hekim yanıtları, sıralama | `docs/test-cases/community.md` |
| TC-TOPLULUK-007 | Farklı girişlerden açılan gönderi ayrıntısı | `docs/test-cases/community.md` |
| TC-TOPLULUK-008 | Reels: tam ekran video, küçülen sekme çubuğu, yorumlar | `docs/test-cases/community.md` |
| TC-TOPLULUK-009 | Gönderi oluşturma: tip seçimi ve paylaşım | `docs/test-cases/community.md` |
| TC-TOPLULUK-010 | Medya ekleme, kırpma ve sınırlar | `docs/test-cases/community.md` |
| TC-TOPLULUK-011 | Soru sorma: hizmet, yalnız hekimler, anonim | `docs/test-cases/community.md` |
| TC-TOPLULUK-012 | Vazgeçme ve yükleme ilerlemesi | `docs/test-cases/community.md` |
| TC-TOPLULUK-013 | Misafir kapısı: okuma açık, yazma girişe gider | `docs/test-cases/community.md` |
| TC-TOPLULUK-014 | Takip: Takip Et, istek ve takipten çıkma | `docs/test-cases/community.md` |
| TC-TOPLULUK-015 | Gönderi listeleri: Gönderilerim, Kaydedilenler, profil | `docs/test-cases/community.md` |
| TC-TOPLULUK-016 | Silinmiş ya da bulunamayan gönderi | `docs/test-cases/community.md` |
| TC-TOPLULUK-017 | iOS'ta görsel netliği ve bellek | `docs/test-cases/community.md` |
| TC-ARAMA-001 | Sonuç filtrelerinde ülke ve şehir | `docs/test-cases/search.md` |
| TC-ARAMA-002 | Sonuç kartlarında şehir adı ve dil | `docs/test-cases/search.md` |

Taslaklar alan dosyalarına "Durum: Taslak" satırıyla yazıldı; ilk koşuda gözden geçirilir. Topluluk ve Arama alanlarının daha önce senaryo dosyası yoktu; ikisi de panelin Senaryolar sayfasına eklendi. Topluluk metinleri 1.6.5 ile karşılaştırıldı (225 metin aynı). Farklı olanlar senaryolarda "1.6.5'te" diye yazıyor, bu yüzden taslaklar 1.6.5 paketinde de kullanılabilir.

### 6.6 Elle keşif testi

- **Topluluk'ta gezinti (30 dk).** Hedef: yeni akışın ağır kullanımda dayanıklılığı. Başlangıç: misafir, sonra hasta hesabı. Dene: sekmeler ve sıralamalar arasında hızlı geçiş, Akış ve Reels arasında gidip gelme, uzun kaydırma, uygulamayı arka plana alıp dönme, uçak moduna geçip yenileme. Dikkat: boş kalan kartlar, oynamaya devam eden sesler, küçük kalan sekme çubuğu, hikâye şeridindeki hatalar.
- **Gönderi oluşturma (30 dk).** Hedef: her tipin uçtan uca çalışması. Başlangıç: hasta ve hekim test hesapları. Dene: her paylaşım tipi, fotoğraf ve video karışımları, kırpma oranları, tip değiştirme, vazgeçme, düzenleme ve silme. Dikkat: yalnız kendi test hesaplarınla paylaş ve sonunda sil; canlıda yapma.
- **Şehir seçimi (20 dk).** Hedef: yeni şehir servisinin her ekranda aynı davranması. Başlangıç: yeni bir e-postayla kayıt, profesyonel profil ekleme, arama filtresi. Dene: Türkiye, Almanya ve ABD; uygulamayı İngilizce aç. Dikkat: boş şehir listesi, geç gelen şehir adı, ülke değişince eski şehrin kalması.

### 6.7 Gerçek cihazda (TestFlight)

- Fotoğraf seçicinin ilk açılışı ve izinleri (yeni `expo-image-picker`); videonun küçük resmi (yeni `expo-video-thumbnails`).
- Uzun Topluluk oturumunda bellek ve görsel netliği (TC-TOPLULUK-017).
- 1.6.2'nin üzerine 1.6.3 kurulumu ve OTA (TC-BILDIRIM-012).
- Gönderi ve yorum bildirimleriyle açılış (TC-BILDIRIM-004) ve dışarıdan açılan gönderi bağlantısı (TC-BILDIRIM-007).

### 6.8 Sunucu ve yapılandırma hazırlığı

- `scripts/api-readiness.sh 1e573e01` (2026-10-28): uygulamanın çağırdığı 157 uç. Canlıda olup testte olmayan ya da testte olup canlıda olmayan uç yok. İki sunucuda da olmayan 7 uç var; bu sürümle ilgili olanlar `/community/stories/` ve `/community/stories/me/` (hikâyeler) ile `/user/community/actions/v2/`. Yeni `/city/` ve `/community/reactions/` iki sunucuda da var.
- OTA çalışma sürümü değişti: `app.json` `runtimeVersion` 1.6.2 → 1.6.3, `Expo.plist` `EXUpdatesRuntimeVersion` da değişti. Bu sürümün JavaScript değişiklikleri 1.6.2 kullanıcılarına OTA ile ulaşmadı; 1.6.3 mağaza güncellemesiyle gelir.
- İzinler: `Info.plist`'teki izin anahtarları değişmedi; fotoğraf, kamera ve mikrofon izinleri zaten vardı.
- Android tarafında ayrıca `AndroidManifest.xml`'e bir OTA ayarı (`ENABLE_BSDIFF_PATCH_SUPPORT`) eklendi; Android bu projede henüz test edilmiyor.

## 7. Geliştiriciye sorular

- Hikâye uçları iki sunucuda da yok. Bu sürümde hikâyeler açık olacak mıydı? Şerit boşken kullanıcı ne görmeli?
- Gönderi ayrıntısı neden iki ekran? Ana sayfa, gönderi listeleri, bildirimler ve bağlantılar ne zaman yeni ekrana geçecek?
- Eksik profil kapısı şehir listesi yüklenene kadar şehri zorunlu saymıyor. Bu bilerek mi?
- Görsel çözme sınırı, yakınlaştırılan fotoğraflar ve profil galerileri için yeterli mi?
- `/user/community/actions/v2/` çağrılıyor ama iki sunucuda da yok (`src/services/api/feed/feedService.ts`). Hâlâ kullanılıyor mu?

## 8. Bilinmeyenler ve kapsam dışı

- Sunucu değişiklikleri, uzaktan ayarlar ve özellik bayrakları mobil koddan görünmez. Sunucu kontrolü bugünkü sunucuları denedi; 1.6.3'ün yayınlandığı gün durum farklı olabilir.
- Otomatik testler ve senaryolar 1.6.5 (19) için yazıldı. 1.6.3'te geçemeyen 11 test plandan ayrıldı (6.2). Şu özellikler 1.6.3'te yok, bu yüzden senaryoları plana alınmadı: Acil durum penceresi (TC-ACIL-001–007, `emergency/` klasörü 1.6.5'te eklendi), Liste satışı (TC-LISTE-001–012, `listSales/`), "Ücretsiz teklif al" formu ve Talebim (TC-TEKLIF-001–016, `quote/` ve `you/myRequest/`), 1.6.5'te eklenen bildirim yönlendirmeleri (TC-BILDIRIM-005).
- Topluluk ve Arama taslakları koddan yazıldı, cihazda henüz gözlenmedi; "(doğrulanmalı)" işaretli adımlar ilk koşuda kesinleşir.
- Android'de koşulmadı.
