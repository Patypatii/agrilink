/**
 * Recording Field Note — Voice-to-Text entry
 * Converted from: designfiles/stitch_farmer_dashboard/recording_field_note/code.html
 */

import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors, Primary, Radius, Spacing } from '@/constants/theme';
import { Icon } from '@/components/ui/icon';
import { useRef, useState, useEffect } from 'react';
import { requestRecordingPermissionsAsync, setAudioModeAsync, useAudioRecorder, useAudioRecorderState } from 'expo-audio';
import { ActivityIndicator, Vibration, Platform } from 'react-native';

export default function RecordFieldNoteScreen() {
  const scheme = useColorScheme() ?? 'light';
  const c = Colors[scheme];
  const router = useRouter();

  const [phase, setPhase] = useState<'idle' | 'recording' | 'stopping'>('idle');
  const [wave, setWave] = useState<number[]>(new Array(12).fill(6));
  
  const options = {
    extension: Platform.OS === 'web' ? '.webm' : '.m4a',
    sampleRate: 44100,
    numberOfChannels: 1,
    bitRate: 128000,
  };

  const recorder = useAudioRecorder(options as any);
  const status = useAudioRecorderState(recorder, 100);

  useEffect(() => {
    const init = async () => {
      await requestRecordingPermissionsAsync();
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      startRecording();
    };
    init();
    return () => {
      if (recorder.isRecording) recorder.stop();
    };
  }, []);

  // Wiggle the wave when recording
  useEffect(() => {
    let interval: any;
    if (status.isRecording) {
      interval = setInterval(() => {
        setWave(prev => prev.map(() => Math.floor(Math.random() * 10) + 4));
      }, 100);
    } else {
      setWave(new Array(12).fill(6));
    }
    return () => clearInterval(interval);
  }, [status.isRecording]);

  const startRecording = async () => {
    try {
      if (Platform.OS !== 'web') Vibration.vibrate(50);
      if (!recorder.getStatus().canRecord) {
        await recorder.prepareToRecordAsync();
      }
      recorder.record();
      setPhase('recording');
    } catch (err) {
      console.error('Failed to start recording:', err);
    }
  };

  const stopRecording = async () => {
    if (phase !== 'recording') return;
    setPhase('stopping');
    try {
      await recorder.stop();
      const uri = recorder.uri;
      // Navigate to confirmation with the audio URI
      router.push({
        pathname: '/confirm-field-note',
        params: { audioUri: uri }
      });
    } catch (err) {
      console.error('Failed to stop recording:', err);
      setPhase('idle');
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: c.background }]}>
      
      {/* Centered Content */}
      <View style={[styles.card, { backgroundColor: c.card }]}>
        <View style={[styles.header, { borderBottomColor: c.border }]}>
          <Pressable onPress={() => router.back()} style={styles.closeBtn}>
            <Icon name="close" size={24} color={c.textSubtle} />
          </Pressable>
          <Text style={[styles.headerTitle, { color: c.text }]}>Recording Field Note</Text>
          <View style={{ width: 40 }} />
        </View>

        <View style={styles.content}>
          <View style={styles.statusWrap}>
            <Text style={[styles.statusSub, { color: Primary }]}>AGRILINK AI LISTENING</Text>
            <Text style={[styles.statusMain, { color: c.text }]}>Listening...</Text>
          </View>

          {/* Visualization */}
          <View style={styles.vizContainer}>
             <View style={[styles.pulseCircle, { backgroundColor: Primary + '1A' }]} />
             <View style={[styles.pulseCircleLarge, { backgroundColor: Primary + '0D' }]} />
             <View style={[styles.micBtn, { backgroundColor: Primary }]}>
               <Icon name="mic" size={48} color="#fff" />
             </View>
          </View>

          {/* Waveform SIm */}
          <View style={styles.waveform}>
             {[4, 8, 6, 10, 12, 7, 9, 5, 11, 4, 8, 6].map((h, i) => (
               <View key={i} style={[styles.waveBar, { height: h * 4, backgroundColor: Primary }]} />
             ))}
          </View>

          {/* Real-time transcription preview */}
          <View style={[styles.transcriptBox, { backgroundColor: c.surface, borderColor: c.border }]}>
            <Text style={[styles.transcriptText, { color: c.textSubtle }]}>
              {status.isRecording ? "Listening to your voice..." : "Preparing..."}
            </Text>
          </View>
        </View>

        {/* Footer */}
        <View style={[styles.footer, { borderTopColor: c.border }]}>
          <Pressable 
            onPress={stopRecording}
            disabled={phase !== 'recording'}
            style={[styles.stopBtn, { backgroundColor: Primary, opacity: phase === 'recording' ? 1 : 0.6 }]}
          >
            {phase === 'stopping' ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Icon name="stop-circle" size={20} color="#fff" />
                <Text style={styles.stopBtnText}>Stop Recording</Text>
              </>
            )}
          </Pressable>
          <Pressable onPress={() => router.back()} style={styles.cancelBtn}>
            <Text style={[styles.cancelText, { color: c.textMuted }]}>Cancel</Text>
          </Pressable>
        </View>

        <View style={styles.tipContainer}>
           <Text style={styles.tipText}>TRANSCRIPTION WILL BE GENERATED AUTOMATICALLY</Text>
        </View>
      </View>

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, justifyContent: 'center' },
  card: { flex: 1, borderRadius: Radius.xl, overflow: 'hidden', elevation: 4, boxShadow: '0 10 20 rgba(0,0,0,0.1)' },
  
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderBottomWidth: 1 },
  closeBtn: { padding: 8 },
  headerTitle: { fontSize: 18, fontWeight: '800' },

  content: { flex: 1, alignItems: 'center', justifyContent: 'space-between', paddingVertical: 40, paddingHorizontal: 24 },
  statusWrap: { alignItems: 'center', gap: 8 },
  statusSub: { fontSize: 13, fontWeight: '700', letterSpacing: 1 },
  statusMain: { fontSize: 32, fontWeight: '800' },

  vizContainer: { width: 224, height: 224, alignItems: 'center', justifyContent: 'center' },
  micBtn: { width: 128, height: 128, borderRadius: 64, alignItems: 'center', justifyContent: 'center', elevation: 8 },
  pulseCircle: { position: 'absolute', width: 160, height: 160, borderRadius: 80 },
  pulseCircleLarge: { position: 'absolute', width: 224, height: 224, borderRadius: 112 },

  waveform: { flexDirection: 'row', alignItems: 'flex-end', height: 48, gap: 4 },
  waveBar: { width: 4, borderRadius: 2 },

  transcriptBox: { width: '100%', padding: 24, borderRadius: Radius.xl, borderWidth: 1 },
  transcriptText: { fontSize: 18, fontStyle: 'italic', textAlign: 'center', lineHeight: 28 },

  footer: { padding: 24, paddingBottom: 12, borderTopWidth: 1, gap: 12 },
  stopBtn: { height: 56, borderRadius: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  stopBtnText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  cancelBtn: { height: 48, alignItems: 'center', justifyContent: 'center' },
  cancelText: { fontSize: 15, fontWeight: '600' },

  tipContainer: { paddingBottom: 24, alignItems: 'center' },
  tipText: { fontSize: 10, fontWeight: '800', color: '#94a3b8', letterSpacing: 1 },
});
