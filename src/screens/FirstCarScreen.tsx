import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { NumberField } from '../components/NumberField';
import { Body, Button, Card, Chip, Eyebrow, H1, H2, Screen } from '../components/ui';
import { CostInput, costDefaults, money, monthlyCosts, rangeDefaults, RangeInput, rangeKm } from '../lib/costs';
import { useTheme } from '../theme';

const parts = {
  battery: ['ENERJİ DEPOSU', 'Çekiş bataryası', 'kWh kapasiteyi, kW gücü anlatır. Büyük batarya tek başına uzun menzil demek değildir; tüketim de önemlidir.', 'Sağlık raporunu, garanti koşullarını ve gerçek kullanım tüketimini birlikte okuyun.'],
  motor: ['HAREKET', 'Motor ve inverter', 'İnverter, bataryanın enerjisini motorun kullanacağı biçime dönüştürür. Yavaşlarken motor enerji geri kazanımına katkı verebilir.', 'Rejenerasyon mekanik frenlerin yerini tamamen almaz; doluluk ve sıcaklıkla sınırlandırılabilir.'],
  charge: ['ENERJİ GİRİŞİ', 'AC ve DC şarj', 'AC şarjda araç içindeki şarj ünitesi dönüşüm yapar. DC şarjda dönüşüm istasyonda gerçekleşir.', 'Şarj hızı; araç, istasyon, doluluk ve sıcaklık sınırlarına bağlıdır.'],
  low: ['KÜÇÜK AMA ÖNEMLİ', 'Düşük voltaj sistemi', 'Kilitleme, ekranlar ve kontrol sistemleri düşük voltaj beslemesine ihtiyaç duyar. Çekiş bataryasının dolu olması bunların mutlaka çalışacağı anlamına gelmez.', 'Düşük voltaj seviyesi ve takviye yöntemi modele göre değişir. Kılavuz ve yol yardımı esas alınmalıdır.'],
} as const;
const partLabels: Record<keyof typeof parts, string> = { battery: 'Batarya', motor: 'Motor', charge: 'Şarj', low: '12 V' };

const flows = {
  drive: ['Sürüş', 'Batarya → İnverter → Motor → Tekerlek', 'Bataryadaki enerji hareket üretir.'],
  regen: ['Geri kazanım', 'Tekerlek → Motor → İnverter → Batarya', 'Yavaşlama enerjisinin bir kısmı geri kazanılır. Tam dolu veya soğuk bataryada geri kazanım azalabilir.'],
  charge: ['Şarj', 'İstasyon → Şarj sistemi → Batarya', 'AC veya DC yoluyla bataryaya enerji aktarılır. Bu şema temsili enerji yönünü gösterir.'],
} as const;

const checklist = [
  'Aracın kılavuzunu ve şarj sınırını kontrol ettim.',
  'Evde / işte şarj veya yakındaki istasyonları planladım.',
  'Şarj uygulamalarını ve ödeme yöntemini hazırladım.',
  'Uzun yol için yedek istasyon ve varış rezervi belirledim.',
  'Lastik basıncı, kablo ve yol yardım bilgilerini kontrol ettim.',
  'Garanti, bakım geçmişi ve sigorta kapsamını inceledim.',
];
const CHECK_KEY = 'varsevon-first-car-checks';
const COST_KEY = 'varsevon-first-car-cost';

export default function FirstCarScreen() {
  const { p } = useTheme();
  const [c, setC] = useState<CostInput>(costDefaults);
  const [r, setR] = useState<RangeInput>(rangeDefaults);
  const [part, setPart] = useState<keyof typeof parts>('battery');
  const [flow, setFlow] = useState<keyof typeof flows>('drive');
  const [hev, setHev] = useState(false);
  const [checks, setChecks] = useState<number[]>([]);

  useEffect(() => {
    AsyncStorage.multiGet([CHECK_KEY, COST_KEY]).then(([[, ch], [, co]]) => {
      try { const v = JSON.parse(ch ?? '[]'); if (Array.isArray(v)) setChecks(v.map(Number)); } catch {}
      try { const v = JSON.parse(co ?? 'null'); if (v && typeof v === 'object') setC({ ...costDefaults, ...v }); } catch {}
    });
  }, []);
  useEffect(() => { AsyncStorage.setItem(COST_KEY, JSON.stringify(c)).catch(() => {}); }, [c]);

  const toggle = (i: number) => {
    const next = checks.includes(i) ? checks.filter((x) => x !== i) : [...checks, i];
    setChecks(next);
    AsyncStorage.setItem(CHECK_KEY, JSON.stringify(next.map(String))).catch(() => {});
  };

  const cost = useMemo(() => monthlyCosts(c), [c]);
  const range = useMemo(() => rangeKm(r), [r]);
  const set = (k: keyof CostInput) => (n: number) => setC((o) => ({ ...o, [k]: n }));
  const setRange = (k: keyof RangeInput) => (n: number) => setR((o) => ({ ...o, [k]: n }));
  const max = Math.max(cost.ev, cost.petrol, cost.hybrid, cost.diesel, 1);
  const pct = cost.petrol > 0 ? ` · %${(Math.abs(cost.saving) / cost.petrol * 100).toLocaleString('tr-TR', { maximumFractionDigits: 1 })}` : '';
  const [pl, pt, pp, pn] = parts[part];

  return (
    <Screen>
      <Eyebrow>YENİ · İLK ARACIM</Eyebrow>
      <H1>Elektrikliye geçmeden birlikte hesaplayalım.</H1>
      <Body muted>Elektrikli, hibrit ve dizeli karşılaştırın. Kendi kilometrenizle masrafınızı görün.</Body>

      <Card>
        <H2>Ne kadar tasarruf ederim?</H2>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          <NumberField label="Aylık yol (km)" value={c.km} onChange={set('km')} max={100000} />
          <NumberField label="Elektrikli (kWh/100 km)" value={c.ev} onChange={set('ev')} max={100} />
          <NumberField label="Ev elektriği (TL/kWh)" value={c.home} onChange={set('home')} max={1000} />
          <NumberField label="Dışarıda şarj (TL/kWh)" value={c.public} onChange={set('public')} max={1000} />
          <NumberField label="Benzin (TL/litre)" value={c.petrol} onChange={set('petrol')} max={1000} />
          <NumberField label="Motorin (TL/litre)" value={c.diesel} onChange={set('diesel')} max={1000} />
          <NumberField label="Benzinli (L/100 km)" value={c.petrolUse} onChange={set('petrolUse')} max={100} />
          <NumberField label="Tam hibrit (L/100 km)" value={c.hybridUse} onChange={set('hybridUse')} max={100} />
          <NumberField label="Dizel (L/100 km)" value={c.dieselUse} onChange={set('dieselUse')} max={100} />
          <NumberField label="Şarj kaybı (%)" value={c.loss} onChange={set('loss')} max={50} />
        </View>
        <Text style={{ color: p.muted, fontSize: 13, fontWeight: '600', marginTop: 4 }}>Evde şarj payı: %{c.share}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {[0, 25, 50, 80, 100].map((s) => <Chip key={s} label={`%${s}`} active={c.share === s} onPress={() => set('share')(s)} />)}
        </View>
        <View style={{ marginTop: 8, padding: 14, borderRadius: 12, backgroundColor: p.bg, gap: 4 }}>
          <Text style={{ color: p.text, fontSize: 28, fontWeight: '800' }}>{money(Math.abs(cost.saving))}/ay</Text>
          <Text style={{ color: p.muted }}>
            {(cost.saving >= 0 ? 'Benzinliye göre daha az' : 'Benzinliye göre daha fazla') + ' enerji gideri' + pct + ' · Yıllık ' + money(Math.abs(cost.saving) * 12)}
          </Text>
        </View>
        {([['Elektrikli', cost.ev], ['Tam hibrit', cost.hybrid], ['Dizel', cost.diesel], ['Benzinli', cost.petrol]] as const).map(([n, v]) => (
          <View key={n} style={{ gap: 4 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ color: p.text }}>{n}</Text><Text style={{ color: p.text, fontWeight: '700' }}>{money(v)}/ay</Text>
            </View>
            <View style={{ height: 10, borderRadius: 5, backgroundColor: p.border }}>
              <View style={{ height: 10, borderRadius: 5, width: `${(v / max) * 100}%`, backgroundColor: n === 'Elektrikli' ? p.accent : p.muted }} />
            </View>
          </View>
        ))}
        <Body muted style={{ fontSize: 13 }}>Yalnızca enerji gideri karşılaştırılır; bakım, sigorta, vergi ve değer kaybı dahil değildir.</Body>
      </Card>

      <Card>
        <H2>Yolculuk menzili</H2>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          <NumberField label="Kullanılabilir batarya (kWh)" value={r.capacity} onChange={setRange('capacity')} max={300} />
          <NumberField label="Başlangıç şarjı (%)" value={r.start} onChange={setRange('start')} max={100} />
          <NumberField label="Varış rezervi (%)" value={r.reserve} onChange={setRange('reserve')} max={100} />
          <NumberField label="Şehir (kWh/100 km)" value={r.city} onChange={setRange('city')} max={100} />
          <NumberField label="Otoyol (kWh/100 km)" value={r.highway} onChange={setRange('highway')} max={100} />
        </View>
        <Text style={{ color: p.text, fontSize: 20, fontWeight: '800' }}>
          {range ? `Şehir ≈ ${range.city} km · Otoyol ≈ ${range.highway} km` : 'Pozitif kapasite ve tüketim girin; başlangıç şarjı varış rezervinden büyük olmalı.'}
        </Text>
      </Card>

      <Card>
        <Eyebrow>ARACINI TANI</Eyebrow>
        <H2>Etkileşimli sistem şeması</H2>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {(Object.keys(parts) as (keyof typeof parts)[]).map((k) => <Chip key={k} label={partLabels[k]} active={part === k} onPress={() => setPart(k)} />)}
        </View>
        <Eyebrow>{pl}</Eyebrow>
        <Text style={{ color: p.text, fontWeight: '800', fontSize: 18 }}>{pt}</Text>
        <Body>{pp}</Body>
        <Body muted>{pn}</Body>
        <View style={{ height: 1, backgroundColor: p.border, marginVertical: 6 }} />
        <Text style={{ color: p.text, fontWeight: '700' }}>Enerji akışı</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {(Object.keys(flows) as (keyof typeof flows)[]).map((k) => <Chip key={k} label={flows[k][0]} active={flow === k} onPress={() => setFlow(k)} />)}
        </View>
        <Text style={{ color: p.text, fontWeight: '800' }}>{flows[flow][1]}</Text>
        <Body muted>{flows[flow][2]}</Body>
      </Card>

      <Card>
        <H2>Evde şarja hazır mıyım?</H2>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Chip label="Elektrikli / PHEV" active={!hev} onPress={() => setHev(false)} />
          <Chip label="Tam hibrit (HEV)" active={hev} onPress={() => setHev(true)} />
        </View>
        {hev ? (
          <><Text style={{ color: p.text, fontWeight: '800' }}>Tam hibrit için wallbox gerekmez.</Text>
            <Body muted>HEV dışarıdan fişle şarj edilmez. Elektrikli ve şarj edilebilir hibrit (PHEV) ile karıştırmayın.</Body></>
        ) : (
          <><Text style={{ color: p.text, fontWeight: '800' }}>Aracın AC sınırını öğrenin.</Text>
            <Body muted>Aracın AC şarj gücü, tesisat kapasitesi ve cihaz gücü birlikte sınır koyar. 11 kW kabul eden araç, 22 kW cihazda 22 kW alamaz.</Body></>
        )}
      </Card>

      <Card>
        <H2>İlk gün kontrol listesi</H2>
        <Body muted>{checks.length} / {checklist.length} adım tamamlandı</Body>
        {checklist.map((item, i) => {
          const on = checks.includes(i);
          return (
            <Pressable key={i} onPress={() => toggle(i)} accessibilityRole="checkbox" accessibilityState={{ checked: on }}
              style={{ flexDirection: 'row', gap: 12, alignItems: 'center', paddingVertical: 6 }}>
              <View style={{ width: 26, height: 26, borderRadius: 7, borderWidth: 2, borderColor: on ? p.accent : p.border, backgroundColor: on ? p.accent : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
                {on ? <Text style={{ color: p.accentText, fontWeight: '900' }}>✓</Text> : null}
              </View>
              <Text style={{ color: p.text, flex: 1, fontSize: 15, lineHeight: 21 }}>{item}</Text>
            </Pressable>
          );
        })}
        <Button title="Listeyi sıfırla" variant="secondary" onPress={() => { setChecks([]); AsyncStorage.setItem(CHECK_KEY, '[]').catch(() => {}); }} />
      </Card>
    </Screen>
  );
}
