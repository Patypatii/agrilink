/**
 * Profile — User Profile
 * Converted from: designfiles/stitch_farmer_dashboard/user_profile/code.html
 */

import React from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors, Primary, PrimaryMuted, Radius, Spacing } from '@/constants/theme';
import { Icon } from '@/components/ui/icon';
import { useTheme } from '@/context/theme-context';
import { clearAuth, getUser } from '@/lib/auth';
import { useEffect, useState } from 'react';
import { fetchFromAPI } from '@/lib/api';

// Reusable settings row
function SettingsRow({
  iconName, label, value, onPress, showChevron = true, scheme, isLast = false,
}: {
  iconName: any;
  label: string;
  value?: string;
  onPress?: () => void;
  showChevron?: boolean;
  scheme: 'light' | 'dark';
  isLast?: boolean;
}) {
  const c = Colors[scheme];
  return (
    <Pressable
      style={[sRow.wrap, !isLast && { borderBottomWidth: 1, borderBottomColor: c.border }]}
      onPress={onPress}
    >
      <Icon name={iconName} size={22} color={Primary} />
      <View style={{ flex: 1 }}>
        <Text style={[sRow.label, { color: c.textMuted }]}>{label}</Text>
        {value && <Text style={[sRow.value, { color: c.text }]}>{value}</Text>}
      </View>
      {showChevron && <Icon name="chevron-right" size={18} color={c.textSubtle} />}
    </Pressable>
  );
}
const sRow = StyleSheet.create({
  wrap: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  label: { fontSize: 11 },
  value: { fontSize: 14, fontWeight: '500', marginTop: 1 },
});

function SectionHeader({ title, scheme }: { title: string; scheme: 'light' | 'dark' }) {
  return (
    <Text style={[secH.text, { color: Colors[scheme].textSubtle }]}>{title}</Text>
  );
}
const secH = StyleSheet.create({
  text: { fontSize: 10, fontWeight: '700', letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: 8, paddingHorizontal: 4, marginTop: 12 },
});


export default function ProfileScreen() {
  const router = useRouter();
  const scheme = useColorScheme() ?? 'light';
  const { setThemeMode, colorScheme } = useTheme();
  const c = Colors[scheme];
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const u = await getUser();
        setUser(u);
        const data = await fetchFromAPI('/auth/profile');
        setProfile(data);
      } catch (error) {
        console.error('Failed to load profile:', error);
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, []);

  const handleLogout = async () => {
    await clearAuth();
    router.replace('/login');
  };

  const stats = profile?.stats || [
    { label: 'Years Farming', value: '-' },
    { label: 'Primary Crops', value: user?.farmType || '-' },
    { label: 'Trust Rating', value: '-' },
  ];


  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: c.background }]} edges={['top']}>
      {/* Simple toolbar */}
      <View style={[styles.toolbar, { backgroundColor: c.card, borderBottomColor: c.border }]}>
        <View style={{ width: 40 }} />
        <Text style={[styles.toolbarTitle, { color: c.text }]}>AgriLink Profile</Text>
        <Pressable style={styles.toolbarBtn}>
          <Icon name="settings" size={22} color={c.textMuted} />
        </Pressable>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

        {/* Avatar section */}
        <View style={styles.avatarSection}>
          <View style={styles.avatarRing}>
            <View style={[styles.avatarCircle, { backgroundColor: PrimaryMuted }]}>
              <Image 
                source={{ uri: profile?.avatarUrl || 'https://images.unsplash.com/photo-1542444455-da943f473099?q=80&w=200&h=200&auto=format&fit=crop' }} 
                style={styles.avatarImage} 
              />
            </View>
            <View style={[styles.verifiedBadge, { backgroundColor: Primary }]}>
              <Icon name="verified" size={14} color="#fff" />
            </View>
          </View>
          <Text style={[styles.name, { color: c.text }]}>{profile?.fullName || user?.fullName || 'AgriLink User'}</Text>
          <View style={styles.locationRow}>
            <Icon name="location-on" size={14} color={c.textMuted} />
            <Text style={[styles.location, { color: c.textMuted }]}>{profile?.location || user?.location || 'Location not set'}</Text>
          </View>
        </View>


        {/* Stats grid */}
        <View style={[styles.statsGrid, { paddingHorizontal: Spacing.md }]}>
          {stats.map((s: any) => (
            <View key={s.label} style={[styles.statItem, { backgroundColor: PrimaryMuted, borderColor: 'rgba(19,109,236,0.1)' }]}>
              <Text style={[styles.statValue, { color: Primary }]} numberOfLines={1}>{s.value}</Text>
              <Text style={[styles.statLabel, { color: c.textMuted }]}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* Account Info */}
        <View style={[styles.settingsSection, { paddingHorizontal: Spacing.md }]}>
          <SectionHeader title="Account Information" scheme={scheme} />
          <View style={[styles.settingsGroup, { backgroundColor: c.surface }]}>
            <SettingsRow iconName="person" label="Full Name" value={user?.fullName || 'Not set'} scheme={scheme} />
            <SettingsRow iconName="mail" label="Email Address" value={user?.email || 'Not set'} scheme={scheme} isLast />
          </View>
        </View>


        {/* Farm Details */}
        <View style={[styles.settingsSection, { paddingHorizontal: Spacing.md }]}>
          <SectionHeader title="Farm Details" scheme={scheme} />
          <View style={[styles.settingsGroup, { backgroundColor: c.surface }]}>
            <SettingsRow iconName="nature" label="Farm Type" value={profile?.farmDetails?.type || 'Not set'} showChevron={false} scheme={scheme} />
            <SettingsRow iconName="water" label="Total Acreage" value={profile?.farmDetails?.acreage || 'Not set'} showChevron={false} scheme={scheme} />
            <SettingsRow iconName="map" label="Parcel Map" value={profile?.farmDetails?.parcelMap || 'Not set'} scheme={scheme} onPress={() => router.push('/farm-settings')} isLast />
          </View>
        </View>

        {/* Documents */}
        <View style={[styles.settingsSection, { paddingHorizontal: Spacing.md }]}>
          <SectionHeader title="Documents & Compliance" scheme={scheme} />
          <View style={{ gap: 8 }}>
            {(profile?.documents || []).map((d: any) => (
              <Pressable key={d.name} style={[styles.docRow, { backgroundColor: c.card, borderColor: c.border }]}>
                <Icon name={d.icon} size={22} color={d.color} />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.docName, { color: c.text }]}>{d.name}</Text>
                  <Text style={[styles.docSub, { color: c.textMuted }]}>{d.sub}</Text>
                </View>
                <Icon name="download" size={20} color={c.textSubtle} />
              </Pressable>
            ))}
          </View>
        </View>

        {/* Appearance Settings */}
        <View style={[styles.settingsSection, { paddingHorizontal: Spacing.md }]}>
          <SectionHeader title="Appearance" scheme={scheme} />
          <View style={[styles.settingsGroup, { backgroundColor: c.surface }]}>
            <View style={styles.themeToggleRow}>
              <View style={styles.themeToggleText}>
                <Icon name="palette" size={20} color={c.text} />
                <Text style={[styles.themeLabel, { color: c.text }]}>Dark Mode</Text>
              </View>
              <Pressable 
                onPress={() => setThemeMode(colorScheme === 'dark' ? 'light' : 'dark')}
                style={[
                  styles.toggle, 
                  { backgroundColor: colorScheme === 'dark' ? Primary : c.border }
                ]}
              >
                <View style={[
                  styles.toggleThumb, 
                  { transform: [{ translateX: colorScheme === 'dark' ? 20 : 2 }] }
                ]} />
              </Pressable>
            </View>
          </View>
        </View>

        {/* Support & Legal */}
        <View style={[styles.settingsSection, { paddingHorizontal: Spacing.md }]}>
          <SectionHeader title="Support & Legal" scheme={scheme} />
          <View style={[styles.settingsGroup, { backgroundColor: c.surface }]}>
            <SettingsRow iconName="help" label="" value="Help Center" scheme={scheme} />
            <SettingsRow iconName="support-agent" label="" value="Contact AI Advisor" scheme={scheme} onPress={() => router.push('/voice-assistant')} isLast />
          </View>
        </View>

        {/* Log Out */}
        <View style={[styles.settingsSection, { paddingHorizontal: Spacing.md, marginBottom: 40 }]}>
          <Pressable 
            style={[styles.logoutBtn, { borderColor: c.border }]}
            onPress={handleLogout}
          >
            <Icon name="logout" size={20} color="#ef4444" />
            <Text style={styles.logoutText}>Log Out</Text>
          </Pressable>
        </View>


      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: {},
  toolbar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.md, paddingVertical: 12,
    borderBottomWidth: 1,
  },
  toolbarBtn: { width: 40, alignItems: 'center' },
  toolbarTitle: { fontSize: 16, fontWeight: '700' },

  // Avatar
  avatarSection: { alignItems: 'center', paddingVertical: 24 },
  avatarRing: { position: 'relative' },
  avatarCircle: {
    width: 120, height: 120, borderRadius: 60,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 3, borderColor: 'rgba(19,109,236,0.15)',
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  verifiedBadge: {
    position: 'absolute', bottom: 4, right: 4,
    width: 26, height: 26, borderRadius: 13,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: '#fff',
  },
  name: { fontSize: 22, fontWeight: '700', marginTop: 12 },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  location: { fontSize: 13 },

  // Stats
  statsGrid: { flexDirection: 'row', gap: 10, marginBottom: 24 },
  statItem: {
    flex: 1, alignItems: 'center', padding: 10,
    borderRadius: Radius.xl, borderWidth: 1,
  },
  statValue: { fontSize: 16, fontWeight: '700', lineHeight: 20 },
  statLabel: { fontSize: 9, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5, marginTop: 4, textAlign: 'center' },

  // Settings
  settingsSection: { marginBottom: 20 },
  settingsGroup: { borderRadius: Radius.xl, overflow: 'hidden' },

  // Docs
  docRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    padding: 12, borderRadius: Radius.lg, borderWidth: 1,
  },
  docName: { fontSize: 13, fontWeight: '600' },
  docSub: { fontSize: 11, marginTop: 1 },

  // Logout
  logoutBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    padding: 14, borderRadius: Radius.xl, borderWidth: 2,
  },
  logoutText: { color: '#ef4444', fontWeight: '700', fontSize: 14 },

  themeToggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  themeToggleText: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  themeLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  toggle: {
    width: 44,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  toggleThumb: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#fff',
  },
});
