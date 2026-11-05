# Hata kaydı: İlk açılışta açılış istekleri yavaşken "Misafir olarak devam et"e dokunmak karşılık bulmuyor

| | |
|---|---|
| Önem | Orta |
| Öncelik | Uygun bir zamanda |
| Paket | 1.6.6 (40), commit `9ad24e77` |
| Ortam | Test (apiv3) |
| Cihaz | Simülatör "MF QA iPhone 17" (iOS 26.4) |
| Dil ve hesap | Arapça (iOS açılış ayarıyla); misafir, hesap yok |
| Sıklık | Bir kez görüldü (8 denemede 1) |
| İlgili test | Dil kontrolü, `maestro/language/welcome.yaml`; misafir girişi `maestro/flows/auth/continue-as-guest.yaml` |
| Linear | — |

## Adımlar

1. Uygulamayı temiz kur ya da verisini sil, ilk kez aç. Görüldüğü açılışta dil Arapçaydı ve simülatör az önce yeniden başlatılmıştı.
2. Karşılama ekranı gelince, resmin açılış animasyonu daha sürerken (ekran göründükten yaklaşık 2,5 sn sonra) "Misafir olarak devam et"e dokun.

## Beklenen

Ana sekmeler açılır. Aynı adımın diğer 7 denemesinde ve aynı turun diğer 15 dilinde böyle oldu.

## Gerçekleşen

Uygulama karşılama ekranında kaldı; 20 saniye boyunca ana sayfa sekmesi gelmedi. Dokunuş uygulamaya ulaştı ve ekranda dokunuşu kapatan başka bir pencere ya da katman yoktu.

## Kanıt

- Rapor: `reports/2026-11-05_1635-test-language-tour/`. Özette Arapça "KALDI", kanıt `artifacts/ar/` altında.
- Ekran görüntüleri: `takeScreenshot/karsilama-ar.png` dokunuştan hemen önce çekildi (16:36:11; resim henüz çiziliyor). `screenshots/step-011-…png` hata anını gösteriyor (16:36:35; yine karşılama ekranı).
- Maestro logu (`logs/maestro.log`): dokunuş, düğmenin tam ortasına (201, 799) gitti.
- Simülatör logu (`logs/device-simulator.log.gz`): dokunma olayları 16:36:14.310 ve 16:36:14.523'te uygulamanın penceresine gönderilmiş. Aynı saniyelerde uygulamanın açılış istekleri bitiyor.

| | Bu açılış | Geçen 7 deneme |
|---|---|---|
| Açılış isteklerinin süresi | 3,6–4,1 sn | 0,2–0,9 sn |
| İsteklerin bittiği an | Dokunuştan az önce ve az sonra (16:36:13.9–15.2) | Dokunuştan 2,4–3,1 sn önce |
| Sonuç | Karşılama ekranında kaldı | Ana sekmeler açıldı |

## Notlar

- **Tekrar denemeleri:** Adım 7 kez daha koştu, 7'si de geçti:
  - temiz kurulumdan sonra ilk açılışta 3 kez,
  - aynı kurulumda verisi silinip 2 kez,
  - simülatör yeniden başlatıldıktan sonra ilk açılışta 2 kez.

  Kalan denemeyi ayıran tek şey, ağın o açılışta yavaş olmasıydı.
- **Elenen olasılık:**
  - Uygulama her açılışta 401 dönen bir istek atıyor. Kalan açılışta bu yanıt dokunuştan 0,3 sn sonra geldi.
  - Ağ katmanı, oturumu ve misafir modu olmayan kullanıcıda 401'e `logout()` ile karşılık veriyor (`src/services/api/httpClient.ts`, 401 dalı). `logout()` `authEntryRoute: 'SignIn'` yazıyor; bu da bir sonraki açılışta karşılama ekranını atlatırdı (`src/store/authLaunchGate.ts`).
  - Temiz kurulumla açılıp karşılama ekranında kapatılan uygulama, ikinci açılışta karşılama ekranını yine gösterdi (2 denemede 2). Yani bu 401 `logout()` yolundan geçmiyor ve hatanın nedeni değil gibi görünüyor.
  - İstek, uygulamanın diğer isteklerinden ayrı bir bağlantıda gidiyor; adresi logda görünmüyor.
- **Neden bilinmiyor:** Dokunuşun `handleContinueAsGuest`e ulaşıp ulaşmadığı logdan görülemiyor. Zincir şu: `src/app/screens/auth/onboarding/index.tsx` → `useV4WelcomeController` → `setGuest()`.
- **Önerilen doğrulama:**
  - Ağı yavaşlatıp (Network Link Conditioner, ör. "3G") ilk açılışta, karşılama ekranı gelir gelmez "Misafir olarak devam et"e dokunarak denenmeli.
  - React Native geliştirici araçlarıyla dokunuşun `setGuest()`e varıp varmadığına bakılabilir.
  - Arapçada görüldü; dile bağlı olup olmadığı bilinmiyor.
- **Testteki değişiklik:**
  - Dil kontrolünün adımı artık karşılama resminin animasyonu (4,4 sn) bitene kadar bekleyip ekran görüntüsünü alıyor, sonra dokunuyor. Bunun asıl nedeni ekran görüntüsünün resmi eksiksiz göstermesi.
  - Ama dokunuş artık açılış istekleri bittikten sonra geldiği için, bu durum testte bir daha zor görülür.
  - Misafir girişinden geçen diğer testler de karşılama ekranında birkaç saniye bekledikten sonra dokunuyor.
