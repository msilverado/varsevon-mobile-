import { useNavigation } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Text, View } from 'react-native';
import { ArticleCard } from '../components/ArticleCard';
import { Body, Button, Card, Eyebrow, H2, Screen } from '../components/ui';
import { useLang } from '../i18n';
import { ArticleSummary, fetchArticles } from '../lib/articles';
import { brand, useTheme } from '../theme';

export default function HomeScreen() {
  const nav = useNavigation<any>();
  const { p } = useTheme();
  const { t, lang } = useLang();
  const [items, setItems] = useState<ArticleSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setItems(null);
    setError(null);
    fetchArticles(lang).then(setItems).catch((e) => setError(String(e.message ?? e)));
  }, [lang]);

  const personas = [
    { title: t('Öğrenciyim', 'Student'), go: 'lab',
      text: t('Akım ve gerilim düşümünü gör. Devreyi değiştir, sonucu karşılaştır; sonra bir arızayı yorumla.', 'Explore current and voltage drops. Change the circuit, compare results, then interpret a fault.'),
      cta: t('Yönlendirmeli öğren', 'Start guided learning') },
    { title: t('Teknisyenim', 'Technician'), go: 'lab',
      text: t('Gizli arıza senaryosunda ölçüm seç. Hipotezini bulgularla destekle ve yeni duruma aktar.', 'Choose measurements in a hidden-fault scenario. Support your hypothesis with evidence and apply it to a new situation.'),
      cta: t('Senaryoyu çöz', 'Solve the scenario') },
    { title: t('Araç sahibiyim', 'Vehicle owner'), go: 'firstcar',
      text: t('Günlük kullanım, enerji maliyeti ve şarj hazırlığı konusunda bilinçli kararlar ver.', 'Make informed decisions about daily use, energy cost and charging readiness.'),
      cta: t('İlk aracım rehberi', 'Open the first EV guide') },
  ];
  const schedule = [
    [t('Pazartesi', 'Monday'), t('Genel konu', 'General topic')],
    [t('Çarşamba', 'Wednesday'), t('Genel konu', 'General topic')],
    [t('Cuma', 'Friday'), t('Genel konu', 'General topic')],
    [t('Pazar', 'Sunday'), t('Haftalık değerlendirme', 'Weekly review')],
  ];

  const openArticle = (a: ArticleSummary) => nav.navigate('ArticlesTab', { screen: 'Article', params: { article: a }, initial: false });
  const weekly = items?.find((a) => a.category === 'haftalik');
  const go = (k: string) => (k === 'lab' ? nav.navigate('MoreTab', { screen: 'Lab', initial: false }) : nav.navigate('FirstCarTab'));
  const accentText = p.name === 'light' ? '#4F8A1C' : p.accent;

  return (
    <Screen>
      <View style={{ backgroundColor: brand.navy, borderRadius: 18, padding: 20, gap: 12 }}>
        <Image source={require('../../assets/brand/logo-footer.png')} style={{ width: 180, height: 40 }} resizeMode="contain" accessibilityLabel="Varsevon" />
        <Text style={{ color: brand.electric, fontWeight: '800', letterSpacing: 1.2, fontSize: 12 }}>
          {t('OKU. DENE. GEREKÇENİ AÇIKLA.', 'READ. TRY. EXPLAIN YOUR REASONING.')}
        </Text>
        <Text style={{ color: '#fff', fontSize: 30, fontWeight: '800', lineHeight: 36 }}>
          {t('Araç teknolojisini', 'Understand vehicle technology')}{'\n'}
          <Text style={{ color: brand.electric }}>{t('deneyerek anla.', 'through practice.')}</Text>
        </Text>
        <Text style={{ color: '#C9D6DD', fontSize: 16, lineHeight: 23 }}>
          {t('Binek ve hafif ticari araçlar için kaynaklı bilgi, süresiz öğrenme ve sanal devre deneyimi.',
            'Sourced knowledge, untimed learning and a virtual circuit for passenger cars and light commercial vehicles.')}
        </Text>
        <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
          <View style={{ flexGrow: 1 }}><Button title={t('Devreyi dene', 'Try the circuit')} onPress={() => go('lab')} /></View>
          <View style={{ flexGrow: 1 }}><Button title={t('Yazılar', 'Articles')} variant="secondary" onPress={() => nav.navigate('ArticlesTab')} /></View>
        </View>
      </View>

      <View style={{ flexDirection: 'row', gap: 10 }}>
        {[['◎', t('Rehberler', 'Guides'), 'rehber'], ['⌁', t('Teknik', 'Technical'), 'teknik'], ['◷', t('Haftalık', 'Weekly'), 'haftalik']].map(([icon, label, cat]) => (
          <Card key={cat} style={{ flex: 1, alignItems: 'center', paddingVertical: 14 }}
            onPress={() => nav.navigate('ArticlesTab', { screen: 'ArticleList', params: { category: cat } })}>
            <Text style={{ fontSize: 22, color: p.text }}>{icon}</Text>
            <Text style={{ color: p.text, fontWeight: '700' }}>{label}</Text>
          </Card>
        ))}
      </View>

      <Eyebrow>{t('SANA UYGUN BAŞLANGIÇ', 'YOUR STARTING POINT')}</Eyebrow>
      <H2>{t('Hangi beceriyi kazanmak istiyorsun?', 'Which skill would you like to develop?')}</H2>
      {personas.map((x) => (
        <Card key={x.title} onPress={() => go(x.go)}>
          <Text style={{ color: p.text, fontWeight: '800', fontSize: 17 }}>{x.title}</Text>
          <Body muted>{x.text}</Body>
          <Text style={{ color: accentText, fontWeight: '700' }}>{x.cta} →</Text>
        </Card>
      ))}

      <Card onPress={() => nav.navigate('GameTab')} style={{ backgroundColor: brand.ink, borderColor: brand.ink }}>
        <Text style={{ color: brand.electric, fontWeight: '800', fontSize: 12, letterSpacing: 1.2 }}>{t('3 OYUN · 360 SORU', '3 GAMES · 360 QUESTIONS')}</Text>
        <Text style={{ color: '#fff', fontWeight: '800', fontSize: 20 }}>{t('Aracını tanı. Yolculuğa hazır ol.', 'Know your EV. Get ready for the road.')}</Text>
        <Text style={{ color: '#C9D6DD', fontSize: 15, lineHeight: 21 }}>
          {t('Elektrikli Yolculuk, Doğru mu Yanlış mı ve Enerji Hesabı.', 'Electric Journey, True or False? and Energy Challenge.')}
        </Text>
      </Card>

      <Eyebrow>{t('EDİTÖRÜN SEÇİMİ', 'EDITOR’S PICKS')}</Eyebrow>
      <H2>{t('Bilginiz bir adım önde olsun.', 'Stay one step ahead.')}</H2>
      {error ? <Body muted>{t('Yazılar şu an yüklenemedi. İnternet bağlantınızı kontrol edin.', 'Articles could not be loaded. Check your internet connection.')}</Body> : null}
      {!items && !error ? <ActivityIndicator color={p.accent} /> : null}
      {items?.filter((a) => a.category !== 'haftalik').slice(0, 4).map((a) => (
        <ArticleCard key={a.slug} a={a} onPress={() => openArticle(a)} />
      ))}
      {items ? <Button title={t(`Tüm ${items.length} yazıyı incele`, `Browse all ${items.length} articles`)} variant="secondary" onPress={() => nav.navigate('ArticlesTab')} /> : null}

      {weekly ? (
        <>
          <Eyebrow>{t('PAZAR DOSYASI', 'THE SUNDAY EDITION')}</Eyebrow>
          <H2>{t('Hafta biter. Gündem netleşir.', 'The week ends. The picture gets clearer.')}</H2>
          <ArticleCard a={weekly} compact onPress={() => openArticle(weekly)} />
        </>
      ) : null}

      <Card>
        <Eyebrow>{t('VARSEVON YAYIN TAKVİMİ', 'VARSEVON PUBLICATION SCHEDULE')}</Eyebrow>
        <H2>{t('Haftada dört buluşma', 'Four updates a week')}</H2>
        <Body muted>{t('Türkiye saatiyle 10.00 civarında.', 'Around 10:00 Türkiye time.')}</Body>
        {schedule.map(([d, s]) => (
          <View key={d} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 }}>
            <Text style={{ color: p.text, fontWeight: '700' }}>{d}</Text>
            <Text style={{ color: p.muted }}>{s} · {t('1 yazı', '1 article')}</Text>
          </View>
        ))}
      </Card>

      <Card>
        <H2>{t('Varsevon’un geleceğinde yerinizi alın.', 'Be part of Varsevon’s future.')}</H2>
        <Body muted>{t('Eğitim, yazılım aracı veya servis: önce hangi çözümü geliştirelim? İhtiyacınızı kısa anketle paylaşın.',
          'Education, software tool or service: which solution should we develop first? Share your needs in a short survey.')}</Body>
        <Button title={t('Ankete katıl', 'Take the survey')} onPress={() => nav.navigate('MoreTab', { screen: 'Survey', initial: false })} />
      </Card>

      <Body muted style={{ fontSize: 13 }}>
        {t('İçerikler yapay zekâ desteğiyle birincil kaynaklar üzerinden hazırlanır; bağımsız uzman onaylı servis talimatı değildir. Araç özelinde güncel üretici kılavuzu ve yetkin teknik değerlendirme esas alınmalıdır.',
          'Content is prepared with AI assistance using primary sources; it is not independently expert-approved service instruction. Follow the current manufacturer manual and qualified technical assessment for your vehicle.')}
      </Body>
    </Screen>
  );
}
