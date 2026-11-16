# Sürüm etki raporu: <sürüm> (<eski kısa hash> → <yeni kısa hash>)

| | |
|---|---|
| Önceki paket | <sürüm (build)>, commit `<hash>`, <tarih> |
| Yeni paket | <sürüm (build)>, commit `<hash>`, <tarih> |
| Kapsam | <N> commit, <M> dosya (+<eklenen>/-<silinen> satır) |
| Güven | Kesin: commit hash'leri ekipten geldi. / Yaklaşık: sürüm numarasının değiştiği commit'lerden bulundu. |
| Hazırlanma | <tarih>, `scripts/release-diff.sh` çıktısı ve kodun okunmasıyla |

## 1. Kısa özet

3–6 madde: bu sürümde ne değişti, en büyük risk ne, test önceliği ne.

## 2. Yeni özellikler

| Özellik | Kullanıcı gözüyle ne yapıyor | Etkilenen ekranlar | Rol | Risk | Kanıt |
|---|---|---|---|---|---|

## 3. Değişen davranışlar ve düzeltmeler

| Değişiklik | Etkilenen ekranlar | Neye dikkat | Kanıt |
|---|---|---|---|

## 4. Kaldırılan ekranlar ve özellikler

Kaldırılan her şey için: bir yerden hâlâ açılabiliyor mu (bildirim, derin bağlantı, eski menü)?

## 5. Riskli alanlar

| Alan | Neden riskli | Önerilen test |
|---|---|---|

## 6. Test planı

### 6.1 Büyüklük ve koşu planı

| | |
|---|---|
| Büyüklük | Küçük / Orta / Büyük: <gerekçe> |
| Panelin önerisi | <paneldeki Paket kutusunun dediği; farklıysa neden> |
| Otomatik | Önce smoke, sonra: <etkilenen alanlar / Regresyon / Hepsi> |
| Elle | <n> senaryo (P0 <a>, P1 <b>, P2 <c>), <x> düzeltme onayı, <y> yeni taslak |

### 6.2 Otomatik testler (Maestro)

Çalıştırılacak alanlar ve gruplar; bu sürüm için yazılması gereken yeni akışlar (hangi alan klasörüne, neyi doğrulayacak).

### 6.3 Manuel senaryolar

| Kimlik | Başlık | Öncelik | Neden |
|---|---|---|---|

Beklenen sonucu değişen metinlere dayanan senaryolar "Neden" sütununda "beklenen sonuç güncellenmeli" diye işaretlenir.

### 6.4 Düzeltme onayları

| Kayıt | Yeniden denenecek | Otomatik test |
|---|---|---|

### 6.5 Yeni senaryo taslakları

| Kimlik | Başlık | Dosya |
|---|---|---|

Taslaklar `projects/medifinder/test-cases/` içindeki alan dosyasına "Durum: Taslak" satırıyla yazıldı; ilk koşuda gözden geçirilir.

### 6.6 Elle keşif testi

20–40 dakikalık görev kartları. Her kartta: hedef, başlangıç noktası, denenecekler, dikkat edilecek veri ve kenar durumları.

### 6.7 Gerçek cihazda (TestFlight)

Yalnızca gerçek cihazda görülebilenler: bildirimler, kamera, gerçek performans, eski sürümden güncelleme.

### 6.8 Sunucu ve yapılandırma hazırlığı

Yeni ya da kaldırılan API uçları canlıda hazır mı? OTA runtime sürümü değişti mi? Yeni izinler, env değişiklikleri.

## 7. Geliştiriciye sorular

## 8. Bilinmeyenler ve kapsam dışı

Mobil koddan görülemeyenler (sunucu değişiklikleri, uzaktan ayarlar, feature flag'ler) ve raporun güven sınırları.
