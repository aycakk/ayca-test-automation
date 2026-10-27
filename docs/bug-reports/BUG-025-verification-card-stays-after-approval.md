# BUG-025: Onaydan sonra ana sayfada "İncelemede – Profilin doğrulanıyor" kartı kalıyor

| | |
|---|---|
| Önem | Orta |
| Öncelik | Sonraki sürümde |
| Paket | 1.6.5 (19), commit `9992edf8` |
| Ortam | Test (apiv3) |
| Cihaz | Simülatör "MF QA iPhone 17" (iOS 26.3) |
| Dil ve hesap | Türkçe; onaylı hekim, aynı hesapta onaylı klinik |
| Sıklık | Her açılışta (2026-10-27 16:55, uygulama yeniden açıldıktan sonra da) |
| İlgili test | `TC-ROL-015` |

## Adımlar

1. Bir hesaptan bağımsız hekim ve klinik başvurusu yap; ekip ikisini de onaylasın.
2. Onay bildirimleri gelince uygulamayı kapatıp aç ve ana sayfaya bak.
3. "Senin için"deki kartta "Süreci aç"a dokun.

## Beklenen

Bekleyen başvuru kalmadığı için "Profilin doğrulanıyor" kartı görünmemeli.

## Gerçekleşen

Hekim ve klinik onaylandıktan sonra da ana sayfada "İncelemede – Profilin doğrulanıyor – Belgelerin ekibe ulaştı" kartı duruyor; hem hekim hem klinik kimliğinde görünüyor. Kart aynı ekranda avatardaki yeşil onay rozetiyle ve iki "Doğrulanmış rozetiniz aktif" bildirimiyle çelişiyor. "Süreci aç" ise "Başvurularım"ı açıyor ve orada "Bekleyen başvuru yok." yazıyor.

## Kanıt

- Ekran görüntüleri: `reports/manual/2026-10-27-pro-applications/bug-025-ana-sayfa-incelemede-karti.png` ve `bug-025-sureci-ac.png` (yerel)

## Notlar

- Kod: `src/app/screens/home/hooks/useForYouWidgets.ts`. Kart, bekleyen kurum ya da hekim başvurusu listesi (`status: 'pending'`) boş değilse gösteriliyor.
- "Başvurularım" yalnız kurum başvurularını listeliyor ve orada bekleyen yok. Kartı büyük olasılıkla sunucunun hâlâ "pending" döndürdüğü hekim başvurusu tutuyor: ekip hekimi doğrulamış, ama başvuru kaydının durumu değişmemiş olabilir.
- Doğrulanmalı (sunucu): bu hesabın hekim başvurusu `GET /claim/practitioner-application/?status=pending` için hâlâ dönüyor mu?
- BUG-019 ile ilişkili: hekim başvurusu uygulamada hiçbir yerde durumuyla listelenmiyor.
