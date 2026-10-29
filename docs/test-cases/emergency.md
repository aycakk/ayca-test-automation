# Acil durum penceresi

Kimlik öneki: `TC-ACIL`. Ana Sayfa > "Hızlı erişim" > "Acil durum" ile açılan "Acil Yardım" penceresi: ülkeye göre ambulans numarası, arama düğmesi, en yakın hastane ve eczane, konum izni. Okuma kuralları: `README.md`.

## Güvenlik kuralı

- **Gerçek bir telefonda "{{number}} Acil Çağrı" düğmesine hiçbir koşulda dokunulmaz.** Acil numaralar SIM'siz ve uçak modunda da aranabilir; deneme amaçlı arama gerçek bir acil hattı meşgul eder.
- Arama düğmesine otomasyonda hiç dokunulmaz.
- Gerçek cihazda yalnız düğmenin metni okunur (doğru numara mı).

## Senaryo listesi

| Kimlik | Başlık | Öncelik | Otomasyon |
|---|---|---|---|
