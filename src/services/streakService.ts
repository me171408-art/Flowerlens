import AsyncStorage from '@react-native-async-storage/async-storage';

const STREAK_KEY = 'check_streak';
const LAST_CHECK_KEY = 'last_check_date';

function todayStr() { return new Date().toISOString().slice(0, 10); }
function yesterdayStr() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

export async function updateStreak(): Promise<number> {
  const [streak, lastCheck] = await Promise.all([
    AsyncStorage.getItem(STREAK_KEY),
    AsyncStorage.getItem(LAST_CHECK_KEY),
  ]);

  const today = todayStr();
  const currentStreak = parseInt(streak || '0');

  if (lastCheck === today) return currentStreak;

  let newStreak: number;
  if (lastCheck === yesterdayStr()) {
    newStreak = currentStreak + 1;
  } else {
    newStreak = 1;
  }

  await Promise.all([
    AsyncStorage.setItem(STREAK_KEY, String(newStreak)),
    AsyncStorage.setItem(LAST_CHECK_KEY, today),
  ]);

  return newStreak;
}

export async function getStreak(): Promise<number> {
  const val = await AsyncStorage.getItem(STREAK_KEY);
  return parseInt(val || '0');
}
