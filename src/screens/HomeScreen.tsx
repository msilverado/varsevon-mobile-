import { useNavigation } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Text, View } from 'react-native';
import { ArticleCard } from '../components/ArticleCard';
import { Body, Button, Card, Eyebrow, H1, H2, Screen } from '../components/ui';
import { ArticleSummary, fetchArticles } from '../lib/articles';
import { brand, useTheme } from '../theme';

const personas = [
  { title: 'Öğrenciyim', text: 'Akım ve gerilim düşümünü gör. Devreyi değiştir, sonucu karşılaştır; sonra bir arızayı yorumla.', cta: 'Yönlendirmeli öğren', go: 'lab' },
  { title: 'Teknisyenim', text: 'Gizli arıza senaryosunda ölçüm seç. Hipotezini bulgularla destekle ve yeni duruma aktar.', cta: 'Senaryoyu çöz', go: 'lab' },
  { title: 'Araç sahibiyim', text: 'Günlük kullanım, enerji maliyeti ve şarj hazırlığı konusunda bilinçli kararlar ver.', cta: 'İlk aracım rehberi', go: 'firstcar' },
] as const;

const schedule = [['Pazartesi', 'Genel konu'], ['Çarşamba', 'Genel konu'], ['Cuma', 'Genel konu'], ['Pazar', 'Haftalık değerlendirme']];

export default function HomeScreen() {
  const nav = useNavigation<any>();
  const { p } = useTheme();
  const [items, setItems] = useState<ArticleSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchArticles().then(setItems).catch((e) => setError(String(e.message ?? e)));
  }, []);

  const openArticle = (a: ArticleSummary) => nav.navigate('ArticlesTab', { screen: 'Article', params: { article: a }, initial: false });
  const weekly = items?.find((a) => a.category === 'haftalik');
  const go = (k: string) => (k === 'lab' ? nav.navigate('MoreTab', { screen: 'Lab', initial: false }) : nav.navigate('FirstCarTab'));

  return (
    <Screen>
      <View style={{ backgroundColor: brand.navy, borderRadius: 18, padding: 20, gap: 12 }}>
        <Image source={require('../../assets/brand/logo-footer.png')} style={{ width: 180, height: 40 }} resizeMode="contain" accessibilityLabel="Varsevon" />
        <Text style={{ color: brand.electric, fontWeight: '800', letterSpacing: 1.2, fontSize: 12 }}>OKU. DENE. GEREKÇENİ AÇIKLA.</Text>
        <Text style={{ color: '#fff', fontSize: 30, fontWeight: '800', lineHeight: 36 }}>
          Araç teknolojisini{'\n'}<Text style={{ color: brand.electric }}>deneyerek anla.</Text>
        </Text>
        <Text style={{ color: '#C9D6DD', fontSize: 16, lineHeight: 23 }}>
          Binek ve hafif ticari araçlar için kaynaklı bilgi, süresiz öğrenme ve sanal devre deneyimi.
        </Text>
        <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
          <View style={{ flexGrow: 1 }}><Button title="Devreyi dene" onPress={() => go('lab')} /></View>
          <View style={{ flexGrow: 1 }}><Button title="Yazılar" variant="secondary" onPress={() => nav.navigate('ArticlesTab')} /></View>
        </View>
      </View>

      <View style={{ flexDirection: 'row', gap: 10 }}>
        {[['◎', 'Rehberler', 'rehber'], ['⌁', 'Teknik', 'teknik'], ['◷', 'Haftalık', 'haftalik']].map(([icon, label, cat]) => (
          <Card key={cat} style={{ flex: 1, alignItems: 'center', paddingVertical: 14 }}
            onPress={() => nav.navigate('ArticlesTab', { screen: 'ArticleList', params: { category: cat } })}>
            <Text style={{ fontSize: 22, color: p.text }}>{icon}</Text>
            <Text style={{ color: p.text, fontWeight: '700' }}>{label}</Text>
          </Card>
        ))}
      </View>

      <Eyebrow>SANA UYGUN BAŞLANGIÇ</Eyebrow>
      <H2>Hangi beceriyi kazanmak istiyorsun?</H2>
      {personas.map((x) => (
        <Card key={x.title} onPress={() => go(x.go)}>
          <Text style={{ color: p.text, fontWeight: '800', fontSize: 17 }}>{x.title}</Text>
          <Body muted>{x.text}</Body>
          <Text style={{ color: p.name === 'light' ? '#4F8A1C' : p.accent, fontWeight: '700' }}>{x.cta} →</Text>
        </Card>
      ))}

      <Card onPress={() => nav.navigate('GameTab')} style={{ backgroundColor: brand.ink, borderColor: brand.ink }}>
        <Text style={{ color: brand.electric, fontWeight: '800', fontSize: 12, letterSpacing: 1.2 }}>3 OYUN · 360 SORU</Text>
        <Text style={{ color: '#fff', fontWeight: '800', fontSize: 20 }}>Aracını tanı. Yolculuğa hazır ol.</Text>
        <Text style={{ color: '#C9D6DD', fontSize: 15, lineHeight: 21 }}>Elektrikli Yolculuk, Doğru mu Yanlış mı ve Enerji Hesabı.</Text>
      </Card>

      <Eyebrow>EDİTÖRÜN SEÇİMİ</Eyebrow>
      <H2>Bilginiz bir adım önde olsun.</H2>
      {error ? <Body muted>Yazılar şu an yüklenemedi. İnternet bağlantınızı kontrol edin.</Body> : null}
      {!items && !error ? <ActivityIndicator color={p.accent} /> : null}
      {items?.filter((a) => a.category !== 'haftalik').slice(0, 4).map((a) => (
        <ArticleCard key={a.slug} a={a} onPress={() => openArticle(a)} />
      ))}
      {items ? <Button title={`Tüm ${items.length} yazıyı incele`} variant="secondary" onPress={() => nav.navigate('ArticlesTab')} /> : null}

      {weekly ? (
        <>
          <Eyebrow>PAZAR DOSYASI</Eyebrow>
          <H2>Hafta biter. Gündem netleşir.</H2>
          <ArticleCard a={weekly} compact onPress={() => openArticle(weekly)} />
        </>
      ) : null}

      <Card>
        <Eyebrow>VARSEVON YAYIN TAKVİMİ</Eyebrow>
        <H2>Haftada dört buluşma</H2>
        <Body muted>Türkiye saatiyle 10.00 civarında.</Body>
        {schedule.map(([d, t]) => (
          <View key={d} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 }}>
            <Text style={{ color: p.text, fontWeight: '700' }}>{d}</Text>
            <Text style={{ color: p.muted }}>{t} · 1 yazı</Text>
          </View>
        ))}
      </Card>

      <Card>
        <H2>Varsevon’un geleceğinde yerinizi alın.</H2>
        <Body muted>Eğitim, yazılım aracı veya servis: önce hangi çözümü geliştirelim? İhtiyacınızı kısa anketle paylaşın.</Body>
        <Button title="Ankete katıl" onPress={() => nav.navigate('MoreTab', { screen: 'Survey', initial: false })} />
      </Card>

      <Body muted style={{ fontSize: 13 }}>
        İçerikler yapay zekâ desteğiyle birincil kaynaklar üzerinden hazırlanır; bağımsız uzman onaylı servis talimatı değildir.
        Araç özelinde güncel üretici kılavuzu ve yetkin teknik değerlendirme esas alınmalıdır.
      </Body>
    </Screen>
  );
}
