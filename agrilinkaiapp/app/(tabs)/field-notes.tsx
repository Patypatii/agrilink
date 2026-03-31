/**
 * Field Notes — List of recorded field notes and CTAs to add new ones
 */

import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors, Primary, Radius, Spacing } from '@/constants/theme';
import { Icon } from '@/components/ui/icon';
import { fetchFromAPI } from '@/lib/api';

export default function FieldNotesScreen() {
  const scheme = useColorScheme() ?? 'light';
  const c = Colors[scheme];
  const router = useRouter();
  const [notes, setNotes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadNotes();
  }, []);

  const loadNotes = async () => {
    try {
      setLoading(true);
      const data = await fetchFromAPI('/notes');
      setNotes(data.reverse()); // Newest first
    } catch (error) {
      console.error('Failed to load notes:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderCTA = (icon: any, title: string, sub: string, route: any) => (
    <Pressable 
      onPress={() => router.push(route)}
      style={[styles.ctaCard, { backgroundColor: c.card, borderColor: c.border }]}
    >
      <View style={[styles.ctaIcon, { backgroundColor: Primary + '1A' }]}>
        <Icon name={icon} size={24} color={Primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.ctaTitle, { color: c.text }]}>{title}</Text>
        <Text style={[styles.ctaSub, { color: c.textMuted }]}>{sub}</Text>
      </View>
      <Icon name="chevron-right" size={20} color={c.textSubtle} />
    </Pressable>
  );

  const renderNote = ({ item }: { item: any }) => (
    <Pressable 
      onPress={() => router.push(`/note-details/${item.id || item._id}` as any)}
      style={[styles.noteCard, { backgroundColor: c.surface, borderColor: c.border }]}
    >
      <View style={styles.noteHeader}>
        <View style={[styles.catBadge, { backgroundColor: Primary + '1A' }]}>
          <Text style={[styles.catText, { color: Primary }]}>{item.category}</Text>
        </View>
        <Text style={[styles.noteDate, { color: c.textMuted }]}>
          {new Date(item.createdAt).toLocaleDateString()}
        </Text>
      </View>
      <Text style={[styles.noteText, { color: c.text }]} numberOfLines={3}>
        {item.text}
      </Text>
      {item.image && (
        <Image source={{ uri: item.image }} style={styles.noteImage} />
      )}
      {item.location && (
        <View style={styles.locationRow}>
          <Icon name="location-on" size={14} color={c.textMuted} />
          <Text style={[styles.locationText, { color: c.textMuted }]}>Captured in field</Text>
        </View>
      )}
    </Pressable>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: c.background }]} edges={['top']}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: c.text }]}>Field Notes</Text>
        <Pressable onPress={loadNotes} disabled={loading}>
          <Icon name="refresh" size={22} color={c.textMuted} />
        </Pressable>
      </View>

      <FlatList
        data={notes}
        keyExtractor={(item) => item.id}
        renderItem={renderNote}
        contentContainerStyle={styles.scroll}
        ListHeaderComponent={
          <View style={styles.ctaSection}>
            <Text style={styles.secLabel}>QUICK ADD</Text>
            {renderCTA('mic', 'Voice Note', 'Record observations by speaking', '/record-field-note')}
            {renderCTA('edit', 'Text Note', 'Manually type a field observation', '/confirm-field-note')}
          </View>
        }
        ListEmptyComponent={
          loading ? (
            <ActivityIndicator size="large" color={Primary} style={{ marginTop: 40 }} />
          ) : (
            <View style={styles.empty}>
              <Icon name="note-add" size={48} color={c.border} />
              <Text style={[styles.emptyText, { color: c.textMuted }]}>No field notes yet</Text>
            </View>
          )
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    paddingHorizontal: 24, 
    paddingVertical: 16 
  },
  title: { fontSize: 24, fontWeight: '800' },
  scroll: { padding: 20, paddingBottom: 100 },

  ctaSection: { marginBottom: 32, gap: 12 },
  secLabel: { fontSize: 11, fontWeight: '800', color: '#64748b', letterSpacing: 1, marginBottom: 4 },
  ctaCard: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    padding: 16, 
    borderRadius: Radius.xl, 
    borderWidth: 1, 
    gap: 16 
  },
  ctaIcon: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  ctaTitle: { fontSize: 16, fontWeight: '700' },
  ctaSub: { fontSize: 12, marginTop: 2 },

  noteCard: { padding: 16, borderRadius: Radius.xl, borderWidth: 1, marginBottom: 16, gap: 12 },
  noteHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  catBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  catText: { fontSize: 11, fontWeight: '700' },
  noteDate: { fontSize: 12 },
  noteText: { fontSize: 15, lineHeight: 22 },
  noteImage: { width: '100%', height: 160, borderRadius: Radius.lg },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  locationText: { fontSize: 12 },

  empty: { alignItems: 'center', marginTop: 60, gap: 12 },
  emptyText: { fontSize: 16, fontWeight: '600' },
});
