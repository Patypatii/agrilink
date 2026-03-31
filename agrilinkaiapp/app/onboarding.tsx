import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  ScrollView,
  Dimensions,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors, Primary, Radius, Spacing } from '@/constants/theme';
import { Icon } from '@/components/ui/icon';
import { fetchFromAPI } from '@/lib/api';
import { setAuthData, getUser, getToken } from '@/lib/auth';
import { Logo } from '@/components/ui/logo';
import MapViewComponent, { MarkerComponent } from '@/components/ui/map-view';
import * as Location from 'expo-location';
import Animated, { FadeInRight, FadeOutLeft } from 'react-native-reanimated';

const { width } = Dimensions.get('window');

const CROP_OPTIONS = ['Maize', 'Wheat', 'Beans', 'Coffee', 'Tea', 'Potatoes', 'Tomatoes', 'Cabbage'];
const FARM_TYPES = ['Small-Scale', 'Medium-Scale', 'Commercial', 'Subsistence', 'Other'];

export default function OnboardingScreen() {
  const scheme = useColorScheme() ?? 'light';
  const c = Colors[scheme];
  const router = useRouter();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  // Form State
  const [farmName, setFarmName] = useState('');
  const [farmType, setFarmType] = useState('Small-Scale');
  const [otherFarmType, setOtherFarmType] = useState('');
  const [selectedCrops, setSelectedCrops] = useState<string[]>([]);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        let loc = await Location.getCurrentPositionAsync({});
        setLocation({ lat: loc.coords.latitude, lng: loc.coords.longitude });
      }
    })();
  }, []);

  const toggleCrop = (crop: string) => {
    if (selectedCrops.includes(crop)) {
      setSelectedCrops(selectedCrops.filter(c => c !== crop));
    } else {
      setSelectedCrops([...selectedCrops, crop]);
    }
  };

  const handleComplete = async () => {
    if (!farmName) return Alert.alert('Wait', 'Please name your farm first!');
    if (selectedCrops.length === 0) return Alert.alert('Wait', 'Select at least one crop!');

    setLoading(true);
    try {
      const response = await fetchFromAPI('/auth/profile', {
        method: 'PATCH',
        body: JSON.stringify({
          farmName,
          farmType: farmType === 'Other' ? otherFarmType : farmType,
          primaryCrops: selectedCrops,
          location: location ? `${location.lat},${location.lng}` : '',
          latitude: location?.lat,
          longitude: location?.lng,
          onboardingCompleted: true,
        }),
      });

      // Update local storage
      const token = await getToken();
      if (token) {
        await setAuthData(token, response);
      }

      router.replace('/(tabs)');
    } catch (error) {
      console.error('Onboarding failed:', error);
      Alert.alert('Error', 'Failed to save your settings. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const renderStep1 = () => (
    <Animated.View entering={FadeInRight} exiting={FadeOutLeft} style={styles.stepContainer}>
      <Text style={[styles.stepTitle, { color: c.text }]}>Let's name your farm</Text>
      <Text style={[styles.stepSub, { color: c.textMuted }]}>This helps AgriLink personalize your experience.</Text>
      
      <View style={styles.inputWrap}>
        <Text style={[styles.label, { color: c.textSubtle }]}>FARM NAME</Text>
        <TextInput
          style={[styles.input, { color: c.text, borderColor: c.border, backgroundColor: c.card, outlineStyle: 'none' } as any]}
          placeholder="e.g. Green Valley Farm"
          placeholderTextColor={c.textSubtle}
          value={farmName}
          onChangeText={setFarmName}
        />
      </View>

      <Text style={[styles.label, { color: c.textSubtle, marginTop: 24 }]}>FARM TYPE</Text>
      <View style={styles.optionsGrid}>
        {FARM_TYPES.map(type => (
          <Pressable
            key={type}
            onPress={() => setFarmType(type)}
            style={[
              styles.optionBtn,
              { borderColor: c.border, backgroundColor: c.card },
              farmType === type && { borderColor: Primary, backgroundColor: Primary + '1A' }
            ]}
          >
            <Text style={[styles.optionText, { color: c.text }, farmType === type && { color: Primary }]}>{type}</Text>
          </Pressable>
        ))}
      </View>

      {farmType === 'Other' && (
        <Animated.View entering={FadeInRight} style={{ marginTop: 16 }}>
          <Text style={[styles.label, { color: c.textSubtle }]}>SPECIFY FARM TYPE</Text>
          <TextInput
            style={[styles.input, { color: c.text, borderColor: c.border, backgroundColor: c.card, outlineStyle: 'none' } as any]}
            placeholder="e.g. Hydroponic, Organic"
            placeholderTextColor={c.textSubtle}
            value={otherFarmType}
            onChangeText={setOtherFarmType}
          />
        </Animated.View>
      )}
    </Animated.View>
  );

  const renderStep2 = () => (
    <Animated.View entering={FadeInRight} exiting={FadeOutLeft} style={styles.stepContainer}>
      <Text style={[styles.stepTitle, { color: c.text }]}>What are you growing?</Text>
      <Text style={[styles.stepSub, { color: c.textMuted }]}>Select all that apply to your farm.</Text>

      <View style={styles.cropsGrid}>
        {CROP_OPTIONS.map(crop => {
          const isSelected = selectedCrops.includes(crop);
          return (
            <Pressable
              key={crop}
              onPress={() => toggleCrop(crop)}
              style={[
                styles.cropCard,
                { borderColor: c.border, backgroundColor: c.card },
                isSelected && { borderColor: Primary, backgroundColor: Primary + '1A' }
              ]}
            >
              <Icon name="grass" size={20} color={isSelected ? Primary : c.textSubtle} />
              <Text style={[styles.cropText, { color: c.text }, isSelected && { color: Primary }]}>{crop}</Text>
            </Pressable>
          );
        })}
      </View>
    </Animated.View>
  );

  const renderStep3 = () => (
    <Animated.View entering={FadeInRight} exiting={FadeOutLeft} style={styles.stepContainer}>
      <Text style={[styles.stepTitle, { color: c.text }]}>Locate your farm</Text>
      <Text style={[styles.stepSub, { color: c.textMuted }]}>Tap on the map to mark your farm's location.</Text>

      <View style={[styles.mapContainer, { borderColor: c.border }]}>
        {location && (
          <MapViewComponent
            style={StyleSheet.absoluteFillObject}
            initialRegion={{
              latitude: location.lat,
              longitude: location.lng,
              latitudeDelta: 0.1,
              longitudeDelta: 0.1,
            }}
            onPress={(e: any) => setLocation({ lat: e.nativeEvent.coordinate.latitude, lng: e.nativeEvent.coordinate.longitude })}
          >
            <MarkerComponent coordinate={{ latitude: location.lat, longitude: location.lng }} pinColor={Primary} />
          </MapViewComponent>
        )}
      </View>
    </Animated.View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: c.background }]}>
      <View style={styles.header}>
        <View style={{ alignItems: 'center', marginBottom: 20 }}>
          <Logo size={50} />
        </View>
        <View style={styles.progressWrap}>
          <View style={[styles.progressBar, { backgroundColor: c.border }]}>
            <View style={[styles.progressFill, { width: `${(step / 3) * 100}%`, backgroundColor: Primary }]} />
          </View>
          <Text style={[styles.progressText, { color: c.textMuted }]}>STEP {step} OF 3</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {step === 1 && renderStep1()}
        {step === 2 && renderStep2()}
        {step === 3 && renderStep3()}
      </ScrollView>

      <View style={styles.footer}>
        {step > 1 && (
          <Pressable onPress={() => setStep(step - 1)} style={styles.backBtn}>
            <Text style={[styles.backText, { color: c.textMuted }]}>Back</Text>
          </Pressable>
        )}
        <Pressable
          style={[styles.nextBtn, { backgroundColor: Primary }]}
          onPress={() => (step < 3 ? setStep(step + 1) : handleComplete())}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.nextText}>{step === 3 ? 'Get Started' : 'Continue'}</Text>
          )}
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { padding: 24 },
  progressWrap: { gap: 12 },
  progressBar: { height: 6, borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: '100%' },
  progressText: { fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  
  scroll: { padding: 24 },
  stepContainer: { flex: 1 },
  stepTitle: { fontSize: 28, fontWeight: '800', marginBottom: 8 },
  stepSub: { fontSize: 16, marginBottom: 32, lineHeight: 24 },

  label: { fontSize: 11, fontWeight: '800', letterSpacing: 1, marginBottom: 8 },
  inputWrap: { gap: 8 },
  input: { 
    height: 56, 
    borderWidth: 1, 
    borderRadius: Radius.lg, 
    paddingHorizontal: 16, 
    fontSize: 16,
    fontWeight: '600'
  },

  optionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  optionBtn: { 
    paddingHorizontal: 16, 
    paddingVertical: 12, 
    borderRadius: Radius.lg, 
    borderWidth: 1,
    minWidth: (width - 60) / 2
  },
  optionText: { fontSize: 14, fontWeight: '700', textAlign: 'center' },

  cropsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  cropCard: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 10, 
    paddingHorizontal: 16, 
    paddingVertical: 14, 
    borderRadius: Radius.lg, 
    borderWidth: 1,
    minWidth: (width - 60) / 2
  },
  cropText: { fontSize: 14, fontWeight: '700' },

  mapContainer: { height: 350, borderRadius: Radius.xl, overflow: 'hidden', borderWidth: 1 },

  footer: { 
    padding: 24, 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)'
  },
  backBtn: { paddingHorizontal: 20 },
  backText: { fontSize: 16, fontWeight: '700' },
  nextBtn: { flex: 1, height: 56, borderRadius: Radius.lg, alignItems: 'center', justifyContent: 'center' },
  nextText: { color: '#fff', fontSize: 16, fontWeight: '800' },
});
