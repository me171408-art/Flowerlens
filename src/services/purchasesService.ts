import Purchases, { LOG_LEVEL, CustomerInfo } from 'react-native-purchases';

// RevenueCat Console'dan alın: app.revenuecat.com → boş bırakılırsa premium devre dışı
const REVENUECAT_API_KEY = 'test_BzHfWnppGeaaMwHOElUvlVWOXPY';

export const PREMIUM_ENTITLEMENT = 'premium';
export const MONTHLY_PRODUCT_ID = 'flowerlens_premium_monthly';

export const isConfigured = () => REVENUECAT_API_KEY.length > 0;

export function initializePurchases(userId?: string) {
  if (!isConfigured()) return;
  Purchases.setLogLevel(LOG_LEVEL.ERROR);
  Purchases.configure({ apiKey: REVENUECAT_API_KEY });
  if (userId) Purchases.logIn(userId);
}

export async function getCustomerInfo(): Promise<CustomerInfo | null> {
  if (!isConfigured()) return null;
  return Purchases.getCustomerInfo();
}

export async function isPremium(): Promise<boolean> {
  if (!isConfigured()) return false;
  try {
    const info = await getCustomerInfo();
    return info?.entitlements.active[PREMIUM_ENTITLEMENT] !== undefined;
  } catch {
    return false;
  }
}

export async function purchasePremium(): Promise<boolean> {
  if (!isConfigured()) throw new Error('RevenueCat API key girilmemiş.');
  try {
    const offerings = await Purchases.getOfferings();
    const pkg = offerings.current?.monthly;
    if (!pkg) throw new Error('Paket bulunamadı.');
    const { customerInfo } = await Purchases.purchasePackage(pkg);
    return customerInfo.entitlements.active[PREMIUM_ENTITLEMENT] !== undefined;
  } catch (err: any) {
    if (!err.userCancelled) throw err;
    return false;
  }
}

export async function restorePurchases(): Promise<boolean> {
  if (!isConfigured()) throw new Error('RevenueCat API key girilmemiş.');
  const info = await Purchases.restorePurchases();
  return info.entitlements.active[PREMIUM_ENTITLEMENT] !== undefined;
}
