import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextStyle, View, ViewStyle } from 'react-native';
import { useTheme } from '../theme';

export function Screen({ children, scroll = true }: { children: React.ReactNode; scroll?: boolean }) {
  const { p } = useTheme();
  if (!scroll) return <View style={{ flex: 1, backgroundColor: p.bg }}>{children}</View>;
  return (
    <ScrollView style={{ flex: 1, backgroundColor: p.bg }} contentContainerStyle={{ padding: 16, paddingBottom: 40, gap: 14 }}>
      {children}
    </ScrollView>
  );
}

export function Card({ children, style, onPress }: { children: React.ReactNode; style?: ViewStyle; onPress?: () => void }) {
  const { p } = useTheme();
  const s = [styles.card, { backgroundColor: p.card, borderColor: p.border }, style];
  if (onPress)
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [...s, pressed && { opacity: 0.8 }]} accessibilityRole="button">
        {children}
      </Pressable>
    );
  return <View style={s}>{children}</View>;
}

export function Eyebrow({ children, style }: { children: React.ReactNode; style?: TextStyle }) {
  const { p } = useTheme();
  return <Text style={[styles.eyebrow, { color: p.name === 'light' ? '#4F8A1C' : p.accent }, style]}>{children}</Text>;
}

export function H1({ children }: { children: React.ReactNode }) {
  const { p } = useTheme();
  return <Text style={[styles.h1, { color: p.text }]} accessibilityRole="header">{children}</Text>;
}

export function H2({ children, style }: { children: React.ReactNode; style?: TextStyle }) {
  const { p } = useTheme();
  return <Text style={[styles.h2, { color: p.text }, style]} accessibilityRole="header">{children}</Text>;
}

export function Body({ children, muted, style }: { children: React.ReactNode; muted?: boolean; style?: TextStyle }) {
  const { p } = useTheme();
  return <Text style={[styles.body, { color: muted ? p.muted : p.text }, style]}>{children}</Text>;
}

export function Button({ title, onPress, variant = 'primary', disabled }: {
  title: string; onPress: () => void; variant?: 'primary' | 'secondary'; disabled?: boolean;
}) {
  const { p } = useTheme();
  const primary = variant === 'primary';
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.button,
        primary ? { backgroundColor: p.accent } : { borderWidth: 1.5, borderColor: p.border, backgroundColor: p.card },
        (pressed || disabled) && { opacity: disabled ? 0.45 : 0.85 },
      ]}
    >
      <Text style={[styles.buttonText, { color: primary ? p.accentText : p.text }]}>{title}</Text>
    </Pressable>
  );
}

export function Chip({ label, active, onPress }: { label: string; active?: boolean; onPress: () => void }) {
  const { p } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: !!active }}
      style={[styles.chip, { borderColor: active ? p.accent : p.border, backgroundColor: active ? p.accent : p.card }]}
    >
      <Text style={{ color: active ? p.accentText : p.text, fontWeight: '600', fontSize: 14 }}>{label}</Text>
    </Pressable>
  );
}

export const styles = StyleSheet.create({
  card: { borderRadius: 14, borderWidth: 1, padding: 16, gap: 8 },
  eyebrow: { fontSize: 12, fontWeight: '800', letterSpacing: 1.2 },
  h1: { fontSize: 30, fontWeight: '800', lineHeight: 36 },
  h2: { fontSize: 20, fontWeight: '700', lineHeight: 26 },
  body: { fontSize: 16, lineHeight: 23 },
  button: { borderRadius: 10, paddingVertical: 14, paddingHorizontal: 18, alignItems: 'center', justifyContent: 'center', minHeight: 48 },
  buttonText: { fontSize: 16, fontWeight: '700' },
  chip: { borderWidth: 1.5, borderRadius: 999, paddingVertical: 8, paddingHorizontal: 14, minHeight: 40, justifyContent: 'center' },
});
