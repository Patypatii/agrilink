/**
 * Voice Interaction History — Review past AI conversations
 * Converted from: designfiles/stitch_farmer_dashboard/voice_interaction_history/code.html
 */

import React from 'react';
import {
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
import { ActivityIndicator, RefreshControl } from 'react-native';

export default function VoiceHistoryScreen() {
  const scheme = useColorScheme() ?? 'light';
  const c = Colors[scheme];
  const router = useRouter();

  const [history, setHistory] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);

  const loadHistory = async () => {
    try {
      const data = await fetchFromAPI('/ai/history');
      
      // Group by date
      const grouped: any = {};
      data.forEach((item: any) => {
        const date = new Date(item.createdAt);
        const dayKey = date.toDateString() === new Date().toDateString() ? 'Today' :
                     date.toDateString() === new Date(Date.now() - 86400000).toDateString() ? 'Yesterday' :
                     date.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
        
        if (!grouped[dayKey]) grouped[dayKey] = { day: dayKey, items: [] };
        grouped[dayKey].items.push({
          id: item._id,
          query: item.query,
          response: item.response,
          meta: `${date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })} • ${item.duration || '0:05s'}`
        });
      });
      
      setHistory(Object.values(grouped));
    } catch (error) {
      console.error('Failed to load voice history:', error);
    } finally {
      setLoading(false);
    }
  };

  const [refreshing, setRefreshing] = React.useState(false);

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    loadHistory();
  }, []);

  if (loading && !refreshing) {
    return (
      <View style={[styles.container, { backgroundColor: c.background, alignItems: 'center', justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color={Primary} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: c.background }]}>
      
      {/* Tabs */}
      <View style={[styles.tabs, { backgroundColor: c.card, borderBottomColor: c.border }]}>
        <View style={styles.tabList}>
          <Pressable style={[styles.tab, { borderBottomColor: Primary }]}>
            <Text style={[styles.tabText, { color: Primary }]}>All Recordings</Text>
          </Pressable>
          <Pressable style={styles.tab}>
            <Text style={[styles.tabText, { color: c.textMuted }]}>Favorites</Text>
          </Pressable>
        </View>
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false} 
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Primary} />}
      >
        {history.length === 0 ? (
          <View style={{ padding: 40, alignItems: 'center' }}>
            <Icon name="history" size={48} color={c.textSubtle} />
            <Text style={{ color: c.textMuted, marginTop: 16, textAlign: 'center' }}>No voice interactions yet. Try talking to the AI assistant!</Text>
          </View>
        ) : history.map((section, idx) => (
          <View key={idx} style={styles.section}>
            <Text style={styles.dayLabel}>{section.day.toUpperCase()}</Text>
            <View style={styles.list}>
              {section.items.map((item) => (
                <Card key={item.id} style={styles.itemCard}>
                  <View style={styles.itemHeader}>
                    <View style={styles.queryWrap}>
                      <View style={[styles.micIcon, { backgroundColor: Primary + '1A' }]}>
                        <Icon name="mic" size={20} color={Primary} />
                      </View>
                      <View>
                        <Text style={[styles.queryText, { color: c.text }]}>"{item.query}"</Text>
                        <Text style={styles.metaText}>{item.meta}</Text>
                      </View>
                    </View>
                    <Pressable style={[styles.playBtn, { backgroundColor: Primary }]}>
                      <Icon name="play-arrow" size={20} color="#fff" />
                    </Pressable>
                  </View>
                  <View style={[styles.responseBox, { backgroundColor: scheme === 'dark' ? '#1e293b' : '#f8fafc', borderLeftColor: Primary + '80' }]}>
                    <Text style={[styles.responseText, { color: c.textSubtle }]}>
                      "{item.response}"
                    </Text>
                  </View>
                </Card>
              ))}
            </View>
          </View>
        ))}
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Floating Action Button */}
      <View style={styles.fabContainer}>
         <Pressable style={[styles.fab, { backgroundColor: Primary }]}>
           <Icon name="mic" size={32} color="#fff" />
         </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  tabs: { borderBottomWidth: 1 },
  tabList: { flexDirection: 'row', paddingHorizontal: 16, gap: 32 },
  tab: { paddingVertical: 16, borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabText: { fontSize: 14, fontWeight: '700' },

  scroll: { padding: 16 },
  section: { marginBottom: 24 },
  dayLabel: { fontSize: 11, fontWeight: '800', color: '#64748b', marginBottom: 12, letterSpacing: 1 },
  list: { gap: 12 },
  itemCard: { padding: 16, gap: 12 },
  itemHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  queryWrap: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  micIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  queryText: { fontSize: 15, fontWeight: '700' },
  metaText: { fontSize: 12, color: '#64748b', marginTop: 2 },
  playBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', elevation: 4 },
  
  responseBox: { padding: 12, borderRadius: 8, borderLeftWidth: 4 },
  responseText: { fontSize: 13, fontStyle: 'italic', lineHeight: 18 },

  fabContainer: { position: 'absolute', bottom: 32, left: 0, right: 0, alignItems: 'center' },
  fab: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', elevation: 8, boxShadow: `0 4px 8px ${Primary}4D` },
});
