import React from 'react';
import { StyleSheet, View, Text, Pressable } from 'react-native';
import { Icon } from '@/components/ui/icon';
import { Colors, Primary } from '@/constants/theme';

export function SettingsRow({
  iconName, label, value, onPress, showChevron = true, scheme, isLast = false,
}: {
  iconName: any;
  label: string;
  value?: string;
  onPress?: () => void;
  showChevron?: boolean;
  scheme: 'light' | 'dark';
  isLast?: boolean;
}) {
  const c = Colors[scheme];
  return (
    <Pressable
      style={[sRow.wrap, !isLast && { borderBottomWidth: 1, borderBottomColor: c.border }]}
      onPress={onPress}
    >
      <Icon name={iconName} size={22} color={Primary} />
      <View style={{ flex: 1 }}>
        <Text style={[sRow.label, { color: c.textMuted }]}>{label}</Text>
        {value && <Text style={[sRow.value, { color: c.text }]}>{value}</Text>}
      </View>
      {showChevron && <Icon name="chevron-right" size={18} color={c.textSubtle} />}
    </Pressable>
  );
}

const sRow = StyleSheet.create({
  wrap: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  label: { fontSize: 11 },
  value: { fontSize: 14, fontWeight: '500', marginTop: 1 },
});

export function SectionHeader({ title, scheme }: { title: string; scheme: 'light' | 'dark' }) {
  return (
    <Text style={[secH.text, { color: Colors[scheme].textSubtle }]}>{title}</Text>
  );
}

const secH = StyleSheet.create({
  text: { fontSize: 10, fontWeight: '700', letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: 8, paddingHorizontal: 4, marginTop: 12 },
});
