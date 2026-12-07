// Web sitesindeki assets/ev-game-core.js mantığının TypeScript karşılığı.
export type Pair = [string, string]; // [tr, en]
export type Question = {
  id: string;
  kind: 'concept' | 'truth' | 'math' | string;
  topic: Pair;
  prompt: Pair;
  options: Pair[];
  correct: number;
  explain: Pair;
};

export function shuffle<T>(items: T[], random = Math.random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** Görülmemiş sorulara öncelik vererek bir tur çeker. */
export function draw(pool: Question[], seen: string[] = [], count = 10, random = Math.random): Question[] {
  const ids = new Set(seen);
  const fresh = shuffle(pool.filter((q) => !ids.has(q.id)), random);
  const old = shuffle(pool.filter((q) => ids.has(q.id)), random);
  return [...fresh, ...old].slice(0, Math.min(count, pool.length));
}
