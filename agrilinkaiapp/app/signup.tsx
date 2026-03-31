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
import * as Location from 'expo-location';

const FARM_TYPES = ['Crop Farming', 'Livestock', 'Mixed Farm', 'Horticulture', 'Aquaculture', 'Other'];

export default function SignupScreen() {
  const scheme = useColorScheme() ?? 'light';
  const c = Colors[scheme];
  const router = useRouter();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [farmType, setFarmType] = useState('Crop Farming');
  const [otherFarmType, setOtherFarmType] = useState('');
  const [location, setLocation] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [detectingLocation, setDetectingLocation] = useState(false);
  const [error, setError] = useState('');

  const handleDetectLocation = async () => {
    setDetectingLocation(true);
    setError('');
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setError('Location permission denied.');
        return;
      }

      const loc = await Location.getCurrentPositionAsync({});
      const [address] = await Location.reverseGeocodeAsync({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      });

      if (address) {
        // Using a more robust property check for city/region
        const city = (address as any).city || (address as any).town || (address as any).village || (address as any).district || '';
        const region = address.region || address.country || '';
        setLocation(`${city}${city && region ? ', ' : ''}${region}`);
      }
    } catch (err) {
      setError('Could not detect location. Please enter manually.');
    } finally {
      setDetectingLocation(false);
    }
  };

  const handleSignup = async () => {
    if (!fullName.trim() || !email.trim() || !password.trim()) {
      setError('Please fill in all required fields.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await fetchFromAPI('/auth/signup', {
        method: 'POST',
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim().toLowerCase(),
          password,
          farmType: farmType === 'Other' ? otherFarmType : farmType,
          location: location.trim(),
        }),
      });
      await setAuthData(res.token, res.user);
      router.replace('/(tabs)');
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please try again.');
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

        {/* Header */}
        <View style={styles.hero}>
          <Logo size={70} />
          <Text style={[styles.brand, { color: c.text }]}>Join AgriLink AI</Text>
          <Text style={[styles.tagline, { color: c.textMuted }]}>Start growing smarter today</Text>
        </View>

        {/* Form */}
        <View style={[styles.card, { backgroundColor: c.card, borderColor: c.border }]}>
          <Text style={[styles.cardTitle, { color: c.text }]}>Create Account</Text>

          {error ? (
            <View style={styles.errorBox}>
              <Icon name="error" size={16} color="#ef4444" />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          {/* Full Name */}
          <View style={styles.fieldGroup}>
            <Text style={[styles.label, { color: c.textMuted }]}>Full Name *</Text>
            <View style={[styles.inputRow, { backgroundColor: c.surface, borderColor: c.border }]}>
              <Icon name="person" size={20} color={c.textSubtle} />
              <TextInput
                style={[styles.input, { color: c.text }]}
                placeholder="John Mwangi"
                placeholderTextColor={c.textSubtle}
                value={fullName}
                onChangeText={setFullName}
              />
            </View>
          </View>

          {/* Email */}
          <View style={styles.fieldGroup}>
            <Text style={[styles.label, { color: c.textMuted }]}>Email Address *</Text>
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
            <Text style={[styles.label, { color: c.textMuted }]}>Password *</Text>
            <View style={[styles.inputRow, { backgroundColor: c.surface, borderColor: c.border }]}>
              <Icon name="lock" size={20} color={c.textSubtle} />
              <TextInput
                style={[styles.input, { color: c.text }]}
                placeholder="Min. 6 characters"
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

          {/* Farm Type */}
          <View style={styles.fieldGroup}>
            <Text style={[styles.label, { color: c.textMuted }]}>Farm Type</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
              {FARM_TYPES.map((type) => (
                <Pressable
                  key={type}
                  style={[
                    styles.chip,
                    { borderColor: farmType === type ? Primary : c.border },
                    farmType === type && { backgroundColor: Primary + '1A' },
                  ]}
                  onPress={() => setFarmType(type)}
                >
                  <Text style={[styles.chipText, { color: farmType === type ? Primary : c.textMuted }]}>
                    {type}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
            
            {farmType === 'Other' && (
              <View style={{ marginTop: 12 }}>
                <TextInput
                  style={[styles.input, { backgroundColor: c.surface, borderColor: c.border, color: c.text, borderRadius: Radius.lg, padding: 12, borderWidth: 1, outlineStyle: 'none' } as any]}
                  placeholder="Specify other farm type..."
                  placeholderTextColor={c.textSubtle}
                  value={otherFarmType}
                  onChangeText={setOtherFarmType}
                />
              </View>
            )}
          </View>

          {/* Location */}
          <View style={styles.fieldGroup}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={[styles.label, { color: c.textMuted }]}>Location (Optional)</Text>
              <Pressable onPress={handleDetectLocation} disabled={detectingLocation}>
                <Text style={{ fontSize: 11, fontWeight: '700', color: Primary }}>
                  {detectingLocation ? 'DETECTING...' : 'DETECTION AUTO'}
                </Text>
              </Pressable>
            </View>
            <View style={[styles.inputRow, { backgroundColor: c.surface, borderColor: c.border }]}>
              <Icon name="location-on" size={20} color={c.textSubtle} />
              <TextInput
                style={[styles.input, { color: c.text }]}
                placeholder="e.g. Eldoret, Kenya"
                placeholderTextColor={c.textSubtle}
                value={location}
                onChangeText={setLocation}
              />
            </View>
          </View>

          {/* Register Button */}
          <Pressable
            style={[styles.registerBtn, { backgroundColor: Primary, opacity: loading ? 0.7 : 1 }]}
            onPress={handleSignup}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Icon name="check-circle" size={20} color="#fff" />
                <Text style={styles.registerBtnText}>Create My Account</Text>
              </>
            )}
          </Pressable>

          {/* Back to Login */}
          <Pressable style={styles.loginLink} onPress={() => router.back()}>
            <Text style={[styles.loginLinkText, { color: c.textMuted }]}>
              Already have an account?{' '}
              <Text style={{ color: Primary, fontWeight: '800' }}>Sign In</Text>
            </Text>
          </Pressable>
        </View>

        <View style={{ height: 32 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: Spacing.lg },

  hero: { alignItems: 'center', marginBottom: 24 },
  logoCircle: {
    width: 80, height: 80, borderRadius: 40,
    alignItems: 'center', justifyContent: 'center', marginBottom: 12,
  },
  brand: { fontSize: 24, fontWeight: '900' },
  tagline: { fontSize: 14, marginTop: 4 },

  card: {
    borderRadius: Radius.xl, borderWidth: 1,
    padding: Spacing.lg, gap: 16,
    boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
  },
  cardTitle: { fontSize: 20, fontWeight: '800' },

  errorBox: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: '#fef2f2', borderRadius: Radius.md,
    padding: 12, borderWidth: 1, borderColor: '#fecaca',
  },
  errorText: { color: '#ef4444', fontSize: 13, flex: 1 },

  fieldGroup: { gap: 6 },
  label: { fontSize: 11, fontWeight: '700', letterSpacing: 0.5, textTransform: 'uppercase' },
  inputRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 14, paddingVertical: 12,
    borderRadius: Radius.lg, borderWidth: 1,
  },
  input: { flex: 1, fontSize: 15, ...Platform.select({ web: { outlineStyle: 'none' } as any, default: {} }) },

  chipRow: { gap: 8, paddingVertical: 2 },
  chip: {
    paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: Radius.full, borderWidth: 1.5,
  },
  chipText: { fontSize: 13, fontWeight: '600' },

  registerBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, paddingVertical: 16, borderRadius: Radius.xl,
    boxShadow: '0 4px 12px rgba(19,109,236,0.3)',
  },
  registerBtnText: { color: '#fff', fontWeight: '800', fontSize: 16 },

  loginLink: { alignItems: 'center', paddingVertical: 4 },
  loginLinkText: { fontSize: 14 },
});
