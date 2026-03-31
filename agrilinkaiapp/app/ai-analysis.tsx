/**
 * AI Analysis — Deep Dive Analysis
 * Converted from: designfiles/stitch_farmer_dashboard/ai_advisory_analysis/code.html
 */

import React from 'react';
import {
  Image,
  ImageBackground,
  Platform,
  Pressable,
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
import { Icon } from '@/components/ui/icon';
import { Card } from '@/components/ui/card';
import { API_URL, fetchFromAPI } from '@/lib/api';
import { getToken } from '@/lib/auth';
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams } from 'expo-router';

// Helper for crop-specific images
const CROP_IMAGES: Record<string, string> = {
  'Maize': 'https://lh3.googleusercontent.com/aida-public/AB6AXuDfD6wefftfO4BbK5jaqzzM62Q4ClxZTHwRUhnFEboq5wMciSzQOtXRfdqbE8lXWN0_wpoRI9gov2NoKJoJLDIxWA4wduEIEE110rn1gijesAiFLbQKnWlGzT6f79Fqqdl9ySE1mNc3Q4bTgYKw3pfhdFYHikjk-FgpZw5J_20_xeZjP2WKDm7cvz_XLTmlZS9fyobTy1Bt6aGK66JvjKfKaoZgOPv4unnwTIqmd4orcKh62JK08V2Jbf_GPo58z7BbzaxoibpDgh8S',
  'Soybeans': 'https://plus.unsplash.com/premium_photo-1661962383803-fd245dc86835?q=80&w=2670&auto=format&fit=crop',
  'Coffee': 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?q=80&w=2670&auto=format&fit=crop',
  'Wheat': 'https://images.unsplash.com/photo-1542740348-39501cd6e2b4?q=80&w=2574&auto=format&fit=crop',
  'Tomato': 'https://images.unsplash.com/photo-1592841200221-a6898f307baa?q=80&w=2574&auto=format&fit=crop',
};

function formatRelativeTime(dateStr: string) {
  if (!dateStr) return 'Just now';
  const date = new Date(dateStr);
  const now = new Date();
  const diffInMs = now.getTime() - date.getTime();
  const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
  
  if (diffInHours < 1) return 'Just now';
  if (diffInHours < 24) return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
  const diffInDays = Math.floor(diffInHours / 24);
  return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`;
}

export default function AIAnalysisScreen() {
  const scheme = useColorScheme() ?? 'light';
  const c = Colors[scheme];
  const router = useRouter();
  const { alertId } = useLocalSearchParams();
  
  const [messages, setMessages] = React.useState<any[]>([]);
  const [inputText, setInputText] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [initialLoading, setInitialLoading] = React.useState(true);
  const [alertData, setAlertData] = React.useState<any>(null);

  React.useEffect(() => {
    async function loadAlert() {
      try {
        setInitialLoading(true);
        const id = Array.isArray(alertId) ? alertId[0] : alertId;
        const data = await fetchFromAPI(`/dashboard/advisory/${id || '1'}`);
        setAlertData(data);
      } catch (error) {
        console.error('Failed to load alert details:', error);
      } finally {
        setInitialLoading(false);
      }
    }
    loadAlert();
  }, [alertId]);

  const handleSend = async () => {
    if (!inputText.trim()) return;
    const userMsg = { id: Date.now().toString(), role: 'user', content: inputText };
    
    let currentMessages: any[] = [];
    setMessages(prev => {
      currentMessages = [...prev, userMsg];
      return currentMessages;
    });

    setLoading(true);
    const query = inputText;
    setInputText('');

    try {
      const history = currentMessages.map(m => ({
        role: m.role === 'ai' || m.role === 'assistant' ? 'assistant' : 'user',
        content: m.content
      }));

      const res = await fetchFromAPI('/ai/chat', {
        method: 'POST',
        body: JSON.stringify({ message: query, history })
      });
      // Backend returns { advice, provider }
      const content = res.advice || res.message || 'I am sorry, I could not generate a response.';
      const aiMsg = { id: (Date.now() + 1).toString(), role: 'assistant', content };
      setMessages(prev => [...prev, aiMsg]);
    } catch (error) {
      console.error('AI Error:', error);
      const errorMsg = { id: Date.now().toString(), role: 'assistant', content: 'AI services are currently busy. Please try again in a moment.' };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handlePickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') return;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0].uri) {
      analyzeImage(result.assets[0].uri);
    }
  };

  const analyzeImage = async (uri: string) => {
    setLoading(true);
    const userMsg = { id: Date.now().toString(), role: 'user', content: "Analyzed an image...", image: uri };
    setMessages(prev => [...prev, userMsg]);

    try {
      const formData = new FormData();
      
      if (Platform.OS === 'web') {
        const response = await fetch(uri);
        const blob = await response.blob();
        formData.append('image', blob, 'crop.jpg');
      } else {
        formData.append('image', { 
          uri: Platform.OS === 'ios' ? uri.replace('file://', '') : uri, 
          name: 'crop.jpg', 
          type: 'image/jpeg' 
        } as any);
      }

      const res = await fetchFromAPI('/ai/analyze-image', {
        method: 'POST',
        body: formData,
      });
      
      const content = res.analysis || res.message || 'Image analysis completed.';
      const aiMsg = { id: (Date.now() + 1).toString(), role: 'assistant', content };
      setMessages(prev => [...prev, aiMsg]);
    } catch (error) {
      console.error('Image Analysis Error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: c.background }]}>
      {/* Scrollable Content */}
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        
        {/* Hero Section */}
        <ImageBackground
          source={{ uri: CROP_IMAGES[alertData?.crop] || CROP_IMAGES['Maize'] }}
          style={styles.hero}
          resizeMode="cover"
        >
          <View style={styles.heroOverlay}>
            <View style={styles.heroContent}>
              <View style={styles.alertBadge}>
                <Text style={styles.alertText}>ALERT DETECTED</Text>
              </View>
              <Text style={styles.heroTitle}>{alertData?.issue || (initialLoading ? 'Analysing...' : 'Healthy Crop')}</Text>
              <Text style={styles.heroSub}>Detected on {alertData?.region || 'Home Farm'} • {formatRelativeTime(alertData?.createdAt)}</Text>
            </View>
          </View>
        </ImageBackground>

        {/* Quick Stats */}
        <View style={styles.statsRow}>
          <Card style={styles.statCard}>
            <Text style={[styles.statLabel, { color: c.textMuted }]}>AI Confidence</Text>
            <Text style={[styles.statValue, { color: c.text }]}>{alertData?.confidence ? `${alertData.confidence}%` : (initialLoading ? '--' : 'N/A')}</Text>
            <View style={styles.statFooter}>
              <Icon name="verified" size={14} color="#10b981" />
              <Text style={[styles.statFooterText, { color: '#10b981' }]}>Verified Match</Text>
            </View>
          </Card>
          <Card style={styles.statCard}>
            <Text style={[styles.statLabel, { color: c.textMuted }]}>Affected Area</Text>
            <Text style={[styles.statValue, { color: c.text }]}>{alertData?.affectedArea || (initialLoading ? '--' : 'None')}</Text>
            <View style={styles.statFooter}>
              <Icon name="trending-up" size={14} color="#d97706" />
              <Text style={[styles.statFooterText, { color: '#d97706' }]}>Spreading</Text>
            </View>
          </Card>
        </View>

        {/* AI Insights Card */}
        <View style={styles.insightSection}>
          <View style={[styles.insightBox, { backgroundColor: PrimaryMuted, borderColor: 'rgba(19,109,236,0.2)' }]}>
            <View style={styles.insightHeader}>
              <Icon name="psychology" size={24} color={Primary} />
              <Text style={[styles.insightTitle, { color: c.text }]}>AI Insights</Text>
            </View>
            <Text style={[styles.insightDesc, { color: c.text }]}>
              {alertData?.insights || (initialLoading ? 'Generating dynamic insights based on your field data...' : 'Scan your crops to generate real-time AI insights and treatment plans.')}
            </Text>
          </View>
        </View>

        {/* Treatment Plan */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: c.text }]}>Step-by-Step Treatment Plan</Text>
          
          {(alertData?.treatment || []).map((step: any, index: number) => (
            <View key={step.step} style={styles.step}>
              <View style={styles.stepPoint}>
                <View style={[styles.stepDot, { backgroundColor: Primary }]}>
                  <Text style={styles.stepNum}>{step.step}</Text>
                </View>
                {index < (alertData.treatment.length - 1) && <View style={[styles.stepLine, { backgroundColor: c.border }]} />}
              </View>
              <View style={styles.stepContent}>
                <Text style={[styles.stepTitle, { color: c.text }]}>{step.title}</Text>
                <Text style={[styles.stepText, { color: c.textMuted }]}>{step.desc}</Text>
              </View>
            </View>
          ))}
          
          {(!alertData?.treatment) && (
            <Text style={{ color: c.textMuted, fontStyle: 'italic' }}>Loading treatment plan...</Text>
          )}
        </View>

        {/* Consultation History */}
        {messages.length > 0 && (
          <View style={[styles.section, { borderTopWidth: 1, borderTopColor: c.border }]}>
            <Text style={[styles.sectionTitle, { color: c.text }]}>AI Consultation History</Text>
            {messages.map((m) => (
              <View key={m.id} style={[
                styles.messageBubble,
                { 
                  alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                  backgroundColor: m.role === 'user' ? Primary : c.card,
                  borderColor: m.role === 'user' ? Primary : c.border
                }
              ]}>
                {m.image && <Image source={{ uri: m.image }} style={styles.bubbleImage} />}
                <Text style={[styles.messageText, { color: m.role === 'user' ? '#fff' : c.text }]}>
                  {m.content}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* Actions */}
        <View style={styles.actionSection}>
          <Pressable 
            style={[styles.primaryBtn, { backgroundColor: Primary }]}
            onPress={handlePickImage}
            disabled={loading}
          >
            <Icon name="camera-alt" size={22} color="#fff" />
            <Text style={styles.primaryBtnText}>Upload Field Photo</Text>
          </Pressable>
          
          <Pressable style={[styles.primaryBtn, { backgroundColor: '#10b981', marginTop: 8 }]}>
            <Icon name="shopping-cart" size={20} color="#fff" />
            <Text style={styles.primaryBtnText}>Buy Recommended Treatment</Text>
          </Pressable>

          <Pressable style={[styles.secondaryBtn, { borderColor: c.border, backgroundColor: c.card }]}>
            <Icon name="support-agent" size={20} color={Primary} />
            <Text style={[styles.secondaryBtnText, { color: c.text }]}>Talk to an Agronomy Expert</Text>
          </Pressable>
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>

      {/* Sticky Chat Box */}
      <View style={[styles.chatBox, { backgroundColor: c.background + 'EE', borderTopColor: c.border }]}>
        <View style={styles.chatInputRow}>
          <TextInput
            style={[styles.chatInput, { backgroundColor: c.card, color: c.text, borderColor: c.border }]}
            placeholder="Ask AgriLink AI a question..."
            placeholderTextColor={c.textSubtle}
            value={inputText}
            onChangeText={setInputText}
            onSubmitEditing={handleSend}
          />
          <Pressable 
            style={[styles.sendBtn, { backgroundColor: Primary, opacity: loading ? 0.6 : 1 }]}
            onPress={handleSend}
            disabled={loading}
          >
            <Icon name={loading ? "hourglass-empty" : "send"} size={20} color="#fff" />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { },
  hero: { height: 320, justifyContent: 'flex-end' },
  heroOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end', padding: 20,
  },
  heroContent: { gap: 4 },
  alertBadge: {
    backgroundColor: '#ef4444', paddingHorizontal: 8, paddingVertical: 4,
    borderRadius: 4, alignSelf: 'flex-start',
  },
  alertText: { color: '#fff', fontSize: 10, fontWeight: '800', letterSpacing: 0.5 },
  heroTitle: { color: '#fff', fontSize: 28, fontWeight: '800' },
  heroSub: { color: 'rgba(255,255,255,0.8)', fontSize: 14 },

  statsRow: { flexDirection: 'row', gap: 12, padding: 16 },
  statCard: { flex: 1, padding: 20 },
  statLabel: { fontSize: 13, fontWeight: '500' },
  statValue: { fontSize: 24, fontWeight: '800', marginVertical: 4 },
  statFooter: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  statFooterText: { fontSize: 13, fontWeight: '600' },

  insightSection: { paddingHorizontal: 16, paddingVertical: 8 },
  insightBox: { padding: 20, borderRadius: Radius.xl, borderWidth: 1, gap: 10 },
  insightHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  insightTitle: { fontSize: 19, fontWeight: '800' },
  insightDesc: { fontSize: 15, lineHeight: 22 },

  section: { padding: 16 },
  sectionTitle: { fontSize: 19, fontWeight: '800', marginBottom: 20 },
  step: { flexDirection: 'row', gap: 16 },
  stepPoint: { alignItems: 'center' },
  stepDot: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  stepNum: { color: '#fff', fontSize: 14, fontWeight: '800' },
  stepLine: { width: 2, flex: 1, marginVertical: 4 },
  stepContent: { flex: 1, paddingBottom: 24 },
  stepTitle: { fontSize: 15, fontWeight: '700' },
  stepText: { fontSize: 14, marginTop: 4, lineHeight: 20 },

  actionSection: { padding: 16, gap: 12 },
  primaryBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, paddingVertical: 16, borderRadius: Radius.xl,
  },
  primaryBtnText: { color: '#fff', fontWeight: '800', fontSize: 15 },
  secondaryBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, paddingVertical: 16, borderRadius: Radius.xl, borderWidth: 1,
  },
  secondaryBtnText: { fontWeight: '800', fontSize: 15 },

  chatBox: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    padding: 16, paddingBottom: 32, borderTopWidth: 1,
  },
  chatInputRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  chatInput: {
    flex: 1, height: 48, borderRadius: 24, paddingHorizontal: 20,
    borderWidth: 1, fontSize: 14,
    ...Platform.select({ web: { outlineStyle: 'none' } as any, default: {} }),
  },
  sendBtn: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  messageBubble: {
    maxWidth: '85%',
    padding: 12,
    borderRadius: Radius.lg,
    marginBottom: 12,
    borderWidth: 1,
  },
  bubbleImage: { width: 200, height: 150, borderRadius: Radius.md, marginBottom: 8 },
  messageText: {
    fontSize: 14,
    lineHeight: 20,
  },
});
