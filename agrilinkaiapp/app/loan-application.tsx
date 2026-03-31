/**
 * Loan Application — Multi-step Form
 * Converted from: designfiles/stitch_farmer_dashboard/loan_application/code.html
 */

import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors, Primary, Radius, Spacing } from '@/constants/theme';
import { Icon } from '@/components/ui/icon';
import { Card } from '@/components/ui/card';
import { fetchFromAPI } from '@/lib/api';
const { width } = Dimensions.get('window');

export default function LoanApplicationScreen() {
  const scheme = useColorScheme() ?? 'light';
  const c = Colors[scheme];
  const router = useRouter();
  
  const [step, setStep] = useState(1);
  const [purpose, setPurpose] = useState('seeds');
  const [amount, setAmount] = useState(1200);
  const [tenure, setTenure] = useState(6);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const purposes = [
    { id: 'seeds', title: 'Seeds', icon: 'nature' as const, desc: 'Purchase high-yield seeds for the next season' },
    { id: 'equipment', title: 'Equipment', icon: 'agriculture' as const, desc: 'Finance new tools or machinery repairs' },
    { id: 'fertilizer', title: 'Fertilizer', icon: 'science' as const, desc: 'Bulk purchase of organic or mineral fertilizers' },
  ];

  const tenures = [3, 6, 12, 18];


  const handleNext = async () => {
    if (step < 3) {
      setStep(step + 1);
    } else {
      setIsSubmitting(true);
      try {
        await fetchFromAPI('/finance/apply', {
          method: 'POST',
          body: JSON.stringify({
            amount,
            purpose,
            duration: tenure
          })
        });
        setSubmitted(true);
      } catch (err) {
        console.error('Failed to submit loan application:', err);
        // Might want to alert the user here
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
    else router.back();
  };

  if (submitted) {
    return (
      <View style={[styles.container, { backgroundColor: c.background, alignItems: 'center', justifyContent: 'center', padding: 24 }]}>
        <View style={[styles.successIcon, { backgroundColor: '#10b9811A' }]}>
          <Icon name="check-circle" size={80} color="#10b981" />
        </View>
        <Text style={[styles.successTitle, { color: c.text }]}>Application Submitted!</Text>
        <Text style={[styles.successSub, { color: c.textMuted }]}>
          Your request for ${amount} for {purpose} is being reviewed. We'll notify you within 24 hours.
        </Text>
        <Pressable 
          style={[styles.doneBtn, { backgroundColor: Primary }]}
          onPress={() => router.replace('/financing')}
        >
          <Text style={styles.doneBtnText}>Back to Financing</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: c.background }]}>
      {/* Progress */}
      <View style={[styles.progressSection, { backgroundColor: c.card }]}>
        <View style={styles.progressHeader}>
          <Pressable onPress={handleBack} style={styles.backBtn}>
            <Icon name="arrow-back" size={20} color={c.text} />
          </Pressable>
          <Text style={[styles.progressTitle, { color: c.text }]}>Loan Application</Text>
          <Text style={[styles.stepText, { color: Primary }]}>STEP {step} OF 3</Text>
        </View>
        <View style={[styles.track, { backgroundColor: c.surface }]}>
          <View style={[styles.fill, { width: `${(step / 3) * 100}%`, backgroundColor: Primary }]} />
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <View style={styles.main}>
          {step === 1 && (
            <View>
              <Text style={[styles.pageTitle, { color: c.text }]}>What is the purpose of this loan?</Text>
              <Text style={[styles.pageSub, { color: c.textMuted }]}>Select the category that best describes your needs for this season.</Text>

              <View style={styles.optionList}>
                {purposes.map((p) => {
                  const active = purpose === p.id;
                  return (
                    <Pressable
                      key={p.id}
                      onPress={() => setPurpose(p.id)}
                      style={[
                        styles.option,
                        { borderColor: active ? Primary : c.border, backgroundColor: active ? Primary + '0D' : c.card }
                      ]}
                    >
                      <View style={[styles.radio, { borderColor: active ? Primary : c.textSubtle }]}>
                        {active && <View style={[styles.radioInner, { backgroundColor: Primary }]} />}
                      </View>
                      <View style={styles.optionInfo}>
                        <View style={styles.optionHeader}>
                          <Icon name={p.icon} size={20} color={active ? Primary : c.textSubtle} />
                          <Text style={[styles.optionTitle, { color: c.text }]}>{p.title}</Text>
                        </View>
                        <Text style={[styles.optionDesc, { color: c.textMuted }]}>{p.desc}</Text>
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          )}

          {step === 2 && (
            <View>
              <Text style={[styles.pageTitle, { color: c.text }]}>How much do you need?</Text>
              <Text style={[styles.pageSub, { color: c.textMuted }]}>Specify the amount required for your farm operations.</Text>
              
              <View style={[styles.previewCard, { backgroundColor: c.card, borderColor: c.border, marginTop: 24 }]}>
                 <View style={styles.previewRow}>
                   <Text style={[styles.previewLabel, { color: c.textMuted }]}>Loan Amount</Text>
                   <Text style={[styles.previewValue, { color: Primary }]}>${amount.toLocaleString()}</Text>
                 </View>
                 <View style={[styles.sliderTrack, { backgroundColor: c.surface }]}>
                   <View style={[styles.sliderFill, { width: `${(amount / 5000) * 100}%`, backgroundColor: Primary }]} />
                   <Pressable 
                      style={[styles.sliderThumb, { backgroundColor: Primary, left: `${(amount / 5000) * 100}%` }]}
                   />
                 </View>
                 <View style={styles.sliderLabels}>
                   <Pressable onPress={() => setAmount(500)}><Text style={styles.sliderText}>$500</Text></Pressable>
                   <Pressable onPress={() => setAmount(2500)}><Text style={styles.sliderText}>$2,500</Text></Pressable>
                   <Pressable onPress={() => setAmount(5000)}><Text style={styles.sliderText}>$5,000</Text></Pressable>
                 </View>
                 
                 <View style={styles.adjustRow}>
                    <Pressable onPress={() => setAmount(Math.max(500, amount - 100))} style={[styles.adjBtn, { backgroundColor: c.surface }]}>
                      <Icon name="remove" size={20} color={c.text} />
                    </Pressable>
                    <Pressable onPress={() => setAmount(Math.min(5000, amount + 100))} style={[styles.adjBtn, { backgroundColor: c.surface }]}>
                      <Icon name="add" size={20} color={c.text} />
                    </Pressable>
                 </View>
              </View>
            </View>
          )}

          {step === 3 && (
            <View>
              <Text style={[styles.pageTitle, { color: c.text }]}>Repayment Duration</Text>
              <Text style={[styles.pageSub, { color: c.textMuted }]}>Choose how many months you'd like to repay your loan.</Text>

              <View style={styles.tenureGrid}>
                 {tenures.map(t => (
                   <Pressable 
                    key={t}
                    onPress={() => setTenure(t)}
                    style={[styles.tenureCard, { 
                      backgroundColor: tenure === t ? Primary : c.card,
                      borderColor: tenure === t ? Primary : c.border
                    }]}
                   >
                     <Text style={[styles.tenureVal, { color: tenure === t ? '#fff' : c.text }]}>{t}</Text>
                     <Text style={[styles.tenureLabel, { color: tenure === t ? 'rgba(255,255,255,0.7)' : c.textMuted }]}>MONTHS</Text>
                   </Pressable>
                 ))}
              </View>

              <Card style={{ marginTop: 32 }}>
                <Text style={[styles.summaryTitle, { color: c.text }]}>Estimated Monthly Payment</Text>
                <Text style={[styles.summaryVal, { color: Primary }]}>${((amount * 1.05) / tenure).toFixed(2)}</Text>
                <Text style={[styles.summaryHint, { color: c.textMuted }]}>Includes 5% fixed annual interest rate for farmers.</Text>
              </Card>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Footer */}
      <View style={[styles.footer, { backgroundColor: c.card, borderTopColor: c.border }]}>
        <Pressable 
          style={[styles.nextBtn, { backgroundColor: Primary, opacity: isSubmitting ? 0.7 : 1 }]}
          onPress={handleNext}
          disabled={isSubmitting}
        >
          <Text style={styles.nextBtnText}>
            {isSubmitting ? 'Processing...' : step === 3 ? 'Submit Application' : 'Continue'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  progressSection: { padding: 24, gap: 12, paddingTop: 60 },
  progressHeader: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  backBtn: { padding: 4 },
  progressTitle: { flex: 1, fontSize: 16, fontWeight: '700' },
  stepText: { fontSize: 11, fontWeight: '800', letterSpacing: 0.5 },
  track: { height: 8, borderRadius: 4, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 4 },

  scroll: { paddingBottom: 120 },
  main: { padding: 20 },
  pageTitle: { fontSize: 24, fontWeight: '800', letterSpacing: -0.5 },
  pageSub: { fontSize: 14, marginTop: 8, marginBottom: 24 },

  optionList: { gap: 12 },
  option: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 16, borderRadius: Radius.xl, borderWidth: 2 },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  radioInner: { width: 10, height: 10, borderRadius: 5 },
  optionInfo: { flex: 1 },
  optionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  optionTitle: { fontSize: 16, fontWeight: '700' },
  optionDesc: { fontSize: 14, marginTop: 4, lineHeight: 20 },

  previewCard: { padding: 24, borderRadius: Radius.xl, borderWidth: 1 },
  previewRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  previewLabel: { fontSize: 13, fontWeight: '600' },
  previewValue: { fontSize: 32, fontWeight: '900' },
  sliderTrack: { height: 6, borderRadius: 3, position: 'relative', marginVertical: 10 },
  sliderFill: { height: '100%', borderRadius: 3 },
  sliderThumb: { width: 24, height: 24, borderRadius: 12, position: 'absolute', top: -9, marginLeft: -12, borderWidth: 2, borderColor: '#fff', elevation: 3 },
  sliderLabels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 16 },
  sliderText: { fontSize: 12, color: '#94a3b8', fontWeight: '700' },
  adjustRow: { flexDirection: 'row', justifyContent: 'center', gap: 24, marginTop: 32 },
  adjBtn: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },

  tenureGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  tenureCard: { flex: 1, minWidth: '45%', padding: 24, borderRadius: Radius.xl, borderWidth: 2, alignItems: 'center' },
  tenureVal: { fontSize: 24, fontWeight: '900' },
  tenureLabel: { fontSize: 10, fontWeight: '800', marginTop: 4 },

  summaryTitle: { fontSize: 14, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  summaryVal: { fontSize: 32, fontWeight: '900', marginVertical: 8 },
  summaryHint: { fontSize: 12 },

  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 16, paddingBottom: 32, borderTopWidth: 1 },
  nextBtn: { height: 56, borderRadius: Radius.xl, alignItems: 'center', justifyContent: 'center' },
  nextBtnText: { color: '#fff', fontSize: 16, fontWeight: '800' },

  successIcon: { width: 120, height: 120, borderRadius: 60, alignItems: 'center', justifyContent: 'center', marginBottom: 24 },
  successTitle: { fontSize: 24, fontWeight: '800', marginBottom: 12 },
  successSub: { fontSize: 15, textAlign: 'center', lineHeight: 22, marginBottom: 32 },
  doneBtn: { width: '100%', height: 56, borderRadius: Radius.xl, alignItems: 'center', justifyContent: 'center' },
  doneBtnText: { color: '#fff', fontSize: 16, fontWeight: '800' },
});
