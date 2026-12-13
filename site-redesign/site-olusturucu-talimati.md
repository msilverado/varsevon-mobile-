# Varsevon ana sayfa yeniden tasarımı: site oluşturucu talimatı

Bu metni ChatGPT / OpenAI Sites'a (ya da kullandığınız site oluşturucuya) olduğu gibi yapıştırın. Yanına şu iki dosyayı ekleyin:

- `varsevon-anasayfa.html` (yeni tasarımın çalışan örneği)
- `once-sonra.png` (şu anki site ve yeni tasarım yan yana)

Önce **1. mesajı** gönderin. Sonuç doğruysa **2. mesajla** İngilizce sürümü isteyin.

---

## 1. mesaj: Türkçe ana sayfa

```
Varsevon sitesinin ana sayfasını (/) ekteki varsevon-anasayfa.html tasarımına göre yeniden düzenle. Ekteki once-sonra.png şu anki hali ve hedefi gösteriyor. Amaç: sayfayı sadeleştirmek ve dağınık görüntüyü gidermek.

KORUNACAKLAR (bunları silme, bozma):
- Mevcut tüm sayfalar ve adresleri: /dokumanlar/, /ilk-aracim/, /laboratuvar/, /oyun/, /on-kayit/, /gizlilik/, /gorsel-kaynaklar/, /en/ ve tüm yazı sayfaları.
- Dil seçimi (Türkçe / English), görünüm seçimi (Açık / Koyu / Gece Mavisi) ve bunların çalışan kodu (language.js, theme.js).
- Çerez/gizlilik onayı ve analiz kodu (cookies.js, analytics.js) ve "Gizlilik tercihleri" bağlantısı. Yalnızca görünümü değişecek.
- Talep anketi, form ve API'si (/api/pre-registration). Bu çalışmada anket sayfasına dokunma.
- Yazı listesi verisi: ana sayfadaki yazılar her zaman en güncel yazılardan otomatik gelsin, elle yazılmasın.

YENİ ANA SAYFA DÜZENİ (yukarıdan aşağıya 6 bölüm + alt bilgi):

1) Üst menü (yapışkan, beyaz, ince alt çizgi)
   - Solda logo (varsevon-logo-acik.svg).
   - Sağda 5 bağlantı: Yazılar, İlk aracım, Laboratuvar, Oyun, Hakkında.
   - En sağda küçük bir "TR · Açık ▾" düğmesi; açılınca dil ve görünüm seçenekleri. Mevcut dil/görünüm kodu bu menüye bağlansın.
   - Üstteki "VARSEVON · Elektrikli geleceğe bugünden bakış / Haftada dört buluşma" ince şeridini kaldır.
   - Telefonda: logo + "Menü" düğmesi; menü aşağı açılır ve tüm bağlantılar + Talep anketi + English içerir.

2) Giriş (koyu lacivert zemin)
   - Küçük üst başlık: "OKU · DENE · GEREKÇENİ AÇIKLA" (yeşil).
   - Başlık: "Araç teknolojisini deneyerek anla." ("deneyerek anla." yeşil).
   - Tek cümle: "Binek ve hafif ticari araçlar için kaynaklı bilgi, maliyet hesaplayıcı ve sanal devre deneyimi. Ücretsiz, giriş gerekmez."
   - İki düğme: "Devreyi dene" (yeşil, /laboratuvar/) ve "Yazıları oku" (çerçeveli, /dokumanlar/).
   - Sağda laboratuvar devresi görseli (lab-circuit.svg) bir kart içinde.
   - Altta ince çizgiyle ayrılmış 4 sayı: [toplam yazı sayısı, otomatik] kaynaklı yazı ve rehber · Haftada 4 yeni yazı · 360 açıklamalı soru · Ücretsiz, giriş ve reklam yok.

3) "Ne yapmak istiyorsun?" (açık gri zemin)
   - Üst başlık "SANA UYGUN BAŞLANGIÇ", başlık "Ne yapmak istiyorsun?", alt cümle "Öğrenci, teknisyen, eğitmen ya da araç sahibi: dört araçtan biriyle başla."
   - Aynı boyda 4 kart, tek satırda (masaüstü), her biri tamamen tıklanabilir:
     a. HESAPLA · İlk aracım · "Elektrikli, hibrit ve dizelin aylık giderini kendi kilometrenle karşılaştır; menzilini planla." · Hesaplamaya başla → /ilk-aracim/
     b. DENE · Öğrenme laboratuvarı · "Sanal 12 V devrede ölçüm yap, gizli arızayı bul ve gerekçeni açıkla." · Devreyi dene → /laboratuvar/
     c. OYNA · Aracını tanı · "3 oyun, 360 soru. Her cevaptan sonra kısa bir açıklama; süre sınırı yok." · Oyuna başla → /oyun/
     d. OKU · Yazılar ve rehberler · "[sayı] kaynaklı yazı: şarj, batarya, bakım, güvenlik ve teknik bültenler." · Yazılara göz at → /dokumanlar/
   - Bu bölüm şu anki şu bölümlerin YERİNE geçer: "Hangi beceriyi kazanmak istiyorsun?" (Öğrenciyim / Teknisyenim / Eğitmenim / Araç sahibiyim kartları), "Elektrikliye geçmeden birlikte hesaplayalım", "Aracını tanı. Yolculuğa hazır ol." Bunları kaldır.

4) Yazılar ve rehberler (beyaz zemin)
   - Başlık "Bilginiz bir adım önde olsun."; sağda kategori düğmeleri: Müşteri rehberleri, Teknik bültenler, Güvenlik, Raporlar (her biri /dokumanlar/?kategori=... adresine).
   - Solda büyük kart: en son "Haftanın özeti" yazısı (fotoğraf, başlık, kısa açıklama, tarih).
   - Sağda fotoğrafsız liste: haftalık özet dışındaki en yeni 4 yazı (renkli kategori etiketi, başlık, tarih · okuma süresi).
   - Altta "Tüm [sayı] yazıyı gör →".
   - Bu bölüm şu anki "Bilginiz bir adım önde olsun" ve "Konunuzu seçin" bölümlerinin YERİNE geçer.
   - Aynı fotoğraf sayfada birden fazla kez görünmesin.

5) Yayın takvimi (koyu lacivert zemin)
   - Solda: "YAYIN TAKVİMİ", "Haftada dört buluşma.", "Türkiye saatiyle 10.00 civarında yayında. Hafta içi genel konular, pazar günü haftanın değerlendirmesi." ve "Son haftalık özeti oku" düğmesi.
   - Sağda 4 küçük kutu: Pazartesi, Çarşamba, Cuma (Genel konu), Pazar (Haftanın özeti, yeşil çerçeveli).
   - Bu bölüm şu anki "Hafta biter. Gündem netleşir." ve "Haftada dört buluşma" bölümlerinin YERİNE geçer.

6) Hakkında + anket (açık gri zemin, id="hakkinda")
   - Solda: "VARSEVON HAKKINDA", "Önce bilgi. Sonra güven.", kısa tanıtım paragrafı, 2x2 ilke: Kaynağa dayanırız / Açık anlatırız / Sınırlarımızı belirtiriz / Birlikte gelişiriz (her biri tek kısa cümle), altında küçük not: "İçerikler yapay zekâ desteğiyle birincil kaynaklar üzerinden hazırlanır; servis talimatı değildir. Araç özelinde güncel üretici kılavuzu esas alınmalıdır."
   - Sağda açık yeşil kart: "TALEP ANKETİ · 3–4 DK", "Önce hangi çözümü geliştirelim?", kısa açıklama, "Ankete katıl" düğmesi (/on-kayit/).
   - Misyon/vizyon metinleri ve "Aklınızdaki sorular" (SSS) bölümü ana sayfadan kaldırılsın; Hakkında içeriğine (ayrı sayfa ya da /dokumanlar/ altında bir sayfa) taşınsın.

Alt bilgi (koyu lacivert)
   - Logo (varsevon-logo-footer.svg) — şu an boş beyaz kutu olarak görünüyor, düzelt.
   - Üç sütun: Keşfedin (İlk aracım, Öğrenme laboratuvarı, Aracını tanı · Oyun, Tüm yazılar), Varsevon (Hakkında, Haftanın özeti, Talep anketi, Görsel kaynaklar), İletişim (iletisim@varsevon.com, Gizlilik ve anket, Gizlilik tercihleri).
   - En altta: "© 2026 Varsevon" ve "Kaynağı açık. Anlatımı anlaşılır."

Çerez/gizlilik onayı
   - Ekranın ortasındaki pencere yerine, ekranın altında ortalanmış küçük bir şerit: kısa metin + "Ayrıntılar" bağlantısı + "Yalnızca gerekli" ve "Analize izin ver" düğmeleri. Çalışma mantığı aynı kalsın.

GÖRSEL KURALLAR
- Renkler: lacivert #091D2A, mürekkep #152B40, yeşil #87C840 (açık zeminde yazı için koyu yeşil #4F8A1C), altın #B6945A, zemin #F5F8F9, çizgi #DCE4E8, ikincil yazı #5B6E7E.
- Yazı tipi: Inter. Gövde yazısı en az 16–17 px; küçük etiketler büyük harf, aralıklı, 12–13 px.
- Bölümler arası boşluk masaüstünde yaklaşık 88 px, telefonda 64 px. Tüm bölümler aynı içerik genişliğinde (en fazla 1160 px) ve aynı hizada.
- Kart köşe yuvarlaklığı 18 px, ince çerçeve, üzerine gelince hafif yükselme.
- Telefonda: tüm sütunlar tek sütuna iner; giriş bölümündeki devre görseli gizlenir; 4 araç kartı ikon solda, metin sağda olacak şekilde kompakt satırlara döner; öne çıkan yazının fotoğrafı üstte, metni altta olur.

KABUL KONTROLÜ (bitirince kontrol et):
- Ana sayfada üst menü + 6 bölüm + alt bilgi dışında bölüm kalmadı.
- Dil ve görünüm değiştirme hâlâ çalışıyor; koyu ve gece mavisi temada da yazılar okunuyor.
- Çerez şeridi ilk ekranda başlığı kapatmıyor ve seçim yapılınca kayboluyor.
- Yazı listesi ve sayılar otomatik güncelleniyor.
- Alt bilgideki logo görünüyor.
- Telefonda yatay kaydırma yok.
```

---

## 2. mesaj: İngilizce ana sayfa

```
Aynı düzeni İngilizce ana sayfaya (/en/) da uygula. Metinlerin İngilizce karşılıklarını kullan; bağlantılar /en/ altındaki sayfalara gitsin. Başlıklar:
- Hero: "Understand vehicle tech through practice." · "Try the circuit" / "Read articles"
- "What would you like to do?" · Calculate / Try / Play / Read
- "Stay one step ahead." · "See all [n] articles →"
- "Four updates a week."
- "Knowledge first. Then trust." · Survey card: "Which solution should we build first?" · "Take the survey"
Türkçe sayfadaki korunacaklar ve görsel kurallar aynen geçerli.
```

---

## Sonucu kontrol etmek için

Site oluşturucu değişikliği yaptıktan sonra ana sayfanın masaüstü ve telefon ekran görüntülerini Claude'a gönderin; kabul kontrolündeki maddelere göre birlikte kontrol edelim.
