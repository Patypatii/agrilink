/**
 * Trade History — Transaction Portfolio
 * Converted from: designfiles/stitch_farmer_dashboard/trade_history_dashboard/code.html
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
import { Colors, Primary, Radius, Spacing } from '@/constants/theme';
import { Icon } from '@/components/ui/icon';
import { Card } from '@/components/ui/card';

import { fetchFromAPI } from '@/lib/api';
import { RefreshControl, ActivityIndicator } from 'react-native';

export default function TradeHistoryScreen() {
  const scheme = useColorScheme() ?? 'light';
  const c = Colors[scheme];
  const router = useRouter();

  const [data, setData] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);
  const [refreshing, setRefreshing] = React.useState(false);

  const loadData = async () => {
    try {
      const marketData = await fetchFromAPI('/market/my');
      setData(marketData);
    } catch (error) {
      console.error('Failed to load trade history:', error);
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
        <ActivityIndicator size="large" color={Primary} />
      </View>
    );
  }

  const activities = data?.trades || [];

  return (
    <View style={[styles.container, { backgroundColor: c.background }]}>
      
      {/* Tabs */}
      <View style={[styles.tabBar, { backgroundColor: c.background, borderBottomColor: c.border }]}>
        {['All', 'Ongoing', 'Completed'].map((tab, idx) => (
          <Pressable key={tab} style={[styles.tab, idx === 0 && { borderBottomColor: Primary }]}>
            <Text style={[styles.tabText, idx === 0 ? { color: Primary, fontWeight: '800' } : { color: c.textMuted }]}>{tab}</Text>
          </Pressable>
        ))}
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false} 
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Primary} />}
      >
        
        {/* Stats */}
        <View style={styles.statsRow}>
          <Card style={styles.statCard}>
            <View style={styles.statHeader}>
              <Icon name="scale" size={14} color={c.textSubtle} />
              <Text style={styles.statLabel}>Total Volume</Text>
            </View>
            <Text style={[styles.statVal, { color: c.text }]}>{data?.totalVolume || '0 Tons'}</Text>
            <View style={styles.trend}>
              <Icon name="trending-up" size={12} color="#10b981" />
              <Text style={styles.trendText}>+5.2%</Text>
            </View>
          </Card>
          <Card style={styles.statCard}>
            <View style={styles.statHeader}>
              <Icon name="payments" size={14} color={c.textSubtle} />
              <Text style={styles.statLabel}>Total Revenue</Text>
            </View>
            <Text style={[styles.statVal, { color: c.text }]}>{data?.totalRevenue || 'KES 0'}</Text>
            <View style={styles.trend}>
              <Icon name="trending-up" size={12} color="#10b981" />
              <Text style={styles.trendText}>+12.4%</Text>
            </View>
          </Card>
        </View>

        {/* Active Trades CTA */}
        <View style={styles.p16}>
          <Pressable style={[styles.activeBox, { backgroundColor: Primary }]}>
            <View style={styles.activeContent}>
              <View style={styles.activeIcon}>
                <Icon name="sync-alt" size={24} color="#fff" />
              </View>
              <View>
                <Text style={styles.activeLabel}>Active Trades</Text>
                <Text style={styles.activeVal}>{activities.filter((t: any) => t.status !== 'Completed').length} Active</Text>
              </View>
            </View>
            <Icon name="arrow-forward-ios" size={16} color="rgba(255,255,255,0.5)" />
          </Pressable>
        </View>

        {/* Activity List */}
        <View style={styles.section}>
          <View style={styles.secTitleRow}>
            <Text style={[styles.secTitle, { color: c.text }]}>Trade Activity</Text>
            <Pressable style={styles.filterBtn}>
              <Text style={styles.filterText}>FILTERS</Text>
              <Icon name="filter-list" size={14} color={Primary} />
            </Pressable>
          </View>

          <View style={styles.list}>
            {activities.map((item: any) => (
              <Pressable 
                key={item._id} 
                onPress={() => router.push(`/trade-details?id=${item._id}`)}
              >
                <Card style={styles.itemCard}>
                  <View style={styles.itemTop}>
                    <View>
                      <Text style={[styles.partnerName, { color: c.text }]}>{item.farmer || 'Market Trade'}</Text>
                      <Text style={styles.tid}>Transaction ID: #AG-{item.id}219</Text>
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: item.status === 'Completed' ? '#ecfdf5' : '#eff6ff' }]}>
                      <Text style={[styles.statusText, { color: item.status === 'Completed' ? '#10b981' : Primary }]}>
                        {item.status.toUpperCase()}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.itemMid}>
                     <View style={[styles.cropImg, { backgroundColor: c.surface }]} />
                     <View style={{ flex: 1 }}>
                       <Text style={[styles.cropName, { color: c.text }]}>{item.amount} {item.item}</Text>
                       <Text style={styles.cropMeta}>{item.date || 'Today'} • {item.status}</Text>
                     </View>
                     <View style={{ alignItems: 'flex-end' }}>
                       <Text style={[styles.priceVal, { color: c.text }]}>{item.total}</Text>
                       <Text style={styles.priceLabel}>TOTAL VALUE</Text>
                     </View>
                  </View>

                  {item.status !== 'Completed' ? (
                    <View style={styles.footerRow}>
                      <Pressable style={[styles.btn, { backgroundColor: Primary }]}>
                        <Text style={styles.btnTextPrimary}>TRACK ORDER</Text>
                      </Pressable>
                    </View>
                  ) : (
                    <View style={styles.footerRow}>
                      <Pressable style={[styles.btn, { borderWidth: 1, borderColor: c.border }]}>
                        <Text style={[styles.btnText, { color: c.text }]}>INVOICE</Text>
                      </Pressable>
                      <Pressable style={[styles.btn, { backgroundColor: Primary + '1A' }]}>
                        <Text style={[styles.btnText, { color: Primary }]}>RE-ORDER</Text>
                      </Pressable>
                    </View>
                  )}
                </Card>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  tabBar: { flexDirection: 'row', borderBottomWidth: 1 },
  tab: { flex: 1, height: 50, alignItems: 'center', justifyContent: 'center', borderBottomWidth: 3, borderBottomColor: 'transparent' },
  tabText: { fontSize: 13, fontWeight: '700' },

  scroll: { },
  statsRow: { flexDirection: 'row', padding: 16, gap: 12 },
  statCard: { flex: 1, padding: 16, gap: 4 },
  statHeader: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  statLabel: { fontSize: 12, color: '#64748b', fontWeight: '500' },
  statVal: { fontSize: 22, fontWeight: '800' },
  trend: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  trendText: { fontSize: 11, fontWeight: '800', color: '#10b981' },

  p16: { paddingHorizontal: 16, paddingBottom: 16 },
  activeBox: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderRadius: Radius.xl, boxShadow: `0 4px 8px ${Primary}33` },
  activeContent: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  activeIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  activeLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 13, fontWeight: '500' },
  activeVal: { color: '#fff', fontSize: 20, fontWeight: '800' },

  section: { paddingHorizontal: 16 },
  secTitleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  secTitle: { fontSize: 18, fontWeight: '800' },
  filterBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  filterText: { fontSize: 11, fontWeight: '800', color: Primary },

  list: { gap: 16 },
  itemCard: { padding: 16, gap: 16 },
  itemTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  partnerName: { fontSize: 15, fontWeight: '700' },
  tid: { fontSize: 11, color: '#94a3b8', marginTop: 2 },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
  statusText: { fontSize: 10, fontWeight: '800' },

  itemMid: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  cropImg: { width: 44, height: 44, borderRadius: 8 },
  cropName: { fontSize: 14, fontWeight: '700' },
  cropMeta: { fontSize: 11, color: '#64748b' },
  priceVal: { fontSize: 15, fontWeight: '800' },
  priceLabel: { fontSize: 9, fontWeight: '800', color: '#94a3b8' },

  footerRow: { flexDirection: 'row', gap: 10, borderTopWidth: 1, borderTopColor: '#f1f5f9', paddingTop: 12 },
  btn: { flex: 1, height: 36, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  btnText: { fontSize: 11, fontWeight: '800' },
  btnTextPrimary: { fontSize: 11, fontWeight: '800', color: '#fff' },
});
