import { Tabs } from 'expo-router';
import React from 'react';
import { BottomNav } from '@/components/ui/bottom-nav';

export default function TabLayout() {
  return (
    <Tabs
      tabBar={(props) => <BottomNav {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen name="index"   options={{ title: 'Home' }} />
      <Tabs.Screen name="markets" options={{ title: 'Markets' }} />
      <Tabs.Screen name="field-notes" options={{ title: 'Notes' }} />
      <Tabs.Screen name="advice"  options={{ title: 'Advice' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
    </Tabs>
  );
}
