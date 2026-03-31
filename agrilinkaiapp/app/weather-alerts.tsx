/**
 * Weather Alerts — List View
 * Converted from: designfiles/stitch_farmer_dashboard/weather_alerts/code.html
 */

import React from 'react';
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
import { fetchFromAPI } from '@/lib/api';
import { ActivityIndicator, RefreshControl } from 'react-native';
import { useLocation } from '@/hooks/use-location';

export default function WeatherAlertsScreen() {
  const scheme = useColorScheme() ?? 'light';
  const c = Colors[scheme];
  const router = useRouter();

  const [weatherData, setWeatherData] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);
  const [refreshing, setRefreshing] = React.useState(false);
  const { location, errorMsg, loading: locLoading } = useLocation();

  const loadWeather = async (coords?: { latitude: number, longitude: number }) => {
    try {
      let url = '/weather';
      if (coords) {
        url += `?lat=${coords.latitude}&lon=${coords.longitude}`;
      } else if (location) {
        url += `?lat=${location.latitude}&lon=${location.longitude}`;
      }
      const data = await fetchFromAPI(url);
      setWeatherData(data);
    } catch (error) {
      console.error('Failed to load weather:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  React.useEffect(() => {
    if (!locLoading) {
      loadWeather();
    }
  }, [locLoading, location]);

  const onRefresh = () => {
    setRefreshing(true);
    loadWeather();
  };

  if ((loading || locLoading) && !refreshing) {
    return (
      <View style={[styles.container, { backgroundColor: c.background, justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={Primary} />
        <Text style={{ marginTop: 12, color: c.textMuted }}>
          {locLoading ? 'Detecting location...' : 'Fetching weather data...'}
        </Text>
        {errorMsg && <Text style={{ marginTop: 8, color: '#ef4444', fontSize: 12 }}>{errorMsg}</Text>}
      </View>
    );
  }

  const activeAlerts = weatherData?.alerts || [];
  const criticalCount = activeAlerts.filter((a: any) => a.critical).length;
  const history = weatherData?.history || [];

  return (
    <View style={[styles.container, { backgroundColor: c.background }]}>
      <ScrollView 
        showsVerticalScrollIndicator={false} 
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Primary} />}
      >
        
        {/* Current Weather Section */}
        {weatherData?.current && (
          <View style={styles.section}>
            <View style={[styles.currentCard, { backgroundColor: c.card, borderColor: c.border }]}>
              <View style={styles.currentMain}>
                <View style={[styles.iconBox, { backgroundColor: Primary + '10' }]}>
                  <Icon name={weatherData.current.icon as any} size={40} color={Primary} />
                </View>
                <View>
                  <Text style={[styles.currentTemp, { color: c.text }]}>{weatherData.current.temp}°C</Text>
                  <Text style={[styles.currentCondition, { color: c.textMuted }]}>{weatherData.current.condition}</Text>
                </View>
              </View>
              <View style={styles.currentStats}>
                <View style={styles.statItem}>
                  <Icon name="water-drop" size={14} color={c.textSubtle} />
                  <Text style={[styles.statText, { color: c.textMuted }]}>{weatherData.current.humidity}% Humidity</Text>
                </View>
                <View style={styles.statItem}>
                  <Icon name="air" size={14} color={c.textSubtle} />
                  <Text style={[styles.statText, { color: c.textMuted }]}>{weatherData.current.windSpeed} km/h Wind</Text>
                </View>
              </View>
            </View>
          </View>
        )}

        {/* Active Alerts */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: c.text }]}>Active Alerts</Text>
            {criticalCount > 0 && (
              <View style={[styles.badge, { backgroundColor: 'rgba(239,68,68,0.1)' }]}>
                <Text style={styles.badgeText}>{criticalCount} CRITICAL</Text>
              </View>
            )}
          </View>
          
          <View style={styles.alertList}>
            {activeAlerts.length > 0 ? activeAlerts.map((alert: any) => (
              <Pressable 
                key={alert.id} 
                style={[styles.alertCard, { backgroundColor: alert.bg || c.card, borderColor: c.border }]}
                onPress={() => router.push({
                  pathname: '/weather-alert-detail',
                  params: { alertId: alert.id }
                })}
              >
                <View style={[styles.iconBox, { backgroundColor: alert.bg || c.surface }]}>
                  <Icon name={alert.icon as any} size={30} color={alert.color || Primary} />
                </View>
                <View style={styles.alertInfo}>
                  <View style={styles.alertTitleRow}>
                    <Text style={[styles.alertTitle, { color: c.text }]}>{alert.title}</Text>
                    {alert.critical && <View style={styles.pulse} />}
                  </View>
                  <Text style={[styles.severity, { color: alert.color || Primary }]}>{alert.severity}</Text>
                  <Text style={[styles.alertDesc, { color: c.textMuted }]} numberOfLines={1}>
                    {alert.desc}
                  </Text>
                </View>
                <Icon name="chevron-right" size={20} color={c.textSubtle} />
              </Pressable>
            )) : (
              <Text style={{ color: c.textSubtle, textAlign: 'center', padding: 20 }}>No active alerts for your region.</Text>
            )}
          </View>
        </View>

        {/* Risk Level Card */}
        <View style={styles.section}>
          <View style={[styles.riskCard, { backgroundColor: Primary + '10', borderColor: Primary + '20' }]}>
            <View>
              <Text style={[styles.riskLabel, { color: c.textMuted }]}>Weekly Risk Level</Text>
              <Text style={[styles.riskValue, { color: Primary }]}>{weatherData?.risk || 'Moderate'}</Text>
            </View>
            <View style={styles.riskIcons}>
              <View style={[styles.miniIcon, { backgroundColor: '#ffedd5', zIndex: 3 }]}>
                <Icon name="thermostat" size={14} color="#f59e0b" />
              </View>
              <View style={[styles.miniIcon, { backgroundColor: '#dbeafe', zIndex: 2, marginLeft: -8 }]}>
                <Icon name="water-drop" size={14} color="#3b82f6" />
              </View>
              <View style={[styles.miniIcon, { backgroundColor: c.card, zIndex: 1, marginLeft: -8, borderColor: c.border }]}>
                <Text style={[styles.miniPlus, { color: c.text }]}>+3</Text>
              </View>
            </View>
          </View>
        </View>

        {/* History */}
        <View style={[styles.section, { paddingBottom: 100 }]}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: c.text }]}>Recent History</Text>
            <Pressable>
              <Text style={[styles.link, { color: Primary }]}>View All</Text>
            </Pressable>
          </View>

          <View style={styles.historyList}>
            {history.map((item: any, idx: number) => (
              <View key={idx} style={[styles.historyItem, { borderBottomColor: c.border }]}>
                <View style={[styles.historyIconBox, { backgroundColor: c.surface }]}>
                  <Icon name={item.icon as any} size={20} color={c.textSubtle} />
                </View>
                <View style={styles.historyInfo}>
                  <View style={styles.historyTopRow}>
                    <Text style={[styles.historyTitle, { color: c.text }]}>{item.title}</Text>
                    <Text style={[styles.historyTime, { color: c.textSubtle }]}>{item.time}</Text>
                  </View>
                  <Text style={[styles.historyDesc, { color: c.textMuted }]}>{item.desc}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { },
  section: { padding: 16 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  sectionTitle: { fontSize: 20, fontWeight: '800' },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
  badgeText: { color: '#ef4444', fontSize: 10, fontWeight: '800' },

  alertList: { gap: 12 },
  alertCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    padding: 16, borderRadius: Radius.xl, borderWidth: 1,
  },
  iconBox: { width: 56, height: 56, borderRadius: Radius.lg, alignItems: 'center', justifyContent: 'center' },
  alertInfo: { flex: 1 },
  alertTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  alertTitle: { fontSize: 16, fontWeight: '700' },
  pulse: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#ef4444' },
  severity: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase', marginVertical: 2 },
  alertDesc: { fontSize: 13 },

  riskCard: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    padding: 16, borderRadius: Radius.xl, borderWidth: 1,
  },
  riskLabel: { fontSize: 12, fontWeight: '600' },
  riskValue: { fontSize: 20, fontWeight: '800' },
  riskIcons: { flexDirection: 'row', alignItems: 'center' },
  miniIcon: {
    width: 32, height: 32, borderRadius: 16,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: '#fff',
  },
  miniPlus: { fontSize: 10, fontWeight: '800' },

  link: { fontSize: 14, fontWeight: '700' },
  historyList: { },
  historyItem: { flexDirection: 'row', gap: 12, paddingVertical: 14, borderBottomWidth: 1 },
  historyIconBox: { width: 40, height: 40, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center' },
  historyInfo: { flex: 1 },
  historyTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  historyTitle: { fontSize: 14, fontWeight: '700' },
  historyTime: { fontSize: 10, fontWeight: '600' },
  historyDesc: { fontSize: 12, marginTop: 2 },

  // New Weather Styles
  currentCard: {
    padding: 20,
    borderRadius: Radius.xl,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  currentMain: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  currentTemp: {
    fontSize: 32,
    fontWeight: '800',
  },
  currentCondition: {
    fontSize: 14,
    fontWeight: '600',
  },
  currentStats: {
    alignItems: 'flex-end',
    gap: 4,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statText: {
    fontSize: 11,
    fontWeight: '600',
  },
});
