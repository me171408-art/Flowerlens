import { createContext, useContext } from 'react';
import { Language, translations } from '../types';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: typeof translations['tr'];
}

export const LanguageContext = createContext<LanguageContextType>({
  language: 'tr',
  setLanguage: () => {},
  t: translations['tr'],
});

export const useLanguage = () => useContext(LanguageContext);
