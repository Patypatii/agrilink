/**
 * Trade Details — Status tracking and history
 * Converted from: designfiles/stitch_farmer_dashboard/trade_details/code.html
 */

import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors, Primary, Radius, Spacing } from '@/constants/theme';
import { Icon } from '@/components/ui/icon';
import { Card } from '@/components/ui/card';
import { fetchFromAPI } from '@/lib/api';

export default function TradeDetailsScreen() {
  const scheme = useColorScheme() ?? 'light';
  const c = Colors[scheme];
  const router = useRouter();
  const { id } = useLocalSearchParams();

  const [trade, setTrade] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadTrade = async () => {
      if (!id) {
         setLoading(false);
         return;
      }
      try {
        const data = await fetchFromAPI(`/market/${id}`);
        setTrade(data);
      } catch (err) {
        console.error('Failed to load trade details:', err);
      } finally {
        setLoading(false);
      }
    };
    loadTrade();
  }, [id]);

  if (loading) {
     return (
       <View style={[styles.container, { backgroundColor: c.background, justifyContent: 'center', alignItems: 'center' }]}>
         <ActivityIndicator size="large" color={Primary} />
       </View>
     );
  }

  if (!trade) {
     return (
       <View style={[styles.container, { backgroundColor: c.background, justifyContent: 'center', alignItems: 'center' }]}>
         <Text style={{ color: c.textMuted }}>Trade not found. Please provide an ID.</Text>
         <Pressable onPress={() => router.back()} style={{ marginTop: 16 }}>
           <Text style={{ color: Primary, fontWeight: '700' }}>Go Back</Text>
         </Pressable>
       </View>
     );
  }

  const isCompleted = trade.status === 'Completed';
  const isPending = trade.status === 'Pending';
  
  const timeline = [
    { title: 'Trade Complete', time: isCompleted ? new Date(trade.updatedAt).toLocaleDateString() : 'Pending', sub: 'Funds exchanged', done: isCompleted },
    { title: 'Trade Accepted', time: isPending ? 'Pending' : new Date(trade.updatedAt).toLocaleDateString(), sub: 'Contract signed by both parties', done: !isPending },
    { title: 'Trade Initiated', time: new Date(trade.createdAt).toLocaleDateString(), sub: 'Initial proposal created', done: true },
  ];

  const counterpart = trade.buyerId ? trade.buyerId : trade.sellerId; // In a full logic we'd check if user is buyer or seller
  const counterpartName = counterpart?.companyName || counterpart?.fullName || 'Platform Trade';

  return (
    <View style={[styles.container, { backgroundColor: c.background }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        
        {/* Delivery Status Card */}
        <View style={styles.p16}>
          <View style={[styles.statusBox, { backgroundColor: isCompleted ? '#ecfdf5' : Primary + '0D', borderColor: isCompleted ? '#10b981' : Primary + '1A' }]}>
            <View style={styles.statusHeader}>
              <Text style={[styles.statusTag, { color: isCompleted ? '#10b981' : Primary }]}>
                 {trade.status.toUpperCase()}
              </Text>
              <Text style={styles.etaText}>{isCompleted ? 'Finished' : 'In Progress'}</Text>
            </View>
            <View style={[styles.track, { backgroundColor: c.surface }]}>
              <View style={[styles.fill, { width: isCompleted ? '100%' : isPending ? '30%' : '65%', backgroundColor: isCompleted ? '#10b981' : Primary }]} />
            </View>
            <View style={styles.trackLabels}>
              <Text style={styles.trackLabel}>Initiated</Text>
              <Text style={styles.trackLabel}>Completed</Text>
            </View>
          </View>
        </View>

        {/* Crop & Buyer Info */}
        <View style={styles.p16}>
          <Card style={styles.infoCard}>
             <View style={[styles.iconBox, { backgroundColor: Primary + '1A' }]}>
                <Icon name="agriculture" size={32} color={Primary} />
             </View>
             <View style={styles.infoText}>
                <Text style={[styles.infoTitle, { color: c.text }]}>{trade.amount} {trade.item}</Text>
                <Text style={styles.infoBuyer}>Partner: <Text style={{ color: Primary, fontWeight: '700' }}>{counterpartName}</Text></Text>
                <Text style={styles.infoMeta}>Order #{trade._id.substring(0, 8).toUpperCase()}</Text>
             </View>
          </Card>
        </View>

        {/* Financial Highlights */}
        <View style={styles.statsGrid}>
          <View style={[styles.statItem, { backgroundColor: c.surface, borderColor: c.border }]}>
            <Text style={styles.statLabel}>TOTAL VALUE</Text>
            <Text style={[styles.statVal, { color: Primary }]}>{trade.total}</Text>
          </View>
          <View style={[styles.statItem, { backgroundColor: c.surface, borderColor: c.border }]}>
            <Text style={styles.statLabel}>PAYMENT STATUS</Text>
            <View style={styles.pStatus}>
              <View style={[styles.pDot, { backgroundColor: isCompleted ? '#22c55e' : '#f59e0b' }]} />
              <Text style={[styles.pText, { color: c.text }]}>{isCompleted ? 'Resolved' : 'Escrow Pending'}</Text>
            </View>
          </View>
        </View>

        {/* Quick Actions */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.actionScroll}>
          {trade.buyerId && (
            <Pressable 
              style={[styles.actionBtn, { backgroundColor: Primary }]} 
              onPress={() => router.push(`/chat?tradeId=${trade._id}&partnerName=${counterpartName}`)}
            >
              <Icon name="chat" size={16} color="#fff" />
              <Text style={styles.actionBtnText}>Message Partner</Text>
            </Pressable>
          )}
          <Pressable style={[styles.actionBtn, { backgroundColor: c.surface }]}>
            <Icon name="download" size={16} color={c.text} />
            <Text style={[styles.actionBtnText, { color: c.text }]}>Invoice</Text>
          </Pressable>
        </ScrollView>

        {/* Timeline */}
        <View style={styles.timelineSec}>
          <Text style={[styles.timelineTitle, { color: c.text }]}>Trade Timeline</Text>
          <View style={styles.timelineList}>
            <View style={[styles.vLine, { backgroundColor: c.surface }]} />
            {timeline.map((item, idx) => (
              <View key={idx} style={styles.tItem}>
                <View style={[styles.tDot, { backgroundColor: item.done ? Primary : c.surface }]}>
                  <Icon name="check" size={14} color={item.done ? "#fff" : c.border} />
                </View>
                <View style={styles.tContent}>
                  <Text style={[styles.tTitle, { color: c.text }]}>{item.title}</Text>
                  <Text style={styles.tTime}>{item.time}</Text>
                  <Text style={styles.tSub}>{item.sub}</Text>
                </View>
              </View>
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
  scroll: { },
  p16: { paddingHorizontal: 16, paddingTop: 16 },
  statusBox: { padding: 20, borderRadius: Radius.xl, borderWidth: 1 },
  statusHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  statusTag: { fontSize: 12, fontWeight: '800', tracking: 1 },
  etaText: { fontSize: 11, color: '#64748b' },
  track: { height: 8, borderRadius: 4, overflow: 'hidden', marginBottom: 12 },
  fill: { height: '100%', borderRadius: 4 },
  trackLabels: { flexDirection: 'row', justifyContent: 'space-between' },
  trackLabel: { fontSize: 11, color: '#94a3b8', fontWeight: '500' },

  infoCard: { flexDirection: 'row', gap: 16, padding: 16 },
  iconBox: { width: 64, height: 64, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  infoText: { flex: 1, gap: 2 },
  infoTitle: { fontSize: 18, fontWeight: '800' },
  infoBuyer: { fontSize: 14, color: '#64748b' },
  infoMeta: { fontSize: 12, color: '#94a3b8' },

  statsGrid: { flexDirection: 'row', padding: 16, gap: 12 },
  statItem: { flex: 1, padding: 16, borderRadius: Radius.xl, borderWidth: 1 },
  statLabel: { fontSize: 10, fontWeight: '800', color: '#94a3b8', marginBottom: 4 },
  statVal: { fontSize: 18, fontWeight: '800' },
  pStatus: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  pDot: { width: 8, height: 8, borderRadius: 4 },
  pText: { fontSize: 13, fontWeight: '700' },

  actionScroll: { paddingHorizontal: 16, gap: 10, paddingVertical: 8 },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, height: 44, paddingHorizontal: 16, borderRadius: 10 },
  actionBtnText: { color: '#fff', fontSize: 13, fontWeight: '700' },

  timelineSec: { padding: 24 },
  timelineTitle: { fontSize: 16, fontWeight: '800', marginBottom: 24 },
  timelineList: { position: 'relative' },
  vLine: { position: 'absolute', left: 11, top: 2, bottom: 2, width: 2 },
  tItem: { flexDirection: 'row', gap: 16, marginBottom: 32 },
  tDot: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', zIndex: 1 },
  tContent: { flex: 1, gap: 2 },
  tTitle: { fontSize: 14, fontWeight: '700' },
  tTime: { fontSize: 12, color: '#64748b' },
  tSub: { fontSize: 12, color: '#94a3b8', fontStyle: 'italic', marginTop: 2 },
});

