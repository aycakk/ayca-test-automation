# Test raporu: profesyonel sayfa başvuruları, 1.6.5 (build 19)

| | |
|---|---|
| Paket | 1.6.5 (19), commit `9992edf8` |
| Ortam | Test (apiv3) |
| Test tarihleri | 2026-10-27 |
| Test edenler | QA (simülatörde elle; kodu tester girdi) |
| Sürüm etki raporu | Yok (sürüm testi değil, rol senaryoları) |
| Yayın kontrol listesi | Yok |

## 1. Sonuç

**Öneri:** Yok. Bu oturum bir yayın kararı için değil.

Hasta test hesabıyla iki başvuru yapıldı: "QA Test Kliniği" (Klinik / poliklinik, Diş Kliniği) ve bağımsız hekim (Doktor, MD, Aile Hekimliği). İkisi de gitti ve MediFinder ekibinin onayını bekliyor. Onaydan sonra aynı hesap kurum yöneticisi ve hekim kimliklerine de sahip olacak; kimlikler Sen sekmesindeki isim menüsünden ve Hesabım > "Profil değiştir"den seçiliyor. Uygulamanın notu: "mesajlar ve teklifler her profilde ayrı tutulur."

6 yeni hata bulundu: 1 yüksek, 1 orta, 4 düşük.

**Güncelleme (15:00):** ekip hekim başvurusunu onayladı, klinik hâlâ beklemede. Onaydan sonra hekim profili kişisel hesapla birleşti: hesabın ayrı bir hasta kimliği kalmadı, ana kimlik "Ana · Aile Hekimliği". Onaylı hekimle TC-ROL-003 koşuldu, 1 düşük hata daha bulundu (BUG-024).

**Güncelleme (16:51):** ekip kliniği de onayladı. Aynı hesap artık klinik kimliğine geçebiliyor; İşletmem "Ekip" satırıyla açılıyor. Ana sayfadaki "Profilin doğrulanıyor" kartı onaydan sonra da kalıyor (BUG-025, orta).

## 2. Kapsam

| Senaryo | Sonuç | Not |
|---|---|---|
| TC-ROL-009 Yeni kurum sayfası başvurusu (P0) | Geçti, ek bulgularla | 6. adıma bakılmadı. BUG-020, 021, 023 |
| TC-ROL-010 Bağımsız hekim başvurusu (P1) | Geçti, ek bulgularla | 2. adım kısmen; 5. adım onaydan sonra koşuldu. BUG-019, 022 |
| TC-ROL-007 Bekleyen başvurulu kimlik (P2) | Kısmen | 2 ve 3 geçti, 1 koşulmadı |
| TC-ROL-014 Başvuru kişisel hesabı değiştirmemeli (P1) | Kaldı | BUG-018. 17:37'de hasta hesabıyla kanıtlandı: kişisel konum İzmir'den İstanbul'a değişti (başvuru gönderilmedi), sonra geri alındı |
| `auth/patient-sign-in.yaml` (otomatik) | Kaldı, düzeltildi, geçti | iOS'un "parola sızıntısı" uyarısı akışı kesti; akış artık uyarıyı "Şimdi Değil" ile geçiyor |
| TC-ROL-003 Hekim kimliği (P1) | Geçti, ek bulguyla | Onaydan sonra; BUG-024 |
| TC-ROL-015 Başvuru durumları ve onay sonrası (P1) | Kısmen, ek bulguyla | Hekim ve kurum onayı ile bildirimleri görüldü (3. adım geçti); 1, 2 ve 4 panel desteği istiyor. BUG-025 |
| TC-ROL-004 Kurum yöneticisi (P1) | Kısmen | İşletmem satırları doğru ("Ekip" var); satırlar tek tek açılmadı, 2–4 koşulmadı. Satır listesi ve Ekip ekranı otomatik teste çevrildi: `roles/provider-admin-business-menu.yaml` (geçti) |
| Otomatik: `roles/practitioner-business-menu.yaml`, `roles/practitioner-cannot-reapply.yaml` | Geçti | TC-ROL-003 ve TC-ROL-010'un 5. adımı artık her girişli çalıştırmada koşuyor (hekim hesabı) |
| Otomatik: `auth/patient-sign-in.yaml` (yeni hasta hesabı) | Geçti | Hasta panosu, "İşletmem" yok |
| Otomatik: `roles/practitioner-atlas-articles-message.yaml` | Kaldı (beklenen) | BUG-024'ü izleyen bilinen hata testi |

Kanıt ekran görüntüleri yerelde: `reports/manual/2026-10-27-pro-applications/`.

## 3. Bulunan hatalar

| # | Özet | Önem | Durum | Kanıt |
|---|---|---|---|---|
| BUG-018 | Kurum başvurusu kişisel hesabın konumunu ve web sitesini değiştiriyor; ekran tersini söylüyor | Yüksek | Açık | Ağ kaydı, kod |
| BUG-019 | Hekim başvurusu gönderilince alındığı söylenmiyor; "Başvurularım"da da yok | Orta | Açık | Ekran görüntüsü, ağ kaydı, kod |
| BUG-020 | "Şimdi ekleyin." sonrası aramada yazılan ad formda boş | Düşük | Açık | Ekran görüntüsü, kod |
| BUG-021 | Galeriden seçilen belge WebP olarak yükleniyor | Düşük | Doğrulanmalı | Simülatör, kod |
| BUG-022 | Hekimin hizmet ekranı olmayan kategori alanlarını anlatıyor | Düşük | Açık | Simülatör |
| BUG-023 | Klavye açıkken alt düğmeler arama sonuçlarını örtüyor | Düşük | Açık | Ekran görüntüsü |
| BUG-024 | İşletmem'de "Atlas Makaleleri" kredi mesajı gösteriyor | Düşük | Açık | Ekran görüntüsü, kod |
| BUG-025 | Onaydan sonra ana sayfada "Profilin doğrulanıyor" kartı kalıyor | Orta | Doğrulanmalı (sunucu) | Ekran görüntüsü, kod |

BUG-006'ya (alttan açılan pencereler ekran okuyucuya kapalı) başvuru pencereleri eklendi: ülke, şehir, uzmanlık ve doğrulama kodu.

## 4. Test edilemeyenler ve nedenleri

- **Kurum yöneticisinin geri kalanı (TC-ROL-004 adım 1'in satırları, 2–4):** 16:51'deki onaydan sonra henüz koşulmadı.
- **Hasta rolü:** hekim onayından sonra bu hesapta yok. Hasta senaryoları için ayrı bir hesap gerekiyor.
- **Kurum üyesi rolü (TC-ROL-005, 016, 017):** başvuruyla alınmıyor. Kliniğin bir hekim hesabını davet etmesi gerekiyor, bunun için ikinci bir hesap lazım.
- **TC-ROL-007 adım 1 (Sen sekmesine uzun basma):** koşulmadı.
- **Başvuru formu sınırları (TC-ROL-011):** koşulmadı.

## 5. Bilinen riskler

- **BUG-018:** başka şehirde klinik açan bir hekimin kişisel konumu ve web sitesi sessizce değişir.
- **BUG-006:** ekran okuyucu kullanan biri başvuruyu tamamlayamaz.
- **Test sunucusunun e-posta doğrulaması sabit bir test kodunu kabul ediyor.** Canlının kabul etmediği ekipten doğrulanmalı.

## 6. Karar

| Karar | Veren | Tarih |
|---|---|---|
| Yok (bilgi amaçlı oturum) | | |
