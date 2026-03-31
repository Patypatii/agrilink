/**
 * Voice Assistant — Real AI voice interaction with Groq Whisper STT + LLM + TTS
 */

import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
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
import { API_URL, fetchFromAPI } from '@/lib/api';
import { getToken, getUser } from '@/lib/auth';
import * as Speech from 'expo-speech';
import { requestRecordingPermissionsAsync, setAudioModeAsync, useAudioRecorder } from 'expo-audio';
import { Platform, Vibration } from 'react-native';

type Message = { id: string; role: 'user' | 'ai'; text: string };
type Phase = 'idle' | 'recording' | 'transcribing' | 'thinking' | 'speaking';



export default function VoiceAssistantScreen() {
  const scheme = useColorScheme() ?? 'light';
  const c = Colors[scheme];
  const router = useRouter();

  const [phase, setPhase] = useState<Phase>('idle');
  const [messages, setMessages] = useState<Message[]>([]);
  const [statusText, setStatusText] = useState('Tap the mic to start');
  const [userName, setUserName] = useState('Farmer');
  const [quickActions, setQuickActions] = useState<any[]>([]);

  const pulseAnim = useRef(new Animated.Value(1)).current;
  const pulseLoop = useRef<Animated.CompositeAnimation | null>(null);

  const recorder = useAudioRecorder({
    extension: Platform.OS === 'web' ? '.webm' : '.m4a',
    sampleRate: 44100,
    numberOfChannels: 1,
    bitRate: 128000,
    ios: { audioQuality: 127 },
    android: { outputFormat: 'mpeg4', audioEncoder: 'aac' },
    web: { mimeType: 'audio/webm' }
  } as any);

  useEffect(() => {
    getUser().then((u) => { if (u?.fullName) setUserName(u.fullName.split(' ')[0]); });
    requestRecordingPermissionsAsync();
    
    const loadActions = async () => {
      try {
        const data = await fetchFromAPI('/ai/voice-actions');
        setQuickActions(data);
      } catch (error) {
        console.error('Failed to load quick actions:', error);
      }
    };
    loadActions();

    return () => { stopPulse(); Speech.stop(); };
  }, []);

  // ── Pulse animation ─────────────────────────────────────────────────────────
  const startPulse = () => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.18, duration: 600, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      ])
    );
    pulseLoop.current = loop;
    loop.start();
  };
  const stopPulse = () => { pulseLoop.current?.stop(); pulseAnim.setValue(1); };

  // ── Recording ───────────────────────────────────────────────────────────────
  const startRecording = async () => {
    try {
      Vibration.vibrate(50); // Haptic signal for "Listening"
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      
      if (!recorder.getStatus().canRecord) {
        await recorder.prepareToRecordAsync();
      }
      recorder.record();
      
      setPhase('recording');
      setStatusText('Listening… tap again to stop');
      startPulse();
    } catch (err) {
      console.error('Recording error:', err);
      setStatusText('Microphone access denied');
    }
  };

  const stopRecording = async () => {
    stopPulse();
    setPhase('transcribing');
    setStatusText('Transcribing your voice…');
    try {
      await recorder.stop();
      const uri = recorder.uri;
      if (uri) await processAudio(uri);
    } catch (err) {
      console.error('Stop recording error:', err);
      setPhase('idle');
      setStatusText('Tap the mic to start');
    }
  };

  const handleMicPress = () => {
    if (phase === 'recording') stopRecording();
    else if (phase === 'idle') startRecording();
  };

  // ── STT → Chat → TTS ────────────────────────────────────────────────────────
  const processAudio = async (uri: string) => {
    try {
      const formData = new FormData();
      
      if (Platform.OS === 'web') {
        const response = await fetch(uri);
        const blob = await response.blob();
        // Web records in webm. Sending it as .m4a causes whisper to fail decoding, resulting in silent audio and massive hallucinations.
        formData.append('audio', blob, 'voice.webm');
      } else {
        const fileExt = uri.split('.').pop() || 'm4a';
        formData.append('audio', { 
          uri: Platform.OS === 'ios' ? uri.replace('file://', '') : uri, 
          name: `voice.${fileExt}`, 
          type: `audio/${fileExt === 'm4a' ? 'x-m4a' : fileExt}` 
        } as any);
      }

      const sttJson = await fetchFromAPI('/ai/speech-to-text', {
        method: 'POST',
        body: formData,
      });
      
      const transcript = sttJson.text?.trim();

      if (!transcript) {
        setStatusText('Could not hear you. Try again.');
        setPhase('idle');
        return;
      }

      await sendMessage(transcript);
    } catch (err: any) {
      console.error('STT error:', err);
      setStatusText('Error processing audio. Try again.');
      setPhase('idle');
    }
  };

  const sendMessage = async (text: string) => {
    const userMsg: Message = { id: Date.now().toString(), role: 'user', text };
    
    // We must capture the updated messages array to send the full history
    let currentMessages: Message[] = [];
    setMessages((prev) => {
      currentMessages = [...prev, userMsg];
      return currentMessages;
    });

    setPhase('thinking');
    setStatusText('AgriLink AI is thinking…');

    try {
      // Map history to OpenAI expected format
      const history = currentMessages.map(m => ({
        role: m.role === 'ai' ? 'assistant' : 'user',
        content: m.text
      }));

      Vibration.vibrate([0, 50, 100, 50]); // Haptic signal for processing

      const chatJson = await fetchFromAPI('/ai/chat', {
        method: 'POST',
        body: JSON.stringify({ message: text, history }),
      });
      
      const advice = chatJson.advice || chatJson.message || 'I could not get a response. Please try again.';

      // Strip markdown symbols before speaking
      const cleanTextForSpeech = (text: string) => {
        return text
          .replace(/[*#_`]/g, '') // Remove basic markdown symbols
          .replace(/\[([^\]]+)\]\([^\)]+\)/g, '$1') // Remove markdown links but keep text
          .trim();
      };
      
      const speechText = cleanTextForSpeech(advice);

      const aiMsg: Message = { id: (Date.now() + 1).toString(), role: 'ai', text: advice };
      setMessages((prev) => [...prev, aiMsg]);

      setPhase('speaking');
      setStatusText('Speaking response…');
      Speech.speak(speechText, {
        language: 'en',
        rate: 0.95,
        onDone: () => { setPhase('idle'); setStatusText('Tap the mic to start'); },
        onError: () => { setPhase('idle'); setStatusText('Tap the mic to start'); },
      });
    } catch (err) {
      console.error('Chat error:', err);
      setPhase('idle');
      setStatusText('AI unavailable. Please try again.');
    }
  };

  const stopSpeaking = () => {
    Speech.stop();
    setPhase('idle');
    setStatusText('Tap the mic to start');
  };

  const micColor = phase === 'recording' ? '#ef4444' : '#fff';
  const orbBg = phase === 'recording' ? '#ef444420' : Primary + '1A';
  const innerBg = phase === 'recording' ? '#ef444440' : Primary + '4D';
  const btnBg = phase === 'recording' ? '#ef4444' : Primary;

  return (
    <View style={[styles.container, { backgroundColor: c.background }]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Header */}
        <View style={styles.welcomeSection}>
          <View style={[styles.avatarCircle, { backgroundColor: Primary + '1A' }]}>
            <Icon name="smart-toy" size={40} color={Primary} />
          </View>
          <Text style={[styles.welcomeTitle, { color: c.text }]}>
            Hello, {userName}!
          </Text>
          <View style={styles.statusRow}>
            {(phase === 'recording' || phase === 'speaking') && (
              <View style={[styles.pulseDot, { backgroundColor: phase === 'recording' ? '#ef4444' : Primary }]} />
            )}
            <Text style={[styles.statusText, { color: phase === 'recording' ? '#ef4444' : Primary }]}>
              {phase === 'recording' ? 'Recording…'
                : phase === 'transcribing' ? 'Transcribing…'
                : phase === 'thinking' ? 'AI thinking…'
                : phase === 'speaking' ? 'Speaking…'
                : 'Voice assistant active'}
            </Text>
          </View>
        </View>

        {/* Orb */}
        <View style={styles.orbContainer}>
          <Animated.View style={[styles.voiceOrb, { backgroundColor: orbBg, transform: [{ scale: pulseAnim }] }]}>
            <View style={[styles.orbInner, { backgroundColor: innerBg }]}>
              <Pressable
                style={[styles.micButton, { backgroundColor: btnBg }]}
                onPress={handleMicPress}
                disabled={phase === 'transcribing' || phase === 'thinking'}
              >
                {(phase === 'transcribing' || phase === 'thinking') ? (
                  <ActivityIndicator color="#fff" size="large" />
                ) : (
                  <Icon name="mic" size={48} color={micColor} />
                )}
              </Pressable>
            </View>
          </Animated.View>

          <View style={styles.listeningTextContainer}>
            <Text style={[styles.listeningTitle, { color: c.text }]}>{statusText}</Text>
            {phase === 'speaking' && (
              <Pressable style={styles.stopSpeakBtn} onPress={stopSpeaking}>
                <Icon name="stop" size={16} color="#ef4444" />
                <Text style={styles.stopSpeakText}>Stop Speaking</Text>
              </Pressable>
            )}
          </View>
        </View>

        {/* Chat History */}
        {/* Chat History intentionally hidden to feel like a 1-on-1 voice call */}

        {/* Quick Actions */}
        <View style={styles.actionsContainer}>
          <Text style={styles.sectionLabel}>QUICK ACTIONS</Text>
          <View style={styles.actionList}>
            {quickActions.map((action, i) => (
              <Pressable
                key={i}
                style={[styles.actionBtn, { backgroundColor: c.card, borderColor: c.border }]}
                onPress={() => sendMessage(action.query)}
                disabled={phase !== 'idle'}
              >
                <View style={[styles.actionIconWrap, { backgroundColor: Primary + '1A' }]}>
                  <Icon name={action.icon as any} size={24} color={Primary} />
                </View>
                <Text style={[styles.actionText, { color: c.text }]}>{action.label}</Text>
                <Icon name="chevron-right" size={18} color={c.textSubtle} />
              </Pressable>
            ))}
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: 24, flexGrow: 1 },

  welcomeSection: { alignItems: 'center', marginBottom: 32 },
  avatarCircle: {
    width: 80, height: 80, borderRadius: 40,
    alignItems: 'center', justifyContent: 'center', marginBottom: 12,
  },
  welcomeTitle: { fontSize: 22, fontWeight: '800', textAlign: 'center', marginBottom: 6 },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  pulseDot: { width: 8, height: 8, borderRadius: 4 },
  statusText: { fontSize: 14, fontWeight: '600' },

  orbContainer: { alignItems: 'center', marginBottom: 32 },
  voiceOrb: { width: 220, height: 220, borderRadius: 110, alignItems: 'center', justifyContent: 'center' },
  orbInner: { width: 160, height: 160, borderRadius: 80, alignItems: 'center', justifyContent: 'center' },
  micButton: {
    width: 110, height: 110, borderRadius: 55,
    alignItems: 'center', justifyContent: 'center',
    elevation: 8,
    boxShadow: '0 8 20 rgba(0,0,0,0.2)',
  },

  listeningTextContainer: { marginTop: 20, alignItems: 'center', gap: 8 },
  listeningTitle: { fontSize: 16, fontWeight: '700', textAlign: 'center' },
  stopSpeakBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: '#fef2f2', paddingHorizontal: 12, paddingVertical: 6,
    borderRadius: Radius.full, borderWidth: 1, borderColor: '#fecaca',
  },
  stopSpeakText: { color: '#ef4444', fontSize: 13, fontWeight: '700' },

  chatHistory: { gap: 12, marginBottom: 24 },
  bubble: { maxWidth: '88%', padding: 14, borderRadius: Radius.xl, gap: 6 },
  userBubble: { alignSelf: 'flex-end' },
  aiBubble: { alignSelf: 'flex-start', borderWidth: 1 },
  aiBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 3, borderRadius: Radius.full },
  aiBadgeText: { fontSize: 11, fontWeight: '700' },
  bubbleText: { fontSize: 14, lineHeight: 21 },

  actionsContainer: { width: '100%' },
  sectionLabel: { fontSize: 11, fontWeight: '800', color: '#64748b', letterSpacing: 1, marginBottom: 14, marginLeft: 4 },
  actionList: { gap: 10 },
  actionBtn: {
    flexDirection: 'row', alignItems: 'center', padding: 16,
    borderRadius: Radius.xl, borderWidth: 1, gap: 14,
  },
  actionIconWrap: { width: 44, height: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  actionText: { flex: 1, fontSize: 15, fontWeight: '700' },
});
