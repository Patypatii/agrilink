/**
 * Trade Setup — Configure produce details for sale
 * Converted from: designfiles/stitch_farmer_dashboard/trade_setup/code.html
 */

import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors, Primary, Radius, Spacing } from '@/constants/theme';
import { Icon } from '@/components/ui/icon';

export default function TradeSetupScreen() {
  const scheme = useColorScheme() ?? 'light';
  const c = Colors[scheme];
  const router = useRouter();
  const params = useLocalSearchParams();

  const [crop, setCrop] = useState('Yellow Maize (Premium)');
  const [quantity, setQuantity] = useState('50.0');
  const [price, setPrice] = useState('285.00');
  const [date, setDate] = useState('Oct 24, 2024');

  const partnerId = params.partnerId;
  const partnerName = params.partnerName || 'GreenHarvest Exports';

  const handleReview = () => {
    router.push({
      pathname: '/trade-confirmation',
      params: { 
        crop, 
        quantity, 
        price, 
        date,
        total: (parseFloat(quantity) * parseFloat(price)).toFixed(2),
        partnerId: partnerId as string,
        partnerName: partnerName as string
      }
    });
  };

  return (
    <View style={[styles.container, { backgroundColor: c.background }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        
        {/* Trade Partner */}
        <View style={styles.section}>
          <Text style={styles.overTitle}>TRADE PARTNER</Text>
          <View style={[styles.partnerCard, { backgroundColor: c.card, borderColor: c.border }]}>
            <View style={styles.partnerImg} />
            <View style={styles.partnerInfo}>
              <Text style={[styles.partnerName, { color: c.text }]}>{partnerName}</Text>
              <View style={styles.verifiedRow}>
                <Icon name="verified" size={14} color={Primary} />
                <Text style={[styles.verifiedText, { color: c.textMuted }]}>Verified Premium Buyer</Text>
              </View>
            </View>
            <Pressable style={[styles.infoBtn, { backgroundColor: Primary + '1A' }]}>
              <Icon name="info" size={20} color={Primary} />
            </Pressable>
          </View>
        </View>

        {/* Form Details */}
        <View style={styles.section}>
          <Text style={styles.overTitle}>CROP DETAILS</Text>
          <View style={styles.form}>
            
            <View style={styles.field}>
              <Text style={[styles.label, { color: c.text }]}>Select Crop</Text>
              <Pressable style={[styles.selectBox, { backgroundColor: c.surface, borderColor: c.border }]}>
                <Text style={{ color: c.text }}>{crop}</Text>
                <Icon name="expand-more" size={20} color={c.textSubtle} />
              </Pressable>
            </View>

            <View style={styles.field}>
              <Text style={[styles.label, { color: c.text }]}>Quantity</Text>
              <View style={styles.qtyRow}>
                <TextInput
                  value={quantity}
                  onChangeText={setQuantity}
                  placeholder="0.00"
                  placeholderTextColor={c.textSubtle}
                  keyboardType="numeric"
                  style={[styles.input, { backgroundColor: c.surface, borderColor: c.border, flex: 2, color: c.text }]}
                />
                <View style={[styles.selectBox, { backgroundColor: c.surface, borderColor: c.border, flex: 1 }]}>
                  <Text style={{ color: c.text }}>Tons</Text>
                  <Icon name="expand-more" size={16} color={c.textSubtle} />
                </View>
              </View>
            </View>

            <View style={styles.field}>
              <Text style={[styles.label, { color: c.text }]}>Expected Price per Unit (USD)</Text>
              <View style={styles.priceRow}>
                <Text style={styles.currency}>$</Text>
                <TextInput
                  value={price}
                  onChangeText={setPrice}
                  placeholder="0.00"
                  placeholderTextColor={c.textSubtle}
                  keyboardType="numeric"
                  style={[styles.input, { backgroundColor: c.surface, borderColor: c.border, paddingLeft: 30, color: c.text }]}
                />
                <Text style={styles.isoCode}>USD / TON</Text>
              </View>
            </View>

            <View style={styles.field}>
              <Text style={[styles.label, { color: c.text }]}>Preferred Delivery Date</Text>
              <View style={[styles.input, { backgroundColor: c.surface, borderColor: c.border, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]}>
                <Text style={{ color: c.text }}>{date}</Text>
                <Icon name="calendar-today" size={20} color={c.textSubtle} />
              </View>
            </View>

            <View style={styles.field}>
              <Text style={[styles.label, { color: c.text }]}>Additional Terms / Notes</Text>
              <TextInput
                placeholder="e.g., Moisture content below 13.5%..."
                placeholderTextColor={c.textSubtle}
                multiline
                numberOfLines={3}
                style={[styles.input, { backgroundColor: c.surface, borderColor: c.border, height: 100, textAlignVertical: 'top', color: c.text }]}
              />
            </View>

          </View>
        </View>

        {/* Protection Badge */}
        <View style={styles.p16}>
           <View style={[styles.badgeBox, { backgroundColor: Primary + '0D', borderColor: Primary + '33' }]}>
              <Icon name="gpp-good" size={24} color={Primary} />
              <View style={{ flex: 1 }}>
                <Text style={styles.badgeTitle}>AgriLink Trade Protection</Text>
                <Text style={[styles.badgeText, { color: c.textMuted }]}>This trade is protected by our smart-contract escrow system. Your funds and produce are secure.</Text>
              </View>
           </View>
        </View>

        <View style={{ height: 160 }} />
      </ScrollView>

      {/* Footer */}
      <View style={[styles.footer, { backgroundColor: c.background + 'CC', borderTopColor: c.border }]}>
        <Pressable 
          style={[styles.reviewBtn, { backgroundColor: Primary }]}
          onPress={handleReview}
        >
          <Text style={styles.reviewBtnText}>Review Trade Proposal</Text>
          <Icon name="arrow-forward" size={20} color="#fff" />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { },
  section: { padding: 16, gap: 12 },
  overTitle: { fontSize: 11, fontWeight: '800', color: '#64748b', letterSpacing: 1 },
  
  partnerCard: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: Radius.xl, borderWidth: 1, gap: 12 },
  partnerImg: { width: 56, height: 56, borderRadius: 28, backgroundColor: '#f1f5f9' },
  partnerInfo: { flex: 1, gap: 2 },
  partnerName: { fontSize: 16, fontWeight: '700' },
  verifiedRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  verifiedText: { fontSize: 13 },
  infoBtn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },

  form: { gap: 20 },
  field: { gap: 8 },
  label: { fontSize: 14, fontWeight: '700' },
  selectBox: { height: 52, borderRadius: Radius.xl, borderWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16 },
  qtyRow: { flexDirection: 'row', gap: 10 },
  input: { height: 52, borderRadius: Radius.xl, borderWidth: 1, paddingHorizontal: 16, fontSize: 14, outlineStyle: 'none' } as any,
  priceRow: { position: 'relative', justifyContent: 'center' },
  currency: { position: 'absolute', left: 16, fontSize: 16, fontWeight: '600', color: '#64748b' },
  isoCode: { position: 'absolute', right: 16, fontSize: 12, fontWeight: '800', color: '#94a3b8' },

  p16: { padding: 16 },
  badgeBox: { flexDirection: 'row', gap: 12, padding: 16, borderRadius: Radius.xl, borderWidth: 1 },
  badgeTitle: { fontSize: 14, fontWeight: '800', color: Primary },
  badgeText: { fontSize: 12, marginTop: 4, lineHeight: 18 },

  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 16, paddingBottom: 32, borderTopWidth: 1 },
  reviewBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 56, borderRadius: Radius.xl },
  reviewBtnText: { color: '#fff', fontSize: 16, fontWeight: '800' },
});
