import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { GameHeader } from '../src/components/game/GameHeader';
import { GameBoard } from '../src/components/game/GameBoard';
import { GameToolbar } from '../src/components/game/GameToolbar';
import { VictoryModal } from '../src/components/modals/VictoryModal';
import { PauseModal } from '../src/components/modals/PauseModal';
import { useGameStore } from '../src/stores/gameStore';
import { useSettingsStore } from '../src/stores/settingsStore';
import { getTheme } from '../src/constants/themes';
import { LevelManager } from '../src/game/levels/levelManager';
import { CustomLevelService } from '../src/game/creator/CustomLevelService';
import { MysteryArtworkService } from '../src/game/mystery/mysteryArtworks';
import { RescueService } from '../src/game/rescue/rescueScenarios';
import { BossService } from '../src/game/boss/bossConfigs';
import { DailyPackManager } from '../src/game/daily/dailyPackManager';
import { GhostService } from '../src/game/ghost/GhostService';
import { LevelData } from '../src/types/game';
import { AdService } from '../src/services/ads/AdService';
import { AudioService } from '../src/services/audio/AudioService';
import { HapticsService } from '../src/services/haptics/HapticsService';
import { useMissionStore } from '../src/stores/missionStore';

export default function GameScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    levelNumber?: string;
    mode?: string;
    date?: string;
    shapeName?: string;
    code?: string;
  }>();

  const gameState = useGameStore((state) => state.gameState);
  const initLevel = useGameStore((state) => state.initLevel);
  const restart = useGameStore((state) => state.restart);

  const selectedThemeId = useSettingsStore((state) => state.selectedThemeId);
  const theme = getTheme(selectedThemeId);

  const [isPauseVisible, setPauseVisible] = useState(false);
  const [currentLevelNumber, setCurrentLevelNumber] = useState(
    parseInt(params.levelNumber || '1', 10)
  );

  const reportMissionProgress = useMissionStore((state) => state.reportProgress);

  // Load level based on params
  useEffect(() => {
    let data: LevelData | null = null;
    const mode = params.mode || 'classic';

    if (mode === 'daily') {
      const todayStr = params.date || new Date().toISOString().split('T')[0];
      data = LevelManager.getDailyChallenge(todayStr);
    } else if (mode === 'shape') {
      data = LevelManager.getShapeLevel(params.shapeName || 'heart');
    } else if (mode === 'mystery') {
      data = MysteryArtworkService.generateMysteryPuzzle(params.shapeName || 'art_kitten');
    } else if (mode === 'rescue') {
      data = RescueService.generateRescuePuzzle(params.shapeName || 'rescue_kitten');
    } else if (mode === 'boss') {
      const boss = BossService.getBossForLevel(currentLevelNumber) || BossService.getAllBosses()[0];
      data = BossService.generateBossLevel(boss);
    } else if (mode === 'daily_pack') {
      const pIndex = parseInt(params.levelNumber || '1', 10);
      const todayStr = params.date || new Date().toISOString().split('T')[0];
      data = DailyPackManager.getDailyPackLevel(todayStr, pIndex);
    } else if (mode === 'endless') {
      data = LevelManager.getEndlessLevel(Date.now(), 0);
    } else if (mode === 'custom' && params.code) {
      data = CustomLevelService.decodeCodeToLevel(params.code);
    } else {
      // Classic & Journey
      data = LevelManager.getLevel(currentLevelNumber);
    }

    if (data) {
      initLevel(data);
    }
  }, [currentLevelNumber, params.mode, params.date, params.shapeName, params.code]);

  // Handle victory triggers
  const isCompleted = gameState?.status === 'completed';

  useEffect(() => {
    if (isCompleted) {
      AudioService.playVictory();
      HapticsService.success();
      AdService.recordLevelCompletion();

      // Report mission progress
      reportMissionProgress('complete_levels', 1);
      if (gameState?.mistakesCount === 0) {
        reportMissionProgress('perfect_levels', 1);
      }
      reportMissionProgress('clear_arrows', gameState?.removedArrowIds.length || 0);

      // Save ghost replay for personal best ghost racing
      if (gameState) {
        GhostService.saveGhostReplay({
          levelId: gameState.levelId,
          totalTimeMs: Date.now() - gameState.startTime,
          moves: gameState.undoStack.map((m) => ({
            arrowId: m.arrowId,
            timestampMs: m.timestamp - gameState.startTime,
          })),
        });
      }

      // Check interstitial eligibility at natural transition
      AdService.showInterstitialIfEligible();
    }
  }, [isCompleted]);

  const handleNextLevel = () => {
    if (params.mode === 'classic') {
      setCurrentLevelNumber((prev) => prev + 1);
    } else if (params.mode === 'endless') {
      const nextEndless = LevelManager.getEndlessLevel(Date.now(), (gameState?.movesCount || 0) + 1);
      initLevel(nextEndless);
    } else {
      router.back();
    }
  };

  const handleReplay = () => {
    restart();
  };

  const handleHome = () => {
    setPauseVisible(false);
    router.replace('/(tabs)');
  };

  if (!gameState) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.accent} />
      </View>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Top Header */}
      <GameHeader onBack={() => router.back()} onPause={() => setPauseVisible(true)} />

      {/* Main Board Canvas */}
      <View style={styles.boardWrapper}>
        <GameBoard />
      </View>

      {/* Bottom Controls Toolbar */}
      <GameToolbar />

      {/* Victory Celebration Modal */}
      <VictoryModal
        visible={isCompleted}
        onNextLevel={handleNextLevel}
        onReplay={handleReplay}
        onHome={handleHome}
      />

      {/* Pause Menu Modal */}
      <PauseModal
        visible={isPauseVisible}
        onResume={() => setPauseVisible(false)}
        onRestart={() => {
          setPauseVisible(false);
          restart();
        }}
        onHome={handleHome}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boardWrapper: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
