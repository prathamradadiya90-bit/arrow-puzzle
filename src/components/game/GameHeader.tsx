import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { ChevronLeft, Pause, Star } from 'lucide-react-native';
import { useGameStore } from '../../stores/gameStore';
import { useSettingsStore } from '../../stores/settingsStore';
import { getTheme } from '../../constants/themes';

interface GameHeaderProps {
  onBack: () => void;
  onPause: () => void;
}

export const GameHeader: React.FC<GameHeaderProps> = ({ onBack, onPause }) => {
  const gameState = useGameStore((state) => state.gameState);
  const levelData = useGameStore((state) => state.levelData);
  const selectedThemeId = useSettingsStore((state) => state.selectedThemeId);
  const theme = getTheme(selectedThemeId);

  if (!gameState || !levelData) return null;

  const totalArrows = Object.keys(gameState.arrows).length;
  const remaining = totalArrows - gameState.removedArrowIds.length;

  return (
    <View style={styles.header}>
      {/* Back button */}
      <TouchableOpacity
        style={[styles.iconButton, { backgroundColor: theme.cardBackground, borderColor: theme.cardBorder }]}
        onPress={onBack}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <ChevronLeft size={22} color={theme.textPrimary} />
      </TouchableOpacity>

      {/* Level Info Center */}
      <View style={styles.centerContainer}>
        <Text style={[styles.levelTitle, { color: theme.textPrimary }]}>
          {levelData.metadata.title || `Level ${levelData.metadata.levelNumber}`}
        </Text>
        <View style={styles.metaRow}>
          <Text style={[styles.difficultyText, { color: theme.accent }]}>
            {levelData.metadata.difficulty.toUpperCase()}
          </Text>
          <View style={styles.dot} />
          <Text style={[styles.remainingText, { color: theme.textSecondary }]}>
            {remaining} Remaining
          </Text>
        </View>
      </View>

      {/* Pause button */}
      <TouchableOpacity
        style={[styles.iconButton, { backgroundColor: theme.cardBackground, borderColor: theme.cardBorder }]}
        onPress={onPause}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <Pause size={20} color={theme.textPrimary} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerContainer: {
    alignItems: 'center',
  },
  levelTitle: {
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  difficultyText: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#64748B',
    marginHorizontal: 6,
  },
  remainingText: {
    fontSize: 12,
    fontWeight: '500',
  },
});
