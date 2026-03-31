/**
 * Buyer Details — Business Profile & Reputation
 * Converted from: designfiles/stitch_farmer_dashboard/buyer_details/code.html
 */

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
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors, Primary, Radius, Spacing } from '@/constants/theme';
import { Icon } from '@/components/ui/icon';
import { Card } from '@/components/ui/card';
import { fetchFromAPI } from '@/lib/api';

export default function BuyerDetailsScreen() {
  const scheme = useColorScheme() ?? 'light';
  const c = Colors[scheme];
  const router = useRouter();
  const { id } = useLocalSearchParams();

  const [buyer, setBuyer] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // If no id passed, we just show a placeholder or we can use a known buyer ID for demo.
    // Ideally we should get the id from navigation params.
    const loadBuyer = async () => {
      try {
        if (!id) {
           // For demo, if accessed without ID, just dummy data or fallback
           setBuyer({
             _id: 'dummy',
             fullName: 'GreenHarvest Exports',
             companyName: 'GreenHarvest Exports',
             location: 'Johannesburg, South Africa',
             bio: 'Leading crop buyer in the region.',
           });
           setLoading(false);
           return;
        }

        const data = await fetchFromAPI(`/auth/users/${id}`);
        setBuyer(data);
      } catch (err) {
        console.error('Failed to load buyer:', err);
      } finally {
        setLoading(false);
      }
    };
    loadBuyer();
  }, [id]);

  if (loading || !buyer) {
     return (
        <View style={[styles.container, { backgroundColor: c.background, justifyContent: 'center', alignItems: 'center' }]}>
           <ActivityIndicator size="large" color={Primary} />
        </View>
     );
  }

  return (
    <View style={[styles.container, { backgroundColor: c.background }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        
        {/* Profile Header */}
        <View style={[styles.header, { backgroundColor: c.card }]}>
          <View style={styles.avatarWrap}>
            <View style={[styles.avatar, { borderColor: Primary + '1A' }]} />
            <View style={[styles.vBadge, { backgroundColor: Primary }]}>
              <Icon name="verified" size={12} color="#fff" />
            </View>
          </View>
          <Text style={[styles.name, { color: c.text }]}>{buyer.companyName || buyer.fullName}</Text>
          <View style={styles.ratingRow}>
            <Icon name="star" size={16} color="#eab308" />
            <Text style={[styles.ratingVal, { color: c.text }]}>4.8</Text>
            <Text style={styles.reviewCount}>(124 reviews)</Text>
          </View>
          <View style={styles.locRow}>
            <Icon name="location-on" size={14} color="#64748b" />
            <Text style={styles.locText}>{buyer.location || 'Nairobi, Kenya'}</Text>
          </View>
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <Card style={styles.statItem}>
            <Icon name="shopping-cart" size={20} color={Primary} />
            <Text style={styles.statLabel}>PURCHASES</Text>
            <Text style={[styles.statVal, { color: c.text }]}>1,240 Tons</Text>
          </Card>
          <Card style={styles.statItem}>
            <Icon name="calendar-today" size={20} color={Primary} />
            <Text style={styles.statLabel}>ACTIVE SINCE</Text>
            <Text style={[styles.statVal, { color: c.text }]}>2018</Text>
          </Card>
          <Card style={styles.statItem}>
            <Icon name="payments" size={20} color={Primary} />
            <Text style={styles.statLabel}>AVG. PAY</Text>
            <Text style={[styles.statVal, { color: c.text }]}>3 Days</Text>
          </Card>
        </View>

        {/* Crop Chips */}
        <View style={styles.section}>
          <Text style={[styles.secTitle, { color: c.text }]}>Preferred Crops</Text>
          <View style={styles.chipList}>
            {['Maize', 'Soybeans', 'Wheat', 'Sunflower Seeds'].map(crop => (
              <View key={crop} style={[styles.chip, { backgroundColor: Primary + '1A', borderColor: Primary + '33' }]}>
                <Text style={styles.chipText}>{crop}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Recent Trades */}
        <View style={styles.section}>
          <View style={styles.secHeader}>
            <Text style={[styles.secTitle, { color: c.text }]}>Recent Successful Trades</Text>
            <Pressable><Text style={[styles.viewAll, { color: Primary }]}>View All</Text></Pressable>
          </View>
          <View style={styles.tradeList}>
            {[
              { crop: '50 Tons Yellow Maize', date: 'Oct 12, 2023', price: '$12,500' },
              { crop: '20 Tons Soybeans', date: 'Oct 05, 2023', price: '$8,200' }
            ].map((t, i) => (
              <Card key={i} style={styles.tradeCard}>
                <View style={[styles.tradeIcon, { backgroundColor: '#ecfdf5' }]}>
                  <Icon name="check-circle" size={20} color="#10b981" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.tradeCrop, { color: c.text }]}>{t.crop}</Text>
                  <Text style={styles.tradeDate}>Closed on {t.date}</Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={[styles.tradePrice, { color: c.text }]}>{t.price}</Text>
                  <Text style={styles.tradeStatus}>COMPLETED</Text>
                </View>
              </Card>
            ))}
          </View>
        </View>

        {/* Reviews */}
        <View style={[styles.section, { paddingBottom: 120 }]}>
          <Text style={[styles.secTitle, { color: c.text }]}>Farmer Reviews</Text>
          <View style={styles.reviewList}>
            {[
              { name: 'Lukas Mbeki', type: 'Maize Producer', text: '"Extremely reliable buyer. Payment was processed within 48 hours of delivery."' },
              { name: 'Sarah Jenkins', type: 'Soybean Specialist', text: '"Consistent communication throughout the trade process. Professional logistics."' }
            ].map((r, i) => (
              <View key={i} style={[styles.reviewBox, { backgroundColor: Primary + '08', borderColor: Primary + '1A' }]}>
                 <View style={styles.reviewHead}>
                   <View style={styles.reviewUser}>
                     <View style={styles.miniAvatar} />
                     <View>
                        <Text style={[styles.revName, { color: c.text }]}>{r.name}</Text>
                        <Text style={styles.revType}>{r.type}</Text>
                     </View>
                   </View>
                   <View style={styles.stars}>
                     {[1,2,3,4,5].map(s => <Icon key={s} name="star" size={10} color="#eab308" />)}
                   </View>
                 </View>
                 <Text style={[styles.revText, { color: c.text }]}>{r.text}</Text>
              </View>
            ))}
          </View>
        </View>

      </ScrollView>

      {/* Footer Actions */}
      <View style={[styles.footer, { backgroundColor: c.background + 'EE', borderTopColor: c.border }]}>
        <Pressable style={[styles.msgBtn, { borderColor: Primary }]} onPress={() => router.push(`/messages`)}>
          <Icon name="chat-bubble" size={20} color={Primary} />
          <Text style={styles.msgBtnText}>Message</Text>
        </Pressable>
        <Pressable 
          style={[styles.initBtn, { backgroundColor: Primary }]}
          onPress={() => router.push({
            pathname: '/trade-setup',
            params: { partnerId: buyer._id, partnerName: buyer.companyName || buyer.fullName }
          })}
        >
          <Icon name="handshake" size={20} color="#fff" />
          <Text style={styles.initBtnText}>Initiate Trade</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { },
  header: { alignItems: 'center', padding: 32, gap: 12 },
  avatarWrap: { position: 'relative' },
  avatar: { width: 120, height: 120, borderRadius: 60, backgroundColor: '#f1f5f9', borderWidth: 4 },
  vBadge: { position: 'absolute', bottom: 4, right: 4, width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#fff' },
  name: { fontSize: 24, fontWeight: '800', textAlign: 'center' },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  ratingVal: { fontSize: 15, fontWeight: '800' },
  reviewCount: { fontSize: 14, color: '#64748b' },
  locRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  locText: { fontSize: 14, color: '#64748b' },

  statsGrid: { flexDirection: 'row', padding: 16, gap: 10 },
  statItem: { flex: 1, padding: 16, gap: 6 },
  statLabel: { fontSize: 9, fontWeight: '800', color: '#64748b' },
  statVal: { fontSize: 16, fontWeight: '800' },

  section: { padding: 20 },
  secTitle: { fontSize: 18, fontWeight: '800', marginBottom: 12 },
  chipList: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { height: 36, paddingHorizontal: 16, borderRadius: 18, justifyContent: 'center', borderWidth: 1 },
  chipText: { color: Primary, fontSize: 13, fontWeight: '700' },

  secHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  viewAll: { fontSize: 13, fontWeight: '700' },
  tradeList: { gap: 12 },
  tradeCard: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 },
  tradeIcon: { width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  tradeCrop: { fontSize: 14, fontWeight: '700' },
  tradeDate: { fontSize: 11, color: '#94a3b8' },
  tradePrice: { fontSize: 14, fontWeight: '800' },
  tradeStatus: { fontSize: 9, fontWeight: '800', color: '#10b981' },

  reviewList: { gap: 16 },
  reviewBox: { padding: 16, borderRadius: Radius.xl, borderWidth: 1, gap: 12 },
  reviewHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  reviewUser: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  miniAvatar: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#f1f5f9' },
  revName: { fontSize: 13, fontWeight: '800' },
  revType: { fontSize: 10, color: '#64748b' },
  stars: { flexDirection: 'row', gap: 2 },
  revText: { fontSize: 12, fontStyle: 'italic', lineHeight: 18 },

  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, paddingHorizontal: 16, paddingVertical: 16, paddingBottom: 32, flexDirection: 'row', gap: 12, borderTopWidth: 1 },
  msgBtn: { flex: 1, height: 56, borderRadius: Radius.xl, borderWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  msgBtnText: { color: Primary, fontSize: 15, fontWeight: '800' },
  initBtn: { flex: 1.5, height: 56, borderRadius: Radius.xl, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  initBtnText: { color: '#fff', fontSize: 15, fontWeight: '800' },
});
