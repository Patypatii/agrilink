/**
 * header.tsx
 * Sticky app header matching the design's top bar:
 *   [AgriIcon  AgriLink AI / Precision Farming]  …  [🔔] [Avatar]
 */

import React from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  ImageSourcePropType,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors, Primary, PrimaryMuted, Radius, Spacing } from '@/constants/theme';
import { Icon } from './icon';

interface HeaderProps {
  /** Optional avatar image source — defaults to a placeholder */
  avatarSource?: ImageSourcePropType;
  /** Called when the notification bell is pressed */
  onNotification?: () => void;
  /** Called when the avatar is pressed */
  onProfile?: () => void;
}

const DEFAULT_AVATAR = { uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDP00TznEDYr2XE-QiQiLPGT1iO9pFBp40l8z_-5oHLPgQjm6LZzcTkZCQXLtaZVCEbLHasXzO0b54H7DMTOmlDfPeqX2XiTWEAmig0GdxrZbBS8KNZLRBYGZjd4Xo4MPi4agomZcqy60t9KOpYA5kCSSo9FKHjtwqH9TM3kFhyjKYJqQoQajjtuCXMfvY0zVKFWS4JExl7G8iU5iIrzLpomAGa9ap814mCrThdkymG38g13rvE2ENyxfENJJDwztC9zltrQVWACVOJ' };

export function Header({ avatarSource = DEFAULT_AVATAR, onNotification, onProfile }: HeaderProps) {
  const scheme = useColorScheme() ?? 'light';
  const c = Colors[scheme];
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: c.card,
          borderBottomColor: c.border,
          paddingTop: insets.top + 8,
        },
      ]}
    >
      {/* Left — Logo + brand text */}
      <View style={styles.brand}>
        <View style={[styles.logoBox, { backgroundColor: PrimaryMuted }]}>
          <Icon name="agriculture" size={22} color={Primary} />
        </View>
        <View>
          <Text style={[styles.brandName, { color: c.text }]}>AgriLink AI</Text>
          <Text style={[styles.brandSub, { color: c.textMuted }]}>Precision Farming</Text>
        </View>
      </View>

      {/* Right — Notification + Avatar */}
      <View style={styles.actions}>
        <Pressable
          style={[styles.iconBtn, { backgroundColor: c.surface }]}
          onPress={onNotification}
          hitSlop={8}
        >
          <Icon name="notifications" size={22} color={c.textMuted} />
        </Pressable>

        <Pressable onPress={onProfile} hitSlop={8}>
          {avatarSource ? (
            <Image source={avatarSource} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, styles.avatarPlaceholder, { backgroundColor: PrimaryMuted }]}>
              <Icon name="person" size={22} color={Primary} />
            </View>
          )}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingBottom: 12,
    borderBottomWidth: 1,
    position: 'relative',
    zIndex: 50,
    // iOS shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 3,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logoBox: {
    width: 40,
    height: 40,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandName: {
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  brandSub: {
    fontSize: 11,
    fontWeight: '400',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: Radius.full,
    borderWidth: 2,
    borderColor: 'rgba(19,109,236,0.2)',
  },
  avatarPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
