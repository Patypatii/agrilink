/**
 * Note Details — Detailed view of a single field note
 */

import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors, Primary, Radius, Spacing } from '@/constants/theme';
import { Icon } from '@/components/ui/icon';
import { fetchFromAPI } from '@/lib/api';
import MapViewComponent, { MarkerComponent } from '@/components/ui/map-view';

export default function NoteDetailsScreen() {
  const { id } = useLocalSearchParams();
  const scheme = useColorScheme() ?? 'light';
  const c = Colors[scheme];
  const router = useRouter();

  const [note, setNote] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);

  useEffect(() => {
    loadNote();
  }, [id]);

  const loadNote = async () => {
    try {
      setLoading(true);
      // We'll fetch all and find by ID for now, or use a specific endpoint if exists
      const data = await fetchFromAPI('/notes');
      const found = data.find((n: any) => n.id === id || n._id === id);
      setNote(found);
    } catch (error) {
      console.error('Failed to load note:', error);
      Alert.alert('Error', 'Could not load note details.');
    } finally {
      setLoading(false);
    }
  };

  const handleAIAnalysis = async () => {
    if (!note) return;
    setAnalyzing(true);
    setAnalysisResult(null);
    try {
      const prompt = `CRITICAL: Skip greetings. Analyze this agricultural field note immediately.
DO NOT USE ANY MARKDOWN SYMBOLS (no stars, no bolding, no hashes).
Category: ${note.category}
Observation: "${note.text}"

REQUIRED OUTPUT:
1. Issue Identification
2. Risk Level (Low/Medium/High)
3. 3 specific action steps.`;

      if (note.image) {
        // Multi-modal analysis
        const formData = new FormData();
        const response = await fetch(note.image);
        const blob = await response.blob();
        formData.append('image', blob, 'field-shot.jpg');
        formData.append('prompt', prompt);

        const res = await fetchFromAPI('/ai/analyze-image', {
          method: 'POST',
          body: formData,
        });
        setAnalysisResult(res.analysis || 'AI image analysis completed.');
      } else {
        // Text-only analysis
        const res = await fetchFromAPI('/ai/chat', {
          method: 'POST',
          body: JSON.stringify({ message: prompt, history: [] })
        });
        setAnalysisResult(res.advice || res.message || 'AI analysis completed.');
      }
    } catch (err) {
      console.error('AI Analysis error:', err);
      Alert.alert('Error', 'Failed to generate AI analysis.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleDelete = async () => {
    Alert.alert(
      'Delete Note',
      'Are you sure you want to delete this field note?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            try {
              await fetchFromAPI(`/notes/${id}`, { method: 'DELETE' });
              router.back();
            } catch (err) {
              Alert.alert('Error', 'Failed to delete note.');
            }
          } 
        }
      ]
    );
  };

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: c.background, justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color={Primary} />
      </View>
    );
  }

  if (!note) {
    return (
      <View style={[styles.container, { backgroundColor: c.background, justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: c.textMuted }}>Note not found</Text>
        <Pressable onPress={() => router.back()} style={{ marginTop: 20 }}>
          <Text style={{ color: Primary, fontWeight: '700' }}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: c.background }]} edges={['top']}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Icon name="arrow-back" size={24} color={c.text} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: c.text }]}>Note Details</Text>
        <Pressable onPress={handleDelete} style={styles.deleteBtn}>
          <Icon name="delete-outline" size={22} color="#ef4444" />
        </Pressable>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* Category & Date */}
        <View style={styles.metaRow}>
          <View style={[styles.catBadge, { backgroundColor: Primary + '1A' }]}>
            <Text style={[styles.catText, { color: Primary }]}>{note.category}</Text>
          </View>
          <Text style={[styles.dateText, { color: c.textSubtle }]}>
            Recorded on {new Date(note.createdAt).toLocaleString()}
          </Text>
        </View>

        {/* Note Text */}
        <View style={[styles.box, { backgroundColor: c.card, borderColor: c.border }]}>
          <Text style={[styles.noteText, { color: c.text }]}>{note.text}</Text>
        </View>

        {/* Media */}
        {note.image && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>ATTACHED PHOTO</Text>
            <Image source={{ uri: note.image }} style={styles.fullImage} resizeMode="cover" />
          </View>
        )}

        {/* AI Analysis Section */}
        <View style={styles.section}>
          <Pressable 
            style={[styles.aiBtn, { backgroundColor: Primary }]} 
            onPress={handleAIAnalysis}
            disabled={analyzing}
          >
            {analyzing ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Icon name="psychology" size={22} color="#fff" />
                <Text style={styles.aiBtnText}>Analyze Observation with AI</Text>
              </>
            )}
          </Pressable>

          {analysisResult && (
            <View style={[styles.analysisBox, { backgroundColor: Primary + '0D', borderColor: Primary + '33' }]}>
              <View style={styles.analysisHeader}>
                <Icon name="auto-awesome" size={18} color={Primary} />
                <Text style={[styles.analysisTitle, { color: Primary }]}>AI Insight</Text>
              </View>
              <Text style={[styles.analysisText, { color: c.text }]}>{analysisResult}</Text>
            </View>
          )}
        </View>

        {/* Map Location */}
        {note.location && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>FIELD LOCATION</Text>
            <View style={[styles.mapWrap, { borderColor: c.border }]}>
              <MapViewComponent
                style={StyleSheet.absoluteFillObject}
                initialRegion={{
                  latitude: note.location.lat,
                  longitude: note.location.lng,
                  latitudeDelta: 0.005,
                  longitudeDelta: 0.005,
                }}
              >
                <MarkerComponent 
                  coordinate={{ latitude: note.location.lat, longitude: note.location.lng }} 
                  pinColor={Primary} 
                />
              </MapViewComponent>
            </View>
            <Text style={styles.mapSub}>Captured during field observation</Text>
          </View>
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    paddingHorizontal: 16, 
    paddingVertical: 12 
  },
  backBtn: { padding: 4 },
  headerTitle: { fontSize: 18, fontWeight: '800' },
  deleteBtn: { padding: 4 },

  scroll: { padding: 20 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 20 },
  catBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  catText: { fontSize: 11, fontWeight: '800', letterSpacing: 0.5 },
  dateText: { fontSize: 12 },

  box: { padding: 20, borderRadius: Radius.xl, borderWidth: 1, marginBottom: 24 },
  noteText: { fontSize: 16, lineHeight: 26 },

  section: { marginBottom: 32 },
  sectionTitle: { fontSize: 11, fontWeight: '800', color: '#64748b', marginBottom: 12, letterSpacing: 1 },
  fullImage: { width: '100%', height: 240, borderRadius: Radius.xl },

  aiBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingVertical: 16, borderRadius: Radius.xl, marginBottom: 16, elevation: 4 },
  aiBtnText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  analysisBox: { padding: 16, borderRadius: Radius.xl, borderWidth: 1, gap: 8 },
  analysisHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  analysisTitle: { fontSize: 14, fontWeight: '800' },
  analysisText: { fontSize: 14, lineHeight: 22 },

  mapWrap: { height: 200, borderRadius: Radius.xl, overflow: 'hidden', borderWidth: 1, marginBottom: 8 },
  mapSub: { fontSize: 12, color: '#94a3b8', textAlign: 'center' },
});
