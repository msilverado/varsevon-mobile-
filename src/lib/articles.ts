// Varsevon'da henüz JSON API olmadığı için yazılar sitenin HTML'inden okunur.
// İleride /api/articles gibi bir uç nokta eklendiğinde yalnızca bu dosya değişir.
export const SITE = 'https://varsevon.com';

export type Lang = 'tr' | 'en';
/** İngilizce sayfalar sitede /en/ altında yayınlanır. */
export const sitePath = (lang: Lang, path: string) => `${SITE}${lang === 'en' ? '/en' : ''}${path}`;

export type Category = 'rehber' | 'teknik' | 'rapor' | 'guvenlik' | 'haftalik';
export const categories: { id: Category | 'all'; label: [string, string] }[] = [
  { id: 'all', label: ['Tümü', 'All'] },
  { id: 'rehber', label: ['Müşteri rehberleri', 'Owner guides'] },
  { id: 'teknik', label: ['Teknik bültenler', 'Technical bulletins'] },
  { id: 'rapor', label: ['Raporlar', 'Reports'] },
  { id: 'guvenlik', label: ['Güvenlik', 'Safety'] },
  { id: 'haftalik', label: ['Haftanın özeti', 'Weekly review'] },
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
      slug: href.replace(/^(\/en)?\/dokumanlar\//, '').replace(/\/$/, ''),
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

const cache: Partial<Record<Lang, { at: number; items: ArticleSummary[] }>> = {};

export async function fetchArticles(lang: Lang = 'tr', force = false): Promise<ArticleSummary[]> {
  const c = cache[lang];
  if (!force && c && Date.now() - c.at < 10 * 60_000) return c.items;
  const res = await fetch(sitePath(lang, '/dokumanlar/'), { headers: { Accept: 'text/html' } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const items = parseArticleList(await res.text());
  if (!items.length) throw new Error(lang === 'en' ? 'Could not read the article list.' : 'Yazı listesi okunamadı.');
  cache[lang] = { at: Date.now(), items };
  return items;
}

export type ArticleDetail = {
  title: string; deck: string; meta: string; cover?: string; bodyHtml: string;
  /** İngilizce sayfalar çoğunlukla Türkçe yazının özetidir; tam metnin adresi burada tutulur. */
  originalUrl?: string;
};

/** /en/ özet sayfası: başlık, meta ve özet uygulamada gösterilir; geri kalanı gövde olur. */
function parseSummary(html: string): ArticleDetail | null {
  const start = html.indexOf('<section class="wrap legal english-summary"');
  if (start < 0) return null;
  const end = html.indexOf('</section>', start);
  let body = html.slice(html.indexOf('>', start) + 1, end);
  const deckEnd = body.indexOf('</p>', body.indexOf('class="article-deck"'));
  if (deckEnd > 0) body = body.slice(deckEnd + 4);
  body = body.replace(/<a href="\/en\/dokumanlar\/">[^<]*<\/a>\s*$/, '');
  const original = body.match(/data-original-language="tr" href="([^"]+)"/)?.[1];
  return {
    title: text(html.match(/<h1>([\s\S]*?)<\/h1>/)?.[1]),
    deck: text(html.match(/<p class="article-deck">([\s\S]*?)<\/p>/)?.[1]),
    meta: text(html.match(/<p class="meta">([\s\S]*?)<\/p>/)?.[1]),
    bodyHtml: body.replace(/<script[\s\S]*?<\/script>/g, ''),
    originalUrl: abs(original),
  };
}

export async function fetchArticle(url: string): Promise<ArticleDetail> {
  const res = await fetch(url, { headers: { Accept: 'text/html' } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const html = await res.text();
  const start = html.indexOf('<article class="article-body"');
  if (start < 0) {
    const summary = parseSummary(html);
    if (summary) return summary;
    throw new Error('Yazı içeriği okunamadı. / Could not read the article.');
  }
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
