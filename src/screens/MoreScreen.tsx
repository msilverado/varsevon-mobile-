import { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as WebBrowser from 'expo-web-browser';
import Constants from 'expo-constants';
import React from 'react';
import { Linking, Text, View } from 'react-native';
import { Body, Card, Chip, Eyebrow, H2, Screen } from '../components/ui';
import { Lang, languageLabels, useLang } from '../i18n';
import { sitePath } from '../lib/articles';
import type { MoreStackParams } from '../navigation';
import { ThemeName, themeLabels, useTheme } from '../theme';

function Row({ title, sub, onPress }: { title: string; sub: string; onPress: () => void }) {
  const { p } = useTheme();
  return (
    <Card onPress={onPress} style={{ flexDirection: 'row', alignItems: 'center' }}>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ color: p.text, fontWeight: '700', fontSize: 17 }}>{title}</Text>
        <Text style={{ color: p.muted, fontSize: 14 }}>{sub}</Text>
      </View>
      <Text style={{ color: p.muted, fontSize: 22 }}>›</Text>
    </Card>
  );
}

export default function MoreScreen({ navigation }: NativeStackScreenProps<MoreStackParams, 'MoreMain'>) {
  const { theme, setTheme } = useTheme();
  const { t, li, lang, setLang } = useLang();
  return (
    <Screen>
      <Row title={t('Öğrenme laboratuvarı', 'Learning laboratory')}
        sub={t('Sanal 12 V devrede ölç, arızayı gerekçelendir', 'Measure a virtual 12 V circuit and justify the fault')}
        onPress={() => navigation.navigate('Lab')} />
      <Row title={t('Talep anketi', 'Demand survey')}
        sub={t('Önce hangi çözümü geliştirelim? Görüşünü paylaş', 'Which solution should we build first? Share your view')}
        onPress={() => navigation.navigate('Survey')} />

      <Card>
        <H2>Dil / Language</H2>
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          {(Object.keys(languageLabels) as Lang[]).map((l) => <Chip key={l} label={languageLabels[l]} active={lang === l} onPress={() => setLang(l)} />)}
        </View>
        {lang === 'en' ? (
          <Body muted style={{ fontSize: 13 }}>
            Most English articles are summaries of the Turkish originals; each summary links to the full Turkish text.
          </Body>
        ) : null}
      </Card>

      <Card>
        <H2>{t('Görünüm', 'Appearance')}</H2>
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          {(Object.keys(themeLabels) as ThemeName[]).map((k) => <Chip key={k} label={themeLabels[k][li]} active={theme === k} onPress={() => setTheme(k)} />)}
        </View>
      </Card>

      <Card>
        <Eyebrow>{t('VARSEVON HAKKINDA', 'ABOUT VARSEVON')}</Eyebrow>
        <H2>{t('Önce bilgi. Sonra güven.', 'Knowledge first. Then trust.')}</H2>
        <Body muted>{t('Varsevon, otomotiv ve elektrikli araç teknolojilerini anlaşılır ve kaynaklı içeriklerle açıklamak için var.',
          'Varsevon exists to explain automotive and electric vehicle technology through accessible, sourced content.')}</Body>
        <Body><Text style={{ fontWeight: '800' }}>{t('Misyon: ', 'Mission: ')}</Text>
          {t('Otomotiv ve elektrikli araç teknolojilerini güvenilir kaynaklar ve anlaşılır içeriklerle erişilebilir kılmak.',
            'Make automotive and EV technology accessible through reliable sources and clear explanations.')}</Body>
        <Body><Text style={{ fontWeight: '800' }}>{t('Vizyon: ', 'Vision: ')}</Text>
          {t('Bugün yayıncılıkla oluşturduğumuz bilgi birikimini, gelecekte güvenilir bir teknik hizmet işletmesine dönüştürmek.',
            'Build on today’s publishing knowledge to become a trusted technical service business.')}</Body>
        <Body muted style={{ fontSize: 14 }}>{t('Mehmet Ün · Elektrik-Elektronik Mühendisi', 'Mehmet Ün · Electrical and Electronics Engineer')}</Body>
      </Card>

      <Row title={t('Web sitesi', 'Website')} sub="varsevon.com" onPress={() => WebBrowser.openBrowserAsync(sitePath(lang, '/'))} />
      <Row title={t('Gizlilik', 'Privacy')} sub={t('Gizlilik metnini oku', 'Read the privacy notice')}
        onPress={() => WebBrowser.openBrowserAsync(sitePath(lang, '/gizlilik/'))} />
      <Row title={t('İletişim', 'Contact')} sub="iletisim@varsevon.com" onPress={() => Linking.openURL('mailto:iletisim@varsevon.com')} />

      <Body muted style={{ fontSize: 12, textAlign: 'center' }}>
        Varsevon {Constants.expoConfig?.version ?? ''} · {t('Uygulama analiz veya reklam takibi yapmaz.', 'The app does no analytics or ad tracking.')}
      </Body>
    </Screen>
  );
}
