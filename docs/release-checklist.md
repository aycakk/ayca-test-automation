# Yayın kontrol listesi (iOS)

Her paket App Store'a gönderilmeden önce bu liste doldurulur ve test raporuna (`docs/templates/test-report.md`) eklenir. İşaretlenemeyen her madde, nedeniyle birlikte raporun "Test edilemeyenler" bölümüne yazılır.

## 1. Paket bilgisi

- [ ] Sürüm ve build numarası (TestFlight'ta görünen)
- [ ] Paketin derlendiği commit hash'i (geliştiriciden) ve derlerken commit'lenmemiş değişiklik olmadığı teyidi
- [ ] Şu an canlıda olan sürümün commit hash'i
- [ ] Hangi paket test ediliyor: TestFlight paketi test ortamına (apiv3), App Store paketi canlıya (api) bağlıdır ve ayrıca derlenir

## 2. Değişiklik analizi

- [ ] Paket Paketler sayfasında test paketi olarak hazırlandı (`scripts/build-ios-sim.sh test <yeni-hash>`)
- [ ] Test planında önceki paketle Claude'a taratıldı (`/test-plan <eski-hash> <yeni-hash>`): büyüklük, riskler, otomatik ve manuel senaryolar görüldü (`projects/medifinder/test-plans/<eski>-<yeni>/`)
- [ ] Raporun yazdığı yeni senaryo taslakları gözden geçirildi; değişen metinlere dayanan senaryolar güncellendi
- [ ] Raporun "Geliştiriciye sorular" bölümü soruldu, cevaplar rapora eklendi

## 3. Otomatik testler (simülatör)

- [ ] Smoke testleri yeni pakette yeşil (Genel bakış'ta kullanımdaki test paketi yeni paket)
- [ ] Planın otomatik senaryoları yeşil (planda "Koşulmayanları çalıştır"; kalanlar yeniden denendi)
- [ ] Büyüklüğe göre: Orta ise regresyon testleri yeşil (`scripts/run-ios-tests.sh test regression`), Büyük ise "Hepsini çalıştır" ile bütün gruplar çalıştırıldı
- [ ] Bilinen hata testleri çalıştırıldı: `scripts/run-ios-tests.sh test known-bug`. Kalanlar hâlâ açık hatadır ve rapora yazılır; geçen varsa hata düzelmiştir, testin `known-bug` etiketi `regression` yapılır
- [ ] Sürüm etki raporunun dokunduğu alanlar için manuel senaryolar (`projects/medifinder/test-cases/`) uygulandı
- [ ] Canlı test paketi hazırlandı ve okuma testleri yeşil: Paketler'de aynı commit "Canlı test paketi" olarak, ardından Genel bakış'ta "Canlı kontrol" (Terminal'den: `scripts/build-ios-sim.sh prod <yeni-hash>`, `scripts/run-ios-tests.sh prod`)

## 4. Elle keşif testi

- [ ] Sürüm etki raporundaki görev kartları tamamlandı, notlar alındı
- [ ] Bulunan hatalar önem derecesiyle kayda geçti (Engelleyici, Yüksek, Orta, Düşük)

## 5. Gerçek cihaz (TestFlight)

- [ ] Paket gerçek iPhone'a kuruldu, açılıyor, çökme yok
- [ ] Önceki sürümün üzerine güncelleme: oturum ve kayıtlı veriler duruyor
- [ ] Bildirim: izin istemi çıkıyor, bildirim geliyor, dokununca doğru ekran açılıyor
- [ ] Kamera ve galeri: fotoğraf ya da video yükleme
- [ ] Konum izni: ver, reddet, sonradan Ayarlar'dan kapat
- [ ] İzleme izni (ATT) istemi; reddedince uygulama çalışmaya devam ediyor
- [ ] İnternet yokken ve zayıfken davranış (bağlantı yok uyarısı)
- [ ] Performans gözle: açılış süresi, liste kaydırma akıcılığı
- [ ] App Store'a gidecek canlı paket TestFlight'ta görünüyorsa: giriş yapmadan kısa bir okuma kontrolü

## 6. Sunucu ve yapılandırma

- [ ] `scripts/api-readiness.sh <yeni-hash>` raporunda "Canlıda olmayan uçlar" bölümü yok ya da her biri için geliştiriciden sunucu güncellemesi teyidi var
- [ ] Uygulamanın yeni çağırdığı API uçları canlı sunucuda hazır (geliştiriciden teyit)
- [ ] Bir önceki sürüm, yeni sunucuyla çalışmaya devam ediyor
- [ ] OTA: `runtimeVersion` değişti mi? Değişmediyse JS değişiklikleri mağaza onayı beklemeden OTA ile kullanıcılara gidebilir
- [ ] Zorunlu güncelleme ayarı (`/app/version/`) doğru
- [ ] Yeni izin metinleri (Info.plist) bütün dillerde çevrilmiş

## 7. Yayın kararı

- [ ] Test raporu dolduruldu
- [ ] Bilinen açık hatalar ve test edilemeyenler raporda yazılı
- [ ] Yayın kararı (Yayınla / Koşullu yayınla / Bekle) ve kararı veren kişi yazılı
- [ ] Aşamalı yayın (App Store "phased release") açılacak mı, kararlaştırıldı

## 8. Yayından sonra (ilk 48 saat)

- [ ] Çökme oranı (Crashlytics, erişim varsa) ve yeni çıkan çökmeler
- [ ] Mağaza yorumları
- [ ] App Store'dan indirilen paketle telefonda kısa kontrol
- [ ] Canlıda çıkan her hata için kök neden ve onu yakalayacak yeni otomatik test
