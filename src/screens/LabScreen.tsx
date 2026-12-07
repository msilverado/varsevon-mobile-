import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, Share, Switch, Text, View } from 'react-native';
import { Body, Button, Card, Chip, Eyebrow, H1, H2, Screen } from '../components/ui';
import { Fault, faultNames, Probe, probes, reasons, solve, supported } from '../lib/labCore';
import { Palette, useTheme } from '../theme';

type Role = 'ogrenci' | 'teknisyen' | 'egitmen';
type Stage = 'welcome' | 'baseline' | 'explore' | 'challenge' | 'transfer' | 'result';
const roleLabels: Record<Role, string> = { ogrenci: 'Öğrenciyim', teknisyen: 'Teknisyenim', egitmen: 'Eğitmenim' };
const roleNotes: Record<Role, string> = {
  ogrenci: 'Önce sağlam devreyi ve arıza seçeneklerini keşfet; sonra farklı bir senaryoda kendini dene.',
  teknisyen: 'Arıza türü gizli tutulur. Ölçüm seç, bulguları karşılaştır ve kararını destekle.',
  egitmen: 'Ders akışı: önce tahmin, sonra ölçüm, gerekçe ve yeni duruma aktarım. Öğrenciden paylaşılan raporu isteyin; burada sınıf hesabı yoktur.',
};
const HISTORY_KEY = 'varsevon-lab-results-v1';
const fmt = (n: number) => n.toLocaleString('tr-TR', { maximumFractionDigits: 2 });

/** Temsili seri devre: A (kaynak +) → besleme → B → lamba → C → dönüş → 0 */
function Circuit({ fault, p, reveal }: { fault: Fault; p: Palette; reveal: boolean }) {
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
    <View style={{ gap: 12, paddingVertical: 8 }} accessibilityLabel="Temsili 12 V seri devre şeması">
      <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
        {node('A')}{seg('besleme', fault === 'feed' || fault === 'open', fault === 'open')}{node('B')}
        <View style={{ alignItems: 'center', flex: 1 }}>
          <View style={{ width: 34, height: 34, borderRadius: 17, marginTop: -15, borderWidth: 2, borderColor: p.text,
            backgroundColor: `rgba(255, 214, 10, ${Math.max(0.05, lit).toFixed(2)})` }} />
          <Text style={{ color: p.muted, fontSize: 11, marginTop: 4 }}>lamba 6 Ω</Text>
        </View>
        {node('C')}{seg('dönüş', fault === 'ground')}{node('0')}
      </View>
      <Text style={{ color: p.muted, fontSize: 12 }}>12 V ideal kaynak · özgün Varsevon şeması · yalnız sanal etkileşim</Text>
    </View>
  );
}

export default function LabScreen() {
  const { p } = useTheme();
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
      setFeedback({ ok: false, text: 'İki farklı ölçüm yap, hipotez ve gerekçe seç.' });
      return;
    }
    setAttempts((a) => a + 1);
    if (diagnosis === fault && reason === fault && supported(fault, measured))
      setFeedback({ ok: true, text: 'Bulgular ve gerekçen uyumlu. Şimdi farklı bir devrede aynı ilişkiyi kullan.' });
    else
      setFeedback({ ok: false, text: 'Henüz yeterli kanıt yok. Akımı ve seçtiğin hattın gerilim düşümünü birlikte karşılaştır; açık devre ile ek direnci ayır. Hipotezini yeniden değerlendirebilirsin.' });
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
      <Eyebrow>VARSEVON LAB · BİNEK & HAFİF TİCARİ</Eyebrow>
      <H1>Tahmin etme.{'\n'}Kanıtı takip et.</H1>
    </>
  );

  if (stage === 'welcome')
    return (
      <Screen>
        {intro}
        <Body muted>Bir temsili devre. Sanal ölçümler. Gerekçeli bir karar. Yaklaşık 8–12 dakika, süre sınırı yok.</Body>
        <Card>
          <H2>Nereden başlamak istersin?</H2>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {(Object.keys(roleLabels) as Role[]).map((r) => <Chip key={r} label={roleLabels[r]} active={role === r} onPress={() => setRole(r)} />)}
          </View>
          <Body muted>{roleNotes[role]}</Body>
          <Body><Text style={{ fontWeight: '800' }}>Kazanım: </Text>Açık devre ile ek direnci akım ve gerilim düşümü üzerinden ayırt edebilmek.</Body>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Switch value={save} onValueChange={setSave} trackColor={{ true: p.accent }} accessibilityLabel="Çalışmalarımı sakla" />
            <Text style={{ color: p.text, flex: 1 }}>Bu cihazda son 20 çalışmamı sakla (isteğe bağlı)</Text>
          </View>
          <Body muted style={{ fontSize: 13 }}>İsim veya iletişim bilgisi alınmaz. Raporlar cihazınızda kalır.</Body>
          <Button title="Başlangıç sorusuyla başla" onPress={() => {
            setBefore(null); setAfter(null); setAttempts(0); setFeedback(null); setMeasured([]); setFault('healthy');
            startTime.current = Date.now(); setStage('baseline');
          }} />
        </Card>
        <Card>
          <H2>Bu cihazdaki çalışmalar</H2>
          <Body muted>{history.length} kayıtlı oturum. Bu sayı kişi sayısı veya öğrenme başarısı değildir.</Body>
          <Button title="Yerel geçmişi sil" variant="secondary" onPress={() => { setHistory([]); AsyncStorage.removeItem(HISTORY_KEY).catch(() => {}); }} />
        </Card>
        <Body muted style={{ fontSize: 12 }}>Model: ideal 12 V kaynak, sabit dirençli yük ve seri bağlantı. Gerçek araç ölçümü veya servis talimatı değildir. Bağımsız uzman doğrulaması henüz yapılmadı. Kaynak: OpenStax · Ohm’s law.</Body>
      </Screen>
    );

  if (stage === 'baseline' || stage === 'transfer') {
    const transfer = stage === 'transfer';
    const labels = transfer ? ['0,5 A', '2 A', '4 A'] : ['Artar', 'Azalır', 'Değişmez'];
    return (
      <Screen>
        {intro}
        <Card>
          <Eyebrow>{transfer ? 'YENİ DURUMA AKTARIM' : 'BAŞLANGIÇ TAHMİNİ'}</Eyebrow>
          <H2>{transfer
            ? 'Yeni bir devrede 12 V kaynağa 3 Ω yük ve 3 Ω ek seri direnç bağlı. Akım kaç amperdir?'
            : 'Kaynak gerilimi sabitken, seri devreye ek direnç girerse akım nasıl değişir?'}</H2>
          {labels.map((l, i) => (
            <Button key={l} title={l} variant="secondary" onPress={() => {
              if (transfer) finish(i === 1);
              else { setBefore(i === 1); setFault('healthy'); setMeasured([]); role === 'teknisyen' ? challenge() : setStage('explore'); }
            }} />
          ))}
          <Body muted style={{ fontSize: 13 }}>Bu kısa kontrol mesleki yeterlilik sınavı değildir.</Body>
        </Card>
      </Screen>
    );
  }

  if (stage === 'result') {
    const summary = `Varsevon Lab raporu\nBaşlangıç sorusu: ${before ? 'Doğru' : 'Yanlış'}\nKanıta dayalı senaryo: Tamamlandı · ${attempts} deneme\nYeni duruma aktarım: ${after ? 'Doğru' : 'Tekrar çalışılmalı'}\nKapsam: temsili 12 V seri devre (uzman doğrulaması yok)`;
    return (
      <Screen>
        <Eyebrow>ÇALIŞMA RAPORU</Eyebrow>
        <H1>Ne yaptın, neyi aktarabildin?</H1>
        <Card>
          <Body><Text style={{ fontWeight: '800' }}>Başlangıç sorusu: </Text>{before ? 'Doğru' : 'Yanlış'}</Body>
          <Body><Text style={{ fontWeight: '800' }}>Kanıta dayalı senaryo: </Text>Tamamlandı · {attempts} değerlendirme denemesi</Body>
          <Body><Text style={{ fontWeight: '800' }}>Yeni duruma aktarım: </Text>{after ? 'Doğru' : 'Tekrar çalışılmalı'}</Body>
          <Body muted>Yeni devrede toplam direnç 6 Ω; 12 V / 6 Ω = 2 A. Her 3 Ω üzerinde 6 V düşer.</Body>
          <Body muted style={{ fontSize: 13 }}>İki kısa soru ve yönlendirmeli bir senaryo, kalıcı öğrenmeyi veya araç üzerinde çalışma yetkinliğini kanıtlamaz.</Body>
          <Body muted style={{ fontSize: 13 }}>{save ? 'Bu cihazda saklandı.' : 'Kalıcı kayıt yapılmadı; raporu istersen paylaş.'}</Body>
        </Card>
        <Button title="Raporu paylaş" onPress={() => Share.share({ message: summary })} />
        <Button title="Yeni çalışma" variant="secondary" onPress={() => setStage('welcome')} />
      </Screen>
    );
  }

  const guided = stage === 'explore';
  const solved = feedback?.ok === true;
  return (
    <Screen>
      <Card>
        <Eyebrow>{guided ? 'KEŞFET' : 'ARIZA SENARYOSU'}</Eyebrow>
        <H2>{guided ? 'Değiştir, ölç, karşılaştır.' : 'Aydınlatma beklenen şekilde çalışmıyor.'}</H2>
        <Circuit fault={fault} p={p} reveal={guided} />
        {guided ? (
          <>
            <Text style={{ color: p.muted, fontWeight: '600' }}>Devre durumu</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {(Object.keys(faultNames) as Fault[]).map((f) => (
                <Chip key={f} label={faultNames[f]} active={fault === f} onPress={() => { setFault(f); setMeasured([]); }} />
              ))}
            </View>
          </>
        ) : <Body muted>Önce en az iki farklı ölçüm al. Ardından arızayı ve onu destekleyen bulguyu seç.</Body>}
      </Card>

      <Card>
        <H2>Sanal ölçüm masası</H2>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {(Object.keys(probes) as Probe[]).map((id) => (
            <Chip key={id} label={probes[id][0]} active={measured.includes(id)}
              onPress={() => setMeasured((m) => (m.includes(id) ? m : [...m, id]))} />
          ))}
        </View>
        <View accessibilityLiveRegion="polite" style={{ gap: 4 }}>
          {measured.length ? measured.map((id) => (
            <Body key={id}>{probes[id][0]}: <Text style={{ fontWeight: '800' }}>{fmt(values[id])} {probes[id][1]}</Text></Body>
          )) : <Body muted>Bir ölçüm seç. Sonuç burada görünecek.</Body>}
        </View>
        {guided ? (
          <>
            <Body muted>Ohm yasası: I = V / toplam R. Seri devrede aynı akım akar. Ek direnç üzerinde gerilim düşer; yükün aldığı gerilim ve güç azalır. Açık beslemede akım sıfırdır.</Body>
            <Button title="Şimdi arızayı kendin bul" onPress={challenge} />
          </>
        ) : null}
      </Card>

      {!guided ? (
        <Card>
          <H2>Arıza hipotezin</H2>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {(Object.keys(faultNames) as Fault[]).map((f) => <Chip key={f} label={faultNames[f]} active={diagnosis === f} onPress={() => setDiagnosis(f)} />)}
          </View>
          <Text style={{ color: p.text, fontWeight: '700', marginTop: 6 }}>Hangi bulgu kararını destekliyor?</Text>
          {(['open', 'feed', 'ground', 'healthy'] as Fault[]).map((f) => (
            <Pressable key={f} onPress={() => setReason(f)} accessibilityRole="radio" accessibilityState={{ checked: reason === f }}
              style={{ flexDirection: 'row', gap: 10, alignItems: 'center', paddingVertical: 6 }}>
              <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: reason === f ? p.accent : p.border, alignItems: 'center', justifyContent: 'center' }}>
                {reason === f ? <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: p.accent }} /> : null}
              </View>
              <Text style={{ color: p.text, flex: 1, fontSize: 15 }}>{reasons[f]}</Text>
            </Pressable>
          ))}
          <Button title="Gerekçemi değerlendir" onPress={check} disabled={solved} />
          {feedback ? <Text style={{ color: feedback.ok ? p.success : p.text, fontSize: 15, lineHeight: 21 }}>{feedback.text}</Text> : null}
          {solved ? <Button title="Yeni durumu çöz" onPress={() => setStage('transfer')} /> : null}
        </Card>
      ) : null}
    </Screen>
  );
}
