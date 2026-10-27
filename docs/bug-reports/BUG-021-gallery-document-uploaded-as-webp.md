# BUG-021: Başvuru belgesi galeriden seçilince WebP'ye çevrilip yükleniyor; ekran yalnız PDF, JPG ve PNG diyor

| | |
|---|---|
| Önem | Düşük |
| Öncelik | Uygun bir zamanda |
| Paket | 1.6.5 (19), commit `9992edf8` |
| Ortam | Test (apiv3) |
| Cihaz | Simülatör "MF QA iPhone 17" (iOS 26.3) |
| Dil ve hesap | Türkçe; hasta (kurum ve hekim başvurusu yapıyor) |
| Sıklık | Her seferinde (iki başvuruda da görüldü) |
| İlgili test | `TC-ROL-009`, `TC-ROL-010`, `TC-ROL-011` |

## Adımlar

1. Bir başvuruda "Sayfayı yönetme yetkini doğrula" ekranına gel.
2. "Dosya Seç" → "Galeri" → bir PNG görsel seç.

## Beklenen

Belge seçilen biçimde (PNG) ve adıyla yüklenmeli. Ekran kabul edilen biçimleri "PDF, JPG veya PNG · en fazla 20 MB" diye yazıyor.

## Gerçekleşen

Dosya `IMG_0007.webp` adıyla, WebP olarak yükleniyor ("Yüklendi").

## Kanıt

- Simülatörde görüldü (2026-10-27), iki başvuruda da.
- Kod: `src/hooks/useProfessionalDocumentUpload.ts`, `pickFromGallery` galeriden gelen görseli WebP'ye çeviriyor (çeviri başarısız olursa asıl dosyayı kullanıyor).

## Notlar

Doğrulanmalı: doğrulama ekibinin panelinde WebP belge açılıyor mu, çeviride küçük yazılar okunur kalıyor mu? Panel WebP gösteremiyorsa önem yükselir, çünkü ekip belgeyi göremez.
