import MobileAds, {
  InterstitialAd,
  RewardedAd,
  AdEventType,
  RewardedAdEventType,
  TestIds,
} from 'react-native-google-mobile-ads';

// Test ID'leri kullanıyoruz — yayına alırken gerçek ID ile değiştirin
export const BANNER_AD_UNIT = TestIds.ADAPTIVE_BANNER;
export const INTERSTITIAL_AD_UNIT = TestIds.INTERSTITIAL;
export const REWARDED_AD_UNIT = TestIds.REWARDED;

export async function initializeAds() {
  await MobileAds().initialize();
}

export function loadAndShowInterstitial(): Promise<void> {
  return new Promise((resolve) => {
    const ad = InterstitialAd.createForAdRequest(INTERSTITIAL_AD_UNIT, {
      requestNonPersonalizedAdsOnly: true,
    });

    const unsubLoad = ad.addAdEventListener(AdEventType.LOADED, () => {
      unsubLoad();
      ad.show();
    });

    ad.addAdEventListener(AdEventType.CLOSED, () => resolve());
    ad.addAdEventListener(AdEventType.ERROR, () => resolve());

    ad.load();
  });
}

export function loadAndShowRewarded(): Promise<boolean> {
  return new Promise((resolve) => {
    const ad = RewardedAd.createForAdRequest(REWARDED_AD_UNIT, {
      requestNonPersonalizedAdsOnly: true,
    });

    let rewarded = false;

    ad.addAdEventListener(RewardedAdEventType.LOADED, () => ad.show());
    ad.addAdEventListener(RewardedAdEventType.EARNED_REWARD, () => { rewarded = true; });
    ad.addAdEventListener(AdEventType.CLOSED, () => resolve(rewarded));
    ad.addAdEventListener(AdEventType.ERROR, () => resolve(false));

    ad.load();
  });
}
