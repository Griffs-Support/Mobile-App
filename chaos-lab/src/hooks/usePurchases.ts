import { useCallback, useEffect } from 'react';
import { Platform } from 'react-native';
import Purchases, {
  PurchasesPackage,
  CustomerInfo,
} from 'react-native-purchases';
import { useGameStore } from '../store/gameStore';

const REVENUECAT_IOS_KEY = process.env.REVENUECAT_IOS_API_KEY || '';
const REVENUECAT_ANDROID_KEY = process.env.REVENUECAT_ANDROID_API_KEY || '';

const ENTITLEMENTS = {
  labPass: 'lab_pass',
  madScientist: 'mad_scientist',
  adFree: 'ad_free',
};

const PRODUCT_IDS = {
  revive: 'chaos_lab_revive',
  gemSmall: 'chaos_lab_gems_100',
  gemMedium: 'chaos_lab_gems_350',
  gemLarge: 'chaos_lab_gems_1000',
  labPass: 'chaos_lab_pass_monthly',
  madScientist: 'chaos_lab_mad_scientist',
};

export function usePurchases() {
  const store = useGameStore();

  useEffect(() => {
    initPurchases();
  }, []);

  const initPurchases = async () => {
    try {
      const apiKey =
        Platform.OS === 'ios' ? REVENUECAT_IOS_KEY : REVENUECAT_ANDROID_KEY;
      if (!apiKey) return;

      Purchases.configure({ apiKey });
      await checkSubscriptionStatus();
    } catch {
      // RevenueCat not configured - expected during dev
    }
  };

  const checkSubscriptionStatus = async () => {
    try {
      const customerInfo = await Purchases.getCustomerInfo();
      processCustomerInfo(customerInfo);
    } catch {
      // ignore
    }
  };

  const processCustomerInfo = (info: CustomerInfo) => {
    const hasLabPass =
      info.entitlements.active[ENTITLEMENTS.labPass] !== undefined;
    const hasMadScientist =
      info.entitlements.active[ENTITLEMENTS.madScientist] !== undefined;

    store.setHasLabPass(hasLabPass);
    store.setHasMadScientist(hasMadScientist);
    store.setIsAdFree(hasLabPass || hasMadScientist);
  };

  const purchaseRevive = useCallback(async (): Promise<boolean> => {
    try {
      const offerings = await Purchases.getOfferings();
      const pkg = offerings.current?.availablePackages.find(
        (p: PurchasesPackage) => p.product.identifier === PRODUCT_IDS.revive
      );
      if (!pkg) return false;

      const { customerInfo } = await Purchases.purchasePackage(pkg);
      processCustomerInfo(customerInfo);
      return true;
    } catch {
      return false;
    }
  }, []);

  const purchaseGemPack = useCallback(
    async (
      size: 'small' | 'medium' | 'large'
    ): Promise<boolean> => {
      try {
        const productId =
          size === 'small'
            ? PRODUCT_IDS.gemSmall
            : size === 'medium'
              ? PRODUCT_IDS.gemMedium
              : PRODUCT_IDS.gemLarge;

        const offerings = await Purchases.getOfferings();
        const pkg = offerings.current?.availablePackages.find(
          (p: PurchasesPackage) => p.product.identifier === productId
        );
        if (!pkg) return false;

        const { customerInfo } = await Purchases.purchasePackage(pkg);
        processCustomerInfo(customerInfo);

        // Add gems
        const gemAmounts = { small: 100, medium: 350, large: 1000 };
        store.addGems(gemAmounts[size]);

        // Large pack bonus
        if (size === 'large') {
          // Bonus freeze ball handled by game
        }

        return true;
      } catch {
        return false;
      }
    },
    []
  );

  const purchaseLabPass = useCallback(async (): Promise<boolean> => {
    try {
      const offerings = await Purchases.getOfferings();
      const pkg = offerings.current?.availablePackages.find(
        (p: PurchasesPackage) => p.product.identifier === PRODUCT_IDS.labPass
      );
      if (!pkg) return false;

      const { customerInfo } = await Purchases.purchasePackage(pkg);
      processCustomerInfo(customerInfo);

      // Signup bonus
      store.addGems(200);
      return true;
    } catch {
      return false;
    }
  }, []);

  const purchaseMadScientist = useCallback(async (): Promise<boolean> => {
    try {
      const offerings = await Purchases.getOfferings();
      const pkg = offerings.current?.availablePackages.find(
        (p: PurchasesPackage) =>
          p.product.identifier === PRODUCT_IDS.madScientist
      );
      if (!pkg) return false;

      const { customerInfo } = await Purchases.purchasePackage(pkg);
      processCustomerInfo(customerInfo);

      // One-time bonus
      store.addGems(300);
      return true;
    } catch {
      return false;
    }
  }, []);

  const restorePurchases = useCallback(async (): Promise<boolean> => {
    try {
      const customerInfo = await Purchases.restorePurchases();
      processCustomerInfo(customerInfo);
      return true;
    } catch {
      return false;
    }
  }, []);

  return {
    purchaseRevive,
    purchaseGemPack,
    purchaseLabPass,
    purchaseMadScientist,
    restorePurchases,
    checkSubscriptionStatus,
  };
}
