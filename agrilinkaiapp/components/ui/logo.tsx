import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Path, Circle, Defs, LinearGradient, Stop, G } from 'react-native-svg';
import { Primary } from '@/constants/theme';

interface LogoProps {
  size?: number;
  color?: string;
}

export const Logo: React.FC<LogoProps> = ({ size = 60, color = Primary }) => {
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 100 100" fill="none">
        <Defs>
          <LinearGradient id="leafGrad" x1="50" y1="20" x2="50" y2="80" gradientUnits="userSpaceOnUse">
            <Stop offset="0" stopColor={color} />
            <Stop offset="1" stopColor="#15803d" />
          </LinearGradient>
          <LinearGradient id="linkGrad" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
            <Stop offset="0" stopColor="#94a3b8" stopOpacity="0.3" />
            <Stop offset="1" stopColor="#94a3b8" stopOpacity="0.1" />
          </LinearGradient>
        </Defs>

        {/* Global Hexagonal Frame (Digital Link) */}
        <Path
          d="M50 5 L88.97 27.5 V72.5 L50 95 L11.03 72.5 V27.5 L50 5Z"
          stroke="#e2e8f0"
          strokeWidth="1"
          strokeDasharray="4 2"
        />

        {/* Central Link Connectors */}
        <G opacity="0.5">
          <Circle cx="50" cy="5" r="2" fill={color} />
          <Circle cx="88.97" cy="27.5" r="2" fill={color} />
          <Circle cx="88.97" cy="72.5" r="2" fill={color} />
          <Circle cx="50" cy="95" r="2" fill={color} />
          <Circle cx="11.03" cy="72.5" r="2" fill={color} />
          <Circle cx="11.03" cy="27.5" r="2" fill={color} />
        </G>

        {/* The Sprout (Agri Link) */}
        <Path
          d="M50 85 C50 85 50 60 50 45"
          stroke={color}
          strokeWidth="4"
          strokeLinecap="round"
        />
        
        {/* Right Leaf */}
        <Path
          d="M50 65 C65 65 75 55 75 40 C75 30 65 20 50 20 C50 20 50 40 50 65Z"
          fill="url(#leafGrad)"
        />

        {/* Left Leaf */}
        <Path
          d="M50 65 C35 65 25 55 25 40 C25 30 35 20 50 20 C50 20 50 40 50 65Z"
          fill={color}
          fillOpacity="0.8"
        />

        {/* AI Dot (Connectivity) */}
        <Circle cx="50" cy="20" r="4" fill="#fff" stroke={color} strokeWidth="2" />
      </Svg>
    </View>
  );
};

export default Logo;
