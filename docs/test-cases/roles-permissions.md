# Roller, yetkiler, profesyonel başvuru ve ekip

Kimlik öneki: `TC-ROL`. Misafir korumaları, rol × işlem kuralları, kimlik değiştirme, kurum üyesi modu, profesyonel sayfa başvurusu ve sahiplenme, ekip daveti ve üyelik. Okuma kuralları: `README.md`.

**Ortak ön koşullar**
- Test ortamı (apiv3). Dört rol hesabı: hasta (`patient`), hekim (`practitioner`), kurum yöneticisi (`provider-admin`), kurum üyesi (`provider-member`: yöneticinin kurumuna üye bir hekim). Bir hesapta birden çok kimlik olabilir; kimlik Sen sekmesine uzun basarak ya da Ana Sayfa'daki kimlik çipinden değiştirilir.
- "Giriş penceresi": misafirde alttan açılan pencere ("Medifinder'a Hoş Geldiniz", "Giriş Yap" / "Kayıt Ol" sekmeleri).
- "Üye uyarısı": "Bu işlem için yetkin yok" / "Bu işlemi yalnız kurum yöneticisi yapabilir." bildirimi (`useManagedActionGate`).

## Karar tablosu: misafir × işlem

Kaynak: `openAuthModal` çağrıları ve korumasız girişler (`src/store/ui/authModalStore.ts` ve çağıranlar). TC-ROL-001 bu tabloyu satır satır koşar.

| # | Yer | İşlem | Misafirde beklenen | Otomatik |
|---|---|---|---|---|
| 1 | Alt sekme | "Mesajlar" | Giriş penceresi | — |
| 2 | Alt sekme | "Sen" | Giriş penceresi | `auth/guest-auth-guard.yaml` |
| 3 | Alt sekme | "Sen"e uzun basış | Tepki yok | — |
| 4 | Ana Sayfa | Üstteki "Giriş yap" | Giriş penceresi | — |
| 5 | Ana Sayfa > "Hızlı erişim" | "Mesajlar" | Giriş penceresi | — |
| 6 | Ana Sayfa | "Ücretsiz teklif al" | Form açılır (misafire açık) | `quote/quote-sheet.yaml` |
| 7 | Ana Sayfa > "Hızlı erişim" | "Acil durum" | Pencere açılır (misafire açık) | `emergency/emergency-sheet.yaml` |
| 8 | Ana Sayfa > "Yakınımdakiler" kartı | "Konsültasyon al" | Konsültasyon formu açılır (korumasız, bkz. TC-TEKLIF-019) | — |
| 9 | Arama sonuçları | Teklif kartı "Talep bırak" | Konsültasyon formu açılır (korumasız) | — |
| 10 | Uzman ya da kurum profili | "Takip et" | Giriş penceresi | `profile/profile-tabs-and-guard.yaml` |
| 11 | Profil kartı | "Ücretsiz konsültasyon talep et" | Giriş penceresi | — |
| 12 | Profil > "Genel Bakış" > hizmet satırı | "Teklif al" | Konsültasyon formu açılır (korumasız; 11. satırla tutarsız) | — |
| 13 | Profil > "İletişim" | "Direkt mesaj gönder" | Giriş penceresi | — |
| 14 | Profil > "İletişim" | WhatsApp, "E-posta gönder", "Siteyi ziyaret et" | Giriş penceresi | — |
| 15 | Profil > "İletişim" | "Hemen ara" | Arama başlar (misafire açık; simülatörde uyarı). Gerçek cihazda dokunma | — |
| 16 | Profil | Kaydet (yer imi) | Giriş penceresi | — |
| 17 | Profil > ⋯ | "Kullanıcıyı bildir", "Engelle" | Menü açılır; seçeneğe dokununca giriş penceresi | — |
| 18 | Profil | "Değerlendirme yaz" | Giriş penceresi | — |
| 19 | Kurum profili | Sahiplenme şeridi "Sahiplen" | Giriş penceresi | — |
| 20 | Kullanıcı profili | "Takip et", "Mesaj" | Giriş penceresi | — |
| 21 | Topluluk | "+" (gönderi oluştur) | Giriş penceresi | `community/community-create-guard.yaml` |
| 22 | Topluluk kartı | Tepki (dokunma ve basılı tutma), kaydet | Giriş penceresi | — |
| 23 | Topluluk kartı | ⋯ | Giriş penceresi; menü açılmaz | — |
| 24 | Gönderi detayı | "Yorumunu yaz…", yazarı takip, yorum tepkisi | Giriş penceresi | `community/community-post-detail.yaml` (yorum kutusu) |
| 25 | Topluluk > Reels | "+" | Giriş penceresi | — |
| 26 | Bağlantı | `medifinder://my-request/1` | Giriş penceresi beklenir; bugün yalnız başlığı olan boş "Talebim" ekranı (bilinen hata) | `quote/deeplink-my-request-guest.yaml` |

Not: Uygulama haritası (§2.13, §8) misafirde gönderi ⋯ menüsünün açıldığını ve "Engelle"nin korumasız istek attığını yazıyor; 9992edf8'de menü misafirde açılmıyor, giriş penceresi açılıyor (`src/store/ui/postOptionsStore.ts`). 23. satır bunu doğrular.

## Karar tablosu: rol × işlem

Kaynak: `src/constants/capabilities.ts`, `src/hooks/useManagedActionGate.ts`, `src/services/api/common/billingOwner.ts`, `src/app/screens/you/business/`. TC-ROL-002–005 her rol için bu tabloyu koşar.

| # | İşlem | Hasta | Hekim | Kurum yöneticisi | Kurum üyesi |
|---|---|---|---|---|---|
| 1 | Sen panosu | Kişisel ("Sağlığım", "Gönderilerim") | Profesyonel ("İşletmem") | Profesyonel | Profesyonel |
| 2 | İşletmem | Yok | Var; "Gönderilerim" ve "Gelen davetler" | Var; "Ekip" | Var; "Ekip" |
| 3 | Lead havuzu, lead satın alma | Yok | Açık | Açık | Üye uyarısı |
| 4 | İşletmem > Konsültasyonlar | Yok | Açık | Açık | Üye uyarısı |
| 5 | İşletmem > Mesajlar | Yok | Açık (kişisel kutu) | Açık (kurum kutusu) | Üye uyarısı |
| 6 | Medya yükleme ve silme | Yok | Açık | Açık | Üye uyarısı (görüntüleme açık) |
| 7 | Ekip: "Üye davet et", "Üyeleri yönet", "Planı yükselt", başkasının ⋯ | Yok | Yok | Açık | Üye uyarısı (liste görünür) |
| 8 | Ekip: kendi satırının ⋯ (kurumdan ayrılma) | Yok | Yok | Açık | Açık |
| 9 | Plan, kredi, Abonelikler, Faturalama, "Planı yönet" | Sen'de plan ve kredi kartı yok | Açık | Açık | Üye uyarısı; plan ve kredi bilgisi hiç gösterilmez |
| 10 | Planım > "Liste sıralamaları" | Yok | Var | Var | Yok (Planım'a girilemez) |
| 11 | Ayarlar | Hesap bilgileri, Bilgilerim, Uygulama ayarları | + "Profesyonel bilgiler" | Hesap bilgileri, "İşletme bilgileri", "İşletme detayları", Uygulama ayarları | Yöneticiyle aynı; kaydetmede sunucu 403 riski |
| 12 | İşletmem > Açık sorular | Yok | Açık | Açık | Açık; sunucu 403 riski |
| 13 | İşletmem > Değerlendirmeler > yanıt | Yok | Açık | Açık | Açık; sunucu 403 riski |
| 14 | Konsültasyonda onay / ret | Yalnız kendi talebini iptal | Sunucunun izin verdiği geçişler | Sunucunun izin verdiği geçişler | Liste kapalı |
| 15 | "Profesyonel profil ekle" | Açık | Açık ("Bağımsız hekim" kilitli) | Açık | Açık |

## Senaryo listesi

| Kimlik | Başlık | Öncelik | Otomasyon |
|---|---|---|---|
| TC-ROL-001 | Misafir korumaları | P0 | kısmen otomatik; kalanı yazılabilir; engel: erişilebilirlik düzeltmesi |
| TC-ROL-002 | Hasta kimliği | P1 | kısmen otomatik; kalanı yazılabilir; engel: erişilebilirlik düzeltmesi |
| TC-ROL-003 | Hekim kimliği | P1 | otomatik |
| TC-ROL-004 | Kurum yöneticisi | P1 | kısmen otomatik; kalanı yazılabilir |
| TC-ROL-005 | Kurum üyesi: yönetim işlemleri kapalı | P0 | engelli: test hesabı |
| TC-ROL-006 | Kimlik değiştirme | P0 | kısmen otomatik; kalanı yazılabilir; engel: erişilebilirlik düzeltmesi |
| TC-ROL-007 | Bekleyen başvurulu kimlik | P2 | engelli: test verisi, erişilebilirlik düzeltmesi |
| TC-ROL-008 | Kurum üyesi olarak yazma işlemleri | P1 | engelli: test hesabı, test verisi, onay gerekli |
| TC-ROL-009 | Yeni kurum sayfası başvurusu (klinik) | P0 | engelli: onay gerekli, e-posta kodu, erişilebilirlik düzeltmesi |
| TC-ROL-010 | Bağımsız hekim başvurusu | P1 | kısmen otomatik; engel: onay gerekli, e-posta kodu, erişilebilirlik düzeltmesi |
| TC-ROL-011 | Başvuru formu sınırları | P1 | engelli: erişilebilirlik düzeltmesi, e-posta kodu |
| TC-ROL-012 | Var olan sayfayı sahiplenme | P1 | engelli: test verisi, onay gerekli |
| TC-ROL-013 | Taslak başvuru engeli | P2 | engelli: test verisi |
| TC-ROL-014 | Başvuru kişisel hesabı değiştirmemeli | P1 | engelli: erişilebilirlik düzeltmesi |
| TC-ROL-015 | Başvuru durumları ve onay sonrası | P1 | engelli: test verisi, onay gerekli, e-posta kodu |
| TC-ROL-016 | Ekibe hekim daveti ve kabul | P1 | engelli: test hesabı |
| TC-ROL-017 | Davet bağlantısıyla ekibe katılma | P1 | kısmen otomatik; engel: test hesabı, erişilebilirlik düzeltmesi |
| TC-ROL-018 | Üye çıkarma ve geri alma | P1 | engelli: test hesabı, erişilebilirlik düzeltmesi |
| TC-ROL-019 | Kurumdan ayrılma ve davet yönetimi | P2 | engelli: test hesabı, erişilebilirlik düzeltmesi |

---

### TC-ROL-001 · Misafir korumaları

- **Öncelik:** P0 · **Rol:** Misafir · **İlgili risk:** #4, #7, #12
- **Ön koşul ve test verisi:** Temiz kurulum → "Misafir olarak devam et". Konum izni verilmiş (simülatörde İstanbul). Profil için "diş" aramasının ilk uzmanı; kurum profili için ilk klinik; kullanıcı profili için topluluktaki bir kullanıcı yazar.
- **Teknik:** Karar tablosu: misafir × işlem (yukarıdaki 26 satır).
- **Otomasyon:** Kısmen: tablonun "Otomatik" sütunundaki akışlar (2, 6, 7, 10, 21, 24, 26). Kalanı yazılabilir (1, 3–5, 8, 9, 11, 12, 16, 18–20, 25). Engel: erişilebilirlik düzeltmesi (13–15, 17: profilin "İletişim" ve ⋯ pencereleri, 22–23: topluluk kartının düğmeleri tek öğe).

**Adımlar**
1. Tablodaki her satırı sırayla uygula. Giriş penceresi açılınca aşağı çekerek kapat ve sonraki satıra geç.
2. 8, 9 ve 12. satırlarda açılan formu gönderme; yalnız açıldığını gör ve kapat.
3. 15. satırı yalnız simülatörde uygula.

**Beklenen sonuç**
- Her satır "Misafirde beklenen" sütunuyla aynı. Giriş penceresi açılan satırlarda işlem yapılmaz (takip, kaydetme, tepki sayısı değişmez).
- 3. satırda kimlik değiştirici açılmaz.
- 8, 9 ve 12. satırlar ile 11. satır arasındaki tutarsızlık (aynı amaçlı girişlerden biri korumalı, üçü korumasız) ürün sorusu olarak raporda yer alır.
- 26. satır bugün kalır (bilinen hata).

### TC-ROL-002 · Hasta kimliği

- **Öncelik:** P1 · **Rol:** Hasta · **İlgili risk:** #4
- **Ön koşul ve test verisi:** Hasta test hesabı (yalnız kişisel kimlik).
- **Teknik:** Karar tablosu: rol × işlem, "Hasta" sütunu.
- **Otomasyon:** Kısmen: `maestro/flows/auth/patient-sign-in.yaml` ve `maestro/flows/account/patient-you-panel.yaml` kişisel panoyu (1), `maestro/flows/account/patient-settings.yaml` Ayarlar'ı (2) kontrol eder. Kalanı yazılabilir (1'de uzun basış, 4). Engel: erişilebilirlik düzeltmesi (3: Hesabım penceresi).

**Adımlar**
1. Giriş yap. Sen sekmesini aç; Sen sekmesine uzun bas.
2. Sen → ayar simgesi → "Ayarlar" menüsünün satırlarını oku.
3. Ana Sayfa'da kimlik çipine dokun → "Hesabım".
4. `medifinder://payment/result?status=return` bağlantısını aç.

**Beklenen sonuç**
- 1: Kişisel pano: "Profilini tamamla" (profil %100 değilse), "Sağlığım", "Gönderilerim", "Konsültasyonlar", "İlaçlar", "Randevular". "İşletmem", plan ve kredi kartları yok. Tek kimlikli hesapta uzun basış bir şey açmaz.
- 2: "Hesap bilgileri", "Bilgilerim", "Uygulama ayarları", "Çıkış yap". "Profesyonel bilgiler" ve "İşletme bilgileri" yok.
- 3: "Profil değiştir" satırı ve "Profil ekle".
- 4: "Planım" açılır (kullanıcı ödeme yüzeyi); "Liste sıralamaları" bölümü yoktur. Ekranın içeriğini not et (doğrulanmalı: hastaya ne gösterilmeli).

### TC-ROL-003 · Hekim kimliği

- **Öncelik:** P1 · **Rol:** Hekim · **İlgili risk:** #4, #5
- **Ön koşul ve test verisi:** Hekim test hesabı (onaylı bağımsız hekim; hiçbir kuruma üye değil).
- **Teknik:** Karar tablosu: rol × işlem, "Hekim" sütunu.
- **Otomasyon:** Otomatik: `maestro/flows/roles/practitioner-business-menu.yaml` (1–4); 2'deki Atlas bildirimini bilinen hata testi `maestro/flows/roles/practitioner-atlas-articles-message.yaml` izler (BUG-024).

**Adımlar**
1. Giriş yap → Sen → "İşletmem".
2. "Genel özellikler" ve "Gelişmiş özellikler" satırlarını oku; "Yakında" rozetli satırlara dokun; "Atlas Makaleleri"ne dokun.
3. Ayarlar menüsünü oku.
4. Sen → "Aktif plan" kartı → "Planım".

**Beklenen sonuç**
- 2: Genel: "Gönderilerim", "Lead havuzu", "Konsültasyonlar", "Açık sorular", "Mesajlar", "Medya", "Değerlendirmeler", "Gelen davetler", "Kaydedilenler" ("Ekip" yok). Gelişmiş: "Abonelikler", "Faturalama", "Atlas Makaleleri" ("Pro"), "Web siteleri", "Reklamlar", "Öne Çık" ("Yakında", dokunulamaz).
- "Atlas Makaleleri"ne dokununca çıkan bildirim "Kredi satın alma çok yakında" / "Bu özellik kısa süre içinde hizmetinizde olacak." diyor (olası metin hatası: Atlas için kredi metni).
- 3: "Hesap bilgileri", "Bilgilerim", "Profesyonel bilgiler", "Uygulama ayarları", "Çıkış yap".
- 4: "Planım"da "Liste sıralamaları" bölümü var.

**Gözlenen (2026-10-27, `9992edf8`, onaylanan hekim başvurusunun hesabı):** 1–4 beklendiği gibi. "Atlas Makaleleri"nin bildirimi gerçekten kredi metni (BUG-024). Hekim onayından sonra hesabın ayrı bir hasta kimliği kalmıyor: ana kimlik "Ana · Aile Hekimliği" oluyor ve Sen panosu profesyonel panoya dönüyor; "Sağlığım" yerinde duruyor.

### TC-ROL-004 · Kurum yöneticisi

- **Öncelik:** P1 · **Rol:** Kurum yöneticisi · **İlgili risk:** #4, #5
- **Ön koşul ve test verisi:** Kurum yöneticisi test hesabı; aktif kimlik kurum.
- **Teknik:** Karar tablosu: rol × işlem, "Kurum yöneticisi" sütunu.
- **Otomasyon:** Kısmen: `maestro/flows/roles/provider-admin-business-menu.yaml` (1'in satır listesi ve Ekip ekranı). Kalanı yazılabilir (1'de satırları tek tek açma, 2–4, adım 3'te değiştirilen alan eski hâline döner).

**Adımlar**
1. Kurum kimliğiyle Sen → "İşletmem"; her satırı aç ve geri dön.
2. Mesajlar sekmesini aç; İşletmem > "Mesajlar"ı aç.
3. Ayarlar menüsünü oku; "İşletme bilgileri" altında bir alanı değiştirip kaydet, sonra eski hâline getir.
4. İşletmem > "Faturalama".

**Beklenen sonuç**
- 1: Bütün satırlar açılır; üye uyarısı çıkmaz. "Ekip" var, "Gelen davetler" yok.
- 2: İkisi de kurumun gelen kutusunu gösterir; kişisel sohbetler görünmez.
- 3: "Hesap bilgileri", "İşletme bilgileri", "İşletme detayları", "Uygulama ayarları", "Çıkış yap"; kayıt "Güncellendi" / "Değişiklikleriniz kaydedildi."
- 4: Stripe faturalama portalı web görünümünde açılır (test ortamı).

**Gözlenen (2026-10-27 16:53, `9992edf8`, hekim hesabının onaylanan kliniği):** 1'in ilk kısmı beklendiği gibi. İşletmem satırları: Lead havuzu, Konsültasyonlar, Açık sorular, Mesajlar, Medya, Değerlendirmeler, Ekip, Kaydedilenler; "Gelen davetler" ve "Gönderilerim" yok. Satırlar tek tek açılmadı; 2–4 koşulmadı.

### TC-ROL-005 · Kurum üyesi: yönetim işlemleri kapalı

- **Öncelik:** P0 · **Rol:** Kurum üyesi · **İlgili risk:** #4, #5, #1
- **Ön koşul ve test verisi:** Kurum üyesi test hesabı; aktif kimlik üyesi olduğu kurum (Profil değiştir listesinde "üye · hekim profili").
- **Teknik:** Karar tablosu: rol × işlem, "Kurum üyesi" sütunu.
- **Otomasyon:** Engelli. Engel: test hesabı (kurum üyesi hesabı yok).

**Adımlar**
1. Sen panosunda "Aktif plan", kredi ve lead kartlarına, son lead kartlarındaki "İncele" / "Satın al" / "Mesaj"a ve "Tümünü gör"lere dokun.
2. İşletmem'de "Lead havuzu", "Konsültasyonlar", "Mesajlar", "Abonelikler", "Faturalama" ve plan kartındaki "Planı yönet"e dokun.
3. "Medya"yı aç; yükleme ve silmeyi dene.
4. "Ekip"i aç; "Üye davet et", "Üyeleri yönet", "Planı yükselt", başka bir üyenin ⋯ menüsü ve uzun basış.
5. Kendi satırının ⋯ menüsünü aç ve vazgeç.

**Beklenen sonuç**
- 1–4: Her dokunuşta üye uyarısı ("Bu işlem için yetkin yok" / "Bu işlemi yalnız kurum yöneticisi yapabilir.") çıkar; ekran açılmaz, işlem yapılmaz.
- Hiçbir yerde kredi bakiyesi, plan ayrıntısı, fatura ya da lead satın alma bilgisi görünmez. Plan kartının adı ve rozeti boş kalıyor (olası görsel hata).
- 3: Medya listelenir, yükleme ve silme kapalı.
- 4: Ekip listesi görünür.
- 5: Menü açılır (kurumdan ayrılma serbest; TC-ROL-019).
- Kimlik değiştirildikten hemen sonraki kısa sürede (üyelik bilgisi yüklenmeden) bir yönetim işlemine dokun: uyarı yine çıkmalı (doğrulanmalı; kodda bu pencerede kişi ne yönetici ne üye sayılıyor).

### TC-ROL-006 · Kimlik değiştirme

- **Öncelik:** P0 · **Rol:** Kurum yöneticisi (kişisel + kurum kimliği) · **İlgili risk:** #4, #6
- **Ön koşul ve test verisi:** Kurum yöneticisi test hesabı; bir hastanın kuruma ve aynı hesabın kişisel kimliğine birer mesaj göndermiş olması (kapsamı ayırt etmek için).
- **Teknik:** Durum geçişi: aktif kimlik kişisel ↔ kurum.
- **Otomasyon:** Kısmen: `maestro/flows/roles/provider-admin-business-menu.yaml` Sen'deki isim menüsünden kuruma geçip Sen ve İşletmem'i kontrol eder (3'ün bir kısmı). Kalanı yazılabilir (3'te Mesajlar ve Bildirimler, 5–6, geçişler isim menüsüyle). Engel: erişilebilirlik düzeltmesi (1–2, 4, 7: Hesabım ve uzun basış pencereleri).

**Adımlar**
1. Kişisel kimlikle giriş yap. Ana Sayfa kimlik çipi → "Hesabım" → "Profil değiştir" ("Hasta / Hekim / Kurumsal profil").
2. Kurum satırına dokun.
3. Sen, İşletmem, Mesajlar ve Bildirimler sekmelerine bak.
4. "Sen" sekmesine uzun bas → "Profil değiştir" / "Yönetmek istediğin profili seç" → "bireysel profil".
5. Sen ve Mesajlar'a bak.
6. Kurum kimliğine geçip uygulamayı kapat-aç.
7. Hızlıca art arda iki kez uzun basıp iki farklı satıra dokun.

**Beklenen sonuç**
- 1: Açıklama "Aynı hesaba bağlı profiller arasında geçiş yapabilirsin; mesajlar ve teklifler her profilde ayrı tutulur." Satırların alt yazısı kişisel profilde e-posta, kurumda kurumun kategorisidir.
- 4: Bu pencerede alt yazılar "bireysel profil", "yönetici profili", "sağlık profesyoneli" gibidir.
- 2: "Kurumsal profile geçiliyor…" / "Teklifler ve mesajlar yükleniyor" (en az 0,7, en çok 6 sn), sonra Ana Sayfa.
- 3: Profesyonel Sen panosu; Mesajlar'da yalnız kuruma gelen sohbet; bildirimler kurum kapsamında.
- 5: Kişisel pano ve kişisel sohbet; kuruma gelen sohbet görünmez.
- 6: Aktif kimlik korunur (doğrulanmalı).
- 7: Pencereler üst üste binmez, uygulama kilitlenmez; son seçilen kimlik aktif olur.

### TC-ROL-007 · Bekleyen başvurulu kimlik

- **Öncelik:** P2 · **Rol:** Hasta (incelemede kurum başvurusu var) · **İlgili risk:** #4, #10
- **Ön koşul ve test verisi:** TC-ROL-009 ile başvurusu gönderilmiş, henüz onaylanmamış hesap.
- **Teknik:** Denklik sınıfları: aynı bekleyen kimliğe üç farklı seçiciden giriş.
- **Otomasyon:** Engelli. Engel: test verisi (onay bekleyen başvurusu olan hesap); erişilebilirlik düzeltmesi (1–2: uzun basış ve Hesabım pencereleri).

**Adımlar**
1. Sen sekmesine uzun bas; bekleyen satıra dokun.
2. Hesap menüsü → "Profil değiştir"; "Doğrulama bekleniyor" yazan satıra dokun.
3. Sen panosunun başlığındaki açılır menüden "İncelemede" rozetli satırı seç; "Profil önizlemesini gör".

**Beklenen sonuç**
- 1: Satır soluk; dokununca pencere kapanır, Sen sekmesi açılır, kimlik değişmez.
- 2: "Başvurularım" açılır.
- 3: "Profiliniz onay sürecinde" bandı, kısayollar pasif. Sahiplenme başvurusunda "Başvuru önizlemesi" açılır; yeni kurum başvurusunda düğme gizlidir.
- Üç seçicinin farklı davranması ürün sorusu olarak raporda yer alır.

**Gözlenen (2026-10-27, `9992edf8`, hasta test hesabı):** 2 ve 3 beklendiği gibi. Hekim başvurusunun "Doğrulama bekleniyor" satırı da "Başvurularım"ı açıyor, ama orada hekim başvurusu yok (BUG-019). 1 koşulmadı.

### TC-ROL-008 · Kurum üyesi olarak yazma işlemleri

- **Öncelik:** P1 · **Rol:** Kurum üyesi · **İlgili risk:** #4, #8
- **Ön koşul ve test verisi:** Kurum üyesi hesabıyla en az bir kişisel sohbet; kurumda cevap bekleyen bir soru ve yanıtlanmamış bir değerlendirme.
- **Teknik:** Denklik sınıfları: arayüzde açık ama sunucuda kurum adına giden yazma işlemleri.
- **Otomasyon:** Engelli. Engel: test hesabı (kurum üyesi); test verisi (cevap bekleyen soru, yanıtlanmamış değerlendirme); onay gerekli (2–3: yanıtlar herkese görünür).

**Adımlar**
1. Kurum (üye) kimliğinde Mesajlar sekmesinden bir sohbeti aç, mesaj gönder.
2. İşletmem > "Açık sorular" → bir soruyu yanıtla.
3. İşletmem > "Değerlendirmeler" → bir yorumu aç → yanıt yaz.
4. Ayarlar > "İşletme bilgileri" → bir alanı değiştirip kaydet.

**Beklenen sonuç**
- Doğru davranış: işlem ya kişisel kimlikle başarılı olur ya da anlaşılır bir yetki mesajı çıkar.
- Kod bu isteklerin hepsini kurum adına gönderiyor (`acting_as=provider`); sunucu 403 dönerse 1'de yazılan metin sessizce kaybolur, 3'te "Cevap gönderilemedi. Lütfen tekrar deneyin." çıkar. Her adımın sonucunu kaydet.
- 1: Kendi mesajın sağda (kendi balonun gibi) görünmeli; kod sahipliği kurum kimliğine göre karşılaştırdığı için solda görünebilir ve uzun basışla silinemeyebilir (doğrulanmalı).

### TC-ROL-009 · Yeni kurum sayfası başvurusu (klinik)

- **Öncelik:** P0 · **Rol:** Hasta → başvuru sahibi · **İlgili risk:** #10
- **Ön koşul ve test verisi:** Tek kullanımlık kişisel hesap (TC-GIRIS-003); kodu okunabilen kurumsal e-posta adresi; 1 MB civarı bir PDF belge; apiv3'te olmayan bir klinik adı. Başvuru sonradan panelden reddedilerek temizlenir.
- **Teknik:** Durum geçişi: başvuru yok → beklemede.
- **Otomasyon:** Engelli. Engel: onay gerekli (başvuru MediFinder ekibine gider); e-posta kodu (7: kurumsal e-postaya gelen kod); erişilebilirlik düzeltmesi (ülke, şehir ve kod pencereleri).

**Adımlar**
1. Sen → başlıktaki "Profesyonel profil ekle" (ya da karşılamada "Profesyonel sayfa ekle" > "Sayfa ekle").
2. "Sayfanı bulalım": klinik adını yaz; sonuç yoksa "Profil/kurumunuzu bulamadınız mı? Şimdi ekleyin."e dokun.
3. "Ne tür bir sayfa oluşturuyorsun?" → "Klinik / poliklinik".
4. Kurum adı, sayfa künyesi, ülke, şehir, web sitesi; künye için "Müsait." yazısını bekle → "Devam".
5. Birincil kategori ve en az bir ikincil kategori (hizmetler isteğe bağlı) → "Devam".
6. Kurumsal e-postayı yaz, belgeyi yükle; yükleme bitince "Gönder".
7. E-postaya gelen kodu gir.
8. Karşılama ekranında "Profilini tamamlamaya başla".
9. Hesap menüsü → "Profil değiştir"; "Doğrulama bekleniyor" yazan satıra dokun ("Başvurularım" açılır).

**Beklenen sonuç**
- 2: En az 2 karakterden sonra arama yapılır; listeden seçim olmadan "Devam et" pasif.
- 4: Künyede "Müsaitlik kontrol ediliyor…" → "Müsait."
- 6: Belge yüklenene kadar "Gönder" pasif.
- 7: Kod doğrulanınca başvuru gönderilir.
- 8: Kurum karşılamasında "Hesabınız aktivasyon öncesinde inceleniyor" bölümü.
- 9: Listede "Doğrulama bekleniyor" satırı; "Başvurularım"da "Beklemede" rozetli satır, rol satırında "Diğer" (uygulama başvuruda rol göndermiyor).
- Başvuru reddedilene ya da onaylanana kadar kurum kimliği seçilemez (TC-ROL-015).

**Gözlenen (2026-10-27, `9992edf8`, hasta test hesabı):** Başvuru gitti; 2, 4, 7, 8 ve 9 beklendiği gibi. Bekleyen kurum kimliği seçilebiliyor ama yalnız önizleme açıyor: "Profiliniz onay sürecinde", İşletmem pasif. Ayrıca:
- 4'te "Kurum adı" 2'de yazılan adla gelmiyor (BUG-020).
- 4'te "Devam" kişisel hesabı güncelliyor (BUG-018, TC-ROL-014).
- Galeriden seçilen belge WebP olarak yükleniyor (BUG-021).
- Klavye açıkken sonuçlar örtülüyor (BUG-023).

6'ya (belgeden önce "Gönder"in pasifliği) bakılmadı.

### TC-ROL-010 · Bağımsız hekim başvurusu

- **Öncelik:** P1 · **Rol:** Hasta → hekim başvurusu · **İlgili risk:** #10
- **Ön koşul ve test verisi:** Tek kullanımlık kişisel hesap; kurumsal e-posta; PDF belge. İkinci denemede aynı hesap (başvurusu bekleyen).
- **Teknik:** Denklik sınıfları: başvurusu olmayan, başvurusu bekleyen, zaten hekim olan hesap.
- **Otomasyon:** Kısmen: `maestro/flows/roles/practitioner-cannot-reapply.yaml` (5). Engel: onay gerekli (1–3: başvuru MediFinder ekibine gider); e-posta kodu (3: başvuru kodu); erişilebilirlik düzeltmesi (2: uzmanlık seçicileri).

**Adımlar**
1. "Profesyonel profil ekle" → "Şimdi ekleyin." → "Bağımsız hekim".
2. Uzmanlık ekranında "Uzmanlık türü", "Profesyonel unvan", "Ana uzmanlık" seç → "Devam".
3. Hizmetleri seç → belge ve kurumsal e-posta → "Gönder" → kod.
4. Aynı hesapla tekrar "Profesyonel profil ekle".
5. Hekim test hesabıyla (onaylı hekim) aynı yolu dene.
6. "Başvurularım"ı aç.

**Beklenen sonuç**
- 2: "Uzmanlık türü" her zaman zorunlu; unvan ve ana uzmanlık listesi doluysa onlar da zorunlu.
- 3: Hekim akışında kategori adımı yoktur.
- 4: "Sayfanı bulalım"da hekim sonuçları gizlenir ve "Bağımsız hekim başvurunuz incelemede." yazar; "Bağımsız hekim" kartı kilitlidir, aynı metni gösterir.
- 5: Kart kilitli: "Zaten bağımsız hekim profiliniz var."
- 6: Hekim başvurusu listelenmez ("Bekleyen başvuru yok."). Bilinen davranış; kullanıcıyı buraya yönlendiren kart ve bildirimler varken ürün sorusu.
- Uzmanlık listeleri yüklenemezse alanlar zorunlu olmaktan çıkıyor ve başvuru eksik veriyle ilerliyor (olası hata; geliştirici desteğiyle denenebilir).

**Gözlenen (2026-10-27, `9992edf8`, hasta test hesabı):** Başvuru gitti (sunucu 201). 3, 4 ve 6 beklendiği gibi. 2'de zorunluluk denenmedi, üç alan doldurulup geçildi. Ayrıca:
- Kod girilince başvurunun alındığı söylenmiyor, genel karşılama çıkıyor (BUG-019).
- Hizmet ekranının açıklaması kategoriden söz ediyor (BUG-022).
- Hekim sayfası hesabın adıyla açılıyor; akış ad sormuyor.

5, aynı gün başvuru onaylandıktan sonra koşuldu: arama ekranında ve "Bağımsız hekim" kartında "Zaten bağımsız hekim profiliniz var." yazıyor, kart kilitli.

### TC-ROL-011 · Başvuru formu sınırları

- **Öncelik:** P1 · **Rol:** Hasta → başvuru sahibi · **İlgili risk:** #10
- **Ön koşul ve test verisi:** TC-ROL-009 akışı; belgeler: 19 MB PDF, 21 MB PDF, `.txt`, `.docx`.
- **Teknik:** Sınır değer analizi (künye 3–50, ikincil kategori 5, belge 20 MB) ve denklik sınıfları (dosya türleri).
- **Otomasyon:** Engelli: 1–5 (sayfa künyesi) bugün yazılabilir. Engel: erişilebilirlik düzeltmesi (6–16'ya geçmek için ülke ve şehir seçicileri); e-posta kodu (16: kod isteği).

**Adımlar**
Her satırı ilgili adımda uygula.

| # | Alan | Değer | Beklenen |
|---|---|---|---|
| 1 | Sayfa künyesi | `ab` | "En az {{count}} karakter kullanın." (3) |
| 2 | Sayfa künyesi | 3 ve 50 karakter | Müsaitlik kontrolü yapılır |
| 3 | Sayfa künyesi | 51 karakter | "Bu künye çok uzun." |
| 4 | Sayfa künyesi | alınmış bir künye | "Bu künye zaten alınmış." ve öneriler |
| 5 | Sayfa künyesi | kendi kullanıcı adın | "Bu künye sizin hesabınıza ait. Kurum için başka bir tane seçin." |
| 6 | İkincil kategori | hiçbiri (seçenek varken) | "Devam" ilerlemez |
| 7 | İkincil kategori | 5 | Kabul |
| 8 | İkincil kategori | 6. seçim | "Hata" / "En fazla {{max}} ikincil kategori seçebilirsiniz." (5) |
| 9 | Belge | yok | "Gönder" pasif |
| 10 | Belge | 19 MB PDF | Kabul |
| 11 | Belge | 21 MB PDF | "Geçersiz dosya" / "Maksimum dosya boyutu 20MB'dir." |
| 12 | Belge | `.txt` | "Geçersiz dosya" / "Desteklenmeyen dosya türü…" |
| 13 | Belge | `.docx` | Kabul (ekrandaki ipucu "PDF, JPG veya PNG · en fazla 20 MB" diyor; olası metin hatası) |
| 14 | Kurumsal e-posta | boş | "Kurumsal e-posta adresini gir." |
| 15 | Kurumsal e-posta | `klinik@` | "Lütfen geçerli bir e-posta adresi gir." |
| 16 | Kod | art arda dört kez tekrar iste | Sunucunun metni ya da "Doğrulama kodu gönderilemedi. Lütfen tekrar dene." (dakikalık sınır sunucuda; doğrulanmalı) |

**Beklenen sonuç**
- Her satır tablodaki gibi; hatalı satırlarda başvuru gönderilmez.

### TC-ROL-012 · Var olan sayfayı sahiplenme

- **Öncelik:** P1 · **Rol:** Hasta → sahiplenme başvurusu · **İlgili risk:** #10
- **Ön koşul ve test verisi:** apiv3'te sahibi olmayan bir klinik kaydı (geliştiriciden); kurumsal e-posta; yetki belgesi (PDF). Başvuru sonra panelden reddedilir.
- **Teknik:** Denklik sınıfları: ilk başvuru, bekleyen başvuru varken, zaten bağlı olunan sayfa.
- **Otomasyon:** Engelli: 4 bugün yazılabilir. Engel: test verisi (sahibi olmayan klinik kaydı); onay gerekli (2–3: sahiplenme başvurusu ekibe gider).

**Adımlar**
1. "Profesyonel profil ekle" → "Sayfanı bulalım"da kaydı ara ve seç → "Devam et".
2. Kurumsal e-posta ve belge → "Gönder" (sunucu isterse kod).
3. Aynı kaydın profiline git; "Bu kliniği siz mi yönetiyorsunuz?" şeridinde "Sahiplen" → tekrar gönder.
4. Kurum yöneticisi test hesabıyla kendi kurumunu sahiplenmeyi dene.

**Beklenen sonuç**
- 2: Belge yokken "Yetkini gösteren bir belge yükle."; düğme sırasıyla "Belge yükleniyor..." ve "Gönderiliyor..." olur; başvuru gider.
- 3: "Bu sayfa için bekleyen bir başvurun zaten var. İnceleme bitince haber vereceğiz."
- 4: "Bu sayfayla zaten ilişkilisin" ekranı ve "Hesabıma git".

### TC-ROL-013 · Taslak başvuru engeli

- **Öncelik:** P2 · **Rol:** Başvuru sahibi · **İlgili risk:** #10
- **Ön koşul ve test verisi:** Taslak (yarım) başvurusu olan hesap: web panelinde yarım bırakılmış ya da geliştiricinin hazırladığı.
- **Teknik:** Durum geçişi: taslak → (yeni başvuru denemesi) engel.
- **Otomasyon:** Engelli. Engel: test verisi (taslak başvurusu olan hesap).

**Adımlar**
1. Uygulamadan yeni bir başvuru gönder.
2. "Başvurumu tamamla"ya dokun; uygulamaya dön; "Hesabıma git".

**Beklenen sonuç**
- 1: "Taslak başvurun seni bekliyor" ekranı.
- 2: Tamamlama sayfası sistem tarayıcısında açılır; "Hesabıma git" Sen sekmesini açar.

### TC-ROL-014 · Başvuru kişisel hesabı değiştirmemeli

- **Öncelik:** P1 · **Rol:** Hasta → başvuru sahibi · **İlgili risk:** #10, #13
- **Ön koşul ve test verisi:** Kişisel konumu ve web sitesi dolu bir hesap.
- **Teknik:** Denklik sınıfları: başvuruda farklı ülke/şehir; boş web sitesi.
- **Otomasyon:** Engelli: bilinen hata BUG-018 yüzünden değişen kişisel konum test sonunda geri alınmalı. Engel: erişilebilirlik düzeltmesi (2: ülke ve şehir seçicileri pencere içinde).

**Adımlar**
1. Ayarlar > "Hesap bilgileri" > "Konum" değerini (ve web sitesi görünüyorsa onu) not et.
2. TC-ROL-009'un 1–4. adımlarında başka bir ülke ve şehir seç, web sitesini boş bırak, "Devam".
3. Akışı bırak, Ayarlar > "Hesap bilgileri"ne dön.

**Beklenen sonuç**
- Kişisel konum ve web sitesi değişmemiş olmalı; ekran da "Kişisel hesabının bilgileri etkilenmez." diyor.
- Olası hata: kod bu adımda kişisel hesabı güncelliyor (`PATCH /user/update/`, boş web sitesi `null`). Değer değiştiyse yüksek önemle hata kaydı aç.

**Gözlenen (2026-10-27 17:37, `9992edf8`, hasta test hesabı): Kaldı (BUG-018).** Kişisel konum "İzmir, Türkiye" idi. 2. adımda "Türkiye / İstanbul" seçilip "Devam"a basıldı; `PATCH /api/user/update/` gitti, 200 döndü. 3. adımda konum "İstanbul, Türkiye" oldu. Web sitesi bu hesapta görünmüyor, denenmedi. Konum sonra Hesap bilgileri > Konum'dan yeniden "İzmir" yapıldı.

### TC-ROL-015 · Başvuru durumları ve onay sonrası

- **Öncelik:** P1 · **Rol:** Başvuru sahibi · **İlgili risk:** #10, #4
- **Ön koşul ve test verisi:** TC-ROL-009'un başvurusu; geliştirici ya da panel durumu değiştirir.
- **Teknik:** Durum geçişi: `pending` → `needs_info` / `approved` / `rejected`.
- **Otomasyon:** Engelli. Engel: test verisi (başvuru durumunu panelden değiştirme); onay gerekli (yeni başvuru gerekir); e-posta kodu (başvuru kodu).

**Adımlar**
1. Beklemedeyken: Sen başlığından incelemedeki profili seç → Ayarlar → "İşletme bilgileri"nde ad, tür ya da konumu değiştir.
2. Panelden "bilgi iste" (`needs_info`).
3. Panelden onay (`approved`).
4. Ayrı bir başvuruyu panelden reddet (`rejected`).

**Beklenen sonuç**
- 1: Değişiklik kaydedilir ("Güncellendi" / "Değişiklikleriniz kaydedildi."). Sahiplenme başvurusunda bu satırlar kilitli.
- 2: Kart incelemede kalır; panelin notu hiçbir ekranda gösterilmiyor (doğrulanmalı: kullanıcı neyi düzelteceğini nereden öğreniyor).
- 3: Kurum kimliği seçilebilir hâle gelir; Sen > İşletmem açılır. Bildirim dokununca "Başvurularım"ı açar (TC-BILDIRIM-005).
- 4: Bekleyen kart kaybolur.

**Gözlenen (2026-10-27, `9992edf8`, hekim başvurusu onaylandı):**
- Bildirim geldi: "Doğrulanmış rozetiniz aktif. Profilinizi tamamlayarak öne çıkın."
- Uygulama yeniden açılınca ana kimlik hekim oldu: avatarda yeşil onay rozeti, "Free, Aktif plan" ve "İşletmem" var. Hekim ayrı bir kimlik olarak kalmadı.
- Kurum başvurusu 16:41'e kadar "Beklemede" kaldı.
- Kurum başvurusu 16:41–16:51 arasında onaylandı ve 3. adım geçti. İsim menüsünde "İncelemede" rozeti kalktı, kurum kimliği seçildi ve İşletmem açıldı ("Ekip" satırıyla).
- Kurum onayının bildirimi: "Doğrulanmış rozetiniz aktif. Ekibinizi ekleyin, profili tamamlayın."
- Onaydan sonra da ana sayfadaki "İncelemede – Profilin doğrulanıyor" kartı kalıyor (BUG-025).

### TC-ROL-016 · Ekibe hekim daveti ve kabul

- **Öncelik:** P1 · **Rol:** Kurum yöneticisi; hekim · **İlgili risk:** #4, #5
- **Ön koşul ve test verisi:** Boş koltuğu olan kurum (koltuk sayısını not et); kuruma üye olmayan hekim hesabı; ikinci ve üçüncü davet için iki hekim daha (ya da aynı hekime sırayla).
- **Teknik:** Durum geçişi (davet: gönderildi → kabul / ret / iptal) ve sınır değer analizi (son boş koltuk, dolu koltuk).
- **Otomasyon:** Engelli. Engel: test hesabı (kuruma üye olmayan ikinci bir hekim hesabı).

**Adımlar**
1. Yönetici: İşletmem > "Ekip". Koltuk kartını oku → "Üye davet et".
2. "Üye ekle"de hekimi ara, seç, gönder.
3. Hekim: İşletmem > "Gelen davetler" → "Bekleyen istekler"de "Ekip daveti" → "Kabul et".
4. Yönetici: Ekip ekranına dön.
5. Koltuklar dolunca yeni bir davet dene.
6. İkinci daveti hekim "Reddet"sin; üçüncü daveti yönetici satırdaki ⋯ → "Daveti iptal et" ile iptal etsin.

**Beklenen sonuç**
- 1: "{used} / {{count}} koltuk", "{{count}} koltuk boş"; koltuk doluysa sayı kırmızı.
- 2: "Davet gönderildi" / "Uzman kabul ettiğinde ekibinize katılacak."; ekipteki kişiler "Ekipte", davetliler "Davet bekliyor" ve seçilemez.
- 3: "Ekibe katıldınız" / "{{name}} ekibine eklendiniz."; hekimin kimlik listesinde kurum ("üye · hekim profili") belirir.
- 4: Hekim "Aktif" sekmesinde; boş koltuk bir azalır.
- 5: "{{total}} koltuğun tamamı dolu. Yeni üye davet etmek için planını yükselt." ve "Planı yükselt" (Planım'a gider). Gönderim yine de denenebiliyor: sunucunun yanıtını kaydet (doğrulanmalı).
- 6: "Davet reddedildi"; iptalde "Davet iptal edildiğinde koltuk anında boşa çıkar." → "Davet iptal edildi". Kapanan davetler yalnız "Tümü" sekmesinde, menüsüz görünür.

### TC-ROL-017 · Davet bağlantısıyla ekibe katılma

- **Öncelik:** P1 · **Rol:** Kurum yöneticisi; hekim; misafir · **İlgili risk:** #4, #9
- **Ön koşul ve test verisi:** Bekleyen en az bir daveti olan kurum (bağlantı penceresine yalnız oradan girilir); kuruma üye olmayan hekim hesabı.
- **Teknik:** Denklik sınıfları: geçerli, iptal edilmiş, zaten ekipte, koltuk dolu, misafir.
- **Otomasyon:** Kısmen: `maestro/flows/roles/deeplink-team-invite-invalid.yaml` uydurma bağlantının uyarısını kontrol eder, https biçimi TC-BILDIRIM-007'de. Engel: test hesabı (kuruma üye olmayan hekim, 5 için bir hekim daha); erişilebilirlik düzeltmesi (1: davet linki penceresi).

**Adımlar**
1. Yönetici: Ekip → bekleyen davetin ⋯ → "Davet linkini kopyala" → pencerede "Kopyala".
2. Hekim: bağlantıyı aç (simülatörde `medifinder://team-invite/<kod>`).
3. "Ekibe katıl".
4. Aynı bağlantıyı tekrar aç.
5. Yönetici "Linki iptal et"; başka bir hekim eski bağlantıyı açar. Yönetici "Yeni link üret"; eski bağlantı tekrar denenir.
6. Koltuklar doluyken yeni bağlantıyla katılmayı dene.
7. Misafirken bağlantıyı aç.

**Beklenen sonuç**
- 1: Pencere "Linki alan herkes ekibine hekim olarak katılır ve bir koltuk kullanır."; "Kopyala" 2 sn "Kopyalandı" gösterir; "{{date}} tarihine kadar geçerli", "Link 7 gün geçerlidir. Yeni link üretmek eskisini iptal eder."
- 2: "Ekip daveti" / "{{provider}} seni ekibine davet etti." / "{{date}} tarihine kadar geçerli"; "Ekibe katıl" ve "Şimdi değil".
- 3: "{{provider}} ekibine katıldın" ve "Ana sayfaya git"; pencerede "Bu linkle {{count}} kişi katıldı" artar.
- 4: "Zaten bu ekiptesin."
- 5: İki durumda da "Bu davet linkinin süresi dolmuş ya da iptal edilmiş." Pencerede "Link iptal edildi". Bilinen bulgu (`docs/STATUS.md`): hata ekranında başlık ve düğme yok; kullanıcının ekrandan nasıl çıktığını (kenardan kaydırma çalışıyor mu) yaz.
- 6: "Bu ekipte boş koltuk kalmamış." Olası hata: aynı anda "Plan limitine ulaşıldı" / "Abonelik al" bildirimi de çıkabiliyor (koltuk hatası plan limiti koduyla geliyor); katılmak isteyen hekime abonelik önerilmesi hata kaydına yazılır.
- 7: Düğme "Katılmak için giriş yap" → giriş ekranı. Girişten sonra davet ekranına kendiliğinden dönülmüyor (doğrulanmalı).

### TC-ROL-018 · Üye çıkarma ve geri alma

- **Öncelik:** P1 · **Rol:** Kurum yöneticisi · **İlgili risk:** #4, #5
- **Ön koşul ve test verisi:** En az üç üyeli ekip (test hekimleri).
- **Teknik:** Sınır değer analizi (10 sn geri alma süresi: 5. sn, 10 sn sonrası) ve durum geçişi (üye → çıkarılıyor → geri alındı / çıkarıldı).
- **Otomasyon:** Engelli. Engel: test hesabı (ekipte en az üç test hekimi); erişilebilirlik düzeltmesi (çıkarma onay pencereleri).

**Adımlar**
1. Bir üyenin ⋯ → "Takımdan çıkarılsın mı?" → "Takımdan çıkar".
2. Alttaki şeritte 5. saniyede "Geri al"a dokun.
3. Aynı üyeyi tekrar çıkar ve 12 saniye bekle.
4. Başka bir üyeyi çıkar ve 10 saniye dolmadan ekrandan çık.
5. Kalan iki üyeyi 10 saniye içinde art arda çıkar ve "Geri al"a dokun.
6. "Üyeleri yönet" → birden çok üye seç → "Çıkar".

**Beklenen sonuç**
- 1: Şerit "{{name}} takımdan çıkarıldı. 1 koltuk boşaldı." ve "Geri al · {{seconds}} sn" geri sayar.
- 2: Üye ekipte kalır, istek gitmez.
- 3: Üye listeden düşer, koltuk boşalır; üyenin hesabında kurum kimliği kaybolur.
- 4: Ekrandan çıkılsa da çıkarma gerçekleşir (bilinen davranış; ürün kararı).
- 5: Yalnız sonuncu geri alınır, ilk çıkarma yine gerçekleşir ve geri sayım sıfırlanmaz (olası hata).
- 6: "Seçilenler çıkarılsın mı?" (geri alınamaz) → çıkarma.

### TC-ROL-019 · Kurumdan ayrılma ve davet yönetimi

- **Öncelik:** P2 · **Rol:** Kurum üyesi; kurum yöneticisi · **İlgili risk:** #4
- **Ön koşul ve test verisi:** Kurum üyesi hesabı; bekleyen bir davet.
- **Teknik:** Durum geçişi: üye → ayrıldı; davet → yeniden gönderildi.
- **Otomasyon:** Engelli. Engel: test hesabı (kurum üyesi ve davet edilecek hekim); erişilebilirlik düzeltmesi (davetin ⋯ penceresi).

**Adımlar**
1. Üye: kurum kimliğinde Ekip → kendi satırının ⋯ → onayla.
2. Yönetici: bekleyen davetin ⋯ → "Daveti yeniden gönder"; 10 dakika dolmadan tekrar.
3. Yönetici: birden çok davet seç → "Daveti yenile".

**Beklenen sonuç**
- 1: Üye kurumdan çıkar; aktif kimlik kişisel kimliğe düşer; kurum satırı kimlik listesinden kalkar.
- 2: İlki "Davet yeniden gönderildi" / "{{name}} yeniden bilgilendirildi."; ikincisinde sunucunun metni ya da genel hata (sunucu 10 dakika içinde 429 dönüyor; Türkçe özel metin yok).
- 3: "{{count}} davet yenilendi." ya da ilk hatanın metni.
