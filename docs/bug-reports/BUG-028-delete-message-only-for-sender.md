# BUG-028: "Mesajı Sil" mesajı yalnızca gönderenden siliyor, alıcıda kalıyor; pencere bunu söylemiyor

| | |
|---|---|
| Önem | Orta |
| Öncelik | Sonraki sürümde |
| Paket | 1.6.5 (19), commit `9992edf8` |
| Ortam | Test (apiv3) |
| Cihaz | Simülatör "MF QA iPhone 17" (iOS 26.3) |
| Dil ve hesap | Türkçe; hasta (gönderen) ve hekim (alan) test hesapları |
| Sıklık | Her seferinde |
| İlgili test | `maestro/flows/messaging/patient-practitioner-message.yaml` (bugünkü davranışı doğruluyor), `TC-MESAJ-007` |

## Adımlar

1. Hasta hesabıyla hekime bir mesaj gönder.
2. Hasta hesabında mesaja uzun bas: "Mesajı Sil" / "Bu mesajı silmek istediğinizden emin misiniz?" > "Sil".
3. Hekim hesabıyla Mesajlar'a gir ve sohbeti aç.

## Beklenen

Ürün kararı gerekiyor. Ya mesaj iki taraftan da kalkar, ya da pencere silmenin yalnızca gönderen için olduğunu söyler (ör. "Mesaj yalnızca senden silinir; karşı taraf görmeye devam eder."). Yaygın mesajlaşma uygulamaları iki seçeneği ayrı sunar ("Benden sil", "Herkesten sil").

## Gerçekleşen

- Mesaj hastanın ekranından kalkıyor. Hastanın sohbette başka mesajı yoksa sohbet hastanın gelen kutusundan da çıkıyor; uygulama yeniden açılınca da yok.
- Hekim mesajı görmeye devam ediyor: gelen kutusunda son mesaj olarak ve sohbetin içinde.
- Pencere bunu söylemiyor. Hasta, mesajı geri aldığını sanıyor.

## Kanıt

- Keşif ekran görüntüleri: `reports/manual/2026-10-27-messaging/10-hasta-silindi.png` (hastada mesaj yok), `12-hekim-sohbet-silme-sonrasi.png` (hekimde mesaj duruyor); yerel
- Otomatik test her çalıştırmada aynı durumu doğruluyor; raporundaki ekran görüntüleri "4-hasta-mesaji-sildi" ve "5-hekimde-mesaj-duruyor"
- Kod: `src/services/api/message/messageService.ts` `deleteMessage` → `DELETE /messages/{id}/`; uygulama mesajı yalnızca kendi listesinden kaldırıyor.

## Notlar

- TC-MESAJ-007, sunucu sözleşmesini "benim için sil" diye not etmişti. Sorun, bunun kullanıcıya söylenmemesi.
- Sağlık uygulamasında önemli: yanlış kişiye ya da yanlış bilgiyle gönderdiği mesajı silen hasta, bilginin karşı tarafta durduğunu bilmiyor.
- Sohbet silme de benzer: gelen kutusunda satırı sola kaydırınca çıkan "Sil" sohbeti onay sormadan siliyor ve karşı tarafta ne olacağını söylemiyor. Silinen sohbet, karşı taraf yeniden yazınca eski mesajlarıyla geri geliyor (BUG-030).
- Davranış değişirse otomatik testin 4. bölümü (hekimde mesajın durduğu adım) güncellenmeli.
