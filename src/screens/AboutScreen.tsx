import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
} from 'react-native';
import HapticButton from '../components/HapticButton';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Language, translations } from '../types';

interface AboutScreenProps {
  onBack: () => void;
  language: Language;
}

const FEATURES = [
  { icon: 'camera', color: '#1D9E75' },
  { icon: 'leaf', color: '#27AE60' },
  { icon: 'book', color: '#2980B9' },
  { icon: 'cloud-offline', color: '#8E44AD' },
];

export default function AboutScreen({ onBack, language }: AboutScreenProps) {
  const t = translations[language];

  const openPrivacyPolicy = () => {
    Linking.openURL('https://www.example.com/privacy');
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <HapticButton style={styles.backButton} onPress={onBack}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </HapticButton>
        <Text style={styles.headerTitle}>{t.about.title}</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* App Icon Placeholder */}
        <View style={styles.appIcon}>
          <Ionicons name="flower" size={60} color="#1D9E75" />
        </View>

        <Text style={styles.appName}>FlowerLens</Text>
        <Text style={styles.version}>v1.0.0</Text>

        {/* Description */}
        <View style={styles.card}>
          <Text style={styles.description}>{t.about.description}</Text>
        </View>

        {/* Features */}
        <Text style={styles.sectionTitle}>{t.about.features}</Text>
        <View style={styles.featuresGrid}>
          {[
            t.about.feature1,
            t.about.feature2,
            t.about.feature3,
            t.about.feature4,
          ].map((feature, index) => (
            <View key={index} style={styles.featureItem}>
              <View
                style={[
                  styles.featureIcon,
                  { backgroundColor: FEATURES[index].color + '20' },
                ]}
              >
                <Ionicons
                  name={FEATURES[index].icon as any}
                  size={20}
                  color={FEATURES[index].color}
                />
              </View>
              <Text style={styles.featureText}>{feature}</Text>
            </View>
          ))}
        </View>

        {/* Links */}
        <View style={styles.linksCard}>
          <HapticButton style={styles.linkItem} onPress={openPrivacyPolicy}>
            <Ionicons name="shield-checkmark-outline" size={22} color="#666" />
            <Text style={styles.linkText}>{t.settings.privacy}</Text>
            <Ionicons name="chevron-forward" size={20} color="#CCC" />
          </HapticButton>

          <View style={styles.divider} />

          <HapticButton style={styles.linkItem}>
            <Ionicons name="mail-outline" size={22} color="#666" />
            <Text style={styles.linkText}>
              {language === 'tr' ? 'Bize Ulaşın' : 'Contact Us'}
            </Text>
            <Ionicons name="chevron-forward" size={20} color="#CCC" />
          </HapticButton>
        </View>

        {/* Made with love */}
        <Text style={styles.madeWith}>{t.about.madeWith}</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9F9F9',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#1D9E75',
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  appIcon: {
    width: 100,
    height: 100,
    borderRadius: 24,
    backgroundColor: '#E1F5EE',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginTop: 20,
    marginBottom: 16,
  },
  appName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111',
    textAlign: 'center',
  },
  version: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
    marginBottom: 24,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  description: {
    fontSize: 14,
    color: '#555',
    lineHeight: 22,
    textAlign: 'center',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111',
    marginBottom: 16,
  },
  featuresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  featureItem: {
    width: '47%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  featureIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  featureText: {
    fontSize: 12,
    color: '#444',
    textAlign: 'center',
    fontWeight: '500',
  },
  linksCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: 24,
    overflow: 'hidden',
  },
  linkItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
  },
  linkText: {
    flex: 1,
    fontSize: 15,
    color: '#333',
  },
  divider: {
    height: 1,
    backgroundColor: '#F0F0F0',
    marginLeft: 50,
  },
  madeWith: {
    textAlign: 'center',
    fontSize: 14,
    color: '#888',
    marginTop: 10,
  },
});
