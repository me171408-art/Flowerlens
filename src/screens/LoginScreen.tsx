import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ActivityIndicator, Alert, Dimensions,
} from 'react-native';
import HapticButton from '../components/HapticButton';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GoogleSignin, statusCodes } from '@react-native-google-signin/google-signin';
import { GoogleAuthProvider, signInWithCredential } from 'firebase/auth';
import { Ionicons } from '@expo/vector-icons';
import { auth, GOOGLE_WEB_CLIENT_ID } from '../services/firebase';
import { signInWithFacebook } from '../services/socialAuth';

GoogleSignin.configure({ webClientId: GOOGLE_WEB_CLIENT_ID });

const { width } = Dimensions.get('window');

export default function LoginScreen() {
  const [loading, setLoading] = useState<'google' | 'facebook' | null>(null);

  const handleGoogleSignIn = async () => {
    setLoading('google');
    try {
      await GoogleSignin.hasPlayServices();
      const userInfo = await GoogleSignin.signIn();
      const idToken = userInfo.data?.idToken;
      if (!idToken) throw new Error('Token alınamadı.');
      const credential = GoogleAuthProvider.credential(idToken);
      await signInWithCredential(auth, credential);
    } catch (err: any) {
      if (err.code !== statusCodes.SIGN_IN_CANCELLED) {
        Alert.alert('Giriş Hatası', err.message || 'Tekrar deneyin.');
      }
    } finally {
      setLoading(null);
    }
  };

  const handleFacebookSignIn = async () => {
    setLoading('facebook');
    try {
      await signInWithFacebook();
    } catch (err: any) {
      Alert.alert('Giriş Hatası', err.message || 'Tekrar deneyin.');
    } finally {
      setLoading(null);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.top}>
        <View style={styles.iconCircle}>
          <Ionicons name="flower" size={52} color="#1D9E75" />
        </View>
        <Text style={styles.appName}>FlowerLens</Text>
        <Text style={styles.tagline}>Bitkilerinizi tanıyın, koleksiyonunuzu keşfedin</Text>
      </View>

      <View style={styles.features}>
        {[
          { icon: 'camera-outline', text: 'Anında bitki tanımlama' },
          { icon: 'people-outline', text: 'Toplulukla paylaşın' },
          { icon: 'leaf-outline', text: 'Bakım bilgilerini öğrenin' },
        ].map((f) => (
          <View key={f.text} style={styles.featureRow}>
            <View style={styles.featureIcon}>
              <Ionicons name={f.icon as any} size={20} color="#1D9E75" />
            </View>
            <Text style={styles.featureText}>{f.text}</Text>
          </View>
        ))}
      </View>

      <View style={styles.bottom}>
        {/* Google */}
        <HapticButton
          style={[styles.socialBtn, !!loading && styles.socialBtnDisabled]}
          onPress={handleGoogleSignIn}
          disabled={!!loading}
          activeOpacity={0.85}
        >
          {loading === 'google' ? <ActivityIndicator color="#444" size="small" /> : (
            <>
              <View style={styles.googleLogo}><Text style={styles.googleG}>G</Text></View>
              <Text style={styles.socialBtnText}>Google ile Giriş Yap</Text>
            </>
          )}
        </HapticButton>

        {/* Facebook */}
        <HapticButton
          style={[styles.socialBtn, styles.fbBtn]}
          onPress={() => Alert.alert('Facebook', 'Facebook girişi yakında eklenecek.')}
          activeOpacity={0.85}
        >
          <View style={styles.fbLogo}><Text style={styles.fbF}>f</Text></View>
          <Text style={[styles.socialBtnText, { color: '#fff' }]}>Facebook ile Giriş Yap</Text>
          <View style={styles.soonBadge}><Text style={styles.soonText}>Yakında</Text></View>
        </HapticButton>

        {/* Twitter/X */}
        <HapticButton
          style={[styles.socialBtn, styles.xBtn]}
          onPress={() => Alert.alert('X (Twitter)', 'X girişi yakında eklenecek.')}
          activeOpacity={0.85}
        >
          <Text style={styles.xLogo}>𝕏</Text>
          <Text style={[styles.socialBtnText, { color: '#fff' }]}>X ile Giriş Yap</Text>
          <View style={styles.soonBadge}><Text style={styles.soonText}>Yakında</Text></View>
        </HapticButton>

        <Text style={styles.terms}>Giriş yaparak Gizlilik Politikamızı kabul etmiş olursunuz.</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', justifyContent: 'space-between', paddingHorizontal: 28 },
  top: { alignItems: 'center', marginTop: 60 },
  iconCircle: {
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: '#E1F5EE', alignItems: 'center', justifyContent: 'center', marginBottom: 20,
  },
  appName: { fontSize: 32, fontWeight: '800', color: '#111', letterSpacing: -0.5 },
  tagline: { fontSize: 15, color: '#666', textAlign: 'center', marginTop: 8, lineHeight: 22 },

  features: { gap: 16, marginVertical: 20 },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  featureIcon: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: '#E1F5EE', alignItems: 'center', justifyContent: 'center',
  },
  featureText: { fontSize: 15, color: '#333', fontWeight: '500' },

  bottom: { marginBottom: 32, alignItems: 'center', gap: 10, width: '100%' },
  socialBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#fff', borderRadius: 14, paddingVertical: 14,
    paddingHorizontal: 24, gap: 12, width: '100%',
    borderWidth: 1, borderColor: '#E0E0E0',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 6, elevation: 2,
  },
  socialBtnDisabled: { opacity: 0.5 },
  socialBtnText: { fontSize: 15, fontWeight: '600', color: '#333', flex: 1, textAlign: 'center' },
  googleLogo: {
    width: 24, height: 24, borderRadius: 12,
    backgroundColor: '#4285F4', alignItems: 'center', justifyContent: 'center',
  },
  googleG: { color: '#fff', fontSize: 14, fontWeight: '800' },
  fbBtn: { backgroundColor: '#1877F2', borderColor: '#1877F2' },
  fbLogo: {
    width: 24, height: 24, borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center',
  },
  fbF: { color: '#fff', fontSize: 16, fontWeight: '900' },
  xBtn: { backgroundColor: '#000', borderColor: '#000' },
  xLogo: { fontSize: 18, color: '#fff', fontWeight: '800', width: 24, textAlign: 'center' },
  soonBadge: { backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 8, paddingHorizontal: 6, paddingVertical: 2 },
  soonText: { fontSize: 10, color: '#fff', fontWeight: '600' },
  terms: { fontSize: 11, color: '#AAA', textAlign: 'center', marginTop: 4, lineHeight: 16 },
});
