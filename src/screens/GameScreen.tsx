import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, Switch, Text, View } from 'react-native';
import { Body, Button, Card, Eyebrow, H1, H2, Screen } from '../components/ui';
import { bank } from '../data/questions';
import { draw, Question } from '../lib/gameCore';
import { useTheme } from '../theme';

const modes = [
  { id: 'journey', name: 'Elektrikli Yolculuk', desc: 'Araç bilgisi ve enerji sorularıyla karma bir keşif.', pool: bank },
  { id: 'truth', name: 'Doğru mu Yanlış mı?', desc: 'İddiaları değerlendir, doğru bilgiyi yakala.', pool: bank.filter((q) => q.kind === 'truth') },
  { id: 'energy', name: 'Enerji Hesabı', desc: 'Güç, süre ve batarya yüzdeleriyle hızlı hesap.', pool: bank.filter((q) => q.kind === 'math') },
];
const SEEN_KEY = 'varsevon-game-seen-v2';
const ROUND = 10;
const SECONDS = 5;

type Phase = 'menu' | 'play' | 'done';

export default function GameScreen() {
  const { p } = useTheme();
  const [phase, setPhase] = useState<Phase>('menu');
  const [timed, setTimed] = useState(false);
  const [mode, setMode] = useState(modes[0]);
  const [round, setRound] = useState<Question[]>([]);
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<number | null>(null); // -1 = süre doldu
  const [score, setScore] = useState({ points: 0, correct: 0, streak: 0, best: 0 });
  const [left, setLeft] = useState(SECONDS);
  const seen = useRef<string[]>([]);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(SEEN_KEY).then((v) => {
      try { const a = JSON.parse(v ?? '[]'); if (Array.isArray(a)) seen.current = a.filter((id) => bank.some((q) => q.id === id)); } catch {}
    });
    return () => { if (timer.current) clearInterval(timer.current); };
  }, []);

  const stopTimer = () => { if (timer.current) clearInterval(timer.current); timer.current = null; };

  const answer = useCallback((i: number, q: Question) => {
    stopTimer();
    setPicked(i);
    const ok = i === q.correct;
    setScore((s) => {
      const streak = ok ? s.streak + 1 : 0;
      return { points: s.points + (ok ? 10 : 0), correct: s.correct + (ok ? 1 : 0), streak, best: Math.max(s.best, streak) };
    });
    seen.current = [...seen.current.filter((x) => x !== q.id), q.id].slice(-360);
    AsyncStorage.setItem(SEEN_KEY, JSON.stringify(seen.current)).catch(() => {});
  }, []);

  const startTimer = useCallback((q: Question) => {
    stopTimer();
    if (!timed) return;
    const deadline = Date.now() + SECONDS * 1000;
    setLeft(SECONDS);
    timer.current = setInterval(() => {
      const s = Math.ceil((deadline - Date.now()) / 1000);
      setLeft(Math.max(0, s));
      if (s <= 0) answer(-1, q);
    }, 200);
  }, [timed, answer]);

  const start = (m: (typeof modes)[number]) => {
    const r = draw(m.pool, seen.current, ROUND);
    setMode(m); setRound(r); setStep(0); setPicked(null);
    setScore({ points: 0, correct: 0, streak: 0, best: 0 });
    setPhase('play');
    startTimer(r[0]);
  };

  const next = () => {
    if (step + 1 >= round.length) { setPhase('done'); return; }
    setStep(step + 1); setPicked(null); startTimer(round[step + 1]);
  };

  if (phase === 'menu')
    return (
      <Screen>
        <Eyebrow>3 OYUN · 360 SORU</Eyebrow>
        <H1>Aracını tanı. Yolculuğa hazır ol.</H1>
        <Body muted>Süresiz öğren, açıklamaları incele; istersen hızlı oyuna geç. Puanlar öğrenme puanıdır; batarya ya da menzil ölçümü değildir.</Body>
        <Card style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={{ color: p.text, flex: 1, fontSize: 15 }}>Hızlı oyun: soru başına {SECONDS} saniye (isteğe bağlı)</Text>
          <Switch value={timed} onValueChange={setTimed} trackColor={{ true: p.accent }} accessibilityLabel="Hızlı oyun" />
        </Card>
        {modes.map((m) => (
          <Card key={m.id}>
            <H2>{m.name}</H2>
            <Body muted>{m.desc}</Body>
            <Body muted style={{ fontSize: 13 }}>{m.pool.length} soru · tur başına {ROUND}</Body>
            <Button title="Oyuna başla" onPress={() => start(m)} />
          </Card>
        ))}
        <Body muted style={{ fontSize: 13 }}>Kaynaklar: AFDC ve NHTSA bilgilerine dayanan özgün senaryolar. Arıza teşhisi veya onarım talimatı içermez.</Body>
      </Screen>
    );

  if (phase === 'done') {
    const rate = Math.round((score.correct / round.length) * 100);
    return (
      <Screen>
        <Eyebrow>{mode.name}</Eyebrow>
        <H1>Tur tamamlandı.</H1>
        <Card>
          <Text style={{ color: p.text, fontSize: 40, fontWeight: '900' }}>{score.points} puan</Text>
          <Body>{score.correct} / {round.length} doğru · %{rate}</Body>
          <Body muted>En uzun seri: {score.best}</Body>
        </Card>
        <Button title="Yeni tur" onPress={() => start(mode)} />
        <Button title="Oyunlara dön" variant="secondary" onPress={() => setPhase('menu')} />
      </Screen>
    );
  }

  const q = round[step];
  const lang = 0; // 0 = Türkçe, 1 = English (çoklu dil sonraki sürümde)
  return (
    <Screen>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Eyebrow>{mode.name} · {step + 1}/{round.length}</Eyebrow>
        <Pressable onPress={() => { stopTimer(); setPhase('menu'); }} accessibilityRole="button" hitSlop={10}>
          <Text style={{ color: p.muted, fontWeight: '700' }}>Oyunlara dön</Text>
        </Pressable>
      </View>
      <View style={{ height: 6, borderRadius: 3, backgroundColor: p.border }}>
        <View style={{ height: 6, borderRadius: 3, backgroundColor: p.accent, width: `${((step + (picked !== null ? 1 : 0)) / round.length) * 100}%` }} />
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Body muted>Puan: {score.points} · Seri: {score.streak}</Body>
        {timed && picked === null ? <Text style={{ color: left <= 2 ? p.danger : p.text, fontWeight: '800' }}>⏱ {left} sn</Text> : null}
      </View>
      <Card>
        <Body muted style={{ fontSize: 13 }}>{q.topic[lang]}</Body>
        <H2>{q.prompt[lang]}</H2>
      </Card>
      {q.options.map((o, i) => {
        const isCorrect = i === q.correct;
        const chosen = picked === i;
        const show = picked !== null;
        const border = show && isCorrect ? p.success : show && chosen ? p.danger : p.border;
        return (
          <Pressable key={i} disabled={show} onPress={() => answer(i, q)} accessibilityRole="button"
            accessibilityState={{ disabled: show, selected: chosen }}
            style={({ pressed }) => ({
              borderWidth: 2, borderColor: border, borderRadius: 12, padding: 16, backgroundColor: p.card,
              opacity: pressed ? 0.8 : 1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
            })}>
            <Text style={{ color: p.text, fontSize: 17, fontWeight: '600', flex: 1 }}>{o[lang]}</Text>
            {show && isCorrect ? <Text style={{ color: p.success, fontWeight: '900' }}>✓</Text> : null}
            {show && chosen && !isCorrect ? <Text style={{ color: p.danger, fontWeight: '900' }}>✗</Text> : null}
          </Pressable>
        );
      })}
      {picked !== null ? (
        <Card>
          <Text style={{ color: picked === q.correct ? p.success : p.danger, fontWeight: '800', fontSize: 16 }}>
            {picked === q.correct ? 'Doğru! +10 puan' : picked === -1 ? 'Süre doldu.' : 'Bu sefer olmadı.'}
          </Text>
          <Body>{q.explain[lang]}</Body>
          <Button title={step + 1 >= round.length ? 'Sonucu gör' : 'Sonraki soru'} onPress={next} />
        </Card>
      ) : null}
    </Screen>
  );
}
