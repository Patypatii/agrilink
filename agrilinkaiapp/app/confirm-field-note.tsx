/**
 * Confirm Field Note — Review and Categorize
 * Converted from: designfiles/stitch_farmer_dashboard/confirm_field_note/code.html
 */

import React from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors, Primary, Radius, Spacing } from '@/constants/theme';
import { Icon } from '@/components/ui/icon';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { fetchFromAPI } from '@/lib/api';
import * as ImagePicker from 'expo-image-picker';
import MapViewComponent, { MarkerComponent } from '@/components/ui/map-view';
import { useLocation } from '@/hooks/use-location';
import { ActivityIndicator, Alert, Platform } from 'react-native';

export default function ConfirmFieldNoteScreen() {
  const scheme = useColorScheme() ?? 'light';
  const c = Colors[scheme];
  const router = useRouter();
  const { audioUri } = useLocalSearchParams();
  const { location } = useLocation();

  const [text, setText] = useState('');
  const [transcribing, setTranscribing] = useState(false);
  const [category, setCategory] = useState('Pest');
  const [image, setImage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (audioUri) {
      processAudio(audioUri as string);
    } else {
      setTranscribing(false);
    }
  }, [audioUri]);

  const processAudio = async (uri: string) => {
    setTranscribing(true);
    try {
      const formData = new FormData();
      if (Platform.OS === 'web') {
        const response = await fetch(uri);
        const blob = await response.blob();
        formData.append('audio', blob, 'note.webm');
      } else {
        const fileExt = uri.split('.').pop() || 'm4a';
        formData.append('audio', {
          uri: uri,
          name: `note.${fileExt}`,
          type: `audio/${fileExt === 'm4a' ? 'x-m4a' : fileExt}`
        } as any);
      }

      const sttJson = await fetchFromAPI('/ai/speech-to-text', {
        method: 'POST',
        body: formData,
      });
      setText(sttJson.text || '');
    } catch (err) {
      console.error('STT error:', err);
      Alert.alert('Error', 'Failed to transcribe audio.');
    } finally {
      setTranscribing(false);
    }
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const handleSave = async () => {
    if (!text.trim()) {
      Alert.alert('Empty Note', 'Please provide some text for your note.');
      return;
    }
    
    setSaving(true);
    try {
      await fetchFromAPI('/notes', {
        method: 'POST',
        body: JSON.stringify({
          text,
          category,
          image,
          location: location ? { lat: location.latitude, lng: location.longitude } : null,
        }),
      });
      Alert.alert('Success', 'Field note saved successfully!');
      router.replace('/(tabs)');
    } catch (err) {
      console.error('Save error:', err);
      Alert.alert('Error', 'Failed to save note. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: c.background }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        
        {/* Transcript Section */}
        <View style={styles.section}>
          <View style={styles.secHeader}>
            <Text style={styles.secLabel}>TRANSCRIBED NOTE</Text>
            <View style={styles.metaRow}>
              <Icon name="mic" size={14} color={Primary} />
              <Text style={[styles.metaText, { color: Primary }]}>Just recorded</Text>
            </View>
          </View>
          <View style={[styles.inputBox, { backgroundColor: c.surface, borderColor: c.border }]}>
            {transcribing ? (
              <ActivityIndicator size="large" color={Primary} style={{ marginTop: 20 }} />
            ) : (
              <TextInput
                multiline
                style={[styles.input, { color: c.text }]}
                value={text}
                onChangeText={setText}
                placeholder="Click the mic icon to transcribe or type here..."
                placeholderTextColor={c.textSubtle}
              />
            )}
            <Pressable onPress={() => audioUri && processAudio(audioUri as string)} style={styles.editIcon}>
              <Icon name={transcribing ? "autorenew" : "edit"} size={18} color={c.textMuted} />
            </Pressable>
          </View>
        </View>

        {/* Categorization */}
        <View style={styles.section}>
          <Text style={styles.secLabel}>CATEGORIZE</Text>
          <View style={styles.chipRow}>
            {[
              { icon: 'bug-report', label: 'Pest' },
              { icon: 'water-drop', label: 'Irrigation' },
              { icon: 'eco', label: 'Growth' },
              { icon: 'add', label: 'Other' },
            ].map((cat, i) => {
              const isActive = category === cat.label;
              return (
                <Pressable 
                  key={i} 
                  onPress={() => setCategory(cat.label)}
                  style={[styles.chip, isActive ? { backgroundColor: Primary + '1A', borderColor: Primary + '33' } : { backgroundColor: c.surface, borderColor: 'transparent' }]}
                >
                  <Icon name={cat.icon as any} size={18} color={isActive ? Primary : c.textSubtle} />
                  <Text style={[styles.chipText, { color: isActive ? Primary : c.textSubtle }]}>{cat.label}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Attachments */}
        <View style={styles.gridSection}>
          <View style={styles.gridCol}>
            <Text style={styles.secLabel}>PHOTO</Text>
            <Pressable onPress={pickImage} style={[styles.photoBox, { borderColor: c.border }]}>
               {image ? (
                 <Image source={{ uri: image }} style={StyleSheet.absoluteFillObject} />
               ) : (
                 <View style={[styles.imgPlaceholder, { backgroundColor: c.surface }]} />
               )}
               <View style={styles.photoOverlay}>
                  <Icon name={image ? "edit" : "add-a-photo"} size={24} color="#fff" />
               </View>
            </Pressable>
          </View>
          <View style={styles.gridCol}>
            <Text style={styles.secLabel}>LOCATION</Text>
            <View style={[styles.mapBox, { borderColor: c.border }]}>
                {location ? (
                  <MapViewComponent
                   style={StyleSheet.absoluteFillObject}
                   initialRegion={{
                     latitude: location.latitude,
                     longitude: location.longitude,
                     latitudeDelta: 0.005,
                     longitudeDelta: 0.005,
                   }}
                  >
                    <MarkerComponent coordinate={{ latitude: location.latitude, longitude: location.longitude }} pinColor={Primary} />
                  </MapViewComponent>
                ) : (
                  <View style={[styles.mapPlaceholder, { backgroundColor: c.surface }]} />
                )}
               <View style={styles.locationBadge}>
                  <Text style={styles.locationText}>{location ? 'Current Location' : 'Location detecting...'}</Text>
               </View>
            </View>
          </View>
        </View>

      </ScrollView>

      <View style={[styles.footer, { backgroundColor: c.background, borderTopColor: c.border }]}>
        <Pressable 
          onPress={handleSave}
          style={[styles.saveBtn, { backgroundColor: Primary, opacity: saving ? 0.7 : 1 }]}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Icon name="save" size={20} color="#fff" />
              <Text style={styles.saveBtnText}>Save Note</Text>
            </>
          )}
        </Pressable>
        <Pressable onPress={() => router.back()} style={[styles.discardBtn, { backgroundColor: c.surface }]}>
          <Icon name="delete" size={20} color={c.textMuted} />
          <Text style={[styles.discardText, { color: c.textMuted }]}>Discard</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: 16 },
  
  section: { marginBottom: 24 },
  secHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  secLabel: { fontSize: 11, fontWeight: '800', color: '#64748b', letterSpacing: 1 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 11, fontWeight: '700' },

  inputBox: { borderRadius: Radius.xl, padding: 16, borderWidth: 1, minHeight: 160, position: 'relative' },
  input: { fontSize: 15, lineHeight: 24, textAlignVertical: 'top', outlineStyle: 'none' } as any,
  editIcon: { position: 'absolute', bottom: 12, right: 12 },

  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 12 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, height: 40, borderRadius: 20, borderWidth: 1 },
  chipText: { fontSize: 14, fontWeight: '700' },

  gridSection: { flexDirection: 'row', gap: 16 },
  gridCol: { flex: 1, gap: 12 },
  photoBox: { aspectRatio: 1, borderRadius: Radius.xl, overflow: 'hidden', borderWidth: 2, borderStyle: 'dashed' },
  imgPlaceholder: { flex: 1 },
  photoOverlay: { position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.3)', alignItems: 'center', justifyContent: 'center' },

  mapBox: { aspectRatio: 1, borderRadius: Radius.xl, overflow: 'hidden', borderWidth: 1, position: 'relative' },
  mapPlaceholder: { flex: 1 },
  locationBadge: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 8, backgroundColor: 'rgba(0,0,0,0.6)' },
  locationText: { color: '#fff', fontSize: 10, fontWeight: '700', textAlign: 'center' },
  pinCenter: { position: 'absolute', inset: 0, alignItems: 'center', justifyContent: 'center' },

  footer: { padding: 16, paddingBottom: 32, borderTopWidth: 1, gap: 12 },
  saveBtn: { height: 56, borderRadius: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, elevation: 4 },
  saveBtnText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  discardBtn: { height: 48, borderRadius: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  discardText: { fontSize: 15, fontWeight: '700' },
});
