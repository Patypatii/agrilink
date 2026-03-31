/**
 * Advice — AI Advisory Main
 * Converted from: designfiles/stitch_farmer_dashboard/ai_advisory_main/code.html
 */

import React from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors, Primary, PrimaryMuted, Radius, Spacing } from '@/constants/theme';
import { Header } from '@/components/ui/header';
import { Icon } from '@/components/ui/icon';
import { fetchFromAPI } from '@/lib/api';
import { getUser } from '@/lib/auth';

// ── Sub-components ────────────────────────────────────────────────────────────

function HealthCard({
  icon, label, value, pct, pctUp, barColor, barPct, scheme,
}: {
  icon: React.ComponentProps<typeof Icon>['name'];
  label: string;
  value: string;
  pct: string;
  pctUp: boolean;
  barColor: string;
  barPct: number;
  scheme: 'light' | 'dark';
}) {
  const c = Colors[scheme];
  const pctBg = pctUp ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)';
  const pctColor = pctUp ? '#16a34a' : '#dc2626';

  return (
    <View style={[hCard.wrap, { backgroundColor: c.card, borderColor: c.border }]}>
      <View style={hCard.top}>
        <Icon name={icon} size={24} color={barColor} />
        <View style={[hCard.pctBadge, { backgroundColor: pctBg }]}>
          <Text style={[hCard.pctText, { color: pctColor }]}>{pct}</Text>
        </View>
      </View>
      <Text style={[hCard.label, { color: c.textMuted }]}>{label}</Text>
      <Text style={[hCard.value, { color: c.text }]}>{value}</Text>
      <View style={[hCard.track, { backgroundColor: c.surface }]}>
        <View style={[hCard.fill, { width: `${barPct}%`, backgroundColor: barColor }]} />
      </View>
    </View>
  );
}

const hCard = StyleSheet.create({
  wrap: {
    flex: 1, borderRadius: Radius.xl, borderWidth: 1, padding: 14, gap: 4,
    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
    elevation: 1,
  },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  pctBadge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: Radius.full },
  pctText: { fontSize: 11, fontWeight: '700' },
  label: { fontSize: 9, fontWeight: '600', letterSpacing: 0.8, textTransform: 'uppercase' },
  value: { fontSize: 28, fontWeight: '800' },
  track: { height: 6, borderRadius: Radius.full, overflow: 'hidden', marginTop: 4 },
  fill: { height: '100%', borderRadius: Radius.full },
});

function AlertCard({
  icon, iconBg, iconColor, borderColor, bg, title, desc, time, scheme,
}: {
  icon: React.ComponentProps<typeof Icon>['name'];
  iconBg: string; iconColor: string;
  borderColor: string; bg: string;
  title: string; desc: string; time: string;
  scheme: 'light' | 'dark';
}) {
  const c = Colors[scheme];
  return (
    <View style={[aCard.wrap, { backgroundColor: bg, borderColor }]}>
      <View style={[aCard.iconWrap, { backgroundColor: iconBg }]}>
        <Icon name={icon} size={22} color={iconColor} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[aCard.title, { color: c.text }]}>{title}</Text>
        <Text style={[aCard.desc, { color: c.textMuted }]}>{desc}</Text>
        <Text style={[aCard.time, { color: c.textSubtle }]}>{time}</Text>
      </View>
    </View>
  );
}
const aCard = StyleSheet.create({
  wrap: { flexDirection: 'row', gap: 12, padding: 14, borderRadius: Radius.xl, borderWidth: 1 },
  iconWrap: { width: 40, height: 40, borderRadius: Radius.full, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 13, fontWeight: '700' },
  desc: { fontSize: 11, marginTop: 2, lineHeight: 16 },
  time: { fontSize: 9, fontWeight: '600', letterSpacing: 0.5, marginTop: 6, textTransform: 'uppercase' },
});

// ── Screen ────────────────────────────────────────────────────────────────────

export default function AdviceScreen() {
  const router = useRouter();
  const scheme = useColorScheme() ?? 'light';
  const c = Colors[scheme];

  const [loading, setLoading] = React.useState(true);
  const [refreshing, setRefreshing] = React.useState(false);
  const [advisory, setAdvisory] = React.useState<any>(null);
  const [user, setUser] = React.useState<any>(null);

  const loadAdvice = async () => {
    try {
      const [data, u] = await Promise.all([
        fetchFromAPI('/dashboard/advisory'),
        getUser()
      ]);
      setAdvisory(data);
      setUser(u);
    } catch (error) {
      console.error('Failed to load advice:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadAdvice();
  };

  React.useEffect(() => {
    loadAdvice();
  }, []);

  const suggestions = advisory?.suggestions || (loading ? [] : [
    { id: '1', icon: 'science' as const, title: 'Optimize Fertilizer', desc: 'Based on your last soil test, a Nitrogen boost is recommended for Section A.', cta: 'See Instructions' },
    { id: '2', icon: 'calendar-month' as const, title: 'Harvest Window', desc: 'Optimal harvest dates for your beans are approaching (Oct 12–15).', cta: 'Add to Calendar' },
  ]);

  const formatLocation = (loc: string) => {
    if (!loc) return 'Eldoret, Kenya';
    // If it looks like coordinates (contains a comma and numbers)
    if (loc.includes(',') && /[0-9]/.test(loc)) {
      const [lat, lng] = loc.split(',').map(s => parseFloat(s.trim()));
      if (!isNaN(lat) && !isNaN(lng)) {
        // Simple bounding box check for Kenya regions
        if (lat < 0 && lng > 36) return 'Central Kenya';
        if (lat > 0 && lng > 34) return 'North Rift';
        return 'Western Kenya';
      }
    }
    return loc;
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: c.background }]} edges={['top']}>
      <Header />
      <ScrollView 
        showsVerticalScrollIndicator={false} 
        contentContainerStyle={styles.scroll}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Primary} />
        }
      >

        {/* Welcome */}
        <View style={styles.section}>
          <Text style={[styles.welcomeTitle, { color: c.text }]}>Hello, {user?.fullName?.split(' ')[0] || 'Farmer'}</Text>
          <View style={styles.locationRow}>
            <Icon name="location-on" size={14} color={c.textMuted} />
            <Text style={[styles.locationText, { color: c.textMuted }]}>{formatLocation(user?.location)}</Text>
          </View>
        </View>

        {/* AI Quick Ask */}
        <View style={[styles.section, { marginTop: Spacing.md }]}>
          <View style={[styles.askBar, { backgroundColor: PrimaryMuted, borderColor: 'rgba(19,109,236,0.2)' }]}>
            <View style={[styles.aiIcon, { backgroundColor: Primary }]}>
              <Icon name="smart-toy" size={22} color="#fff" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.askLabel, { color: Primary }]}>AI ASSISTANT</Text>
              <Text style={[styles.askText, { color: c.text }]}>How can I help your farm today?</Text>
            </View>
            <Pressable 
              style={styles.askBtn}
              onPress={() => router.push('/voice-assistant')}
            >
              <Text style={styles.askBtnText}>Ask AI</Text>
            </Pressable>
          </View>
        </View>

        {/* Crop Health */}
        <View style={[styles.section, { marginTop: Spacing.lg }]}>
          <Text style={[styles.sectionTitle, { color: c.text }]}>Current Crop Health</Text>
          <View style={styles.healthGrid}>
            <HealthCard
              icon="eco" 
              label={`${user?.primaryCrops?.[0] || 'Maize'} Health`} 
              value={`${advisory?.metrics?.modelHealth || '85'}%`} 
              pct="+2%" 
              pctUp
              barColor="#22c55e" 
              barPct={advisory?.metrics?.modelHealth || 85} 
              scheme={scheme}
            />
            <HealthCard
              icon="water-drop" label="Soil Moisture" value={`${advisory?.weather?.current?.humidity || '62'}%`} pct="-5%" pctUp={false}
              barColor="#3b82f6" barPct={advisory?.weather?.current?.humidity || 62} scheme={scheme}
            />
          </View>
        </View>

        {/* Alerts */}
        <View style={[styles.section, { marginTop: Spacing.lg }]}>
          <View style={styles.sectionRow}>
            <Text style={[styles.sectionTitle, { color: c.text }]}>Recent Alerts</Text>
            <Pressable onPress={() => router.push('/weather-alerts')}>
              <Text style={[styles.link, { color: Primary }]}>View All</Text>
            </Pressable>
          </View>
          <View style={{ gap: 10 }}>
            {(advisory?.insights || []).map((ins: any) => (
              <Pressable 
                key={ins.id} 
                onPress={() => router.push({ pathname: '/ai-analysis', params: { alertId: ins.id } })}
              >
                <AlertCard
                  icon={ins.urgency === 'High' ? 'warning' : 'info'} 
                  iconBg={ins.urgency === 'High' ? 'rgba(245,158,11,0.15)' : 'rgba(59,130,246,0.15)'} 
                  iconColor={ins.urgency === 'High' ? '#d97706' : '#2563eb'}
                  borderColor={ins.urgency === 'High' ? 'rgba(245,158,11,0.3)' : 'rgba(59,130,246,0.3)'}
                  bg={scheme === 'dark' 
                    ? (ins.urgency === 'High' ? 'rgba(245,158,11,0.05)' : 'rgba(59,130,246,0.05)')
                    : (ins.urgency === 'High' ? '#fffbeb' : '#eff6ff')}
                  title={ins.crop + ' Alert'}
                  desc={ins.advice}
                  time={ins.date} 
                  scheme={scheme}
                />
              </Pressable>
            ))}
          </View>
        </View>

        {/* Personalized Suggestions */}
        <View style={[styles.section, { marginTop: Spacing.lg, marginBottom: 32 }]}>
          <Text style={[styles.sectionTitle, { color: c.text }]}>Personalized Suggestions</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingRight: Spacing.md }}>
            {suggestions.map((s: any) => (
              <View key={s.title} style={[styles.suggCard, { backgroundColor: c.card, borderColor: c.border }]}>
                <View style={[styles.suggIcon, { backgroundColor: c.surface }]}>
                  <Icon name={s.icon} size={22} color={Primary} />
                </View>
                <Text style={[styles.suggTitle, { color: c.text }]}>{s.title}</Text>
                <Text style={[styles.suggDesc, { color: c.textMuted }]}>{s.desc}</Text>
                <Pressable 
                  style={styles.suggCta}
                  onPress={() => router.push({ pathname: '/ai-analysis', params: { alertId: '1' } })}
                >
                  <Text style={[styles.suggCtaText, { color: Primary }]}>{s.cta}</Text>
                  <Icon name="chevron-right" size={14} color={Primary} />
                </Pressable>
              </View>
            ))}
          </ScrollView>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: {},
  section: { paddingHorizontal: Spacing.md },
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 17, fontWeight: '700', marginBottom: 12 },
  link: { fontSize: 13, fontWeight: '600' },

  welcomeTitle: { fontSize: 26, fontWeight: '800', marginTop: Spacing.md },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  locationText: { fontSize: 13 },

  askBar: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    padding: 12, borderRadius: Radius.xl, borderWidth: 1,
  },
  aiIcon: { width: 40, height: 40, borderRadius: Radius.lg, alignItems: 'center', justifyContent: 'center' },
  askLabel: { fontSize: 9, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase' },
  askText: { fontSize: 13, marginTop: 1 },
  askBtn: {
    backgroundColor: Primary, paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: Radius.md,
  },
  askBtnText: { color: '#fff', fontSize: 13, fontWeight: '700' },

  healthGrid: { flexDirection: 'row', gap: 12 },

  suggCard: {
    width: 220, padding: 14, borderRadius: Radius.xl, borderWidth: 1, gap: 4,
    ...Platform.select({
      web: { boxShadow: '0 1px 3px rgba(0,0,0,0.05)' },
      default: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 3,
        elevation: 1,
      }
    }),
  },
  suggIcon: { width: 44, height: 44, borderRadius: Radius.lg, alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  suggTitle: { fontSize: 13, fontWeight: '700' },
  suggDesc: { fontSize: 11, lineHeight: 16 },
  suggCta: { flexDirection: 'row', alignItems: 'center', gap: 2, marginTop: 8 },
  suggCtaText: { fontSize: 11, fontWeight: '700' },
});
