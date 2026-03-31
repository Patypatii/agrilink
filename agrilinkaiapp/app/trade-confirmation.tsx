/**
 * Trade Confirmation — Final review before submission
 * Converted from: designfiles/stitch_farmer_dashboard/trade_confirmation/code.html
 */

import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors, Primary, Radius, Spacing } from '@/constants/theme';
import { Icon } from '@/components/ui/icon';
import { Card } from '@/components/ui/card';
import { fetchFromAPI } from '@/lib/api';

import { useLocalSearchParams } from 'expo-router';

export default function TradeConfirmationScreen() {
  const scheme = useColorScheme() ?? 'light';
  const c = Colors[scheme];
  const router = useRouter();
  const params = useLocalSearchParams();
  
  const [agreed, setAgreed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // Fallbacks for direct access
  const crop = params.crop || 'Organic Wheat (Grade A)';
  const quantity = params.quantity || '500';
  const price = params.price || '285.00';
  const date = params.date || 'Oct 15, 2024';
  const total = params.total || '142,500.00';
  const partnerId = params.partnerId as string;
  const partnerName = params.partnerName as string || 'GreenHarvest Exports';

  const handleConfirm = async () => {
    setIsSubmitting(true);
    try {
      if (partnerId) {
        // Direct trade offer to a specific buyer
        await fetchFromAPI('/market', {
          method: 'POST',
          body: JSON.stringify({
            item: crop,
            quantity: parseFloat(quantity as string),
            pricePerKg: parseFloat(price as string), // Ideally normalize this unit
            buyerId: partnerId,
            notes: `Preferred Delivery: ${date}`
          })
        });
      } else {
        // Open marketplace listing
        await fetchFromAPI('/market', {
          method: 'POST',
          body: JSON.stringify({
             item: crop,
             quantity: parseFloat(quantity as string),
             pricePerKg: parseFloat(price as string),
             notes: `Preferred Delivery: ${date}`
          })
        });
      }
      setSubmitted(true);
    } catch (err: any) {
      console.error('Trade creation failed:', err);
      Alert.alert('Trade Failed', err.message || 'Could not initiate trade. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <View style={[styles.container, { backgroundColor: c.background, alignItems: 'center', justifyContent: 'center', padding: 24 }]}>
        <View style={[styles.successIcon, { backgroundColor: Primary + '1A' }]}>
          <Icon name="check-circle" size={80} color={Primary} />
        </View>
        <Text style={[styles.successTitle, { color: c.text }]}>Trade Proposal Sent!</Text>
        <Text style={[styles.successSub, { color: c.textMuted }]}>
          Your proposal for {quantity} tons of {crop} has been sent to {partnerName} for review.
        </Text>
        <Pressable 
          style={[styles.doneBtn, { backgroundColor: Primary }]}
          onPress={() => router.replace('/trade-history')}
        >
          <Text style={styles.doneBtnText}>Back to Trade History</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: c.background }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        
        {/* Trust Badge */}
        <View style={styles.topHeader}>
          <View style={[styles.trustBadge, { backgroundColor: Primary + '1A' }]}>
            <Icon name="verified-user" size={14} color={Primary} />
            <Text style={styles.trustText}>SECURE TRANSACTION</Text>
          </View>
          <Text style={[styles.pageTitle, { color: c.text }]}>Review Proposal</Text>
          <Text style={[styles.pageSub, { color: c.textMuted }]}>Please verify the details below before finalizing the trade agreement.</Text>
        </View>

        {/* Parties */}
        <View style={styles.section}>
          <Text style={styles.overLabel}>PARTIES</Text>
          <View style={[styles.partyCard, { backgroundColor: c.surface, borderColor: c.border }]}>
            <View style={styles.partyAvatar} />
            <View style={styles.partyInfo}>
              <Text style={[styles.partyName, { color: c.text }]}>{partnerName}</Text>
              <Text style={styles.partyMeta}>Verified Enterprise Buyer • Rating 4.9/5</Text>
            </View>
            <Icon name="verified" size={20} color={Primary} />
          </View>
        </View>

        {/* Trade Info */}
        <View style={styles.section}>
          <Text style={styles.overLabel}>TRADE DETAILS</Text>
          <View style={styles.detailsList}>
            <View style={[styles.detailRow, { backgroundColor: c.card, borderColor: c.border }]}>
              <View style={[styles.detailIcon, { backgroundColor: Primary + '1A' }]}>
                <Icon name="eco" size={20} color={Primary} />
              </View>
              <View>
                <Text style={styles.detailLabel}>Crop & Variety</Text>
                <Text style={[styles.detailVal, { color: c.text }]}>{crop}</Text>
              </View>
            </View>
            <View style={[styles.detailRow, { backgroundColor: c.card, borderColor: c.border }]}>
              <View style={[styles.detailIcon, { backgroundColor: Primary + '1A' }]}>
                <Icon name="balance" size={20} color={Primary} />
              </View>
              <View>
                <Text style={styles.detailLabel}>Quantity</Text>
                <Text style={[styles.detailVal, { color: c.text }]}>{quantity} Tons</Text>
              </View>
            </View>
            <View style={[styles.detailRow, { backgroundColor: c.card, borderColor: c.border }]}>
              <View style={[styles.detailIcon, { backgroundColor: Primary + '1A' }]}>
                <Icon name="calendar-today" size={20} color={Primary} />
              </View>
              <View>
                <Text style={styles.detailLabel}>Expected Delivery</Text>
                <Text style={[styles.detailVal, { color: c.text }]}>{date}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Totals */}
        <View style={styles.section}>
           <View style={[styles.totalCard, { backgroundColor: Primary }]}>
              <View style={styles.totalHeader}>
                <Text style={styles.totalLabel}>TOTAL ESTIMATED VALUE</Text>
                <Icon name="info" size={16} color="rgba(255,255,255,0.6)" />
              </View>
              <Text style={styles.totalValue}>${total}</Text>
              <Text style={styles.totalCaption}>Calculated based on specified price per ton</Text>
           </View>
        </View>

        <View style={{ height: 200 }} />
      </ScrollView>

      {/* Footer */}
      <View style={[styles.footer, { backgroundColor: c.background, borderTopColor: c.border }]}>
        <Pressable 
          style={styles.checkRow}
          onPress={() => setAgreed(!agreed)}
        >
          <View style={[styles.checkbox, { borderColor: c.border, backgroundColor: agreed ? Primary : 'transparent' }]}>
            {agreed && <Icon name="check" size={14} color="#fff" />}
          </View>
          <Text style={[styles.checkText, { color: c.textMuted }]}>
            I agree to the <Text style={{ color: Primary, fontWeight: '700', textDecorationLine: 'underline' }}>AgriLink Terms & Conditions</Text> and confirm all details are accurate.
          </Text>
        </Pressable>

        <Pressable 
          style={[styles.confirmBtn, { backgroundColor: agreed ? Primary : c.textSubtle, opacity: isSubmitting ? 0.7 : 1 }]}
          disabled={!agreed || isSubmitting}
          onPress={handleConfirm}
        >
          <Text style={styles.confirmBtnText}>{isSubmitting ? 'Sending...' : 'Confirm & Send Proposal'}</Text>
          <Icon name="send" size={20} color="#fff" />
        </Pressable>
        <Text style={styles.encryption}>ENCODED WITH 256-BIT SSL ENCRYPTION</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { },
  topHeader: { padding: 24, alignItems: 'center', gap: 8 },
  trustBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radius.full },
  trustText: { color: Primary, fontSize: 10, fontWeight: '800', letterSpacing: 0.5 },
  pageTitle: { fontSize: 24, fontWeight: '800', textAlign: 'center' },
  pageSub: { fontSize: 14, textAlign: 'center', lineHeight: 20 },

  section: { paddingHorizontal: 16, paddingBottom: 24 },
  overLabel: { fontSize: 11, fontWeight: '800', color: '#64748b', letterSpacing: 1, marginBottom: 12, paddingLeft: 4 },
  partyCard: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderRadius: Radius.xl, borderWidth: 1 },
  partyAvatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#f1f5f9' },
  partyInfo: { flex: 1, gap: 2 },
  partyName: { fontSize: 16, fontWeight: '700' },
  partyMeta: { fontSize: 11, color: '#94a3b8' },

  detailsList: { gap: 10 },
  detailRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: Radius.xl, borderWidth: 1 },
  detailIcon: { width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  detailLabel: { fontSize: 11, color: '#94a3b8', fontWeight: '600' },
  detailVal: { fontSize: 14, fontWeight: '700' },

  totalCard: { padding: 24, borderRadius: Radius.xl, boxShadow: `0 8px 16px ${Primary}4D` },
  totalHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  totalLabel: { color: 'rgba(255,255,255,0.7)', fontSize: 11, fontWeight: '800', letterSpacing: 0.5 },
  totalValue: { color: '#fff', fontSize: 28, fontWeight: '900' },
  totalCaption: { color: 'rgba(255,255,255,0.6)', fontSize: 10, fontWeight: '700', textTransform: 'uppercase', marginTop: 8 },

  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 16, paddingBottom: 32, borderTopWidth: 1 },
  checkRow: { flexDirection: 'row', gap: 12, marginBottom: 24 },
  checkbox: { width: 20, height: 20, borderRadius: 4, borderWidth: 2, alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  checkText: { flex: 1, fontSize: 12, lineHeight: 18 },
  confirmBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 56, borderRadius: Radius.xl },
  confirmBtnText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  encryption: { textAlign: 'center', fontSize: 9, fontWeight: '800', color: '#94a3b8', letterSpacing: 1, marginTop: 16 },

  successIcon: { width: 120, height: 120, borderRadius: 60, alignItems: 'center', justifyContent: 'center', marginBottom: 24 },
  successTitle: { fontSize: 24, fontWeight: '800', marginBottom: 12, textAlign: 'center' },
  successSub: { fontSize: 15, textAlign: 'center', lineHeight: 22, marginBottom: 32 },
  doneBtn: { width: '100%', height: 56, borderRadius: Radius.xl, alignItems: 'center', justifyContent: 'center' },
  doneBtnText: { color: '#fff', fontSize: 16, fontWeight: '800' },
});
