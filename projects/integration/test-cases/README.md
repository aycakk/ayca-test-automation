# MF ↔ DC — uçtan uca senaryolar

MediFinder (hasta, hekim, kurum yöneticisi) ile Dr Calendar (hekim) arasındaki zincir: MF'deki randevu kartı ve talep, DC'deki takvim ve onay, sonucun MF'ye dönmesi. Senaryolar 7 Kasım 2026 planından (`projects/medifinder/test-plans/9ad24e77-0942703b/e2e-doctorcalendar.md`, E2E-DC-00…17) çevrildi; kimlik `TC-ENT-DC-<plan no>`. Okuma kuralları panelin `projects/medifinder/test-cases/README.md` dosyasındakiyle aynı.

- **Hesaplar:** MediFinder'ın hesapları (panelde bu proje `accountsFrom: medifinder`); DC'ye MF hesabıyla "Takvimim" üzerinden girilir.
- **Ortam:** MF test sunucusu (`apiv3.medifinder.com`) ve ona bağlı DC (`apiv3.doctorcalendar.com`). Canlıda koşulmaz.
- **Bilinen engel:** test ortamında "Takvimim" `dev.doctorcalendar.com`'a gider ve Chrome'da Vercel girişine takılır; akışlar tek kullanımlık kodu Chrome'dan alıp DC'nin kendi bağlantısıyla açar (`projects/doctorcalendar/maestro/subflows/login-via-mf-takvimim.yaml`).
- **Onay:** talep, onay, red, iptal, vardiya ve hizmet yazan her adım tester onayı ister; bu yüzden çoğu senaryo "Engelli · onay gerekli".

| Dosya | Senaryo |
|---|---|
| `limits.md` | 6 |
| `requests.md` | 8 |
| `setup.md` | 4 |
| **Toplam** | **18** |
