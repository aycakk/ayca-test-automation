
# MediFinder QA Otomasyon Sistemi — Mimari ve Yetenek Analizi (2026-10-28)

> Kapsam: yalnız okuma. Hiçbir dosya değiştirilmedi, test çalıştırılmadı, cihaza dokunulmadı.
> İncelenen yerler:
> - **A — `/Users/ayca/Desktop/ayca-test-automation`** (ana proje; 21 commit, iOS Simulator, Türkçe arayüz)
> - **B — `/Users/ayca/Desktop/lokalde/medifinder/qa-automation`** (Android, gerçek Samsung cihaz, İngilizce arayüz; git deposu değil)
> - **Test edilen uygulama — `/Users/ayca/Desktop/lokalde/medifinder/mf-mobile`** (React Native 0.86 / Expo 57)
> - **Bu Mac'teki AI/MCP kurulumu** — `~/.claude.json` içindeki `maestro` ve `artemis` MCP sunucuları, `/Users/ayca/artemis`
>
> Satır numaraları incelediğim anki halinden alındı. "MEVCUT DEĞİL" yazan her şey kodda aranıp bulunamadı demektir.

---

## 0. Önce bilmeniz gereken 4 bulgu

1. **Örnek test case'iniz bugünkü uygulamayla örtüşmüyor.** mf-mobile'da "New user? Create Account" metni hiç yok (i18n dahil). Kayıt, Sign In ekranındaki **"Sign In / Sign Up" (TR: "Giriş Yap / Kayıt Ol") sekmesiyle** açılıyor (`mf-mobile/src/app/screens/auth/WelcomeScreen.tsx:871-899`). Ana buton ("Create account" / "Hesap oluştur") **başlangıçta disabled DEĞİL**: yalnız `disabled={isBusy}` (`WelcomeScreen.tsx:1123-1131`). E-posta doğrulaması butona basıldıktan sonra yapılıyor (`handleRegisterIdentifierCheck`, `:492-567`). Yani bu case'in beklenen sonucu, bugünkü kodla otomasyona dökülürse **FAIL** verir. Ya case güncel değil ya da ürün hatası var. Bunu bir insanın karara bağlaması gerekir. B'deki cihaz kanıtı da aynı şeyi gösteriyor: `qa-automation/discovery/08-signup-tab-default/elements.txt` butonu DISABLED olarak işaretlemiyor.
2. **Ana proje (A) bu Mac'te bugünkü haliyle çalışamaz.** A'nın 21 commit'inin tamamını başka bir kişi, Samet Alemdaroğlu, başka bir makinede yazmış.
   - Script'ler uygulamayı `~/Desktop/Projects/mf-mobile` yolunda arıyor (`scripts/affected-areas.mjs:16`, `build-ios-sim.sh:26`, `release-diff.sh:11`, `api-readiness.sh:16`). Bu yol burada yok; `APP_REPO` değişkeniyle ezilmesi gerekiyor.
   - `scripts/maestro.sh:10` PATH'teki `maestro`yu ve Homebrew'deki openjdk@17'yi bekliyor. Bu Mac'te Homebrew maestro yok; Maestro 2.11 `~/.maestro/bin` altında ve PATH'te değil.
   - Xcode kurulu değil; yalnız CommandLineTools var. iOS Simulator build ve koşu yapılamaz.
   - `build/` klasörü yok. Paket kütüphanesi, koşu, kuyruk dosyası hiçbiri oluşmamış.
3. **Bu Mac'te gerçekten çalışmış olan B.** B, Android cihazda (Samsung SM-A176U1) 18/18 PASS'lık bir koşu bırakmış (`reports/20261027-133054/results.md`).
4. **ARTEMIS kurulu ama hiçbir proje onu kullanmıyor.** MCP olarak tanımlı (`~/.claude.json` → `mcpServers.artemis`) ve `~/.claude/rules/artemis.md` ile davranış kuralı veriliyor. Ancak A'da 0, B'de 0 kod/konfig referansı var; B'deki 27 eşleşmenin hepsi cihaz logcat'inde `com.artemis.helper` sürecine ait satırlar.

---

## 1. Projenin amacı

### Neden geliştirilmiş?
- **Neden:** Test ekibine sürüm notu gelmiyor. "Bu pakette ne değişti, neyi test etmeliyim?" sorusunun cevabı yok (`AGENTS.md:5`).
- **Nasıl:** İki build'in commit'leri arasındaki gerçek kod farkı (git diff) sürüm notunun yerine geçiyor. Claude bu farkı okuyup bir test planına çeviriyor.
- **Sonuç:** Her yeni pakette "hangi otomatik akış koşulsun, hangi manuel case'ler elle denensin, öncelikleri ne" sorusunun gerekçeli bir cevabı çıkıyor (`docs/test-plans/<base8>-<target8>/plan.json` + `report.md`).

### Hangi problemi çözüyor?
1. Değişiklik görünürlüğü yok → `release-diff.sh` ve `affected-areas.mjs` diff'i alanlara ve ekranlara bölüyor.
2. Manuel regresyon her seferinde sıfırdan yapılıyor → 40 Maestro akışı gece 03:00'te launchd ile otomatik koşuyor (`install-nightly.sh`, `nightly.sh`).
3. Test case'leri ile otomasyon arasında iz yok → her case'in `**Otomasyon:**` satırı hangi flow'un onu kapsadığını söylüyor ve dashboard bunu okuyor (`scripts/lib/cases.mjs:16-32`).
4. Backend hazır mı belli değil → `api-readiness.sh`, uygulamanın çağırdığı endpoint'leri OPTIONS isteğiyle canlı backend'de yokluyor.

### Manuel QA'yı nasıl otomatikleştiriyor?
Testi yazan da koşturan da tek bir sistem değil. **Üç katman** var:
- **Deterministik katman (kod):** build alma, paket kütüphanesi, simülatörü hazırlama, Maestro koşusu, özet, gece koşusu, dashboard. AI yok.
- **Akıl katmanı (Claude Code oturumu):** diff okuma, test seçimi, flow YAML'ı yazma, hata raporu yazma. Kod tarafından çağrılmıyor; test uzmanı dashboard'un ürettiği satırı Claude Code'a yapıştırıyor.
- **İnsan:** komutu başlatıyor, hesap oluşturuyor, e-posta kodunu giriyor, bug mı değil mi kararını onaylıyor.

### Normal test otomasyonundan farkı
| Klasik otomasyon | Bu sistem |
|---|---|
| Test mühendisi script yazar | Claude, case'i ve uygulama kodunu okuyup Maestro YAML'ı yazıyor (`automate-case` skill) |
| Her sürümde tüm suite koşar | Diff'e göre alan ve risk bazlı plan çıkıyor (`test-plan` skill + `affected-areas.mjs`) |
| Locator'lar UI'dan elle bulunur | Locator'lar uygulamanın **kaynak kodundaki** Türkçe metinlerden alınıyor (`git show <commit>:src/i18n/tr.json`; SKILL.md:18) |
| Sürüm farkı fark edilmez | Her flow ve case'e "hangi sürümden beri" etiketi var; eski pakette koşmayacak flow otomatik kenara alınıyor (`lib/since.mjs`, `test-plan.mjs check-texts/set-aside`) |

### Kendi başına yapabildikleri (insan olmadan)
- Gece 03:00'te smoke → regresyon → known-bug → hesaplı → dil turu → prod-safe → API kontrolü koşusu ve rapor (`nightly.sh:71-86`).
- Kaynak koddan iOS simülatör build'i alıp kütüphaneye ekleme (`build-ios-sim.sh`).
- Koşu özetini Türkçeye çevirme (`summarize-run.sh:57-64`) ve parolaları artefaktlardan silme (`lib/artifacts.sh`).
- Diff'i alanlara bölme ve boyut önerme (`affected-areas.mjs:132-151`).

### İnsan müdahalesi gereken yerler
- Claude'u başlatmak. Dashboard Claude'u çağıramıyor (`docs/DECISIONS.md:141`). Kopyalanan `/test-plan …` veya `/automate-case …` satırını uzmanın yapıştırması gerekiyor (`dashboard/public/app.js:1604, 1653`).
- Büyük işlerde "Başla" onayı (`AGENTS.md` "Working with Claude Code").
- Rol hesaplarını oluşturmak ve Keychain'e kaydetmek (`accounts.sh set`).
- E-postayla gelen doğrulama kodunu girmek; Claude kod ekranında durur (`AGENTS.md:88-89`).
- Başkalarının göreceği veri yazacak flow'lara onay vermek (SKILL.md:17).
- Bulunan hatanın gerçekten bug olup olmadığını onaylamak ve Linear'a göndermeye izin vermek.

---

## 2. Projenin beyni

### Kısa cevap
**Beyin, Claude Code'un etkileşimli oturumundaki Claude modelidir.** Kodda hiçbir yerde LLM API çağrısı yok. `anthropic|openai|gemini|api key|llm` taraması yalnız yorum ve etiket buldu. Kural tabanlı kısımlar (kim kuyruğa girebilir, hangi pakette hangi flow geçerli, plan şeması geçerli mi) düz Node.js/bash kodudur.

| Soru | Cevap ve kanıt |
|---|---|
| Hangi AI? | Claude Code oturumunun modeli. Model kodda sabitlenmemiş; oturumda hangisi seçiliyse o çalışır. Büyük diff'lerde paralel alt ajanlar kullanılır (`AGENTS.md` "Working with Claude Code"). |
| Agent framework? | A'da yok; Claude Code'un kendisi + skill dosyaları. **ARTEMIS** (LangGraph tabanlı, varsayılan model Gemini `gemini-3.8-flash`, `/Users/ayca/artemis/config/artemis.jsonc:9-18`) kurulu ama A ve B tarafından **kullanılmıyor**. |
| AI nasıl çağrılıyor? | İnsan, dashboard'un ürettiği slash komutunu Claude Code'a yapıştırıyor. Bu, `.claude/skills/<ad>/SKILL.md` dosyasını yükletiyor. API anahtarı yok. Gerekçe: sürüm başı maliyet ve anahtar saklama yükü (`docs/DECISIONS.md:105`). |
| Promptlar nerede? | 1) `AGENTS.md` (CLAUDE.md = `@AGENTS.md`): tüm konvansiyonlar. 2) `.claude/skills/automate-case/SKILL.md`, `test-plan/SKILL.md`, `linear-bug/SKILL.md`: adım adım prosedürler. 3) Dashboard'un ürettiği tek satırlık komutlar (`app.js:1604, 1653, 2238`). |
| AI'a hangi veri gidiyor? | Claude dosyaları kendi araçlarıyla okuyor: `docs/test-cases/*.md`, `docs/areas.md`, `docs/app-map.md`, uygulama kodu ve `tr.json` (paketin commit'inde `git show` ile), `release-diff.sh` çıktısı, Maestro log'ları ve ekran görüntüleri, `reports/<run>/summary.md`. Parolalar ve e-postalar gitmiyor (Keychain; SKILL.md:50). |
| Kararı kim veriyor? | Aşağıdaki tablo. |
| AI hata yaparsa? | Aşağıdaki "güvenlik ağları". |

### Karar haritası: AI mı, kod mu?
| Karar | Veren | Kanıt |
|---|---|---|
| Hangi flow'lar ve case'ler test planına girer, öncelikleri | **AI** (Claude) | `test-plan/SKILL.md` adım 3–4 |
| Plan boyutu (Küçük/Orta/Büyük) önerisi | **Kod** öneriyor, AI son kararı veriyor | `affected-areas.mjs:132-151` |
| Flow YAML'ının içeriği ve locator'lar | **AI** | `automate-case/SKILL.md:21-29` |
| Test PASS mı FAIL mı | **Maestro** (assertion + exit code) | `run-ios-tests.sh:179-183`; `summarize-run.sh:32-33` `[Passed]/[Failed]` sayıyor |
| Bu bir uygulama hatası mı, flow hatası mı | **AI** önerir, **insan** onaylar | SKILL.md:37 |
| Case kuyruğa girebilir mi | **Kod** | `lib/cases.mjs:29` (`writable`) |
| Flow bu pakette koşmalı mı | **Kod** (commit ataları) | `lib/since.mjs:34-40` (`packageHas`) |
| Plan dosyası geçerli mi | **Kod** | `test-plan.mjs` `problems()` (l.68-99) |
| Linear issue açılsın mı | **İnsan** | `AGENTS.md:83`; kırmızı testler kendiliğinden issue açmıyor |

### Güvenlik ağları (AI yanılırsa)
1. **Assertion'lar deterministik.** AI ekranı yanlış bulursa `assertVisible` başarısız olur ve Maestro kırmızı verir. AI sonucu "yorumlamıyor".
2. **`test-plan.mjs validate`:** plan şemasını ve var olmayan flow ya da case ID'lerini yakalıyor.
3. **`check-texts`** (`test-plan.mjs:135-204`) ve **`app-code.mjs labels`:** flow'daki metinler hedef paketin `tr.json`'unda yoksa uyarıyor. AI'nın yanlış veya eskimiş metin seçmesini yakalıyor.
4. **Dashboard beyaz listesi:** yalnız `ACTIONS` içindekileri başlatabiliyor, istekten gelen komutu çalıştırmıyor (`dashboard/server.mjs:55-67`). 127.0.0.1, Host kontrolü ve `X-MF-Panel` başlığı zorunlu (`:1333-1347`).
5. **Prod koruması:** prod'da yalnız `prod-safe` etiketli flow'lar koşuyor (`run-ios-tests.sh:55-63`).
6. **Sır koruması:** Keychain + `scrub_passwords` (`lib/artifacts.sh`).
7. **`known-bug` etiketi:** AI, hatayı gizlemek için flow'u eğip bükmüyor. Doğru davranışı bekleyen flow, düzelene kadar kırmızı kalıyor.
8. **Zayıf nokta:** "3 kez üst üste geçmeli" kuralı (SKILL.md:34) **yalnız talimat**. Kodda bunu sayan veya zorlayan bir şey yok.

### AI olmadan yapılabilenler
Build (`build-ios-sim.sh`), paket yönetimi (`packages.sh`), tüm suite koşuları (`run-ios-tests.sh`), gece koşusu, dil turu (`language-tour.sh`), API hazırlık kontrolü, diff özetleri (`release-diff.sh`, `affected-areas.mjs`), dashboard, manuel sonuç girişi (`setManual`).

### Katmanlar
**Beyin** (Claude + AGENTS.md + skills) → **Orkestrasyon** (dashboard `server.mjs`, `run-ios-tests.sh`, `nightly.sh`, `test-plan.mjs`, launchd) → **Araçlar** (Maestro CLI, `xcrun simctl`, xcodebuild, git, security/Keychain, curl, Linear MCP) → **Cihaz** (iOS Simulator; B için Android Samsung) → **Doğrulama** (Maestro assertion'ları, `summary.md`, `check-texts`, `validate`, insan onayı).

---

## 3. Diyagramlar

### Diyagram 1 — Genel mimari (gerçekte var olan bileşenler)
```mermaid
flowchart TB
  subgraph Human["İnsan (QA uzmanı)"]
    U[Test uzmanı]
  end
  subgraph Brain["Beyin — Claude Code oturumu"]
    CC[Claude modeli]
    AG[AGENTS.md<br/>konvansiyonlar]
    SK1[skill: test-plan]
    SK2[skill: automate-case]
    SK3[skill: linear-bug]
  end
  subgraph Orch["Orkestrasyon — ayca-test-automation"]
    DB[dashboard/server.mjs<br/>127.0.0.1:4747]
    RUN[scripts/run-ios-tests.sh]
    NIGHT[scripts/nightly.sh<br/>launchd 03:00]
    TP[scripts/test-plan.mjs]
    AA[affected-areas.mjs<br/>release-diff.sh]
    BUILD[build-ios-sim.sh<br/>packages.sh]
    API[api-readiness.sh]
  end
  subgraph Data["Kalıcı bilgi (git'te Markdown/JSON)"]
    TC[docs/test-cases/*.md<br/>TC-ALAN-n + Otomasyon satırı]
    PLAN[docs/test-plans/*/plan.json]
    BUG[docs/bug-reports/BUG-0xx]
    COV[coverage.md / STATUS.md]
    FLOWS[maestro/flows/** + subflows]
  end
  subgraph Tools["Araçlar"]
    MA[Maestro CLI]
    SIM[xcrun simctl]
    GIT[git]
    KC[macOS Keychain]
    LIN[Linear MCP]
  end
  subgraph Device["Cihaz"]
    IOS[iOS Simulator<br/>com.medifinder.dev]
  end
  APP[(mf-mobile kaynak kodu)]
  BE[(apiv3 / api backend)]

  U -- kopyala/yapıştır /test-plan, /automate-case --> CC
  U -- butonlar --> DB
  CC --> AG & SK1 & SK2 & SK3
  SK1 --> TP & AA
  SK2 --> FLOWS & TC & RUN
  SK3 --> LIN
  DB -- ACTIONS beyaz listesi --> RUN
  NIGHT --> RUN
  RUN --> SIM --> IOS
  RUN --> MA --> IOS
  RUN --> KC
  BUILD --> GIT --> APP
  AA --> GIT
  API --> BE
  IOS --> BE
  TP --> PLAN
  DB --> TC & PLAN & COV
```
**Roller:**
- **Test uzmanı:** tek tetikleyici. Dashboard Claude'u çağıramadığı için köprü insan.
- **Claude + skill'ler:** yorum gerektiren her iş (diff → risk, case → YAML). Kural kodla ifade edilemediği için AI'a bırakılmış.
- **Dashboard:** durumu gösteriyor (paketler, planlar, kuyruk, geçmiş). Yalnız beyaz listedeki script'leri başlatıyor.
- **Script'ler:** tekrarlanabilir ve deterministik işler.
- **Markdown/JSON dokümanlar:** sistemin hafızası. Hem insan hem Claude hem dashboard aynı dosyayı okuyor; ayrı bir veritabanı yok.
- **Maestro + simctl:** cihazla konuşan tek katman.

### Diyagram 2 — Manuel test case → otomasyon
```mermaid
flowchart TD
  A0[Manuel case<br/>Excel / serbest metin] -->|MEVCUT DEĞİL: içe aktarma yok| A1
  A1[docs/test-cases/area.md<br/>### TC-GIRIS-n<br/>Otomasyon: Yazılabilir] --> A2{lib/cases.mjs<br/>automationOf: writable?}
  A2 -- hayır: Engelli / Elle kalır --> X1[Kuyruğa giremez<br/>Engel kelimesi gösterilir]
  A2 -- evet --> A3[Dashboard: kuyruğa ekle<br/>build/automation-queue.json]
  A3 --> A4[Dashboard satırı üretir:<br/>/automate-case TC-...]
  A4 -->|insan yapıştırır| A5[Claude: automate-case skill]
  A5 --> A6[Case + AGENTS.md okunur<br/>accounts.sh list<br/>git show commit:tr.json + ekran kodu]
  A6 --> A7{Beklenen sonuç<br/>koda uyuyor mu?}
  A7 -- hayır --> X2[Bug raporu taslağı<br/>veya case güncelleme sorusu]
  A7 -- evet --> A8[maestro/flows/area/x.yaml yazılır<br/>tags: regression<br/># TC-... yorumları<br/># since: etiketi]
  A8 --> A9[run-ios-tests.sh test x.yaml]
  A9 --> A10{3 kez üst üste PASS?<br/>talimat, kodla zorlanmıyor}
  A10 -- hayır --> A11[Bekleme ve locator düzelt<br/>sleep değil element bekle] --> A9
  A10 -- uygulama hatası --> X3[known-bug etiketi + BUG-0xx<br/>insan onayıyla]
  A10 -- evet --> A12[test-plan.mjs record-run<br/>plan paketlerinde]
  A12 --> A13[Otomasyon satırı → Otomatik<br/>coverage.md, STATUS.md<br/>kuyruktan çıkar]
  A13 --> A14[nightly.sh regresyon<br/>suite'ine otomatik dahil]
```
**Neden bu sıra:** Case formatı standart olmazsa kod "yazılabilir mi" diye karar veremez. Bu yüzden önce Markdown formatı geliyor. Claude flow'u koddan yazdığı için, cihazda koşmadan doğru olup olmadığı bilinemez; bu yüzden koşu ve tekrar adımı var. Etiket (`regression`) yazıldığı anda gece koşusu flow'u kendiliğinden kapsıyor, ayrı bir "regresyona ekle" adımı yok.

### Diyagram 3 — AI ↔ araçlar ↔ uygulama ↔ cihaz ↔ doğrulama iletişimi
```mermaid
sequenceDiagram
  autonumber
  actor QA as Test uzmanı
  participant C as Claude (Claude Code)
  participant FS as Repo dosyaları
  participant G as git (mf-mobile)
  participant R as run-ios-tests.sh
  participant K as Keychain
  participant S as xcrun simctl
  participant M as Maestro CLI
  participant D as iOS Simulator + App
  participant V as summarize-run.sh

  QA->>C: /automate-case TC-GIRIS-006
  C->>FS: AGENTS.md, SKILL.md, test-cases/auth-session.md oku
  C->>G: git show <commit>:src/i18n/tr.json, WelcomeScreen.tsx
  G-->>C: "Kayıt Ol", "E-posta adresiniz", "Hesap oluştur"
  C->>FS: maestro/flows/auth/<x>.yaml yaz
  C->>R: run-ios-tests.sh test <x>.yaml  (×3)
  R->>K: accounts.sh export (yalnız flow giriş yapıyorsa)
  R->>S: shutdown / boot / uninstall / install / location İstanbul
  R->>M: maestro hierarchy (driver ısınma) + maestro test
  M->>D: launchApp clearState, tapOn, inputText
  D-->>M: görünüm hiyerarşisi (accessibility ağacı)
  M->>M: assertVisible / extendedWaitUntil
  M-->>R: exit code + maestro.log [Passed]/[Failed]
  R->>R: scrub_passwords, gzip loglar
  R->>V: summary.md (Türkçe hata nedeni)
  V-->>C: Report: reports/<run>
  C->>C: Sonucu yorumla: flow hatası mı, uygulama hatası mı?
  C-->>QA: Türkçe rapor + soru (bug ise onay)
```
**Neden ayrı katmanlar:** Claude cihaza doğrudan dokunmuyor. Her koşu `run-ios-tests.sh` üzerinden geçiyor, çünkü:
- Simülatörün her koşuda temiz kurulumu,
- Parolaların sonradan silinmesi,
- Kilit dosyası ile tek seferde tek koşu (`lib/lock.sh`)

ancak bu script'te garanti ediliyor. Doğrulama Maestro'da; AI yalnız sonucu okuyor.

### Diyagram 4 — Başarılı ve başarısız testlerin yolu
```mermaid
flowchart TD
  S[maestro test] --> R{Maestro sonucu}
  R -- tüm assertion'lar geçti --> P[Passed satırı<br/>maestro.log]
  R -- assertion/timeout --> F[Failed satırı + neden]
  R -- 0.1 sn'de düştü<br/>Device server died --> I[Altyapı hatası<br/>B'de görüldü]
  P --> PS[summary.md: Geçti]
  F --> TR[summarize-run.sh translate:<br/>İngilizce neden → Türkçe]
  TR --> KB{Flow known-bug etiketli mi?}
  KB -- evet --> KB1[Beklenen: hâlâ kırmızı<br/>yeşile dönerse → regression'a taşı]
  KB -- hayır --> AN[Dashboard test detayı:<br/>commands.json adımları, ekran görüntüsü,<br/>simülatör logu, ağ çağrıları, crash]
  AN --> J{İnsan / Claude kararı}
  J -- flow hatası --> FX[Flow düzelt, tekrar koş]
  J -- paket eski --> SA[test-plan.mjs set-aside<br/>veya since etiketi]
  J -- uygulama hatası --> BG[docs/bug-reports/BUG-0xx]
  BG -->|yalnız insan isterse| LN[linear-bug → Linear issue]
  I --> RR[Tekrar dene<br/>retry kodu YOK, elle]
  PS & KB1 & FX & SA & BG --> REC[test-plan.mjs record-run<br/>runs.json]
  REC --> NR[nightly.sh: reports/nightly/latest.md<br/>+ macOS bildirimi]
```
**Not:** Sistemde formel bir **BLOCKED** koşu sonucu yok. "Engelli" bir **case durumudur** (`lib/cases.mjs:13-14`): koşulmadan önce bilinen bir engel. Altı engel kelimesi var: erişilebilirlik düzeltmesi, gerçek cihaz, test hesabı, test verisi, e-posta kodu, onay gerekli.

---

## 4. Örnek case'in sistemde işlenişi

> **Case:** Ön koşul: Email Login ekranı. Adım: "New user? Create Account". Beklenen: Create Account ekranı, e-posta adımı görünür, Sign Up başlangıçta disabled.

| # | Aşama | Bugün ne oluyor (dosya / fonksiyon / araç) | Durum |
|---|---|---|---|
| 1 | Case okuma | Sistem yalnız `docs/test-cases/*.md` içindeki `### TC-<ALAN>-<n>` bölümlerini okuyor (`lib/cases.mjs` → `caseSections`, `readCases`). İngilizce serbest metin veya Excel satırı **okunmuyor**. Bu case'in önce `docs/test-cases/auth-session.md`'ye TC-GIRIS-0xx olarak, `Otomasyon: Yazılabilir` satırıyla yazılması gerekiyor. Bunu insan ya da sohbette istenirse Claude yapar; otomatik bir adım değil. | İçe aktarma **MEVCUT DEĞİL** |
| 2 | AI yorumu | `/automate-case TC-GIRIS-0xx` → `automate-case/SKILL.md` adım 2–4. Claude, `git show <paket commit>:src/i18n/tr.json` ve `WelcomeScreen.tsx` okur. **Bu case'te Claude'un bulacağı şey:** (a) "New user? Create Account" yok; karşılığı "Kayıt Ol" sekmesi. (b) Ana buton `disabled={isBusy}`; başlangıçta enabled. SKILL.md:37 gereği flow'u uygulamaya uydurmaz; uyumsuzluğu bildirir ve case'in güncellenmesini veya bug kaydını sorar. | MEVCUT (talimat olarak) |
| 3 | Cihaz hazırlığı | `run-ios-tests.sh:135-150`: simülatör kapat/aç, uygulamayı kaldır/kur (`packages.sh` kütüphanesinden), konum İstanbul, `maestro hierarchy` ile driver ısınması. Paket `build-ios-sim.sh` ile kaynak koddan alınır. | MEVCUT (bu Mac'te Xcode yok, çalışmaz) |
| 4 | Ekranı bulma | Hazır subflow: `maestro/subflows/open-sign-in.yaml:5-11` (`launchApp clearState` → `allow-notifications` → tap "Giriş / Kayıt" → bekle "E-posta veya kullanıcı adı", 15 sn). | MEVCUT |
| 5 | Locator keşfi | A'da **cihazdan otomatik locator keşfi yok**. Locator'lar kaynak koddaki Türkçe metinden alınıyor. Uygulamada testID neredeyse yok (tüm uygulamada 5 kullanım, bu ekranda 0). testID'ler yalnız istenmiş durumda: `docs/testid-request.md:40-59`. Claude gerekirse Maestro MCP `inspect_screen` ile ekranı elle sorgulayabilir; bu bir prosedür değil. B'de ise `scripts/capture.sh` (adb screencap + `uiautomator dump` + `summarize_hierarchy.py`) ile yarı otomatik keşif var. | A: **KISMEN** (koddan); B: KISMEN (betikli dump) |
| 6 | Aksiyonu yapan araç | Maestro CLI (`scripts/maestro.sh` → `maestro test`), iOS Simulator üzerinde. | MEVCUT |
| 7 | Beklenen sonuç → assertion | Claude elle çevirir: `tapOn: "Kayıt Ol"`, `assertVisible: "E-posta adresiniz"`, `assertVisible: "Hesap oluştur"`. "Disabled" için Maestro'da `assertVisible: {text: "Hesap oluştur", enabled: false}` yazılabilir, ama projede **hiçbir flow enabled/disabled assertion'ı kullanmıyor**. Ayrıca bugünkü kodla bu assertion **FAIL** eder. Bu case'in büyük kısmı zaten `maestro/flows/auth/register-tab.yaml:8-13` tarafından kapsanıyor (disabled kontrolü hariç). | Görünürlük MEVCUT; disabled kontrolü **MEVCUT DEĞİL** |
| 8 | Çalıştırma | `scripts/run-ios-tests.sh test maestro/flows/auth/<x>.yaml` (SKILL.md:33); dashboard meşgulse bekler (`dashboard.sh busy`). | MEVCUT |
| 9 | PASS/FAIL/BLOCKED | PASS/FAIL: Maestro exit code ve `maestro.log` `[Passed]/[Failed]` (`summarize-run.sh:32-33`). BLOCKED koşu sonucu olarak yok; case'in `Engelli. Engel: …` satırı (`lib/cases.mjs:13-14`). Uygulama hatası: `known-bug` + BUG raporu. | KISMEN |
| 10 | Stabilite | "3 kez üst üste geçmeli; sleep değil element beklemesi" (SKILL.md:34). Claude üç koşuyu kendisi yapar ve sayar. Kodda flakiness sayacı, retry veya istatistik yok. | KISMEN (yalnız talimat) |
| 11 | Dosya oluşturma | Claude YAML'ı doğrudan yazar (şablon motoru veya kod üreteci yok). Kurallar: `maestro/flows/<alan>/<kebab>.yaml`, Türkçe `name:`, `# TC-…` yorumları, `# since:` (`app-code.mjs since`). | MEVCUT (AI eliyle) |
| 12 | Regresyona ekleme | `tags: [regression]` yazılması yeterli: `run-ios-tests.sh` etiketle seçiyor, `nightly.sh:72-79` her gece koşuyor. Case satırı `Otomatik: …` olunca dashboard case'i otomatik tarafa taşıyor. | MEVCUT |

**Bu case için beklenen gerçekçi çıktı:** Claude flow'u yazmadan önce durup şunu söylemeli: "Case'teki giriş noktası ve disabled beklentisi bugünkü koddan farklı. Ya case `Kayıt Ol` sekmesine göre güncellenmeli, ya da disabled davranış ürünün istediğiyse bu bir bug." Görünürlük kısmı için `register-tab.yaml` zaten var.

---

## 5. Teknolojiler

### Kurulu ve aktif kullanılan (A)
| Teknoloji | Görevi | Neden | Alternatif |
|---|---|---|---|
| **Bash 3.2** (`scripts/*.sh`) | Build, koşu, gece görevi, kilitler | macOS'ta hazır, bağımlılık yok | Python, Make, Fastlane |
| **Node.js, yalnız yerleşik modüller** (`*.mjs`, `dashboard/server.mjs`); `package.json` yok | Dashboard, plan aracı, metin kontrolleri | npm bağımlılığı yok, kurulum kolay | Express + React, Python Flask |
| **Maestro CLI 2.12** (A'nın beklediği; bu Mac'te 2.11) | UI aksiyonları ve assertion'lar | Uygulamaya dokunmadan black-box YAML; öğrenmesi kolay (`DECISIONS.md:4`) | Appium (ağır kurulum), Detox (uygulama değişikliği gerektirir) |
| **Xcode 27.1 / xcodebuild / xcrun simctl** | Simülatör build'i ve cihaz yönetimi | iOS-önce kararı (`DECISIONS.md:9-10`) | Gerçek iPhone + `xcrun devicectl`, EAS build |
| **git** | Diff, sürüm etiketleri, kod okuma | Sürüm notu yerine geçiyor | GitHub API |
| **macOS Keychain** (`security`) | Test hesabı parolaları | Repo ve loglarda sır kalmaması | 1Password CLI, `.env` (daha riskli) |
| **launchd + osacompile applet** | Gece 03:00 koşusu | Desktop erişimi izni için applet gerekiyor | cron, GitHub Actions + self-hosted runner |
| **Claude Code + skills** | Beyin | API anahtarı ve maliyet yönetimi olmadan AI | Claude API ile otomatik ajan, Claude Agent SDK |
| **Linear MCP** (OAuth) | Bug'ı issue olarak açma | Kod içinde token tutmamak | Linear REST API, Jira |
| **node --test** | Yalnız `scripts/lib/*` birim testleri (4 dosya, 12 test) | Bağımlılıksız | Vitest |
| **curl** | `api-readiness.sh` OPTIONS yoklaması | — | Postman/Newman |

### Kurulu ama A'da kullanılmayan
| Teknoloji | Durum |
|---|---|
| **ARTEMIS** (`/Users/ayca/artemis`, LangGraph + LangChain; Gemini varsayılan; OpenAI/Anthropic/Ollama presetleri; Flash/Pro modları) | MCP'de tanımlı, global kural dosyası var, cihaza `com.artemis.helper` kurulu. **A ve B kodu hiç çağırmıyor.** Yalnız Android'i destekliyor; A ise iOS. |
| **Maestro MCP** (`~/.maestro/bin/maestro mcp`) | Tanımlı. B'nin keşif notlarında (`discovery/18,19`) `inspect_screen` ile kullanılmış. A'nın prosedürlerinde yok. Hafıza notu: MCP ile CLI aynı cihazı tutunca çakışıyor ("Device server died"). |
| **Jest** (mf-mobile içinde) | Uygulamanın birim testleri; QA sistemiyle bağlantısı yok. |

### B (Android prototipi) — aktif kullanılmış
Maestro 2.11 + adb + `uiautomator dump` + Python (`summarize_hierarchy.py`) + JUnit XML raporu (`run.sh:57-63`). Gerçek cihaz Samsung SM-A176U1, Play build'i `com.yeshan.medifinder`.

### Bileşen bazında
- **Assertion:** Maestro `assertVisible`, `assertNotVisible`, `extendedWaitUntil`, `assertTrue` + `evalScript` (örn. `search-turkish-i.yaml:13-28`). Enabled-state assertion yok.
- **Locator:** Türkçe metin ve regex, `index:`, gerekirse yüzde koordinat (`point: "93%,10%"`). `id:`/testID hiç yok (A).
- **Raporlama ve kanıt:** Maestro HTML-DETAILED raporu, `commands.json`, ekran görüntüleri, simülatör logu (sıkıştırılmış), `summary.md`. Dashboard test detayında adımlar, ağ çağrıları ve crash gösteriliyor (`server.mjs:~838-1045`).
- **Hafıza:** Git'teki Markdown/JSON (test-cases, coverage, STATUS, DECISIONS, plans, bug-reports), `build/` (paketler, kuyruk, koşu kayıtları; git dışı), Claude'un `~/.claude/.../memory` notları. Ayrı DB veya önbellek yok; `isAncestor` için süreç içi önbellek var (`lib/app.mjs`).

---

## 6. Neden → sonuç: mimari kararlar

| Soru | Neden | Koddaki karşılığı | Sonuç |
|---|---|---|---|
| AI neden sonuca karar vermiyor? | LLM aynı ekrana iki kez farklı cevap verebilir; regresyon tekrarlanabilir olmalı | PASS/FAIL Maestro exit code'undan geliyor (`run-ios-tests.sh:179`) | Gece koşusu AI olmadan, maliyetsiz ve aynı sonuçla koşuyor |
| Neden deterministik assertion? | "Ekran doğru görünüyor mu" sorusu yoruma açık; "şu metin görünür mü" değil | `assertVisible "Hesap oluştur"` | Hata nedeni kesin ve tekrar üretilebilir |
| Neden locator keşfi (koddan)? | testID yok (uygulamada 5 adet); görünen metin tek tutamak | SKILL.md:18 `git show …tr.json` | Metin değişirse flow kırılır, ama `check-texts` bunu önceden yakalar |
| Neden ortak flow (subflow)? | Her testte aynı açılış: bildirim izni, giriş, misafir | `subflows/open-sign-in.yaml`, `sign-in.yaml` (iOS parola penceresi, ATT gibi istisnalar dahil) | İstisna tek yerde çözülüyor; 40 flow kısa kalıyor |
| Neden aynı test tekrar koşuluyor? | Tek PASS şans olabilir; simülatör ve backend gecikmesi değişken | SKILL.md:34 "3 kez üst üste" | Flaky test regresyona girmeden yakalanır (zorlanmıyor, talimat) |
| Neden önce cihaz/kod keşfi? | Case'teki metin ve akış uygulamayla uyuşmayabilir. Örnek case'iniz tam olarak buna örnek | SKILL.md adım 4; B `capture.sh` | Yanlış varsayımla yazılmış flow'lar önleniyor |
| Neden bazı testler otomatikleşemiyor? | Bottom sheet'ler Maestro'ya görünmüyor (`AGENTS.md:68`); e-posta kodu; hesap yok; başkalarına görünen veri | `BLOCKERS` (`lib/cases.mjs:14`); 112 case Engelli | Engeller adlandırılmış; çözülünce case "Yazılabilir"e geçer |
| Build numarası değişince ne olur? | Yeni paket = yeni commit | `build-info.txt` → `commit_full`; `since.mjs` commit atalığıyla karar veriyor (sürüm numarasıyla değil) | Yeni pakette olmayan özelliğin flow'u o pakette kenara alınıyor; yeni metinler `check-texts` ile kontrol ediliyor |
| Locator değişirse? | Metin değişti veya ekran taşındı | `check-texts`, `app-code.mjs labels` **tespit ediyor**; düzeltmiyor | **Self-healing yok.** Claude veya insan flow'u düzeltir ya da `set-aside` eder |
| AI yanlış ekranı bulursa? | Örn. yanlış sekmede "Giriş Yap" | İlk `assertVisible` veya `extendedWaitUntil` timeout'u FAIL verir; `assertNotVisible` ile ters kontroller (örn. `signin-wrong-password.yaml:19-24`) | Hata koşuda yakalanır, dashboard'da ekran görüntüsüyle görülür |

---

## 7. Gelecek yetenekleri

| Yetenek | Durum | Gerekçe ve kanıt |
|---|---|---|
| Excel case'lerini otomatik içe aktarma | **YOK** | xlsx/csv okuyucu yok; case kaynağı yalnız Markdown |
| Testleri AI ile analiz etme | **KISMEN MEVCUT** | `test-plan` skill case'leri diff'e göre seçiyor; case kalitesini analiz eden bir adım yok |
| Benzer case'leri gruplama | **YOK** | Yalnız alan (area) bazlı dosyalama var |
| Ortak login/register flow | **MEVCUT** | `subflows/sign-in.yaml`, `open-sign-in.yaml`, `enter-as-guest.yaml`; B'de `flows/common/*` |
| Android'de otonom ekran keşfi | **KISMEN MEVCUT** | B'de `capture.sh` (betikli dump, otonom değil). ARTEMIS kurulu ama entegre değil |
| iOS'ta otonom ekran keşfi | **YOK** | A'da keşif koddan; ARTEMIS iOS desteklemiyor |
| Otomatik locator bulma | **KISMEN MEVCUT** | Claude metni koddan çıkarıyor; cihaz hiyerarşisinden otomatik seçim yok |
| Maestro otomasyonu üretme | **KISMEN MEVCUT** | `automate-case` skill ile Claude yazıyor; insan tetiklemeli. Bugüne kadar sonuç: 1 Otomatik, 31 Kısmen (`docs/STATUS.md`) |
| Appium otomasyonu üretme | **YOK** | Kararla dışlanmış (`DECISIONS.md:4`) |
| Üretileni tekrar koşup doğrulama | **KISMEN MEVCUT** | 3 koşu talimatı var, zorlayan kod yok |
| Stabil testleri regresyona ekleme | **MEVCUT** | `regression` etiketi → `nightly.sh` |
| Yeni build'de smoke/regresyon | **KISMEN MEVCUT** | Gece koşusu "kullanımdaki" paketi koşuyor (`use_if_newer`). Build'i gelince tetikleyen bir hook yok; build elle veya dashboard'dan |
| Git değişikliğine göre risk bazlı test seçimi | **MEVCUT** (AI destekli) | `affected-areas.mjs` (alan + boyut, kod) + `test-plan` skill (flow ve case seçimi, AI). 1 plan hazır: `docs/test-plans/b094b311-1e573e01` |
| Hataları kanıtla raporlama | **MEVCUT** | `docs/bug-reports/` (BUG-001…030, Kanıt bölümü), dashboard test detayı, `linear-bug` skill |
| Self-healing | **YOK** | Yalnız tespit (`check-texts`, `labels`); otomatik düzeltme yok |

---

## 8. Uçtan uca senaryo: Excel'de 20 Login/Register case'i

| Adım | Ne olur | AI mı, araç mı | Bugün | Kırılma noktası |
|---|---|---|---|---|
| 1 | Excel okunur | — | **YOK** | xlsx okuyucu yok. Claude Code'a sohbette "şu Excel'i oku" denirse `xlsx` skill'iyle okuyabilir, ama bu projenin bir adımı değil |
| 2 | 20 case `docs/test-cases/auth-session.md` formatına çevrilir (TC-GIRIS-0xx, Öncelik, Rol, Adımlar, Beklenen, **Otomasyon** satırı) | AI (sohbette istenirse) | **YOK** (prosedür yok) | Excel İngilizce, A Türkçe arayüz test ediyor; tüm metinlerin `tr.json` karşılığı bulunmalı |
| 3 | Mevcut 18 auth case'i ile eşleştirme ve tekrarları ayıklama | AI | **YOK** | Gruplama yok; aynı case iki kez yazılabilir |
| 4 | Her case için Otomasyon durumu: Yazılabilir / Engelli | AI karar verir, `lib/cases.mjs` doğrular | KISMEN | Register'ın çoğu "e-posta kodu" engeline takılır (Claude kod ekranında durur; `AGENTS.md:88-89`); gerçek hesap açan case'ler "onay gerekli" |
| 5 | Dashboard'da kuyruğa ekleme → `/automate-case …` kopyala/yapıştır | İnsan + dashboard | MEVCUT | Bu Mac'te dashboard çalışır, ama koşu araçları yok (Bölüm 0) |
| 6 | Her case için kod okuma ve flow yazma | AI | MEVCUT | Örnek case'teki gibi beklenen sonuç koda uymayabilir → insan kararı |
| 7 | Simülatör hazırlığı ve 3 koşu | Araç (run-ios-tests, simctl, Maestro) | MEVCUT (iOS) / bu Mac'te **çalışmaz** | Xcode yok, `build/` yok, Maestro PATH'te değil, `APP_REPO` yolu yanlış |
| 8 | Flaky ise bekleme düzeltme, tekrar | AI | KISMEN | Sayaç ve retry kodu yok; Claude'un disiplinine bağlı |
| 9 | Uygulama hatası → BUG raporu, `known-bug` | AI + insan onayı | MEVCUT | — |
| 10 | Case satırı `Otomatik`, coverage/STATUS güncelleme | AI | MEVCUT | Elle Markdown düzenleme; tutarsızlığı yakalayan tek şey dashboard parse'ı |
| 11 | Regresyona girme ve gece koşusu | Araç | MEVCUT | — |
| 12 | Android'de aynı testler | — | **YOK (A)** | A'nın tüm flow'ları `appId: com.medifinder.dev` (iOS) ve Türkçe. Android için B'nin İngilizce flow'ları ayrı bir dünya |

**Gerçekçi tahmin (bugünkü haliyle):**
- Excel'den Markdown'a geçiş elle veya sohbetle yapılmalı.
- 20 case'in görünürlük ve validasyon odaklı olanları (B'deki LGN-001…024 ve REG-001…004'e benzer) A'da yazılabilir.
- E-posta kodu, gerçek hesap açma ve parola sıfırlama e-postası gerektirenler Engelli kalır.
- Hepsi insanın her case grubunu tetiklemesine bağlı.
- Bu Mac'te önce iOS toolchain'i veya Android'e geçiş kararı gerekiyor.

---

## 9. Sonuç ve değerlendirme

1. **Tek cümlelik amaç:** Sürüm notu olmayan MediFinder'da, iki build arasındaki kod farkından gerekçeli bir test planı çıkarmak ve yazılı manuel case'leri Claude yardımıyla Maestro regresyon akışlarına dönüştürüp her gece koşturmak.
2. **Gerçek beyin:** Claude Code oturumundaki Claude. Davranışı `AGENTS.md` ve 3 skill dosyası belirliyor, tetikleyici insan. Kod tarafında beyin yok; kodu kural motoru olarak düşünün (kuyruğa uygunluk, sürüm etiketi, şema, beyaz liste). Test sonucu kararını AI değil Maestro veriyor.
3. **Uçtan uca diyagram:** Diyagram 1 + 2.
4. **Otomasyon üretme süreci:** Markdown case → `cases.mjs` uygunluk → dashboard kuyruğu → `/automate-case` → Claude koddan metin ve akış çıkarır → YAML yazar → `run-ios-tests.sh` ×3 → Otomasyon satırı ve coverage güncellenir → `regression` etiketiyle gece koşusuna girer.
5. **Teknoloji tablosu:** Bölüm 5.
6. **Mevcut / eksik:** Bölüm 7. Kısaca: risk bazlı plan, ortak flow'lar, regresyon ve gece koşusu, kanıtlı bug raporu **var**; Excel içe aktarma, otonom keşif (iOS), self-healing, enabled-state assertion'ları, stabilite sayacı, Android hattı **yok**.
7. **En güçlü / en zayıf:**
   - **Güçlü:**
     - AI ile deterministik doğrulamanın net ayrılması.
     - Sürüm etiketleri ve `check-texts` ile "eski pakette yanlış alarm" önlenmesi.
     - Sırların Keychain'de tutulup loglardan temizlenmesi.
     - Her kararın gerekçesinin dokümanda yazılı olması (`DECISIONS.md`).
     - Dashboard'un güvenli beyaz listesi.
   - **Zayıf:**
     - Tamamen tek makineye ve tek kişinin ortamına bağlı (yollar, Xcode sürümü). Bu Mac'te çalışmıyor.
     - testID yok; her şey metne bağlı, dil veya metin değişikliğinde kırılgan.
     - Stabilite kuralı yalnız talimat.
     - Excel → otomasyon hattının ilk halkası yok.
     - Android ve iOS iki ayrı, birleşmemiş proje.
     - ARTEMIS kurulu ama boşta.
8. **Hedefe ulaşmak için en önemli geliştirmeler (öncelik sırasıyla):**
   1. **Ortam kararı ve çalışırlık:** Bu Mac'te iOS (Xcode + Maestro PATH + `APP_REPO`) mı, yoksa Android (B'nin cihazı) mı? `APP_REPO` varsayılanını ve SKILL.md:18'deki sabit yolu yapılandırılabilir hale getirmek.
   2. **Excel → `docs/test-cases` dönüştürücüsü:** Sütun eşlemesi + Claude ile normalize + `cases.mjs` ile doğrulama. Otomasyon satırını ilk kez AI önerir, insan onaylar.
   3. **Uygulamaya testID eklenmesi:** `docs/testid-request.md` geliştiricilere iletilmiş durumda. Bu, dil ve metin kırılganlığını ve "locator değişti" sorununun çoğunu çözer.
   4. **Stabiliteyi koda dökmek:** `run-ios-tests.sh`'e `--repeat 3` benzeri bir mod ve sonuçların `runs.json`'a sayılması. Flaky oranı dashboard'da görünsün.
   5. **Enabled/disabled ve durum assertion'larını konvansiyona eklemek:** Maestro `enabled:` / `checked:` / `selected:` (B'de `selected` kullanılıyor).
   6. **Android hattını A'ya birleştirmek:** B'nin flow'ları ve Android istisnaları (`dismiss_keyboard`, `dismiss_autofill_save`), appId ve env değişkeni ile.
   7. **Otonom keşif için ARTEMIS'i (yalnız Android) bir keşif adımı olarak bağlamak:** Locator önerisi üretir, sonuç yine deterministik Maestro flow'u olur.
   8. **Yeni build hook'u:** Build tamamlanınca smoke koşusunu otomatik başlatmak.

---

## Ek: Gözüme çarpan riskler (görevle ilgisiz olabilir)
- **mf-mobile repo'sunda QA artığı:** `LGN-024_end.png` (izlenmeyen dosya, B'nin 15:51 koşusundan) iş deposunda duruyor. Hafızadaki "QA dosyaları mf-mobile'a girmez" kuralıyla çelişiyor. `mf-mobile/AGENTS.md` da izlenmeyen bir dosya (CLAUDE.md ile aynı içerik). 2026-11-04'te ikisi de, Codex'in yazdığı `docs/urun-onboarding.md` ile birlikte mf-mobile'dan kaldırıldı (Çöp Kutusu'na).
- **appId ayrışması:** A = `com.medifinder.dev` (iOS bundle id), B = `com.yeshan.medifinder` (Android). A'nın flow'ları Android'de hiç açılmaz.
- **Bayat referanslar:** `affected-areas.mjs:4` → yok olan `scripts/prepare-package.sh`; `release-diff.sh:5` → yok olan `release-report` skill'i.
- **Known-bug anlam farkı:** A'da known-bug flow'u doğru davranışı bekliyor; B'de LGN-007 bugünkü **hatalı** metni assert ediyor (hata düzelince yeşil test kırmızıya döner).
- **Maestro sürümü:** A 2.12 bekliyor, bu Mac'te 2.11. MCP ile CLI aynı cihazda çakışıyor ve B'deki 0.1 sn'lik FAIL'ler bundan.
- **ARTEMIS ve Maestro aynı cihazda:** B'nin logcat'lerinde `com.artemis.helper` sürecinin dondurulduğu ve öldürüldüğü satırlar var. İki otomasyon aracı aynı telefonu paylaşıyor.
- **B git'te değil:** Kanıtlar ve testler sürüm kontrolü dışında.
- **Uygulama tarafı:** `SignUpScreen.tsx` fiilen erişilemez (yalnız kapalı `PHONE_LOGIN_ENABLED` yolundan). i18n'de kullanılmayan `auth.createAccount` ve `auth.dontHaveAccount` anahtarları duruyor. Örnek case muhtemelen bu eski akıştan kalma.
