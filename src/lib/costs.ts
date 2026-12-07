// Web sitesindeki assets/first-car.js hesaplarının saf fonksiyon hâli.
export type CostInput = {
  km: number; ev: number; home: number; public: number; petrol: number; diesel: number;
  petrolUse: number; hybridUse: number; dieselUse: number; loss: number; share: number;
};

export const costDefaults: CostInput = {
  km: 1200, ev: 18, home: 4, public: 12, petrol: 55, diesel: 55,
  petrolUse: 7, hybridUse: 4.7, dieselUse: 5.5, loss: 10, share: 80,
};

export function monthlyCosts(i: CostInput) {
  const km = i.km / 100;
  const share = i.share / 100;
  const ev = (km * i.ev) / (1 - i.loss / 100) * (share * i.home + (1 - share) * i.public);
  const petrol = km * i.petrolUse * i.petrol;
  const hybrid = km * i.hybridUse * i.petrol;
  const diesel = km * i.dieselUse * i.diesel;
  return { ev, petrol, hybrid, diesel, saving: petrol - ev };
}

export type RangeInput = { capacity: number; start: number; reserve: number; city: number; highway: number };
export const rangeDefaults: RangeInput = { capacity: 60, start: 80, reserve: 20, city: 16, highway: 22 };

export function rangeKm(r: RangeInput): { city: number; highway: number } | null {
  if (r.capacity <= 0 || r.city <= 0 || r.highway <= 0 || r.start <= r.reserve) return null;
  const energy = (r.capacity * (r.start - r.reserve)) / 100;
  return { city: Math.round((energy / r.city) * 100), highway: Math.round((energy / r.highway) * 100) };
}

export const money = (n: number, locale = 'tr-TR') =>
  new Intl.NumberFormat(locale, { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 }).format(n);
