/**
 * Home — Farmer Dashboard
 * Converted from: designfiles/stitch_farmer_dashboard/farmer_dashboard/code.html
 */

import React from 'react';
import {
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors, Primary, PrimaryMuted, Radius, Spacing } from '@/constants/theme';
import { Header } from '@/components/ui/header';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Icon } from '@/components/ui/icon';
import { fetchFromAPI } from '@/lib/api';
import { getUser } from '@/lib/auth';
import { LineChart } from '@/components/ui/line-chart';

export default function DashboardScreen() {
  const scheme = useColorScheme() ?? 'light';
  const c = Colors[scheme];
  const router = useRouter();

  const [insights, setInsights] = React.useState<any[]>([]);
  const [bars, setBars] = React.useState<any[]>([]);
  const [stats, setStats] = React.useState<any>(null);
  const [user, setUser] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);
  const [refreshing, setRefreshing] = React.useState(false);
  const [selectedCrop, setSelectedCrop] = React.useState('Wheat');
  const [trendsLoading, setTrendsLoading] = React.useState(false);

  const fetchTrends = async (crop: string) => {
    setTrendsLoading(true);
    try {
      const data = await fetchFromAPI(`/dashboard/trends?crop=${crop}`);
      setBars(data);
    } catch (error) {
      console.error('Failed to fetch trends:', error);
    } finally {
      setTrendsLoading(false);
    }
  };

  const loadDashboard = async () => {
    try {
      setLoading(true);
      const [insightsData, statsData, userData] = await Promise.all([
        fetchFromAPI('/dashboard/insights'),
        fetchFromAPI('/dashboard/stats'),
        getUser().catch(() => null)
      ]);
      
      setUser(userData || { name: 'Farmer' });
      setStats(statsData);
      
      // Fetch initial trends
      await fetchTrends(selectedCrop);
      
      const mappedInsights = insightsData.map((item: any) => ({
        ...item,
        onPress: item.title.includes('AI') || item.title.includes('Health') ? () => router.push('/advice') :
                 item.title.includes('Market') ? () => router.push('/markets') :
                 item.title.includes('Yield') || item.title.includes('Fore') ? () => router.push('/financing') : undefined
      }));
      setInsights(mappedInsights);
    } catch (error) {
      console.error('Failed to load dashboard:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadDashboard();
  };

  React.useEffect(() => {
    loadDashboard();
  }, []);

  React.useEffect(() => {
    if (!loading) { // Avoid double fetch on initial load
      fetchTrends(selectedCrop);
    }
  }, [selectedCrop]);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: c.background }]} edges={['top']}>
      <Header />
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Primary} />
        }
      >
        {/* ── Hero / Weather Card ─────────────────────────────────── */}
        <View style={styles.section}>
          <Pressable onPress={() => router.push('/weather-alerts')}>
            <Card>
              <View style={styles.heroRow}>
                {/* Weather icon */}
                <View style={[styles.weatherBox, { backgroundColor: PrimaryMuted }]}>
                  <Icon name="wb-sunny" size={36} color={Primary} />
                  <Text style={[styles.weatherTemp, { color: Primary }]}>{stats?.weather?.temp || '28°C'}</Text>
                </View>
 
                {/* Welcome text */}
                <View style={styles.heroText}>
                  <Text style={[styles.heroTitle, { color: c.text }]}>
                    Welcome back, {user?.fullName?.split(' ')[0] || 'Farmer'}
                  </Text>
                  <Text style={[styles.heroSub, { color: c.textMuted }]}>
                    {stats?.weather?.condition || 'Sunny skies'} today • Soil moisture: {stats?.weather?.moisture || '72%'}
                  </Text>
                  <Badge label="Optimal Crop Health" />
                </View>
              </View>

              {/* Stats strip */}
              <View style={[styles.statsRow, { borderTopColor: c.border }]}>
                <View style={styles.statItem}>
                  <Text style={[styles.statLabel, { color: c.textMuted }]}>CROPS</Text>
                  <Text style={[styles.statValue, { color: c.text }]}>{stats?.farmers?.value || '12.4 Ha'}</Text>
                </View>
                <View style={[styles.statDivider, { backgroundColor: c.border }]} />
                <View style={styles.statItem}>
                  <Text style={[styles.statLabel, { color: c.textMuted }]}>YIELD FORECAST</Text>
                  <Text style={[styles.statValue, { color: c.text }]}>{stats?.yield?.value || '+12%'}</Text>
                </View>
              </View>
            </Card>
          </Pressable>
        </View>

        {/* ── Quick Insights ──────────────────────────────────────── */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: c.text }]}>Quick Insights</Text>
          <View style={styles.insightGrid}>
            {insights.map((item) => (
              <Pressable
                key={item.id}
                style={({ pressed }) => [
                  styles.insightCard,
                  item.primary
                    ? { backgroundColor: Primary }
                    : { backgroundColor: c.card, borderWidth: 1, borderColor: c.border },
                  pressed && { opacity: 0.85 },
                ]}
                onPress={item.onPress}
              >
                <View style={styles.insightTop}>
                  <Icon name={item.icon} size={30} color={item.primary ? '#fff' : Primary} />
                  <Icon name="chevron-right" size={18} color={item.primary ? '#fff' : c.textSubtle} />
                </View>
                <Text style={[styles.insightTitle, { color: item.primary ? '#fff' : c.text }]}>
                  {item.title}
                </Text>
                <Text style={[styles.insightDesc, { color: item.primary ? 'rgba(255,255,255,0.8)' : c.textMuted }]}>
                  {item.desc}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* ── Crop Price Trends ───────────────────────────────────── */}
        <View style={styles.section}>
          <Card style={{ marginBottom: 0 }}>
            <View style={styles.chartHeader}>
              <View>
                <Text style={[styles.cardTitle, { color: c.text }]}>Crop Price Trends</Text>
                <Text style={[styles.cardSub, { color: c.textMuted }]}>Market movement for {selectedCrop}</Text>
              </View>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.cropSelector}>
              {['Wheat', 'Maize', 'Beans', 'Coffee', 'Tea'].map((crop) => (
                <Pressable
                  key={crop}
                  onPress={() => setSelectedCrop(crop)}
                  style={[
                    styles.cropChip,
                    { backgroundColor: c.surface, borderColor: c.border },
                    selectedCrop === crop && { backgroundColor: Primary, borderColor: Primary }
                  ]}
                >
                  <Text style={[styles.cropChipText, { color: c.textMuted }, selectedCrop === crop && { color: '#fff' }]}>
                    {crop}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>

            <View style={styles.chartContainer}>
              {trendsLoading ? (
                <ActivityIndicator color={Primary} />
              ) : (
                <LineChart data={bars} color={Primary} />
              )}
            </View>
          </Card>
        </View>

        {/* ── Farm Map Overview ───────────────────────────────────── */}
        <View style={[styles.section, { marginBottom: 32 }]}>
          <Card>
            <Text style={[styles.cardTitle, { color: c.text, marginBottom: Spacing.md }]}>
              Farm Map Overview
            </Text>
            <View style={[styles.mapPlaceholder, { backgroundColor: c.surface }]}>
              <Image 
                source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDbqM6CehIFflS5UunPk1JgfaYRDUSTKpdbwLV6yK4jafib2OfUntutDd7FR3-ifJc1n4ej4sROYwheNJ6xN2mJqNfNuvz3h8Od_Ssv0sNaXuyqVr2IxDJlSC4YHtrRgO32Bxq01cnwDyI3Zc2Mv7cOrmGqT0ajNLeNgar5iQP2XiRMwPRVrgShWbylybNk0V1rYvUgdJCB7G9DPMXLQRFKM3CXpDzPUF31Py6AusNG6i8ZfhVb2Y4GqhsTAXbdPke_Bbv_3kWd3doJ' }} 
                style={styles.mapImage}
                resizeMode="cover"
              />
              <View style={[styles.mapOverlay, { backgroundColor: c.card }]}>
                <Icon name="location-on" size={14} color={c.text} />
                <Text style={[styles.mapStatus, { color: c.text }]}>GPS Active</Text>
              </View>
            </View>
            <Pressable 
              style={[styles.mapBtn, { backgroundColor: c.surface }]}
              onPress={() => router.push('/farm-settings')} // Dynamic link to farm settings/map
            >
              <Text style={[styles.mapBtnText, { color: c.text }]}>Open Full Map</Text>
            </Pressable>
          </Card>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingBottom: 24 },
  section: { paddingHorizontal: Spacing.md, paddingTop: Spacing.md },
  sectionTitle: { fontSize: 17, fontWeight: '700', marginBottom: 12 },

  // Hero
  heroRow: { flexDirection: 'row', gap: 16, alignItems: 'center' },
  weatherBox: {
    width: 90, height: 90, borderRadius: Radius.xl,
    alignItems: 'center', justifyContent: 'center',
  },
  weatherTemp: { fontSize: 16, fontWeight: '700', marginTop: 2 },
  heroText: { flex: 1 },
  heroTitle: { fontSize: 22, fontWeight: '800', letterSpacing: -0.5 },
  heroSub: { fontSize: 13, marginTop: 2 },
  statsRow: {
    flexDirection: 'row', borderTopWidth: 1,
    marginTop: 16, paddingTop: 12, gap: 8,
  },
  statItem: { flex: 1, alignItems: 'center' },
  statLabel: { fontSize: 10, fontWeight: '600', letterSpacing: 0.8, textTransform: 'uppercase' },
  statValue: { fontSize: 20, fontWeight: '700', marginTop: 2 },
  statDivider: { width: 1 },

  // Insights grid
  insightGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  insightCard: {
    borderRadius: Radius.xl, padding: Spacing.md,
    width: '48%', minHeight: 140, justifyContent: 'flex-end', gap: 4,
  },
  insightTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  insightTitle: { fontSize: 15, fontWeight: '700' },
  insightDesc: { fontSize: 12, lineHeight: 17 },

  // Chart
  chartHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  cardTitle: { fontSize: 15, fontWeight: '700' },
  cardSub: { fontSize: 11, marginTop: 2 },
  pill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radius.md },
  cropSelector: { gap: 8, marginBottom: 16, paddingVertical: 4 },
  cropChip: { 
    paddingHorizontal: 16, 
    paddingVertical: 6, 
    borderRadius: Radius.full, 
    borderWidth: 1 
  },
  cropChipText: { fontSize: 12, fontWeight: '700' },
  chartContainer: {
    height: 160,
    justifyContent: 'center',
    alignItems: 'center',
  },
  barCol: { flex: 1, height: '100%', alignItems: 'center', gap: 6 },
  barContainer: { flex: 1, width: '100%', justifyContent: 'flex-end' },
  barFill: { width: '100%', minWidth: 4 },
  barLabel: { fontSize: 10, fontWeight: '500' },

  // Map
  mapPlaceholder: {
    height: 180,
    borderRadius: Radius.lg,
    overflow: 'hidden',
    position: 'relative',
  },
  mapImage: {
    width: '100%',
    height: '100%',
    opacity: 0.6,
  },
  mapOverlay: {
    position: 'absolute', bottom: 12, left: 12,
    paddingHorizontal: 8, paddingVertical: 4,
    borderRadius: Radius.full,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    ...Platform.select({
      web: { boxShadow: '0 2px 4px rgba(0,0,0,0.1)' },
      default: {
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
      }
    }),
  },
  mapStatus: {
    fontSize: 10,
    fontWeight: '700',
  },
  mapBtn: {
    marginTop: 12, paddingVertical: 12, borderRadius: Radius.md,
    alignItems: 'center',
  },
  mapBtnText: { fontSize: 13, fontWeight: '700' },
});
