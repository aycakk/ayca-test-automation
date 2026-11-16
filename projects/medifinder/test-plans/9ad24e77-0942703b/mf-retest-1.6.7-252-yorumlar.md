# MF işleri · retest yorumları · MediFinder 1.6.7 (252)

Her işin altına yorum olarak yapıştırılacak metin ve eklenecek görseller. Görseller `mf-retest-1.6.7-252/` klasöründe.

## MF-5390 · Teklif formunda birden fazla ülke ve şehir seçildiğinde özet metni ülke ile şehirleri yanlış eşleştiriyor

```markdown
**Retest:** MediFinder Android 1.6.7 (252) · Android emülatörü (Android 16) · dev · 9 Kasım 2026 · hesap Ayça Kayacalı
**Sonuç:** ✅ Düzeldi (Android)

- Ücretsiz teklif al > Diş Tedavileri · Diş İmplantları > Başka bir ülke: Türkiye (İzmir, Ankara) ve İtalya (Rome, Tüm Veneto) seçildi.
- Adım 4 özetinde Yer: "Türkiye: İzmir, Ankara; İtalya: Rome, Veneto". Her şehir kendi ülkesiyle, iki ülke de görünüyor.

**Not:**
- iOS'ta denenmedi.
- Form gönderilmedi (teklif oluşturulmadı).
- Küçük: İtalyan şehri İngilizce adıyla görünüyor ("Rome", Türkçesi "Roma").

**Ekler:** 5390-12.jpg, 5390-13.jpg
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

## Test edilemeyenler: MF-5404, MF-5397, MF-5304, MF-4560

MF-5404 adminde bir kurum başvurusunun reddedilmesini, MF-5397 misafir (çıkış yapılmış) kullanıcıyı, MF-5304 iOS App Store (canlı) sürümünü, MF-4560 iptal edilmiş bir Pro aboneliği gerektiriyor; bu turda denenmedi.
