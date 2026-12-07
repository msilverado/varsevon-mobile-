import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { NumberField } from '../components/NumberField';
import { Body, Button, Card, Chip, Eyebrow, H1, H2, Screen } from '../components/ui';
import { useLang } from '../i18n';
import { CostInput, costDefaults, money, monthlyCosts, rangeDefaults, RangeInput, rangeKm } from '../lib/costs';
import { useTheme } from '../theme';

type Pair = [string, string];

// [etiket, başlık, açıklama, not] — her biri [Türkçe, English]
const parts: Record<'battery' | 'motor' | 'charge' | 'low', { label: Pair; eyebrow: Pair; title: Pair; text: Pair; note: Pair }> = {
  battery: {
    label: ['Batarya', 'Battery'], eyebrow: ['ENERJİ DEPOSU', 'ENERGY STORAGE'], title: ['Çekiş bataryası', 'Traction battery'],
    text: ['kWh kapasiteyi, kW gücü anlatır. Büyük batarya tek başına uzun menzil demek değildir; tüketim de önemlidir.',
      'kWh describes capacity; kW describes power. A bigger battery does not guarantee longer range: consumption matters too.'],
    note: ['Sağlık raporunu, garanti koşullarını ve gerçek kullanım tüketimini birlikte okuyun.',
      'Read the health report, warranty terms and real-world consumption together.'],
  },
  motor: {
    label: ['Motor', 'Motor'], eyebrow: ['HAREKET', 'MOTION'], title: ['Motor ve inverter', 'Motor and inverter'],
    text: ['İnverter, bataryanın enerjisini motorun kullanacağı biçime dönüştürür. Yavaşlarken motor enerji geri kazanımına katkı verebilir.',
      'The inverter converts battery energy into a form the motor can use. When slowing down, the motor can help recover energy.'],
    note: ['Rejenerasyon mekanik frenlerin yerini tamamen almaz; doluluk ve sıcaklıkla sınırlandırılabilir.',
      'Regeneration does not fully replace the friction brakes; it can be limited by state of charge and temperature.'],
  },
  charge: {
    label: ['Şarj', 'Charging'], eyebrow: ['ENERJİ GİRİŞİ', 'ENERGY INPUT'], title: ['AC ve DC şarj', 'AC and DC charging'],
    text: ['AC şarjda araç içindeki şarj ünitesi dönüşüm yapar. DC şarjda dönüşüm istasyonda gerçekleşir.',
      'With AC charging, the on-board charger converts the power. With DC charging, conversion happens in the station.'],
    note: ['Şarj hızı; araç, istasyon, doluluk ve sıcaklık sınırlarına bağlıdır.',
      'Charging speed depends on vehicle, station, state of charge and temperature limits.'],
  },
  low: {
    label: ['12 V', '12 V'], eyebrow: ['KÜÇÜK AMA ÖNEMLİ', 'SMALL BUT IMPORTANT'], title: ['Düşük voltaj sistemi', 'Low-voltage system'],
    text: ['Kilitleme, ekranlar ve kontrol sistemleri düşük voltaj beslemesine ihtiyaç duyar. Çekiş bataryasının dolu olması bunların mutlaka çalışacağı anlamına gelmez.',
      'Locks, screens and control systems need a low-voltage supply. A full traction battery does not guarantee that these will work.'],
    note: ['Düşük voltaj seviyesi ve takviye yöntemi modele göre değişir. Kılavuz ve yol yardımı esas alınmalıdır.',
      'Low-voltage level and jump-start method vary by model. Follow the manual and roadside assistance.'],
  },
};

const flows: Record<'drive' | 'regen' | 'charge', { label: Pair; path: Pair; text: Pair }> = {
  drive: { label: ['Sürüş', 'Accelerating'], path: ['Batarya → İnverter → Motor → Tekerlek', 'Battery → Inverter → Motor → Wheels'],
    text: ['Bataryadaki enerji hareket üretir.', 'Energy from the battery produces motion.'] },
  regen: { label: ['Geri kazanım', 'Slowing down'], path: ['Tekerlek → Motor → İnverter → Batarya', 'Wheels → Motor → Inverter → Battery'],
    text: ['Yavaşlama enerjisinin bir kısmı geri kazanılır. Tam dolu veya soğuk bataryada geri kazanım azalabilir.',
      'Part of the energy from slowing down is recovered. Recovery may be reduced when the battery is full or cold.'] },
  charge: { label: ['Şarj', 'Charging'], path: ['İstasyon → Şarj sistemi → Batarya', 'Station → Charging system → Battery'],
    text: ['AC veya DC yoluyla bataryaya enerji aktarılır. Bu şema temsili enerji yönünü gösterir.',
      'Energy is transferred to the battery via AC or DC. This diagram shows an illustrative direction of energy flow.'] },
};

const checklist: Pair[] = [
  ['Aracın kılavuzunu ve şarj sınırını kontrol ettim.', 'I have checked the owner’s manual and charging limit.'],
  ['Evde / işte şarj veya yakındaki istasyonları planladım.', 'I have planned home/work charging or nearby stations.'],
  ['Şarj uygulamalarını ve ödeme yöntemini hazırladım.', 'I have set up charging apps and a payment method.'],
  ['Uzun yol için yedek istasyon ve varış rezervi belirledim.', 'I have chosen a backup station and arrival reserve for long trips.'],
  ['Lastik basıncı, kablo ve yol yardım bilgilerini kontrol ettim.', 'I have checked tyre pressure, cables and roadside assistance details.'],
  ['Garanti, bakım geçmişi ve sigorta kapsamını inceledim.', 'I have reviewed warranty, service history and insurance cover.'],
];
const CHECK_KEY = 'varsevon-first-car-checks';
const COST_KEY = 'varsevon-first-car-cost';

export default function FirstCarScreen() {
  const { p } = useTheme();
  const { t, li, locale } = useLang();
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
  const rate = cost.petrol > 0 ? (Math.abs(cost.saving) / cost.petrol * 100).toLocaleString(locale, { maximumFractionDigits: 1 }) : null;
  const m = (n: number) => money(n, locale);
  const perMonth = t('/ay', '/month');
  const pt = parts[part];
  const fl = flows[flow];

  return (
    <Screen>
      <Eyebrow>{t('YENİ · İLK ARACIM', 'NEW · MY FIRST EV')}</Eyebrow>
      <H1>{t('Elektrikliye geçmeden birlikte hesaplayalım.', 'Before going electric, let’s do the maths.')}</H1>
      <Body muted>{t('Elektrikli, hibrit ve dizeli karşılaştırın. Kendi kilometrenizle masrafınızı görün.',
        'Compare electric, hybrid and diesel cars. Estimate costs using your own mileage.')}</Body>

      <Card>
        <H2>{t('Ne kadar tasarruf ederim?', 'How much could I save?')}</H2>
        <Body muted style={{ fontSize: 13 }}>{t('Başlangıç değerleri örnektir, güncel fiyat değildir.', 'Starting values are examples, not current prices.')}</Body>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          <NumberField label={t('Aylık yol (km)', 'Monthly distance (km)')} value={c.km} onChange={set('km')} max={100000} />
          <NumberField label={t('Elektrikli (kWh/100 km)', 'EV (kWh/100 km)')} value={c.ev} onChange={set('ev')} max={100} />
          <NumberField label={t('Ev elektriği (TL/kWh)', 'Home electricity (TRY/kWh)')} value={c.home} onChange={set('home')} max={1000} />
          <NumberField label={t('Dışarıda şarj (TL/kWh)', 'Public charging (TRY/kWh)')} value={c.public} onChange={set('public')} max={1000} />
          <NumberField label={t('Benzin (TL/litre)', 'Petrol (TRY/litre)')} value={c.petrol} onChange={set('petrol')} max={1000} />
          <NumberField label={t('Motorin (TL/litre)', 'Diesel (TRY/litre)')} value={c.diesel} onChange={set('diesel')} max={1000} />
          <NumberField label={t('Benzinli (L/100 km)', 'Petrol car (L/100 km)')} value={c.petrolUse} onChange={set('petrolUse')} max={100} />
          <NumberField label={t('Tam hibrit (L/100 km)', 'Full hybrid (L/100 km)')} value={c.hybridUse} onChange={set('hybridUse')} max={100} />
          <NumberField label={t('Dizel (L/100 km)', 'Diesel car (L/100 km)')} value={c.dieselUse} onChange={set('dieselUse')} max={100} />
          <NumberField label={t('Şarj kaybı (%)', 'Charging loss (%)')} value={c.loss} onChange={set('loss')} max={50} />
        </View>
        <Text style={{ color: p.muted, fontSize: 13, fontWeight: '600', marginTop: 4 }}>
          {t(`Evde şarj payı: %${c.share}`, `Home charging share: ${c.share}%`)}
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {[0, 25, 50, 80, 100].map((s) => <Chip key={s} label={t(`%${s}`, `${s}%`)} active={c.share === s} onPress={() => set('share')(s)} />)}
        </View>
        <View style={{ marginTop: 8, padding: 14, borderRadius: 12, backgroundColor: p.bg, gap: 4 }}>
          <Text style={{ color: p.text, fontSize: 28, fontWeight: '800' }}>{m(Math.abs(cost.saving))}{perMonth}</Text>
          <Text style={{ color: p.muted }}>
            {cost.saving >= 0
              ? t('Benzinliye göre daha az enerji gideri', 'Lower energy cost than petrol')
              : t('Benzinliye göre daha fazla enerji gideri', 'Higher energy cost than petrol')}
            {rate ? t(` · %${rate}`, ` · ${rate}%`) : ''}
            {t(' · Yıllık ', ' · Annual ')}{m(Math.abs(cost.saving) * 12)}
          </Text>
        </View>
        {([[t('Elektrikli', 'Electric'), cost.ev, true], [t('Tam hibrit', 'Full hybrid'), cost.hybrid, false],
          [t('Dizel', 'Diesel'), cost.diesel, false], [t('Benzinli', 'Petrol'), cost.petrol, false]] as const).map(([n, v, ev]) => (
          <View key={n} style={{ gap: 4 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ color: p.text }}>{n}</Text><Text style={{ color: p.text, fontWeight: '700' }}>{m(v)}{perMonth}</Text>
            </View>
            <View style={{ height: 10, borderRadius: 5, backgroundColor: p.border }}>
              <View style={{ height: 10, borderRadius: 5, width: `${(v / max) * 100}%`, backgroundColor: ev ? p.accent : p.muted }} />
            </View>
          </View>
        ))}
        <Body muted style={{ fontSize: 13 }}>{t('Yalnızca enerji gideri karşılaştırılır; bakım, sigorta, vergi ve değer kaybı dahil değildir.',
          'Energy/fuel costs only. Excludes purchase, tax, insurance, maintenance, finance and depreciation.')}</Body>
      </Card>

      <Card>
        <H2>{t('Yolculuk menzili', 'How far between charging stops?')}</H2>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          <NumberField label={t('Kullanılabilir batarya (kWh)', 'Usable battery (kWh)')} value={r.capacity} onChange={setRange('capacity')} max={300} />
          <NumberField label={t('Başlangıç şarjı (%)', 'Starting charge (%)')} value={r.start} onChange={setRange('start')} max={100} />
          <NumberField label={t('Varış rezervi (%)', 'Arrival reserve (%)')} value={r.reserve} onChange={setRange('reserve')} max={100} />
          <NumberField label={t('Şehir (kWh/100 km)', 'City (kWh/100 km)')} value={r.city} onChange={setRange('city')} max={100} />
          <NumberField label={t('Otoyol (kWh/100 km)', 'Motorway (kWh/100 km)')} value={r.highway} onChange={setRange('highway')} max={100} />
        </View>
        <Text style={{ color: p.text, fontSize: 20, fontWeight: '800' }}>
          {range
            ? t(`Şehir ≈ ${range.city} km · Otoyol ≈ ${range.highway} km`, `City ≈ ${range.city} km · Motorway ≈ ${range.highway} km`)
            : t('Pozitif kapasite ve tüketim girin; başlangıç şarjı varış rezervinden büyük olmalı.',
              'Enter positive capacity and consumption; starting charge must be higher than the arrival reserve.')}
        </Text>
      </Card>

      <Card>
        <Eyebrow>{t('ARACINI TANI', 'KNOW YOUR CAR')}</Eyebrow>
        <H2>{t('Etkileşimli sistem şeması', 'Interactive system diagram')}</H2>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {(Object.keys(parts) as (keyof typeof parts)[]).map((k) => <Chip key={k} label={parts[k].label[li]} active={part === k} onPress={() => setPart(k)} />)}
        </View>
        <Eyebrow>{pt.eyebrow[li]}</Eyebrow>
        <Text style={{ color: p.text, fontWeight: '800', fontSize: 18 }}>{pt.title[li]}</Text>
        <Body>{pt.text[li]}</Body>
        <Body muted>{pt.note[li]}</Body>
        <View style={{ height: 1, backgroundColor: p.border, marginVertical: 6 }} />
        <Text style={{ color: p.text, fontWeight: '700' }}>{t('Enerji akışı', 'Energy flow')}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {(Object.keys(flows) as (keyof typeof flows)[]).map((k) => <Chip key={k} label={flows[k].label[li]} active={flow === k} onPress={() => setFlow(k)} />)}
        </View>
        <Text style={{ color: p.text, fontWeight: '800' }}>{fl.path[li]}</Text>
        <Body muted>{fl.text[li]}</Body>
      </Card>

      <Card>
        <H2>{t('Evde şarja hazır mıyım?', 'Am I ready to charge at home?')}</H2>
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          <Chip label={t('Elektrikli / PHEV', 'Electric / PHEV')} active={!hev} onPress={() => setHev(false)} />
          <Chip label={t('Tam hibrit (HEV)', 'Full hybrid (HEV)')} active={hev} onPress={() => setHev(true)} />
        </View>
        {hev ? (
          <><Text style={{ color: p.text, fontWeight: '800' }}>{t('Tam hibrit için wallbox gerekmez.', 'A full hybrid does not need a wallbox.')}</Text>
            <Body muted>{t('HEV dışarıdan fişle şarj edilmez. Elektrikli ve şarj edilebilir hibrit (PHEV) ile karıştırmayın.',
              'An HEV is not charged from a plug. Do not confuse it with electric or plug-in hybrid (PHEV) vehicles.')}</Body></>
        ) : (
          <><Text style={{ color: p.text, fontWeight: '800' }}>{t('Aracın AC sınırını öğrenin.', 'Find out your car’s AC limit.')}</Text>
            <Body muted>{t('Aracın AC şarj gücü, tesisat kapasitesi ve cihaz gücü birlikte sınır koyar. 11 kW kabul eden araç, 22 kW cihazda 22 kW alamaz.',
              'Vehicle AC capability, electrical installation capacity and charger power all set limits. A car that accepts 11 kW cannot draw 22 kW from a 22 kW charger.')}</Body></>
        )}
      </Card>

      <Card>
        <H2>{t('İlk gün kontrol listesi', 'First-day checklist')}</H2>
        <Body muted>{t(`${checks.length} / ${checklist.length} adım tamamlandı`, `${checks.length} / ${checklist.length} steps completed`)}</Body>
        {checklist.map((item, i) => {
          const on = checks.includes(i);
          return (
            <Pressable key={i} onPress={() => toggle(i)} accessibilityRole="checkbox" accessibilityState={{ checked: on }}
              style={{ flexDirection: 'row', gap: 12, alignItems: 'center', paddingVertical: 6 }}>
              <View style={{ width: 26, height: 26, borderRadius: 7, borderWidth: 2, borderColor: on ? p.accent : p.border, backgroundColor: on ? p.accent : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
                {on ? <Text style={{ color: p.accentText, fontWeight: '900' }}>✓</Text> : null}
              </View>
              <Text style={{ color: p.text, flex: 1, fontSize: 15, lineHeight: 21 }}>{item[li]}</Text>
            </Pressable>
          );
        })}
        <Button title={t('Listeyi sıfırla', 'Reset checklist')} variant="secondary"
          onPress={() => { setChecks([]); AsyncStorage.setItem(CHECK_KEY, '[]').catch(() => {}); }} />
      </Card>
    </Screen>
  );
}
