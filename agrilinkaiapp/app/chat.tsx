import React, { useEffect, useState, useRef } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors, Primary, Radius } from '@/constants/theme';
import { Icon } from '@/components/ui/icon';
import { fetchFromAPI } from '@/lib/api';

export default function ChatScreen() {
  const scheme = useColorScheme() ?? 'light';
  const c = Colors[scheme];
  const router = useRouter();
  const { tradeId, partnerName } = useLocalSearchParams();

  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [inputText, setInputText] = useState('');
  const [sending, setSending] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);

  const loadMessages = async () => {
    try {
      const data = await fetchFromAPI(`/messages/${tradeId}`);
      setMessages(data.messages || []);
    } catch (err) {
      console.error('Failed to load messages:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (tradeId) {
      loadMessages();
      // Polling for demo purposes, websockets would be better for production
      const interval = setInterval(loadMessages, 5000);
      return () => clearInterval(interval);
    }
  }, [tradeId]);

  const handleSend = async () => {
    if (!inputText.trim()) return;
    setSending(true);
    try {
      const newMsg = await fetchFromAPI(`/messages/${tradeId}`, {
        method: 'POST',
        body: JSON.stringify({ content: inputText.trim(), type: 'text' })
      });
      setMessages(prev => [...prev, newMsg]);
      setInputText('');
      setTimeout(() => scrollViewRef.current?.scrollToEnd({ animated: true }), 100);
    } catch (err) {
      console.error('Failed to send:', err);
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: c.background, alignItems: 'center', justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color={Primary} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: c.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: c.card, borderBottomColor: c.border }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Icon name="arrow-back" size={24} color={c.text} />
        </Pressable>
        <View style={styles.headerInfo}>
           <Text style={[styles.title, { color: c.text }]} numberOfLines={1}>{partnerName || 'Chat'}</Text>
           <Text style={styles.subtext}>Trade Negotiation</Text>
        </View>
        <Pressable style={styles.backBtn}>
          <Icon name="more-vert" size={24} color={c.text} />
        </Pressable>
      </View>

      <KeyboardAvoidingView 
        style={styles.container} 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView 
          ref={scrollViewRef}
          showsVerticalScrollIndicator={false} 
          contentContainerStyle={styles.chatScroll}
          onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
        >
          {messages.map((msg, i) => {
            if (msg.type === 'system') {
              return (
                <View key={msg._id || i} style={[styles.sysBox, { backgroundColor: Primary + '1A', borderColor: Primary + '33' }]}>
                   <Icon name="info" size={16} color={Primary} />
                   <Text style={[styles.sysText, { color: c.text }]}>{msg.content}</Text>
                </View>
              );
            }

            const isMine = !msg.senderId?.role || msg.senderId?._id !== msg.receiverId; // Quick heuristic for UI before robust IDs are matched

            return (
              <View key={msg._id || i} style={[styles.msgWrap, isMine ? styles.msgRight : styles.msgLeft]}>
                <View style={[styles.msgBubble, { backgroundColor: isMine ? Primary : c.surface, borderBottomRightRadius: isMine ? 4 : 16, borderBottomLeftRadius: isMine ? 16 : 4 }]}>
                  <Text style={[styles.msgText, { color: isMine ? '#fff' : c.text }]}>{msg.content}</Text>
                  <Text style={[styles.msgTime, { color: isMine ? 'rgba(255,255,255,0.7)' : c.textMuted }]}>
                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </Text>
                </View>
              </View>
            );
          })}
        </ScrollView>

        {/* Input Area */}
        <View style={[styles.inputArea, { backgroundColor: c.card, borderTopColor: c.border }]}>
          <TextInput
            value={inputText}
            onChangeText={setInputText}
            placeholder="Type a message..."
            placeholderTextColor={c.textMuted}
            style={[styles.input, { backgroundColor: c.surface, borderColor: c.border, color: c.text }]}
            multiline
          />
          <Pressable 
            style={[styles.sendBtn, { backgroundColor: inputText.trim() ? Primary : c.border }]}
            onPress={handleSend}
            disabled={!inputText.trim() || sending}
          >
            {sending ? <ActivityIndicator size="small" color="#fff" /> : <Icon name="send" size={20} color="#fff" />}
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 60, paddingBottom: 16, borderBottomWidth: 1 },
  backBtn: { padding: 4 },
  headerInfo: { flex: 1, alignItems: 'center' },
  title: { fontSize: 18, fontWeight: '800' },
  subtext: { fontSize: 12, color: Primary, fontWeight: '700', marginTop: 2 },
  
  chatScroll: { padding: 16, gap: 16, paddingBottom: 32 },
  
  sysBox: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: Radius.lg, borderWidth: 1, marginVertical: 8 },
  sysText: { flex: 1, fontSize: 13, lineHeight: 18, fontWeight: '500' },

  msgWrap: { flexDirection: 'row', width: '100%' },
  msgLeft: { justifyContent: 'flex-start' },
  msgRight: { justifyContent: 'flex-end' },
  msgBubble: { maxWidth: '80%', padding: 14, borderRadius: 16 },
  msgText: { fontSize: 15, lineHeight: 22 },
  msgTime: { fontSize: 10, alignSelf: 'flex-end', marginTop: 4 },

  inputArea: { flexDirection: 'row', alignItems: 'flex-end', padding: 16, paddingBottom: 32, gap: 12, borderTopWidth: 1 },
  input: { flex: 1, minHeight: 48, maxHeight: 120, borderRadius: 24, borderWidth: 1, paddingHorizontal: 20, paddingTop: 14, paddingBottom: 14, fontSize: 15, outlineStyle: 'none' } as any,
  sendBtn: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
});
