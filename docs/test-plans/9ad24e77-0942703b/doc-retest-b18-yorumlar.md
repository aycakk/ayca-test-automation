# DOC retest yorumları · DC 1.0.2 (18)

Her işin altına yorum olarak yapıştırılacak metin ve eklenecek görseller. Görseller `doc-retest-b18/` klasöründe.

## DOC-655 · MediFinder randevuları mobil uygulamada kurum saati yerine cihaz saatiyle görüntüleniyor

```markdown
**Retest:** DC Android 1.0.2 (18) · Samsung Galaxy A17 (Android 16) · dev · 9 Kasım 2026
**Sonuç:** ✅ Düzeldi

Telefon saat dilimi Europe/Istanbul, hekim takvimi Asia/Kabul (UTC+4:30).

- MediFinder'dan alınan 9 Kasım 17:40 randevusu (RND-47148830) her yerde kurum saatiyle görünüyor: Ana Sayfa hafta şeridi "17:40 - 18:00", Sıradaki kartı 17:40, Takvim listesi 17:40, Randevu Detayı "17:40–18:00 · 20 dk".
- Sıradaki kartındaki geri sayım doğru (13:42 İstanbul'da "2 s 27 dk", yani 17:40 Kabul).
- Bildirim Detayı: metin "10 Kasım 2026 17:00", "Tarih" satırı "10 Kasım · 17:00"; ikisi aynı.
- Oluştur > Saat seç: uygun saatler 09:00'dan başlıyor (vardiya 09:00–18:00 Kabul; önceden 07:30'dan başlıyordu).

**Not:**
- Cihaz saat dilimini değiştirerek deneme yapılmadı (kabul kriteri 3).
- Ayrı iş olarak açıldı: DOC-706. Bildirim Detayı'ndaki bildirim zamanı da kurum saatiyle yazılıyor. 14:27 civarında (İstanbul) gönderilen 24 Kasım 09:00 talebinin bildirimi "9 Kasım 2026, 15:57" gösteriyor; telefon saati o sırada 14:31, yani bildirim 1,5 saat ileri tarihli görünüyor.

**Ekler:** 655-home.jpg, 655-takvim-liste.jpg, 656-detay-ust.jpg, 655-bildirim.jpg, 655-saat-listesi.jpg, 655-bildirim-zaman.jpg
```

## DOC-656 · Mobil randevu ayrıntısında MediFinder talep numarası (RND) ve MediFinder kaynak işareti yok

```markdown
**Retest:** DC Android 1.0.2 (18) · Samsung Galaxy A17 (Android 16) · dev · 9 Kasım 2026
**Sonuç:** ✅ Düzeldi

- MediFinder randevusunun ayrıntısında "Kaynak: MediFinder" (MediFinder simgesiyle) ve "Talep numarası: RND-47148830" görünüyor.
- Durum yönetimi: "Randevu oluşturuldu · MediFinder".
- Karşılaştırma: DC'den oluşturulan randevuda "Kaynak: Sistem" yazıyor (RND-47279978).

**Ekler:** 656-detay-ust.jpg, 656-detay-alt.jpg, 632-sonuc.jpg
```

## DOC-631 · İptal edilen randevu mobil takvimde aktif randevu gibi görüntüleniyor ve randevu sayısına dahil ediliyor

```markdown
**Retest:** DC Android 1.0.2 (18) · Samsung Galaxy A17 (Android 16) · dev · 9 Kasım 2026
**Sonuç:** ✅ Düzeldi

- Takvim > Günlük ve Aylık, 9 Kasım: 9 iptal randevu soluk, saati üstü çizili ve kırmızı "İptal" etiketiyle görünüyor.
- Gün başlığı "1 randevu": yalnız aktif 17:40 randevusu sayılıyor.
- Ana Sayfa ("Randevu · Bugün 1") ve Randevular ("1 randevu") aynı sayıyı gösteriyor. 10 Kasım'da da 2 iptal sayılmıyor, "1 randevu".

**Not:**
- Issue'daki 12 Eylül örneği başka hesapta olduğu için ayrıca bakılmadı.

**Ekler:** 631-gunluk.jpg, 631-gunluk2.jpg, 631-aylik.jpg
```

## DOC-632 · Randevular ekranında randevu kartında randevu tarihi yerine oluşturulma tarihi görüntüleniyor

```markdown
**Retest:** DC Android 1.0.2 (18) · Samsung Galaxy A17 (Android 16) · dev · 9 Kasım 2026
**Sonuç:** ✅ Düzeldi

- 9 Kasım'da 10 Kasım 10:30 için randevu oluşturuldu (RND-47279978).
- Randevular > 10 Kasım: kartta "10 Kas 2026" yazıyor (oluşturulma günü 9 Kasım değil). Liste başlığı "10 Kasım 2026", detay "10 Kasım 2026 Salı"; üçü aynı.

**Not:**
- iOS'ta denenmedi.

**Ekler:** 632-kart.jpg, 632-sonuc.jpg
```

## DOC-633 · Alt pencere açıkken Android geri tuşu yalnızca pencereyi değil ekranı veya uygulamayı kapatıyor

```markdown
**Retest:** DC Android 1.0.2 (18) · Samsung Galaxy A17 (Android 16) · dev · 9 Kasım 2026
**Sonuç:** ✅ Düzeldi

- Ana Sayfa > Klinik seç açıkken geri: yalnız pencere kapandı, Ana Sayfa'da kalındı; uygulama arka plana gitmedi.
- Oluştur (hasta Ayca Ka seçili) > Saat seç açıkken geri: yalnız pencere kapandı; form ve seçili hasta duruyor.
- Oluştur > İşlem seç ve Randevular > ay seçici pencerelerinde de geri tuşu yalnız pencereyi kapattı.

**Ekler:** 633-klinik.jpg, 633-klinik-geri.jpg, 632-saatler.jpg, 633-saat-geri.jpg
```

## DOC-634 · “Saat seç” penceresinde “Uygula” butonu klavyenin ve gezinme çubuğunun altında kalıyor

```markdown
**Retest:** DC Android 1.0.2 (18) · Samsung Galaxy A17 (Android 16) · dev · 9 Kasım 2026
**Sonuç:** 🟡 Kısmen doğrulandı

- "Saati elle gir" > alana dokununca sayısal klavye açılıyor; pencere klavyenin üstüne çıkıyor, girilen değer ve "Uygula" görünüyor.
- 09:00–17:30 saat listesinde "Saati elle gir" ve "Uygula" gezinme çubuğunun üstünde, görünür.

**Not:**
- Hesapta gün boyu (ör. 09:00–23:59) vardiya olmadığı için uzun saat listesi durumu denenemedi.
- DOC-546 (geçersiz saat uyarısı) bu retestte denenmedi.

**Ekler:** 634-elle.jpg, 634-klavye.jpg, 632-saatler.jpg
```

## DOC-635 · Sıradaki randevu kartında saat iki satıra bölünerek görüntüleniyor

```markdown
**Retest:** DC Android 1.0.2 (18) · Samsung Galaxy A17 (Android 16) · dev · 9 Kasım 2026
**Sonuç:** ✅ Düzeldi

- Ana Sayfa ve Randevular'daki Sıradaki kartında "17:40" tek satırda ve tam görünüyor.

**Not:**
- Bugün 23:00 randevusu olmadığı için 17:40 ile denendi.

**Ekler:** 635-pair.jpg
```

## DOC-638 · Randevular ekranında haftalık gün şeridi kaydırılamıyor, ay seçildiğinde yalnızca ayın ilk haftası görüntüleniyor

```markdown
**Retest:** DC Android 1.0.2 (18) · Samsung Galaxy A17 (Android 16) · dev · 9 Kasım 2026
**Sonuç:** ✅ Düzeldi

- Şeride önceki/sonraki hafta okları eklenmiş; şerit sola kaydırılınca 9–15 Kasım → 16–22 Kasım, sağ okla 23–29 Kasım haftasına geçiyor.
- Ay seçiciden Eylül 2026 seçilince 31 Ağustos – 6 Eylül haftası geliyor; okla 7–13 Eylül'e geçilip 10 Eylül açılabiliyor.

**Not:**
- Issue'daki 10 Eylül randevuları başka hesapta; bu hesapta 10 Eylül boş ("0 randevu"), ulaşılabildiği doğrulandı.

**Ekler:** 638-once.jpg, 638-kaydirma.jpg, 638-ok.jpg, 638-eylul.jpg, 638-10eylul.jpg
```

## DOC-639 · Randevu, randevu saatinden çok önce “Geldi” olarak işaretlenebiliyor

```markdown
**Retest:** DC Android 1.0.2 (18) · Samsung Galaxy A17 (Android 16) · dev · 9 Kasım 2026
**Sonuç:** 🟡 Kısmen düzeldi

- Yarınki (10 Kasım 10:30) onaylı randevunun menüsünde yalnız "İptal et" var; "Geldi olarak işaretle" yok.
- Bugün 17:40 (Kabul) randevusunun menüsünde, saatine yaklaşık 2,5 saat varken yalnız "İptal et" ve "Onay bekliyor yap" var.
- Randevu öncesi sınır çalışıyor: aynı 17:40 randevusunda 15:05'te (İstanbul, randevuya 65 dk kala) "Geldi" yok; 15:12'de (58 dk kala) "Geldi olarak işaretle" görünüyor. "Geldi" randevudan yaklaşık 60 dk önce açılıyor.
- Sonrası sınırsız: bugün 10:00 (Kabul) onaylı MediFinder randevusunun menüsünde, saatinden yaklaşık 6,5 saat sonra (16:28 Kabul) "Geldi olarak işaretle" hâlâ görünüyor ("Gelmedi olarak işaretle" de var). Kabul kriterindeki "randevudan önce ve sonrasında yakın aralık" sınırı randevu sonrası için uygulanmıyor.

**Not:**
- Sunucu tarafı kural (API ile erken "Geldi") denenmedi.

**Ekler:** 639-yarin-menu.jpg, 639-1740-menu.jpg, 639-1740-1505.jpg, 639-1740-1512.jpg, 639-1000-menu.jpg, 639-1000-detay.jpg
```
