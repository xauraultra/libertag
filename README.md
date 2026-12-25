# LIBERTAG v51 — GitHub Pages

Bu paket GitHub Pages üzerinde statik site olarak yayınlanacak şekilde hazırlandı.

## GitHub'a yükleme

1. GitHub'da `Beray-Libertag` adında bir repository oluştur (veya mevcut repository'yi aç).
2. ZIP'in içeriğini bilgisayarında çıkar. `index.html`, `supabase-config.js`, `sw.js`, `assets/`, `icons/` ve `stickers/` doğrudan repository'nin kökünde bulunmalı.
3. Çıkarılmış dosyaların tamamını repository'nin kök dizinine yükleyip commit et. ZIP dosyasının kendisini repository köküne koymak tek başına siteyi yayınlamaz.
4. GitHub repository içinde **Settings → Pages** bölümünü aç.
5. **Deploy from a branch** seç; branch olarak `main`, klasör olarak `/(root)` seç ve kaydet.
6. Yayın adresi: https://auraultrax.github.io/Beray-Libertag/

## Supabase yönlendirme ayarı

Uygulamanın OAuth dönüş adresi bu GitHub Pages adresine sabitlenmiştir. Supabase Dashboard → Authentication → URL Configuration bölümünde aşağıdaki adresin Redirect URLs listesinde olduğundan emin ol:

`https://auraultrax.github.io/Beray-Libertag/`

Google/Apple girişini kullanıyorsan ilgili sağlayıcı panelindeki izinli callback ayarları da Supabase'in gösterdiği callback adresiyle eşleşmelidir. Supabase projesi ve veritabanı bu paketle değiştirilmez.

## Önemli teknik notlar

- Bu proje statik HTML/CSS/JavaScript uygulamasıdır; PHP sunucusu gerekmez.
- Backend, mevcut Supabase projesi üzerinden çalışmaya devam eder. Bu paket SQL çalıştırmaz ve veritabanını sıfırlamaz.
- `supabase-config.js` içindeki anahtar tarayıcıda kullanılan publishable key'dir. `service_role`/secret key kesinlikle buraya eklenmemelidir.
- GitHub Pages yalnızca statik dosyaları sunar; Supabase Edge Functions ve veritabanı Supabase üzerinde kalır.
- Yayın sonrası giriş, oda oluşturma, odaya üye ekleme, medya yükleme ve mobil PWA kurulumunu gerçek hesapla test et.

## Yayından önce

Repository sahibi veya adı farklı olacaksa `index.html` içindeki `LIBERTAG_CANONICAL_URL` değerini yeni GitHub Pages adresine göre değiştir. Ardından Supabase Redirect URLs ayarını da aynı adresle güncelle.
