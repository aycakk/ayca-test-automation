# Hata kaydı: Kurum sayfası formu "Kişisel hesabının bilgileri etkilenmez" diyor ama "Devam et" kişisel hesabın konumunu ve web sitesini değiştiriyor

| | |
|---|---|
| Önem | Orta |
| Öncelik | Sonraki sürümde |
| Paket | 1.6.6 (248), commit `9ad24e77` |
| Ortam | Test (apiv3) |
| Cihaz | Emülatör "MF_QA_Pixel" (Android 16) |
| Dil ve hesap | Türkçe; hasta |
| Sıklık | Her seferinde (kodda koşulsuz; cihazda bir denemede bir) |
| İlgili test | `TC-ROL-002` (ön koşul). `maestro/flows/roles/page-application-services.yaml` bu yüzden formda hesabın kendi konumunu seçiyor ve sonunda konumun değişmediğini kontrol ediyor. |
| Linear | — |

## Adımlar

1. Hasta hesabıyla Ayarlar > "Hesap bilgileri"nde "Konum" satırına bak (ör. İzmir, Türkiye).
2. Sen sekmesinde profil menüsünü aç ("Ana"), "Profesyonel profil ekle"ye dokun.
3. "Sayfanı bulalım"da kayıtlarda olmayan bir kurum adı yaz, "Şimdi ekleyin."e dokun, "Klinik / poliklinik"i seç.
4. "Sayfanın temel bilgileri"nde kurum adı ve künye yaz; kurumun ülkesi ve şehri olarak hesabınkinden farklı bir şehir seç (ör. Türkiye, Ankara); "Devam et"e dokun.
5. Başvuruyu göndermeden geri çık; "Hesap bilgileri"nde "Konum"a yeniden bak.

## Beklenen

Ekranın kendi açıklaması: "Bu bilgiler profesyonel sayfada görünür. Kişisel hesabının bilgileri etkilenmez." Girilen ülke, şehir ve web sitesi yalnız başvurunun (kurum sayfasının) taslağına gider; "Hesap bilgileri"ndeki konum değişmez.

## Gerçekleşen

"Devam et", başvuru gönderilmeden kişisel hesabın konumunu formdaki ülke ve şehirle değiştiriyor (cihazda görüldü). Aynı istek web sitesini de yazıyor (koddan): alan boşsa hesabın web sitesini siliyor, doluysa kurumun adresini hesaba yazıyor.

## Kanıt

- Cihaz: 2026-11-04'te emülatörde hasta hesabıyla. "Hesap bilgileri"nde konum "İzmir, Türkiye" iken formda Türkiye / Ankara seçilip "Devam et"e dokunuldu, başvuru gönderilmeden geri çıkıldı: "Hesap bilgileri" "Ankara, Türkiye" gösterdi. Aynı formdan İzmir seçilip "Devam et" denince konum yeniden "İzmir, Türkiye" oldu (hesap eski hâline getirildi).
- Kod: `src/app/screens/auth/ProfileManualAddScreen.tsx`, `handleContinue` (satır 209–228): taslağa (`setDraftEntity`) yazdıktan sonra her durumda `userService.patchProfile({ location: { country, city }, website: trimmedSite || null })` çağırıyor. Bu `PATCH /user/update/`: oturumdaki kullanıcının kendi kaydı (`src/services/api/user/userService.ts`, satır 217–224). Ardından `me` sorgusu tazeleniyor.
- Ekran metni: `screens.AuthNavigator.ProfileManualAdd.description` (`src/i18n/tr.json`, satır 5060).

## Notlar

- **Kullanıcıya etkisi:** Başka şehirdeki bir kurum için başvuran kişinin kendi konumu sessizce kurumun şehri olur; başvuruyu yarıda bıraksa da geri gelmez. Hekim hesabıyla başvuruluyorsa kurumun web sitesi hekimin kendi kaydına yazılır, alan boş bırakılırsa hekimin web sitesi silinir (hekim profilinde görünüp görünmediği doğrulanmalı).
- **Neden test akışı bunu göstermiyor:** Otomatik test hesabın konumunu korumak için formda aynı ülke ve şehri seçiyor; değişiklik ancak farklı bir şehirle görülür.
- **PATCH hatası:** İstek hata verirse yalnız bildirim çıkıyor ve sonraki adıma yine geçiliyor (satır 229–247).
- **Öneri:** Kurum başvurusunda kişisel kayda yazmamak. Başvuru konumu ve web sitesini zaten taslaktan alıyor (`src/app/screens/auth/hooks/useRegistrationApplicationSubmit.ts`: `draft.countryId`, `draft.cityId` satır 214–215; `draft.website` satır 358 ve 411). Kişisel konum boşken doldurmak isteniyorsa yalnız boşken yazmak ve ekran metnini buna göre değiştirmek.
- **İlk görüldüğü:** 2026-11-04, TC-ROL-002 otomatikleştirilirken. Çağrı ve ekran metni aynı commit'le geldi (`f8a5c55b`, 2026-08-21).
