/**
 * bottom-nav.tsx
 *
 * Custom 4-tab bottom nav bar with a floating circular FAB (+) in the centre.
 * Used as the `tabBar` prop on the Expo Router <Tabs> component.
 *
 * Tabs:  Home · Markets · [FAB] · Advice · Profile
 */

import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors, Primary, PrimaryMuted, Radius, Spacing } from '@/constants/theme';
import { Icon } from './icon';
import type MaterialIcons from '@expo/vector-icons/MaterialIcons';

type MaterialIconName = React.ComponentProps<typeof MaterialIcons>['name'];

// Map each route context to its unique tab set
const NAV_SETS: Record<string, Array<{ icon: MaterialIconName; label: string; route: string }>> = {
  index: [
    { icon: 'home',      label: 'Home',     route: 'index' },
    { icon: 'analytics', label: 'Markets',  route: 'markets' },
    { icon: 'forum',     label: 'Advice',   route: 'advice' },
    { icon: 'person',    label: 'Profile',  route: 'profile' },
  ],
  markets: [
    { icon: 'storefront', label: 'Market',   route: 'markets' }, 
    { icon: 'handshake',  label: 'Buyers',   route: 'buyer-details' }, // Note: Points to detail or placeholder
    { icon: 'eco',        label: 'My Crops', route: 'index' },
    { icon: 'person',     label: 'Profile',  route: 'profile' },
  ],
  advice: [
    { icon: 'home',         label: 'Home',     route: 'index' },
    { icon: 'eco',          label: 'Crops',    route: 'index' },
    { icon: 'smart-toy',    label: 'Advisory', route: 'advice' },
    { icon: 'storefront',   label: 'Market',   route: 'markets' },
  ],
  profile: [
    { icon: 'home',       label: 'Home',     route: 'index' },
    { icon: 'storefront', label: 'Market',   route: 'markets' },
    { icon: 'insights',   label: 'Insights', route: 'ai-analysis' },
    { icon: 'person',     label: 'Profile',  route: 'profile' },
  ],
  'field-notes': [
    { icon: 'home',      label: 'Home',     route: 'index' },
    { icon: 'analytics', label: 'Markets',  route: 'markets' },
    { icon: 'forum',     label: 'Advice',   route: 'advice' },
    { icon: 'person',    label: 'Profile',  route: 'profile' },
  ],
};

export function BottomNav({ state, descriptors, navigation }: BottomTabBarProps) {
  const scheme = useColorScheme() ?? 'light';
  const c = Colors[scheme];
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const currentRouteName = state.routes[state.index].name;
  const navItems = NAV_SETS[currentRouteName] || NAV_SETS.index;

  const renderTab = (item: { icon: MaterialIconName; label: string; route: string }, index: number) => {
    // Determine focus based on route matching
    const isFocused = currentRouteName === item.route;
    const color = isFocused ? Primary : c.tabIconDefault;

    const onPress = () => {
      // If the item route matches one of our primary tabs, use navigation.navigate
      // Otherwise use router.push for detail screens
      if (['index', 'markets', 'advice', 'profile'].includes(item.route)) {
        navigation.navigate(item.route);
      } else {
        router.push(item.route as any);
      }
    };

    return (
      <Pressable
        key={`${item.label}-${index}`}
        style={styles.tab}
        onPress={onPress}
        accessibilityRole="button"
      >
        <Icon name={item.icon} size={24} color={color} />
        <Text style={[styles.tabLabel, { color }]}>{item.label}</Text>
      </Pressable>
    );
  };

  const leftItems = navItems.slice(0, 2);
  const rightItems = navItems.slice(2);

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: c.card,
          borderTopColor: c.border,
          paddingBottom: insets.bottom || Spacing.sm,
        },
      ]}
    >
      {/* Left tabs */}
      {leftItems.map((item, idx) => renderTab(item, idx))}

      {/* Centre FAB slot */}
      <View style={styles.fabSlot}>
        <Pressable
          style={[styles.fab, currentRouteName === 'field-notes' && { backgroundColor: Primary, borderColor: PrimaryMuted }]}
          accessibilityRole="button"
          accessibilityLabel="Quick action"
          onPress={() => navigation.navigate('field-notes')}
        >
          <Icon name="add" size={28} color="#fff" />
        </Pressable>
      </View>

      {/* Right tabs */}
      {rightItems.map((item, idx) => renderTab(item, idx + 2))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    paddingHorizontal: Spacing.md,
    paddingTop: 8,
    // iOS shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 8,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    gap: 3,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '500',
  },
  fabSlot: {
    flex: 1,
    alignItems: 'center',
    // Lift the FAB above the nav bar
    marginTop: -28,
  },
  fab: {
    width: 56,
    height: 56,
    borderRadius: Radius.full,
    backgroundColor: Primary,
    alignItems: 'center',
    justifyContent: 'center',
    // Shadow for the FAB
    shadowColor: Primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
    borderWidth: 4,
    borderColor: 'white',
  },
});
