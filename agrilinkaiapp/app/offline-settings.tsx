/**
 * Offline Mode Settings — Data and Sync Control
 * Converted from: designfiles/stitch_farmer_dashboard/offline_mode_settings/code.html
 */

import React, { useState } from 'react';
import {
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
import { Card } from '@/components/ui/card';
import { fetchFromAPI } from '@/lib/api';
import { ActivityIndicator } from 'react-native';

export default function OfflineSettingsScreen() {
  const scheme = useColorScheme() ?? 'light';
  const c = Colors[scheme];
  const router = useRouter();

  const [offlineEnabled, setOfflineEnabled] = useState(true);
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  React.useEffect(() => {
    const loadSettings = async () => {
      try {
        const res = await fetchFromAPI('/dashboard/offline-settings');
        setData(res);
      } catch (error) {
        console.error('Failed to load offline settings:', error);
      } finally {
        setLoading(false);
      }
    };
    loadSettings();
  }, []);

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: c.background, justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={Primary} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: c.background }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        
        {/* Toggle Card */}
        <View style={styles.p16}>
          <Card style={styles.toggleCard}>
            <View style={{ flex: 1, gap: 4 }}>
              <View style={styles.iconTitleRow}>
                <Icon name="cloud-off" size={20} color={Primary} />
                <Text style={[styles.toggleTitle, { color: c.text }]}>Enable Offline Mode</Text>
              </View>
              <Text style={styles.toggleSub}>Access advisory and prices without internet</Text>
            </View>
            <Pressable 
              onPress={() => setOfflineEnabled(!offlineEnabled)}
              style={[styles.switch, { backgroundColor: offlineEnabled ? Primary : c.border }]}
            >
              <View style={[styles.switchThumb, offlineEnabled && { transform: [{ translateX: 20 }] }]} />
            </Pressable>
          </Card>
        </View>

        {/* Sync Frequency */}
        <View style={styles.section}>
          <Text style={[styles.secTitle, { color: c.text }]}>Auto-sync Frequency</Text>
          <View style={styles.radioList}>
            {(data?.syncOptions || []).map((opt: any) => (
              <Pressable key={opt.id} style={[styles.radioItem, { borderColor: opt.checked ? Primary : c.border, backgroundColor: opt.checked ? Primary + '08' : c.card }]}>
                <View style={{ flex: 1 }}>
                   <Text style={[styles.radioText, { color: c.text }]}>{opt.title}</Text>
                   <Text style={styles.radioSub}>{opt.sub}</Text>
                </View>
                <View style={[styles.radioCircle, { borderColor: opt.checked ? Primary : '#94a3b8' }]}>
                   {opt.checked && <View style={[styles.radioDot, { backgroundColor: Primary }]} />}
                </View>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Downloaded Data */}
        <View style={styles.section}>
          <View style={styles.secHeader}>
            <Text style={[styles.secTitle, { color: c.text }]}>Downloaded Data</Text>
            <Text style={styles.totalSize}>Total: {data?.totalSize || '0 MB'}</Text>
          </View>
          <View style={[styles.dataBox, { backgroundColor: c.surface, borderColor: c.border }]}>
             {(data?.dataStats || []).map((item: any, i: number, arr: any[]) => (
               <View key={item.id} style={[styles.dataItem, i < arr.length - 1 && { borderBottomColor: c.border, borderBottomWidth: 1 }]}>
                  <View style={[styles.dataIcon, { backgroundColor: item.color + '1A' }]}>
                    <Icon name={item.icon as any} size={20} color={item.color} />
                  </View>
                  <View style={{ flex: 1 }}>
                     <View style={styles.dataRow}>
                        <Text style={[styles.itemName, { color: c.text }]}>{item.title}</Text>
                        <Text style={styles.itemSize}>{item.size}</Text>
                     </View>
                     <View style={[styles.progressBg, { backgroundColor: c.border }]}>
                        <View style={[styles.progressFill, { width: `${item.percent * 100}%`, backgroundColor: item.color }]} />
                     </View>
                  </View>
                  <Pressable style={styles.delBtn}>
                    <Icon name="delete" size={18} color="#94a3b8" />
                  </Pressable>
               </View>
             ))}
          </View>
        </View>

        {/* Action Area */}
        <View style={styles.p16}>
           <Pressable style={[styles.dlBtn, { backgroundColor: Primary }]}>
             <Icon name="download-for-offline" size={24} color="#fff" />
             <Text style={styles.dlBtnText}>Download All Data Now</Text>
           </Pressable>
           <Text style={styles.lastSync}>Last synced: {data?.lastSync || 'Never'}</Text>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { },
  p16: { padding: 16 },
  toggleCard: { padding: 20, flexDirection: 'row', alignItems: 'center' },
  iconTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  toggleTitle: { fontSize: 16, fontWeight: '800' },
  toggleSub: { fontSize: 14, color: '#64748b', marginTop: 4 },
  
  switch: { width: 51, height: 31, borderRadius: 16, padding: 2 },
  switchThumb: { width: 27, height: 27, borderRadius: 14, backgroundColor: '#fff', elevation: 2 },

  section: { paddingHorizontal: 16, marginBottom: 24 },
  secTitle: { fontSize: 16, fontWeight: '800', marginBottom: 12 },
  radioList: { gap: 12 },
  radioItem: { padding: 16, borderRadius: Radius.xl, borderWidth: 1, flexDirection: 'row', alignItems: 'center' },
  radioText: { fontSize: 14, fontWeight: '700' },
  radioSub: { fontSize: 12, color: '#64748b', marginTop: 4 },
  radioCircle: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  radioDot: { width: 10, height: 10, borderRadius: 5 },

  secHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 12 },
  totalSize: { fontSize: 12, fontWeight: '600', color: '#64748b' },
  dataBox: { borderRadius: Radius.xl, borderWidth: 1, padding: 8 },
  dataItem: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 },
  dataIcon: { width: 40, height: 40, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  dataRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  itemName: { fontSize: 14, fontWeight: '700' },
  itemSize: { fontSize: 11, color: '#64748b' },
  progressBg: { height: 6, borderRadius: 3, marginTop: 8 },
  progressFill: { height: 6, borderRadius: 3 },
  delBtn: { padding: 4 },

  dlBtn: { height: 56, borderRadius: Radius.xl, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, elevation: 4 },
  dlBtnText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  lastSync: { color: '#94a3b8', fontSize: 12, textAlign: 'center', marginTop: 16 },
});
