# DoctorCalendar mobil — test senaryoları

Linear DOC tasklarının (Faz 1, DOC-800 altı ve açık QA işleri) yazılı senaryoları. Otomasyon (Maestro) için yazıldı: her senaryonun "Otomasyon:" satırında seçiciler (`id:` = React Native `testID`) ve açılış bağlantısı var. Senaryolar dc-mobile `dev` `e12b821` (12 Kasım 2026) kodundan çıkarıldı, Play 1.0.2 (21) Android emülatöründe 13 Kasım 2026'da koşuldu. Okuma kuralları, öncelikler (P0/P1/P2) ve otomasyon durumları MediFinder senaryolarıyla aynı: `projects/medifinder/test-cases/README.md`.

Senaryoların hepsi hâlâ "Durum: Taslak". Cihaz sonuçları aşağıdaki tabloda ve `~/dr calender/artifacts/android-2026-11-13/rapor.md` dosyasında. Taslak satırını kaldırmak ve metinleri cihaza göre düzeltmek ayrı bir iştir.

## Dosyalar

| Dosya | Kimlik öneki | Kapsam | Senaryo |
|---|---|---|---|
| `auth.md` | TC-DC-GIRIS | Giriş ekranları, MediFinder ile giriş, doktor olmayan hesap, şifre ekranları | 41 |
| `appointments.md` | TC-DC-RANDEVU | Randevu formu, hassas randevu, telefon rolü, çevrimdışı çakışma, "Geldi", mesaj geçmişi ve SMS sınırı | 28 |
| `calendar.md` | TC-DC-TAKVIM | Günü boşalt | 9 |
| `patients.md` | TC-DC-HASTA | Hasta düzenleme ve iletişim rolü, hasta notları | 13 |
| `waitlist-recall.md` | TC-DC-BEKLEME, TC-DC-GERICAGIRMA | Bekleme listesi (öneri, düzenleme, geçersiz saat), geri çağırma takipleri | 29 |
| `settings.md` | TC-DC-AYAR | Hesap dondur/kapat, Paketler, Bağlı Takvimler, Yardım, Dil, Hizmetler, MediFinder, Hatırlatmalar | 41 |
| `home-reports.md` | TC-DC-ANASAYFA, TC-DC-RAPOR | MediFinder kutusu, yaklaşan takipler, kurulum ipucu, gelmeme raporu | 17 |
| `team-roles.md` | TC-DC-EKIP | Roller, Sahip yetkileri, davet e-postası, ekip yönetimi | 24 |
| `privacy.md` | TC-DC-GIZLILIK | Analitik/reklam SDK denetimi | 8 |
| **Toplam** | | | **210** |

## Task → senaryo → cihaz sonucu (13 Kasım 2026)

✅ geçti · ❌ hata · ◐ kısmen koşuldu · ⛔ engelli (sebep) · — koşulmadı

| Linear | Senaryolar | Sonuç |
|---|---|---|
| DOC-878 Hesabı dondur/kapat | TC-DC-AYAR-001…006 | ✅ dondur → "Dondurulmuş", geri aç → "Aktif". "Hesabı kapat"a basılmadı. |
| DOC-817 Paketler "Yakında" | TC-DC-AYAR-007…009 | ✅ menüde kilitli. Gözlem: `doctorcalendar://settings/packages` ekranı hâlâ açıyor. |
| DOC-533 Bağlı Takvimler | TC-DC-AYAR-010…013 | ◐ Google "Bağla" Google girişini açıyor ✅. Apple "Bağla" → "Bir sorun oluştu / Beklenmeyen bir hata oluştu." ❌ |
| DOC-536 Yardım araması | TC-DC-AYAR-014…015 | ⛔ makale listesi ve arama ekrandan kaldırılmış |
| DOC-702 PT-BR | TC-DC-AYAR-016…019 | ❌ seçenek var ama metinler İngilizce kalıyor, tarih "13 de nov. de 2026", gün kısaltmaları İngilizce |
| DOC-810 Aynı hizmet | TC-DC-AYAR-020…025 | ✅ "Ekli" rozeti, "Bu hizmet zaten ekli" + DÜZENLE, düzenlemede de aynı uyarı |
| DOC-814 MediFinder | TC-DC-AYAR-026…036 | ◐ ekranlar ve sırala/süz açılıyor. Yorum yok, hesap zaten bağlı. Profil düzenleme ve "Bildir" yapılmadı. |
| DOC-816 Hatırlatma ve ana sayfa | TC-DC-AYAR-037…041, TC-DC-ANASAYFA-001…002 | ✅ kota yenilenme günü, doktor notu kaydı, MF kutusu (bağlı hesap). Bağsız hesap ve hatırlatma planı denenmedi. |
| DOC-883 Gelmeme raporu | TC-DC-RAPOR-001…007 | ⛔ veri yok: kart boş durumun içinde, hiç çizilmiyor |
| DOC-584 Kurulum ipucu | TC-DC-ANASAYFA-007…010 | ✅ tamamlanmamış adımın altında ipucu. "Hizmet tanımla" ipucu için uygun hesap yok. |
| DOC-812 Öneri, takipler, bölüm hekimleri | TC-DC-ANASAYFA-003…006, TC-DC-BEKLEME-001…005, TC-DC-GERICAGIRMA-001…005 | ◐ Geri Çağırma'da "Zamanı gelen takipler" bölümü var. Takip, bekleme kaydı ve ekip yok. |
| DOC-881 Bekleme kaydı düzenleme | TC-DC-BEKLEME-006…010 | — süre kısaltıldı |
| DOC-550 Geçersiz saat | TC-DC-BEKLEME-011…016 | ✅ alan altında birer kez uyarı, başlangıç < bitiş uyarısı |
| DOC-882 Takip ekle | TC-DC-GERICAGIRMA-006…013 | ◐ giriş noktaları var (profil ve Geri Çağırma). Önizleme ve kaydetme koşulmadı. |
| DOC-528 / 526 / 527 / 813 | TC-DC-EKIP-001…024 | ⛔ tek hekimli hesap: Roller ekranı yalnız "Ekibini davet et" |
| DOC-815 Randevu alanları | TC-DC-RANDEVU-001…007 | ◐ en erken randevu bilgisi ✅, etkinlik başlığı ✅, iptalde haber ver seçimi ve "Hastaya mesaj gönderilmedi." ✅. Çakışan düzenleme ve katılımcılar test edilemedi. |
| DOC-854 Hassas randevu | TC-DC-RANDEVU-008…011 | ✅ anahtar (varsayılan kapalı) ve açıklama, detayda ve takvimde işaret, aracıda davet yok. Mesaj gitmemesi denenmedi. |
| DOC-701 Telefon rolü | TC-DC-RANDEVU-012…015 | ◐ Aracı kaydı ve gösterimi ✅. "+ Yeni Hasta"dan Yakını açılan hasta Oluştur'da "Kendisi" görünüyor ❌ |
| DOC-700 Çevrimdışı çakışma | TC-DC-RANDEVU-016…021 | ⛔ uçak modu + ikinci istemci (web) gerekiyor |
| DOC-639 "Geldi" erken | TC-DC-RANDEVU-022…024 | ◐ 45 gün sonraki randevuda menüde "Geldi" yok ✅. Sunucu kuralı yok (BACKEND_TODO #56). |
| DOC-622 Tekrar gönder, 155 karakter | TC-DC-RANDEVU-025…028 | ◐ 155/156 sınırı ✅. "Tekrar gönder" için mesaj geçmişi yok. |
| DOC-884 Günü boşalt | TC-DC-TAKVIM-001…009 | ✅ önizleme, seçenekler, onay, VAZGEÇ, sonuç ("1 iptal edildi · 0 kaydırıldı · 0 yapılamadı"; yalnız etkinlikli gün) |
| DOC-879 Hasta düzenleme | TC-DC-HASTA-001…008 | ◐ form dolu açılıyor, rol değişiyor, aynı numara kuralı ✅. **İlçe alanı yok** ❌ |
| DOC-880 Hasta notu | TC-DC-HASTA-009…013 | ✅ ekle (başlık, metin, renk), boş uyarısı, onaylı silme. Bağlantı kopması denenmedi. |
| DOC-636 Giriş ekranları | TC-DC-GIRIS-001…011 | ✅ ilk ekran, boş alan ve geçersiz e-posta. Yanlış şifre denenmedi. |
| DOC-628 not_practitioner | TC-DC-GIRIS-012…014 | ⛔ takvimsiz yönetici hesabı gerekiyor |
| DOC-611 / 553 MF ile giriş | TC-DC-GIRIS-015…026 | ◐ düğme MF girişini uygulama içi WebView'da açıyor. MF "Takvimim" dönüşü dev'de `dev.doctorcalendar.com`'a gidiyor ve Chrome açılıyor ❌. `www…/auth/mf?code=` ile giriş ✅ |
| DOC-602 Şifre ekranları | TC-DC-GIRIS-027…038 | ◐ "Şifremi Unuttum" uygulamanın kendi ekranı, boş alan uyarısı ✅, "Şifre değiştir" boş alan uyarıları ✅. Kod/şifre girilmedi. |
| DOC-681 Gizlilik | TC-DC-GIZLILIK-001…008 | — elle (ağ izleme). Uygulamada analitik/reklam SDK'sı bulunmadı (kod taraması). |

## Otomasyon altyapısı

- **Giriş (Play paketi):** `maestro/subflows/login-via-mf-takvimim.yaml`. MediFinder uygulamasında (doktor oturumu açık) "Takvimim" → Chrome'daki adresten tek kullanımlık kod → `https://www.doctorcalendar.com/auth/mf?code=…`. Geliştiricinin `doctorcalendar://dev-login` bağlantısı Play paketinde çalışmaz. Uygulama verisi silindikten sonra da çalıştığı doğrulandı.
- **Hazır flow'lar** (`maestro/flows/<alan>/`): `doc-702-language-pt-br.yaml`, `doc-878-account-freeze-unfreeze.yaml`, `doc-701-appointment-contact-role.yaml`, `setup-qa-test-patient.yaml`. Geliştiricinin flow'ları dc-mobile `e12b821` `.maestro/flows/` altında. Giriş satırı yukarıdaki subflow'la değiştirilerek kullanılabilir.
- **Maestro notları:** Bu uygulamada `hideKeyboard` geri tuşu gibi davranıp ekrandan çıkıyor; klavyeyi `adb shell input keyevent 111` ile kapat. `takeScreenshot` yalnız `--test-output-dir` altına yazar. Randevu saat penceresi slot listesiyle açılır: `appointment-form-time-sheet-slots-option-<ISO UTC>` seç.
- **testID eksikleri:** mesaj ekranı (`appointments/[id]/messages`), randevu notu, giriş ekranları, ana sayfa kartları, Roller, Ayarlar › MediFinder, Değerlendirmeler, Hatırlatmalar, Hizmetler. Bu ekranlarda seçiciler metinle yazıldı.
- **Test verisi:** hesapta QA-TEST Hasta1 (+905550000001, Kendisi) ve QA-TEST Hasta2 (aynı numara, Yakını) kaldı. API'de hasta silme yok. Mesaj gönderen adımlar (hastaya haber ver, Tekrar gönder, günü boşaltma, takip) yalnız testçiye ait numarayla koşulmalı.
