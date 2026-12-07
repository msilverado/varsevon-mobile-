import { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as WebBrowser from 'expo-web-browser';
import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, Share, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { Body, Button } from '../components/ui';
import { useLang } from '../i18n';
import { ArticleDetail, fetchArticle, SITE } from '../lib/articles';
import type { ArticlesStackParams } from '../navigation';
import { Palette, useTheme } from '../theme';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function page(d: ArticleDetail, tag: string, p: Palette, lang: string) {
  const link = p.name === 'light' ? '#2F6B0F' : p.accent;
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>
:root{color-scheme:${p.name === 'light' ? 'light' : 'dark'}}
body{margin:0;padding:18px 18px 48px;background:${p.bg};color:${p.text};font:17px/1.6 -apple-system,system-ui,Roboto,"Segoe UI",sans-serif;-webkit-text-size-adjust:100%}
.tag{color:${link};font-weight:700;font-size:14px;margin:0 0 6px}
h1{font-size:26px;line-height:1.25;margin:0 0 10px}
h2{font-size:21px;line-height:1.3;margin:28px 0 8px}
h3{font-size:18px}
.deck{font-size:18px;color:${p.muted};margin:0 0 10px}
.meta{font-size:14px;color:${p.muted};margin-bottom:14px}
img{max-width:100%;height:auto;border-radius:12px}
a{color:${link}}
.scope-note,.article-sources,aside{background:${p.card};border:1px solid ${p.border};border-radius:12px;padding:12px 16px;margin:16px 0}
.article-sources small{display:block;color:${p.muted};font-size:13px}
.article-sources li{margin-bottom:10px}
table{border-collapse:collapse;width:100%;display:block;overflow-x:auto}
td,th{border:1px solid ${p.border};padding:6px 8px;font-size:15px}
.citation{text-decoration:none;font-size:13px}
.notice{background:${p.card};border:1px solid ${p.border};border-left:4px solid ${p.accent};border-radius:12px;padding:12px 16px;margin:16px 0}
.button{display:inline-block;margin-top:6px;padding:10px 14px;border-radius:9px;background:${p.accent};color:${p.accentText};font-weight:700;text-decoration:none}
</style></head><body>
<p class="tag">${esc(tag)}</p><h1>${esc(d.title)}</h1>
${d.deck ? `<p class="deck">${esc(d.deck)}</p>` : ''}<div class="meta">${esc(d.meta)}</div>
${d.cover ? `<img src="${d.cover}" alt="">` : ''}
${d.bodyHtml}
</body></html>`;
}

export default function ArticleScreen({ route, navigation }: NativeStackScreenProps<ArticlesStackParams, 'Article'>) {
  const { article } = route.params;
  const { p } = useTheme();
  const { t, lang } = useLang();
  const [detail, setDetail] = useState<ArticleDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    setError(null);
    fetchArticle(article.url).then(setDetail).catch((e) => setError(e?.message ?? 'Network error'));
  };
  useEffect(load, [article.url]);

  useEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <Pressable accessibilityRole="button" hitSlop={10}
          onPress={() => Share.share({ message: `${article.title}\n${article.url}`, url: article.url })}>
          <Text style={{ color: p.headerText, fontWeight: '700', fontSize: 16 }}>{t('Paylaş', 'Share')}</Text>
        </Pressable>
      ),
    });
  }, [navigation, article, p, t]);

  const html = useMemo(() => (detail ? page(detail, article.tag, p, lang) : ''), [detail, article.tag, p, lang]);

  if (error)
    return (
      <View style={{ flex: 1, padding: 16, gap: 12, backgroundColor: p.bg }}>
        <Body>{t('Yazı yüklenemedi.', 'The article could not be loaded.')}</Body>
        <Body muted>{error}</Body>
        <Button title={t('Tekrar dene', 'Try again')} onPress={load} />
        <Button title={t('Tarayıcıda aç', 'Open in browser')} variant="secondary" onPress={() => WebBrowser.openBrowserAsync(article.url)} />
      </View>
    );
  if (!detail)
    return <View style={{ flex: 1, justifyContent: 'center', backgroundColor: p.bg }}><ActivityIndicator color={p.accent} /></View>;

  return (
    <WebView
      originWhitelist={['*']}
      source={{ html, baseUrl: article.url }}
      style={{ backgroundColor: p.bg }}
      onShouldStartLoadWithRequest={(req) => {
        // İlk yükleme ve sayfa içi çapalar WebView'de kalır; diğer bağlantılar uygulama içi tarayıcıda açılır.
        if (req.url === 'about:blank' || req.url.startsWith(article.url + '#') || req.url === article.url) return true;
        // İngilizce özetteki "Türkçe tam metni oku" bağlantısı: Türkçe yazıyı uygulama içinde aç.
        if (detail?.originalUrl && req.url.split('#')[0] === detail.originalUrl) {
          navigation.push('Article', { article: { ...article, url: detail.originalUrl, tag: article.tag } });
          return false;
        }
        if (req.url.startsWith('http')) {
          WebBrowser.openBrowserAsync(req.url.startsWith('/') ? SITE + req.url : req.url);
          return false;
        }
        return false;
      }}
    />
  );
}
