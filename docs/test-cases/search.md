# Arama ve keşif

Kimlik öneki: `TC-ARAMA`. Arama sonuçlarının filtreleri (ülke ve şehir), sonuç kartlarındaki konum satırı. Arama, Keşfet ve profil açma otomatik testlerle kontrol ediliyor (`maestro/flows/search/`, `docs/coverage.md`). Bu dosya otomatik testlerin dokunmadığı kısımları tutar. Okuma kuralları: `README.md`.

**Sürüm:** 1.6.3 (3) ve sonrası (`71ac4a78`): şehir servisi (`/city/`) bu sürümde geldi; dosyadaki bütün senaryolar için geçerli.

Bu dosyanın senaryoları 1.6.3 (5) (`1e573e01`) test planı taramasında koddan taslak olarak yazıldı. 1.6.3'te şehir listeleri açılış verisinden (`/bootstrap/`) değil, yeni şehir servisinden (`/city/`, `src/services/api/city/`) geliyor: ülke seçilince o ülkenin şehirleri uygulama dilinde yüklenir. Aramada yalnız listelenebilir şehirler (`is_listable`) gösterilir.

**Ortak ön koşullar**
- Test ortamı (apiv3). Temiz kurulum → "Misafir olarak devam et". Simülatör konumu İstanbul.
- Diğer diller başlatma argümanıyla açılır (`scripts/language-tour.sh` gibi); simülatörün dili Türkçe kalır.

## Senaryo listesi

| Kimlik | Başlık | Öncelik | Otomasyon |
|---|---|---|---|
| TC-ARAMA-001 | Sonuç filtrelerinde ülke ve şehir | P1 | yazılabilir |
| TC-ARAMA-002 | Sonuç kartlarında şehir adı ve dil | P2 | yazılabilir |

---

### TC-ARAMA-001 · Sonuç filtrelerinde ülke ve şehir

- **Durum:** Taslak (1.6.3 (5), 1e573e01): koddan yazıldı, ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Misafir · **İlgili risk:** #11
- **Ön koşul ve test verisi:** Keşfet'te bir kategori ya da arama sonucu açık.
- **Teknik:** Denklik sınıfları: şehir listesi olan ülke (Türkiye), az şehirli ülke, ülke seçilmemiş.
- **Otomasyon:** Yazılabilir: misafirle; yalnız okur. Filtre penceresi alttan açılan pencereyse engel erişilebilirlik düzeltmesi olur (doğrulanmalı).

**Adımlar**
1. Sonuç ekranında "Filtreler"i aç.
2. Ülke seçmeden şehir seçimine bak.
3. Ülke olarak Türkiye'yi seç; şehir listesini aç.
4. Bir şehir seç, "Sonuçları göster"e dokun.
5. Filtrede başka bir ülke seç; şehir listesine yeniden bak.
6. "Temizle"ye dokun.

**Beklenen sonuç**
- 1: "Filtreler" penceresi.
- 2: Şehir listesi boş ya da pasif; ülke seçilmeden şehir gelmez.
- 3: Türkiye'nin şehirleri yüklenir (yüklenirken bekleme göstergesi); listede ilçe ya da mahalle düzeyinde ad olmamalı.
- 4: Sonuçlar o şehre göre süzülür; kartlarda o şehir yazar.
- 5: Önceki ülkenin şehri silinir; yeni ülkenin şehirleri gelir.
- 6: Filtreler sıfırlanır.

### TC-ARAMA-002 · Sonuç kartlarında şehir adı ve dil

- **Durum:** Taslak (1.6.3 (5), 1e573e01): koddan yazıldı, ilk koşuda gözden geçirilecek.
- **Öncelik:** P2 · **Rol:** Misafir · **İlgili risk:** #11
- **Ön koşul ve test verisi:** Uygulama Türkçe ve İngilizce açılabiliyor.
- **Teknik:** Denklik sınıfları: dil (Türkçe, İngilizce); şehri bilinen ve bilinmeyen kayıt.
- **Otomasyon:** Yazılabilir: misafirle; yalnız okur, dili başlatma argümanıyla değiştirir.

**Adımlar**
1. Ana sayfanın arama kutusunda "İstanbul" ara; sonuç kartlarındaki konum satırına bak.
2. Keşfet → "Doktor" kategorisindeki kartlara bak.
3. Uygulamayı İngilizce açıp 1'i tekrarla.

**Beklenen sonuç**
- 1: Konum "Şehir, Ülke" biçiminde (ör. "İstanbul, Türkiye"); şehir adı boş kalmamalı. Kartlar açıldıktan biraz sonra şehir adı belirebilir (şehir adı ayrı istekle geliyor; doğrulanmalı).
- 2: 1'deki gibi.
- 3: Şehir ve ülke adları uygulama dilinde (ör. "Istanbul, Turkey"); dil değişince eski dildeki ad kalmamalı.
