# Uygulama alanları

Testler iki eksende düzenlenir. **Alan**, testin uygulamanın hangi bölümüyle ilgili olduğunu söyler ve testin tek evidir: otomatik testler `maestro/flows/<alan>/` klasöründe, elle senaryolar `docs/test-cases/` altındaki alan dosyasında durur. **Etiket** ise testin ne zaman çalıştığını söyler: `smoke`, `regression`, `known-bug`, `signed-in`, `prod-safe`, `deeplink`.

Ekranlar bir gruplama değildir; bir test genellikle birkaç ekrandan geçer. Hangi ekranın hangi testle kapsandığı `docs/coverage.md` tablosundadır.

Bu liste her yerde aynı adlarla kullanılır: test klasörleri, elle senaryolar, kapsam tablosu, hata kayıtları, test paneli (`AREAS`, `dashboard/server.mjs`) ve sürüm etki raporu.

| Alan | Klasör | Elle senaryolar | Uygulama kodu (`src/app/screens/…`) |
|---|---|---|---|
| Açılış | `onboarding` | — | `onboarding/`, `src/i18n/` (dil) |
| Giriş ve oturum | `auth` | `auth-session.md` | `auth/`, `src/store/authStore.ts`, `src/app/utils/validations/` |
| Ana sayfa | `home` | — | `home/`, `home_legacy/` |
| Arama ve keşif | `search` | — | `search/`, `directory/` |
| Uzman profili | `profile` | — | `profile/`, `provider/`, `you/review/` |
| Topluluk | `community` | — | `community/`, `community_legacy/`, `bookmarks/`, `you/posts/` |
| Teklif ve Talebim | `quote` | `my-request-quote.md` | `quote/`, `consultation/`, `you/myRequest/` |
| Mesajlar | `messaging` | `messaging.md` | `inbox/`, `you/business/messages/` |
| Bildirim ve bağlantılar | `notifications` | `notifications-deeplinks.md` | `src/utils/deeplink.ts`, bildirim servisleri |
| Ödeme ve abonelik | `payments` | `payments-subscription.md` | `subscription/`, `you/plan/` |
| Liste satışı | `list-sales` | `list-sales.md` | `listSales/` |
| Lead havuzu | `leads` | `lead-pool.md` | `you/business/leads/` |
| Roller ve ekip | `roles` | `roles-permissions.md` | `you/business/` (ekip, medya, değerlendirme, konsültasyon), `you/applications/`, `you/provider/`, `accountMenu/` |
| Hesap ve ayarlar | `account` | `profile-settings.md` | `you/settings/`, `you/user/`, `you/health/` |
| Acil durum | `emergency` | `emergency.md` | `emergency/` |

Otomatik testi henüz olmayan alanların klasörü yoktur; ilk testleri yazılınca açılır. Panel, burada olmayan yeni bir klasörü de (ör. kendi denemelerin) alan olarak gösterir.

## Nasıl kullanılır

- **Yeni test yazarken:** önce alanını seç ve dosyayı o klasöre koy, sonra etiketlerini ekle. Birden çok alana dokunan bir test, en çok ilgili olduğu alanda durur.
- **Yeni bir paket geldiğinde:** sürüm etki raporu değişen dosyaları bu tablodaki kod yollarıyla alanlara çevirir. Önce o alanları çalıştır: panelde Alanlar sekmesinden ya da `scripts/run-ios-tests.sh test <klasör>` ile. Ardından o alanların elle senaryolarına bak.
- **Bilinen hata düzelince:** test yer değiştirmez, `known-bug` etiketi `regression` olur.
- **Yeni alan eklemek gerekirse:** bu tabloya, `dashboard/server.mjs` içindeki `AREAS` listesine ve gerekiyorsa `docs/test-cases/`'e ekle.
