import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { ChevronLeft, Pause } from 'lucide-react-native';
import { useGameStore } from '../../stores/gameStore';
import { useSettingsStore } from '../../stores/settingsStore';
import { getTheme } from '../../constants/themes';
import { ProgressIndicator } from '../ui/DesignSystem';
import { SPACING, RADII, BORDER_WIDTHS, TYPOGRAPHY } from '../../theme/tokens';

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
  const removedCount = gameState.removedArrowIds.length;
  const remaining = totalArrows - removedCount;
  const progress = totalArrows > 0 ? removedCount / totalArrows : 0;

  return (
    <View style={styles.wrapper}>
      <View style={styles.header}>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Back"
          style={[
            styles.iconButton,
            { backgroundColor: theme.cardBackground, borderColor: theme.cardBorder },
          ]}
          onPress={onBack}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <ChevronLeft size={20} color={theme.textPrimary} strokeWidth={2} />
        </TouchableOpacity>

        <View style={styles.centerContainer}>
          <Text style={[TYPOGRAPHY.sectionHeading, { color: theme.textPrimary }]} numberOfLines={1}>
            {levelData.metadata.title || `Level ${levelData.metadata.levelNumber}`}
          </Text>
          <View style={styles.metaRow}>
            <Text style={[TYPOGRAPHY.caption, { color: theme.accent }]}>
              {levelData.metadata.difficulty.toUpperCase()}
            </Text>
            <View style={[styles.dot, { backgroundColor: theme.cardBorder }]} />
            <Text style={[TYPOGRAPHY.counter, { color: theme.textSecondary, fontSize: 12 }]}>
              {remaining} left
            </Text>
            {gameState.mode === 'survival' && gameState.lives !== undefined && (
              <>
                <View style={[styles.dot, { backgroundColor: theme.cardBorder }]} />
                <Text style={[TYPOGRAPHY.counter, { color: theme.blockerWarning, fontSize: 12 }]}>
                  {gameState.lives} lives
                </Text>
              </>
            )}
          </View>
        </View>

        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Pause"
          style={[
            styles.iconButton,
            { backgroundColor: theme.cardBackground, borderColor: theme.cardBorder },
          ]}
          onPress={onPause}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Pause size={18} color={theme.textPrimary} strokeWidth={2} />
        </TouchableOpacity>
      </View>

      <View style={styles.progressContainer}>
        <ProgressIndicator
          progress={progress}
          color={theme.accent}
          trackColor={theme.gridLines}
          height={3}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.sm,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: RADII.md,
    borderWidth: BORDER_WIDTHS.hairline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: SPACING.sm,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 2,
    marginHorizontal: SPACING.sm,
  },
  progressContainer: {
    paddingTop: SPACING.xs,
    paddingBottom: SPACING.xs,
  },
});
