import React, { useEffect, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors, Primary, Radius, Spacing } from '@/constants/theme';
import { Icon } from '@/components/ui/icon';
import { Card } from '@/components/ui/card';
import { fetchFromAPI } from '@/lib/api';

export default function WeatherAlertDetailScreen() {
  const scheme = useColorScheme() ?? 'light';
  const c = Colors[scheme];
  const router = useRouter();
  const { alertId } = useLocalSearchParams<{ alertId: string }>();

  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState<any>(null);

  useEffect(() => {
    loadDetail();
  }, [alertId]);

  const loadDetail = async () => {
    try {
      setLoading(true);
      const data = await fetchFromAPI(`/weather/alert/${alertId || '1'}`);
      setDetail(data);
    } catch (err) {
      console.error('Error loading alert detail:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: c.background, justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color={Primary} />
      </View>
    );
  }

  if (!detail) {
    return (
        <View style={[styles.container, { backgroundColor: c.background, justifyContent: 'center', alignItems: 'center', padding: 24 }]}>
          <Text style={{ color: c.text, textAlign: 'center' }}>Alert details not found.</Text>
          <Pressable onPress={() => router.back()} style={{ marginTop: 16 }}>
             <Text style={{ color: Primary, fontWeight: '700' }}>Go Back</Text>
          </Pressable>
        </View>
      );
  }

  return (
    <View style={[styles.container, { backgroundColor: c.background }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        
        {/* Urgent Banner */}
        <View style={[styles.banner, { backgroundColor: detail.bg || (scheme === 'dark' ? 'rgba(239,68,68,0.1)' : '#fef2f2'), borderColor: detail.color || '#fecaca' }]}>
          <View style={styles.bannerTop}>
            <View style={[styles.warningBox, { backgroundColor: detail.color || '#ef4444' }]}>
              <Icon name={detail.icon || "warning"} size={30} color="#fff" />
            </View>
            <View style={{ flex: 1 }}>
              <View style={styles.metaRow}>
                <View style={[styles.critBadge, { backgroundColor: detail.color || (detail.severity === 'CRITICAL' ? '#ef4444' : Primary) }]}><Text style={styles.critText}>{detail.severity}</Text></View>
                <Text style={[styles.idText, { color: detail.color || '#dc2626' }]}>ID: {detail.id}</Text>
              </View>
              <Text style={[styles.bannerTitle, { color: c.text }]}>{detail.title}</Text>
              <Text style={[styles.bannerSub, { color: c.textMuted }]}>{detail.subtitle}</Text>
            </View>
          </View>
          <View style={[styles.timerRow, { borderTopColor: detail.color || '#fecaca' }]}>
            <Text style={styles.timerLabel}>ESTIMATED ARRIVAL</Text>
            <Text style={[styles.timerValue, { color: detail.color || '#dc2626' }]}>{detail.arrival}<Text style={styles.timerUnit}>{detail.arrivalUnit}</Text></Text>
          </View>
        </View>

        {/* Map Zone */}
        <View style={styles.section}>
          <Card padding={0}>
            <View style={[styles.cardHeader, { borderBottomColor: c.border }]}>
              <View style={styles.cardTitleRow}>
                <Icon name="map" size={18} color={Primary} />
                <Text style={[styles.cardTitle, { color: c.text }]}>Affected Zone Visualization</Text>
              </View>
              <Text style={styles.updateTime}>Updated 2m ago</Text>
            </View>
            <View style={styles.mapWrap}>
              <Image
                source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDQXVsULIlSdC3GtRmOc50ExNzC8TlJc7JgY-mrpLDLNMifAO7GVJTWV1DN4XfW4wYEzIBGPeZf0f_bKSOYdftPm6ilkJGXTgw6qH88eAzYSBhBhwTz8XGtF7OthKYBYIcwvwSvMHYw_m973dhLXal9Khg_gxCr_0qlzlPwVMWzF7p9_DKnKUdLF1Roqdd7w2W6yPPBIqlx-Q34KSo5bldXwa71ndiLHD8MQgcy7fHw4LFkw-Od9Iy2D6edr9wrz2qOSD8cPEYM1vT7' }}
                style={styles.map}
              />
              <View style={styles.mapOverlay} />
              <View style={[styles.legend, { backgroundColor: c.card + 'E6' }]}>
                <View style={styles.legendItem}><View style={[styles.dot, { backgroundColor: '#ef4444' }]} /><Text style={[styles.legendText, { color: c.text }]}>High Risk Zone</Text></View>
                <View style={styles.legendItem}><View style={[styles.dot, { backgroundColor: '#f59e0b' }]} /><Text style={[styles.legendText, { color: c.text }]}>Warning Zone</Text></View>
              </View>
            </View>
            <View style={[styles.cardFooter, { backgroundColor: c.surface }]}>
              <View style={styles.footerInfo}>
                <Icon name="location-on" size={14} color={c.textSubtle} />
                <Text style={[styles.footerText, { color: c.text }]}>{detail.affectedZone}</Text>
              </View>
              <View style={styles.footerInfo}>
                <Icon name="water-drop" size={14} color={c.textSubtle} />
                <Text style={[styles.footerText, { color: c.text }]}>Expected {detail.accumulation}</Text>
              </View>
            </View>
          </Card>
        </View>

        {/* AI Recommendations */}
        <View style={styles.section}>
          <View style={styles.recHeader}>
            <Text style={[styles.sectionTitle, { color: c.text }]}>AI Protective Actions</Text>
            <View style={[styles.confBadge, { backgroundColor: Primary + '10' }]}><Text style={styles.confText}>Confidence: 94%</Text></View>
          </View>
          <View style={styles.recGrid}>
            {detail.actions?.map((act: any, idx: number) => (
              <View key={idx} style={[styles.recCard, { backgroundColor: c.card, borderColor: c.border, borderLeftColor: Primary }]}>
                <View style={styles.recTop}>
                  <Icon name={act.icon} size={22} color={Primary} />
                  <View style={[styles.prioBadge, { backgroundColor: c.surface }]}><Text style={[styles.prioText, { color: c.text }]}>PRIORITY: {act.priority.toUpperCase()}</Text></View>
                </View>
                <Text style={[styles.recTitle, { color: c.text }]}>{act.title}</Text>
                <Text style={[styles.recDesc, { color: c.textMuted }]}>{act.desc}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Sticky Action Button Space */}
        <View style={{ height: 120 }} />
      </ScrollView>

      {/* Footer Action */}
      <View style={[styles.footerAction, { backgroundColor: c.background, borderTopColor: c.border }]}>
        <Pressable 
          style={[styles.mainBtn, { backgroundColor: Primary }]}
          onPress={() => router.back()}
        >
          <Icon name="check-circle" size={20} color="#fff" />
          <Text style={styles.mainBtnText}>Acknowledge & Start Action Plan</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { },
  banner: { margin: 16, padding: 16, borderRadius: Radius.xl, borderWidth: 1, marginTop: 60 },
  bannerTop: { flexDirection: 'row', gap: 16, alignItems: 'flex-start' },
  warningBox: { width: 56, height: 56, borderRadius: Radius.lg, alignItems: 'center', justifyContent: 'center' },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  critBadge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  critText: { color: '#fff', fontSize: 9, fontWeight: '800' },
  idText: { fontSize: 11, fontWeight: '600', color: '#dc2626' },
  bannerTitle: { fontSize: 24, fontWeight: '800' },
  bannerSub: { fontSize: 13, marginTop: 4 },
  timerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 16, paddingTop: 12, borderTopWidth: 1 },
  timerLabel: { fontSize: 11, fontWeight: '700', color: '#64748b' },
  timerValue: { fontSize: 28, fontWeight: '900', color: '#dc2626' },
  timerUnit: { fontSize: 16, fontWeight: '700', marginLeft: 2 },

  section: { paddingHorizontal: 16, paddingBottom: 16 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 14, borderBottomWidth: 1 },
  cardTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cardTitle: { fontSize: 14, fontWeight: '700' },
  updateTime: { fontSize: 11, color: '#94a3b8' },
  mapWrap: { height: 200, position: 'relative' },
  map: { width: '100%', height: '100%' },
  mapOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(239, 68, 68, 0.1)' },
  legend: { position: 'absolute', top: 12, left: 12, padding: 8, borderRadius: 8, gap: 4 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  legendText: { fontSize: 9, fontWeight: '700' },
  cardFooter: { padding: 12, gap: 6 },
  footerInfo: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  footerText: { fontSize: 13 },

  recHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 18, fontWeight: '800' },
  confBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radius.full },
  confText: { color: Primary, fontSize: 11, fontWeight: '700' },
  recGrid: { gap: 12 },
  recCard: { padding: 16, borderRadius: Radius.xl, borderWidth: 1, borderLeftWidth: 4 },
  recTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  prioBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 4 },
  prioText: { fontSize: 9, fontWeight: '800' },
  recTitle: { fontSize: 15, fontWeight: '700' },
  recDesc: { fontSize: 13, marginTop: 4, lineHeight: 19 },

  footerAction: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 16, paddingBottom: 32, borderTopWidth: 1 },
  mainBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 18, borderRadius: Radius.xl },
  mainBtnText: { color: '#fff', fontWeight: '800', fontSize: 15 },
});
