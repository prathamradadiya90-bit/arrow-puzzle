import { LevelManager } from '../src/game/levels/levelManager';
import { ArrowEngine } from '../src/game/engine/ArrowEngine';
import { PuzzleSolver } from '../src/game/solver/PuzzleSolver';
import { useGameStore } from '../src/stores/gameStore';
import { useProgressionStore } from '../src/stores/progressionStore';
import { useMissionStore } from '../src/stores/missionStore';
import { AdService } from '../src/services/ads/AdService';
import { AnalyticsService } from '../src/services/analytics/AnalyticsService';
import { BillingService } from '../src/services/billing/BillingService';
import { DatabaseService } from '../src/database/DatabaseService';

describe('Offline-First & Production Services Verification', () => {
  const originalFetch = global.fetch;

  beforeAll(() => {
    // Simulate complete airplane mode / zero network connectivity
    (global as any).fetch = jest.fn(() => {
      throw new Error('Network disabled in offline test');
    });
  });

  afterAll(() => {
    (global as any).fetch = originalFetch;
  });

  test('Core campaign, Daily Challenge, Endless, and Shape Escape work 100% offline', async () => {
    const lvl1 = LevelManager.getLevel(1);
    const lvl500 = LevelManager.getLevel(500);
    const daily = LevelManager.getDailyChallenge('2026-12-01');
    const endless = LevelManager.getEndlessLevel(12345, 2);
    const shape = LevelManager.getShapeLevel('heart');

    for (const lvl of [lvl1, lvl500, daily, endless, shape]) {
      expect(lvl.arrows.length).toBeGreaterThan(0);
      const arrowsMap: Record<string, any> = {};
      for (const a of lvl.arrows) arrowsMap[a.id] = { ...a };
      const solved = PuzzleSolver.solveClassic(
        arrowsMap,
        lvl.metadata.width,
        lvl.metadata.height,
        lvl.boardMask
      );
      expect(solved.isSolvable).toBe(true);
    }
  });

  test('Save and Resume persists and restores mid-level GameState offline', async () => {
    const lvl = LevelManager.getLevel(5);
    useGameStore.getState().initLevel(lvl);

    const stateBefore = useGameStore.getState().gameState!;
    const legalMoves = ArrowEngine.getLegalMoves(stateBefore);
    expect(legalMoves.length).toBeGreaterThan(0);

    const tap = useGameStore.getState().tapArrow(legalMoves[0]);
    expect(tap.success).toBe(true);

    // Clear in-memory store, then resume from AsyncStorage
    useGameStore.setState({ gameState: null, levelData: null });
    const resumed = await useGameStore.getState().resumeSavedGame();
    expect(resumed).toBe(true);
    expect(useGameStore.getState().gameState?.removedArrowIds).toContain(legalMoves[0]);

    await DatabaseService.clearActiveGame();
  });

  test('Consent management, Frequency caps, Remove Ads, and Revenue Analytics work offline', async () => {
    await AdService.initialize();
    expect(AdService.getConsentStatus()).toBe('UNKNOWN');

    await AdService.setConsentStatus('NON_PERSONALIZED');
    expect(AdService.getConsentStatus()).toBe('NON_PERSONALIZED');
    expect(AdService.canRequestPersonalizedAds()).toBe(false);

    await AdService.setConsentStatus('PERSONALIZED');
    expect(AdService.canRequestPersonalizedAds()).toBe(true);

    // Onboarding protection: 0 interstitials before 5 completed levels
    expect(AdService.canShowInterstitial()).toBe(false);

    // Simulate 5 level completions -> interstitial becomes eligible, then cooldown blocks immediate 2nd
    for (let i = 0; i < 5; i++) AdService.recordLevelCompletion();
    const shownFirst = await AdService.showInterstitialIfEligible();
    expect(shownFirst).toBe(true);
    expect(AdService.canShowInterstitial()).toBe(false);

    // Remove ads entitlement disables interstitials permanently
    const bought = await BillingService.purchaseProduct('remove_ads_permanent');
    expect(bought).toBe(true);
    expect(AdService.hasNoAdsEntitlement()).toBe(true);

    const revenue = AnalyticsService.getRevenueSummary();
    expect(revenue.interstitialImpressions).toBeGreaterThanOrEqual(1);
    expect(revenue.iapPurchasesCount).toBeGreaterThanOrEqual(1);
    expect(revenue.totalIapRevenueUsd).toBeGreaterThanOrEqual(2.99);
  });

  test('Missions and Streaks update offline without network calls', async () => {
    await useProgressionStore.getState().loadProgression();
    await useProgressionStore.getState().updateDailyStreak();
    expect(useProgressionStore.getState().stats.currentStreak).toBeGreaterThanOrEqual(1);

    await useMissionStore.getState().loadMissions();
    await useMissionStore.getState().reportProgress('clear_arrows', 5);
    const sweeper = useMissionStore
      .getState()
      .dailyMissions.find((m) => m.title === 'Arrow Sweeper');
    expect(sweeper?.progress).toBeGreaterThanOrEqual(5);
  });
});
