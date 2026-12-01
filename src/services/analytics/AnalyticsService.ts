export interface AnalyticsEventParams {
  level_id?: string;
  level_number?: number;
  chapter_number?: number;
  mode?: string;
  difficulty?: string;
  score?: number;
  stars?: number;
  time_seconds?: number;
  mistakes?: number;
  theme_id?: string;
  ad_type?: string;
  reward_type?: string;
  product_id?: string;
  [key: string]: any;
}

export interface RevenueMetricsSummary {
  totalAdImpressions: number;
  rewardedImpressions: number;
  interstitialImpressions: number;
  estimatedAdRevenueUsd: number;
  iapPurchasesCount: number;
  totalIapRevenueUsd: number;
}

export class AnalyticsService {
  private static revenueMetrics: RevenueMetricsSummary = {
    totalAdImpressions: 0,
    rewardedImpressions: 0,
    interstitialImpressions: 0,
    estimatedAdRevenueUsd: 0,
    iapPurchasesCount: 0,
    totalIapRevenueUsd: 0,
  };

  public static logEvent(eventName: string, params: AnalyticsEventParams = {}): void {
    // In production with native Firebase, passes to analytics().logEvent(eventName, params)
    // In offline-first architecture, logs cleanly to console and local diagnostics
    if (typeof __DEV__ !== 'undefined' && __DEV__) {
      console.log(`[Analytics] ${eventName}:`, params);
    }
  }

  public static logLevelStart(levelId: string, levelNumber: number, mode: string): void {
    this.logEvent('level_start', { level_id: levelId, level_number: levelNumber, mode });
  }

  public static logLevelComplete(params: {
    levelId: string;
    levelNumber: number;
    mode: string;
    stars: number;
    timeSeconds: number;
    mistakes: number;
  }): void {
    this.logEvent('level_complete', params);
  }

  public static logAdReward(rewardType: string): void {
    this.logEvent('ad_reward_earned', { reward_type: rewardType });
  }

  public static logAdImpression(params: {
    adType: 'interstitial' | 'rewarded';
    estimatedRevenueUsd?: number;
    currency?: string;
  }): void {
    const rev = params.estimatedRevenueUsd ?? (params.adType === 'rewarded' ? 0.015 : 0.006);
    this.revenueMetrics.totalAdImpressions++;
    if (params.adType === 'rewarded') {
      this.revenueMetrics.rewardedImpressions++;
    } else {
      this.revenueMetrics.interstitialImpressions++;
    }
    this.revenueMetrics.estimatedAdRevenueUsd = Number(
      (this.revenueMetrics.estimatedAdRevenueUsd + rev).toFixed(4)
    );

    this.logEvent('ad_impression', {
      ad_type: params.adType,
      value: rev,
      currency: params.currency || 'USD',
    });
  }

  public static logIapPurchase(params: {
    productId: string;
    priceUsd: number;
    currency?: string;
  }): void {
    this.revenueMetrics.iapPurchasesCount++;
    this.revenueMetrics.totalIapRevenueUsd = Number(
      (this.revenueMetrics.totalIapRevenueUsd + params.priceUsd).toFixed(2)
    );

    this.logEvent('in_app_purchase', {
      product_id: params.productId,
      value: params.priceUsd,
      currency: params.currency || 'USD',
    });
  }

  public static logConsentUpdated(status: string): void {
    this.logEvent('consent_updated', { consent_status: status });
  }

  public static getRevenueSummary(): RevenueMetricsSummary {
    return { ...this.revenueMetrics };
  }
}
