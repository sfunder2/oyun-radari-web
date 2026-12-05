# Radar — 50 öneri takip listesi

Bu liste son 50 öneriyi izler. Kodlandı = ilgili geliştirme kaynakta var, canlı tarayıcı doğrulaması anlamına gelmez. Kısmi = yalnızca belirtilen kapsam. Açık = bu PR ile tamamlanmadı; eski modüller ayrıca incelenmeli.

| No | Öneri | Durum |
|---|---|---|
| 1 | Kapak rengi teması | Kısmi: mevcut kart vurgu rengi |
| 2 | Kişisel oyun rafları | Kısmi: katalog fırsat rafı ve koleksiyon rafı |
| 3 | Haftanın oyunları dergisi | Açık |
| 4 | Finans terminali fiyat şeridi | Kısmi: kayıt bazlı terminal, canlı şerit yok |
| 5 | Hızlı bilgi penceresi | Açık |
| 6 | Özel renk temaları | Açık |
| 7 | Steam Deck düzeni | Açık |
| 8 | TV ve kumanda modu | Açık |
| 9 | Dinamik günün fırsatı | Kodlandı: mevcut katalog vitrini |
| 10 | Sanal koleksiyon rafı | Kodlandı: ilk 24 oyun için isteğe bağlı fiyat/görsel sorgusu |
| 11 | Seri zaman çizelgesi | Açık |
| 12 | Ülke fiyat ısı haritası | Açık |
| 13 | Fiyat grafiği indirim işaretleri | Açık |
| 14 | Kişisel eşleşme göstergesi | Kısmi: mevcut akış ve eşleşme gerekçeleri |
| 15 | Koleksiyon başarı rozetleri | Açık |
| 16 | Tür bazlı tasarım | Kısmi: mevcut tür kartları |
| 17 | Sağ/sol el modu | Açık |
| 18 | Kart boyutu seçimi | Açık |
| 19 | Gazete manşeti fırsatları | Açık |
| 20 | Oyuncu kimlik kartı | Açık |
| 21 | İndirim sıklığı | Kısmi: gözlenen düşüş başlangıcı, doğrulanmış kampanya değil |
| 22 | Ortalama indirim aralığı | Kısmi: yeterli kayıtta gözlenen düşüş aralığı |
| 23 | Yapay indirim incelemesi | Kısmi: referans fiyat uyarısı, ihlal kanıtı değil |
| 24 | Fiyat-performans ligleri | Açık |
| 25 | Haftalık oyun programı | Kodlandı: kullanıcı kalan süre girer |
| 26 | Yarım bırakılan oyunlar | Kısmi: duraklatıldı filtresi |
| 27 | Oynanmayan oyun harcaması | Kodlandı: açıkça işaretlenen oyunların kayıtlı maliyeti |
| 28 | Aylık harcama hedefi | Kodlandı: cihazda kayıt ve limit göstergesi |
| 29 | Koleksiyon tahmini süre | Kısmi: eşleşen oyunların süre toplamı ve kapsamı |
| 30 | İstek listesi bütçe önceliği | Açık |
| 31 | Abonelikten çıkacak oyun uyarısı | Açık: güvenilir katalog ve son tarih kaynağı gerekli |
| 32 | Ses/altyazı/arayüz dili | Açık: ayrı veri alanları gerekli |
| 33 | Oyun içi alım/DLC maliyeti | Kısmi: mevcut DLC toplamı |
| 34 | Çevrimdışı oyun filtresi | Açık: doğrulanmış özellik verisi gerekli |
| 35 | Aile/çocuk asistanı | Açık: mevcut aile modülü ile kapsam doğrulanmalı |
| 36 | Yayımlanabilir listeler | Kısmi: mevcut paylaşım bağlantısı; herkese açık profil yok |
| 37 | Arkadaş oyun gecesi | Açık: mevcut parti modülü ile kapsam doğrulanmalı |
| 38 | Topluluk favorisi | Açık |
| 39 | Öneri yarışması | Açık |
| 40 | Kullanıcı incelemesi | Açık |
| 41 | Küratör takibi | Açık |
| 42 | Ortak sahip olunan kütüphane | Açık: hesap/izin ve paylaşım kapsamı gerekli |
| 43 | Oyun bitirme kulübü | Açık |
| 44 | Spoiler korumalı tartışma | Açık |
| 45 | İnceleme faydalılık oyu | Açık |
| 46 | Yönetici fiyat hata merkezi | Kısmi: referans fiyat uyarısı; yönetici merkezi yok |
| 47 | Kırık mağaza bağlantısı denetimi | Açık |
| 48 | Eksik medya raporu | Açık |
| 49 | Geri dönüş sistemi | Açık: mevcut Git geçmişi otomatik rollback değildir |
| 50 | Kaynak/yayın eşitlemesi | Açık: live/site aynası ve manifest/origins doğrulanmalı |

## Ek teslimatlar
- Sürüm fiyat kıyaslama: isim eşleşmesi, içerik garantisi değil.
- Koleksiyon toplamları: katalog yeniden edinme tahmini, yeniden satış değeri değil.
- Birleşik test komutu ve PR iş akışı. İş akışı sonucu GitHub üzerinde kontrol edilmeli.

## Merge öncesi
- Radar regression iş akışı sonucunu kontrol et.
- Canlı tarayıcıda mobil/masaüstü, Sade/OLED, yerel kayıt ve API hatalarını dene.
- Kaynak depoyu eşitlemeden yayın paketini yeniden derleme.
- Sosyal özellikler için kimlik, erişim kontrolü, moderasyon, kötüye kullanım önleme ve veri modeli tasarımı gerekir. Bu PR veritabanını değiştirmez.
