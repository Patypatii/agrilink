import React, { useState, useEffect } from 'react';
import {
  View,
  Platform,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Pressable,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors, Primary, Radius, Spacing } from '@/constants/theme';
import { Icon } from '@/components/ui/icon';
import { Card } from '@/components/ui/card';
import { fetchFromAPI } from '@/lib/api';

function Sparkline({ color, up }: { color: string; up: boolean }) {
  const heights = up
    ? [0.55, 0.6, 0.45, 0.7, 0.85, 0.9, 0.95]
    : [0.9, 0.8, 0.95, 0.65, 0.75, 0.55, 0.4];
  return (
    <View style={spark.wrap}>
      {heights.map((h, i) => (
        <View key={i} style={spark.barContainer}>
          <View
            style={[
              spark.bar,
              { height: `${h * 100}%`, backgroundColor: color, opacity: 0.7 + i * 0.04 },
            ]}
          />
        </View>
      ))}
    </View>
  );
}

const spark = StyleSheet.create({
  wrap: { flexDirection: 'row', height: 40, gap: 2, width: 60 },
  barContainer: { flex: 1, height: '100%', justifyContent: 'flex-end' },
  bar: { width: '100%', minWidth: 2, borderRadius: 1 },
});

export default function MarketPricesScreen() {
  const router = useRouter();
  const scheme = useColorScheme() ?? 'light';
  const c = Colors[scheme];
  const [prices, setPrices] = useState<any[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadPrices = async () => {
    try {
      const marketData = await fetchFromAPI('/dashboard/market');
      if (marketData && Array.isArray(marketData.prices)) {
        setPrices(marketData.prices);
      } else if (Array.isArray(marketData)) {
        setPrices(marketData);
      }
    } catch (error) {
      console.error('Failed to load market prices:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadPrices();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    loadPrices();
  };

  const filteredPrices = prices.filter((p) =>
    p.name.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: c.background }]} edges={['top']}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: c.border }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Icon name="arrow-back" size={24} color={c.text} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: c.text }]}>Market Price Index</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Search */}
      <View style={styles.searchSection}>
        <View style={[styles.searchBox, { backgroundColor: c.card }]}>
          <Icon name="search" size={20} color={c.textSubtle} />
          <TextInput
            style={[styles.searchInput, { color: c.text }]}
            placeholder="Search crop prices..."
            placeholderTextColor={c.textSubtle}
            value={query}
            onChangeText={setQuery}
          />
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Primary} />
        }
      >
        {loading ? (
          <View style={styles.loader}>
            <ActivityIndicator size="large" color={Primary} />
          </View>
        ) : (
          <View style={styles.list}>
            {filteredPrices.length > 0 ? (
              filteredPrices.map((p) => (
                <Card key={p.id} style={styles.priceRow}>
                  <View style={styles.cropInfo}>
                    <Text style={[styles.cropName, { color: c.text }]}>{p.name}</Text>
                    <Text style={[styles.location, { color: c.textMuted }]}>{p.location || 'Local Market'}</Text>
                  </View>

                  <View style={styles.priceInfo}>
                    <Text style={[styles.priceValue, { color: c.text }]}>{p.price}</Text>
                    <View
                      style={[
                        styles.pctBadge,
                        { backgroundColor: p.up ? 'rgba(16,185,129,0.1)' : 'rgba(244,63,94,0.1)' },
                      ]}
                    >
                      <Icon
                        name={p.up ? 'trending-up' : 'trending-down'}
                        size={12}
                        color={p.up ? '#10b981' : '#f43f5e'}
                      />
                      <Text style={[styles.pctText, { color: p.up ? '#10b981' : '#f43f5e' }]}>
                        {p.pct || p.trend}
                      </Text>
                    </View>
                  </View>

                  <Sparkline color={p.up ? '#10b981' : '#f43f5e'} up={!!p.up} />
                </Card>
              ))
            ) : (
              <View style={styles.empty}>
                <Icon name="search-off" size={48} color={c.textSubtle} />
                <Text style={[styles.emptyText, { color: c.textMuted }]}>No price matches found</Text>
              </View>
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  backBtn: { padding: 8 },
  headerTitle: { fontSize: 18, fontWeight: '800' },
  searchSection: { padding: 16 },
  searchBox: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: 12, paddingVertical: 10,
    borderRadius: Radius.xl,
    ...Platform.select({
      web: { boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
      default: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.06,
        shadowRadius: 4,
        elevation: 2,
      }
    }),
  },
  searchInput: { flex: 1, fontSize: 15 },
  scroll: { padding: 16, paddingBottom: 40 },
  loader: { paddingVertical: 100, alignItems: 'center' },
  list: { gap: 12 },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  cropInfo: { flex: 1 },
  cropName: { fontSize: 16, fontWeight: '700' },
  location: { fontSize: 12, marginTop: 2 },
  priceInfo: { alignItems: 'flex-end', gap: 4, paddingHorizontal: 16 },
  priceValue: { fontSize: 20, fontWeight: '800' },
  pctBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: Radius.full,
  },
  pctText: { fontSize: 12, fontWeight: '700' },
  empty: { paddingVertical: 100, alignItems: 'center', gap: 12 },
  emptyText: { fontSize: 16, fontWeight: '600' },
});
