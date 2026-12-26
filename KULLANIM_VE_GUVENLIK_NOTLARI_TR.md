# LIBERTAG v51 — Oda ve Güvenlik Notları

## Bu sürümde yapılan uygulama düzeltmeleri

- Masaüstü oda alanı ve oda listesi genişletildi; 901px üzerindeki ekranlarda dar sütun sınırı kaldırıldı. Geniş ekranlarda içerik 1280–1400px aralığına kadar kullanılabilir.
- Oda kurucusu, eski oda kayıtlarında `admin` alanı boş olsa da Auth UID (`ownerUid` / `ownerId`) ile tanınır.
- Odaya kullanıcı ekleme penceresi her açıldığında kullanıcı listesini önbellekten değil, hassas olmayan izinli `public_profiles` görünümünden yeniden çeker.
- Arama Türkçe karakterlere duyarlıdır; oda üyeleri, kendin ve sistem yöneticisi ekleme listesinden çıkarılır.
- Üye eklendikten sonra oda üyelik önbelleği ve ekranı güncellenir.
- JavaScript sözdizimi denetimleri yapıldı.

## Canlı veritabanında bu sürüm için yapılanlar

- Oda yöneticisi/kurucusu kontrolü `ownerUid` ve `ownerId` alanlarını da doğrulayacak şekilde güncellendi.
- `aurax_room_add_member` işlemi; oturum, oda yöneticisi, hedef kullanıcı ve oda üyelik limiti kontrolleriyle güncellendi.
- Mevcut oda kaydında yalnızca bozuk `null`/boş üye girdisi temizlendi. Geçerli üyeler korunmuştur.
- Oda ekleme RPC'si gerçek `authenticated` rolü altında, işlem geri alınarak test edildi. Test kullanıcıyı kalıcı olarak eklemedi.

## Önemli: henüz kapanmamış güvenlik riskleri

1. Supabase `media` bucket hâlâ public. Bunu doğrudan private yapmak mevcut görsel/video bağlantılarını bozabilir. Önce uygulamanın dosya okuma ve URL oluşturma akışı süreli imzalı bağlantılara taşınmalı; sonra bucket private yapılmalı.
2. `SECURITY DEFINER` fonksiyonları için Supabase Advisor uyarıları devam ediyor. Uygulamanın kullandığı fonksiyonları tek tek incelemeden toplu kapatmak işlevleri bozabilir.
3. `pg_net` uzantısındaki HTTP işlevlerinin istemci rolleri erişimi tam olarak kaldırılamadı.
4. Supabase Auth leaked-password protection özelliği kapalı.
5. Bu paket GitHub Pages için hazırlandı; bu arşiv oluşturulurken GitHub üzerinde yayınlama ve gerçek tarayıcı/mobil son kullanıcı testleri yapılmadı.

## GitHub Pages üzerinde uygulama

- ZIP içeriğini çıkar ve dosyaları GitHub repository köküne yükle. `index.html` repository kökünde bulunmalıdır.
- Repository Settings → Pages bölümünde `main` branch ve `/(root)` klasörünü yayın kaynağı olarak seç.
- Supabase Authentication → URL Configuration içinde `https://auraultrax.github.io/Beray-Libertag/` adresinin Redirect URLs listesinde olduğunu doğrula.
- Tarayıcı önbelleğini temizle veya gizli pencerede aç.
- Bir oda sahibi hesabıyla `Üyeler > + > kullanıcı ara > Ekle` akışını test et.
- Bir işlem hata verirse hata mesajını ve tarayıcı geliştirici konsolundaki ilk kırmızı hatayı sakla.

## SQL dosyaları

Bu ZIP'e hiçbir `.sql` dosyası eklenmemiştir. Oda sahipliği ve kullanıcı ekleme ile ilgili canlı veritabanı düzenlemesi doğrudan Supabase projesine uygulanmıştır; tekrar çalıştırman gereken bir SQL dosyası bu pakette yoktur.

## Bu paketteki oda ve Plus arayüz iyileştirmeleri

- Oda üst sekmeleri sürekli açık kalır; başlıktaki araçlar gizlenip açılmaz.
- Oda görünüm ayarlarına mesaj ve yazma alanı için yazı tipi seçimi eklendi. Sistem ve klasik yazı tiplerine ek olarak Caveat, Dancing Script, Kalam, Pacifico ve Great Vibes el yazısı seçenekleri bulunur. Tercih cihazda kullanıcı bazında saklanır.
- Açık/koyu tema seçimi tüm masaüstü görünümlerinde tek ON/OFF anahtarıyla değiştirilir: güneş açık temayı, ay koyu temayı gösterir. Mobil görünüm bu ayardan etkilenmez.
- LIBERTAG Plus ayrıcalıkları profil ekranında listelenir. Yönetici hesabına Plus erişimi, doğrulanmış yönetici oturumu açıkken otomatik tanınır.
- Bu arayüz değişiklikleri için SQL dosyası eklenmedi ve Supabase veritabanında değişiklik yapılmadı. Sunucu tarafında Plus için ek yetki/veri düzenlemesi gerekirse ayrıca izin alınmalıdır.
