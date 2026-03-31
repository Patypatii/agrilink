/**
 * Community Hub — Groups, Recommendations & Local SACCOs
 * Converted from: designfiles/stitch_farmer_dashboard/community_partnerships_hub/code.html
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
import { Card } from '@/components/ui/card';

import { fetchFromAPI } from '@/lib/api';
import { RefreshControl, ActivityIndicator } from 'react-native';
import { useLocation } from '@/hooks/use-location';
import MapViewComponent, { MarkerComponent } from '@/components/ui/map-view';

export default function CommunityHubScreen() {
  const scheme = useColorScheme() ?? 'light';
  const c = Colors[scheme];
  const router = useRouter();

  const [data, setData] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);
  const [refreshing, setRefreshing] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [activeFilter, setActiveFilter] = React.useState('All');
  const { location, loading: locLoading } = useLocation();

  const loadData = async (coords?: { latitude: number, longitude: number }) => {
    try {
      let url = '/community/hub';
      const activeCoords = coords || location;
      if (activeCoords) {
        url += `?lat=${activeCoords.latitude}&lon=${activeCoords.longitude}`;
      }
      const communityData = await fetchFromAPI(url);
      setData(communityData);
    } catch (error) {
      console.error('Failed to load community hub:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  React.useEffect(() => {
    if (!locLoading) {
      loadData();
    }
  }, [locLoading, location]);

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  if ((loading || locLoading) && !refreshing) {
    return (
      <View style={[styles.container, { backgroundColor: c.background, alignItems: 'center', justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color={Primary} />
        <Text style={{ color: c.textMuted, marginTop: 12 }}>
          {locLoading ? 'Detecting location...' : 'Loading community data...'}
        </Text>
      </View>
    );
  }

  const filteredGroups = (data?.groups || []).filter((g: any) => 
    g.name.toLowerCase().includes(searchQuery.toLowerCase())
  );
 
  const filteredRecs = (data?.recommendations || []).filter((p: any) => 
    (activeFilter === 'All' || activeFilter === 'Partners') &&
    (p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.desc.toLowerCase().includes(searchQuery.toLowerCase()))
  );
 
  const filteredSaccos = (data?.saccos || []).filter((s: any) => 
    (activeFilter === 'All' || activeFilter === 'SACCOs' || activeFilter === 'Cooperatives') &&
    (s.name.toLowerCase().includes(searchQuery.toLowerCase()) || s.desc.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <View style={[styles.container, { backgroundColor: c.background }]}>
      
      {/* SearchBar */}
      <View style={styles.searchSection}>
        <View style={[styles.searchRow, { backgroundColor: c.surface }]}>
          <Icon name="search" size={20} color={c.textSubtle} />
          <TextInput
            placeholder="Search SACCOs or Partners"
            placeholderTextColor={c.textSubtle}
            style={[styles.searchInput, { color: c.text }]}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>
 
      {/* Filter Chips */}
      <View style={styles.filterSection}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
          {['All', 'SACCOs', 'Cooperatives', 'Partners'].map(f => {
            const isActive = activeFilter === f;
            return (
              <Pressable 
                key={f} 
                onPress={() => setActiveFilter(f)}
                style={[isActive ? styles.chipActive : styles.chip, { backgroundColor: isActive ? Primary : c.card, borderColor: isActive ? Primary : c.border }]}
              >
                <Text style={[isActive ? styles.chipTextActive : styles.chipText, { color: isActive ? '#fff' : c.textMuted }]}>{f}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false} 
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Primary} />}
      >
        <View style={styles.section}>
          <View style={styles.secHeader}>
            <Text style={[styles.secTitle, { color: c.text }]}>My Groups</Text>
            <Pressable><Text style={[styles.viewAll, { color: Primary }]}>View All</Text></Pressable>
          </View>
          <View style={styles.groupsGrid}>
            {filteredGroups.length > 0 ? filteredGroups.map((g: any) => (
              <Card key={g.id} style={styles.groupCard}>
                <View style={[styles.groupIcon, { backgroundColor: (g.color || Primary) + '1A' }]}>
                  <Icon name={g.icon} size={24} color={g.color || Primary} />
                </View>
                <Text style={[styles.groupName, { color: c.text }]}>{g.name}</Text>
                <Text style={styles.groupMeta}>{typeof g.members === 'number' ? `${g.members} Members` : g.members}</Text>
              </Card>
            )) : (
              <Text style={{ color: c.textMuted, fontSize: 13, fontStyle: 'italic' }}>No matching groups found.</Text>
            )}
          </View>
        </View>

        {/* Recommended */}
        <View style={styles.section}>
          <Text style={[styles.secTitle, { color: c.text, marginBottom: 16 }]}>Recommended Partnerships</Text>
          <View style={styles.partnerList}>
             {filteredRecs.length > 0 ? filteredRecs.map((p: any) => (
               <Card key={p.id} style={styles.pItem}>
                 <View style={[styles.pImg, { backgroundColor: c.surface }]} />
                 <View style={{ flex: 1 }}>
                   <Text style={[styles.pName, { color: c.text }]}>{p.name}</Text>
                   <Text style={styles.pDesc}>{p.desc}</Text>
                 </View>
                 <Pressable style={[styles.pBtn, { backgroundColor: Primary + '1A' }]}>
                   <Text style={[styles.pBtnText, { color: Primary }]}>Connect</Text>
                 </Pressable>
               </Card>
             )) : (
               <Text style={{ color: c.textMuted, fontSize: 13, fontStyle: 'italic' }}>No matching partnerships found.</Text>
             )}
          </View>
        </View>

        {/* Local SACCOs */}
        <View style={styles.section}>
          <Text style={[styles.secTitle, { color: c.text, marginBottom: 16 }]}>Local SACCOs</Text>
          <View style={[styles.mapPlaceholder, { backgroundColor: c.surface, borderColor: c.border, borderWidth: 1 }]}>
             {location ? (
               <MapViewComponent
                 style={StyleSheet.absoluteFillObject}
                 initialRegion={{
                   latitude: location.latitude,
                   longitude: location.longitude,
                   latitudeDelta: 0.05,
                   longitudeDelta: 0.05,
                 }}
               >
                 <MarkerComponent
                   coordinate={{ latitude: location.latitude, longitude: location.longitude }}
                   title="Your Farm"
                   pinColor={Primary}
                 />
                 {(data?.saccos || []).map((s: any) => (
                   <MarkerComponent
                    key={s.id}
                    coordinate={{ 
                      latitude: location.latitude + (Math.random() - 0.5) * 0.02, 
                      longitude: location.longitude + (Math.random() - 0.5) * 0.02 
                    }}
                    title={s.name}
                    description={s.desc}
                    pinColor="#10b981"
                   />
                 ))}
               </MapViewComponent>
             ) : (
               <View style={styles.mapCenter}>
                  <Icon name="location-off" size={32} color={c.textSubtle} />
                  <Text style={{ color: c.textSubtle, fontSize: 12, marginTop: 8 }}>Enable location to see SACCOs on map</Text>
               </View>
             )}
             <View style={styles.mapOverlay}>
                <Icon name="location-on" size={14} color="#fff" />
                <Text style={styles.mapLabel}>{data?.saccos?.length || 0} SACCOs near your farm</Text>
             </View>
          </View>
          {filteredSaccos.length > 0 ? filteredSaccos.map((s: any) => (
            <Card key={s.id} style={styles.localCard}>
              <View style={[styles.lIcon, { backgroundColor: Primary }]}>
                <Icon name="apartment" size={20} color="#fff" />
              </View>
              <View style={{ flex: 1, gap: 4 }}>
                  <Text style={[styles.lName, { color: c.text }]}>{s.name}</Text>
                  <Text style={styles.lDesc}>{s.desc}</Text>
                  <View style={styles.lMeta}>
                    <View style={styles.lStat}>
                      <Icon name="star" size={14} color="#eab308" />
                      <Text style={[styles.lStatText, { color: c.text }]}>{s.rating}</Text>
                    </View>
                    <View style={styles.lStat}>
                      <Icon name="place" size={14} color="#94a3b8" />
                      <Text style={styles.lStatText}>{s.distance}</Text>
                    </View>
                  </View>
              </View>
            </Card>
          )) : (
            <Text style={{ color: c.textMuted, fontSize: 13, fontStyle: 'italic', paddingHorizontal: 16 }}>No local SACCOs matched your search.</Text>
          )}
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  searchSection: { padding: 16 },
  searchRow: { flexDirection: 'row', alignItems: 'center', height: 48, borderRadius: 12, paddingHorizontal: 16, gap: 10 },
  searchInput: { flex: 1, fontSize: 16, outlineStyle: 'none' } as any,

  filterSection: { marginBottom: 16 },
  filterScroll: { paddingHorizontal: 16, gap: 12 },
  chipActive: { height: 40, paddingHorizontal: 20, borderRadius: 20, justifyContent: 'center', elevation: 2 },
  chipTextActive: { color: '#fff', fontSize: 14, fontWeight: '700' },
  chip: { height: 40, paddingHorizontal: 16, borderRadius: 20, justifyContent: 'center', borderWidth: 1 },
  chipText: { fontSize: 14, fontWeight: '500' },

  scroll: { },
  section: { paddingHorizontal: 16, marginBottom: 24 },
  secHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  secTitle: { fontSize: 20, fontWeight: '800' },
  viewAll: { fontSize: 14, fontWeight: '700' },

  groupsGrid: { flexDirection: 'row', gap: 12 },
  groupCard: { flex: 1, padding: 16, gap: 4 },
  groupIcon: { width: 48, height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  groupName: { fontSize: 14, fontWeight: '700' },
  groupMeta: { fontSize: 12, color: '#64748b' },

  partnerList: { gap: 12 },
  pItem: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 12 },
  pImg: { width: 56, height: 56, borderRadius: 12 },
  pName: { fontSize: 15, fontWeight: '700' },
  pDesc: { fontSize: 12, color: '#64748b', marginTop: 2 },
  pBtn: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 },
  pBtnText: { fontSize: 12, fontWeight: '800' },

  mapPlaceholder: { height: 160, borderRadius: Radius.xl, overflow: 'hidden', marginBottom: 16, position: 'relative' },
  mapCenter: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  mapOverlay: { position: 'absolute', bottom: 12, left: 12, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: 'rgba(0,0,0,0.6)', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  mapLabel: { color: '#fff', fontSize: 12, fontWeight: '700' },

  localCard: { flexDirection: 'row', gap: 16, padding: 16 },
  lIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  lName: { fontSize: 15, fontWeight: '700' },
  lDesc: { fontSize: 13, color: '#64748b', lineHeight: 18 },
  lMeta: { flexDirection: 'row', gap: 16, marginTop: 4 },
  lStat: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  lStatText: { fontSize: 12, fontWeight: '700', color: '#64748b' },
});
