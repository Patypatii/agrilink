/**
 * badge.tsx
 * Coloured pill label — e.g. "✓ Optimal Crop Health"
 */

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Icon } from './icon';
import type MaterialIcons from '@expo/vector-icons/MaterialIcons';

type MaterialIconName = React.ComponentProps<typeof MaterialIcons>['name'];

interface BadgeProps {
  label: string;
  color?: string;        // text + icon colour
  background?: string;  // background colour
  icon?: MaterialIconName;
}

export function Badge({
  label,
  color = '#10b981',
  background = 'rgba(16,185,129,0.1)',
  icon = 'check-circle',
}: BadgeProps) {
  return (
    <View style={[styles.container, { backgroundColor: background }]}>
      <Icon name={icon} size={14} color={color} />
      <Text style={[styles.label, { color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 9999,
    alignSelf: 'flex-start',
  },
  label: {
    fontSize: 13,
    fontWeight: '500',
  },
});
