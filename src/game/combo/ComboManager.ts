import { COMBO_TIERS, ComboTierInfo } from '../../types/game';
import { AudioService } from '../../services/audio/AudioService';
import { HapticsService } from '../../services/haptics/HapticsService';

export class ComboManager {
  /**
   * Evaluates current combo count and returns active tier if a threshold was just crossed.
   */
  public static evaluateCombo(combo: number): {
    tierInfo?: ComboTierInfo;
    isMilestone: boolean;
  } {
    const tier = COMBO_TIERS.find((t) => t.threshold === combo);
    if (tier) {
      // Just crossed a milestone threshold!
      return { tierInfo: tier, isMilestone: true };
    }

    const currentTier = COMBO_TIERS.slice()
      .reverse()
      .find((t) => combo >= t.threshold);

    return { tierInfo: currentTier, isMilestone: false };
  }

  /**
   * Triggers audio and haptic feedback corresponding to combo level.
   */
  public static triggerComboFeedback(combo: number): void {
    if (combo >= 25) {
      HapticsService.heavyTap();
      AudioService.playEscape(12);
    } else if (combo >= 15) {
      HapticsService.heavyTap();
      AudioService.playEscape(10);
    } else if (combo >= 10) {
      HapticsService.mediumTap();
      AudioService.playEscape(8);
    } else if (combo >= 5) {
      HapticsService.mediumTap();
      AudioService.playEscape(5);
    } else if (combo >= 3) {
      HapticsService.lightTap();
      AudioService.playEscape(3);
    } else {
      HapticsService.lightTap();
      AudioService.playEscape(0);
    }
  }
}
