import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import HapticButton from '../components/HapticButton';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Language, languageList } from '../types';
import { setLanguage } from '../services/storage';

interface LanguageScreenProps {
  onLanguageSelect: (lang: Language) => void;
  currentLanguage: Language;
}

export default function LanguageScreen({
  onLanguageSelect,
  currentLanguage,
}: LanguageScreenProps) {
  const handleSelect = async (lang: Language) => {
    await setLanguage(lang);
    onLanguageSelect(lang);
  };

  const renderItem = ({ item }: { item: { code: Language; name: string; flag: string } }) => (
    <HapticButton
      style={[
        styles.languageButton,
        currentLanguage === item.code && styles.languageButtonActive,
      ]}
      onPress={() => handleSelect(item.code)}
    >
      <Text style={styles.flag}>{item.flag}</Text>
      <View style={styles.languageInfo}>
        <Text
          style={[
            styles.languageName,
            currentLanguage === item.code && styles.languageNameActive,
          ]}
        >
          {item.name}
        </Text>
      </View>
      {currentLanguage === item.code && (
        <Ionicons name="checkmark-circle" size={24} color="#1D9E75" />
      )}
    </HapticButton>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🌐 Dil Seçimi / Select Language</Text>
      </View>

      <FlatList
        data={languageList}
        keyExtractor={(item) => item.code}
        contentContainerStyle={styles.list}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    backgroundColor: '#1D9E75',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#fff',
  },
  list: {
    padding: 16,
  },
  languageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
    borderRadius: 16,
    marginBottom: 10,
    backgroundColor: '#F9F9F9',
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  languageButtonActive: {
    backgroundColor: '#E1F5EE',
    borderColor: '#1D9E75',
  },
  flag: {
    fontSize: 32,
    marginRight: 16,
  },
  languageInfo: {
    flex: 1,
  },
  languageName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111',
  },
  languageNameActive: {
    color: '#1D9E75',
  },
});
