import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors, Primary, Radius } from '@/constants/theme';
import { Icon } from '@/components/ui/icon';
import { fetchFromAPI } from '@/lib/api';

export default function MessagesScreen() {
  const scheme = useColorScheme() ?? 'light';
  const c = Colors[scheme];
  const router = useRouter();

  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadConversations = async () => {
      try {
        const data = await fetchFromAPI('/messages/conversations');
        setConversations(data.conversations || []);
      } catch (err) {
        console.error('Failed to load conversations:', err);
      } finally {
        setLoading(false);
      }
    };
    loadConversations();
  }, []);

  const renderItem = ({ item }: { item: any }) => (
    <Pressable 
      style={[styles.convCard, { backgroundColor: c.card, borderColor: c.border }]}
      onPress={() => router.push(`/chat?tradeId=${item.tradeId}&partnerName=${item.counterpart?.companyName || item.counterpart?.fullName || 'Partner'}`)}
    >
      <View style={styles.avatarWrap}>
        <View style={[styles.avatar, { backgroundColor: Primary + '1A' }]}>
          <Text style={{ color: Primary, fontWeight: '800', fontSize: 18 }}>
            {(item.counterpart?.companyName || item.counterpart?.fullName || '?')[0].toUpperCase()}
          </Text>
        </View>
        {item.unread > 0 && (
          <View style={styles.unreadBadge}>
            <Text style={styles.unreadText}>{item.unread}</Text>
          </View>
        )}
      </View>
      <View style={styles.infoWrap}>
        <View style={styles.nameRow}>
          <Text style={[styles.name, { color: c.text }]} numberOfLines={1}>
            {item.counterpart?.companyName || item.counterpart?.fullName || 'Unknown Partner'}
          </Text>
          <Text style={styles.timeText}>
            {new Date(item.lastMessageAt).toLocaleDateString()}
          </Text>
        </View>
        <Text style={[styles.itemText, { color: Primary }]} numberOfLines={1}>
          Trade: {item.item}
        </Text>
        <Text style={[styles.lastMsg, { color: item.unread > 0 ? c.text : c.textMuted, fontWeight: item.unread > 0 ? '700' : '400' }]} numberOfLines={1}>
          {item.lastMessage || 'No messages yet.'}
        </Text>
      </View>
    </Pressable>
  );

  return (
    <View style={[styles.container, { backgroundColor: c.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: c.card, borderBottomColor: c.border }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Icon name="arrow-back" size={24} color={c.text} />
        </Pressable>
        <Text style={[styles.title, { color: c.text }]}>Messages</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* List */}
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={Primary} />
        </View>
      ) : conversations.length === 0 ? (
        <View style={styles.center}>
          <Icon name="chat-bubble-outline" size={64} color={c.border} />
          <Text style={[styles.emptyText, { color: c.textMuted }]}>No conversations yet.</Text>
          <Text style={[styles.emptySub, { color: c.textMuted }]}>Initiate a trade to start messaging.</Text>
        </View>
      ) : (
        <FlatList
          data={conversations}
          keyExtractor={(item: any) => item.tradeId}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 60, paddingBottom: 16, borderBottomWidth: 1 },
  backBtn: { padding: 4 },
  title: { fontSize: 20, fontWeight: '800' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  emptyText: { fontSize: 18, fontWeight: '700', marginTop: 12 },
  emptySub: { fontSize: 14, textAlign: 'center', paddingHorizontal: 32 },

  list: { padding: 16, gap: 12 },
  convCard: { flexDirection: 'row', padding: 16, borderRadius: Radius.xl, borderWidth: 1, gap: 16, alignItems: 'center' },
  avatarWrap: { position: 'relative' },
  avatar: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  unreadBadge: { position: 'absolute', top: -4, right: -4, backgroundColor: '#ef4444', minWidth: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6, borderWidth: 2, borderColor: '#fff' },
  unreadText: { color: '#fff', fontSize: 10, fontWeight: '800' },
  infoWrap: { flex: 1, gap: 4 },
  nameRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  name: { fontSize: 16, fontWeight: '800', flex: 1, marginRight: 8 },
  timeText: { fontSize: 11, color: '#94a3b8' },
  itemText: { fontSize: 12, fontWeight: '700' },
  lastMsg: { fontSize: 13, marginTop: 2 },
});
