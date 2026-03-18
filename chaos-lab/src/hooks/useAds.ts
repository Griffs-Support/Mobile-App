import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BannerAd,
  BannerAdSize,
  InterstitialAd,
  RewardedAd,
  AdEventType,
  RewardedAdEventType,
  TestIds,
} from 'react-native-google-mobile-ads';
import { useGameStore } from '../store/gameStore';

const BANNER_ID = process.env.ADMOB_BANNER_ID || TestIds.BANNER;
const INTERSTITIAL_ID = process.env.ADMOB_INTERSTITIAL_ID || TestIds.INTERSTITIAL;
const REWARDED_ID = process.env.ADMOB_REWARDED_ID || TestIds.REWARDED;

export function useAds() {
  const { isAdFree, gameOverCount } = useGameStore();
  const interstitialRef = useRef<InterstitialAd | null>(null);
  const rewardedRef = useRef<RewardedAd | null>(null);
  const [rewardedLoaded, setRewardedLoaded] = useState(false);
  const [interstitialLoaded, setInterstitialLoaded] = useState(false);

  useEffect(() => {
    if (isAdFree) return;

    // Load interstitial
    const interstitial = InterstitialAd.createForAdRequest(INTERSTITIAL_ID);
    const unsubLoad = interstitial.addAdEventListener(AdEventType.LOADED, () => {
      setInterstitialLoaded(true);
    });
    const unsubClose = interstitial.addAdEventListener(AdEventType.CLOSED, () => {
      setInterstitialLoaded(false);
      interstitial.load();
    });
    interstitial.load();
    interstitialRef.current = interstitial;

    // Load rewarded
    const rewarded = RewardedAd.createForAdRequest(REWARDED_ID);
    const unsubRewardLoad = rewarded.addAdEventListener(
      RewardedAdEventType.LOADED,
      () => {
        setRewardedLoaded(true);
      }
    );
    const unsubRewardEarned = rewarded.addAdEventListener(
      RewardedAdEventType.EARNED_REWARD,
      () => {
        // Reward handled by caller
      }
    );
    const unsubRewardClose = rewarded.addAdEventListener(AdEventType.CLOSED, () => {
      setRewardedLoaded(false);
      rewarded.load();
    });
    rewarded.load();
    rewardedRef.current = rewarded;

    return () => {
      unsubLoad();
      unsubClose();
      unsubRewardLoad();
      unsubRewardEarned();
      unsubRewardClose();
    };
  }, [isAdFree]);

  const showInterstitial = useCallback(() => {
    if (isAdFree) return;
    // Show every 3 game overs
    if (gameOverCount % 3 !== 0 || gameOverCount === 0) return;
    if (interstitialRef.current && interstitialLoaded) {
      interstitialRef.current.show();
    }
  }, [isAdFree, gameOverCount, interstitialLoaded]);

  const showRewarded = useCallback(
    (onReward: () => void): boolean => {
      if (!rewardedRef.current || !rewardedLoaded) return false;

      const unsub = rewardedRef.current.addAdEventListener(
        RewardedAdEventType.EARNED_REWARD,
        () => {
          onReward();
          unsub();
        }
      );

      rewardedRef.current.show();
      return true;
    },
    [rewardedLoaded]
  );

  return {
    bannerId: isAdFree ? null : BANNER_ID,
    bannerSize: BannerAdSize.ANCHORED_ADAPTIVE_BANNER,
    showInterstitial,
    showRewarded,
    rewardedLoaded,
  };
}
