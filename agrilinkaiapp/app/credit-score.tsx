/**
 * Credit Score Breakdown — Gauge and Factors
 * Converted from: designfiles/stitch_farmer_dashboard/credit_score_breakdown/code.html
 */

import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors, Primary, Radius, Spacing } from '@/constants/theme';
import { Icon } from '@/components/ui/icon';
import { Card } from '@/components/ui/card';

import { fetchFromAPI } from '@/lib/api';
import { RefreshControl } from 'react-native';

/** Gauge Component with improved semi-circle visual */
function Gauge({ score, max, size, level, scheme }: { score: number; max: number; size: number; level: string; scheme: 'light' | 'dark' }) {
  const c = Colors[scheme];
  const strokeWidth = 16;
  const radius = size / 2;
  const percentage = Math.min((score / max) * 100, 100);
  
  return (
    <View style={[styles.gaugeBox, { width: size, height: size }]}>
      {/* Background Ring */}
      <View style={[styles.gaugeOuter, { 
        width: size, 
        height: size, 
        borderRadius: radius, 
        borderWidth: strokeWidth,
        borderColor: c.surface 
      }]} />
      
      {/* Progress Ring (Simplified but visible) */}
      <View style={[styles.gaugeProgress, {
        width: size,
        height: size,
        position: 'absolute',
        borderRadius: radius,
        borderWidth: strokeWidth,
        borderColor: Primary,
        borderLeftColor: 'transparent',
        borderBottomColor: percentage > 50 ? Primary : 'transparent',
        borderRightColor: percentage > 75 ? Primary : 'transparent',
        transform: [{ rotate: '-45deg' }]
      }]} />

      <View style={styles.scoreTextOverlay}>
        <Text style={[styles.scoreNum, { color: c.text }]}>{score}</Text>
        <Text style={[styles.scoreLevel, { color: Primary }]}>{level}</Text>
      </View>
    </View>
  );
}

function ScoreFactor({ title, desc, pct, scheme }: { title: string; desc: string; pct: number; scheme: 'light' | 'dark' }) {
  const c = Colors[scheme];
  return (
    <View style={fStyles.container}>
      <View style={fStyles.header}>
        <View>
          <Text style={[fStyles.title, { color: c.text }]}>{title}</Text>
          <Text style={[fStyles.desc, { color: c.textMuted }]}>{desc}</Text>
        </View>
        <Text style={[fStyles.pct, { color: Primary }]}>{pct}%</Text>
      </View>
      <View style={[fStyles.track, { backgroundColor: c.surface }]}>
        <View style={[fStyles.fill, { width: `${pct}%`, backgroundColor: Primary }]} />
      </View>
    </View>
  );
}

const fStyles = StyleSheet.create({
  container: { gap: 8 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  title: { fontSize: 14, fontWeight: '700' },
  desc: { fontSize: 11, fontStyle: 'italic' },
  pct: { fontSize: 14, fontWeight: '800' },
  track: { height: 10, borderRadius: 5, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 5 },
});

export default function CreditScoreScreen() {
  const scheme = useColorScheme() ?? 'light';
  const c = Colors[scheme];

  const [data, setData] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);
  const [refreshing, setRefreshing] = React.useState(false);

  const loadData = async () => {
    try {
      const financeData = await fetchFromAPI('/finance/score');
      setData(financeData);
    } catch (error) {
      console.error('Failed to load finance data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  React.useEffect(() => {
    loadData();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  if (loading && !refreshing) {
    return (
      <View style={[styles.container, { backgroundColor: c.background, alignItems: 'center', justifyContent: 'center' }]}>
        <Text style={{ color: c.textMuted }}>Loading financial data...</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: c.background }]}>
      <ScrollView 
        showsVerticalScrollIndicator={false} 
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        
        {/* Gauge Section */}
        <View style={[styles.gaugeSec, { borderBottomColor: c.surface }]}>
          <Gauge 
            score={data?.score || 0} 
            max={data?.maxScore || 1000} 
            size={200} 
            level={data?.level || 'GOOD'}
            scheme={scheme} 
          />
          <Text style={[styles.caption, { color: c.textMuted }]}>
            Your score is higher than <Text style={{ fontWeight: '700', color: c.text }}>{data?.percentile || 0}%</Text> of farmers in your region. You qualify for <Text style={{ fontWeight: '700', color: c.text }}>{data?.tier || 'Standard'}</Text> financing rates.
          </Text>
        </View>

        {/* Factors */}
        <View style={styles.section}>
          <Text style={[styles.secTitle, { color: c.text }]}>Score Factors</Text>
          <View style={styles.factorList}>
            {(data?.factors || []).map((f: any) => (
              <ScoreFactor key={f.title} {...f} scheme={scheme} />
            ))}
          </View>
        </View>

        {/* Tips */}
        <View style={styles.section}>
          <View style={[styles.tipsBox, { backgroundColor: Primary + '0D', borderColor: Primary + '1A' }]}>
            <View style={styles.tipsHeader}>
              <Icon name="lightbulb" size={20} color={Primary} />
              <Text style={[styles.secTitle, { color: c.text, marginBottom: 0 }]}>Tips to Improve</Text>
            </View>
            
            <View style={styles.tipCardList}>
              {(data?.tips || []).map((tip: any) => (
                <View key={tip.id} style={[styles.tipCard, { backgroundColor: c.card }]}>
                  <View style={[styles.tipIcon, { backgroundColor: Primary + '33' }]}>
                    <Icon name={tip.icon} size={20} color={Primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                      <Text style={[styles.tipTitle, { color: c.text }]}>{tip.title}</Text>
                      <Text style={{ fontSize: 11, fontWeight: '700', color: '#10b981' }}>{tip.impact}</Text>
                    </View>
                    <Text style={[styles.tipDesc, { color: c.textMuted }]}>{tip.desc}</Text>
                  </View>
                </View>
              ))}
            </View>

            <Pressable style={[styles.tipsBtn, { backgroundColor: Primary }]}>
              <Text style={styles.tipsBtnText}>View Financial Tips</Text>
            </Pressable>
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { },
  gaugeSec: { padding: 40, alignItems: 'center', borderBottomWidth: 1 },
  gaugeBox: { width: 200, height: 200, alignItems: 'center', justifyContent: 'center', position: 'relative' },
  gaugeOuter: { position: 'absolute' },
  gaugeProgress: { position: 'absolute' },
  scoreTextOverlay: { position: 'absolute', alignItems: 'center' },
  scoreNum: { fontSize: 52, fontWeight: '900', letterSpacing: -2 },
  scoreLevel: { fontSize: 13, fontWeight: '800', color: Primary, letterSpacing: 2, marginTop: -4 },
  caption: { textAlign: 'center', fontSize: 14, marginTop: 24, lineHeight: 22, maxWidth: 280 },

  section: { padding: 24 },
  secTitle: { fontSize: 19, fontWeight: '800', marginBottom: 24 },
  factorList: { gap: 24 },

  tipsBox: { padding: 24, borderRadius: Radius.xl, borderWidth: 1, gap: 16 },
  tipsHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  tipCardList: { gap: 12 },
  tipCard: { flexDirection: 'row', gap: 16, padding: 12, borderRadius: Radius.lg, elevation: 1, boxShadow: '0 1px 2px rgba(0,0,0,0.1)' },
  tipIcon: { width: 36, height: 36, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  tipTitle: { fontSize: 14, fontWeight: '700' },
  tipDesc: { fontSize: 12, marginTop: 4 },
  tipsBtn: { marginTop: 8, height: 54, borderRadius: Radius.lg, alignItems: 'center', justifyContent: 'center' },
  tipsBtnText: { color: '#fff', fontSize: 15, fontWeight: '800' },
});
