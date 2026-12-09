# Varsevon Mobil (Android + iOS) — MVP

[varsevon.com](https://varsevon.com/) için tek kod tabanlı mobil uygulama. Expo (React Native, SDK 58) + TypeScript.

## MVP kapsamı

| Sekme | İçerik | Kaynak |
|---|---|---|
| **Ana sayfa** | Hero, hızlı kategori kısayolları, persona kartları, editörün seçimi, haftanın özeti, yayın takvimi, anket çağrısı | Site ana sayfası |
| **Yazılar** | 64 yazının listesi, kategori filtresi (5 kategori), arama, çekerek yenileme, yazı okuyucu (kaynaklar dahil), paylaş | `/dokumanlar/` canlı okunur |
| **İlk aracım** | Aylık/yıllık enerji maliyeti hesabı (EV / hibrit / dizel / benzin), menzil hesabı, etkileşimli sistem şeması, enerji akışı, evde şarj rehberi, kalıcı kontrol listesi | `first-car.js` mantığı birebir |
| **Oyun** | 3 oyun (Elektrikli Yolculuk, Doğru mu Yanlış mı, Enerji Hesabı), 360 soru, 10 soruluk turlar, isteğe bağlı 5 sn hızlı oyun, puan/seri, görülen soruları hatırlama | `ev-questions.js`, `ev-game-core.js` |
| **Daha fazla** | Öğrenme laboratuvarı (12 V seri devre, rol seçimi, keşif, gizli arıza senaryosu, aktarım sorusu, rapor paylaşımı), Talep anketi (yerel form, toplanan veriler kartıyla), Görünüm (Açık / Koyu / Gece Mavisi), Hakkında, Gizlilik, İletişim | `lab-core.js`, `/api/pre-registration` |

Tüm veriler cihazda tutulur (AsyncStorage); uygulama analiz/reklam takibi yapmaz.

## Dil desteği (Türkçe / English)

- İlk açılışta cihaz dili Türkçe ise Türkçe, değilse İngilizce seçilir. **Daha fazla → Dil / Language** bölümünden değiştirilir ve seçim hatırlanır.
- Metinler kullanıldıkları yerde `t('Türkçe', 'English')` biçiminde durur (`src/i18n.tsx`). Sitedeki `t(tr, en)` kalıbıyla aynıdır.
- İngilizce yazılar sitenin `/en/dokumanlar/` sayfasından gelir. Bunların çoğu Türkçe yazının **özetidir**; özetteki "Türkçe tam metni oku" bağlantısı Türkçe yazıyı uygulama içinde açar.
- Oyun soruları zaten iki dillidir; talep anketi uygulamanın kendi ekranıdır ve iki dillidir; yanıtlar sitedeki formla aynı API'ye (`/api/pre-registration`) aynı değerlerle gönderilir. Gönderim başarısız olursa "Web formunu aç" ile `/on-kayit/` sayfasına geçilir.

## Çalıştırma

```bash
npm install
npx expo start          # QR kodu Expo Go ile tara (Android/iOS)
```

> Not: Yazı okuyucu `react-native-webview` kullanır; Expo Go'da çalışır. Web önizlemesinde (`--web`) yazı detayı çalışmaz.

## Mağaza derlemeleri (EAS)

Mac veya Android Studio gerekmez; derleme Expo bulutunda yapılır.

```bash
npm i -g eas-cli
eas login                                   # ücretsiz Expo hesabı
eas init                                    # projeyi hesaba bağlar (projectId ekler)
eas build -p android --profile preview      # test için yüklenebilir APK
eas build -p android --profile production   # Google Play için AAB
eas build -p ios --profile production       # App Store / TestFlight (Apple Developer hesabı gerekir)
eas submit -p android                       # Play Console'a gönder
eas submit -p ios                           # App Store Connect / TestFlight'a gönder
```

Gerekli hesaplar: Google Play Console (tek seferlik 25 $), Apple Developer Program (yıllık 99 $).
Paket kimlikleri: `com.varsevon.app` (Android ve iOS) — `app.json` içinden değiştirilebilir.

## Klasör yapısı

```
App.tsx                 Sekme + yığın navigasyonu
src/theme.tsx           Varsevon renkleri, 3 tema, kalıcı tema seçimi
src/i18n.tsx            Dil seçimi (TR/EN), t() yardımcısı
src/lib/articles.ts     Yazı listesi/detay okuyucu (siteden HTML ayrıştırma)
src/lib/costs.ts        İlk aracım hesapları
src/lib/gameCore.ts     Oyun karıştırma/çekme
src/lib/labCore.ts      Devre çözücü ve kanıt kontrolü
src/data/questions.ts   360 soruluk havuz
src/screens/*           Ekranlar
```

## Sonraki geliştirmeler (MVP sonrası)

- Sitede JSON uç noktası (`/api/articles`) → HTML ayrıştırma yerine kararlı API
- Yeni yazı bildirimleri (Pzt/Çar/Cum/Pzr yayın takvimi) — `expo-notifications`
- Çevrimdışı okuma için yazı önbelleği, yer imleri
- Laboratuvarda SVG devre çizimi ve ek senaryolar
