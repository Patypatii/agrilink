/**
 * Partner Details — Cooperative & Institute profile
 * Converted from: designfiles/stitch_farmer_dashboard/partner_details/code.html
 */

import React, { useEffect, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  ActivityIndicator,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors, Primary, Radius, Spacing } from '@/constants/theme';
import { Icon } from '@/components/ui/icon';
import { Card } from '@/components/ui/card';
import { fetchFromAPI } from '@/lib/api';

export default function PartnerDetailsScreen() {
  const scheme = useColorScheme() ?? 'light';
  const c = Colors[scheme];
  const router = useRouter();
  const { id } = useLocalSearchParams();

  const [partner, setPartner] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadPartner = async () => {
      try {
        if (!id) {
           setPartner({
             _id: 'dummy',
             fullName: 'Meru Farmers SACCO',
             companyName: 'Meru Farmers SACCO',
             location: 'Meru, Kenya',
             bio: 'Empowering agriculture through financial inclusion',
           });
           setLoading(false);
           return;
        }

        const data = await fetchFromAPI(`/auth/users/${id}`);
        setPartner(data);
      } catch (err) {
        console.error('Failed to load partner:', err);
      } finally {
        setLoading(false);
      }
    };
    loadPartner();
  }, [id]);

  if (loading || !partner) {
     return (
        <View style={[styles.container, { backgroundColor: c.background, justifyContent: 'center', alignItems: 'center' }]}>
           <ActivityIndicator size="large" color={Primary} />
        </View>
     );
  }

  return (
    <View style={[styles.container, { backgroundColor: c.background }]}>
      <ScrollView showsVerticalScrollIndicator={false} stickyHeaderIndices={[3]}>
        
        {/* Hero */}
        <View style={[styles.hero, { backgroundColor: c.card }]}>
          <View style={styles.avatarWrap}>
            <View style={[styles.avatar, { borderColor: Primary + '1A' }]} />
          </View>
          <View style={styles.heroText}>
            <View style={styles.nameRow}>
              <Text style={[styles.name, { color: c.text }]}>{partner.companyName || partner.fullName}</Text>
              <Icon name="verified" size={18} color={Primary} />
            </View>
            <Text style={styles.tagline}>{partner.bio || 'Empowering agriculture through financial inclusion'}</Text>
            <View style={styles.locRow}>
              <Icon name="location-on" size={14} color="#64748b" />
              <Text style={styles.locText}>{partner.location || 'Meru, Kenya'}</Text>
            </View>
          </View>

          <View style={styles.heroActions}>
            <Pressable style={[styles.connectBtn, { backgroundColor: Primary }]}>
              <Text style={styles.connectText}>Connect Now</Text>
            </Pressable>
            <Pressable style={[styles.msgBtn, { backgroundColor: Primary + '1A' }]} onPress={() => router.push(`/messages`)}>
              <Icon name="chat-bubble" size={20} color={Primary} />
            </Pressable>
          </View>
        </View>

        {/* Quick Stats */}
        <View style={styles.statsRow}>
          <Card style={styles.statCard}>
             <View style={styles.statLine}>
               <Icon name="groups" size={16} color={Primary} />
               <Text style={styles.statLabel}>Active Members</Text>
             </View>
             <Text style={[styles.statVal, { color: c.text }]}>15K+</Text>
          </Card>
          <Card style={styles.statCard}>
             <View style={styles.statLine}>
               <Icon name="star" size={16} color={Primary} />
               <Text style={styles.statLabel}>Trust Rating</Text>
             </View>
             <Text style={[styles.statVal, { color: c.text }]}>4.9/5</Text>
          </Card>
        </View>

        {/* Tabs */}
        <View style={[styles.tabSection, { backgroundColor: c.card, borderBottomColor: c.border }]}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabScroll}>
            {['About', 'Member Benefits', 'Partnership Terms'].map((tab, i) => (
              <Pressable key={tab} style={[styles.tab, i === 0 && { borderBottomColor: Primary }]}>
                <Text style={[styles.tabText, i === 0 ? { color: Primary, fontWeight: '800' } : { color: c.textMuted }]}>{tab}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        {/* Content */}
        <View style={styles.content}>
          
          {/* About */}
          <View style={styles.section}>
            <Text style={[styles.secTitle, { color: c.text }]}>About Us</Text>
            <Text style={[styles.p, { color: c.textMuted }]}>
              Founded in 1998, {partner.companyName || partner.fullName} has been at the forefront of agricultural transformation. We provide specialized financial services tailored to the unique needs of smallholder and commercial farmers.
            </Text>
            <View style={styles.badgeRow}>
               <View style={[styles.badgeItem, { backgroundColor: c.surface }]}>
                 <Icon name="psychology" size={18} color={Primary} />
                 <Text style={[styles.badgeText, { color: c.text }]}>Expert Advice</Text>
               </View>
               <View style={[styles.badgeItem, { backgroundColor: c.surface }]}>
                 <Icon name="eco" size={18} color={Primary} />
                 <Text style={[styles.badgeText, { color: c.text }]}>Eco-Friendly</Text>
               </View>
            </View>
          </View>

          {/* Benefits */}
          <View style={styles.section}>
            <Text style={[styles.secTitle, { color: c.text }]}>Member Benefits</Text>
            <View style={styles.benefitList}>
              {[
                { icon: 'payments', title: 'Competitive Interest Rates', desc: 'Enjoy loan rates as low as 8.5% p.a. for certified farming projects.' },
                { icon: 'shopping-cart', title: 'Input Discounts', desc: 'Up to 15% discount on fertilizers, seeds, and equipment.' },
                { icon: 'school', title: 'Free Training Workshops', desc: 'Monthly sessions on modern farming techniques and climate-smart agriculture.' }
              ].map((b, i) => (
                <Card key={i} style={styles.benefitCard}>
                  <View style={[styles.bIcon, { backgroundColor: Primary + '1A' }]}>
                    <Icon name={b.icon as any} size={20} color={Primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.bTitle, { color: c.text }]}>{b.title}</Text>
                    <Text style={styles.bDesc}>{b.desc}</Text>
                  </View>
                </Card>
              ))}
            </View>
          </View>

          {/* Terms */}
          <View style={styles.section}>
            <Text style={[styles.secTitle, { color: c.text }]}>Partnership Terms</Text>
            <View style={[styles.termsBox, { backgroundColor: Primary + '08', borderColor: Primary + '1A' }]}>
               {[
                 { title: 'Membership Eligibility', desc: 'Must be an active farmer within the specified region.' },
                 { title: 'Minimum Savings', desc: 'Regular monthly contribution required.' },
                 { title: 'Loan Multiplier', desc: 'Access up to 3x your total savings for development loans.' }
               ].map((t, i) => (
                 <View key={i} style={styles.termItem}>
                   <Icon name="check-circle" size={20} color={Primary} />
                   <View style={{ flex: 1 }}>
                     <Text style={[styles.termTitle, { color: c.text }]}>{t.title}</Text>
                     <Text style={styles.termDesc}>{t.desc}</Text>
                   </View>
                 </View>
               ))}
            </View>
          </View>

          <View style={{ height: 120 }} />
        </View>

      </ScrollView>

      {/* Primary Action */}
      <View style={[styles.footer, { backgroundColor: c.background + 'EE' }]}>
        <Pressable style={[styles.joinBtn, { backgroundColor: Primary }]}>
          <Icon name="person-add" size={20} color="#fff" />
          <Text style={styles.joinBtnText}>Join {partner.companyName || partner.fullName}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  hero: { alignItems: 'center', padding: 24, gap: 16 },
  avatarWrap: { },
  avatar: { width: 120, height: 120, borderRadius: Radius.xl, backgroundColor: '#f1f5f9', borderWidth: 4 },
  heroText: { alignItems: 'center', gap: 4 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  name: { fontSize: 24, fontWeight: '800', textAlign: 'center' },
  tagline: { fontSize: 15, color: '#64748b', textAlign: 'center' },
  locRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  locText: { fontSize: 13, color: '#64748b' },

  heroActions: { flexDirection: 'row', gap: 12, width: '100%', marginTop: 8 },
  connectBtn: { flex: 1, height: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  connectText: { color: '#fff', fontSize: 14, fontWeight: '800' },
  msgBtn: { width: 44, height: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },

  statsRow: { flexDirection: 'row', padding: 16, gap: 16 },
  statCard: { flex: 1, padding: 20, gap: 8 },
  statLine: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  statLabel: { fontSize: 12, color: '#64748b', fontWeight: '500' },
  statVal: { fontSize: 24, fontWeight: '800' },

  tabSection: { borderBottomWidth: 1 },
  tabScroll: { paddingHorizontal: 16, gap: 32 },
  tab: { height: 50, justifyContent: 'center', borderBottomWidth: 3, borderBottomColor: 'transparent' },
  tabText: { fontSize: 14, fontWeight: '700' },

  content: { padding: 16 },
  section: { marginBottom: 32, gap: 12 },
  secTitle: { fontSize: 18, fontWeight: '800' },
  p: { fontSize: 15, lineHeight: 24 },
  badgeRow: { flexDirection: 'row', gap: 12, marginTop: 8 },
  badgeItem: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, borderRadius: 10 },
  badgeText: { fontSize: 13, fontWeight: '600' },

  benefitList: { gap: 12 },
  benefitCard: { flexDirection: 'row', gap: 16, padding: 16 },
  bIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  bTitle: { fontSize: 15, fontWeight: '700' },
  bDesc: { fontSize: 13, color: '#64748b', marginTop: 4 },

  termsBox: { padding: 20, borderRadius: Radius.xl, borderWidth: 1, gap: 20 },
  termItem: { flexDirection: 'row', gap: 12 },
  termTitle: { fontSize: 14, fontWeight: '800' },
  termDesc: { fontSize: 13, color: '#64748b', marginTop: 2 },

  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 16, paddingBottom: 32 },
  joinBtn: { height: 56, borderRadius: Radius.xl, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, elevation: 4 },
  joinBtnText: { color: '#fff', fontSize: 16, fontWeight: '800' },
});
