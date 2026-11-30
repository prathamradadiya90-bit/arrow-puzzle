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

export class AnalyticsService {
  public static logEvent(eventName: string, params: AnalyticsEventParams = {}): void {
    // In production with native Firebase, passes to analytics().logEvent(eventName, params)
    // In offline-first architecture, logs cleanly to console and local diagnostics
    if (__DEV__) {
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
}
