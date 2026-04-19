import AsyncStorage from '@react-native-async-storage/async-storage';
import { SavedPlant, FlowerResult } from '../types';

const PLANTS_KEY = 'saved_plants';
const ONBOARDING_KEY = 'onboarding_completed';
const LANGUAGE_KEY = 'app_language';

export async function getSavedPlants(): Promise<SavedPlant[]> {
  try {
    const json = await AsyncStorage.getItem(PLANTS_KEY);
    return json ? JSON.parse(json) : [];
  } catch {
    return [];
  }
}

export async function savePlant(
  flower: FlowerResult,
  imageUri: string,
  nickname?: string
): Promise<SavedPlant> {
  const plants = await getSavedPlants();
  const newPlant: SavedPlant = {
    ...flower,
    id: Date.now().toString(),
    savedAt: new Date().toISOString(),
    imageUri,
    nickname,
  };
  plants.unshift(newPlant);
  await AsyncStorage.setItem(PLANTS_KEY, JSON.stringify(plants));
  return newPlant;
}

export async function deletePlant(id: string): Promise<void> {
  const plants = await getSavedPlants();
  const updated = plants.filter((p) => p.id !== id);
  await AsyncStorage.setItem(PLANTS_KEY, JSON.stringify(updated));
}

// Onboarding
export async function hasCompletedOnboarding(): Promise<boolean> {
  try {
    const value = await AsyncStorage.getItem(ONBOARDING_KEY);
    return value === 'true';
  } catch {
    return false;
  }
}

export async function setOnboardingCompleted(): Promise<void> {
  await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
}

// User profile
export async function saveUserProfile(data: { age?: string; gender?: string }): Promise<void> {
  if (data.age) await AsyncStorage.setItem('user_age', data.age);
  if (data.gender) await AsyncStorage.setItem('user_gender', data.gender);
}

// Language
export async function getLanguage(): Promise<'tr' | 'en' | 'fr' | 'es' | 'de' | 'ru' | 'ar'> {
  try {
    const value = await AsyncStorage.getItem(LANGUAGE_KEY);
    const validLanguages = ['tr', 'en', 'fr', 'es', 'de', 'ru', 'ar'];
    return validLanguages.includes(value || '') ? (value as any) : 'tr';
  } catch {
    return 'tr';
  }
}

export async function setLanguage(lang: 'tr' | 'en' | 'fr' | 'es' | 'de' | 'ru' | 'ar'): Promise<void> {
  await AsyncStorage.setItem(LANGUAGE_KEY, lang);
}
