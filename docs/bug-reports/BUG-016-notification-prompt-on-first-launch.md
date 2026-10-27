# BUG-016: Bildirim izni ilk açılışta, kullanıcı uygulamayı tanımadan isteniyor

| | |
|---|---|
| Önem | Düşük |
| Öncelik | Uygun bir zamanda |
| Paket | 1.6.5 (19), commit `9992edf8` |
| Ortam | Test (apiv3) |
| Cihaz | Simülatör "MF QA iPhone 17" (iOS 26.3) |
| Dil ve hesap | Türkçe; misafir dahil herkes |
| Sıklık | Her ilk açılışta |
| İlgili test | `maestro/subflows/allow-notifications.yaml` (izni veriyor) |

## Adımlar

1. Uygulamayı ilk kez aç.

## Beklenen

İzin, kullanıcının bildirime ihtiyaç duyduğu anda (ör. talep oluşturunca) ve önce kısa bir açıklamayla istenmeli.

## Gerçekleşen

İlk açılışta, misafirler dahil herkese, karşılama ekranından bile önce bildirim izni soruluyor.

## Kanıt

- Simülatörde ilk açılış

## Notlar

iOS izni bir kez sorar; ilk açılışta reddeden kullanıcıdan izni yeniden almak için onu Ayarlar'a yönlendirmek gerekir. Bu bir ürün kararıdır; hata değil öneri olarak iletilmeli.
