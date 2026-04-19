import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ActivityIndicator, Alert, Modal, ScrollView,
} from 'react-native';
import HapticButton from '../components/HapticButton';
import { Ionicons } from '@expo/vector-icons';
import { purchasePremium, restorePurchases } from '../services/purchasesService';
import { usePremium } from '../context/PremiumContext';
import { useLanguage } from '../context/LanguageContext';

interface Props {
  visible: boolean;
  onClose: () => void;
}

const FEATURES = [
  { icon: 'infinite-outline', tr: 'Sınırsız bitki tanımlama', en: 'Unlimited plant identification' },
  { icon: 'ban-outline', tr: 'Reklamsız deneyim', en: 'Ad-free experience' },
  { icon: 'notifications-outline', tr: 'Bakım hatırlatıcıları', en: 'Care reminders' },
  { icon: 'cloud-upload-outline', tr: 'Koleksiyon yedekleme', en: 'Collection backup' },
  { icon: 'people-outline', tr: 'Topluluk önceliği', en: 'Community priority' },
];

export default function PaywallScreen({ visible, onClose }: Props) {
  const { refreshPremium } = usePremium();
  const { language } = useLanguage();
  const [loading, setLoading] = useState<'buy' | 'restore' | null>(null);
  const tr = language === 'tr';

  const handlePurchase = async () => {
    setLoading('buy');
    try {
      const success = await purchasePremium();
      if (success) {
        await refreshPremium();
        Alert.alert(
          tr ? 'Hoş Geldiniz!' : 'Welcome!',
          tr ? 'Premium üyeliğiniz aktif!' : 'Premium membership activated!',
          [{ text: 'OK', onPress: onClose }]
        );
      }
    } catch (err: any) {
      Alert.alert(tr ? 'Hata' : 'Error', err.message);
    } finally {
      setLoading(null);
    }
  };

  const handleRestore = async () => {
    setLoading('restore');
    try {
      const success = await restorePurchases();
      if (success) {
        await refreshPremium();
        Alert.alert(tr ? 'Başarılı' : 'Success', tr ? 'Satın alımlar geri yüklendi.' : 'Purchases restored.');
        onClose();
      } else {
        Alert.alert(tr ? 'Bulunamadı' : 'Not Found', tr ? 'Geri yüklenecek satın alım yok.' : 'No purchases to restore.');
      }
    } catch (err: any) {
      Alert.alert(tr ? 'Hata' : 'Error', err.message);
    } finally {
      setLoading(null);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <HapticButton style={styles.closeBtn} onPress={onClose}>
          <Ionicons name="close" size={24} color="#888" />
        </HapticButton>

        <View style={styles.hero}>
          <View style={styles.heroIcon}>
            <Ionicons name="star" size={40} color="#BA7517" />
          </View>
          <Text style={styles.heroTitle}>FlowerLens Premium</Text>
          <Text style={styles.heroDesc}>
            {tr ? 'Tüm özelliklere sınırsız erişin.' : 'Unlock all features, no limits.'}
          </Text>
        </View>

        <View style={styles.featureList}>
          {FEATURES.map((f) => (
            <View key={f.icon} style={styles.featureRow}>
              <View style={styles.featureIconBox}>
                <Ionicons name={f.icon as any} size={18} color="#BA7517" />
              </View>
              <Text style={styles.featureText}>{tr ? f.tr : f.en}</Text>
            </View>
          ))}
        </View>

        <View style={styles.priceBox}>
          <Text style={styles.price}>$2.99</Text>
          <Text style={styles.pricePer}>{tr ? '/ ay' : '/ month'}</Text>
        </View>

        <HapticButton
          style={[styles.buyBtn, loading && styles.buyBtnDisabled]}
          onPress={handlePurchase}
          disabled={!!loading}
        >
          {loading === 'buy'
            ? <ActivityIndicator color="#fff" />
            : <Text style={styles.buyBtnText}>{tr ? 'Premium\'a Geç' : 'Go Premium'}</Text>
          }
        </HapticButton>

        <HapticButton style={styles.restoreBtn} onPress={handleRestore} disabled={!!loading}>
          {loading === 'restore'
            ? <ActivityIndicator color="#888" size="small" />
            : <Text style={styles.restoreText}>{tr ? 'Satın alımları geri yükle' : 'Restore purchases'}</Text>
          }
        </HapticButton>

        <Text style={styles.legal}>
          {tr
            ? 'Abonelik iTunes hesabınızdan ücretlendirilir. Her dönem başında otomatik yenilenir.'
            : 'Subscription is charged to your account. Auto-renews each period.'}
        </Text>
      </ScrollView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  content: { padding: 24, paddingBottom: 48 },
  closeBtn: { alignSelf: 'flex-end', padding: 4, marginBottom: 8 },

  hero: { alignItems: 'center', marginBottom: 32 },
  heroIcon: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: '#FFF3CD', alignItems: 'center', justifyContent: 'center', marginBottom: 16,
  },
  heroTitle: { fontSize: 26, fontWeight: '800', color: '#111', marginBottom: 8 },
  heroDesc: { fontSize: 15, color: '#666', textAlign: 'center' },

  featureList: { gap: 14, marginBottom: 32 },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  featureIconBox: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: '#FFF3CD', alignItems: 'center', justifyContent: 'center',
  },
  featureText: { fontSize: 15, color: '#333', fontWeight: '500' },

  priceBox: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'center', marginBottom: 20, gap: 4 },
  price: { fontSize: 42, fontWeight: '800', color: '#111' },
  pricePer: { fontSize: 16, color: '#888' },

  buyBtn: {
    backgroundColor: '#BA7517', borderRadius: 16, paddingVertical: 16,
    alignItems: 'center', marginBottom: 12,
  },
  buyBtnDisabled: { opacity: 0.6 },
  buyBtnText: { color: '#fff', fontSize: 17, fontWeight: '700' },

  restoreBtn: { alignItems: 'center', paddingVertical: 10, marginBottom: 16 },
  restoreText: { fontSize: 13, color: '#888' },
  legal: { fontSize: 11, color: '#BBB', textAlign: 'center', lineHeight: 16 },
});
