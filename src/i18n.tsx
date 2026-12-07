import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

export type Lang = 'tr' | 'en';
export const languageLabels: Record<Lang, string> = { tr: 'Türkçe', en: 'English' };

type Ctx = {
  lang: Lang;
  /** Soru havuzu gibi [tr, en] çiftlerinde kullanılacak sıra. */
  li: 0 | 1;
  setLang: (l: Lang) => void;
  /** Sitedeki t(tr, en) kalıbı: metinler kullanıldıkları yerde iki dilde durur. */
  t: (tr: string, en: string) => string;
  locale: string;
};

const KEY = 'varsevon-language';
const deviceLang = (): Lang => (getLocales()[0]?.languageCode === 'tr' ? 'tr' : 'en');
const LangCtx = createContext<Ctx>({ lang: 'tr', li: 0, setLang: () => {}, t: (a) => a, locale: 'tr-TR' });

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>(deviceLang);
  useEffect(() => {
    AsyncStorage.getItem(KEY).then((v) => { if (v === 'tr' || v === 'en') setLangState(v); });
  }, []);
  const value = useMemo<Ctx>(() => ({
    lang,
    li: lang === 'en' ? 1 : 0,
    setLang: (l) => { setLangState(l); AsyncStorage.setItem(KEY, l).catch(() => {}); },
    t: (tr, en) => (lang === 'en' ? en : tr),
    locale: lang === 'en' ? 'en-GB' : 'tr-TR',
  }), [lang]);
  return <LangCtx.Provider value={value}>{children}</LangCtx.Provider>;
}

export const useLang = () => useContext(LangCtx);
