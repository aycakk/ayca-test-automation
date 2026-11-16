# Hata kaydı: Keşfet aramasında "tüm sonuçları gör" ve "Harita" butonlarının alt yarısı sekme çubuğunun altında kalıyor

| | |
|---|---|
| Önem | Orta |
| Öncelik | Bu sürümde |
| Paket | 1.6.7 (253), commit `a20f0b63` (emülatör); Play 1.6.7 (253) (telefon) |
| Ortam | Test (apiv3) |
| Cihaz | Emülatör "MF_QA_Pixel" (Android 16); Samsung SM-A176U1 |
| Dil ve hesap | Türkçe; misafir (emülatör), hasta hesabı (telefon) |
| Sıklık | Her seferinde |
| İlgili test | — |
| Linear | [MF-5855](https://linear.app/lokalde/issue/MF-5855) |

## Adımlar

1. Alt menüden Keşfet'e geç, arama kutusuna dokun.
2. "kardi" yaz, klavyeyi kapat.
3. Alttaki "“kardi” için tüm sonuçları gör" butonuna bak; sayfayı kaydır.
4. Butona dokun, açılan sonuç ekranında alttaki "Harita" butonuna bak.

## Beklenen

İki buton da alt sekme çubuğunun üstünde, tamamen görünür durur (Figma "S04 · Sonuçlar · Tümü", 2434:30573: "Harita" butonu sekme çubuğunun üstünde).

## Gerçekleşen

İki butonun da alt yarısı sekme çubuğunun altında kalıyor; kaydırınca değişmiyor. Butonların yalnız üst yarısına dokunulabiliyor.

## Kanıt

- `reports/2026-11-11_explore-redesign-a20f0b63/01-tum-sonuclari-gor-tabbar-altinda.png`, `02-harita-fab-tabbar-altinda.png`
- Telefon: `reports/2026-11-11_explore-redesign-a20f0b63/telefon/01-…`, `02-…`

## Notlar

Keşfet redesign'ı (Figma `wt6qdSGPaxdN5xK9ERyFc9`, 887:71268). Sonuç listesinin sonu sekme çubuğunun hemen üstünde bitiyor, kesilmiyor; sorun yalnız sabit (yüzen) butonlarda.

2026-11-11: Play 1.6.7 (256) ile Samsung SM-A176U1’de tekrar denendi, hata devam ediyor (`reports/2026-11-11_explore-redesign-a20f0b63/telefon-256/`).
