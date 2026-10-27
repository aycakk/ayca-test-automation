# BUG-030: Silinen sohbet, karşı taraf yeni mesaj yazınca silinmiş eski mesajlarıyla geri geliyor

| | |
|---|---|
| Önem | Orta |
| Öncelik | Sonraki sürümde |
| Paket | 1.6.5 (19), commit `9992edf8` |
| Ortam | Test (apiv3) |
| Cihaz | Simülatör "MF QA iPhone 17" (iOS 26.3) |
| Dil ve hesap | Türkçe; hekim (sohbeti silen) ve hasta (yeniden yazan) test hesapları |
| Sıklık | Her seferinde (2026-10-27'de 2 denemede 2) |
| İlgili test | `TC-MESAJ-008` adım 3; `maestro/flows/messaging/patient-practitioner-message.yaml` (ekran görüntüsü "3-hekim-mesaji-okudu") |

## Adımlar

1. Hasta hesabıyla hekime bir mesaj gönder.
2. Hekim hesabıyla Gelen Kutusu'nda sohbetin satırını sola kaydır ve "Sil"e dokun. Liste boşalır: "Henüz mesaj yok".
3. Hasta aynı hekime yeni bir mesaj göndersin.
4. Hekim hesabıyla sohbeti aç.

## Beklenen

Hekim sohbeti sildiği için eski mesajlar geri gelmez; yeni mesaj boş bir sohbette görünür. Silme yalnızca gizliyorsa (ürün kararıysa), düğme "Sil" yerine bunu söyleyen bir ad taşımalı (ör. "Gizle") ve kullanıcıya eski mesajların geri gelebileceği söylenmeli.

## Gerçekleşen

Sohbet yeni mesajla listeye geri geliyor; bu beklenen kısım. Ama silinmeden önceki bütün mesajlarıyla geliyor: 2. adımda silinen sohbetin ilk mesajı, yeni mesajların en üstünde duruyor.

## Kanıt

- Otomatik test raporu: `reports/2026-10-27_1916-test-patient-practitioner-message/`, ekran görüntüsü "3-hekim-mesaji-okudu". Hekimin keşif sırasında sildiği sohbetin ilk mesajı ("QA otomatik test mesaji - kesif") yeniden görünüyor.
- İkinci kez: `reports/2026-10-27_1928-test-signed-in/`, aynı ekran görüntüsü. Hekim sohbeti bir önceki çalıştırmanın sonunda silmişti; yeni mesajla bütün eski mesajlar yine geldi.
- Silme anı: `reports/manual/2026-10-27-messaging/14-hekim-sohbet-silindi.png` (yerel; liste boş)
- Kod: `src/services/api/message/messageService.ts` `deleteThread` → `DELETE /messages/threads/{id}/`.

## Notlar

- Sunucu sohbeti silmiyor, yalnızca o kullanıcıdan gizliyor gibi görünüyor; mesajlar duruyor ve ilk yeni mesajla geri geliyor.
- Sağlık uygulamasında önemli: içinde sağlık bilgisi olan bir sohbeti silen hekim ya da hasta, sohbetin gittiğini sanıyor; karşı taraf yazınca hepsi yeniden ekranda.
- BUG-028 ile birlikte ele alınmalı: ne mesaj silmenin ne de sohbet silmenin kapsamı (benden mi, herkesten mi) ve kalıcılığı kullanıcıya söyleniyor.
- Otomatik mesaj testi bu yüzden sunucuda iz bırakıyor: iki gelen kutusu her çalıştırmanın sonunda boş, ama mesajlar sunucuda kalıyor ve hekimin gizli sohbeti her çalıştırmada bir mesaj büyüyor.
