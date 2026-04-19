import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SavedPlant } from '../types';

const NOTIF_KEY = 'last_notified';
const NOTIF_ENABLED_KEY = 'notifications_enabled';
const WATER_THRESHOLD_DAYS = 3;

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function requestNotificationPermission(): Promise<boolean> {
  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === 'granted') return true;
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

export async function checkNotificationPermission(): Promise<boolean> {
  const { status } = await Notifications.getPermissionsAsync();
  return status === 'granted';
}

const WATER_MESSAGES: Record<string, { title: string; body: (name: string, days: number) => string }> = {
  tr: { title: '🌿 Sulama Zamanı!', body: (n, d) => `${n}, ${d} gündür sulanmadı. Biraz su verir misin?` },
  en: { title: '🌿 Time to Water!', body: (n, d) => `${n} hasn't been watered in ${d} days. Give it some water!` },
  fr: { title: '🌿 Arrosage!', body: (n, d) => `${n} n'a pas été arrosé depuis ${d} jours.` },
  es: { title: '🌿 ¡Hora de Regar!', body: (n, d) => `${n} no ha sido regado en ${d} días.` },
  de: { title: '🌿 Gießen!', body: (n, d) => `${n} wurde seit ${d} Tagen nicht gegossen.` },
  ru: { title: '🌿 Полив!', body: (n, d) => `${n} не поливали ${d} дней.` },
  ar: { title: '🌿 وقت الري!', body: (n, d) => `${n} لم يُسقَ منذ ${d} أيام.` },
};

export async function checkAndNotifyPlants(
  plants: SavedPlant[],
  wateredDates: Record<string, string>,
  lang: string
): Promise<void> {
  const [hasPermission, enabledSetting] = await Promise.all([
    checkNotificationPermission(),
    AsyncStorage.getItem(NOTIF_ENABLED_KEY),
  ]);
  if (!hasPermission || enabledSetting === 'false') return;

  const lastNotified: Record<string, string> = JSON.parse(
    (await AsyncStorage.getItem(NOTIF_KEY)) || '{}'
  );

  const today = new Date().toISOString().slice(0, 10);
  const msg = WATER_MESSAGES[lang] || WATER_MESSAGES.en;
  const updated = { ...lastNotified };
  let sent = false;

  for (const plant of plants) {
    // Skip if already notified today
    if (lastNotified[plant.id] === today) continue;

    const lastWatered = wateredDates[plant.id];
    let days = -1;

    if (lastWatered) {
      days = Math.floor((Date.now() - new Date(lastWatered).getTime()) / 86400000);
    }

    if (days >= WATER_THRESHOLD_DAYS || days === -1) {
      const displayDays = days === -1 ? WATER_THRESHOLD_DAYS : days;
      await Notifications.scheduleNotificationAsync({
        content: {
          title: msg.title,
          body: msg.body(plant.name, displayDays),
          data: { plantId: plant.id },
        },
        trigger: null,
      });
      updated[plant.id] = today;
      sent = true;
    }
  }

  if (sent) {
    await AsyncStorage.setItem(NOTIF_KEY, JSON.stringify(updated));
  }
}
