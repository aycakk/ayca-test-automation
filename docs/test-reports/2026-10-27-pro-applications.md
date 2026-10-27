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

## 2. Kapsam

| Senaryo | Sonuç | Not |
|---|---|---|
| TC-ROL-009 Yeni kurum sayfası başvurusu (P0) | Geçti, ek bulgularla | 6. adıma bakılmadı. BUG-020, 021, 023 |
| TC-ROL-010 Bağımsız hekim başvurusu (P1) | Geçti, ek bulgularla | 2. adım kısmen, 5. adım koşulamadı. BUG-019, 022 |
| TC-ROL-007 Bekleyen başvurulu kimlik (P2) | Kısmen | 2 ve 3 geçti, 1 koşulmadı |
| TC-ROL-014 Başvuru kişisel hesabı değiştirmemeli (P1) | Kaldı (ağ kaydıyla) | BUG-018; farklı şehirle yeniden koşulmalı |
| `auth/patient-sign-in.yaml` (otomatik) | Kaldı, düzeltildi, geçti | iOS'un "parola sızıntısı" uyarısı akışı kesti; akış artık uyarıyı "Şimdi Değil" ile geçiyor |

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

BUG-006'ya (alttan açılan pencereler ekran okuyucuya kapalı) başvuru pencereleri eklendi: ülke, şehir, uzmanlık ve doğrulama kodu.

## 4. Test edilemeyenler ve nedenleri

- **Onay sonrası (TC-ROL-015) ve kurum yöneticisi, hekim rolleri (TC-ROL-003, 004):** başvurular ekibin onayını bekliyor.
- **Kurum üyesi rolü (TC-ROL-005, 016, 017):** başvuruyla alınmıyor. Kliniğin bir hekim hesabını davet etmesi gerekiyor, bunun için ikinci bir hesap lazım.
- **TC-ROL-010 adım 5:** onaylı hekim hesabı yok.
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
