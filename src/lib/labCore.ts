// Web sitesindeki assets/lab-core.js: ideal kaynak, sabit dirençli yük, seri devre.
export const faults = ['healthy', 'open', 'feed', 'ground'] as const;
export type Fault = (typeof faults)[number];
export type Probe = 'current' | 'lamp' | 'feed' | 'ground';

// Metinler [Türkçe, English] çiftleridir (sitedeki assets/lab.js ile aynı).
export const faultNames: Record<Fault, [string, string]> = {
  healthy: ['Sağlam devre', 'Healthy circuit'],
  open: ['Besleme hattı açık', 'Open feed'],
  feed: ['Beslemede ek direnç', 'Added feed resistance'],
  ground: ['Dönüşte ek direnç', 'Added return resistance'],
};

export const probes: Record<Probe, [[string, string], string]> = {
  current: [['Devre akımı', 'Circuit current'], 'A'],
  lamp: [['Yük üzerindeki gerilim B–C', 'Load voltage B–C'], 'V'],
  feed: [['Besleme gerilim düşümü A–B', 'Feed voltage drop A–B'], 'V'],
  ground: [['Dönüş gerilim düşümü C–0', 'Return voltage drop C–0'], 'V'],
};

export const reasons: Record<Fault, [string, string]> = {
  open: ['Akım sıfır; besleme düşümü kaynak gerilimine eşit.', 'Zero current; feed drop equals source voltage.'],
  feed: ['Akım var; besleme hattında gerilim düşümü var.', 'Current flows; the feed has a voltage drop.'],
  ground: ['Akım var; dönüş hattında gerilim düşümü var.', 'Current flows; the return has a voltage drop.'],
  healthy: ['Akım var; yük tüm kaynak gerilimini alıyor.', 'Current flows; the load receives all source voltage.'],
};

export function solve(fault: Fault = 'healthy', supply = 12, load = 6) {
  if (!faults.includes(fault) || !(supply > 0) || !(load > 0)) throw Error('Invalid circuit');
  const rf = fault === 'feed' ? 6 : 0;
  const rg = fault === 'ground' ? 6 : 0;
  const current = fault === 'open' ? 0 : supply / (load + rf + rg);
  const a = supply;
  const b = fault === 'open' ? 0 : supply - current * rf;
  const c = current * rg;
  return { supply, current, a, b, c, lamp: b - c, feed: a - b, ground: c, power: current * current * load };
}

/** Seçilen ölçümler hipotezi destekliyor mu? */
export function supported(fault: Fault, measurements: Probe[]) {
  if (fault === 'open' || fault === 'feed') return measurements.includes('feed') && measurements.includes('current');
  if (fault === 'ground') return measurements.includes('ground') && measurements.includes('current');
  return measurements.includes('lamp') && measurements.includes('current');
}
