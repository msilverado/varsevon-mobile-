import React from 'react';
import { Image, Text, View } from 'react-native';
import type { ArticleSummary } from '../lib/articles';
import { useTheme } from '../theme';
import { Card } from './ui';

export function ArticleCard({ a, onPress, compact }: { a: ArticleSummary; onPress: () => void; compact?: boolean }) {
  const { p } = useTheme();
  return (
    <Card onPress={onPress} style={{ padding: 0, overflow: 'hidden', gap: 0 }}>
      {!compact && a.image ? (
        <Image source={{ uri: a.image }} accessibilityLabel={a.imageAlt} style={{ width: '100%', aspectRatio: 16 / 10, backgroundColor: p.border }} />
      ) : null}
      <View style={{ padding: 14, gap: 6 }}>
        <Text style={{ color: p.name === 'light' ? '#4F8A1C' : p.accent, fontWeight: '700', fontSize: 13 }}>{a.tag}</Text>
        <Text style={{ color: p.text, fontWeight: '700', fontSize: 17, lineHeight: 23 }}>{a.title}</Text>
        {!compact ? <Text style={{ color: p.muted, fontSize: 15, lineHeight: 21 }} numberOfLines={3}>{a.excerpt}</Text> : null}
        <Text style={{ color: p.muted, fontSize: 13 }}>{a.meta}</Text>
      </View>
    </Card>
  );
}
