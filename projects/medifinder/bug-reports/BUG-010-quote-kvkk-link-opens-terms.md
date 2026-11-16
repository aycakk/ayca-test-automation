# Hata kaydı: "Ücretsiz teklif al" formunda "KVKK Aydınlatma Metni'ni" bağlantısı Hizmet Koşulları'nı açıyor

| | |
|---|---|
| Önem | Orta |
| Öncelik | Sonraki sürümde |
| Paket | 1.6.6 (248), commit `9ad24e77` |
| Ortam | Test (apiv3) |
| Cihaz | Emülatör "MF_QA_Pixel" (Android 16) |
| Dil ve hesap | Türkçe; misafir |
| Sıklık | Her seferinde (otomatik koşular) |
| İlgili test | `TC-TEKLIF-007` 3. adım. `maestro/flows/quote/draft-resume-legal-signout.yaml` yalnız açılan ekranın başlığına bakar; `maestro/flows/quote/draft-kvkk-link-document.yaml` (known-bug) doğru belgeyi bekler. |
| Linear | — |

## Adımlar

1. Misafir olarak Ana Sayfa'da "Ücretsiz teklif al"a dokun.
2. Saç Ekimi → DHI Saç Ekimi → öne çıkan yerlerden ilk Türkiye şehri ile "Adım 4 / 4"e (iletişim) gel.
3. Pencerenin altındaki onay satırında "KVKK Aydınlatma Metni'ni" bağlantısına dokun.

## Beklenen

Kişisel verilerin işlenmesine dair KVKK aydınlatma metni açılır. Kaynak: bağlantının kendi metni ve onay satırı ("KVKK Aydınlatma Metni'ni ve Gizlilik Sözleşmesi'ni okudum, onaylıyorum."); kullanıcı bu kutuyu işaretleyerek KVKK metnini okuduğunu onaylıyor.

## Gerçekleşen

Ekranın başlığı "KVKK Aydınlatma Metni'ni" ama içerik Hizmet Koşulları: "MEDIFINDER / Hizmet Koşulları / Web ve Mobil Uygulama Tüm Kullanıcıları için Ana Sözleşme". Kullanıcı KVKK metnini hiç görmeden onay veriyor. Aynı satırdaki "Gizlilik Sözleşmesi'ni" bağlantısı doğru belgeyi (Gizlilik Politikası) açıyor.

## Kanıt

- Ekran görüntüsü: `reports/manual/2026-11-06-teklif-kvkk-baglantisi/kvkk-baglantisi.png`
- Rapor: `reports/2026-11-06_0604-test-draft-resume-legal-signout/report.html` (`kvkk-baglantisi`)

## Notlar

- Koddan: `src/app/screens/quote/components/steps/ContactStep.tsx` (yaklaşık 275. satır) bağlantıya `openLegal(SeoRouteKey.TermsOfService, …)` veriyor. `SeoRouteKey` (`src/services/api/common/types.ts`) içinde KVKK için ayrı bir belge anahtarı yok; çözüm için sunucuda bir KVKK aydınlatma metni ve uygulamada ona bir anahtar gerekebilir.
- Senaryo yazılırken koddan öngörülmüştü (TC-TEKLIF-007, "Olası hata"); cihazda doğrulandı.
