# Hata kaydı: DoctorCalendar takvimi olmayan hekimin Sen panosunda yeni "Randevular" bölümü boş durum yerine "Yüklenemedi" hatası gösteriyor

| | |
|---|---|
| Önem | Orta |
| Öncelik | Bu sürümde |
| Paket | Play 1.6.7 (256), commit `a93674e7` (bölüm `453cb782` ile geldi) |
| Ortam | Test (apiv3) |
| Cihaz | Samsung SM-A176U1 (Android 16) |
| Dil ve hesap | Türkçe; hekim hesabı (profili "İncelemede", DoctorCalendar takvimi bağlı değil) |
| Sıklık | Her seferinde (açılışta ve "Tekrar dene"den sonra) |
| İlgili test | `TC-ROL-013` (taslak), `TC-ROL-003` |
| Linear | — |

## Adımlar

1. Telefonda DoctorCalendar takvimi olmayan hekim hesabıyla giriş yap.
2. Sen sekmesini aç; "Profil önizlemesini gör"ün altındaki "Randevular" bölümüne bak.
3. "Tekrar dene"ye dokun.

## Beklenen

Takvimi olmayan hekim için bölümün boş durumu: "Yaklaşan dolu saat yok" / "DoctorCalendar takviminizde dolan saatler burada görünür." ve "Takvimim" düğmesi. Kaynak: `src/app/screens/you/provider/index.tsx` ve `hooks/useDashboardCalendar.ts` (453cb782) bu boş durumu ve DoctorCalendar'ı açan "Takvimim"i tanımlıyor; hekimin takvimi açması için tek yol bu düğme.

## Gerçekleşen

Bölüm "Yüklenemedi · Bu içerik yüklenirken bir sorun oluştu. Lütfen tekrar dene." ve "Tekrar dene" gösteriyor; "Tekrar dene" aynı hatayı veriyor. Kullanıcıya takvimi olmadığı söylenmiyor, "Takvimim" yolu görünmüyor; her hekimin panosunun ortasında kalıcı bir hata kartı duruyor.

## Kanıt

- Ekran görüntüsü: `reports/manual/2026-11-13-mf-1.6.7-256/phone/04e-sen-randevular-hata.png`
- Video: `reports/manual/2026-11-13-mf-1.6.7-256/phone/04-sen-randevular.mp4`
- API yanıtı: alınamadı (Play paketi ağ günlüğü vermiyor). Doğrulanmalı: hekimin kendi `GET /practitioner/{username}/booking/services/` isteği takvimi olmayan hekimde boş liste yerine hata (404/403) dönüyor olabilir; kod bu hatayı boş durum değil hata durumu sayıyor.

## Notlar

- Bölümün özellik bayrağı ya da `calendar.bookable` kontrolü yok: bütün hekim ve kurum kimliklerinde çiziliyor (kod okuması).
- Bu panoda iki kez, yanlış bir dokunuşla "Kredi satın al" penceresi açıldı (test sırasında; satın alma yapılmadı). Bu ayrı bir sorun değil, kayıt dışı.
- Takvimi bağlı bir hekimde ve klinikte bölüm denenemedi (test verisi yok).
