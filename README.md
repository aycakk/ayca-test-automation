# Uçtan uca testler: MediFinder, Dr Calendar, 7W

MediFinder mobil uygulamasının uçtan uca (E2E) testleri. Uygulama bir Android emülatöründe, Android telefonda ya da iOS simülatöründe açılır; Maestro testleri bir kullanıcı gibi dokunur, yazar ve ekranı kontrol eder. Sonuçlar bu Mac'te çalışan **Test Paneli**'nde görünür.

## Projeler

Panel birden fazla uygulamayı test eder; sol üstteki **Proje** seçicisi hangisinin gösterileceğini seçer. Her projenin tanımı `projects/<proje>/project.json`'dadır.

| Proje | Ne | Senaryolar ve akışlar |
|---|---|---|
| MediFinder | Hasta, hekim ve kurum uygulaması | `projects/medifinder/test-cases/`, `projects/medifinder/maestro/flows/` |
| Dr Calendar | Hekimin takvim uygulaması; MediFinder'ın "Takvimim"iyle girilir | `projects/doctorcalendar/` |
| 7W | Müşteri ve uzman uygulaması; tek sunucusu canlıdır | `projects/sevenwright/` |
| MF ↔ DC | İki uygulama arasındaki randevu zinciri | `projects/integration/` |

## Başlangıç

1. **Kur:** Finder'da `Kurulum.command`'a çift tıkla. Bu Mac'e gereken her şeyi kurar; her kurulumdan, lisanstan ve indirmeden önce sorar, kurulu olanı atlar. Yeniden çalıştırmak güvenlidir.
2. **Paneli aç:** Uygulamalar'daki **Test Paneli** ya da Terminal'de `scripts/dashboard.sh`. Adres: http://localhost:4747
3. **Oku:** Panelde menünün en altındaki **Rehber**: her sayfa, klasör, betik ve Claude becerisi sade Türkçe ile.

Kurulumun ne durumda olduğunu görmek için Terminal'de `scripts/doctor.sh` yaz; hiçbir şeyi değiştirmeden listeler.

## Belgeler

- [Proje rehberi](docs/proje-rehberi.md): projenin tamamı, yeni bir Mac'e taşıma ve Claude becerileri (panelde Rehber)
- [Kullanım kılavuzu](docs/how-to-run.md): panelin ve komutların ayrıntılı kullanımı
- [AGENTS.md](AGENTS.md): Claude için proje talimatları (İngilizce)
