// Varsevon'da henüz JSON API olmadığı için yazılar sitenin HTML'inden okunur.
// İleride /api/articles gibi bir uç nokta eklendiğinde yalnızca bu dosya değişir.
export const SITE = 'https://varsevon.com';

export type Category = 'rehber' | 'teknik' | 'rapor' | 'guvenlik' | 'haftalik';
export const categories: { id: Category | 'all'; label: string }[] = [
  { id: 'all', label: 'Tümü' },
  { id: 'rehber', label: 'Müşteri rehberleri' },
  { id: 'teknik', label: 'Teknik bültenler' },
  { id: 'rapor', label: 'Raporlar' },
  { id: 'guvenlik', label: 'Güvenlik' },
  { id: 'haftalik', label: 'Haftanın özeti' },
];

export type ArticleSummary = {
  slug: string;
  url: string;
  category: string;
  tag: string;
  title: string;
  excerpt: string;
  meta: string;
  image?: string;
  imageAlt?: string;
};

const entities: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
export function decode(s: string) {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&([a-z]+);/gi, (m, n) => entities[n.toLowerCase()] ?? m);
}
const text = (s?: string) => (s ? decode(s.replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim() : '');
const abs = (u?: string) => (!u ? undefined : u.startsWith('http') ? u : SITE + u);

export function parseArticleList(html: string): ArticleSummary[] {
  const out: ArticleSummary[] = [];
  const re = /<article class="knowledge-card"([^>]*)>([\s\S]*?)<\/article>/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) {
    const attrs = m[1];
    const body = m[2];
    const href = body.match(/<h3>\s*<a href="([^"]+)"/)?.[1];
    if (!href) continue;
    const img = body.match(/<img[^>]*src="([^"]+)"[^>]*alt="([^"]*)"/);
    out.push({
      slug: href.replace(/^\/dokumanlar\//, '').replace(/\/$/, ''),
      url: abs(href)!,
      category: attrs.match(/data-category="([^"]+)"/)?.[1] ?? '',
      tag: text(body.match(/<span class="tag">([\s\S]*?)<\/span>/)?.[1]),
      title: text(body.match(/<h3>([\s\S]*?)<\/h3>/)?.[1]),
      excerpt: text(body.match(/<\/h3>\s*<p>([\s\S]*?)<\/p>/)?.[1]),
      meta: text(body.match(/<div class="meta">([\s\S]*?)<\/div>/)?.[1]),
      image: abs(img?.[1]),
      imageAlt: img ? text(img[2]) : undefined,
    });
  }
  return out;
}

let cache: { at: number; items: ArticleSummary[] } | null = null;

export async function fetchArticles(force = false): Promise<ArticleSummary[]> {
  if (!force && cache && Date.now() - cache.at < 10 * 60_000) return cache.items;
  const res = await fetch(`${SITE}/dokumanlar/`, { headers: { Accept: 'text/html' } });
  if (!res.ok) throw new Error(`Yazılar yüklenemedi (${res.status})`);
  const items = parseArticleList(await res.text());
  if (!items.length) throw new Error('Yazı listesi okunamadı.');
  cache = { at: Date.now(), items };
  return items;
}

export type ArticleDetail = { title: string; deck: string; meta: string; cover?: string; bodyHtml: string };

export async function fetchArticle(url: string): Promise<ArticleDetail> {
  const res = await fetch(url, { headers: { Accept: 'text/html' } });
  if (!res.ok) throw new Error(`Yazı yüklenemedi (${res.status})`);
  const html = await res.text();
  const start = html.indexOf('<article class="article-body"');
  if (start < 0) throw new Error('Yazı içeriği okunamadı.');
  const srcStart = html.indexOf('<section class="article-sources"', start);
  let end = html.indexOf('</article>', start) + '</article>'.length;
  if (srcStart > 0) {
    const srcEnd = html.indexOf('</section>', srcStart);
    if (srcEnd > 0) end = srcEnd + '</section>'.length;
  }
  return {
    title: text(html.match(/<h1>([\s\S]*?)<\/h1>/)?.[1]),
    deck: text(html.match(/<p class="article-deck">([\s\S]*?)<\/p>/)?.[1]),
    meta: text(html.match(/<div class="meta">([\s\S]*?)<\/div>/)?.[1]),
    cover: abs(html.match(/<img class="article-cover" src="([^"]+)"/)?.[1]),
    bodyHtml: html.slice(start, end).replace(/<script[\s\S]*?<\/script>/g, ''),
  };
}
