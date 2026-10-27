# BUG-029: Mesajdaki uzun sayılar ve telefon numaraları, gönderene söylenmeden "***" oluyor

| | |
|---|---|
| Önem | Düşük |
| Öncelik | Uygun bir zamanda |
| Paket | 1.6.5 (19), commit `9992edf8` |
| Ortam | Test (apiv3) |
| Cihaz | Simülatör "MF QA iPhone 17" (iOS 26.3) |
| Dil ve hesap | Türkçe; hasta (gönderen) ve hekim (alan) test hesapları |
| Sıklık | Her seferinde |
| İlgili test | `maestro/flows/messaging/patient-practitioner-message.yaml` (bu yüzden rakamsız bir metin gönderiyor), `TC-MESAJ-001` |
| Linear | [AYC-5](https://linear.app/ayca-test-automation/issue/AYC-5) (deneme alanı; ekibe henüz gitmedi) |

## Adımlar

1. Hasta hesabıyla bir sohbette şu mesajı gönder: `QA sayi denemesi 12 | 1234 | 123456 | 1234567 | 1234567890 | 12345678901 | 0532 123 45 67 | a1b2c3d4e5`

## Beklenen

Ürün kararı gerekiyor. Telefon numarası paylaşımı bilerek engelleniyorsa, gönderen bunu görmeli (ör. yazarken ya da gönderince "Telefon numaraları mesajlarda gizlenir."). Engellenmiyorsa metin olduğu gibi gitmeli.

## Gerçekleşen

Gönderimden hemen sonra gönderenin balonunda `QA sayi denemesi 12 | 1234 | 123456 | 1234567 | *** | *** | *** | a1b2c3d4e5` yazıyor. 10 ve 11 haneli sayılar ve boşluklu telefon numarası "***" oldu; 7 haneye kadar olanlar kaldı. Alıcı (hekim) da aynı metni "***" ile görüyor. Uygulama bir uyarı göstermiyor.

## Kanıt

- Ekran görüntüsü: `reports/manual/2026-10-27-messaging/20-sayi-gizleme-denemesi.png` (yerel)
- İlk görüldüğü yer: otomatik testin ilk çalıştırması (`reports/2026-10-27_1910-test-patient-practitioner-message/`). Test, mesajı bir zaman damgasıyla (13 hane) gönderiyordu; balon "QA otomatik test mesaji ***" oldu.
- Alıcı tarafı: `reports/2026-10-27_1916-test-patient-practitioner-message/`, ekran görüntüsü "3-hekim-mesaji-okudu".

## Notlar

- Uygulama kodunda böyle bir gizleme yok; metni sunucu değiştiriyor. Balon, gönderimden sonra sunucunun döndürdüğü metne dönüyor.
- Hasta bir randevu, sipariş ya da kimlik numarası yazınca neden gizlendiğini anlamıyor. Kural bilerek konduysa (platform dışı iletişimi önlemek), sınırı ürün ekibi belirlemeli ve kullanıcıya söylenmeli.
- 8 ve 9 haneli sayılar denenmedi.
