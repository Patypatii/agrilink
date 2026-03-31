/**
 * Financing Dashboard
 * Converted from: designfiles/stitch_farmer_dashboard/financing_dashboard/code.html
 */

import React from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors, Primary, Radius, Spacing, PrimaryMuted } from '@/constants/theme';
import { Icon } from '@/components/ui/icon';
import { Card } from '@/components/ui/card';

import { fetchFromAPI } from '@/lib/api';
import { RefreshControl } from 'react-native';

export default function FinancingDashboardScreen() {
  const scheme = useColorScheme() ?? 'light';
  const c = Colors[scheme];
  const router = useRouter();

  const [data, setData] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);
  const [refreshing, setRefreshing] = React.useState(false);

  const loadData = async () => {
    try {
      const financeData = await fetchFromAPI('/finance/dashboard');
      setData(financeData);
    } catch (error) {
      console.error('Failed to load finance dashboard:', error);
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
        <Text style={{ color: c.textMuted }}>Loading financing data...</Text>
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
        
        {/* Score & Highlights */}
        <View style={styles.scoreGrid}>
          <Pressable 
            style={styles.scoreCardContainer}
            onPress={() => router.push('/credit-score')}
          >
            <View style={[styles.scoreCard, { backgroundColor: Primary }]}>
              <View style={styles.scoreHeader}>
                <View>
                  <Text style={styles.scoreLabel}>Farm Credit Score</Text>
                  <Text style={styles.scoreValue}>{data?.score || 0}</Text>
                </View>
                <View style={styles.trendBadge}>
                  <Icon name="trending-up" size={14} color="#fff" />
                  <Text style={styles.trendText}>+12%</Text>
                </View>
              </View>
              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${(data?.score / 1000) * 100}%` }]} />
              </View>
              <Text style={styles.scoreCaption}>Based on recent harvest and market activity</Text>
            </View>
          </Pressable>

          <View style={styles.statRow}>
            <Card style={styles.statCard}>
              <Text style={[styles.statLabel, { color: c.textMuted }]}>CREDIT LIMIT</Text>
              <Text style={[styles.statValue, { color: c.text }]}>SAR {data?.limit || '0'}</Text>
              <View style={styles.statFooter}>
                <Icon name="verified" size={12} color="#10b981" />
                <Text style={[styles.statFooterText, { color: '#10b981' }]}>Ready</Text>
              </View>
            </Card>
            <Card style={styles.statCard}>
              <Text style={[styles.statLabel, { color: c.textMuted }]}>CROP YIELD</Text>
              <Text style={[styles.statValue, { color: c.text }]}>{data?.yield || '0 Tons'}</Text>
              <View style={styles.statFooter}>
                <Icon name="calendar-today" size={12} color={c.textSubtle} />
                <Text style={[styles.statFooterText, { color: c.textMuted }]}>This Year</Text>
              </View>
            </Card>
          </View>
        </View>

        {/* Active Loan Status */}
        <View style={styles.section}>
          <Card>
            <View style={styles.cardHeader}>
              <Text style={[styles.cardTitle, { color: c.text }]}>Active Loan Status</Text>
              <View style={[styles.statusBadge, { backgroundColor: '#fef3c7' }]}>
                <Text style={styles.statusText}>{data?.status || 'NONE'}</Text>
              </View>
            </View>
            <View style={styles.loanProgressRow}>
              <Text style={[styles.loanProgressLabel, { color: c.textMuted }]}>Repayment Progress</Text>
              <Text style={[styles.loanProgressVal, { color: c.text }]}>
                SAR {data?.repaymentProgress?.paid || '0'} / {data?.repaymentProgress?.total || '0'}
              </Text>
            </View>
            <View style={[styles.mainTrack, { backgroundColor: c.surface }]}>
              <View style={[styles.mainFill, { width: `${data?.repaymentProgress?.pct || 0}%`, backgroundColor: Primary }]} />
            </View>
            
            {data?.nextPayment && (
              <View style={[styles.nextPaymentBox, { backgroundColor: c.surface }]}>
                <View style={styles.paymentInfo}>
                  <View style={[styles.pIconBox, { backgroundColor: Primary + '1A' }]}>
                    <Icon name="event-repeat" size={16} color={Primary} />
                  </View>
                  <View>
                    <Text style={styles.pLabel}>NEXT PAYMENT</Text>
                    <Text style={[styles.pDate, { color: c.text }]}>{data.nextPayment.date}</Text>
                  </View>
                </View>
                <Text style={[styles.pAmount, { color: c.text }]}>SAR {data.nextPayment.amount}</Text>
              </View>
            )}
          </Card>
        </View>

        {/* Apply CTA */}
        <View style={styles.p16}>
          <Pressable 
            style={[styles.applyBtn, { backgroundColor: Primary }]}
            onPress={() => router.push('/loan-application')}
          >
            <Icon name="add-circle" size={20} color="#fff" />
            <Text style={styles.applyBtnText}>Apply for New Loan</Text>
          </Pressable>
        </View>

        {/* Analytics Section */}
        <View style={styles.section}>
          <View style={styles.secTitleRow}>
            <Icon name="analytics" size={20} color={Primary} />
            <Text style={[styles.secTitle, { color: c.text }]}>Yield vs Credit Performance</Text>
          </View>
          <Card style={styles.chartCard}>
            <View style={styles.chartArea}>
              {(data?.performance || []).map((b: any, i: number) => (
                <View key={i} style={styles.barContainer}>
                  <View style={[styles.bar, { height: `${b.h}%`, backgroundColor: b.o === 'FF' ? Primary : Primary + b.o }]} />
                </View>
              ))}
            </View>
            <View style={styles.chartLabels}>
              {['MAY', 'JUN', 'JUL', 'AUG', 'SEP'].map(m => (
                <Text key={m} style={styles.chartLabel}>{m}</Text>
              ))}
              <Text style={[styles.chartLabel, { color: Primary }]}>OCT</Text>
            </View>
          </Card>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { },
  scoreGrid: { padding: 16, gap: 16 },
  scoreCardContainer: { borderRadius: Radius.xl, overflow: 'hidden' },
  scoreCard: { padding: 20, borderRadius: Radius.xl, elevation: 4, boxShadow: '0 4px 8px rgba(0,0,0,0.1)' },
  scoreHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
  scoreLabel: { color: 'rgba(255,255,255,0.7)', fontSize: 13, fontWeight: '600' },
  scoreValue: { color: '#fff', fontSize: 40, fontWeight: '900', marginTop: -4 },
  trendBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  trendText: { color: '#fff', fontSize: 12, fontWeight: '800' },
  progressTrack: { height: 6, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: '#fff', borderRadius: 3 },
  scoreCaption: { color: 'rgba(255,255,255,0.6)', fontSize: 11, fontWeight: '500', marginTop: 12 },

  statRow: { flexDirection: 'row', gap: 12 },
  statCard: { flex: 1, padding: 16 },
  statLabel: { fontSize: 10, fontWeight: '800', letterSpacing: 0.5 },
  statValue: { fontSize: 19, fontWeight: '800', marginVertical: 4 },
  statFooter: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  statFooterText: { fontSize: 11, fontWeight: '700' },

  section: { paddingHorizontal: 16, paddingBottom: 16 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  cardTitle: { fontSize: 16, fontWeight: '800' },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
  statusText: { color: '#b45309', fontSize: 9, fontWeight: '800' },
  loanProgressRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  loanProgressLabel: { fontSize: 13, fontWeight: '500' },
  loanProgressVal: { fontSize: 13, fontWeight: '700' },
  mainTrack: { height: 10, borderRadius: 5, overflow: 'hidden', marginBottom: 16 },
  mainFill: { height: '100%', borderRadius: 5 },
  nextPaymentBox: { padding: 12, borderRadius: Radius.lg, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  paymentInfo: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  pIconBox: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  pLabel: { fontSize: 9, fontWeight: '800', color: '#64748b' },
  pDate: { fontSize: 14, fontWeight: '700' },
  pAmount: { fontSize: 18, fontWeight: '800' },

  p16: { padding: 16 },
  applyBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 18, borderRadius: Radius.xl, elevation: 6, boxShadow: `0 4px 10px ${Primary}33` },
  applyBtnText: { color: '#fff', fontWeight: '800', fontSize: 16 },

  secTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  secTitle: { fontSize: 16, fontWeight: '800' },
  chartCard: { padding: 16 },
  chartArea: { height: 120, flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  barContainer: { flex: 1, height: '100%', justifyContent: 'flex-end' },
  bar: { width: '100%', minWidth: 4, borderTopLeftRadius: Radius.sm, borderTopRightRadius: Radius.sm },
  chartLabels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12, paddingHorizontal: 4 },
  chartLabel: { fontSize: 10, fontWeight: '800', color: '#94a3b8' },
});
