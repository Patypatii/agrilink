/**
 * Farm Settings — Profile and Configuration
 * Converted from: designfiles/stitch_farmer_dashboard/farm_settings/code.html
 */

import React, { useState } from 'react';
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
import { Card } from '@/components/ui/card';
import * as Location from 'expo-location';
import { ActivityIndicator, Alert } from 'react-native';
import MapViewComponent, { MarkerComponent } from '@/components/ui/map-view';
import { fetchFromAPI } from '@/lib/api';

export default function FarmSettingsScreen() {
  const scheme = useColorScheme() ?? 'light';
  const c = Colors[scheme];
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [detecting, setDetecting] = useState(false);
  
  // Form State
  const [farmName, setFarmName] = useState('');
  const [acreage, setAcreage] = useState('');
  const [soilType, setSoilType] = useState('Loamy');
  const [primaryCrops, setPrimaryCrops] = useState('');
  const [irrigationMethod, setIrrigationMethod] = useState('Drip');
  const [coords, setCoords] = useState<{ lat: number, lon: number } | null>(null);

  React.useEffect(() => {
    const loadProfile = async () => {
      try {
        const profile = await fetchFromAPI('/auth/profile');
        setFarmName(profile.farmName || '');
        setAcreage(profile.acreage?.toString() || '');
        setSoilType(profile.soilType || 'Loamy');
        setPrimaryCrops(profile.primaryCrops?.join(', ') || '');
        setIrrigationMethod(profile.irrigationMethod || 'Drip');
        if (profile.latitude && profile.longitude) {
          setCoords({ lat: profile.latitude, lon: profile.longitude });
        }
      } catch (error) {
        console.error('Failed to load farm settings:', error);
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, []);

  const handleDetectLocation = async () => {
    setDetecting(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Please enable location permissions in settings.');
        return;
      }
      const loc = await Location.getCurrentPositionAsync({});
      setCoords({
        lat: loc.coords.latitude,
        lon: loc.coords.longitude
      });
      Alert.alert('Success', 'Location detected successfully!');
    } catch (error: any) {
      Alert.alert('Error', 'Could not detect location: ' + error.message);
    } finally {
      setDetecting(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await fetchFromAPI('/auth/profile', {
        method: 'PATCH',
        body: JSON.stringify({
          farmName,
          acreage: parseFloat(acreage) || 0,
          soilType,
          primaryCrops: primaryCrops.split(',').map(s => s.trim()).filter(s => s !== ''),
          irrigationMethod,
          latitude: coords?.lat,
          longitude: coords?.lon,
          location: coords ? `${coords.lat},${coords.lon}` : ''
        })
      });
      Alert.alert('Success', 'Farm settings updated successfully!');
      router.back();
    } catch (error) {
      console.error('Failed to save farm settings:', error);
      Alert.alert('Error', 'Failed to save changes. Please try again.');
    } finally {
      setSaving(false);
    }
  };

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
        
        {/* Farm Details */}
        <View style={styles.section}>
          <View style={styles.secTitleRow}>
            <Icon name="nature" size={20} color={Primary} />
            <Text style={[styles.secTitle, { color: c.text }]}>Farm Details</Text>
          </View>
          
          <View style={styles.form}>
            <View style={styles.inputWrap}>
              <Text style={styles.label}>Farm Name</Text>
              <TextInput 
                style={[styles.inputBox, { borderColor: c.border, backgroundColor: c.surface, color: c.text }]} 
                placeholder="e.g. Green Valley Farm" 
                placeholderTextColor={c.textSubtle}
                value={farmName}
                onChangeText={setFarmName}
              />
            </View>

            <View style={styles.inputWrap}>
              <Text style={styles.label}>Farm Size (Acres)</Text>
              <View style={[styles.inputRow, { borderColor: c.border, backgroundColor: c.surface }]}>
                <TextInput 
                  style={[styles.input, { color: c.text }]} 
                  placeholder="e.g. 150" 
                  placeholderTextColor={c.textSubtle} 
                  keyboardType="numeric"
                  value={acreage}
                  onChangeText={setAcreage}
                />
                <Text style={styles.inputUnit}>Acres</Text>
              </View>
            </View>

            <View style={styles.inputWrap}>
              <Text style={styles.label}>Soil Type</Text>
              <Pressable style={[styles.inputRow, { borderColor: c.border, backgroundColor: c.surface }]}>
                <Text style={[styles.input, { color: c.text }]}>{soilType}</Text>
                <Icon name="expand-more" size={20} color={c.textSubtle} />
              </Pressable>
            </View>

            <View style={styles.inputWrap}>
              <Text style={styles.label}>Primary Crops</Text>
              <TextInput 
                style={[styles.inputBox, { borderColor: c.border, backgroundColor: c.surface, color: c.text }]} 
                placeholder="e.g. Corn, Soybeans, Wheat" 
                placeholderTextColor={c.textSubtle}
                value={primaryCrops}
                onChangeText={setPrimaryCrops}
              />
            </View>

            <View style={styles.inputWrap}>
              <Text style={styles.label}>Irrigation Method</Text>
              <View style={styles.toggleRow}>
                {['Drip', 'Sprinkler'].map(m => (
                  <Pressable 
                    key={m}
                    onPress={() => setIrrigationMethod(m)}
                    style={[
                      styles.toggleBtn, 
                      { borderColor: irrigationMethod === m ? Primary : c.border, backgroundColor: irrigationMethod === m ? Primary + '1A' : 'transparent' }
                    ]}
                  >
                    <Icon name={m === 'Drip' ? 'water-drop' : 'water'} size={18} color={irrigationMethod === m ? Primary : c.textSubtle} />
                    <Text style={[styles.toggleText, { color: irrigationMethod === m ? Primary : c.textSubtle }]}>{m}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          </View>
        </View>

        <View style={[styles.divider, { backgroundColor: c.surface, borderTopColor: c.border, borderBottomColor: c.border }]} />

        {/* Location Section */}
        <View style={styles.p16}>
          <View style={styles.secTitleRow}>
            <Icon name="location-on" size={20} color={Primary} />
            <Text style={[styles.secTitle, { color: c.text }]}>Farm Location</Text>
          </View>
          <View style={[styles.mapPlaceholder, { backgroundColor: c.surface, borderColor: c.border }]}>
             {coords ? (
               <MapViewComponent
                 style={StyleSheet.absoluteFillObject}
                 initialRegion={{
                   latitude: coords.lat,
                   longitude: coords.lon,
                   latitudeDelta: 0.01,
                   longitudeDelta: 0.01,
                 }}
                 region={{
                   latitude: coords.lat,
                   longitude: coords.lon,
                   latitudeDelta: 0.01,
                   longitudeDelta: 0.01,
                 }}
               >
                 <MarkerComponent
                   coordinate={{ latitude: coords.lat, longitude: coords.lon }}
                   title="Farm Location"
                   pinColor={Primary}
                 />
               </MapViewComponent>
             ) : (
               <View style={styles.mapCenter}>
                  {detecting ? (
                    <ActivityIndicator size="large" color={Primary} />
                  ) : (
                    <>
                      <Icon name="location-on" size={40} color={Primary} />
                      <Text style={{ fontSize: 12, color: c.textMuted, marginTop: 8 }}>
                        Map will appear after detection
                      </Text>
                    </>
                  )}
               </View>
             )}
             <Pressable 
              onPress={handleDetectLocation}
              disabled={detecting}
              style={[styles.locBtn, { backgroundColor: c.card, borderColor: c.border }]}
             >
                <Icon name="my-location" size={20} color={detecting ? Primary : c.textSubtle} />
             </Pressable>
          </View>
          <Text style={styles.mapTip}>Drag to adjust farm boundary markers</Text>
        </View>

        <View style={[styles.divider, { backgroundColor: c.surface, borderTopColor: c.border, borderBottomColor: c.border }]} />

        {/* Account Settings */}
        <View style={styles.section}>
          <View style={styles.secTitleRow}>
            <Icon name="manage-accounts" size={20} color={Primary} />
            <Text style={[styles.secTitle, { color: c.text }]}>Account Settings</Text>
          </View>
          <View style={styles.menuList}>
            {[
              { id: 'notif', icon: 'notifications', title: 'Notifications', sub: 'Alerts, weather & system status' },
              { id: 'lang', icon: 'language', title: 'Language', sub: 'English (US)' },
              { id: 'sec', icon: 'security', title: 'Security', sub: 'Password, 2FA & Privacy' },
            ].map((item) => (
              <Pressable key={item.id} style={styles.menuItem}>
                <View style={[styles.menuIcon, { backgroundColor: Primary + '1A' }]}>
                  <Icon name={item.icon as any} size={20} color={Primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.menuTitle, { color: c.text }]}>{item.title}</Text>
                  <Text style={styles.menuSub}>{item.sub}</Text>
                </View>
                <Icon name="chevron-right" size={20} color="#94a3b8" />
              </Pressable>
            ))}
          </View>
        </View>

        {/* Save/Logout */}
        <View style={styles.p16}>
          <Pressable 
            style={[styles.saveBtn, { backgroundColor: Primary }]}
            onPress={handleSave}
            disabled={saving}
          >
            {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveBtnText}>Save Changes</Text>}
          </Pressable>
          <Pressable style={styles.logoutBtn}>
            <Text style={styles.logoutText}>Logout Account</Text>
          </Pressable>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { },
  section: { padding: 16 },
  secTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16 },
  secTitle: { fontSize: 18, fontWeight: '800' },

  form: { gap: 16 },
  inputWrap: { gap: 6 },
  label: { fontSize: 14, fontWeight: '600', color: '#64748b' },
  inputRow: { height: 52, borderRadius: 10, borderWidth: 1, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16 },
  input: { flex: 1, fontSize: 16, outlineStyle: 'none' } as any,
  inputUnit: { fontSize: 14, color: '#94a3b8' },
  inputBox: { height: 52, borderRadius: 10, borderWidth: 1, paddingHorizontal: 16, fontSize: 16, outlineStyle: 'none' } as any,

  toggleRow: { flexDirection: 'row', gap: 10 },
  toggleBtn: { flex: 1, height: 44, borderRadius: 10, borderWidth: 2, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  toggleText: { fontSize: 14, fontWeight: '700' },

  divider: { height: 8, borderTopWidth: 1, borderBottomWidth: 1 },
  p16: { padding: 16 },
  mapPlaceholder: { height: 192, borderRadius: Radius.xl, borderWidth: 1, overflow: 'hidden', position: 'relative' },
  mapCenter: { position: 'absolute', inset: 0, alignItems: 'center', justifyContent: 'center' },
  locBtn: { position: 'absolute', bottom: 12, right: 12, width: 40, height: 40, borderRadius: 8, borderWidth: 1, alignItems: 'center', justifyContent: 'center', elevation: 2 },
  mapTip: { fontSize: 12, color: '#94a3b8', textAlign: 'center', marginTop: 12 },

  menuList: { gap: 4 },
  menuItem: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 12 },
  menuIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  menuTitle: { fontSize: 14, fontWeight: '700' },
  menuSub: { fontSize: 12, color: '#64748b', marginTop: 2 },

  saveBtn: { height: 56, borderRadius: Radius.xl, alignItems: 'center', justifyContent: 'center', elevation: 4 },
  saveBtnText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  logoutBtn: { height: 48, alignItems: 'center', justifyContent: 'center', marginTop: 16 },
  logoutText: { color: '#94a3b8', fontSize: 14, fontWeight: '600' },
});
