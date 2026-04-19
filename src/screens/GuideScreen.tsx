import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, FlatList, Image,
  TouchableOpacity, Alert,
} from 'react-native';
import HapticButton from '../components/HapticButton';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SavedPlant } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { subscribeToMyPlants } from '../services/firestoreService';
import { checkAndNotifyPlants } from '../services/notificationService';
import { calcHealthScore, healthColor, healthLabel } from '../services/healthScore';
import { updateStreak, getStreak } from '../services/streakService';

const WATERED_KEY = 'watered_dates';

const L: Record<string, Record<string, string>> = {
  tr: {
    title: 'Bakım Rehberi', empty: 'Henüz bitkiniz yok',
    emptyDesc: 'Tanımla bölümünden bitki ekleyin ve bakım takibini burada görün.',
    waterToday: 'Bugün Sulandı', markWatered: 'Suladım',
    dayAgo: 'gün önce', today: 'Bugün sulandı', notWatered: 'Henüz sulanmadı',
    sunlight: 'Güneş', watering: 'Sulama', type: 'Tür',
    origin: 'Köken', bloom: 'Çiçeklenme', height: 'Boy',
    noCare: 'Bakım bilgisi yok', desc: 'Açıklama',
    wateredConfirm: 'Bu bitkiyi bugün suladınız mı?',
    yes: 'Evet', cancel: 'İptal',
    streak: 'günlük seri', health: 'Sağlık',
    rainTip: 'Bugün yağmur var, sulama gerekmiyor.',
    noRainTip: 'Kuru hava, bitkileri kontrol et.',
  },
  en: {
    title: 'Care Guide', empty: 'No plants yet',
    emptyDesc: 'Add plants from the Identify tab and track their care here.',
    waterToday: 'Watered Today', markWatered: 'Mark Watered',
    dayAgo: 'days ago', today: 'Watered today', notWatered: 'Not watered yet',
    sunlight: 'Sunlight', watering: 'Watering', type: 'Type',
    origin: 'Origin', bloom: 'Bloom', height: 'Height',
    noCare: 'No care info', desc: 'Description',
    wateredConfirm: 'Did you water this plant today?',
    yes: 'Yes', cancel: 'Cancel',
    streak: 'day streak', health: 'Health',
    rainTip: 'Rain today — no need to water outdoor plants.',
    noRainTip: 'Dry weather — check your plants.',
  },
  fr: {
    title: 'Guide d\'Entretien', empty: 'Pas encore de plantes',
    emptyDesc: 'Ajoutez des plantes depuis l\'onglet Identifier.',
    waterToday: 'Arrosé Aujourd\'hui', markWatered: 'Marquer Arrosé',
    dayAgo: 'jours', today: 'Arrosé aujourd\'hui', notWatered: 'Pas encore arrosé',
    sunlight: 'Lumière', watering: 'Arrosage', type: 'Type',
    origin: 'Origine', bloom: 'Floraison', height: 'Hauteur',
    noCare: 'Pas d\'info', desc: 'Description',
    wateredConfirm: 'Avez-vous arrosé cette plante aujourd\'hui?',
    yes: 'Oui', cancel: 'Annuler',
    streak: 'jours consécutifs', health: 'Santé',
    rainTip: 'Pluie aujourd\'hui — pas besoin d\'arroser.',
    noRainTip: 'Temps sec — vérifiez vos plantes.',
  },
  es: {
    title: 'Guía de Cuidado', empty: 'No hay plantas aún',
    emptyDesc: 'Añade plantas desde la pestaña Identificar.',
    waterToday: 'Regado Hoy', markWatered: 'Marcar Regado',
    dayAgo: 'días', today: 'Regado hoy', notWatered: 'No regado aún',
    sunlight: 'Luz', watering: 'Riego', type: 'Tipo',
    origin: 'Origen', bloom: 'Floración', height: 'Altura',
    noCare: 'Sin info', desc: 'Descripción',
    wateredConfirm: '¿Regaste esta planta hoy?',
    yes: 'Sí', cancel: 'Cancelar',
    streak: 'días seguidos', health: 'Salud',
    rainTip: 'Lluvia hoy — no necesitas regar.',
    noRainTip: 'Clima seco — revisa tus plantas.',
  },
  de: {
    title: 'Pflegeleitfaden', empty: 'Noch keine Pflanzen',
    emptyDesc: 'Füge Pflanzen über den Identifizieren-Tab hinzu.',
    waterToday: 'Heute Gegossen', markWatered: 'Als Gegossen Markieren',
    dayAgo: 'Tage', today: 'Heute gegossen', notWatered: 'Noch nicht gegossen',
    sunlight: 'Licht', watering: 'Gießen', type: 'Typ',
    origin: 'Herkunft', bloom: 'Blüte', height: 'Höhe',
    noCare: 'Keine Info', desc: 'Beschreibung',
    wateredConfirm: 'Haben Sie diese Pflanze heute gegossen?',
    yes: 'Ja', cancel: 'Abbrechen',
    streak: 'Tage Streak', health: 'Gesundheit',
    rainTip: 'Regen heute — kein Gießen nötig.',
    noRainTip: 'Trockenes Wetter — Pflanzen prüfen.',
  },
  ru: {
    title: 'Руководство', empty: 'Нет растений',
    emptyDesc: 'Добавьте растения через вкладку Определить.',
    waterToday: 'Полито Сегодня', markWatered: 'Отметить Политым',
    dayAgo: 'дней назад', today: 'Полито сегодня', notWatered: 'Ещё не полито',
    sunlight: 'Свет', watering: 'Полив', type: 'Тип',
    origin: 'Происхождение', bloom: 'Цветение', height: 'Высота',
    noCare: 'Нет информации', desc: 'Описание',
    wateredConfirm: 'Вы полили это растение сегодня?',
    yes: 'Да', cancel: 'Отмена',
    streak: 'дней подряд', health: 'Здоровье',
    rainTip: 'Дождь сегодня — полив не нужен.',
    noRainTip: 'Сухая погода — проверьте растения.',
  },
  ar: {
    title: 'دليل العناية', empty: 'لا توجد نباتات بعد',
    emptyDesc: 'أضف نباتات من تبويب التعرف.',
    waterToday: 'تم الري اليوم', markWatered: 'تحديد كمسقي',
    dayAgo: 'أيام', today: 'تم الري اليوم', notWatered: 'لم يُسقَ بعد',
    sunlight: 'ضوء', watering: 'ري', type: 'نوع',
    origin: 'أصل', bloom: 'إزهار', height: 'ارتفاع',
    noCare: 'لا معلومات', desc: 'وصف',
    wateredConfirm: 'هل سقيت هذا النبات اليوم؟',
    yes: 'نعم', cancel: 'إلغاء',
    streak: 'أيام متتالية', health: 'الصحة',
    rainTip: 'مطر اليوم — لا حاجة للري.',
    noRainTip: 'طقس جاف — تحقق من نباتاتك.',
  },
};

function todayStr() { return new Date().toISOString().slice(0, 10); }

export default function GuideScreen() {
  const { language } = useLanguage();
  const { user } = useAuth();
  const l = L[language] || L.en;

  const [plants, setPlants] = useState<SavedPlant[]>([]);
  const [watered, setWatered] = useState<Record<string, string>>({});
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    if (!user) return;
    const unsub = subscribeToMyPlants(user.uid, setPlants);
    return unsub;
  }, [user]);

  useEffect(() => {
    AsyncStorage.getItem(WATERED_KEY).then((val) => {
      if (val) setWatered(JSON.parse(val));
    });
    updateStreak().then(setStreak);
  }, []);

  useEffect(() => {
    if (plants.length > 0) {
      checkAndNotifyPlants(plants, watered, language);
    }
  }, [plants, watered]);

  const markWatered = async (plant: SavedPlant) => {
    Alert.alert(plant.name, l.wateredConfirm, [
      { text: l.cancel, style: 'cancel' },
      {
        text: l.yes,
        onPress: async () => {
          const updated = { ...watered, [plant.id]: new Date().toISOString() };
          setWatered(updated);
          await AsyncStorage.setItem(WATERED_KEY, JSON.stringify(updated));
        },
      },
    ]);
  };

  const getWaterStatus = (plantId: string) => {
    const last = watered[plantId];
    if (!last) return { label: l.notWatered, color: '#888', days: -1 };
    const diff = Math.floor((Date.now() - new Date(last).getTime()) / 86400000);
    if (diff === 0) return { label: l.today, color: '#1D9E75', days: 0 };
    return { label: `${diff} ${l.dayAgo}`, color: diff > 3 ? '#E24B4A' : '#BA7517', days: diff };
  };

  const renderHeader = () => (
    <View style={styles.headerCards}>
      <View style={styles.infoCard}>
        <Ionicons name="flame" size={22} color="#E0600A" />
        <Text style={styles.infoValue}>{streak}</Text>
        <Text style={styles.infoLabel}>{l.streak}</Text>
      </View>
    </View>
  );

  const renderPlant = ({ item }: { item: SavedPlant }) => {
    const status = getWaterStatus(item.id);
    const score = calcHealthScore(watered[item.id]);
    const color = healthColor(score);
    const hLabel = healthLabel(score, language);
    const careItems = [
      { icon: 'water-outline', label: l.watering, value: item.care?.watering },
      { icon: 'sunny-outline', label: l.sunlight, value: item.care?.sunlight },
      { icon: 'leaf-outline', label: l.type, value: item.care?.type },
      { icon: 'globe-outline', label: l.origin, value: item.care?.origin },
      { icon: 'calendar-outline', label: l.bloom, value: item.care?.bloom },
      { icon: 'resize-outline', label: l.height, value: item.care?.height },
    ].filter(c => c.value);

    return (
      <View style={styles.card}>
        <View style={styles.cardTop}>
          {item.imageUri ? (
            <Image source={{ uri: item.imageUri }} style={styles.plantImg} />
          ) : (
            <View style={[styles.plantImg, styles.plantImgPlaceholder]}>
              <Ionicons name="leaf-outline" size={24} color="#1D9E75" />
            </View>
          )}
          <View style={styles.cardInfo}>
            <Text style={styles.plantName} numberOfLines={1}>{item.name}</Text>
            <Text style={styles.scientificName} numberOfLines={1}>{item.scientificName}</Text>
            <View style={[styles.statusBadge, { backgroundColor: status.color + '18' }]}>
              <Ionicons name="water" size={12} color={status.color} />
              <Text style={[styles.statusText, { color: status.color }]}>{status.label}</Text>
            </View>
          </View>
          <HapticButton
            style={[styles.waterBtn, status.days === 0 && styles.waterBtnDone]}
            onPress={() => markWatered(item)}
            disabled={status.days === 0}
          >
            <Ionicons name="water" size={18} color={status.days === 0 ? '#1D9E75' : '#fff'} />
          </HapticButton>
        </View>

        {/* Health bar */}
        <View style={styles.healthRow}>
          <Text style={styles.healthLabel}>{l.health}</Text>
          <View style={styles.healthBarBg}>
            <View style={[styles.healthBarFill, { width: `${score}%` as any, backgroundColor: color }]} />
          </View>
          <Text style={[styles.healthScore, { color }]}>{score}</Text>
          <View style={[styles.healthBadge, { backgroundColor: color + '18' }]}>
            <Text style={[styles.healthBadgeText, { color }]}>{hLabel}</Text>
          </View>
        </View>

        {item.description ? (
          <Text style={styles.desc} numberOfLines={3}>{item.description}</Text>
        ) : null}

        {careItems.length > 0 && (
          <View style={styles.careRow}>
            {careItems.map((c) => (
              <View key={c.label} style={styles.careChip}>
                <Ionicons name={c.icon as any} size={12} color="#1D9E75" />
                <Text style={styles.careChipText}>{c.value}</Text>
              </View>
            ))}
          </View>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{l.title}</Text>
        <View style={styles.countBadge}>
          <Text style={styles.countText}>{plants.length}</Text>
        </View>
      </View>

      {plants.length === 0 ? (
        <>
          {renderHeader()}
          <View style={styles.empty}>
            <View style={styles.emptyIcon}>
              <Ionicons name="leaf-outline" size={48} color="#1D9E75" />
            </View>
            <Text style={styles.emptyTitle}>{l.empty}</Text>
            <Text style={styles.emptyDesc}>{l.emptyDesc}</Text>
          </View>
        </>
      ) : (
        <FlatList
          data={plants}
          keyExtractor={(p) => p.id}
          renderItem={renderPlant}
          ListHeaderComponent={renderHeader}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F7F7' },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingVertical: 14,
    borderBottomWidth: 0.5, borderBottomColor: '#E5E5E5', backgroundColor: '#fff',
  },
  headerTitle: { fontSize: 18, fontWeight: '600', color: '#111' },
  countBadge: { backgroundColor: '#E1F5EE', borderRadius: 12, paddingHorizontal: 10, paddingVertical: 3 },
  countText: { fontSize: 13, fontWeight: '600', color: '#1D9E75' },

  headerCards: { flexDirection: 'row', gap: 10, padding: 16, paddingBottom: 4 },
  infoCard: {
    flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: '#fff', borderRadius: 14, borderWidth: 0.5,
    borderColor: '#E5E5E5', padding: 12,
  },
  infoValue: { fontSize: 14, fontWeight: '700', color: '#111' },
  infoLabel: { fontSize: 11, color: '#888', marginTop: 1, flexShrink: 1 },

  list: { padding: 16, paddingBottom: 40, gap: 12 },

  card: { backgroundColor: '#fff', borderRadius: 16, borderWidth: 0.5, borderColor: '#E5E5E5', padding: 14 },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 },
  plantImg: { width: 60, height: 60, borderRadius: 12 },
  plantImgPlaceholder: { backgroundColor: '#E1F5EE', alignItems: 'center', justifyContent: 'center' },
  cardInfo: { flex: 1 },
  plantName: { fontSize: 15, fontWeight: '700', color: '#111' },
  scientificName: { fontSize: 12, color: '#888', fontStyle: 'italic', marginTop: 1 },
  statusBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    borderRadius: 20, paddingHorizontal: 8, paddingVertical: 3, marginTop: 5, alignSelf: 'flex-start',
  },
  statusText: { fontSize: 11, fontWeight: '600' },
  waterBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#1D9E75', alignItems: 'center', justifyContent: 'center' },
  waterBtnDone: { backgroundColor: '#E1F5EE' },

  healthRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  healthLabel: { fontSize: 11, color: '#888', width: 40 },
  healthBarBg: { flex: 1, height: 6, backgroundColor: '#F0F0F0', borderRadius: 3, overflow: 'hidden' },
  healthBarFill: { height: 6, borderRadius: 3 },
  healthScore: { fontSize: 12, fontWeight: '700', width: 24, textAlign: 'right' },
  healthBadge: { borderRadius: 10, paddingHorizontal: 6, paddingVertical: 2 },
  healthBadgeText: { fontSize: 10, fontWeight: '600' },

  desc: { fontSize: 12, color: '#666', lineHeight: 18, marginBottom: 10 },
  careRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  careChip: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: '#F0FBF7', borderRadius: 20,
    paddingHorizontal: 8, paddingVertical: 4,
    borderWidth: 0.5, borderColor: '#C5E8D8',
  },
  careChipText: { fontSize: 11, color: '#0F6E56', fontWeight: '500' },

  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
  emptyIcon: { width: 96, height: 96, borderRadius: 48, backgroundColor: '#E1F5EE', alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: '#111', marginBottom: 8 },
  emptyDesc: { fontSize: 14, color: '#888', textAlign: 'center', lineHeight: 20 },
});
