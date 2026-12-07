import React, { useEffect, useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { useLang } from '../i18n';
import { useTheme } from '../theme';

export function NumberField({ label, value, onChange, min = 0, max }: {
  label: string; value: number; onChange: (n: number) => void; min?: number; max?: number;
}) {
  const { p } = useTheme();
  const { lang } = useLang();
  // Türkçede ondalık ayırıcı virgül, İngilizcede nokta; giriş her ikisini de kabul eder.
  const show = (n: number) => (lang === 'tr' ? String(n).replace('.', ',') : String(n));
  const [raw, setRaw] = useState(show(value));
  useEffect(() => {
    if (Number(raw.replace(',', '.')) !== value) setRaw(show(value));
    else setRaw((r) => (lang === 'tr' ? r.replace('.', ',') : r.replace(',', '.')));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, lang]);
  const n = Number(raw.replace(',', '.'));
  const invalid = raw.trim() === '' || !Number.isFinite(n) || n < min || (max !== undefined && n > max);
  return (
    <View style={{ flexBasis: '47%', flexGrow: 1, gap: 4 }}>
      <Text style={{ color: p.muted, fontSize: 13, fontWeight: '600' }}>{label}</Text>
      <TextInput
        value={raw}
        keyboardType="decimal-pad"
        accessibilityLabel={label}
        onChangeText={(s) => {
          setRaw(s);
          const v = Number(s.replace(',', '.'));
          if (s.trim() !== '' && Number.isFinite(v) && v >= min && (max === undefined || v <= max)) onChange(v);
        }}
        style={{
          borderWidth: 1.5, borderColor: invalid ? p.danger : p.border, borderRadius: 10,
          padding: 10, fontSize: 17, color: p.text, backgroundColor: p.bg,
        }}
      />
    </View>
  );
}
