/**
 * Health Lab Analysis — Report Breakdown
 * Converted from: designfiles/stitch_farmer_dashboard/health_lab_analysis/code.html
 */

import React from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { fetchFromAPI } from '@/lib/api';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors, Primary, Radius, Spacing } from '@/constants/theme';
import { Icon } from '@/components/ui/icon';
import { Card } from '@/components/ui/card';

function LabMetric({
  title, sub, value, unit, status, statusText, color, barPct, scheme,
}: {
  title: string; sub: string; value: string; unit: string;
  status: 'normal' | 'at-risk'; statusText: string; color: string;
  barPct: number; scheme: 'light' | 'dark';
}) {
  const c = Colors[scheme];
  const statusBg = status === 'normal' ? 'rgba(16,185,129,0.1)' : 'rgba(245,158,11,0.1)';
  const statusColor = status === 'normal' ? '#15803d' : '#b45309';

  return (
    <Card style={mStyles.card}>
      <View style={mStyles.top}>
        <View>
          <Text style={[mStyles.title, { color: c.text }]}>{title}</Text>
          <Text style={[mStyles.sub, { color: c.textMuted }]}>{sub}</Text>
        </View>
        <View style={[mStyles.badge, { backgroundColor: statusBg }]}>
          <Text style={[mStyles.badgeText, { color: statusColor }]}>{statusText}</Text>
        </View>
      </View>
      <View style={mStyles.valRow}>
        <Text style={[mStyles.value, { color: c.text }]}>{value} <Text style={mStyles.unit}>{unit}</Text></Text>
        <View style={[mStyles.track, { backgroundColor: c.surface }]}>
          <View style={[mStyles.fill, { width: `${barPct}%`, backgroundColor: color }]} />
        </View>
      </View>
      <Text style={[mStyles.desc, { color: c.textMuted }]}>
        <Text style={{ fontWeight: '700' }}>What it is: </Text>
        {title === 'Glucose (Fasting)' && 'Glucose is the main sugar found in your blood. It comes from the food you eat and is your body\'s primary source of energy.'}
        {title === 'Hemoglobin (Hb)' && 'Hemoglobin is the protein in your red blood cells that carries oxygen from your lungs to the rest of your body. Low levels can indicate anemia or iron deficiency.'}
        {title === 'Total Cholesterol' && 'Cholesterol is a waxy substance used to build cells. Too much can lead to plaque buildup in arteries.'}
      </Text>
    </Card>
  );
}

const mStyles = StyleSheet.create({
  card: { marginBottom: 12 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  title: { fontSize: 17, fontWeight: '700' },
  sub: { fontSize: 13, fontStyle: 'italic', marginTop: 2 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radius.full },
  badgeText: { fontSize: 11, fontWeight: '700' },
  valRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 12 },
  value: { fontSize: 24, fontWeight: '800' },
  unit: { fontSize: 13, fontWeight: '400' },
  track: { flex: 1, height: 8, borderRadius: 4, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 4 },
  desc: { fontSize: 13, lineHeight: 20 },
});

export default function HealthLabScreen() {
  const scheme = useColorScheme() ?? 'light';
  const c = Colors[scheme];
  const [data, setData] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const loadResults = async () => {
      try {
        const res = await fetchFromAPI('/dashboard/lab-results');
        setData(res);
      } catch (err) {
        console.error('Failed to load lab results:', err);
      } finally {
        setLoading(false);
      }
    };
    loadResults();
  }, []);

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: c.background, justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={Primary} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: c.background }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        
        {/* Upload Section */}
        <View style={styles.section}>
          <Text style={[styles.title, { color: c.text }]}>Soil Health Lab</Text>
          <Text style={[styles.sub, { color: c.textMuted }]}>Get an AI-powered breakdown of your soil test reports.</Text>
          
          <Pressable style={[styles.uploadBox, { backgroundColor: c.card, borderColor: Primary + '4D' }]}>
            <View style={[styles.uploadIcon, { backgroundColor: Primary + '1A' }]}>
              <Icon name="cloud-upload" size={32} color={Primary} />
            </View>
            <Text style={[styles.uploadTitle, { color: c.text }]}>Drop your report here</Text>
            <Text style={[styles.uploadSub, { color: c.textMuted }]}>Supports PDF, JPG, or PNG formats</Text>
            <View style={[styles.uploadBtn, { backgroundColor: Primary }]}>
              <Text style={styles.uploadBtnText}>Select File</Text>
            </View>
          </Pressable>
        </View>

        {/* Recent Analysis */}
        <View style={styles.section}>
          <View style={styles.secHeader}>
            <Text style={[styles.secTitle, { color: c.text }]}>Recent Soil Analysis</Text>
            <View style={[styles.updatedBadge, { backgroundColor: Primary + '1A' }]}>
              <Text style={styles.updatedText}>LAST UPDATED: {data?.updatedAt?.toUpperCase() || 'TODAY'}</Text>
            </View>
          </View>

          {(data?.metrics || []).map((m: any) => (
            <Card key={m.id} style={mStyles.card}>
              <View style={mStyles.top}>
                <View style={{ flex: 1 }}>
                  <Text style={[mStyles.title, { color: c.text }]}>{m.title}</Text>
                  <Text style={[mStyles.sub, { color: c.textMuted }]}>{m.sub}</Text>
                </View>
                <View style={[mStyles.badge, { backgroundColor: m.status === 'normal' ? 'rgba(16,185,129,0.1)' : 'rgba(245,158,11,0.1)' }]}>
                  <Text style={[mStyles.badgeText, { color: m.status === 'normal' ? '#15803d' : '#b45309' }]}>{m.statusText}</Text>
                </View>
              </View>
              <View style={mStyles.valRow}>
                <Text style={[mStyles.value, { color: c.text }]}>{m.value} <Text style={mStyles.unit}>{m.unit}</Text></Text>
                <View style={[mStyles.track, { backgroundColor: c.surface }]}>
                  <View style={[mStyles.fill, { width: `${m.barPct}%`, backgroundColor: m.color }]} />
                </View>
              </View>
              <Text style={[mStyles.desc, { color: c.textMuted }]}>
                <Text style={{ fontWeight: '700' }}>Impact: </Text>
                {m.desc}
              </Text>
            </Card>
          ))}
        </View>

        {/* AI Recommendation */}
        {data?.recommendation && (
          <View style={[styles.section, { paddingBottom: 100 }]}>
            <View style={[styles.recBox, { backgroundColor: Primary + '0D', borderColor: Primary + '33' }]}>
              <Icon name="psychology" size={24} color={Primary} />
              <View style={{ flex: 1 }}>
                <Text style={styles.recLabel}>AI Soil Recommendation</Text>
                <Text style={[styles.recText, { color: c.text }]}>
                  {data.recommendation}
                </Text>
              </View>
            </View>
          </View>
        )}

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { },
  section: { padding: 16 },
  title: { fontSize: 24, fontWeight: '800' },
  sub: { fontSize: 14, marginTop: 4 },

  uploadBox: {
    marginTop: 20, paddingVertical: 40, alignItems: 'center',
    borderRadius: Radius.xl, borderWidth: 2, borderStyle: 'dashed',
  },
  uploadIcon: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  uploadTitle: { fontSize: 18, fontWeight: '800' },
  uploadSub: { fontSize: 14, marginTop: 4, marginBottom: 20 },
  uploadBtn: { paddingHorizontal: 24, paddingVertical: 12, borderRadius: Radius.lg },
  uploadBtnText: { color: '#fff', fontSize: 14, fontWeight: '700' },

  secHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, marginTop: 10 },
  secTitle: { fontSize: 20, fontWeight: '800' },
  updatedBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
  updatedText: { color: Primary, fontSize: 9, fontWeight: '800' },

  recBox: { flexDirection: 'row', gap: 12, padding: 16, borderRadius: Radius.xl, borderWidth: 1 },
  recLabel: { color: Primary, fontSize: 13, fontWeight: '800', marginBottom: 4 },
  recText: { fontSize: 13, lineHeight: 19 },
});
