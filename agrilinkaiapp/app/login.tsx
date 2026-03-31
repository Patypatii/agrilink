import React, { useState } from 'react';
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
import { useRouter } from 'expo-router';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors, Primary, Radius, Spacing } from '@/constants/theme';
import { Icon } from '@/components/ui/icon';
import { fetchFromAPI } from '@/lib/api';
import { setAuthData } from '@/lib/auth';
import { Logo } from '@/components/ui/logo';

export default function LoginScreen() {
  const scheme = useColorScheme() ?? 'light';
  const c = Colors[scheme];
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      setError('Please enter your email and password.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await fetchFromAPI('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
      });
      await setAuthData(res.token, res.user);
      router.replace('/(tabs)');
    } catch (err: any) {
      setError(err.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: c.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Logo / Hero */}
        <View style={styles.hero}>
          <Logo size={80} />
          <Text style={[styles.brand, { color: c.text }]}>AgriLink AI</Text>
          <Text style={[styles.tagline, { color: c.textMuted }]}>Your intelligent farming companion</Text>
        </View>

        {/* Form Card */}
        <View style={[styles.card, { backgroundColor: c.card, borderColor: c.border }]}>
          <Text style={[styles.cardTitle, { color: c.text }]}>Welcome Back</Text>
          <Text style={[styles.cardSub, { color: c.textMuted }]}>Sign in to your farm account</Text>

          {error ? (
            <View style={styles.errorBox}>
              <Icon name="error" size={16} color="#ef4444" />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          {/* Email */}
          <View style={styles.fieldGroup}>
            <Text style={[styles.label, { color: c.textMuted }]}>Email Address</Text>
            <View style={[styles.inputRow, { backgroundColor: c.surface, borderColor: c.border }]}>
              <Icon name="email" size={20} color={c.textSubtle} />
              <TextInput
                style={[styles.input, { color: c.text }]}
                placeholder="farmer@example.com"
                placeholderTextColor={c.textSubtle}
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
              />
            </View>
          </View>

          {/* Password */}
          <View style={styles.fieldGroup}>
            <Text style={[styles.label, { color: c.textMuted }]}>Password</Text>
            <View style={[styles.inputRow, { backgroundColor: c.surface, borderColor: c.border }]}>
              <Icon name="lock" size={20} color={c.textSubtle} />
              <TextInput
                style={[styles.input, { color: c.text }]}
                placeholder="••••••••"
                placeholderTextColor={c.textSubtle}
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
              />
              <Pressable onPress={() => setShowPassword(!showPassword)}>
                <Icon name={showPassword ? 'visibility-off' : 'visibility'} size={20} color={c.textSubtle} />
              </Pressable>
            </View>
          </View>

          {/* Login Button */}
          <Pressable
            style={[styles.loginBtn, { backgroundColor: Primary, opacity: loading ? 0.7 : 1 }]}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Icon name="login" size={20} color="#fff" />
                <Text style={styles.loginBtnText}>Sign In</Text>
              </>
            )}
          </Pressable>

          {/* Divider */}
          <View style={styles.divider}>
            <View style={[styles.dividerLine, { backgroundColor: c.border }]} />
            <Text style={[styles.dividerText, { color: c.textSubtle }]}>New to AgriLink?</Text>
            <View style={[styles.dividerLine, { backgroundColor: c.border }]} />
          </View>

          {/* Signup Link */}
          <Pressable
            style={[styles.signupBtn, { borderColor: Primary }]}
            onPress={() => router.push('/signup')}
          >
            <Icon name="person-add" size={20} color={Primary} />
            <Text style={[styles.signupBtnText, { color: Primary }]}>Create Farm Account</Text>
          </Pressable>
        </View>

        <Text style={[styles.footer, { color: c.textSubtle }]}>
          © 2026 AgriLink AI · Empowering Farmers
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: Spacing.lg },

  hero: { alignItems: 'center', marginBottom: 32 },
  logoCircle: {
    width: 96, height: 96, borderRadius: 48,
    alignItems: 'center', justifyContent: 'center', marginBottom: 16,
  },
  brand: { fontSize: 28, fontWeight: '900', letterSpacing: -0.5 },
  tagline: { fontSize: 14, marginTop: 4 },

  card: {
    borderRadius: Radius.xl, borderWidth: 1,
    padding: Spacing.lg, gap: 16,
    boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
  },
  cardTitle: { fontSize: 22, fontWeight: '800' },
  cardSub: { fontSize: 14,  marginTop: -8 },

  errorBox: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: '#fef2f2', borderRadius: Radius.md,
    padding: 12, borderWidth: 1, borderColor: '#fecaca',
  },
  errorText: { color: '#ef4444', fontSize: 13, flex: 1 },

  fieldGroup: { gap: 6 },
  label: { fontSize: 12, fontWeight: '700', letterSpacing: 0.5, textTransform: 'uppercase' },
  inputRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 14, paddingVertical: 12,
    borderRadius: Radius.lg, borderWidth: 1,
  },
  input: { flex: 1, fontSize: 15, ...Platform.select({ web: { outlineStyle: 'none' } as any, default: {} }) },

  loginBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, paddingVertical: 16, borderRadius: Radius.xl,
    boxShadow: '0 4px 12px rgba(19,109,236,0.3)',
  },
  loginBtnText: { color: '#fff', fontWeight: '800', fontSize: 16 },

  divider: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  dividerLine: { flex: 1, height: 1 },
  dividerText: { fontSize: 12 },

  signupBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, paddingVertical: 14, borderRadius: Radius.xl, borderWidth: 2,
  },
  signupBtnText: { fontWeight: '700', fontSize: 15 },

  footer: { textAlign: 'center', fontSize: 12, marginTop: 24 },
});
