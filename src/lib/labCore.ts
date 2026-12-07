// Web sitesindeki assets/lab-core.js: ideal kaynak, sabit dirençli yük, seri devre.
export const faults = ['healthy', 'open', 'feed', 'ground'] as const;
export type Fault = (typeof faults)[number];
export type Probe = 'current' | 'lamp' | 'feed' | 'ground';

export const faultNames: Record<Fault, string> = {
  healthy: 'Sağlam devre',
  open: 'Besleme hattı açık',
  feed: 'Beslemede ek direnç',
  ground: 'Dönüşte ek direnç',
};

export const probes: Record<Probe, [string, string]> = {
  current: ['Devre akımı', 'A'],
  lamp: ['Yük üzerindeki gerilim B–C', 'V'],
  feed: ['Besleme gerilim düşümü A–B', 'V'],
  ground: ['Dönüş gerilim düşümü C–0', 'V'],
};

export const reasons: Record<Fault, string> = {
  open: 'Akım sıfır; besleme düşümü kaynak gerilimine eşit.',
  feed: 'Akım var; besleme hattında gerilim düşümü var.',
  ground: 'Akım var; dönüş hattında gerilim düşümü var.',
  healthy: 'Akım var; yük tüm kaynak gerilimini alıyor.',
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
