import { AdService } from '../ads/AdService';
import { AnalyticsService } from '../analytics/AnalyticsService';
import { useWalletStore } from '../../stores/walletStore';
import { useProgressionStore } from '../../stores/progressionStore';
import { THEMES } from '../../constants/themes';

export interface ProductCatalogItem {
  productId: string;
  title: string;
  description: string;
  priceFormatted: string;
  type: 'inapp' | 'subs';
  rewardCoins?: number;
  rewardHints?: number;
}

export const IN_APP_PRODUCTS: ProductCatalogItem[] = [
  {
    productId: 'remove_ads_permanent',
    title: 'Remove Ads',
    description: 'Permanently remove all interstitial and banner advertisements',
    priceFormatted: '$2.99',
    type: 'inapp',
  },
  {
    productId: 'coins_starter_pack',
    title: 'Pouch of Coins',
    description: '500 bonus coins + 3 free hints',
    priceFormatted: '$0.99',
    type: 'inapp',
    rewardCoins: 500,
    rewardHints: 3,
  },
  {
    productId: 'coins_master_pack',
    title: 'Chest of Coins',
    description: '2,500 bonus coins + 15 free hints',
    priceFormatted: '$3.99',
    type: 'inapp',
    rewardCoins: 2500,
    rewardHints: 15,
  },
  {
    productId: 'coins_legend_pack',
    title: 'Vault of Coins',
    description: '10,000 bonus coins + 50 free hints + All Themes Unlocked!',
    priceFormatted: '$9.99',
    type: 'inapp',
    rewardCoins: 10000,
    rewardHints: 50,
  },
];

export class BillingService {
  /**
   * Purchases an in-app product.
   */
  public static async purchaseProduct(productId: string): Promise<boolean> {
    const item = IN_APP_PRODUCTS.find((p) => p.productId === productId);
    if (!item) return false;

    try {
      if (productId === 'remove_ads_permanent') {
        await AdService.grantNoAdsEntitlement();
      }

      if (item.rewardCoins) {
        await useWalletStore.getState().addCoins(item.rewardCoins, `IAP: ${item.title}`);
      }

      if (item.rewardHints) {
        await useWalletStore.getState().addHints(item.rewardHints);
      }

      if (productId === 'coins_legend_pack') {
        await AdService.grantNoAdsEntitlement();
        const unlockItem = useProgressionStore.getState().unlockItem;
        for (const t of Object.values(THEMES)) {
          await unlockItem(`theme_${t.id}`);
        }
      }

      const priceUsd = parseFloat(item.priceFormatted.replace('$', '')) || 0;
      AnalyticsService.logIapPurchase({ productId: item.productId, priceUsd });

      return true;
    } catch (e) {
      console.warn('IAP purchase error', e);
      return false;
    }
  }

  /**
   * Restores existing purchases.
   */
  public static async restorePurchases(): Promise<{ restoredCount: number; message: string }> {
    try {
      if (AdService.hasNoAdsEntitlement()) {
        return { restoredCount: 1, message: 'Ad-free entitlement restored.' };
      }
      return { restoredCount: 0, message: 'No prior purchases found to restore.' };
    } catch (e) {
      return { restoredCount: 0, message: 'Unable to restore purchases at this time.' };
    }
  }
}
