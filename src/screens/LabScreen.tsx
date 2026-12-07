import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, Share, Switch, Text, View } from 'react-native';
import { Body, Button, Card, Chip, Eyebrow, H1, H2, Screen } from '../components/ui';
import { Fault, faultNames, Probe, probes, reasons, solve, supported } from '../lib/labCore';
import { useLang } from '../i18n';
import { Palette, useTheme } from '../theme';

type Role = 'ogrenci' | 'teknisyen' | 'egitmen';
type Stage = 'welcome' | 'baseline' | 'explore' | 'challenge' | 'transfer' | 'result';
const roleLabels: Record<Role, [string, string]> = {
  ogrenci: ['Öğrenciyim', 'Student'], teknisyen: ['Teknisyenim', 'Technician'], egitmen: ['Eğitmenim', 'Educator'],
};
const roleNotes: Record<Role, [string, string]> = {
  ogrenci: ['Önce sağlam devreyi ve arıza seçeneklerini keşfet; sonra farklı bir senaryoda kendini dene.',
    'Explore a healthy circuit and fault types first, then try a different scenario.'],
  teknisyen: ['Arıza türü gizli tutulur. Ölçüm seç, bulguları karşılaştır ve kararını destekle.',
    'The fault is hidden. Choose measurements, compare evidence and support your diagnosis.'],
  egitmen: ['Ders akışı: önce tahmin, sonra ölçüm, gerekçe ve yeni duruma aktarım. Öğrenciden paylaşılan raporu isteyin; burada sınıf hesabı yoktur.',
    'Lesson flow: prediction, measurement, reasoning, then transfer. Ask learners for the shared report; there are no class accounts here.'],
};
const HISTORY_KEY = 'varsevon-lab-results-v1';

/** Temsili seri devre: A (kaynak +) → besleme → B → lamba → C → dönüş → 0 */
function Circuit({ fault, p, reveal }: { fault: Fault; p: Palette; reveal: boolean }) {
  const { t } = useLang();
  const m = solve(fault);
  const lit = m.power / solve('healthy').power;
  const seg = (label: string, bad: boolean, open?: boolean) => (
    <View style={{ alignItems: 'center', flex: 1 }}>
      <View style={{ height: 4, alignSelf: 'stretch', backgroundColor: reveal && bad ? p.danger : p.muted, opacity: open && reveal ? 0.25 : 1 }} />
      <Text style={{ color: p.muted, fontSize: 11, marginTop: 4 }}>{label}</Text>
    </View>
  );
  const node = (n: string) => (
    <View style={{ width: 26, height: 26, borderRadius: 13, borderWidth: 2, borderColor: p.text, alignItems: 'center', justifyContent: 'center', marginTop: -11 }}>
      <Text style={{ color: p.text, fontSize: 11, fontWeight: '800' }}>{n}</Text>
    </View>
  );
  return (
    <View style={{ gap: 12, paddingVertical: 8 }} accessibilityLabel={t('Temsili 12 V seri devre şeması', 'Representative 12 V series circuit diagram')}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
        {node('A')}{seg(t('besleme', 'feed'), fault === 'feed' || fault === 'open', fault === 'open')}{node('B')}
        <View style={{ alignItems: 'center', flex: 1 }}>
          <View style={{ width: 34, height: 34, borderRadius: 17, marginTop: -15, borderWidth: 2, borderColor: p.text,
            backgroundColor: `rgba(255, 214, 10, ${Math.max(0.05, lit).toFixed(2)})` }} />
          <Text style={{ color: p.muted, fontSize: 11, marginTop: 4 }}>{t('lamba 6 Ω', 'lamp 6 Ω')}</Text>
        </View>
        {node('C')}{seg(t('dönüş', 'return'), fault === 'ground')}{node('0')}
      </View>
      <Text style={{ color: p.muted, fontSize: 12 }}>{t('12 V ideal kaynak · özgün Varsevon şeması · yalnız sanal etkileşim', '12 V ideal source · original Varsevon diagram · virtual interaction only')}</Text>
    </View>
  );
}

export default function LabScreen() {
  const { p } = useTheme();
  const { t, li, locale } = useLang();
  const fmt = (n: number) => n.toLocaleString(locale, { maximumFractionDigits: 2 });
  const [role, setRole] = useState<Role>('ogrenci');
  const [stage, setStage] = useState<Stage>('welcome');
  const [fault, setFault] = useState<Fault>('healthy');
  const [measured, setMeasured] = useState<Probe[]>([]);
  const [before, setBefore] = useState<boolean | null>(null);
  const [after, setAfter] = useState<boolean | null>(null);
  const [diagnosis, setDiagnosis] = useState<Fault | null>(null);
  const [reason, setReason] = useState<Fault | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [save, setSave] = useState(false);
  const [history, setHistory] = useState<any[]>([]);
  const startTime = useRef(0);

  useEffect(() => {
    AsyncStorage.getItem(HISTORY_KEY).then((v) => {
      try { const a = JSON.parse(v ?? '[]'); if (Array.isArray(a)) setHistory(a.slice(-20)); } catch {}
    });
  }, []);

  const values = useMemo(() => solve(fault), [fault]);

  const challenge = () => {
    setFault((['open', 'feed', 'ground'] as Fault[])[Math.floor(Math.random() * 3)]);
    setMeasured([]); setDiagnosis(null); setReason(null); setFeedback(null); setAttempts(0);
    setStage('challenge');
  };

  const check = () => {
    if (!diagnosis || !reason || measured.length < 2) {
      setFeedback({ ok: false, text: t('İki farklı ölçüm yap, hipotez ve gerekçe seç.', 'Take two different measurements and choose a hypothesis and evidence.') });
      return;
    }
    setAttempts((a) => a + 1);
    if (diagnosis === fault && reason === fault && supported(fault, measured))
      setFeedback({ ok: true, text: t('Bulgular ve gerekçen uyumlu. Şimdi farklı bir devrede aynı ilişkiyi kullan.', 'Your evidence and reasoning agree. Now apply the relationship to a different circuit.') });
    else
      setFeedback({ ok: false, text: t('Henüz yeterli kanıt yok. Akımı ve seçtiğin hattın gerilim düşümünü birlikte karşılaştır; açık devre ile ek direnci ayır. Hipotezini yeniden değerlendirebilirsin.', 'The evidence is not sufficient yet. Compare current with the voltage drop on the relevant path; distinguish an open circuit from added resistance. You can revise your hypothesis.') });
  };

  const finish = (correct: boolean) => {
    setAfter(correct);
    const report = {
      version: 1, date: new Date().toISOString(), role, before, after: correct, completed: true, attempts,
      measurements: measured, seconds: Math.round((Date.now() - startTime.current) / 1000),
      scope: 'representative-12v-series-circuit', expertValidated: false,
    };
    if (save) {
      const h = [...history, report].slice(-20);
      setHistory(h);
      AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(h)).catch(() => {});
    }
    setStage('result');
  };

  const intro = (
    <>
      <Eyebrow>{t('VARSEVON LAB · BİNEK & HAFİF TİCARİ', 'VARSEVON LAB · PASSENGER & LIGHT COMMERCIAL')}</Eyebrow>
      <H1>{t('Tahmin etme.\nKanıtı takip et.', 'Don’t guess.\nFollow the evidence.')}</H1>
    </>
  );

  if (stage === 'welcome')
    return (
      <Screen>
        {intro}
        <Body muted>{t('Bir temsili devre. Sanal ölçümler. Gerekçeli bir karar. Yaklaşık 8–12 dakika, süre sınırı yok.', 'One representative circuit. Virtual measurements. A reasoned decision. About 8–12 minutes, no time limit.')}</Body>
        <Card>
          <H2>{t('Nereden başlamak istersin?', 'Where would you like to start?')}</H2>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {(Object.keys(roleLabels) as Role[]).map((r) => <Chip key={r} label={roleLabels[r][li]} active={role === r} onPress={() => setRole(r)} />)}
          </View>
          <Body muted>{roleNotes[role][li]}</Body>
          <Body><Text style={{ fontWeight: '800' }}>{t('Kazanım: ', 'Outcome: ')}</Text>{t('Açık devre ile ek direnci akım ve gerilim düşümü üzerinden ayırt edebilmek.', 'Distinguish an open circuit from added resistance using current and voltage drops.')}</Body>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Switch value={save} onValueChange={setSave} trackColor={{ true: p.accent }} accessibilityLabel={t('Çalışmalarımı sakla', 'Keep my sessions')} />
            <Text style={{ color: p.text, flex: 1 }}>{t('Bu cihazda son 20 çalışmamı sakla (isteğe bağlı)', 'Keep my last 20 sessions on this device (optional)')}</Text>
          </View>
          <Body muted style={{ fontSize: 13 }}>{t('İsim veya iletişim bilgisi alınmaz. Raporlar cihazınızda kalır.', 'No name or contact data is collected. Reports stay on your device.')}</Body>
          <Button title={t('Başlangıç sorusuyla başla', 'Start with a baseline question')} onPress={() => {
            setBefore(null); setAfter(null); setAttempts(0); setFeedback(null); setMeasured([]); setFault('healthy');
            startTime.current = Date.now(); setStage('baseline');
          }} />
        </Card>
        <Card>
          <H2>{t('Bu cihazdaki çalışmalar', 'Sessions on this device')}</H2>
          <Body muted>{history.length} {t('kayıtlı oturum. Bu sayı kişi sayısı veya öğrenme başarısı değildir.', 'saved sessions. This is not a count of people or proof of learning.')}</Body>
          <Button title={t('Yerel geçmişi sil', 'Clear local history')} variant="secondary" onPress={() => { setHistory([]); AsyncStorage.removeItem(HISTORY_KEY).catch(() => {}); }} />
        </Card>
        <Body muted style={{ fontSize: 12 }}>{t('Model: ideal 12 V kaynak, sabit dirençli yük ve seri bağlantı. Gerçek araç ölçümü veya servis talimatı değildir. Bağımsız uzman doğrulaması henüz yapılmadı. Kaynak: OpenStax · Ohm’s law.', 'Model: ideal 12 V source, fixed resistive load and series connection. Not a real vehicle measurement or service instruction. Independent expert validation is pending. Source: OpenStax · Ohm’s law.')}</Body>
      </Screen>
    );

  if (stage === 'baseline' || stage === 'transfer') {
    const transfer = stage === 'transfer';
    const labels = transfer ? [t('0,5 A', '0.5 A'), '2 A', '4 A'] : [t('Artar', 'Increases'), t('Azalır', 'Decreases'), t('Değişmez', 'Unchanged')];
    return (
      <Screen>
        {intro}
        <Card>
          <Eyebrow>{transfer ? t('YENİ DURUMA AKTARIM', 'TRANSFER CHECK') : t('BAŞLANGIÇ TAHMİNİ', 'BASELINE PREDICTION')}</Eyebrow>
          <H2>{transfer
            ? t('Yeni bir devrede 12 V kaynağa 3 Ω yük ve 3 Ω ek seri direnç bağlı. Akım kaç amperdir?', 'A new circuit has a 12 V source, a 3 Ω load and 3 Ω added series resistance. What is the current?')
            : t('Kaynak gerilimi sabitken, seri devreye ek direnç girerse akım nasıl değişir?', 'With constant source voltage, what happens to current when resistance is added in series?')}</H2>
          {labels.map((l, i) => (
            <Button key={l} title={l} variant="secondary" onPress={() => {
              if (transfer) finish(i === 1);
              else { setBefore(i === 1); setFault('healthy'); setMeasured([]); role === 'teknisyen' ? challenge() : setStage('explore'); }
            }} />
          ))}
          <Body muted style={{ fontSize: 13 }}>{t('Bu kısa kontrol mesleki yeterlilik sınavı değildir.', 'This short check is not a professional qualification assessment.')}</Body>
        </Card>
      </Screen>
    );
  }

  if (stage === 'result') {
    const yes = t('Doğru', 'Correct');
    const baseline = before ? yes : t('Yanlış', 'Incorrect');
    const transferRes = after ? yes : t('Tekrar çalışılmalı', 'Needs more practice');
    const scenario = t(`Tamamlandı · ${attempts} değerlendirme denemesi`, `Completed · ${attempts} check attempts`);
    const summary = [t('Varsevon Lab raporu', 'Varsevon Lab report'),
      `${t('Başlangıç sorusu', 'Baseline')}: ${baseline}`,
      `${t('Kanıta dayalı senaryo', 'Evidence-based scenario')}: ${scenario}`,
      `${t('Yeni duruma aktarım', 'Transfer check')}: ${transferRes}`,
      t('Kapsam: temsili 12 V seri devre (uzman doğrulaması yok)', 'Scope: representative 12 V series circuit (not expert-validated)')].join('\n');
    return (
      <Screen>
        <Eyebrow>{t('ÇALIŞMA RAPORU', 'SESSION REPORT')}</Eyebrow>
        <H1>{t('Ne yaptın, neyi aktarabildin?', 'What did you complete and transfer?')}</H1>
        <Card>
          <Body><Text style={{ fontWeight: '800' }}>{t('Başlangıç sorusu', 'Baseline')}: </Text>{baseline}</Body>
          <Body><Text style={{ fontWeight: '800' }}>{t('Kanıta dayalı senaryo', 'Evidence-based scenario')}: </Text>{scenario}</Body>
          <Body><Text style={{ fontWeight: '800' }}>{t('Yeni duruma aktarım', 'Transfer check')}: </Text>{transferRes}</Body>
          <Body muted>{t('Yeni devrede toplam direnç 6 Ω; 12 V / 6 Ω = 2 A. Her 3 Ω üzerinde 6 V düşer.', 'In the new circuit the total resistance is 6 Ω; 12 V / 6 Ω = 2 A. Each 3 Ω drops 6 V.')}</Body>
          <Body muted style={{ fontSize: 13 }}>{t('İki kısa soru ve yönlendirmeli bir senaryo, kalıcı öğrenmeyi veya araç üzerinde çalışma yetkinliğini kanıtlamaz.', 'Two short questions and a guided scenario do not prove lasting learning or practical vehicle competence.')}</Body>
          <Body muted style={{ fontSize: 13 }}>{save ? t('Bu cihazda saklandı.', 'Saved on this device.') : t('Kalıcı kayıt yapılmadı; raporu istersen paylaş.', 'Not saved persistently; share the report if needed.')}</Body>
        </Card>
        <Button title={t('Raporu paylaş', 'Share report')} onPress={() => Share.share({ message: summary })} />
        <Button title={t('Yeni çalışma', 'New session')} variant="secondary" onPress={() => setStage('welcome')} />
      </Screen>
    );
  }

  const guided = stage === 'explore';
  const solved = feedback?.ok === true;
  return (
    <Screen>
      <Card>
        <Eyebrow>{guided ? t('KEŞFET', 'EXPLORE') : t('ARIZA SENARYOSU', 'FAULT SCENARIO')}</Eyebrow>
        <H2>{guided ? t('Değiştir, ölç, karşılaştır.', 'Change, measure, compare.') : t('Aydınlatma beklenen şekilde çalışmıyor.', 'The lighting is not working as expected.')}</H2>
        <Circuit fault={fault} p={p} reveal={guided} />
        {guided ? (
          <>
            <Text style={{ color: p.muted, fontWeight: '600' }}>{t('Devre durumu', 'Circuit state')}</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {(Object.keys(faultNames) as Fault[]).map((f) => (
                <Chip key={f} label={faultNames[f][li]} active={fault === f} onPress={() => { setFault(f); setMeasured([]); }} />
              ))}
            </View>
          </>
        ) : <Body muted>{t('Önce en az iki farklı ölçüm al. Ardından arızayı ve onu destekleyen bulguyu seç.', 'Take at least two different measurements, then select the fault and supporting evidence.')}</Body>}
      </Card>

      <Card>
        <H2>{t('Sanal ölçüm masası', 'Virtual measurement bench')}</H2>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {(Object.keys(probes) as Probe[]).map((id) => (
            <Chip key={id} label={probes[id][0][li]} active={measured.includes(id)}
              onPress={() => setMeasured((m) => (m.includes(id) ? m : [...m, id]))} />
          ))}
        </View>
        <View accessibilityLiveRegion="polite" style={{ gap: 4 }}>
          {measured.length ? measured.map((id) => (
            <Body key={id}>{probes[id][0][li]}: <Text style={{ fontWeight: '800' }}>{fmt(values[id])} {probes[id][1]}</Text></Body>
          )) : <Body muted>{t('Bir ölçüm seç. Sonuç burada görünecek.', 'Choose a measurement to see its result.')}</Body>}
        </View>
        {guided ? (
          <>
            <Body muted>{t('Ohm yasası: I = V / toplam R. Seri devrede aynı akım akar. Ek direnç üzerinde gerilim düşer; yükün aldığı gerilim ve güç azalır. Açık beslemede akım sıfırdır.', 'Ohm’s law: I = V / total R. Current is the same throughout a series circuit. Added resistance drops voltage and reduces load voltage and power. An open feed has zero current.')}</Body>
            <Button title={t('Şimdi arızayı kendin bul', 'Now diagnose a fault')} onPress={challenge} />
          </>
        ) : null}
      </Card>

      {!guided ? (
        <Card>
          <H2>{t('Arıza hipotezin', 'Your fault hypothesis')}</H2>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {(Object.keys(faultNames) as Fault[]).map((f) => <Chip key={f} label={faultNames[f][li]} active={diagnosis === f} onPress={() => setDiagnosis(f)} />)}
          </View>
          <Text style={{ color: p.text, fontWeight: '700', marginTop: 6 }}>{t('Hangi bulgu kararını destekliyor?', 'Which evidence supports your decision?')}</Text>
          {(['open', 'feed', 'ground', 'healthy'] as Fault[]).map((f) => (
            <Pressable key={f} onPress={() => setReason(f)} accessibilityRole="radio" accessibilityState={{ checked: reason === f }}
              style={{ flexDirection: 'row', gap: 10, alignItems: 'center', paddingVertical: 6 }}>
              <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: reason === f ? p.accent : p.border, alignItems: 'center', justifyContent: 'center' }}>
                {reason === f ? <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: p.accent }} /> : null}
              </View>
              <Text style={{ color: p.text, flex: 1, fontSize: 15 }}>{reasons[f][li]}</Text>
            </Pressable>
          ))}
          <Button title={t('Gerekçemi değerlendir', 'Check my reasoning')} onPress={check} disabled={solved} />
          {feedback ? <Text style={{ color: feedback.ok ? p.success : p.text, fontSize: 15, lineHeight: 21 }}>{feedback.text}</Text> : null}
          {solved ? <Button title={t('Yeni durumu çöz', 'Solve a new situation')} onPress={() => setStage('transfer')} /> : null}
        </Card>
      ) : null}
    </Screen>
  );
}
