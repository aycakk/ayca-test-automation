# Linear'a hata gönderme

Hata kayıtları `projects/medifinder/bug-reports/` klasöründe kalır; Linear'a geliştiricilerin çalışacağı bir kopyası gider ve iki taraf birbirine bağlanır. Gönderme işini Claude, Linear bağlayıcısıyla (Linear'ın resmi MCP sunucusu, OAuth) yapar. Anahtar ya da şifre gerekmez, repoya da girmez.

## Nasıl kullanılır

- Yeni bir hata bulununca Claude kaydı yazar ve "Linear'a açayım mı?" diye sorar. "Evet" dersen iş açılır.
- Eski bir kayıt için Claude'a "BUG-029'u Linear'a aç" yazman yeterli (`/linear-bug BUG-029`). Birkaç kayıt da olur: `/linear-bug BUG-024 BUG-026`.
- Claude önce Linear'da aynı numaralı bir iş var mı diye bakar; varsa yenisini açmaz, var olanı bağlar.
- Açılan işin numarası (ör. `QA-12`) kaydın tablosuna "Linear" satırı olarak, dizinde de "İletildi" durumuyla yazılır.
- Kaydın ekran görüntüsü işe ek olarak yüklenir. Önce Claude görüntüye bakar: kişisel veri (e-posta, telefon, ad ya da adı taşıyan kullanıcı adı) görünen kısmı kırpar. Kırpılamıyorsa görüntüyü göndermez ve sana söyler.
- Deneme alanına açılan işin numarası kayda "(deneme alanı)" notuyla yazılır; dizindeki durum değişmez, çünkü ekip o işi görmedi.

## Ayarlar

| | |
|---|---|
| Çalışma alanı | Ayca Test Automation (deneme; şirket alanına geçince değişir) |
| Takım | Ayca Test Automation, anahtarı `AYC` (işler AYC-5 gibi numaralanır) |
| Proje | — |
| Durum | Takımda Triage açıksa Triage, değilse takımın varsayılanı. Deneme alanında Triage yok; işler Backlog'a düşer |
| Etiketler | "Bug" ve "Alan" grubundaki alan etiketi (ör. Mesajlar; adlar `docs/areas.md`'deki gibi) |
| Eksik etiket | Deneme alanında Claude "Alan" grubuna açar; şirket alanında açmadan önce sorar |
| Deneme | İlk iş: BUG-029 → [AYC-5](https://linear.app/ayca-test-automation/issue/AYC-5) (2026-10-27), kırpılmış ekran görüntüsüyle |

### Öncelik eşlemesi

| Kaydın önemi | Linear önceliği |
|---|---|
| Engelleyici | Urgent |
| Yüksek | High |
| Orta | Medium |
| Düşük | Low |

### Güvenlik kayıtları

BUG-011, BUG-012, BUG-013 ve BUG-027 kişisel veri ya da güvenlik içerir. Herkesin gördüğü takıma gönderilmez; ekip kapalı bir takım ya da sorumlu bir kişi söyleyene kadar Linear'a gitmez.

## Şirket alanına geçiş

1. Ekip seni şirketin Linear alanına davet eder.
2. Claude'un bağlayıcı ayarlarında Linear bağlantısını kesip şirket alanıyla yeniden bağlarsın.
3. Yukarıdaki ayarlar tablosu şirketin takımı, projesi ve etiketleriyle güncellenir.
4. Deneme alanına açılmış işler orada kalır. Kayıtlardaki "Linear" satırları şirket alanındaki yeni işlerle değiştirilir.
