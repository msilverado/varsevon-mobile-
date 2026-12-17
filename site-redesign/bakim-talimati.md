# Varsevon bakım modu: site oluşturucu talimatı

Bu metni ChatGPT / OpenAI Sites'a yapıştırın ve `bakim.html` dosyasını ekleyin.

ÖNEMLİ: Mobil uygulama yazıları, anketi ve gizlilik sayfasını doğrudan varsevon.com'dan okur. Aşağıdaki adresler bakım sırasında AÇIK kalmalıdır; aksi hâlde uygulama çalışmaz ve Apple incelemesindeki uygulama reddedilebilir.

```
Siteyi geçici bakım moduna al. Ekteki bakim.html sayfasını bakım sayfası olarak kullan.

Bakım sayfası şu adreslerde gösterilsin:
- Ana sayfa: / ve /en/
- /ilk-aracim/, /laboratuvar/, /oyun/ ve bunların /en/ karşılıkları

Şu adresler bakım sırasında NORMAL ÇALIŞMAYA DEVAM ETSİN (bakım sayfasına yönlendirme yapma):
- /dokumanlar/ ve altındaki tüm yazı sayfaları, /en/dokumanlar/ ve altındakiler
- /on-kayit/ ve /en/on-kayit/
- /gizlilik/ ve /en/gizlilik/
- /api/ altındaki tüm adresler (özellikle /api/pre-registration)
- /assets/ altındaki tüm dosyalar (görseller, logolar, CSS, JS)

Kurallar:
- Bakım sayfası HTTP 503 durum koduyla ve "Retry-After: 86400" başlığıyla dönsün; arama motorları siteyi kaldırmasın.
- Bakım sayfasında noindex olsun.
- Mevcut içerik, yazılar, anket yanıtları ve veritabanı SİLİNMESİN; yalnızca görüntüleme geçici olarak değişsin.
- Bakımı tek bir ayarla açıp kapatabileyim. Bakımı kapattığımda site eski hâline dönsün.
- Bitince, bakımdaki ve açık kalan adreslerin listesini bana göster.
```

## Bakımı kapatmak için

```
Bakım modunu kapat. Tüm sayfalar normal hâline dönsün. Bakım sayfası yalnızca dosya olarak kalsın, hiçbir adreste gösterilmesin.
```
