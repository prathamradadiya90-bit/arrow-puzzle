import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { RotateCcw, Undo2, Lightbulb, Eye } from 'lucide-react-native';
import { useGameStore } from '../../stores/gameStore';
import { useWalletStore } from '../../stores/walletStore';
import { useSettingsStore } from '../../stores/settingsStore';
import { getTheme } from '../../constants/themes';
import { HapticsService } from '../../services/haptics/HapticsService';
import { AudioService } from '../../services/audio/AudioService';
import { AdService } from '../../services/ads/AdService';

export const GameToolbar: React.FC = () => {
  const gameState = useGameStore((state) => state.gameState);
  const isAnimating = useGameStore((state) => state.isAnimating);
  const undo = useGameStore((state) => state.undo);
  const restart = useGameStore((state) => state.restart);
  const triggerHint = useGameStore((state) => state.triggerHint);
  const togglePathPreview = useGameStore((state) => state.togglePathPreview);

  const hints = useWalletStore((state) => state.hints);
  const undos = useWalletStore((state) => state.undos);
  const useHint = useWalletStore((state) => state.useHint);
  const useUndo = useWalletStore((state) => state.useUndo);

  const selectedThemeId = useSettingsStore((state) => state.selectedThemeId);
  const theme = getTheme(selectedThemeId);

  if (!gameState) return null;

  const handleUndo = async () => {
    if (isAnimating || gameState.undoStack.length === 0) return;
    const used = await useUndo();
    if (used) {
      undo();
      AudioService.playUndo();
      HapticsService.lightTap();
    } else {
      // Prompt rewarded ad for free undos
      AdService.showRewardedAd({
        rewardType: 'hint',
        onRewardEarned: () => {
          undo();
        },
      });
    }
  };

  const handleHint = async () => {
    if (isAnimating || gameState.status !== 'playing') return;
    const used = await useHint();
    if (used) {
      triggerHint();
      AudioService.playHint();
      HapticsService.mediumTap();
    } else {
      // Offer rewarded ad for hint
      AdService.showRewardedAd({
        rewardType: 'hint',
        onRewardEarned: () => {
          triggerHint();
        },
      });
    }
  };

  const handleRestart = () => {
    HapticsService.lightTap();
    restart();
  };

  const handlePreview = () => {
    HapticsService.lightTap();
    togglePathPreview();
  };

  return (
    <View style={styles.toolbar}>
      {/* Undo Button */}
      <TouchableOpacity
        style={[styles.toolButton, { backgroundColor: theme.cardBackground, borderColor: theme.cardBorder }]}
        onPress={handleUndo}
      >
        <Undo2 size={20} color={theme.textPrimary} />
        <Text style={[styles.toolLabel, { color: theme.textSecondary }]}>Undo</Text>
        <View style={[styles.badge, { backgroundColor: theme.accent }]}>
          <Text style={styles.badgeText}>{undos}</Text>
        </View>
      </TouchableOpacity>

      {/* Restart Button */}
      <TouchableOpacity
        style={[styles.toolButton, { backgroundColor: theme.cardBackground, borderColor: theme.cardBorder }]}
        onPress={handleRestart}
      >
        <RotateCcw size={20} color={theme.textPrimary} />
        <Text style={[styles.toolLabel, { color: theme.textSecondary }]}>Restart</Text>
      </TouchableOpacity>

      {/* Path Preview Button */}
      <TouchableOpacity
        style={[styles.toolButton, { backgroundColor: theme.cardBackground, borderColor: theme.cardBorder }]}
        onPress={handlePreview}
      >
        <Eye size={20} color={theme.textPrimary} />
        <Text style={[styles.toolLabel, { color: theme.textSecondary }]}>Path</Text>
      </TouchableOpacity>

      {/* Hint Button */}
      <TouchableOpacity
        style={[styles.toolButton, { backgroundColor: theme.cardBackground, borderColor: theme.cardBorder }]}
        onPress={handleHint}
      >
        <Lightbulb size={20} color="#FBBF24" />
        <Text style={[styles.toolLabel, { color: theme.textSecondary }]}>Hint</Text>
        <View style={[styles.badge, { backgroundColor: '#F59E0B' }]}>
          <Text style={styles.badgeText}>{hints}</Text>
        </View>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  toolButton: {
    width: 72,
    height: 64,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  toolLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 4,
  },
  badge: {
    position: 'absolute',
    top: -6,
    right: -6,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
  },
});
