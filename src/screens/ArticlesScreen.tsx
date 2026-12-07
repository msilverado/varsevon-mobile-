import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, ScrollView, TextInput, View } from 'react-native';
import { ArticleCard } from '../components/ArticleCard';
import { Body, Button, Chip } from '../components/ui';
import { useLang } from '../i18n';
import { ArticleSummary, categories, fetchArticles } from '../lib/articles';
import type { ArticlesStackParams } from '../navigation';
import { useTheme } from '../theme';


export default function ArticlesScreen({ navigation, route }: NativeStackScreenProps<ArticlesStackParams, 'ArticleList'>) {
  const { p } = useTheme();
  const { t, lang, li, locale } = useLang();
  const [items, setItems] = useState<ArticleSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [category, setCategory] = useState(route.params?.category ?? 'all');
  const [q, setQ] = useState(route.params?.q ?? '');

  useEffect(() => {
    if (route.params?.category) setCategory(route.params.category);
    if (route.params?.q !== undefined) setQ(route.params.q);
  }, [route.params?.category, route.params?.q]);

  const load = useCallback(async (force = false) => {
    setLoading(true);
    setError(null);
    try { setItems(await fetchArticles(lang, force)); } catch (e: any) { setError(e?.message ?? 'Network error'); }
    finally { setLoading(false); }
  }, [lang]);
  useEffect(() => { load(); }, [load]);

  const filtered = useMemo(() => {
    const norm = (s: string) => s.toLocaleLowerCase(locale);
    const needle = norm(q.trim());
    return items.filter((a) =>
      (category === 'all' || a.category === category) &&
      (!needle || norm(`${a.title} ${a.excerpt} ${a.tag}`).includes(needle)));
  }, [items, category, q, locale]);

  return (
    <View style={{ flex: 1, backgroundColor: p.bg }}>
      <View style={{ paddingHorizontal: 16, paddingTop: 12, gap: 10 }}>
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder={t('Yazılarda ara: şarj, batarya, bakım…', 'Search: charging, battery, maintenance…')}
          placeholderTextColor={p.muted}
          accessibilityLabel={t('Yazılarda ara', 'Search articles')}
          returnKeyType="search"
          style={{ backgroundColor: p.card, borderColor: p.border, borderWidth: 1, borderRadius: 10, padding: 12, fontSize: 16, color: p.text }}
        />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 4 }}>
          {categories.map((c) => <Chip key={c.id} label={c.label[li]} active={category === c.id} onPress={() => setCategory(c.id)} />)}
        </ScrollView>
      </View>
      {error && !items.length ? (
        <View style={{ padding: 16, gap: 12 }}>
          <Body>{t('Yazılar yüklenemedi.', 'Articles could not be loaded.')}</Body>
          <Body muted>{error}</Body>
          <Button title={t('Tekrar dene', 'Try again')} onPress={() => load(true)} />
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(a) => a.slug}
          contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 40 }}
          refreshControl={<RefreshControl refreshing={loading && items.length > 0} onRefresh={() => load(true)} tintColor={p.accent} />}
          ListHeaderComponent={loading && !items.length ? <ActivityIndicator color={p.accent} style={{ marginTop: 24 }} /> :
            <Body muted>{filtered.length} {t('yazı', 'articles')}</Body>}
          ListEmptyComponent={!loading ? <Body muted>{t('Bu arama için yazı bulunamadı.', 'No articles match this search.')}</Body> : undefined}
          renderItem={({ item }) => <ArticleCard a={item} onPress={() => navigation.navigate('Article', { article: item })} />}
        />
      )}
    </View>
  );
}
