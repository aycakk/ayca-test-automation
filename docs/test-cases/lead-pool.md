# Lead havuzu, gelen konsültasyonlar ve İşletmem

Kimlik öneki: `TC-LEAD`. Lead havuzu (maskeli hasta talepleri), lead satın alma (kredi ve aylık paket hakkı), satın alınan lead ile iletişim, gelen konsültasyonları onaylama, reddetme ve ziyaret onayı, İşletmem satırları. Okuma kuralları: `README.md`.

**Ortak ön koşullar**
- Test ortamı (apiv3). Hekim (`practitioner`) ve kurum yöneticisi (`provider-admin`) hesapları. Hekim `/wallet/user/*`, kurum `/wallet/provider/*` uçlarını kullanır; ana senaryolar iki kimlikle ayrı koşulur.
- Lead satın alma krediyi geri alınamaz şekilde düşürür. Her satın almadan önce ve sonra Planım'daki "Kalan kredi bakiyeniz"i not et.
- Havuzda satın alınabilir lead üretmek için hasta hesabıyla "Ücretsiz teklif al" gönderilir (TC-TEKLIF-001/007); talebin hedef ülkesi ve hizmeti kurumunkiyle eşleşmeli.
- Kurum üyesi bu ekranlara giremez (üye uyarısı, TC-ROL-005).
- Lead ve konsültasyon ayrıntıları alttan açılan pencerelerde (`BusinessSheetHost`); Maestro içeriği göremez.

## Senaryo listesi

| Kimlik | Başlık | Öncelik | Otomasyon |
|---|---|---|---|
| TC-LEAD-001 | Lead havuzu ve maskeli ayrıntı | P0 | engelli: test verisi, erişilebilirlik düzeltmesi |
| TC-LEAD-002 | Yeterli bakiyeyle lead satın alma | P0 | engelli: test verisi, onay gerekli, erişilebilirlik düzeltmesi |
| TC-LEAD-003 | Aylık paket hakkı ve cüzdan bölünmesi | P0 | engelli: test verisi, onay gerekli, erişilebilirlik düzeltmesi |
| TC-LEAD-004 | Yetersiz kredide kredi alıp satın alma | P1 | engelli: test verisi, onay gerekli, erişilebilirlik düzeltmesi |
| TC-LEAD-005 | Satın alınamayan lead'ler | P1 | engelli: test verisi, erişilebilirlik düzeltmesi |
| TC-LEAD-006 | Son hak için iki alıcı | P1 | engelli: gerçek cihaz, test verisi, onay gerekli |
| TC-LEAD-007 | Çift dokunma | P1 | engelli: test verisi, onay gerekli, erişilebilirlik düzeltmesi |
| TC-LEAD-008 | Satın alınan lead ile iletişim | P1 | engelli: test verisi, erişilebilirlik düzeltmesi |
| TC-LEAD-009 | Gelen konsültasyonu onaylama ve reddetme | P0 | engelli: onay gerekli, erişilebilirlik düzeltmesi |
| TC-LEAD-010 | Ayrıntıdan mesaj: sessiz onay | P1 | engelli: onay gerekli, erişilebilirlik düzeltmesi |
| TC-LEAD-011 | Ziyaret onayı | P2 | engelli: test verisi, erişilebilirlik düzeltmesi |
| TC-LEAD-012 | İşletmem satırları ve hata durumları | P2 | engelli: test verisi, erişilebilirlik düzeltmesi |

---

### TC-LEAD-001 · Lead havuzu ve maskeli ayrıntı

- **Sürüm:** 1.6.4 (12) ve sonrası (`176ba1db`): lead hakları (hak sayısı, kapanma) bu sürümde geldi.
- **Öncelik:** P0 · **Rol:** Hekim; kurum yöneticisi · **İlgili risk:** #5
- **Ön koşul ve test verisi:** Havuzda farklı durumlarda lead'ler: hiç satılmamış, kısmen satılmış, kotası dolmuş, zamanı "En kısa sürede" (acil) olan.
- **Teknik:** Denklik sınıfları: lead kartının durumu.
- **Otomasyon:** Engelli: 1–2 (başlık ve çipler) bugün yazılabilir. Engel: test verisi (havuzda farklı durumlarda lead'ler); erişilebilirlik düzeltmesi (4: lead ayrıntı penceresi).

**Adımlar**
1. İşletmem → "Lead havuzu" (ya da Sen panosundaki lead kartı).
2. Üstteki çiplere sırayla dokun: "Tümü", "Yeni", "Acil", "1-3 ay", "3-6 ay", "Emin değilim", "Satın alınanlar".
3. Kartları oku.
4. Satın alınmamış bir kartta "İncele".
5. Listeyi sona kadar kaydır.

**Beklenen sonuç**
- 1: Başlık "Lead Havuzu"; çiplerde "(n)" sayaçları. Bakiye bu ekranda gösterilmez.
- 3: Hasta adı maskeli, telefon yok. Rozet: zaman "En kısa sürede" ise "Acil", değilse yeni lead'de "Yeni". Durum satırı: hiç satılmamışta "{{count}} hak açık", kısmen satılmışta (kırmızı) "{{count}} hak kaldı", kotası dolanda "Kapandı · {{sold}}/{{total}} satıldı". Ana düğme "Satın al · {{credits}} kredi" (kotası dolanda "Kapandı"); ikincil düğme "İncele".
- 4: "Lead Detayı" / "Lead #{{id}}": maskeli ad ve telefon, hastanın ülkesi, hedef, hizmet, zaman, bütçe, "{{count}} dosya" ve "Dosyalar satın alma sonrası açılır."; altta "{{count}} teklif hakkı kaldı", "{{total}} haktan {{sold}} tanesi satın alındı." ve "İletişim bilgileri satın alma sonrası açılır." E-posta, not ve şehir görünmez.
- 5: Sonsuz liste 20'şer yüklenir.
- "Yurt dışından" ve "Yedek" etiketleri çevirilerde var ama hiçbir kartta çizilmiyor (bilgi). Yedek lead açıklaması yalnız ayrıntıda: "Hasta {{country}} istedi; orada klinik olmadığı için size de açıldı".
- Boş havuzda "Henüz lead yok" / "Yeni hasta lead'leri geldikçe burada görünecek."

### TC-LEAD-002 · Yeterli bakiyeyle lead satın alma

- **Öncelik:** P0 · **Rol:** Hekim; kurum yöneticisi (iki ayrı koşu) · **İlgili risk:** #5, #1
- **Ön koşul ve test verisi:** Fiyatı bilinen satın alınabilir bir lead; bakiye fiyattan fazla; aylık paket hakkı yok (ya da tükenmiş).
- **Teknik:** Denklik sınıfları: ödeme sahibi hekim ve kurum.
- **Otomasyon:** Engelli. Engel: test verisi (satın alınabilir lead ve yeterli bakiye); onay gerekli (lead satın alma krediyi geri alınamaz şekilde düşürür); erişilebilirlik düzeltmesi (2–4: satın alma ve ayrıntı pencereleri).

**Adımlar**
1. Kartta "Satın al · {{credits}} kredi".
2. "Satın almayı onayla" penceresini oku.
3. "Leadi satın al · N kredi".
4. Açılan ayrıntıyı oku; pencereyi kapat.
5. Kartın durumuna, "Satın alınanlar" sekmesine ve İşletmem → "Konsültasyonlar" → "Satın alınan"a bak.
6. Planım'daki bakiyeye ve "İşlem geçmişi" → "Harcamalar"a bak.

**Beklenen sonuç**
- 2: Satırlar "İlgilendiği işlemler", "Hastanın ülkesi", "Tedavi istediği yer", "Tahmini bütçe", "Kalan kontenjan", (varsa) "Plan indirimi", "Harcanacak kredi", "Kredi bakiyen", "Satın alma sonrası" (= bakiye − harcanacak kredi).
- 3: Düğme istek sürerken yükleniyor gösterir, "İptal" pasif. Bildirim "Lead satın alındı".
- 4: Tam ad, telefon, e-posta, şehir, "Hastanın mesajı" ve dosyalar açılır; hastanın hesabı varsa "Mesaj gönder", telefon varsa "Telefonla ara".
- 5: Kart "Satın aldınız", ana düğme "Mesaj gönder", ikincil "Detay". Lead her iki listede.
- 6: Bakiye tam "Harcanacak kredi" kadar azalmış; hareket "Lead satın alma".

### TC-LEAD-003 · Aylık paket hakkı ve cüzdan bölünmesi

- **Sürüm:** 1.6.4 (11) ve sonrası (`34971c65`): aylık paket hakkı ve cüzdan bölünmesi bu sürümde geldi.
- **Öncelik:** P0 · **Rol:** Kurum yöneticisi (aylık lead hakkı veren ücretli plan) · **İlgili risk:** #5, #1
- **Ön koşul ve test verisi:** Paket hakkı ve fiyatı bilinen üç lead (geliştiriciyle ayarlanabilir): hak = fiyat, hak = fiyat − 1, hak = 0.
- **Teknik:** Sınır değer analizi: kalan paket hakkı fiyata eşit, bir eksik, sıfır.
- **Otomasyon:** Engelli. Engel: test verisi (aylık lead hakkı veren ücretli plan, fiyatı bilinen üç lead); onay gerekli (lead satın alma); erişilebilirlik düzeltmesi (satın alma penceresi).

**Adımlar**
1. Satın alma penceresinde "Paket hakkından" ve "Cüzdandan" satırlarını ve "Satın alma sonrası" bakiyesini oku.
2. Her durumda satın al; Planım'daki bakiyeyi kontrol et.

| # | Kalan paket hakkı | Beklenen pencere | Beklenen bakiye değişimi |
|---|---|---|---|
| 1 | = fiyat | "Paket hakkından" = fiyat, "Cüzdandan" = 0 | Değişmez |
| 2 | = fiyat − 1 | "Paket hakkından" = fiyat − 1, "Cüzdandan" = 1 | 1 azalır |
| 3 | 0 | Paket hakkı satırları yok | Fiyat kadar azalır |

**Beklenen sonuç**
- Bakiye yalnız cüzdandan düşen kadar azalır; tamamı paket hakkından karşılanan lead'de değişmez.
- Sen panosundaki "Aylık paket hakkın: {{count}} kredi kaldı" (gösteriliyorsa) her alımdan sonra güncellenir.

### TC-LEAD-004 · Yetersiz kredide kredi alıp satın alma

- **Öncelik:** P1 · **Rol:** Hekim · **İlgili risk:** #5, #1
- **Ön koşul ve test verisi:** Bakiye lead fiyatından az; test kartı 4242. Sınır için iki durum: bakiye = fiyat (eksik 0) ve bakiye = fiyat − 1 (eksik 1).
- **Teknik:** Sınır değer analizi: eksik kredi 0, 1 ve özel miktarın en azından (25) küçük eksik.
- **Otomasyon:** Engelli. Engel: test verisi (bakiyesi lead fiyatına eşit ve bir eksik hesap); onay gerekli (kredi ödemesi ve lead satın alma); erişilebilirlik düzeltmesi (satın alma penceresi).

**Adımlar**
1. Bakiye = fiyat iken satın alma penceresini aç.
2. Bakiye = fiyat − 1 iken aç.
3. Turuncu "Kredi al"a dokun.
4. Açılan "Kredi satın al" ekranında özel miktar alanını oku → öde (4242) → Planım'a dön.
5. Lead'i satın al.

**Beklenen sonuç**
- 1: Satın alınabilir, "Kredi al" yok.
- 2: "{{count}} kredi eksik" (1); "Leadi satın al" pasif; turuncu "Kredi al" var.
- 3: Pencere kapanır, kredi ekranı açılır.
- 4: Özel miktar eksik krediyle önceden dolmuştur ama paketin en az değerine (ör. 25) yükseltilir. Ödeme sonrası bakiye artar.
- 5: Satın alma tamamlanır (TC-LEAD-002).

### TC-LEAD-005 · Satın alınamayan lead'ler

- **Sürüm:** 1.6.4 (12) ve sonrası (`176ba1db`): satın alınamama nedenleri bu sürümde geldi.
- **Öncelik:** P1 · **Rol:** Hekim; kurum yöneticisi · **İlgili risk:** #5
- **Ön koşul ve test verisi:** Her satır için uygun lead ya da hesap durumu (geliştirici desteği).
- **Teknik:** Denklik sınıfları: satın alma engelinin nedeni.
- **Otomasyon:** Engelli. Engel: test verisi (her satır için lead ya da hesap durumu, geliştirici hazırlar); erişilebilirlik düzeltmesi (satın alma ve ayrıntı pencereleri).

**Adımlar**
Her satırda kartı ve satın alma penceresini aç; mümkünse satın almayı dene.

| # | Durum | Beklenen metin |
|---|---|---|
| 1 | Bütün haklar satılmış | Kart "Kapandı"; pencerede "Bu lead'in tüm satın alma hakları doldu." |
| 2 | Plan lead almayı kapsamıyor | "Planın lead satın almayı kapsamıyor"; "Kredi al" çıkmaz |
| 3 | Öncelik penceresi | "Bu lead önce öncelikli paketlere açık; kısa süre sonra sana da açılacak" |
| 4 | Ülke uyuşmazlığı | "Bu lead'in hedef ülkesi hizmet verdiğiniz ülkeyle eşleşmiyor" |
| 5 | Hizmet uyuşmazlığı | "Bu lead'in hizmeti sunduğun hizmetler arasında değil" (bu lead'in listede gelmemesi beklenir) |
| 6 | Ödeme sorunu (TC-ODEME-011) | "Ödeme sorunu nedeniyle lead satın alma askıya alındı" |
| 7 | İade edilmiş satın alma | Kart "Erişim kapalı"; ayrıntıda "İade edildi — bu lead için iletişim kapalı." |
| 8 | Geri alınmış satın alma | "Geri alındı — bu lead için iletişim kapalı." |
| 9 | Fiyatı tanımsız | "Bu lead için fiyat henüz tanımlanmamış"; düğme pasif |

**Beklenen sonuç**
- Her satırda tablodaki metin; satın alma düğmesi pasif ya da istek reddedilir; kredi düşmez.
- Krediyle çözülemeyen engellerde "Kredi al" görünmez.

### TC-LEAD-006 · Son hak için iki alıcı

- **Öncelik:** P1 · **Rol:** İki ayrı hekim ya da kurum hesabı, iki cihaz · **İlgili risk:** #5, #1
- **Ön koşul ve test verisi:** Tek hakkı kalmış bir lead ("1 hak kaldı").
- **Teknik:** Durum geçişi: son hak → A aldı → B için tükendi.
- **Otomasyon:** Engelli. Engel: gerçek cihaz (iki cihaz aynı anda); test verisi (tek hakkı kalmış lead); onay gerekli (lead satın alma).

**Adımlar**
1. A ve B aynı lead'in satın alma penceresini açar.
2. A "Leadi satın al"a basar.
3. B "Leadi satın al"a basar.
4. İki hesabın bakiyesine bak.

**Beklenen sonuç**
- 2: A'nın alımı tamamlanır.
- 3: B'ye "Bu lead'in tüm satın alma hakları doldu" çıkar; B'nin bakiyesi değişmez.
- 4: Yalnız A'nın bakiyesi azalmıştır.

### TC-LEAD-007 · Çift dokunma

- **Öncelik:** P1 · **Rol:** Hekim · **İlgili risk:** #5, #6
- **Ön koşul ve test verisi:** Satın alınabilir iki lead.
- **Teknik:** Denklik sınıfları: tek dokunuş, çok hızlı çift dokunuş, pencereyi kapatıp yeniden deneme.
- **Otomasyon:** Engelli. Engel: test verisi (satın alınabilir iki lead); onay gerekli (lead satın alma); erişilebilirlik düzeltmesi (2–3: satın alma penceresi).

**Adımlar**
1. Kartta "Satın al"a çok hızlı iki kez dokun.
2. Satın alma penceresinde "Leadi satın al"a çok hızlı iki kez dokun.
3. İkinci lead'de istek sürerken pencereyi kapatmayı dene, sonra aynı lead'i tekrar satın al.

**Beklenen sonuç**
- 1: Tek pencere açılır (kartta 450 ms'lik kilit var).
- 2: Tek satın alma, tek kredi düşüşü.
- 3: İkinci deneme yeni bir alım yaratmaz; ya "Bu lead'i zaten satın aldın" ya da aynı alımın ayrıntısı. Arayüz ikinci alımı da "Lead satın alındı" diye gösterebilir; bakiye yalnız bir kez düşmeli (doğrulanmalı).

### TC-LEAD-008 · Satın alınan lead ile iletişim

- **Öncelik:** P1 · **Rol:** Hekim; hasta (karşı taraf) · **İlgili risk:** #5, #8
- **Ön koşul ve test verisi:** Hesabı olan bir hastanın satın alınmış lead'i; hesabı olmayan (misafir talebi) bir lead.
- **Teknik:** Denklik sınıfları: hastanın hesabı var, yok.
- **Otomasyon:** Engelli. Engel: test verisi (hesabı olan hastanın ve misafir talebinin satın alınmış lead'leri); erişilebilirlik düzeltmesi (3–4: satın alma ayrıntısı penceresi).

**Adımlar**
1. Satın alınmış lead'in kartında "Mesaj gönder".
2. Hastaya bir mesaj yaz; hasta hesabıyla gelen kutusuna bak.
3. Hesabı olmayan lead'de "Mesaj gönder".
4. Ayrıntıda "Telefonla ara"ya **yalnız simülatörde** dokun.

**Beklenen sonuç**
- 1: Sohbet açılır; gelen kutusundaki satırın rozeti "Lead".
- 2: Mesaj hastaya ulaşır.
- 3: Satın alma ayrıntısı açılır (mesajlaşma yok).
- 4: Simülatörde arama açılamaz uyarısı çıkar. Gerçek cihazda dokunulmaz (gerçek bir numara aranır).

### TC-LEAD-009 · Gelen konsültasyonu onaylama ve reddetme

- **Öncelik:** P0 · **Rol:** Hekim ya da kurum yöneticisi; hasta (karşı taraf) · **İlgili risk:** #5, #14
- **Ön koşul ve test verisi:** Hasta hesabıyla bu hekime ya da kuruma gönderilmiş iki doğrudan konsültasyon talebi (TC-TEKLIF-017).
- **Teknik:** Durum geçişi: Beklemede → Onaylandı; Beklemede → Reddedildi; Beklemede → (hasta iptali) İptal edildi.
- **Otomasyon:** Engelli. Engel: onay gerekli (hasta hesabından hekime ya da kuruma doğrudan konsültasyon talepleri gerekir); erişilebilirlik düzeltmesi (2–3: ayrıntı ve onay pencereleri).

**Adımlar**
1. İşletmem → "Konsültasyonlar": "Tümü / Yeni / Yanıtlandı / Satın alınan" sekmelerini oku.
2. Birinci talebin kartında "Detaylar"; pencereyi oku ve kapat. Kartta "Onayla".
3. İkinci talebi "Detaylar"dan aç → "Reddet" → onay penceresinde "Reddet".
4. Hasta hesabıyla Sağlığım → "Konsültasyonlar"a bak.
5. Hastanın üçüncü bir talebi iptal etmesinden sonra (TC-TEKLIF-020) kurum tarafında karta bak.

**Beklenen sonuç**
- 2: Pencere "Konsültasyon Detayı" / "Konsültasyon #{{id}}", ilk yanıt yoksa "Yeni"; "Hasta profilini görüntüle →". Onayda "Konsültasyon onaylandı" / "Talep onaylanan konsültasyonlarınıza taşındı."; kart "Onaylandı", düğmesi "Mesaj gönder".
- 3: "Talep reddedilsin mi?" / "Hasta talebi reddedilmiş olarak görecek. Daha sonra yine onaylayabilirsiniz." → "Talep reddedildi" / "Konsültasyon reddedildi olarak işaretlendi."; kart "Reddedildi".
- 4: Hasta tarafında "Onaylandı" ve "Reddedildi"; onaylıda "Mesajlara Git".
- 5: Kart "İptal edildi"; "Mesaj gönder" pasif.
- Ret metni "Daha sonra yine onaylayabilirsiniz." diyor ama arayüzde reddedilmiş talebi onaylamanın yolu yok (olası metin hatası).
- Yetkisiz işlemde "Bu talebi değiştirme yetkiniz yok."; diğer hatalarda sunucunun metni, yoksa "Bu talep artık değiştirilemez." ya da "Durum güncellenemedi. Lütfen tekrar deneyin."

### TC-LEAD-010 · Ayrıntıdan mesaj: sessiz onay

- **Öncelik:** P1 · **Rol:** Hekim; hasta · **İlgili risk:** #5, #8
- **Ön koşul ve test verisi:** "Beklemede" durumunda bir doğrudan konsültasyon talebi.
- **Teknik:** Durum geçişi: Beklemede → (mesaj gönder) Onaylandı.
- **Otomasyon:** Engelli. Engel: onay gerekli (bekleyen bir doğrudan konsültasyon talebi gerekir); erişilebilirlik düzeltmesi (1: konsültasyon ayrıntı penceresi).

**Adımlar**
1. Talebi "Detaylar"dan aç → "Mesaj gönder".
2. Sohbete bir mesaj yaz; geri dön ve kartın durumuna bak.
3. Hasta hesabıyla talebe bak.

**Beklenen sonuç**
- 1: Sohbet açılır; talep bildirim çıkmadan "Onaylandı" olur (sessiz onay; onay başarısız olsa da sohbet açılır).
- 2: Gelen kutusundaki sohbet satırının rozeti "Konsültasyon".
- 3: Hasta tarafında "Onaylandı" ve "Mesajlara Git".
- Kartlarda bekleyen talebin ikinci düğmesi onay yetkisi varsa "Onayla", yoksa "Yanıtla"dır; uygulama haritasında anlatılan karttan sessiz onay bu sürümde ayrıntı penceresinden yapılır.

### TC-LEAD-011 · Ziyaret onayı

- **Öncelik:** P2 · **Rol:** Kurum yöneticisi; hasta · **İlgili risk:** #5, #14
- **Ön koşul ve test verisi:** Onaylanmış ve sunucunun ziyaret bilgisi döndürdüğü bir konsültasyon (doğrulanmalı: ziyaret kaydı ne zaman açılıyor).
- **Teknik:** Durum geçişi: onaylandı → bir taraf onayladı → iki taraf onayladı.
- **Otomasyon:** Engelli. Engel: test verisi (ziyaret bilgisi dönen onaylı konsültasyon); erişilebilirlik düzeltmesi (1–3: konsültasyon ayrıntı penceresi).

**Adımlar**
1. Kurum: konsültasyon ayrıntısında "Hasta geldi".
2. Hasta: Sağlığım → "Konsültasyonlar" → talep → "Ziyareti onayla".
3. İki tarafta ayrıntıyı yeniden aç.

**Beklenen sonuç**
- 1: "Ziyaret onayı kaydedildi"; hasta tarafında "Ziyareti onayla", kurum tarafında "Karşı tarafın ziyaret onayı bekleniyor."
- 3: "Ziyaret iki taraflı doğrulandı".
- Hata olursa "Durum güncellenemedi. Lütfen tekrar deneyin."

### TC-LEAD-012 · İşletmem satırları ve hata durumları

- **Öncelik:** P2 · **Rol:** Hekim; kurum yöneticisi · **İlgili risk:** #5
- **Ön koşul ve test verisi:** Hiç konsültasyonu olmayan bir hesap; silinmiş bir konsültasyon (geliştirici desteği).
- **Teknik:** Denklik sınıfları: dolu, boş ve hatalı liste.
- **Otomasyon:** Engelli: 1 bugün yazılabilir, 3 (zayıf ağ) elle denenir. Engel: test verisi (2: silinmiş konsültasyon, 4: bekleyen ekip daveti ya da şube talebi); erişilebilirlik düzeltmesi (2: ayrıntı penceresi).

**Adımlar**
1. Konsültasyonu olmayan hesapla İşletmem → "Konsültasyonlar".
2. Silinmiş bir konsültasyonun ayrıntısını bildirim ya da eski bir kartla aç.
3. Ağ zayıfken "Konsültasyonlar"ı aç.
4. İşletmem'de plan kartındaki bekleyen istek satırına bak ("{{count}} bekleyen istek").

**Beklenen sonuç**
- 1: "Henüz konsültasyon yok" / "Bir doktordan onay aldığında burada görünecek." Metin hastaya göre yazılmış; profesyonel ekranda yanlış (olası metin hatası).
- 2: Hata metni ya da "Tekrar dene" görünmeli. Olası hata: ayrıntı penceresi sonsuza kadar yükleniyor.
- 3: Hata anlaşılır biçimde gösterilmeli. Olası hata: hata, boş liste metniyle gösteriliyor.
- 4: "Ekip daveti veya şube talebi yanıtınızı bekliyor"; dokununca bekleyen istekler açılır.
