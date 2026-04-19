import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  ActivityIndicator,
  Alert,
  Dimensions,
} from 'react-native';
import HapticButton from '../components/HapticButton';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { identifyPlant } from '../services/plantnetApi';
import { lookupWfo } from '../services/wfoApi';
import { getWikiSummary } from '../services/wikiApi';
import { getCareData } from '../services/careLookup';
import { savePlantToFirestore } from '../services/firestoreService';
import { useAuth } from '../context/AuthContext';
import { FlowerResult } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { usePremium } from '../context/PremiumContext';
import { loadAndShowInterstitial, loadAndShowRewarded, BANNER_AD_UNIT } from '../services/adsService';
import { BannerAd, BannerAdSize } from 'react-native-google-mobile-ads';
import PaywallScreen from './PaywallScreen';
import { getWeather, WeatherData } from '../services/weatherService';

const { width } = Dimensions.get('window');

export default function IdentifyScreen() {
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const { premium, scansLeft, canScan, useScan, addBonusScans } = usePremium();
  const [showPaywall, setShowPaywall] = useState(false);
  const navigation = useNavigation();
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [result, setResult] = useState<FlowerResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [weather, setWeather] = useState<WeatherData | null>(null);

  useEffect(() => {
    getWeather().then(setWeather).catch(() => {});
  }, []);

  const pickImage = async (useCamera: boolean) => {
    const { status } = useCamera
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please allow access to continue.');
      return;
    }

    const res = useCamera
      ? await ImagePicker.launchCameraAsync({ quality: 0.8 })
      : await ImagePicker.launchImageLibraryAsync({ quality: 0.8 });

    if (!res.canceled && res.assets[0]) {
      if (!canScan()) {
        setShowPaywall(true);
        return;
      }
      const asset = res.assets[0];
      setImageUri(asset.uri);
      setResult(null);
      setSaved(false);
      runIdentification(asset.uri, language);
    }
  };

  const runIdentification = async (imageUri: string, lang: string = 'en') => {
    setLoading(true);
    try {
      await useScan();
      const flower = await identifyPlant(imageUri, lang);
      // Enrich with local care data immediately
      const care = getCareData(flower.scientificName, lang);
      const enriched = care ? { ...flower, care } : flower;
      setResult(enriched);
      if (!premium) loadAndShowInterstitial().catch(() => {});
      // Background enrichment: Wikipedia description + WFO taxonomy
      getWikiSummary(flower.scientificName, lang)
        .then(desc => { if (desc) setResult(prev => prev ? { ...prev, description: desc } : prev); })
        .catch(() => {});
      lookupWfo(flower.scientificName)
        .then(wfo => { if (wfo) setResult(prev => prev ? { ...prev, wfo } : prev); })
        .catch(() => {});
    } catch (err: any) {
      Alert.alert(t.errors.noFlower, err.message || t.errors.apiError);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!result || !imageUri || !user) return;
    setSaving(true);
    try {
      await savePlantToFirestore(result, imageUri, user);
      setSaved(true);
      Alert.alert(t.identify.saved + '!', `${result.name} ${t.tabs.myPlants} bölümüne eklendi.`);
    } catch {
      Alert.alert('Error', t.errors.saveError);
    } finally {
      setSaving(false);
    }
  };

  const handleReset = useCallback(() => {
    setImageUri(null);
    setResult(null);
    setSaved(false);
  }, []);

  useEffect(() => {
    const unsubscribe = navigation.addListener('tabPress' as any, () => {
      handleReset();
    });
    return unsubscribe;
  }, [navigation, handleReset]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>FlowerLens</Text>
        <View style={styles.headerRight}>
          {weather && (
            <View style={styles.weatherBadge}>
              <Ionicons name={weather.icon as any} size={14} color="#378ADD" />
              <Text style={styles.weatherText}>{weather.temp}°{weather.city ? ` · ${weather.city}` : ''}</Text>
            </View>
          )}
          {premium ? (
            <View style={styles.premiumBadge}>
              <Ionicons name="star" size={12} color="#BA7517" />
              <Text style={styles.premiumText}>Premium</Text>
            </View>
          ) : (
            <HapticButton style={styles.scansBadge} onPress={() => setShowPaywall(true)}>
              <Ionicons name="scan-outline" size={14} color="#1D9E75" />
              <Text style={styles.scansText}>{scansLeft}/3</Text>
            </HapticButton>
          )}
        </View>
      </View>

      <PaywallScreen visible={showPaywall} onClose={() => setShowPaywall(false)} />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {!premium && scansLeft === 0 && !imageUri ? (
          <View style={styles.limitBox}>
            <Ionicons name="lock-closed" size={36} color="#BA7517" />
            <Text style={styles.limitTitle}>
              {language === 'tr' ? 'Günlük limitinize ulaştınız' : 'Daily limit reached'}
            </Text>
            <Text style={styles.limitDesc}>
              {language === 'tr' ? 'Yarın tekrar 5 ücretsiz hakkınız olacak.' : 'You\'ll get 5 free scans again tomorrow.'}
            </Text>
            <HapticButton style={styles.rewardedBtn} onPress={async () => {
              const earned = await loadAndShowRewarded();
              if (earned) { await addBonusScans(1); Alert.alert('🎉', language === 'tr' ? '+1 tarama hakkı kazandınız!' : 'You earned +1 scan!'); }
            }}>
              <Ionicons name="play-circle-outline" size={18} color="#fff" />
              <Text style={styles.rewardedText}>{language === 'tr' ? 'Reklam İzle → +3 Hak Kazan' : 'Watch Ad → +3 Scans'}</Text>
            </HapticButton>
            <HapticButton style={styles.upgradeBtn} onPress={() => setShowPaywall(true)}>
              <Ionicons name="star-outline" size={18} color="#BA7517" />
              <Text style={styles.upgradeText}>{language === 'tr' ? 'Premium\'a Geç → Sınırsız' : 'Go Premium → Unlimited'}</Text>
            </HapticButton>
          </View>
        ) : null}

        {weather?.forecast && weather.forecast.length > 0 && !imageUri && (
          <View style={styles.weatherCard}>
            <View style={styles.weatherCardTop}>
              <Ionicons name={weather.icon as any} size={20} color="#378ADD" />
              <Text style={styles.weatherCardTemp}>{weather.temp}°C</Text>
              {weather.city ? <Text style={styles.weatherCardCity}>{weather.city}</Text> : null}
              {weather.isRainy && (
                <View style={styles.rainTip}>
                  <Ionicons name="water-outline" size={12} color="#378ADD" />
                  <Text style={styles.rainTipText}>
                    {language === 'tr' ? 'Sulama gerekmiyor' : 'No watering needed'}
                  </Text>
                </View>
              )}
            </View>
            <View style={styles.forecastRow}>
              {weather.forecast.map((day, i) => {
                const date = new Date(day.date);
                const dayName = i === 0
                  ? (language === 'tr' ? 'Bugün' : 'Today')
                  : date.toLocaleDateString(language === 'tr' ? 'tr-TR' : 'en-US', { weekday: 'short' });
                return (
                  <View key={day.date} style={styles.forecastDay}>
                    <Text style={styles.forecastDayName}>{dayName}</Text>
                    <Ionicons name={day.icon as any} size={20} color={day.isRainy ? '#378ADD' : '#BA7517'} />
                    <Text style={styles.forecastMax}>{day.maxTemp}°</Text>
                    <Text style={styles.forecastMin}>{day.minTemp}°</Text>
                  </View>
                );
              })}
            </View>
          </View>
        )}

        {!imageUri && (premium || scansLeft > 0) ? (
          <>
            <View style={styles.uploadZone}>
              <View style={styles.uploadIconCircle}>
                <Ionicons name="camera" size={28} color="#0F6E56" />
              </View>
              <Text style={styles.uploadTitle}>{t.identify.title}</Text>
              <Text style={styles.uploadSub}>{t.identify.subtitle}</Text>
            </View>

            <View style={styles.btnRow}>
              <HapticButton style={styles.btnSecondary} onPress={() => pickImage(false)}>
                <Ionicons name="images-outline" size={18} color="#333" />
                <Text style={styles.btnSecondaryText}>{t.identify.gallery}</Text>
              </HapticButton>
              <HapticButton style={styles.btnPrimary} onPress={() => pickImage(true)}>
                <Ionicons name="camera-outline" size={18} color="#fff" />
                <Text style={styles.btnPrimaryText}>{t.identify.camera}</Text>
              </HapticButton>
            </View>
          </>
        ) : (
          <>
            <View style={styles.imageContainer}>
              <Image source={{ uri: imageUri }} style={styles.flowerImage} />
              <HapticButton style={styles.resetBtn} onPress={handleReset}>
                <Ionicons name="close" size={18} color="#fff" />
              </HapticButton>
            </View>

            {loading && (
              <View style={styles.loadingCard}>
                <ActivityIndicator color="#1D9E75" size="small" />
                <Text style={styles.loadingText}>{t.identify.identifying}</Text>
              </View>
            )}

            {result && !loading && (
              <View style={styles.resultCard}>
                <View style={styles.resultHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.flowerName}>{result.name}</Text>
                    <View style={styles.sciRow}>
                      <Text style={styles.scientificName}>{result.scientificName}</Text>
                      {result.wfo?.verified && (
                        <View style={styles.wfoBadge}>
                          <Ionicons name="checkmark-circle" size={11} color="#0F6E56" />
                          <Text style={styles.wfoBadgeText}>WFO</Text>
                        </View>
                      )}
                    </View>
                    {result.wfo?.family ? (
                      <Text style={styles.familyText}>{result.wfo.family}</Text>
                    ) : null}
                    {result.wfo?.acceptedName ? (
                      <Text style={styles.synonymText}>→ {result.wfo.acceptedName}</Text>
                    ) : null}
                  </View>
                  <View style={styles.confidenceBadge}>
                    <Text style={styles.confidenceText}>
                      {Math.round(result.confidence * 100)}%
                    </Text>
                  </View>
                </View>

                <Text style={styles.description}>{result.description}</Text>

                <View style={styles.tagRow}>
                  {result.tags.map((tag) => (
                    <View key={tag} style={styles.tag}>
                      <Text style={styles.tagText}>{tag}</Text>
                    </View>
                  ))}
                </View>

                <View style={styles.divider} />

                {[
                    { icon: 'water-outline', label: t.identify.watering, value: result.care.watering },
                    { icon: 'sunny-outline', label: t.identify.sunlight, value: result.care.sunlight },
                    { icon: 'resize-outline', label: t.identify.height, value: result.care.height },
                    { icon: 'globe-outline', label: t.identify.origin, value: result.care.origin },
                    { icon: 'calendar-outline', label: t.identify.bloom, value: result.care.bloom },
                    { icon: 'leaf-outline', label: t.identify.plantType, value: result.care.type },
                  ].some(i => i.value) && (
                  <>
                    <Text style={styles.sectionLabel}>{t.identify.careInfo}</Text>
                    <View style={styles.careGrid}>
                      {[
                        { icon: 'water-outline', label: t.identify.watering, value: result.care.watering },
                        { icon: 'sunny-outline', label: t.identify.sunlight, value: result.care.sunlight },
                        { icon: 'resize-outline', label: t.identify.height, value: result.care.height },
                        { icon: 'globe-outline', label: t.identify.origin, value: result.care.origin },
                        { icon: 'calendar-outline', label: t.identify.bloom, value: result.care.bloom },
                        { icon: 'leaf-outline', label: t.identify.plantType, value: result.care.type },
                      ].filter(i => i.value).map((item) => (
                        <View key={item.label} style={styles.careItem}>
                          <Ionicons name={item.icon as any} size={16} color="#1D9E75" />
                          <Text style={styles.careLabel}>{item.label}</Text>
                          <Text style={styles.careValue}>{item.value}</Text>
                        </View>
                      ))}
                    </View>
                  </>
                )}

                <HapticButton
                  style={[styles.saveBtn, saved && styles.saveBtnDone]}
                  onPress={handleSave}
                  disabled={saved || saving}
                >
                  {saving ? (
                    <ActivityIndicator color="#fff" size="small" />
                  ) : (
                    <>
                      <Ionicons
                        name={saved ? 'checkmark-circle' : 'bookmark-outline'}
                        size={18}
                        color={saved ? '#1D9E75' : '#fff'}
                      />
                      <Text style={[styles.saveBtnText, saved && styles.saveBtnTextDone]}>
                        {saved ? t.identify.saved : t.identify.save}
                      </Text>
                    </>
                  )}
                </HapticButton>

                <HapticButton style={styles.newScanBtn} onPress={handleReset}>
                  <Text style={styles.newScanText}>{t.identify.retake}</Text>
                </HapticButton>
              </View>
            )}
          </>
        )}
      </ScrollView>

      {!premium && (
        <BannerAd
          unitId={BANNER_AD_UNIT}
          size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
          requestOptions={{ requestNonPersonalizedAdsOnly: true }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 0.5,
    borderBottomColor: '#E5E5E5',
  },
  headerTitle: { fontSize: 18, fontWeight: '600', color: '#111' },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  weatherBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#EEF5FF', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  weatherText: { fontSize: 12, fontWeight: '600', color: '#378ADD' },
  premiumBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#FFF3CD', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  premiumText: { fontSize: 12, fontWeight: '600', color: '#BA7517' },
  scansBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#E1F5EE', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  scansText: { fontSize: 12, fontWeight: '600', color: '#1D9E75' },
  limitBox: { alignItems: 'center', padding: 32, gap: 12 },
  limitTitle: { fontSize: 18, fontWeight: '700', color: '#111', textAlign: 'center' },
  limitDesc: { fontSize: 14, color: '#888', textAlign: 'center' },
  rewardedBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#1D9E75', borderRadius: 12, paddingVertical: 12, paddingHorizontal: 20, marginTop: 8 },
  rewardedText: { color: '#fff', fontWeight: '600', fontSize: 14 },
  upgradeBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#FFF3CD', borderRadius: 12, paddingVertical: 12, paddingHorizontal: 20, borderWidth: 1, borderColor: '#F0C84B' },
  upgradeText: { color: '#BA7517', fontWeight: '600', fontSize: 14 },
  scroll: { padding: 20, paddingBottom: 40 },

  weatherCard: {
    backgroundColor: '#EEF5FF', borderRadius: 16, borderWidth: 0.5,
    borderColor: '#C9DEFF', padding: 14, marginBottom: 16,
  },
  weatherCardTop: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  weatherCardTemp: { fontSize: 18, fontWeight: '700', color: '#111' },
  weatherCardCity: { fontSize: 13, color: '#555', flex: 1 },
  rainTip: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#D6EAFF', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3 },
  rainTipText: { fontSize: 11, color: '#378ADD', fontWeight: '600' },
  forecastRow: { flexDirection: 'row', justifyContent: 'space-around' },
  forecastDay: { alignItems: 'center', gap: 4 },
  forecastDayName: { fontSize: 12, fontWeight: '600', color: '#555' },
  forecastMax: { fontSize: 14, fontWeight: '700', color: '#111' },
  forecastMin: { fontSize: 12, color: '#888' },

  uploadZone: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#5DCAA5',
    borderRadius: 20,
    padding: 36,
    alignItems: 'center',
    backgroundColor: '#F0FBF7',
    marginBottom: 16,
  },
  uploadIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#9FE1CB',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  uploadTitle: { fontSize: 16, fontWeight: '600', color: '#085041', marginBottom: 4 },
  uploadSub: { fontSize: 13, color: '#0F6E56', textAlign: 'center' },

  btnRow: { flexDirection: 'row', gap: 12 },
  btnSecondary: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 13,
    borderRadius: 12,
    borderWidth: 0.5,
    borderColor: '#CCC',
    backgroundColor: '#F9F9F9',
  },
  btnSecondaryText: { fontSize: 14, fontWeight: '500', color: '#333' },
  btnPrimary: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 13,
    borderRadius: 12,
    backgroundColor: '#1D9E75',
  },
  btnPrimaryText: { fontSize: 14, fontWeight: '500', color: '#fff' },

  imageContainer: { borderRadius: 16, overflow: 'hidden', marginBottom: 16, position: 'relative' },
  flowerImage: { width: '100%', height: 240 },
  resetBtn: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  loadingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    backgroundColor: '#F0FBF7',
    borderRadius: 12,
    borderWidth: 0.5,
    borderColor: '#9FE1CB',
  },
  loadingText: { fontSize: 14, color: '#0F6E56', fontWeight: '500' },

  resultCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    borderWidth: 0.5,
    borderColor: '#E5E5E5',
    padding: 18,
  },
  resultHeader: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 10 },
  flowerName: { fontSize: 20, fontWeight: '700', color: '#111' },
  scientificName: { fontSize: 13, color: '#888', fontStyle: 'italic' },
  sciRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
  wfoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: '#E1F5EE',
    borderRadius: 8,
    paddingHorizontal: 5,
    paddingVertical: 2,
  },
  wfoBadgeText: { fontSize: 10, fontWeight: '600', color: '#0F6E56' },
  familyText: { fontSize: 11, color: '#1D9E75', marginTop: 2 },
  synonymText: { fontSize: 11, color: '#E08C00', fontStyle: 'italic', marginTop: 1 },
  confidenceBadge: {
    backgroundColor: '#E1F5EE',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  confidenceText: { fontSize: 13, fontWeight: '600', color: '#0F6E56' },
  description: { fontSize: 13, color: '#555', lineHeight: 20, marginBottom: 12 },

  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: { backgroundColor: '#E1F5EE', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  tagText: { fontSize: 12, fontWeight: '500', color: '#0F6E56' },

  divider: { height: 0.5, backgroundColor: '#E5E5E5', marginVertical: 14 },
  sectionLabel: { fontSize: 13, fontWeight: '600', color: '#888', marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.5 },

  careGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  careItem: {
    width: (width - 80) / 3,
    backgroundColor: '#F9F9F9',
    borderRadius: 10,
    borderWidth: 0.5,
    borderColor: '#E5E5E5',
    padding: 10,
    alignItems: 'center',
    gap: 4,
  },
  careLabel: { fontSize: 10, color: '#888', textAlign: 'center' },
  careValue: { fontSize: 12, fontWeight: '600', color: '#111', textAlign: 'center' },

  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#1D9E75',
    borderRadius: 12,
    padding: 13,
    marginBottom: 10,
  },
  saveBtnDone: { backgroundColor: '#E1F5EE', borderWidth: 0.5, borderColor: '#9FE1CB' },
  saveBtnText: { fontSize: 14, fontWeight: '600', color: '#fff' },
  saveBtnTextDone: { color: '#1D9E75' },

  newScanBtn: { alignItems: 'center', paddingVertical: 6 },
  newScanText: { fontSize: 13, color: '#888', fontWeight: '500' },
});
