import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Modal,
  Image,
  Switch,
} from 'react-native';
import HapticButton from '../components/HapticButton';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import LanguageScreen from './LanguageScreen';
import { Language, languageList } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { usePremium } from '../context/PremiumContext';
import PaywallScreen from './PaywallScreen';
import { requestNotificationPermission, checkNotificationPermission } from '../services/notificationService';

const NOTIF_ENABLED_KEY = 'notifications_enabled';

export default function SettingsScreen() {
  const { language: currentLanguage, setLanguage, t } = useLanguage();
  const { user, signOut } = useAuth();
  const { premium, scansLeft } = usePremium();
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [showAbout, setShowAbout] = useState(false);
  const [showPaywall, setShowPaywall] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);

  useEffect(() => {
    loadNotifState();
  }, []);

  const loadNotifState = async () => {
    const [saved, hasPermission] = await Promise.all([
      AsyncStorage.getItem(NOTIF_ENABLED_KEY),
      checkNotificationPermission(),
    ]);
    setNotificationsEnabled(hasPermission && saved !== 'false');
  };

  const handleNotifToggle = async (value: boolean) => {
    if (value) {
      const granted = await requestNotificationPermission();
      if (!granted) {
        Alert.alert(
          currentLanguage === 'tr' ? 'İzin Gerekli' : 'Permission Required',
          currentLanguage === 'tr'
            ? 'Bildirimler için lütfen ayarlardan izin verin.'
            : 'Please allow notifications in your device settings.',
        );
        return;
      }
    }
    setNotificationsEnabled(value);
    await AsyncStorage.setItem(NOTIF_ENABLED_KEY, value ? 'true' : 'false');
  };

  const currentLangInfo = languageList.find(l => l.code === currentLanguage);

  const handleLanguageSelect = async (lang: Language) => {
    await setLanguage(lang);
    setShowLanguageModal(false);
  };

  const handleAction = (action: string) => {
    if (action === 'notifications') return; // toggle ile yönetiliyor
    if (action === 'clear') {
      Alert.alert(
        t.settings.clearData,
        currentLanguage === 'tr'
          ? 'Bu işlem tüm kaydedilmiş bitkilerinizi siler. Bu işlem geri alınamaz.'
          : 'This will delete all your saved plants. This cannot be undone.',
        [
          { text: currentLanguage === 'tr' ? 'İptal' : 'Cancel', style: 'cancel' },
          {
            text: currentLanguage === 'tr' ? 'Tümünü Sil' : 'Clear All',
            style: 'destructive',
            onPress: async () => {
              await AsyncStorage.multiRemove(['saved_plants', 'onboarding_completed', 'user_age', 'user_gender']);
              Alert.alert(
                currentLanguage === 'tr' ? 'Tamamlandı' : 'Done',
                currentLanguage === 'tr' ? 'Tüm bitkiler silindi.' : 'All plants cleared.'
              );
            },
          },
        ]
      );
    } else if (action === 'language') {
      setShowLanguageModal(true);
    } else if (action === 'about') {
      setShowAbout(true);
    } else {
      Alert.alert(
        currentLanguage === 'tr' ? 'Yakında' : 'Coming soon',
        currentLanguage === 'tr'
          ? 'Bu özellik bir sonraki güncellemede kullanılabilir olacak.'
          : 'This feature will be available in the next update.'
      );
    }
  };

  const SETTINGS_GROUPS = [
    {
      title: t.settings.language,
      items: [
        {
          icon: 'language-outline',
          label: t.settings.language,
          sublabel: currentLangInfo?.name || 'Türkçe',
          action: 'language',
          color: '#1D9E75'
        },
        {
          icon: 'notifications-outline',
          label: t.settings.notifications,
          sublabel: currentLanguage === 'tr' ? 'Sulama hatırlatmaları' : 'Watering reminders',
          action: 'notifications',
          color: '#BA7517'
        },
      ],
    },
    {
      title: t.settings.about,
      items: [
        {
          icon: 'information-circle-outline',
          label: t.about.title,
          sublabel: 'v1.0.0',
          action: 'about',
          color: '#378ADD'
        },
      ],
    },
    {
      title: currentLanguage === 'tr' ? 'Veri' : 'Data',
      items: [
        {
          icon: 'trash-outline',
          label: t.settings.clearData,
          sublabel: currentLanguage === 'tr' ? 'Kaydedilmiş koleksiyonunuzu silin' : 'Delete your saved collection',
          action: 'clear',
          color: '#E24B4A'
        },
      ],
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t.tabs.settings}</Text>
      </View>

      <PaywallScreen visible={showPaywall} onClose={() => setShowPaywall(false)} />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {!premium && (
          <HapticButton style={styles.premiumCard} onPress={() => setShowPaywall(true)}>
            <View style={styles.premiumCardLeft}>
              <Ionicons name="star" size={22} color="#BA7517" />
              <View>
                <Text style={styles.premiumCardTitle}>
                  {currentLanguage === 'tr' ? 'Premium\'a Geç' : 'Go Premium'}
                </Text>
                <Text style={styles.premiumCardSub}>
                  {currentLanguage === 'tr' ? `Bugün ${scansLeft}/3 hakkınız kaldı` : `${scansLeft}/3 scans left today`}
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#BA7517" />
          </HapticButton>
        )}

        <View style={styles.appCard}>
          <View style={styles.appIcon}>
            <Ionicons name="flower" size={28} color="#1D9E75" />
          </View>
          <View>
            <Text style={styles.appName}>FlowerLens</Text>
            <Text style={styles.appTagline}>{t.about.description.slice(0, 50)}...</Text>
          </View>
        </View>

        {SETTINGS_GROUPS.map((group) => (
          <View key={group.title} style={styles.group}>
            <Text style={styles.groupLabel}>{group.title.toUpperCase()}</Text>
            <View style={styles.groupCard}>
              {group.items.map((item, index) => (
                <HapticButton
                  key={item.action}
                  style={[
                    styles.row,
                    index < group.items.length - 1 && styles.rowBorder,
                  ]}
                  onPress={() => item.action === 'notifications' ? handleNotifToggle(!notificationsEnabled) : handleAction(item.action)}
                  activeOpacity={0.7}
                >
                  <View style={[styles.rowIcon, { backgroundColor: item.color + '18' }]}>
                    <Ionicons name={item.icon as any} size={16} color={item.color} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.rowLabel}>{item.label}</Text>
                    <Text style={styles.rowSublabel}>{item.sublabel}</Text>
                  </View>
                  {item.action === 'notifications' ? (
                    <Switch
                      value={notificationsEnabled}
                      onValueChange={handleNotifToggle}
                      trackColor={{ false: '#E0E0E0', true: '#9FE1CB' }}
                      thumbColor={notificationsEnabled ? '#1D9E75' : '#fff'}
                    />
                  ) : (
                    <Ionicons name="chevron-forward" size={16} color="#CCC" />
                  )}
                </HapticButton>
              ))}
            </View>
          </View>
        ))}

        {/* User card */}
        {user && (
          <View style={styles.userCard}>
            {user.photoURL && <Image source={{ uri: user.photoURL }} style={styles.userPhoto} />}
            <View style={{ flex: 1 }}>
              <Text style={styles.userName}>{user.displayName}</Text>
              <Text style={styles.userEmail}>{user.email}</Text>
            </View>
            <HapticButton
              style={styles.signOutBtn}
              onPress={() => Alert.alert(
                currentLanguage === 'tr' ? 'Çıkış Yap' : 'Sign Out',
                currentLanguage === 'tr' ? 'Hesabınızdan çıkmak istiyor musunuz?' : 'Are you sure you want to sign out?',
                [
                  { text: currentLanguage === 'tr' ? 'İptal' : 'Cancel', style: 'cancel' },
                  { text: currentLanguage === 'tr' ? 'Çıkış' : 'Sign Out', style: 'destructive', onPress: signOut },
                ]
              )}
            >
              <Ionicons name="log-out-outline" size={20} color="#E24B4A" />
            </HapticButton>
          </View>
        )}

        <Text style={styles.footer}>{t.about.madeWith} · FlowerLens v1.0</Text>
      </ScrollView>

      {/* Language Modal */}
      <Modal
        visible={showLanguageModal}
        animationType="slide"
        presentationStyle="fullScreen"
      >
        <LanguageScreen
          currentLanguage={currentLanguage}
          onLanguageSelect={handleLanguageSelect}
        />
        <HapticButton
          style={styles.closeButton}
          onPress={() => setShowLanguageModal(false)}
        >
          <Ionicons name="close" size={24} color="#fff" />
        </HapticButton>
      </Modal>

      {/* About Modal */}
      <Modal
        visible={showAbout}
        animationType="fade"
        transparent={true}
      >
        <View style={styles.aboutModal}>
          <View style={styles.aboutContent}>
            <View style={styles.aboutHeader}>
              <Ionicons name="flower" size={60} color="#1D9E75" />
              <Text style={styles.aboutTitle}>FlowerLens</Text>
              <Text style={styles.aboutVersion}>v1.0.0</Text>
            </View>

            <Text style={styles.aboutDescription}>{t.about.description}</Text>

            <View style={styles.featuresList}>
              <Text style={styles.featuresTitle}>{t.about.features}</Text>
              <View style={styles.featureItem}>
                <Ionicons name="camera" size={18} color="#1D9E75" />
                <Text style={styles.featureText}>{t.about.feature1}</Text>
              </View>
              <View style={styles.featureItem}>
                <Ionicons name="leaf" size={18} color="#27AE60" />
                <Text style={styles.featureText}>{t.about.feature2}</Text>
              </View>
              <View style={styles.featureItem}>
                <Ionicons name="book" size={18} color="#2980B9" />
                <Text style={styles.featureText}>{t.about.feature3}</Text>
              </View>
              <View style={styles.featureItem}>
                <Ionicons name="cloud-offline" size={18} color="#8E44AD" />
                <Text style={styles.featureText}>{t.about.feature4}</Text>
              </View>
            </View>

            <Text style={styles.madeWith}>{t.about.madeWith}</Text>

            <HapticButton
              style={styles.closeModalButton}
              onPress={() => setShowAbout(false)}
            >
              <Text style={styles.closeModalText}>
                {currentLanguage === 'tr' ? 'Kapat' : 'Close'}
              </Text>
            </HapticButton>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F7F7' },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 0.5,
    borderBottomColor: '#E5E5E5',
    backgroundColor: '#fff',
  },
  headerTitle: { fontSize: 18, fontWeight: '600', color: '#111' },
  scroll: { padding: 16, paddingBottom: 40 },

  appCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: '#fff',
    borderRadius: 14,
    borderWidth: 0.5,
    borderColor: '#E5E5E5',
    padding: 16,
    marginBottom: 20,
  },
  appIcon: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: '#E1F5EE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  appName: { fontSize: 16, fontWeight: '700', color: '#111' },
  appTagline: { fontSize: 12, color: '#888', marginTop: 2 },

  group: { marginBottom: 20 },
  groupLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#888',
    letterSpacing: 0.5,
    marginBottom: 8,
    paddingLeft: 4,
  },
  groupCard: {
    backgroundColor: '#fff',
    borderRadius: 14,
    borderWidth: 0.5,
    borderColor: '#E5E5E5',
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 12,
  },
  rowBorder: { borderBottomWidth: 0.5, borderBottomColor: '#F0F0F0' },
  rowIcon: { width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  rowLabel: { fontSize: 14, fontWeight: '500', color: '#111' },
  rowSublabel: { fontSize: 12, color: '#888', marginTop: 1 },

  userCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: '#fff', borderRadius: 14, borderWidth: 0.5,
    borderColor: '#E5E5E5', padding: 14, marginBottom: 20,
  },
  userPhoto: { width: 44, height: 44, borderRadius: 22 },
  userName: { fontSize: 14, fontWeight: '600', color: '#111' },
  userEmail: { fontSize: 12, color: '#888', marginTop: 1 },
  signOutBtn: { padding: 6 },
  footer: { textAlign: 'center', fontSize: 12, color: '#BBB', marginTop: 10 },
  premiumCard: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: '#FFF8E7', borderRadius: 14, borderWidth: 1, borderColor: '#F0C84B',
    padding: 14, marginBottom: 16,
  },
  premiumCardLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  premiumCardTitle: { fontSize: 15, fontWeight: '700', color: '#BA7517' },
  premiumCardSub: { fontSize: 12, color: '#C89020', marginTop: 1 },

  closeButton: {
    position: 'absolute',
    top: 50,
    right: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  aboutModal: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  aboutContent: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 30,
    width: '100%',
    maxWidth: 350,
    alignItems: 'center',
  },
  aboutHeader: {
    alignItems: 'center',
    marginBottom: 20,
  },
  aboutTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111',
    marginTop: 10,
  },
  aboutVersion: {
    fontSize: 14,
    color: '#888',
    marginTop: 4,
  },
  aboutDescription: {
    fontSize: 14,
    color: '#555',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  featuresList: {
    width: '100%',
    marginBottom: 20,
  },
  featuresTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111',
    marginBottom: 12,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  featureText: {
    fontSize: 13,
    color: '#444',
  },
  madeWith: {
    fontSize: 14,
    color: '#888',
    marginBottom: 20,
  },
  closeModalButton: {
    backgroundColor: '#1D9E75',
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 10,
  },
  closeModalText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
