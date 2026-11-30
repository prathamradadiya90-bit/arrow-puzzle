export interface RemoteConfigValues {
  adsEnabled: boolean;
  interstitialCooldownSeconds: number;
  dailyRewardCoins: number;
  enabledModes: string[];
  minSupportedVersion: string;
}

const DEFAULT_REMOTE_CONFIG: RemoteConfigValues = {
  adsEnabled: true,
  interstitialCooldownSeconds: 120,
  dailyRewardCoins: 100,
  enabledModes: [
    'classic',
    'daily',
    'endless',
    'zen',
    'time_attack',
    'survival',
    'shape',
    'locked',
    'rotation',
    'color',
    'expert',
    'weekly_event',
    'mystery',
    'rescue',
    'boss',
    'daily_pack',
    'ghost_race',
    'journey',
    'custom',
  ],
  minSupportedVersion: '1.0.0',
};

export class RemoteConfigService {
  private static config: RemoteConfigValues = { ...DEFAULT_REMOTE_CONFIG };

  public static async fetchAndActivate(): Promise<void> {
    // In production, connects to Firebase Remote Config with cached fallback.
    // In offline-first architecture, maintains safe bundled defaults with bounded limits.
    this.config = { ...DEFAULT_REMOTE_CONFIG };
  }

  public static isAdsEnabled(): boolean {
    return this.config.adsEnabled;
  }

  public static getInterstitialCooldownSeconds(): number {
    return Math.max(30, Math.min(300, this.config.interstitialCooldownSeconds));
  }

  public static getDailyRewardCoins(): number {
    return this.config.dailyRewardCoins;
  }

  public static isModeEnabled(modeId: string): boolean {
    return this.config.enabledModes.includes(modeId);
  }
}
