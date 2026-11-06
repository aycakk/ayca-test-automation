# Hata kaydı: Android'de Randevular'ın boş kartı "Yaklaşan randevu yok" yerine "Yaklaşan randevu" gösteriyor ("yok" kesiliyor)

| | |
|---|---|
| Önem | Orta |
| Öncelik | Sonraki sürümde |
| Paket | 1.6.6 (248), commit `9ad24e77` |
| Ortam | Test (apiv3) |
| Cihaz | Android emülatörü "MF_QA_Pixel" (Android 16) |
| Dil ve hesap | Türkçe; hasta (randevusu olmayan hesap) |
| Sıklık | Her seferinde (5 denemede 5) |
| İlgili test | `TC-PROFIL-004` adım 4 ve 6; `maestro/flows/profile/patient-you-dashboard-health.yaml` (metni erişilebilirlik ağacından okuduğu için geçer, kesik hâl ekran görüntüsünde görünür) |
| Linear | — |

## Adımlar

1. Randevusu olmayan bir hasta hesabıyla giriş yap.
2. "Sen" sekmesini aç, aşağı kaydırıp "Randevular" bölümüne bak.
3. "Randevular"ın "Tümünü gör"üne dokun; "Randevularım" altındaki karta bak.

## Beklenen

2 ve 3: Kartın başlığı "Yaklaşan randevu yok". Kaynak: çeviri dosyası (`src/i18n/tr.json`, `screens.you.empty.appointments.title`) ve aynı kartın diğer bölümlerdeki tam görünen başlıkları ("Henüz konsültasyon yok", "Henüz ilaç eklenmedi").

## Gerçekleşen

2 ve 3: Başlık tek satırda "Yaklaşan randevu" olarak görünür, "yok" ekranda yoktur. Anlam tersine döner: kullanıcı yaklaşan bir randevusu olduğunu sanabilir. Ekran okuyucu ve Maestro metnin tamamını ("Yaklaşan randevu yok") görür; kesilen yalnız çizilen metindir.

## Kanıt

- Ekran görüntüleri: `reports/2026-11-06_0820-test-patient-you-dashboard-health/` içinde `sen-bolumler.png` (Sen sekmesindeki kart) ve `randevular.png` (Randevular ekranı).
- Rapor: `reports/2026-11-06_0823-test-patient-you-dashboard-health/report.html` (üç tekrar, üçünde de aynı)

## Notlar

- Koddan: kart `src/app/screens/you/components/EmptyStateCard.tsx`; başlık `Text`'i `alignItems: 'center'` olan bir `View` içinde, genişliği metnin ölçülen genişliğine göre daralıyor. Android'de React Native'in metin ölçümü çizimden biraz dar çıkınca son kelime ikinci satıra kayıp kesilebiliyor (bilinen Android davranışı). Aynı bileşenin daha kısa başlıkları tam görünüyor.
- iOS simülatöründe denenmedi.
