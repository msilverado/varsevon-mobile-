import locations from '../data/locations.json';
import { SITE } from './articles';

// Talep anketi: varsevon.com/on-kayit/ formunun uygulamadaki karşılığı.
// Seçenek değerleri sitedeki formla aynıdır (İngilizce formda da Türkçe değer gönderilir).

export type Pair = [string, string];
export type Option = { value: string; label: Pair };

const opt = (tr: string, en: string): Option => ({ value: tr, label: [tr, en] });

export const customerProfiles: Option[] = [
  opt('Bireysel sürücü', 'Individual driver'),
  opt('Araç almayı düşünen', 'Prospective vehicle buyer'),
  opt('Filo veya şirket', 'Fleet or company'),
  opt('Servis veya teknik ekip', 'Workshop or technical team'),
];

export const powertrains: Option[] = [
  opt('Tam elektrikli', 'Battery electric'),
  opt('Şarj edilebilir hibrit', 'Plug-in hybrid'),
  opt('Hibrit', 'Hybrid'),
  opt('Benzinli / dizel', 'Petrol / diesel'),
  opt('Henüz kararsızım', 'Undecided'),
];

export const primaryNeeds: Option[] = [
  opt('Periyodik bakım', 'Scheduled maintenance'),
  opt('Arıza tespiti', 'Diagnostics'),
  opt('Batarya sağlığı', 'Battery health'),
  opt('Şarj', 'Charging'),
  opt('İkinci el araç değerlendirmesi', 'Used vehicle assessment'),
  opt('Teknik eğitim', 'Technical training'),
  opt('Yazılım ve dijital araçlar', 'Software and digital tools'),
];

export const timeframes: Option[] = [
  opt('30 gün içinde', 'Within 30 days'),
  opt('1–3 ay içinde', 'Within 1–3 months'),
  opt('3 aydan sonra', 'After 3 months'),
  opt('Araştırma aşamasındayım', 'Currently researching'),
];

export const decisionCriteria: Option[] = [
  opt('Uzmanlık', 'Expertise'),
  opt('Fiyat şeffaflığı', 'Price transparency'),
  opt('Konum', 'Location'),
  opt('Hız', 'Speed'),
  opt('Yazılı rapor', 'Written report'),
];

export const interests: Option[] = [
  opt('Eğitim', 'Education'),
  opt('Yazılım aracı', 'Software tool'),
  opt('Servis', 'Service'),
];

export const willingness: Option[] = [
  { value: '1', label: ['1 — Yalnızca ücretsiz kullanırım', '1 — I would only use a free solution'] },
  { value: '2', label: ['2 — Şimdilik ödeme düşünmüyorum', '2 — I am not considering paying right now'] },
  { value: '3', label: ['3 — Fayda ve fiyata göre değerlendirebilirim', '3 — I may consider it depending on value and price'] },
  { value: '4', label: ['4 — Uygun bir çözüm için ödemeye istekliyim', '4 — I am willing to pay for a suitable solution'] },
  { value: '5', label: ['5 — İhtiyacımı karşılıyorsa satın almayı planlarım', '5 — I plan to buy if it meets my needs'] },
];

type Country = { code: string; tr: string; en: string };
type Province = { name: string; districts: string[] };
const data = locations as { countries: Country[]; provinces: Province[] };

/** Ülkeler seçili dile göre alfabetik; Türkiye en başta. */
export function countryOptions(lang: 'tr' | 'en'): Option[] {
  const sorted = [...data.countries].sort((a, b) => a[lang].localeCompare(b[lang], lang));
  const tr = sorted.filter((c) => c.code === 'TR');
  return [...tr, ...sorted.filter((c) => c.code !== 'TR')].map((c) => ({ value: c.code, label: [c.tr, c.en] }));
}

export const provinceOptions: Option[] = data.provinces.map((p) => ({ value: p.name, label: [p.name, p.name] }));

export function districtOptions(province: string): Option[] {
  const p = data.provinces.find((x) => x.name === province);
  return (p?.districts ?? []).map((d) => ({ value: d, label: [d, d] }));
}

export type SurveyForm = {
  name: string;
  email: string;
  customerProfile: string;
  powertrain: string;
  vehicle: string;
  primaryNeed: string;
  timeframe: string;
  decisionCriterion: string;
  interest: string;
  country: string;
  city: string;
  district: string;
  willingness: string;
  acknowledged: boolean;
  waitlist: boolean;
};

export const emptyForm: SurveyForm = {
  name: '', email: '', customerProfile: '', powertrain: '', vehicle: '', primaryNeed: '', timeframe: '',
  decisionCriterion: '', interest: '', country: '', city: '', district: '', willingness: '',
  acknowledged: false, waitlist: false,
};

export type FieldKey = keyof SurveyForm;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Sitedeki formun zorunlu alan kurallarıyla aynı denetim. Hatalı alanları döndürür. */
export function validate(f: SurveyForm): FieldKey[] {
  const bad: FieldKey[] = [];
  const name = f.name.trim();
  if (name.length < 2 || name.length > 100) bad.push('name');
  if (!EMAIL.test(f.email.trim()) || f.email.trim().length > 254) bad.push('email');
  if (!f.vehicle.trim() || f.vehicle.trim().length > 120) bad.push('vehicle');
  if (!f.interest) bad.push('interest');
  if (!f.country) bad.push('country');
  if (f.country === 'TR') {
    if (!f.city) bad.push('city');
    if (!f.district) bad.push('district');
  }
  if (!f.willingness) bad.push('willingness');
  if (!f.acknowledged) bad.push('acknowledged');
  return bad;
}

/** Tekrar gönderimlerde aynı yanıtın iki kez kaydedilmemesi için sabit kimlik. */
export function newSubmissionId(): string {
  const hex = '0123456789abcdef';
  let s = '';
  for (let i = 0; i < 36; i++) {
    if (i === 8 || i === 13 || i === 18 || i === 23) s += '-';
    else if (i === 14) s += '4';
    else if (i === 19) s += hex[8 + Math.floor(Math.random() * 4)];
    else s += hex[Math.floor(Math.random() * 16)];
  }
  return s;
}

export class SurveyError extends Error {
  constructor(message: string, public kind: 'network' | 'rejected' | 'invalid') {
    super(message);
  }
}

const API = `${SITE}/api/pre-registration`;
// Site, isteğin kendi formundan geldiğini Origin başlığıyla doğrular.
const ORIGIN = SITE;

/** CSRF anahtarını alır (çerez cihazın çerez deposunda saklanır), ardından yanıtı gönderir. */
export async function submitSurvey(f: SurveyForm, id: string): Promise<string> {
  let csrf: string;
  try {
    const r = await fetch(API, { credentials: 'include', cache: 'no-store', headers: { Accept: 'application/json' } });
    if (!r.ok) throw new Error(String(r.status));
    csrf = (await r.json()).csrf;
    if (!csrf) throw new Error('csrf');
  } catch {
    throw new SurveyError('', 'network');
  }

  const body: Record<string, unknown> = {
    name: f.name.trim(),
    email: f.email.trim(),
    customerProfile: f.customerProfile,
    powertrain: f.powertrain,
    vehicle: f.vehicle.trim(),
    primaryNeed: f.primaryNeed,
    timeframe: f.timeframe,
    decisionCriterion: f.decisionCriterion,
    interest: f.interest,
    country: f.country,
    willingness: f.willingness,
    website: '',
    acknowledged: f.acknowledged,
    waitlist: f.waitlist,
    id,
  };
  // Sitede il/ilçe alanları yalnızca Türkiye seçilince gönderilir.
  if (f.country === 'TR') {
    body.city = f.city;
    body.district = f.district;
  }

  let r: Response;
  try {
    r = await fetch(API, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'X-CSRF-Token': csrf, Origin: ORIGIN },
      body: JSON.stringify(body),
    });
  } catch {
    throw new SurveyError('', 'network');
  }
  let result: { message?: string; error?: string } = {};
  try {
    result = await r.json();
  } catch {
    // yanıt JSON değilse aşağıdaki genel mesajlar kullanılır
  }
  if (r.ok) return result.message ?? '';
  throw new SurveyError(result.error ?? '', r.status === 403 ? 'rejected' : 'invalid');
}
