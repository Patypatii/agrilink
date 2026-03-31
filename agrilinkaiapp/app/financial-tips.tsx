/**
 * Financial Tips — Personalized Advice & Guides
 * Converted from: designfiles/stitch_farmer_dashboard/financial_tips/code.html
 */

import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors, Primary, Radius, Spacing } from '@/constants/theme';
import { Icon } from '@/components/ui/icon';
import { Card } from '@/components/ui/card';
import { fetchFromAPI } from '@/lib/api';
import { ActivityIndicator } from 'react-native';

export default function FinancialTipsScreen() {
  const scheme = useColorScheme() ?? 'light';
  const c = Colors[scheme];
  const router = useRouter();

  const [data, setData] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const loadTips = async () => {
      try {
        const res = await fetchFromAPI('/finance/tips');
        setData(res);
      } catch (error) {
        console.error('Failed to load tips:', error);
      } finally {
        setLoading(false);
      }
    };
    loadTips();
  }, []);

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: c.background, justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={Primary} />
      </View>
    );
  }

  const creditTips = data?.creditTips || [];
  const savings = data?.savings || [];
  const hero = data?.hero;
  const advice = data?.advice;

  return (
    <View style={[styles.container, { backgroundColor: c.background }]}>
      
      {/* Search Bar */}
      <View style={styles.searchSection}>
        <View style={[styles.searchInputRow, { backgroundColor: c.surface }]}>
          <Icon name="search" size={20} color={c.textSubtle} />
          <TextInput
            placeholder="Search financial advice for farmers..."
            placeholderTextColor={c.textSubtle}
            style={[styles.searchInput, { color: c.text }]}
          />
        </View>
      </View>

      {/* Categories */}
      <View style={styles.catBox}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catScroll}>
          <Pressable style={[styles.catChip, { backgroundColor: Primary }]}>
            <Text style={styles.catTextActive}>All Tips</Text>
          </Pressable>
          {['Credit Building', 'Savings', 'Investment'].map((cat) => (
            <Pressable key={cat} style={[styles.catChip, { backgroundColor: c.surface }]}>
              <Text style={[styles.catText, { color: c.textMuted }]}>{cat}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        
        {/* Recommended Hero */}
        {hero && (
          <View style={styles.section}>
            <View style={styles.secHeader}>
              <Icon name="auto-awesome" size={20} color={Primary} />
              <Text style={[styles.secTitle, { color: c.text }]}>Recommended for You</Text>
            </View>
            <View style={[styles.heroCard, { backgroundColor: Primary }]}>
               <View style={styles.heroContent}>
                 <View style={styles.topBadge}><Text style={styles.topBadgeText}>{hero.badge || 'TOP STRATEGY'}</Text></View>
                 <Text style={styles.heroTitle}>{hero.title}</Text>
                 <Text style={styles.heroDesc}>{hero.desc}</Text>
                 <Pressable style={styles.heroBtn}>
                   <Text style={styles.heroBtnText}>Read Guide</Text>
                   <Icon name="chevron-right" size={16} color={Primary} />
                 </Pressable>
               </View>
            </View>
          </View>
        )}

        {/* Credit Building */}
        <View style={styles.section}>
          <View style={styles.secHeaderRow}>
            <Text style={[styles.secTitle, { color: c.text }]}>Credit Building</Text>
            <Pressable><Text style={[styles.viewAll, { color: Primary }]}>VIEW ALL</Text></Pressable>
          </View>
          <View style={styles.tipList}>
            {creditTips.map((tip: any) => (
              <Card key={tip.id} style={styles.tipCard}>
                <View style={[styles.tipIconBox, { backgroundColor: tip.bg }]}>
                  <Icon name={tip.icon} size={24} color={tip.color} />
                </View>
                <View style={styles.tipInfo}>
                  <Text style={[styles.tipTitle, { color: c.text }]}>{tip.title}</Text>
                  <Text style={[styles.tipDesc, { color: c.textMuted }]} numberOfLines={2}>{tip.desc}</Text>
                </View>
              </Card>
            ))}
          </View>
        </View>

        {/* Savings Grid */}
        <View style={styles.section}>
           <View style={styles.secHeaderRow}>
            <Text style={[styles.secTitle, { color: c.text }]}>Savings Strategies</Text>
            <Pressable><Text style={[styles.viewAll, { color: Primary }]}>VIEW ALL</Text></Pressable>
          </View>
          <View style={styles.savingsGrid}>
            {savings.map((s: any) => (
              <Card key={s.id} style={styles.saveTile}>
                <View style={[styles.tileIcon, { backgroundColor: s.bg }]}>
                  <Icon name={s.icon as any} size={20} color={s.color} />
                </View>
                <Text style={[styles.tileTitle, { color: c.text }]}>{s.title}</Text>
                <Text style={[styles.tileDesc, { color: c.textMuted }]}>{s.desc}</Text>
              </Card>
            ))}
          </View>
        </View>

        {/* Investment Advice */}
        {advice && (
          <View style={[styles.section, { paddingBottom: 100 }]}>
            <Text style={[styles.secTitle, { color: c.text }]}>Investment Advice</Text>
            <View style={[styles.adviceBox, { borderLeftColor: Primary, backgroundColor: c.surface }]}>
              <View style={styles.adviceRow}>
                <Icon name="insights" size={24} color={Primary} style={{ marginTop: 2 }} />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.adviceTitle, { color: c.text }]}>{advice.title}</Text>
                  <Text style={[styles.adviceDesc, { color: c.textMuted }]}>
                    {advice.desc}
                  </Text>
                </View>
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
  searchSection: { padding: 16 },
  searchInputRow: { flexDirection: 'row', alignItems: 'center', height: 48, borderRadius: 12, paddingHorizontal: 12, gap: 8 },
  searchInput: { flex: 1, fontSize: 14, height: '100%', outlineStyle: 'none' } as any,
  
  catBox: { marginBottom: 16 },
  catScroll: { paddingHorizontal: 16, gap: 10 },
  catChip: { height: 36, paddingHorizontal: 20, borderRadius: 18, justifyContent: 'center' },
  catTextActive: { color: '#fff', fontSize: 13, fontWeight: '700' },
  catText: { fontSize: 13, fontWeight: '600' },

  scroll: { },
  section: { padding: 16, gap: 12 },
  secHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  secHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  secTitle: { fontSize: 18, fontWeight: '800' },
  viewAll: { fontSize: 11, fontWeight: '800', letterSpacing: 0.5 },

  heroCard: { padding: 24, borderRadius: Radius.xl, overflow: 'hidden' },
  heroContent: { gap: 8 },
  topBadge: { alignSelf: 'flex-start', backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  topBadgeText: { color: '#fff', fontSize: 10, fontWeight: '800' },
  heroTitle: { fontSize: 20, fontWeight: '800', color: '#fff' },
  heroDesc: { fontSize: 14, color: 'rgba(255,255,255,0.9)', lineHeight: 20 },
  heroBtn: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#fff', paddingHorizontal: 16, paddingVertical: 10, borderRadius: Radius.lg, marginTop: 8 },
  heroBtnText: { color: Primary, fontWeight: '800', fontSize: 13 },

  tipList: { gap: 12 },
  tipCard: { flexDirection: 'row', gap: 14, padding: 16 },
  tipIconBox: { width: 48, height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  tipInfo: { flex: 1, gap: 2 },
  tipTitle: { fontSize: 14, fontWeight: '700' },
  tipDesc: { fontSize: 12 },

  savingsGrid: { flexDirection: 'row', gap: 12 },
  saveTile: { flex: 1, padding: 16 },
  tileIcon: { width: 40, height: 40, borderRadius: 8, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  tileTitle: { fontSize: 14, fontWeight: '700' },
  tileDesc: { fontSize: 10, marginTop: 4 },

  adviceBox: { padding: 16, borderRadius: Radius.xl, borderLeftWidth: 4 },
  adviceRow: { flexDirection: 'row', gap: 12 },
  adviceTitle: { fontSize: 14, fontWeight: '700' },
  adviceDesc: { fontSize: 13, marginTop: 4, lineHeight: 20 },
});
