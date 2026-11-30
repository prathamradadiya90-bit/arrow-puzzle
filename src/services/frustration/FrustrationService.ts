import { ArrowEngine } from '../../game/engine/ArrowEngine';

export interface FrustrationAlert {
  shouldAlert: boolean;
  message?: string;
  recommendedAction?: 'hint' | 'restart' | 'break';
}

export class FrustrationService {
  private static blockedTapsCount = 0;
  private static restartsCount = 0;
  private static lastActivityTimestamp = Date.now();
  private static lastAlertTimestamp = 0;

  public static recordBlockedTap(): FrustrationAlert {
    this.blockedTapsCount++;
    this.lastActivityTimestamp = Date.now();
    return this.evaluateSignals();
  }

  public static recordValidMove(): void {
    this.blockedTapsCount = Math.max(0, this.blockedTapsCount - 1);
    this.lastActivityTimestamp = Date.now();
  }

  public static recordRestart(): FrustrationAlert {
    this.restartsCount++;
    this.blockedTapsCount = 0;
    this.lastActivityTimestamp = Date.now();
    return this.evaluateSignals();
  }

  public static resetLevel(): void {
    this.blockedTapsCount = 0;
    this.restartsCount = 0;
    this.lastActivityTimestamp = Date.now();
  }

  public static evaluateSignals(): FrustrationAlert {
    const now = Date.now();
    // Do not spam alerts: minimum 20 seconds between alerts
    if (now - this.lastAlertTimestamp < 20000) {
      return { shouldAlert: false };
    }

    const inactiveSeconds = Math.round((now - this.lastActivityTimestamp) / 1000);
    const result = ArrowEngine.detectFrustration({
      blockedTapsCount: this.blockedTapsCount,
      restartsCount: this.restartsCount,
      inactiveSeconds,
    });

    if (result.isFrustrated && result.suggestion) {
      this.lastAlertTimestamp = now;
      let action: 'hint' | 'restart' | 'break' = 'hint';
      if (this.restartsCount >= 3) action = 'hint';
      else if (this.blockedTapsCount >= 4) action = 'hint';

      return {
        shouldAlert: true,
        message: result.suggestion,
        recommendedAction: action,
      };
    }

    return { shouldAlert: false };
  }
}
