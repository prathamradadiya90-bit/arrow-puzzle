import { GameState, SmartHintLevel, SmartHintResult } from '../../types/game';
import { ArrowEngine } from '../engine/ArrowEngine';
import { useWalletStore } from '../../stores/walletStore';

export class SmartHintController {
  /**
   * Requests a multi-tier smart hint.
   * Level 1: Region sector hint (Free / 0 coins)
   * Level 2: Exact legal arrow (Standard hint)
   * Level 3: Blocker diagnostic on a selected arrow (Free explanation)
   * Level 4: 2-3 step sequence
   * Level 5: Guided execution
   */
  public static async requestHint(
    state: GameState,
    level: SmartHintLevel = 2,
    targetArrowId?: string
  ): Promise<{ success: boolean; hint: SmartHintResult | null; reason?: string }> {
    // Level 1 and Level 3 are pedagogical explanations, free to user!
    if (level === 1 || level === 3) {
      const hint = ArrowEngine.generateSmartHint(state, level, targetArrowId);
      return { success: true, hint };
    }

    // Level 2, 4, 5 consume a hint inventory item or check balance
    const wallet = useWalletStore.getState();
    const used = await wallet.useHint();

    if (!used) {
      return {
        success: false,
        hint: null,
        reason: 'No hints remaining. Watch a rewarded video or spend coins for hints.',
      };
    }

    const hint = ArrowEngine.generateSmartHint(state, level, targetArrowId);
    return { success: true, hint };
  }
}
