import * as Haptics from 'expo-haptics';
import { useSettingsStore } from '../../stores/settingsStore';

export class HapticsService {
  /**
   * Light impact: arrow tap, menu navigation
   */
  public static async lightTap(): Promise<void> {
    if (!useSettingsStore.getState().hapticsEnabled) return;
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {
      // Graceful fallback on unsupported platforms
    }
  }

  /**
   * Medium impact: successful arrow escape
   */
  public static async mediumTap(): Promise<void> {
    if (!useSettingsStore.getState().hapticsEnabled) return;
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {
      // Fallback
    }
  }

  /**
   * Heavy impact: puzzle completed, milestone reached
   */
  public static async heavyTap(): Promise<void> {
    if (!useSettingsStore.getState().hapticsEnabled) return;
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    } catch {
      // Fallback
    }
  }

  /**
   * Success notification: 3-star victory
   */
  public static async success(): Promise<void> {
    if (!useSettingsStore.getState().hapticsEnabled) return;
    try {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {
      // Fallback
    }
  }

  /**
   * Warning / Blocked: tapping an arrow that cannot escape
   */
  public static async warning(): Promise<void> {
    if (!useSettingsStore.getState().hapticsEnabled) return;
    try {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    } catch {
      // Fallback
    }
  }

  /**
   * Error: invalid move or limit reached
   */
  public static async error(): Promise<void> {
    if (!useSettingsStore.getState().hapticsEnabled) return;
    try {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } catch {
      // Fallback
    }
  }
}
