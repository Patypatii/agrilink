/**
 * Markets — Marketplace Hub
 * Converted from: designfiles/stitch_farmer_dashboard/marketplace_hub/code.html
 */

import React, { useState } from 'react';
import {
  Image,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors, Primary, PrimaryMuted, Radius, Spacing } from '@/constants/theme';
import { Header } from '@/components/ui/header';
import { Card } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { fetchFromAPI } from '@/lib/api';

// Price trend mini-sparkline as View bars (replaces SVG)
function Sparkline({ color, up }: { color: string; up: boolean }) {
  const heights = up
    ? [0.55, 0.60, 0.45, 0.70, 0.85, 0.90, 0.95]
    : [0.90, 0.80, 0.95, 0.65, 0.75, 0.55, 0.40];
  return (
    <View style={spark.wrap}>
      {heights.map((h, i) => (
        <View key={i} style={spark.barContainer}>
          <View
            style={[spark.bar, { height: `${h * 100}%`, backgroundColor: color, opacity: 0.7 + i * 0.04 }]}
          />
        </View>
      ))}
    </View>
  );
}
const spark = StyleSheet.create({
  wrap: { flexDirection: 'row', height: 80, gap: 3, flex: 1 },
  barContainer: { flex: 1, height: '100%', justifyContent: 'flex-end' },
  bar: { width: '100%', minWidth: 2, borderRadius: 2 },
});

// Mock PRICES array is now managed via state from the API

const BUYERS: any[] = []; // Replaced by backend data

export default function MarketsScreen() {
  const router = useRouter();
  const scheme = useColorScheme() ?? 'light';
  const c = Colors[scheme];
  const [prices, setPrices] = useState<any[]>([]);
  const [buyers, setBuyers] = useState<any[]>([]);
  const [query, setQuery] = useState('');
  const [advisorTip, setAdvisorTip] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadMarketData = async () => {
    try {
      const [marketData, adviceData] = await Promise.all([
        fetchFromAPI('/dashboard/market'),
        fetchFromAPI('/dashboard/advisory')
      ]);
      
      if (marketData && Array.isArray(marketData.prices)) {
        setPrices(marketData.prices);
        if (Array.isArray(marketData.buyers)) {
          setBuyers(marketData.buyers);
        }
      } else if (Array.isArray(marketData)) {
        setPrices(marketData);
      }

      if (adviceData?.insights?.[0]) {
        setAdvisorTip(adviceData.insights[0].advice);
      }
    } catch (error) {
      console.error('Failed to load market data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadMarketData();
  };

  const filteredPrices = prices.filter(p => 
    p.name.toLowerCase().includes(query.toLowerCase())
  );
 
  const filteredBuyers = buyers.filter(b => 
    b.name.toLowerCase().includes(query.toLowerCase()) || 
    b.crops.toLowerCase().includes(query.toLowerCase())
  );
 
  React.useEffect(() => {
    loadMarketData();
  }, []);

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

        {/* Search */}
        <View style={[styles.searchWrap, { padding: Spacing.md }]}>
          <View style={[styles.searchBox, { backgroundColor: c.card }]}>
            <Icon name="search" size={20} color={c.textSubtle} />
            <TextInput
              style={[styles.searchInput, { color: c.text }]}
              placeholder="Search crops, buyers, or locations"
              placeholderTextColor={c.textSubtle}
              value={query}
              onChangeText={setQuery}
            />
          </View>
        </View>

        {/* Sell CTA */}
        <Pressable 
          style={[styles.ctaBtn, { marginHorizontal: Spacing.md }]}
          onPress={() => router.push('/trade-setup')}
        >
          <Icon name="add-shopping-cart" size={22} color="#fff" />
          <Text style={styles.ctaText}>Sell My Harvest</Text>
        </Pressable>

        {/* Trending Prices */}
        <View style={[styles.section, { marginTop: Spacing.lg }]}>
          <View style={styles.sectionRow}>
            <Text style={[styles.sectionTitle, { color: c.text }]}>Trending Market Prices</Text>
            <Pressable onPress={() => router.push('/market-prices')}>
              <Text style={[styles.link, { color: Primary }]}>View All</Text>
            </Pressable>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingRight: Spacing.md }}>
            {filteredPrices.length > 0 ? filteredPrices.map((p) => (
              <Pressable key={p.id} style={[styles.priceCard, { backgroundColor: c.card, borderColor: c.border }]}>
                <View style={styles.priceRow}>
                  <View>
                    <Text style={[styles.priceLabel, { color: c.textMuted }]}>{p.name}</Text>
                    <Text style={[styles.priceValue, { color: c.text }]}>{p.price}</Text>
                  </View>
                  <View style={[
                    styles.pctBadge,
                    { backgroundColor: p.up ? 'rgba(16,185,129,0.1)' : 'rgba(244,63,94,0.1)' }
                  ]}>
                    <Icon name={p.up ? 'trending-up' : 'trending-down'} size={13} color={p.color || (p.up ? '#10b981' : '#f43f5e')} />
                    <Text style={[styles.pctText, { color: p.color || (p.up ? '#10b981' : '#f43f5e') }]}>{p.pct || p.trend}</Text>
                  </View>
                </View>
                <Sparkline color={p.color || (p.up ? '#10b981' : '#f43f5e')} up={!!p.up} />
              </Pressable>
            )) : (
              <View style={{ padding: 16 }}>
                <Text style={{ color: c.textMuted, fontSize: 13, fontStyle: 'italic' }}>No price matches.</Text>
              </View>
            )}
          </ScrollView>
        </View>

        {/* Featured Buyers */}
        <View style={[styles.section, { marginTop: Spacing.lg }]}>
          <View style={styles.sectionRow}>
            <Text style={[styles.sectionTitle, { color: c.text }]}>Featured Buyers</Text>
            <Pressable>
              <Text style={[styles.link, { color: Primary }]}>View Map</Text>
            </Pressable>
          </View>

          <View style={{ gap: 12 }}>
            {filteredBuyers.length > 0 ? filteredBuyers.map((b) => (
              <Pressable 
                key={b.id} 
                style={[styles.buyerCard, { backgroundColor: c.card, borderColor: c.border }]}
                onPress={() => router.push('/buyer-details')}
              >
                <View style={[styles.buyerImg, { backgroundColor: PrimaryMuted }]}>
                  {b.image ? (
                    <Image source={{ uri: b.image }} style={styles.buyerAvatar} />
                  ) : (
                    <Icon name="storefront" size={28} color={Primary} />
                  )}
                </View>
                <View style={{ flex: 1 }}>
                  <View style={styles.buyerTopRow}>
                    <Text style={[styles.buyerName, { color: c.text }]}>{b.name}</Text>
                    <View style={styles.ratingRow}>
                      <Icon name="star" size={14} color="#f59e0b" />
                      <Text style={[styles.ratingText, { color: c.text }]}>{b.rating}</Text>
                    </View>
                  </View>
                  <Text style={[styles.buyerCrops, { color: c.textMuted }]}>{b.crops}</Text>
                  <View style={styles.buyerTagRow}>
                    <View style={[styles.verifiedBadge, { backgroundColor: PrimaryMuted }]}>
                      <Text style={[styles.verifiedText, { color: Primary }]}>{b.tag}</Text>
                    </View>
                    <Text style={[styles.distText, { color: c.textSubtle }]}>{b.dist}</Text>
                  </View>
                </View>
              </Pressable>
            )) : (
              <Text style={{ color: c.textMuted, fontSize: 13, fontStyle: 'italic' }}>No buyers found for this search.</Text>
            )}
          </View>
        </View>

        {/* AI Harvest Advisor card */}
        <View style={[styles.section, { marginTop: Spacing.lg, marginBottom: 32 }]}>
          <View style={styles.advisorCard}>
            {/* Decorative blob */}
            <View style={styles.blob} />
            <Text style={styles.advisorTitle}>AI Harvest Advisor</Text>
            <Text style={styles.advisorSub}>
              Based on current market trends and weather patterns in your region.
            </Text>
            <View style={styles.advisorTip}>
              <Icon name="lightbulb" size={22} color={Primary} />
              <Text style={styles.advisorTipText}>
                "{advisorTip || 'Wait 2 more days to sell Maize. Prices are expected to peak due to supply shortages.'}"
              </Text>
            </View>
          </View>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: {},
  searchWrap: {},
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
  searchInput: {
    flex: 1, height: 48, paddingHorizontal: 12,
    fontSize: 14,
    ...Platform.select({ web: { outlineStyle: 'none' } as any, default: {} }),
  },
  ctaBtn: {
    backgroundColor: Primary, flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', gap: 8,
    paddingVertical: 14, borderRadius: Radius.xl,
    ...Platform.select({
      web: { boxShadow: `0 4px 8px ${Primary}40` },
      default: {
        shadowColor: Primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 8,
        elevation: 4,
      }
    }),
  },
  ctaText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  section: { paddingHorizontal: Spacing.md },
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 17, fontWeight: '700' },
  link: { fontSize: 13, fontWeight: '600' },

  // Price cards
  priceCard: {
    width: 240, padding: 16, borderRadius: Radius.xl,
    borderWidth: 1, gap: 8,
    ...Platform.select({
      web: { boxShadow: '0 1px 4px rgba(0,0,0,0.05)' },
      default: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
      }
    }),
  },
  priceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  priceLabel: { fontSize: 12, fontWeight: '500' },
  priceValue: { fontSize: 22, fontWeight: '700', marginTop: 2 },
  pctBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 2,
    paddingHorizontal: 6, paddingVertical: 3, borderRadius: Radius.full,
  },
  pctText: { fontSize: 11, fontWeight: '700' },

  // Buyers
  buyerCard: {
    flexDirection: 'row', gap: 12, padding: 14,
    borderRadius: Radius.xl, borderWidth: 1,
    ...Platform.select({
      web: { boxShadow: '0 1px 3px rgba(0,0,0,0.04)' },
      default: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.04,
        shadowRadius: 3,
        elevation: 1,
      }
    }),
  },
  buyerImg: {
    width: 56, height: 56, borderRadius: Radius.lg,
    overflow: 'hidden',
    alignItems: 'center', justifyContent: 'center',
  },
  buyerAvatar: {
    width: '100%',
    height: '100%',
  },
  buyerTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  buyerName: { fontSize: 14, fontWeight: '700' },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  ratingText: { fontSize: 12, fontWeight: '700' },
  buyerCrops: { fontSize: 11, marginTop: 2, marginBottom: 6 },
  buyerTagRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  verifiedBadge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: Radius.full },
  verifiedText: { fontSize: 9, fontWeight: '700', letterSpacing: 0.5 },
  distText: { fontSize: 10 },

  // Advisor
  advisorCard: {
    backgroundColor: '#0f172a', borderRadius: Radius.xl,
    padding: 20, overflow: 'hidden', gap: 6,
  },
  blob: {
    position: 'absolute', right: -20, top: -20,
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: 'rgba(19,109,236,0.18)',
  },
  advisorTitle: { color: '#fff', fontSize: 15, fontWeight: '700' },
  advisorSub: { color: '#94a3b8', fontSize: 11, marginBottom: 8 },
  advisorTip: {
    flexDirection: 'row', gap: 10, alignItems: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.08)', padding: 12,
    borderRadius: Radius.lg,
  },
  advisorTipText: { color: '#fff', fontSize: 13, fontWeight: '500', flex: 1 },
});
