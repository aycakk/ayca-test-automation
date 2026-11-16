# Hata kaydı: Hasta yeni gönderdiği teklif talebinin ayrıntısını açınca uygulama "Bir şeyler ters gitti" ekranına düşüyor (ContactCard çöküyor)

| | |
|---|---|
| Önem | Engelleyici |
| Öncelik | Bu sürümde |
| Paket | Play 1.6.7 (256), commit `a93674e7` |
| Ortam | Test (apiv3); backend 53b4a3f0 → f6abe9f4 |
| Cihaz | Samsung SM-A176U1 (Android 16) |
| Dil ve hesap | Türkçe; hasta hesabı |
| Sıklık | Her seferinde (3/3, iki farklı giriş yolu) |
| İlgili test | `TC-TEKLIF-*`, `TC-PROFIL-*` (Konsültasyonlar) |
| Linear | — |

## Adımlar

1. Hasta hesabıyla Ana Sayfa > "Ücretsiz teklif al" ile bir talep gönder (örnekte Diş Tedavileri · Dental Tomografi).
2. Sonuç ekranında "Teklifleri gör"e dokun.
3. Uygulamayı "Tekrar dene" ile ana sayfaya döndür; "Senin için" > "Teklifi aç" ile Konsültasyonlar listesine gir ve yeni talebin kartına dokun.

## Beklenen

Talebin ayrıntısı (kişi kartı, istek özeti, gelen teklifler) açılır.

## Gerçekleşen

- 2 ve 3: Tam ekran "Bir şeyler ters gitti · Beklenmeyen bir hata oluştu. Lütfen tekrar deneyin." Hasta yeni talebini ve tekliflerini göremiyor.
- Listede yeni talep, kişinin adı yerine "GT Genel talep" başlığıyla görünüyor (önceki talepler "Ayça Ka" başlığıyla).
- Telefon günlüğü: `TypeError: Cannot read property 'split' of undefined`, bileşen `ContactCard`.

## Kanıt

- Video: `reports/manual/2026-11-13-edge/phone/E09m-cokme-tekrar.mp4` (19 sn: "Tekrar dene" > "Teklifi aç" > "Genel talep" kartı > hata)
- Video: `reports/manual/2026-11-13-edge/phone/E09-teklif-formu.mp4` (formun doldurulması, gönderimden önce biter; e-posta görünüyor, paylaşmadan önce bulanıklaştır)
- Ekran görüntüleri: `reports/manual/2026-11-13-edge/phone/E09g-sonuc.png` (gönderim sonucu), `reports/manual/2026-11-13-edge/phone/E09h-teklifleri-gor.png` (hata), `reports/manual/2026-11-13-edge/phone/E09k-teklifi-ac.png` (liste, "GT Genel talep"), `reports/manual/2026-11-13-edge/phone/E09l-ayrinti.png` (hata)
- Günlük: `reports/manual/2026-11-13-edge/phone/E09i-logcat-ozet.txt`

## Notlar

- Kod: `src/app/screens/you/business/sheets/ConsultationDetailSheet.tsx` kişi kartına `counterpart?.name ?? entity.full_name` veriyor; `components/ContactCard.tsx` avatar yokken `initialsOf(name)` ile `name.split(...)` çağırıyor. Ad gelmeyince çöküyor. Bu iki dosya Ekim'den beri değişmedi.
- Büyük olasılıkla backend değişikliğiyle ilgili (sürüm notu: "soyadsız talep", "her talebe tek talep kimliği"): yeni talepte `full_name` boş geliyor ya da hiç gelmiyor (doğrulanmalı: yönetim panelinde talebin kayıtlı adı). Uygulama tarafında `initialsOf` boş adı karşılamalı; sunucu tarafında `full_name` geri gelmeli.
- Aynı ekran kurum tarafında da (gelen talep ayrıntısı) kullanılıyor; kliniğin bu talebi açması da çökebilir (doğrulanmalı).
- Talep test hastasıyla dev ortamında gönderildi (kurgusal ABD numarası, not "QA test BUG-023 dikkate almayin").
