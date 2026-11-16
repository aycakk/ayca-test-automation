# Test planları

Her klasör bir test planıdır: iki paketin (önceki ve test edilecek) karşılaştırması, Claude'un o farka göre seçtiği otomatik ve manuel senaryolar ve o paketlerde yapılan koşular. Klasörün adı iki commit'in ilk 8 karakteridir: `<önceki>-<yeni>/`, ör. `b094b311-1e573e01/`. Aynı iki paket bir kez taranır; sonradan aynı çift istenince panel bu kaydı açar.

## Akış

1. Panelin **Test planı** sayfasında iki paket seçilir, **Claude ile tara**'ya basılır. Panel `status.json`'ı açar (durum `requested`) ve `/test-plan <önceki> <yeni>` satırını verir.
2. Tester satırı Claude Code'a yapıştırır. Claude `/test-plan` becerisiyle (`.claude/skills/test-plan/`) taramaya başlar ve her adımını `node scripts/test-plan.mjs step …` ile yazar; panel adımları gösterir. Bir plan beklerken ya da taranırken yeni plan istenemez.
3. Claude bitirince `plan.json` ve `report.md` yazılır, durum `ready` olur. Panel planı listeler: otomatik senaryolar, öncelik gruplarında manuel senaryolar, riskler, düzeldiği söylenen hatalar. Test edilen pakette geçemeyecek testler (ör. paket testlerin yazıldığı paketten eskiyse) otomatik senaryoların altında "Bu pakette koşamaz" başlığıyla gri görünür.
4. **Koşulmayanları çalıştır** planın bu pakette henüz koşulmamış otomatik testlerini çalıştırır; bitince sonuçlar `runs.json`'a eklenir. Tester manuel senaryoları işaretler (Geçti, Kaldı, Atlandı); sonuçlar `manual-results.json`'a gider.
5. Manuel senaryolardan otomatikleştirilenler (`/automate-case`) planda otomatik tarafa geçer; Claude'un onları sınadığı koşular da plana yazılır.

## Dosyalar

| Dosya | Kim yazar | İçinde ne var |
|---|---|---|
| `status.json` | Panel ve `scripts/test-plan.mjs` | `state` (`requested`, `scanning`, `ready`, `failed`), iki paket (`base`, `target`: ortam, commit, sürüm, kod tarihi), `requestedAt`, `startedAt`, `scannedAt`, `updatedAt`, `step` (Claude'un son adımı), `error` |
| `plan.json` | Claude | `summary`, `size` (Küçük, Orta, Büyük) ve `sizeReason`, `areas` (alan, dosya sayısı, not), `risks`, `automated` (akış dosyası, neden, öncelik), `manual` (senaryo kimliği, neden, öncelik, yeni mi), `fixes` (hata kaydı, ne denenecek, varsa bilinen hata testi), isteğe bağlı `setAside` (bu pakette geçemeyen akış dosyası ve nedeni) |
| `report.md` | Claude | Türkçe sürüm etki raporu (`docs/templates/change-report.md` şablonuyla) |
| `runs.json` | Panel ve Claude | Planın her koşusu: rapor klasörü, zaman, ortam, paket, sürüm, kim başlattı (`panel`, `claude`), her testin sonucu |
| `manual-results.json` | Panel | Manuel senaryo sonuçları, en yenisi sonda: senaryo, sonuç (`pass`, `fail`, `skip` ya da boş), not, zaman |
| `notes.md` | Claude | Büyük ya da yarıda kalan bir taramanın çalışma notları: alan gruplarının bulguları kanıtlarıyla, belirsizlikler. Yeniden taramada Claude önce bunu okur; panel göstermez |

Koşuların ekran görüntüleri ve günlükleri bu Mac'teki `reports/<koşu>/` klasöründedir; repoya girmez. Sonuçlar ise `runs.json`'da kalır.

Kurallar:
- `status.json` yalnızca panelden ve `scripts/test-plan.mjs` ile değişir.
- Claude bir planı bitirmeden önce `node scripts/test-plan.mjs validate <plan>` ile biçimini denetler.
- Bir senaryo sonradan otomatikleşince (senaryo dosyasındaki "Otomasyon:" satırı `Otomatik` olur) panel onu planın otomatik tarafında gösterir; `plan.json` değişmez. Senaryonun testi bu planda ayrıldıysa senaryo manuel tarafta kalır.
- Sürüm etiketi taşıyan testler ve senaryolar (`projects/medifinder/test-cases/README.md`, "Sürüm"; testlerde `# since:`) test edilen pakette yoksa panel onları kendiliğinden ayırır: testler "Bu pakette koşamaz", senaryolar "Bu pakette yok" başlığıyla gri görünür ve sayılara girmez.
- Claude, testlerin ve senaryoların aradığı metinleri test edilen paketin çeviri dosyasıyla `node scripts/test-plan.mjs check-texts <plan>` ile karşılaştırır. Bu pakette geçemeyecek bir testi `node scripts/test-plan.mjs set-aside <plan> <alan/test.yaml> "<neden>"` ile ayırır (`--undo` geri alır). Ayrılan test planın hiçbir koşusunda çalışmaz; sayılara da girmez.
