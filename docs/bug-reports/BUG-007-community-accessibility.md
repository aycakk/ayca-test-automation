# BUG-007: Toplulukta "+" düğmesinin adı yok, gönderi kartlarındaki düğmelere ekran okuyucuyla ulaşılamıyor

| | |
|---|---|
| Önem | Orta |
| Öncelik | Sonraki sürümde |
| Paket | 1.6.5 (19), commit `9992edf8` |
| Ortam | Test (apiv3) |
| Cihaz | Simülatör "MF QA iPhone 17" (iOS 26.3) |
| Dil ve hesap | Türkçe; misafir |
| Sıklık | Her seferinde |
| İlgili test | `maestro/flows/regression/community-create-guard.yaml` ("+" düğmesine konumuyla dokunmak zorunda) |

## Adımlar

1. VoiceOver açıkken Topluluk sekmesine gir.
2. Başlıktaki "+" düğmesini ve akıştaki bir gönderi kartını dinle.
3. "Öncesi & Sonrası" filtresindeki iki fotoğraflı kartı bulmaya çalış.

## Beklenen

"+" düğmesi "Gönderi oluştur" gibi bir adla okunmalı; kartın beğeni, yorum, kaydet ve "⋯" düğmeleri ayrı ayrı seçilebilmeli; her kart erişilebilir olmalı.

## Gerçekleşen

"+" adsız okunuyor. Her kart tek öğe; içindeki düğmelere ulaşılamıyor. İki fotoğraflı Öncesi & Sonrası kartı erişilebilirlik ağacında hiç yok, ekran okuyucu onu atlıyor.

## Kanıt

- Topluluk ekranının erişilebilirlik ağacı (simülatör, 2026-10-27)

## Notlar

Önerilen düzeltme: `docs/testid-request.md` bölüm 2.
