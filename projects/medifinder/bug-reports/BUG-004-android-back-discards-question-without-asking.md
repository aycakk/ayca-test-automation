# Hata kaydı: Android'de geri tuşu, yazılmış soruyu "Gönderi silinsin mi?" diye sormadan siliyor

| | |
|---|---|
| Önem | Orta |
| Öncelik | Sonraki sürümde |
| Paket | 1.6.6 (248), commit `9ad24e77` |
| Ortam | Test (apiv3) |
| Cihaz | Emülatör "MF_QA_Pixel" (Android 16) |
| Dil ve hesap | Türkçe; hasta |
| Sıklık | Her seferinde (kodda geri tuşu yakalanmıyor) |
| İlgili test | TC-TOPLULUK-001'i yazarken görüldü; `maestro/flows/community/question-service-catalog.yaml` formdan "İptal Et" ile çıkıyor |
| Linear | — |

## Adımlar

1. Hasta hesabıyla Topluluk sekmesinde "+"ya dokun, "Soru sor"u seç.
2. "Sorunuz" alanına bir soru yaz, "Hangi hizmetle ilgili?" altında bir hizmet seç.
3. Android'in geri tuşuna bas.

## Beklenen

Formun kendi geri okunda ve "İptal Et"te olduğu gibi "Gönderi silinsin mi?" / "Değişikliklerin kaybolacak." sorulur. "Düzenlemeye devam" denirse form, yazılanlar ve seçilen hizmetle olduğu gibi kalır.

## Gerçekleşen

Form hiçbir şey sormadan kapanır ve Topluluk akışına dönülür. Form yeniden açılınca alanlar boştur: yazılan soru kaybolmuştur.

## Kanıt

- Cihaz: 2026-11-04'te emülatörde, TC-TOPLULUK-001 için ekran incelenirken görüldü. Yazılmış bir soru ve seçili bir hizmetle geri tuşu akışa döndü, onay penceresi çıkmadı; aynı formda "İptal Et" onayı sordu.
- Kod: `src/app/screens/community/compose/QuestionCompose.tsx`. Onay (`confirmLeave`) yalnız başlıktaki geri okuna (`ComposeHeader onBack`) ve iptal düğmesine bağlı. Ekranda geri tuşunu ya da ekranın kapanmasını yakalayan bir şey yok: `BackHandler`, `useBackHandler`, `beforeRemove` ya da `usePreventRemove` kullanılmıyor. `StandardCompose.tsx`'te de yok.

## Notlar

- **Diğer gönderi türleri:** Gönderi, deneyim gibi standart oluşturma ekranı da aynı yoldan onaysız kapanıyor olabilir (doğrulanmalı).
- **iOS:** Ekran kaydırma hareketiyle kapatılırsa da onaysız kapanabilir (doğrulanmalı).
- **Öneri:** `usePreventRemove(isDirty, …)` (React Navigation) ile geri tuşu, geri hareketi ve başlıktaki ok aynı onaydan geçsin.
