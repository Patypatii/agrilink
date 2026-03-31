import React, { useState } from 'react';
import { View, Text, StyleSheet, Dimensions, Pressable } from 'react-native';
import Svg, { Path, Defs, LinearGradient, Stop, Circle, G, Rect, Text as SvgText } from 'react-native-svg';
import { Primary, Radius } from '@/constants/theme';

interface DataPoint {
  day: string;
  price: number;
}

interface LineChartProps {
  data: DataPoint[];
  height?: number;
  width?: number;
  color?: string;
}

export const LineChart: React.FC<LineChartProps> = ({ 
  data, 
  height = 160, 
  width = Dimensions.get('window').width - 64,
  color = Primary 
}) => {
  const [activeIndex, setActiveIndex] = useState<number>(data.length - 1);

  if (!data || data.length < 2) return null;

  const maxPrice = Math.max(...data.map(d => d.price)) * 1.2;
  const minPrice = Math.min(...data.map(d => d.price)) * 0.8;
  const range = maxPrice - minPrice;

  const points = data.map((d, i) => ({
    x: (i / (data.length - 1)) * width,
    y: height - ((d.price - minPrice) / range) * height
  }));

  // Create smooth Bezier path
  const createPath = () => {
    let d = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
        const curr = points[i];
        const next = points[i + 1];
        const cp1x = curr.x + (next.x - curr.x) / 2;
        const cp1y = curr.y;
        const cp2x = curr.x + (next.x - curr.x) / 2;
        const cp2y = next.y;
        d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${next.x} ${next.y}`;
    }
    return d;
  };

  const linePath = createPath();
  const areaPath = `${linePath} L ${width} ${height} L 0 ${height} Z`;

  const activePoint = points[activeIndex];
  const activeData = data[activeIndex];

  return (
    <View style={[styles.container, { width, height }]}>
      <Svg width={width} height={height}>
        <Defs>
          <LinearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={color} stopOpacity="0.3" />
            <Stop offset="1" stopColor={color} stopOpacity="0" />
          </LinearGradient>
        </Defs>

        {/* Area under the line */}
        <Path d={areaPath} fill="url(#grad)" />

        {/* The Sparkline */}
        <Path
          d={linePath}
          fill="none"
          stroke={color}
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Vertical Guide Line */}
        <Path 
          d={`M ${activePoint.x} 0 L ${activePoint.x} ${height}`} 
          stroke={color} 
          strokeWidth="1" 
          strokeDasharray="4,4" 
          strokeOpacity="0.3" 
        />

        {/* Active Point Highlight */}
        <G>
          <Circle
            cx={activePoint.x}
            cy={activePoint.y}
            r="6"
            fill={color}
          />
          <Circle
            cx={activePoint.x}
            cy={activePoint.y}
            r="10"
            fill={color}
            fillOpacity="0.2"
          />
        </G>

        {/* Tooltip */}
        <G x={activePoint.x > width - 60 ? activePoint.x - 70 : activePoint.x - 30} y={activePoint.y - 45}>
          <Rect
            width="60"
            height="32"
            rx="8"
            fill="#1e293b"
            opacity="0.9"
          />
          <SvgText
            x="30"
            y="20"
            fontSize="12"
            fontWeight="bold"
            fill="#ffffff"
            textAnchor="middle"
          >
            {activeData.price} KES
          </SvgText>
        </G>
      </Svg>

      {/* Interaction Layer */}
      <View style={[StyleSheet.absoluteFill, { flexDirection: 'row' }]}>
        {data.map((_, i) => (
          <Pressable
            key={i}
            onPressIn={() => setActiveIndex(i)}
            style={{ flex: 1 }}
          />
        ))}
      </View>

      <View style={styles.labelRow}>
        {data.map((d, i) => (
          <Text 
            key={i} 
            style={[
              styles.label, 
              activeIndex === i && { color: color, fontWeight: '800' }
            ]}
          >
            {d.day}
          </Text>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { marginTop: 10 },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  label: {
    fontSize: 10,
    color: '#94a3b8',
    fontWeight: '600',
  }
});
