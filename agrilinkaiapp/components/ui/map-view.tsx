import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Icon } from '@/components/ui/icon';

export default function MapViewComponent({ children, style, initialRegion, region }: any) {
  return (
    <View style={[style, styles.webPlaceholder]}>
      <Icon name="map" size={40} color="#94a3b8" />
      <Text style={styles.text}>Map view is currently available on mobile only</Text>
    </View>
  );
}

export function MarkerComponent({ coordinate, title, description, pinColor }: any) {
  return null;
}

const styles = StyleSheet.create({
  webPlaceholder: {
    backgroundColor: '#f8fafc',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    gap: 12,
  },
  text: {
    color: '#64748b',
    fontSize: 14,
    textAlign: 'center',
    fontWeight: '600',
  },
});
