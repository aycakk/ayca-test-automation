# Merve'nin işleri · retest yorumları · 9 Kasım 2026

Her işin altına yorum olarak yapıştırılacak metin ve eklenecek görseller. Görseller `doc-retest-b18-merve/` klasöründe.

## DOC-522 · Haftalık Plan’da mola saati girilirken gösterilen uyarı açıklayıcı değil

```markdown
**Retest:** DC Android 1.0.2 (18) · Android emülatörü (Android 16) · dev · 9 Kasım 2026 · hesap Ayça Kayacalı
**Sonuç:** ✅ Düzeldi

- Müsaitlik > Haftalık Plan > Mola > "Mola var": Başlangıç 25:00 girilip Kaydet'e basılınca "Geçerli bir saat girin (00:00–23:59)." uyarısı çıkıyor, alan kırmızı.
- Başlangıç 17:30, bitiş 17:00 girilince "Bitiş, başlangıçtan sonra olmalı." uyarısı çıkıyor.
- Biçim uyarısı ("SS:DD") artık çıkmıyor.

**Not:**
- Küçük: 25:00 durumunda aynı uyarı iki kez yazıyor (alanın altında ve formun altında).
- Plan kaydedilmedi.

**Ekler:** 522-25.jpg, 522-ters.jpg
```

## DOC-523 · Hizmet Kataloğu’nda “Randevu sonrası ara” 0 girildiğinde kaydedilmiyor ve karttaki ara bilgisi anlaşılır değil

```markdown
**Retest:** DC Android 1.0.2 (18) · Android emülatörü (Android 16) · dev · 9 Kasım 2026 · hesap Ayça Kayacalı
**Sonuç:** ✅ Düzeldi

- Muayene > Düzenle > "Randevu sonrası ara" 0 kaydedildi; tekrar açınca alanda 0 (değer olarak) görünüyor.
- 10 kaydedilince kartta "Her randevudan sonra 10 dk boşluk" yazıyor.
- 0'a geri alınınca kartta ara bilgisi görünmüyor.

**Not:**
- Test sonrası değer 0'a geri alındı.

**Ekler:** 523-tekrar-acildi.jpg, 523-kart-10.jpg, 523-kart-0.jpg
```

## DOC-524 · “Tekrar eden günler” zorunlu alan olarak işaretlenmemiş ve zorunlu alan yıldızları dikkat çekici değil

```markdown
**Retest:** DC Android 1.0.2 (18) · Android emülatörü (Android 16) · dev · 9 Kasım 2026 · hesap Ayça Kayacalı
**Sonuç:** ✅ Düzeldi

- Yeni Vardiya: "Tekrar eden günler *" yıldızlı; Doktor, Lokasyon ve Tekrar eden günler yıldızları kırmızı.
- Gün seçmeden "Vardiyayı Kaydet": kırmızı "En az bir gün seç" uyarısı, kayıt yapılmadı.

**Ekler:** 524-kaydet.jpg
```

## DOC-535 · Dil seçim ekranında dil isimleri yerine kodlar gösteriliyor

```markdown
**Retest:** DC Android 1.0.2 (18) · Android emülatörü (Android 16) · dev · 9 Kasım 2026 · hesap Ayça Kayacalı
**Sonuç:** ✅ Düzeldi

- Ayarlar > Dil: seçenekler "Sistem / Türkçe / English", başlık "Dil".
- Türkçe seçilince Ayarlar satırı "Dil · Türkçe"; English seçilince arayüz İngilizceye geçiyor ("Language · English").

**Not:**
- Bulgu adayı (açılmadı): pencere açıkken bir dil seçilince seçili düğmenin yazısı kayboluyor, yalnız mavi düğme kalıyor. İlk açılışta seçili "Sistem" yazısı görünüyor; Türkçe ve English'te iki kez tekrarlandı.
- Test sonrası dil Sistem'e geri alındı.

**Ekler:** 535-dil.jpg, 535-iki.jpg
```

## DOC-537 · “Lokasyonu düzenle” ekranında adres boşken kaydedilebiliyor ve adres alanına tıklandığında placeholder aşağı kayıyor

```markdown
**Retest:** DC Android 1.0.2 (18) · Android emülatörü (Android 16) · dev · 9 Kasım 2026 · hesap Ayça Kayacalı
**Sonuç:** ✅ Düzeldi

- Adres alanı "Adres *" (kırmızı yıldız).
- Adres silinince placeholder "Mahalle, cadde, no" alanın ortasında kalıyor, kaymıyor.
- Adres boşken Kaydet: alan kırmızı, "Bu alan zorunlu", kayıt yapılmadı; lokasyon adresi değişmedi.

**Not:**
- "Lokasyonu kapat" butonuna basılmadı.

**Ekler:** 537-crop.jpg, 537-kaydet.jpg
```

## DOC-539 · “Randevu Sayfası” ekranında unvan seçimine tıklanamıyor ve Görünen Ad alanına tıklandığında yazı kayıyor

```markdown
**Retest:** DC Android 1.0.2 (18) · Android emülatörü (Android 16) · dev · 9 Kasım 2026 · hesap Ayça Kayacalı
**Sonuç:** ✅ Düzeldi

- Unvan ("Yok") dokununca liste açılıyor: Yok, Prof. Dr., Doç. Dr., Uzm. Dr., Op. Dr., Dr.
- Görünen Ad alanına dokununca yazı yerinde kalıyor (önce/sonra aynı hizada).

**Not:**
- Seçim kaydedilmedi.

**Ekler:** 539-unvan.jpg, 539-ad-crop.jpg
```

## DOC-540 · Hizmet ücretine çok uzun bir değer girildiğinde uyarı verilmeden kaydetme başarısız oluyor

```markdown
**Retest:** DC Android 1.0.2 (18) · Android emülatörü (Android 16) · dev · 9 Kasım 2026 · hesap Ayça Kayacalı
**Sonuç:** ✅ Düzeldi

- Ücret alanına 20 rakam yazıldı; alan 10 rakamda duruyor (1234567890).
- Kaydet: alan kırmızı, "Ücret en fazla 1.000.000 olabilir." uyarısı; pencere açık kalıyor, listeye dönülmüyor.
- Kaydetmeden çıkınca ücret "Ücretsiz" olarak kaldı.

**Ekler:** 540-kaydet.jpg
```

## DOC-541 · “Paket Ekle” ekranında zorunlu alanlar işaretlenmemiş

```markdown
**Retest:** DC Android 1.0.2 (18) · Android emülatörü (Android 16) · dev · 9 Kasım 2026 · hesap Ayça Kayacalı
**Sonuç:** ✅ Düzeldi

- Paket Ekle: "Paket Adı *", "Bağlı Hizmet *", "Seans sayısı *" kırmızı yıldızlı; diğer formlarla aynı görünüm.

**Ekler:** 541-form.jpg
```

## DOC-542 · Ayarlar ekranında “Medifinder” seçeneğine tıklanamıyor

```markdown
**Retest:** DC Android 1.0.2 (18) · Android emülatörü (Android 16) · dev · 9 Kasım 2026 · hesap Ayça Kayacalı
**Sonuç:** ✅ Düzeldi

- Ayarlar > Tercihler ve destek > Medifinder satırında "Yakında" etiketi var (ok yok); diğer hazır olmayan satırlarla aynı.

**Ekler:** 542-medifinder.jpg
```

## DOC-543 · Takvim ekranında “Randevu Oluştur” butonu sola yaslanmış görüntüleniyor

```markdown
**Retest:** DC Android 1.0.2 (18) · Samsung Galaxy A17 (Android 16) · dev · 9 Kasım 2026 · hesap Ayça Ka
**Sonuç:** ✅ Düzeldi

- Takvim > Günlük > 25 Kasım ("Bu gün randevu yok"): "Randevu Oluştur" butonu ortalı (buton 381–697 px, ekran ortası 540).

**Not:**
- Kurulumu tamamlanmamış hesapta aynı yerde "Kuruluma devam et" çıkıyor; o da ortalı.

**Ekler:** 543-bos-gun.jpg
```

## DOC-544 · Hizmet Kataloğu ekranında “Düzenle” buton yazıları sola yaslanmış görüntüleniyor

```markdown
**Retest:** DC Android 1.0.2 (18) · Android emülatörü (Android 16) · dev · 9 Kasım 2026 · hesap Ayça Kayacalı
**Sonuç:** 🟡 Değişmedi (tasarım kararı)

- Hizmet kartlarındaki "Düzenle" yazısı hâlâ sola yaslı; tüm kartlarda aynı hizada.

**Not:**
- Hakan'ın 9 Kasım yorumuna göre kod değişmedi; kart içi satır butonları uygulamanın her yerinde sola yaslı olduğu için ürün kararıyla böyle kalıyor. Ürün onayıyla kapatılabilir.

**Ekler:** 544-katalog.jpg
```

## DOC-547 · Profilde “Dil Ekle” listesinde diller isim yerine kod olarak görüntüleniyor

```markdown
**Retest:** DC Android 1.0.2 (18) · Android emülatörü (Android 16) · dev · 9 Kasım 2026 · hesap Ayça Kayacalı
**Sonuç:** ✅ Düzeldi

- Profil > Diller > Dil Ekle listesi adlarla: Almanca, Arapça, Çince, Endonezce, Farsça, Felemenkçe, Fransızca, Hintçe, İngilizce…

**Not:**
- Profile dil eklenmedi; eklenmiş dilin adla görünmesi (2. kriter) ayrıca denenmedi.

**Ekler:** 547-dil-ekle.jpg
```

## DOC-550 · Bekleme listesine eklerken geçersiz saat girilebiliyor ve uyarı gösterilmiyor

```markdown
**Retest:** DC Android 1.0.2 (18) · Samsung Galaxy A17 (Android 16) · dev · 9 Kasım 2026 · hesap Ayça Ka
**Sonuç:** ✅ Düzeldi

- Hasta Ayca Ka, hizmet Muayene; Başlangıç 24:00, Bitiş 29:00 > Listeye ekle: iki alan kırmızı, "Geçerli bir saat girin (00:00–23:59)."; kayıt yapılmadı.
- Başlangıç 15:00, Bitiş 10:00: "Başlangıç bitişten önce olmalı; ikisini birlikte gir."
- Vazgeç sonrası bekleme listesi boş; buton yazısı "Bekleme listesine ekle".

**Not:**
- Küçük: geçersiz saatte aynı uyarı üç kez yazıyor (iki alanın altında ve formun altında).

**Ekler:** 550-sonuc.jpg, 550-ters.jpg, 550-liste-sonra.jpg
```

## DOC-571 · Yeni görev eklerken bitiş tarihi olarak geçmiş bir tarih seçilebiliyor

```markdown
**Retest:** DC Android 1.0.2 (18) · Samsung Galaxy A17 (Android 16) · dev · 9 Kasım 2026 · hesap Ayça Ka
**Sonuç:** ✅ Düzeldi

- Ana Sayfa > Yeni Görev > Bitiş tarihi: bugünden önceki günler (Kasım 1–8, Ekim'in tamamı) soluk.
- Geçmiş bir güne (5 Kasım) dokununca seçilmiyor; alan "Tarih seç" olarak kalıyor.

**Not:**
- Hesapta görev olmadığı için Görev düzenleme ekranı denenmedi. Görev oluşturulmadı.

**Ekler:** 571-takvim.jpg, 571-ekim.jpg
```

## DOC-526 · “Sahip Yetkileri” ekranında değiştirilemeyen switch’ler aktif ve düzenlenebilir gibi görünüyor

```markdown
**Retest:** DC Android 1.0.2 (18) · Android emülatörü (Android 16) · dev · 9 Kasım 2026 · hesap merve test deneme (denemerveler kliniği)
**Sonuç:** 🟡 Kısmen düzeldi

- Sahip Yetkileri ekranının üstüne "Yakında · Rol yetkileri şimdilik sabit; rolleri ve kişiye özel istisnaları düzenleme yakında geliyor." bilgisi eklenmiş.
- Switch'lere dokununca değer değişmiyor.
- Switch'ler hâlâ soluk değil: açık olanlar parlak yeşil, aktif görünüyor; dokununca ayrıca bir bilgi çıkmıyor (kriter: soluk görünüm + dokununca bilgi).

**Not:**
- Gözlem: Sahip rol özeti "1 kişi · 10/10 yetki açık" diyor, ama ekranda "Yakında" etiketli 4 yetki (hasta adları, iletişim, fiyat, ciro) kapalı görünüyor.

**Ekler:** 526-sahip.jpg, 526-yetkiler.jpg
```

## DOC-527 · Yönetici rolüne davet gönderildi uyarısı alınmasına rağmen davet e-postası gelmiyor

```markdown
**Retest:** DC Android 1.0.2 (18) · Android emülatörü (Android 16) · dev · 9 Kasım 2026 · hesap merve test deneme (denemerveler kliniği)
**Sonuç:** 🟡 Kısmen doğrulandı

- Roller ve Yetkiler > Meslektaşını davet et (Ad soyad, E-posta) ile ayca.kayacali@lokalde.com davet edildi (16:05); "Davet oluşturuldu" penceresi çıktı.
- E-posta 16:06'da gelen kutusuna ulaştı: gönderen DoctorCalendar <no-reply@mail.medifinder.com>, konu "denemerveler sizi DoctorCalendar ekibine davet etti", içinde katılım bağlantısı (apiv3.doctorcalendar.com/invite/…).
- Bağlantı davet akışı yerine DoctorCalendar web giriş sayfasını (İngilizce "Sign in") açıyor; sayfada davet/klinik bilgisi yok. Tester'ın girişi "Incorrect email or password" verdi, kabul akışı tamamlanamadı.

**Not:**
- Mobil davet formunda rol seçimi yok; davet Doktor rolüyle gidiyor (issue'daki Yönetici rolüne davet mobilde yok).
- "Gönderim başarısız olursa hata göster" maddesi Erkam'ın notuna göre bu düzeltmenin kapsamında değil.
- Davet Merve'nin hesabını klinik türüne çevirdi (Roller menüsü açıldı).

**Ekler:** davet-sonuc.jpg
```

## DOC-528 · Roller ve Yetkiler” ekranında arama yapıldığında sağ üstteki rol sayısı güncellenmiyor

```markdown
**Retest:** DC Android 1.0.2 (18) · Android emülatörü (Android 16) · dev · 9 Kasım 2026 · hesap merve test deneme (denemerveler kliniği)
**Sonuç:** ✅ Düzeldi

- Başta "3 rol" (Sahip, Yönetici, Doktor).
- "Dok" aranınca "1 rol", yalnız Doktor listeleniyor.
- "Yo" aranınca "Rol bulunamadı" ve "0 rol".
- Arama temizlenince yeniden "3 rol".

**Not:**
- "Yo" Türkçe "Yönetici" ile eşleşmiyor (ö ≠ o); issue'daki örnek de "Rol bulunamadı" veriyordu.

**Ekler:** 528-once.jpg, 528-dok.jpg, 528-yok.jpg, 528-temiz.jpg
```

## MF-5654 · Topluluk ekranında varsayılan sıralama “En Yeni” olmalı, “For You” seçeneği şimdilik kapatılmalı

```markdown
**Retest:** MediFinder Android 1.6.7 (252) · Android emülatörü (Android 16) · dev · 9 Kasım 2026 · hesap Ayça Kayacalı
**Sonuç:** 🟡 Kısmen düzeldi

- Topluluk > Akış açılınca sıralama "En yeni" seçili.
- Sıralama penceresinde ("Akışını seç") yalnız "En yeni" ve "Popüler" var; "For You" yok.
- Gönderiler yeniden eskiye sıralı (6 g, 1 hf, 1 hf, …).
- Uygulama kapatılıp açılınca sıralama yeniden "En yeni".
- Ancak "Popüler" seçip Ana Sayfa'ya geçip Topluluk'a dönünce "Popüler" seçili kalıyor (kriter: ekrandan çıkıp girince yine "En yeni").

**Not:**
- Sekme değiştirmenin "ekrandan çıkmak" sayılıp sayılmadığı netleşmeli; sayılıyorsa bu kriter karşılanmıyor.

**Ekler:** 5654-1.jpg, 5654-2.jpg, 5654-kiyas.jpg, 5654-yeniden-crop.jpg
```
