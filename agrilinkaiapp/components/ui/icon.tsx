/**
 * icon.tsx
 * Thin wrapper around @expo/vector-icons/MaterialIcons.
 * Use this everywhere instead of importing MaterialIcons directly so we
 * have a single place to swap icon sets in the future.
 */

import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React from 'react';

type MaterialIconName = React.ComponentProps<typeof MaterialIcons>['name'];

interface IconProps {
  name: MaterialIconName;
  size?: number;
  color?: string;
  style?: object;
}

export function Icon({ name, size = 24, color = '#136dec', style }: IconProps) {
  return <MaterialIcons name={name} size={size} color={color} style={style} />;
}
