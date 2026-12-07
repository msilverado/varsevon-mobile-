import { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as WebBrowser from 'expo-web-browser';
import Constants from 'expo-constants';
import React from 'react';
import { Linking, Text, View } from 'react-native';
import { Body, Card, Chip, Eyebrow, H2, Screen } from '../components/ui';
import { SITE } from '../lib/articles';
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
  const { p, theme, setTheme } = useTheme();
  return (
    <Screen>
      <Row title="Öğrenme laboratuvarı" sub="Sanal 12 V devrede ölç, arızayı gerekçelendir" onPress={() => navigation.navigate('Lab')} />
      <Row title="Talep anketi" sub="Önce hangi çözümü geliştirelim? Görüşünü paylaş" onPress={() => navigation.navigate('Survey')} />

      <Card>
        <H2>Görünüm</H2>
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          {(Object.keys(themeLabels) as ThemeName[]).map((t) => <Chip key={t} label={themeLabels[t]} active={theme === t} onPress={() => setTheme(t)} />)}
        </View>
      </Card>

      <Card>
        <Eyebrow>VARSEVON HAKKINDA</Eyebrow>
        <H2>Önce bilgi. Sonra güven.</H2>
        <Body muted>Varsevon, otomotiv ve elektrikli araç teknolojilerini anlaşılır ve kaynaklı içeriklerle açıklamak için var.</Body>
        <Body><Text style={{ fontWeight: '800' }}>Misyon: </Text>Otomotiv ve elektrikli araç teknolojilerini güvenilir kaynaklar ve anlaşılır içeriklerle erişilebilir kılmak.</Body>
        <Body><Text style={{ fontWeight: '800' }}>Vizyon: </Text>Bugün yayıncılıkla oluşturduğumuz bilgi birikimini, gelecekte güvenilir bir teknik hizmet işletmesine dönüştürmek.</Body>
        <Body muted style={{ fontSize: 14 }}>Mehmet Ün · Elektrik-Elektronik Mühendisi</Body>
      </Card>

      <Row title="Web sitesi" sub="varsevon.com" onPress={() => WebBrowser.openBrowserAsync(SITE)} />
      <Row title="Gizlilik" sub="Gizlilik metnini oku" onPress={() => WebBrowser.openBrowserAsync(`${SITE}/gizlilik/`)} />
      <Row title="İletişim" sub="iletisim@varsevon.com" onPress={() => Linking.openURL('mailto:iletisim@varsevon.com')} />

      <Body muted style={{ fontSize: 12, textAlign: 'center' }}>
        Varsevon {Constants.expoConfig?.version ?? ''} · Uygulama analiz veya reklam takibi yapmaz.
      </Body>
    </Screen>
  );
}
