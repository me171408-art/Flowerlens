import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { isPremium, initializePurchases } from '../services/purchasesService';
import { useAuth } from './AuthContext';

const FREE_DAILY_LIMIT = 3;
const SCAN_KEY = 'scan_count';
const SCAN_DATE_KEY = 'scan_date';

interface PremiumContextType {
  premium: boolean;
  scansLeft: number;
  totalScansToday: number;
  canScan: () => boolean;
  useScan: () => Promise<void>;
  addBonusScans: (n: number) => Promise<void>;
  refreshPremium: () => Promise<void>;
}

const PremiumContext = createContext<PremiumContextType>({
  premium: false, scansLeft: FREE_DAILY_LIMIT, totalScansToday: 0,
  canScan: () => true, useScan: async () => {}, addBonusScans: async () => {}, refreshPremium: async () => {},
});

function todayStr() { return new Date().toISOString().slice(0, 10); }

export function PremiumProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [premium, setPremium] = useState(false);
  const [scansToday, setScansToday] = useState(0);
  const [bonusScans, setBonusScans] = useState(0);

  useEffect(() => {
    if (user) initializePurchases(user.uid);
    loadState();
  }, [user]);

  const loadState = async () => {
    const [savedDate, savedCount, savedBonus] = await Promise.all([
      AsyncStorage.getItem(SCAN_DATE_KEY),
      AsyncStorage.getItem(SCAN_KEY),
      AsyncStorage.getItem('bonus_scans'),
    ]);

    if (savedDate !== todayStr()) {
      await AsyncStorage.multiSet([[SCAN_DATE_KEY, todayStr()], [SCAN_KEY, '0'], ['bonus_scans', '0']]);
      setScansToday(0);
      setBonusScans(0);
    } else {
      setScansToday(parseInt(savedCount || '0'));
      setBonusScans(parseInt(savedBonus || '0'));
    }

    const premiumStatus = await isPremium();
    setPremium(premiumStatus);
  };

  const refreshPremium = async () => {
    const premiumStatus = await isPremium();
    setPremium(premiumStatus);
  };

  const scansLeft = premium
    ? Infinity
    : Math.max(0, FREE_DAILY_LIMIT + bonusScans - scansToday);

  const canScan = () => premium || scansLeft > 0;

  const useScan = async () => {
    if (premium) return;
    const next = scansToday + 1;
    setScansToday(next);
    await AsyncStorage.setItem(SCAN_KEY, String(next));
  };

  const addBonusScans = async (n: number) => {
    const next = bonusScans + n;
    setBonusScans(next);
    await AsyncStorage.setItem('bonus_scans', String(next));
  };

  return (
    <PremiumContext.Provider value={{ premium, scansLeft, totalScansToday: scansToday, canScan, useScan, addBonusScans, refreshPremium }}>
      {children}
    </PremiumContext.Provider>
  );
}

export const usePremium = () => useContext(PremiumContext);
