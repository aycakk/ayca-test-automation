# Topluluk

Kimlik öneki: `TC-TOPLULUK`. Topluluk sekmesi (Akış ve Reels, hikâyeler, kategori sekmeleri, sıralama), gönderi kartı, tepkiler, soru kartı ve hekim yanıtı, gönderi ayrıntısı ve yorumlar, Reels, gönderi oluşturma (tip seçimi, medya, kırpma, soru), misafir kapısı, takip, gönderi listeleri (Gönderilerim, Kaydedilenler, profil akışı). Gönderi bildirimleri ve bağlantıların gerçek cihaz tarafı: `notifications-deeplinks.md`. Okuma kuralları: `README.md`.

## Senaryo listesi

| Kimlik | Başlık | Öncelik | Otomasyon |
|---|---|---|---|
| TC-TOPLULUK-001 | Soru formunda "Daha fazla": tüm hizmetler ayrı ekranda, arama ve seçim | P1 | kısmen (Android) |

**Ortak ön koşullar**
- Test ortamı (apiv3): kullanımdaki test paketi. Emülatör `MF_QA_Pixel` (Türkçe).
- Gönderi oluşturma oturum ister. Gönderi paylaşılmaz: paylaşım test hesaplarımızın dışında görünen veri yazar (onay gerekli).

### TC-TOPLULUK-001 · Soru formunda "Daha fazla": tüm hizmetler ayrı ekranda, arama ve seçim

- **Durum:** Taslak (1.6.6 (40), `9ad24e77`): koddan yazıldı, ilk koşuda gözden geçirilecek.
- **Öncelik:** P1 · **Rol:** Hasta · **İlgili risk:** #6, #7
- **Sürüm:** 1.6.6 (40) ve sonrası (`9ad24e77`): tüm hizmet listesi bu sürümde alttan açılan pencereden ayrı bir ekrana (`ComposeServiceCatalog`) taşındı (MF-5062); önceki pakette uzun liste kaydırılırken pencere beyazlayıp kendiliğinden kapanıyordu.
- **Ön koşul ve test verisi:** Hasta hesabıyla oturum. Topluluk sekmesi.
- **Teknik:** Hata tahmini: uzun listede hızlı kaydırma; durum geçişi: form → katalog → form.
- **Otomasyon:** Kısmen: `maestro/flows/community/question-service-catalog.yaml` (1–6), yalnız Android; gönderi paylaşılmaz. Engel: erişilebilirlik düzeltmesi (iOS'ta gönderi tipi penceresinin içi görünmüyor; kataloğu aşağı çekerek kapatma yalnız iOS'ta var); test verisi (7. adım: hekim kimliğinde fotoğraf ya da video gönderisi, cihazda medya gerekir).

**Adımlar**
1. Topluluk sekmesinde "+"ya dokun, soru türünü seç.
2. Hizmet çiplerinin sonundaki "Daha fazla"ya dokun.
3. Listeyi baştan sona hızlıca kaydır, sonra başa dön.
4. "Hizmet ara" kutusuna bir hizmet adının ilk harflerini yaz; sonra eşleşmeyen bir şey yaz.
5. Aramayı temizleyip listeden bir hizmet seç.
6. "Daha fazla"yı yeniden aç; liste tepedeyken ekranı aşağı çekerek kapat. Yeniden aç ve sağ üstteki kapatma düğmesiyle kapat. Android'de geri tuşunu da dene.
7. Fotoğraf ya da video gönderisi türünde (hekim/kurum kimliğinde) hizmet seçimini aç (doğrulanmalı).

**Beklenen sonuç**
- 2: Alttan tam sayfa "Servis seç" ekranı açılır; üstte "Hizmet ara" kutusu, altında bütün hizmetler, her satırın altında ana alanının adı.
- 3: Liste kesintisiz kayar; ekran beyazlamaz, kendiliğinden kapanmaz.
- 4: Liste yazılana göre süzülür; eşleşme yoksa "Eşleşen hizmet yok".
- 5: Ekran kapanır, soru formuna dönülür; seçilen hizmet çip satırının başında seçili görünür (adı uzunsa öneri çipleri tek satıra sığmaz, "Daha fazla"nın ardında kalır). Form metni silinmez.
- 6: Üç yol da ekranı kapatır, seçim değişmez. Önceden seçili hizmet katalogda listenin en üstünde ve işaretli durur. Liste aşağı kaydırılmışken aşağı çekmek ekranı kapatmaz, listeyi kaydırır.
- 7: Kendi hizmetleri kısa listesi eskisi gibi alttan açılan pencerede kalır; seçiliye yeniden dokununca seçim kalkar.
