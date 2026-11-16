# Uygulama alanları

Testler iki eksende düzenlenir. **Alan**, testin uygulamanın hangi bölümüyle ilgili olduğunu söyler ve testin tek evidir: otomatik testler `projects/medifinder/maestro/flows/<alan>/` klasöründe, manuel senaryolar `projects/medifinder/test-cases/` altındaki alan dosyasında durur. **Etiket** ise testin ne zaman çalıştığını söyler: `smoke`, `regression`, `known-bug`, `signed-in`, `prod-safe`, `deeplink`.

Ekranlar bir gruplama değildir; bir test genellikle birkaç ekrandan geçer. Hangi ekranın hangi testle kapsandığı `docs/coverage.md` tablosundadır.

Bu liste her yerde aynı adlarla kullanılır: test klasörleri, manuel senaryolar, kapsam tablosu, hata kayıtları, test paneli (`AREAS`, `dashboard/server.mjs`) ve sürüm etki raporu.

| Alan | Klasör | Manuel senaryolar | Uygulama kodu (`src/` ile başlamayanlar `src/app/screens/` altında) |
|---|---|---|---|
| Açılış | `onboarding` | `onboarding.md` | `onboarding/`, `src/i18n/` (dil) |
| Giriş ve oturum | `auth` | `auth-session.md` | `auth/`, `src/store/authStore.ts`, `src/app/utils/validations/`, `src/services/api/auth/`, `src/services/auth/` |
| Ana sayfa | `home` | `home.md` | `home/`, `home_legacy/`, `src/services/api/explore/` |
| Arama ve keşif | `search` | `search.md` | `search/`, `directory/`, `src/services/api/search/` |
| Uzman profili | `profile` | `profile.md` | `profile/`, `provider/`, `booking/`, `src/services/api/booking/`, `src/store/ui/bookingSheetStore.ts`, `you/review/`, `src/services/api/profile/`, `src/services/api/practitioner/`, `src/services/api/review/`, `src/services/api/rating/`, `src/services/api/social/` |
| Topluluk | `community` | `community.md` | `community/`, `community_legacy/`, `bookmarks/`, `you/posts/`, `src/services/api/community/`, `src/services/api/feed/`, `src/services/api/moderation/` |
| Teklif ve Talebim | `quote` | `my-request-quote.md` | `quote/`, `consultation/`, `you/myRequest/`, `src/services/api/consultation/` |
| Mesajlar | `messaging` | `messaging.md` | `inbox/`, `you/business/messages/`, `src/services/api/message/`, `src/app/realtime/` |
| Bildirim ve bağlantılar | `notifications` | `notifications-deeplinks.md` | `src/utils/deeplink.ts`, `src/constants/share.ts`, `src/services/api/notification/` |
| Ödeme ve abonelik | `payments` | `payments-subscription.md` | `subscription/`, `you/plan/`, `src/services/api/payment/`, `src/services/api/subscription/`, `src/services/api/wallet/` |
| Liste satışı | `list-sales` | `list-sales.md` | `listSales/`, `src/services/api/listSales/` |
| Lead havuzu | `leads` | `lead-pool.md` | `you/business/leads/` |
| Roller ve ekip | `roles` | `roles-permissions.md` | `you/business/` (ekip, medya, değerlendirme, konsültasyon), `you/applications/`, `you/provider/`, `accountMenu/`, `src/services/api/team/`, `src/services/api/affiliation/`, `src/services/api/claim/`, `src/services/api/article/` |
| Hesap ve ayarlar | `account` | `profile-settings.md` | `you/settings/`, `you/user/`, `you/health/`, `src/services/api/medication/`, `src/services/api/appointment/`, `src/services/api/support/`, `src/services/api/suggestion/` |
| Acil durum | `emergency` | `emergency.md` | `emergency/` |

Otomatik testi henüz olmayan alanların klasörü yoktur; ilk testleri yazılınca açılır. Panel, burada olmayan yeni bir klasörü de (ör. kendi denemelerin) alan olarak gösterir.

## Nasıl kullanılır

- **Yeni test yazarken:** önce alanını seç ve dosyayı o klasöre koy, sonra etiketlerini ekle. Birden çok alana dokunan bir test, en çok ilgili olduğu alanda durur.
- **Yeni bir paket geldiğinde:** Claude test planını çıkarırken (`/test-plan`) ilk adımda `node scripts/affected-areas.mjs <eski> <yeni>` ile iki paket arasında değişen dosyaları bu tablodaki kod yollarıyla alanlara çevirir, sonra gerçek kod farkını okur. Bir dosya en uzun eşleşen yolun alanına sayılır (ör. `you/business/leads/` Lead havuzu, `you/business/` geri kalanı Roller ve ekip). Tabloda olmayan kod "ortak kod" sayılır. Bir alanın bütün testleri `scripts/run-ios-tests.sh test <klasör1,klasör2>` ile de koşar.
- **Kod yolu eklerken:** yolu ters tırnak içinde yaz; `src/` ile başlamayan yollar `src/app/screens/` altında sayılır. Panel tabloyu doğrudan okur.
- **Bilinen hata düzelince:** test yer değiştirmez, `known-bug` etiketi `regression` olur.
- **Yeni alan eklemek gerekirse:** bu tabloya, `dashboard/server.mjs` içindeki `AREAS` listesine ve gerekiyorsa `projects/medifinder/test-cases/`'e ekle.
