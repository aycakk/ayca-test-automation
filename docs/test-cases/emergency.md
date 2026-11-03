# Acil durum penceresi

Kimlik öneki: `TC-ACIL`. Ana Sayfa > "Hızlı erişim" > "Acil durum" ile açılan "Acil Yardım" penceresi: ülkeye göre ambulans numarası, arama düğmesi, en yakın hastane ve eczane, konum izni. Okuma kuralları: `README.md`.

## Güvenlik kuralı

- **Gerçek bir telefonda "{{number}} Acil Çağrı" düğmesine hiçbir koşulda dokunulmaz.** Acil numaralar SIM'siz ve uçak modunda da aranabilir; deneme amaçlı arama gerçek bir acil hattı meşgul eder.
- Arama düğmesine otomasyonda hiç dokunulmaz.
- Gerçek cihazda yalnız düğmenin metni okunur (doğru numara mı).

## Senaryo listesi

| Kimlik | Başlık | Öncelik | Otomasyon |
|---|---|---|---|
| TC-ACIL-001 | Konum izni olmadan "Konum İznini Ver": ortak pencere ve izin sonrası satırlar | P1 | yazılabilir |

**Ortak ön koşullar**
- Test ortamı (apiv3): kullanımdaki test paketi. Emülatör `MF_QA_Pixel` (Türkçe, konum İstanbul).
- Pencere Ana Sayfa > "Hızlı erişim" > "Acil durum" ile açılır (TC-ANASAYFA-004). Arama düğmesine dokunulmaz (güvenlik kuralı).

### TC-ACIL-001 · Konum izni olmadan "Konum İznini Ver": ortak pencere ve izin sonrası satırlar

- **Durum:** Taslak (1.6.6 (40), `9ad24e77`): koddan yazıldı, ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Misafir · **İlgili risk:** #6
- **Sürüm:** 1.6.6 (40) ve sonrası (`510ef2c0`): izin reddinde ortak "Konum izni gerekli" penceresi ve izin verilince satırların hemen gelmesi bu sürümde geldi; önceki pakette sistem uyarısı çıkıyordu.
- **Ön koşul ve test verisi:** Misafir ana sayfası, uygulamaya konum izni verilmemiş. Cihazın konumu açık.
- **Teknik:** Durum geçişi: izin yok → reddedildi → izin verildi; pencere üstüne pencere.
- **Otomasyon:** Yazılabilir: misafir, yalnız Android; arama düğmesine dokunulmaz.

**Adımlar**
1. "Acil durum"u aç; "Konum İznini Ver"e dokun. Sistemin sorduğu izinde "İzin verme"ye dokun.
2. Açılan pencerede "İptal"e dokun.
3. "Konum İznini Ver"e yeniden dokun; bu kez izni ver.
4. "En Yakın Hastane" satırına dokun.

**Beklenen sonuç**
- 1: "Acil Yardım" penceresinin üstüne alttan "Konum izni gerekli" penceresi açılır ("Yakınındaki yerleri gösterebilmemiz için Ayarlar'dan konum iznini aç.", "Ayarları Aç", "İptal").
- 2: Üstteki pencere kapanır; "Acil Yardım" penceresi açık ve yerinde kalır.
- 3: "Konum İznini Ver" düğmesi, pencere kapanmadan "En Yakın Hastane" ve "En Yakın Eczaneler" satırlarına döner; mesafe gelene kadar "En yakın aranıyor…" görünebilir.
- 4: Keşfet'te konuma göre en yakın hastaneler listelenir. Konum alınamazsa "Konumun alınamadı" penceresi çıkar.
