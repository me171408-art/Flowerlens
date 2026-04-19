import React, { useState, useEffect, useMemo } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import SplashScreen from './src/screens/SplashScreen';
import IdentifyScreen from './src/screens/IdentifyScreen';
import MyPlantsScreen from './src/screens/MyPlantsScreen';
import FeedScreen from './src/screens/FeedScreen';
import GuideScreen from './src/screens/GuideScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import OnboardingScreen from './src/screens/OnboardingScreen';
import LoginScreen from './src/screens/LoginScreen';
import { LanguageContext } from './src/context/LanguageContext';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { PremiumProvider } from './src/context/PremiumContext';
import { Language, translations } from './src/types';
import {
  hasCompletedOnboarding,
  setOnboardingCompleted,
  getLanguage,
  setLanguage as persistLanguage,
} from './src/services/storage';

const Tab = createBottomTabNavigator();

function MainApp({ language, handleSetLanguage }: { language: Language; handleSetLanguage: (l: Language) => void }) {
  const t = translations[language];
  const langContext = useMemo(
    () => ({ language, setLanguage: handleSetLanguage, t }),
    [language]
  );

  return (
    <LanguageContext.Provider value={langContext}>
      <NavigationContainer>
        <StatusBar style="dark" />
        <Tab.Navigator
          screenOptions={({ route }) => ({
            headerShown: false,
            tabBarActiveTintColor: '#1D9E75',
            tabBarInactiveTintColor: '#888',
            tabBarStyle: {
              borderTopColor: '#E5E5E5',
              borderTopWidth: 0.5,
              paddingBottom: 8,
              paddingTop: 6,
              height: 60,
            },
            tabBarLabelStyle: { fontSize: 11, fontWeight: '500' },
            tabBarIcon: ({ focused, color }) => {
              const icons: Record<string, string> = {
                Identify: focused ? 'search' : 'search-outline',
                'My Plants': focused ? 'leaf' : 'leaf-outline',
                Feed: focused ? 'newspaper' : 'newspaper-outline',
                Guide: focused ? 'book' : 'book-outline',
                Settings: focused ? 'settings' : 'settings-outline',
              };
              return <Ionicons name={icons[route.name] as any} size={22} color={color} />;
            },
          })}
        >
          <Tab.Screen name="Identify" component={IdentifyScreen} options={{ tabBarLabel: t.tabs.identify }} />
          <Tab.Screen name="My Plants" component={MyPlantsScreen} options={{ tabBarLabel: t.tabs.myPlants }} />
          <Tab.Screen name="Feed" component={FeedScreen} options={{ tabBarLabel: t.tabs.feed }} />
          <Tab.Screen name="Guide" component={GuideScreen} options={{ tabBarLabel: t.tabs.guide }} />
          <Tab.Screen name="Settings" component={SettingsScreen} options={{ tabBarLabel: t.tabs.settings }} />
        </Tab.Navigator>
      </NavigationContainer>
    </LanguageContext.Provider>
  );
}

function AppContent() {
  const { user, authLoading } = useAuth();
  const [appLoading, setAppLoading] = useState(true);
  const [splashDone, setSplashDone] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [language, setLanguage] = useState<Language>('tr');

  useEffect(() => {
    // Minimum splash display time
    const splashTimer = setTimeout(() => setSplashDone(true), 2500);
    async function init() {
      const [onboardingDone, savedLang] = await Promise.all([
        hasCompletedOnboarding(),
        getLanguage(),
      ]);
      setShowOnboarding(!onboardingDone);
      setLanguage(savedLang);
      setAppLoading(false);
    }
    init();
    return () => clearTimeout(splashTimer);
  }, []);

  useEffect(() => {
    if (!user) {
      hasCompletedOnboarding().then(done => setShowOnboarding(!done));
    }
  }, [user]);

  const handleSetLanguage = async (lang: Language) => {
    await persistLanguage(lang);
    setLanguage(lang);
  };

  if (appLoading || authLoading || !splashDone) {
    return <SplashScreen />;
  }

  if (showOnboarding) {
    return (
      <OnboardingScreen
        onComplete={async () => {
          await setOnboardingCompleted();
          setShowOnboarding(false);
        }}
        onLanguageChange={handleSetLanguage}
        initialLanguage={language}
      />
    );
  }

  if (!user) {
    return <LoginScreen />;
  }

  return <MainApp language={language} handleSetLanguage={handleSetLanguage} />;
}

export default function App() {
  return (
    <AuthProvider>
      <PremiumProvider>
        <AppContent />
      </PremiumProvider>
    </AuthProvider>
  );
}
