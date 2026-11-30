import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Share,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ChevronLeft, ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Check, Play, Share2 } from 'lucide-react-native';
import { ArrowDefinition, Coord, Direction } from '../src/types/game';
import { useSettingsStore } from '../src/stores/settingsStore';
import { getTheme } from '../src/constants/themes';
import { LevelValidator } from '../src/game/validator/LevelValidator';
import { CustomLevelService } from '../src/game/creator/CustomLevelService';
import { HapticsService } from '../src/services/haptics/HapticsService';

export default function CreatorScreen() {
  const router = useRouter();
  const selectedThemeId = useSettingsStore((state) => state.selectedThemeId);
  const theme = getTheme(selectedThemeId);

  const [gridSize, setGridSize] = useState<number>(5);
  const [selectedDir, setSelectedDir] = useState<Direction>('UP');
  const [arrows, setArrows] = useState<ArrowDefinition[]>([]);
  const [shareCode, setShareCode] = useState<string | null>(null);

  const handleCellPress = (x: number, y: number) => {
    HapticsService.lightTap();
    const existingIdx = arrows.findIndex(
      (a) => a.head.x === x && a.head.y === y
    );

    if (existingIdx !== -1) {
      // Remove arrow
      setArrows(arrows.filter((_, idx) => idx !== existingIdx));
      setShareCode(null);
    } else {
      // Add arrow
      const newArrow: ArrowDefinition = {
        id: `arrow_${Date.now()}_${arrows.length + 1}`,
        type: 'straight',
        head: { x, y },
        segments: [{ x, y }],
        direction: selectedDir,
      };
      setArrows([...arrows, newArrow]);
      setShareCode(null);
    }
  };

  const handleValidateAndTest = () => {
    if (arrows.length === 0) {
      Alert.alert('Empty Board', 'Please place at least one arrow.');
      return;
    }

    const validation = LevelValidator.validateLevel(arrows, gridSize, gridSize);
    if (!validation.isValid) {
      HapticsService.error();
      Alert.alert('Puzzle Unsolvable or Invalid', validation.errors[0] || 'Arrow path deadlock.');
      return;
    }

    HapticsService.success();
    const code = CustomLevelService.encodeLevelToCode({
      width: gridSize,
      height: gridSize,
      arrows,
    });
    setShareCode(code);

    Alert.alert(
      'Validation Successful!',
      `This puzzle is 100% solvable!\nDifficulty: ${validation.difficulty.toUpperCase()} (Score: ${validation.difficultyScore})\nInitial moves: ${validation.initialLegalMoves}`
    );
  };

  const handleTestPlay = () => {
    if (!shareCode) return;
    router.push({
      pathname: '/game',
      params: { mode: 'custom', code: shareCode },
    });
  };

  const handleShareCode = async () => {
    if (!shareCode) return;
    try {
      await Share.share({
        message: `I created a custom puzzle in Arrow Escape! Use challenge code: ${shareCode}`,
      });
    } catch {
      // Fallback
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={[styles.backButton, { backgroundColor: theme.cardBackground, borderColor: theme.cardBorder }]}
          onPress={() => router.back()}
        >
          <ChevronLeft size={22} color={theme.textPrimary} />
        </TouchableOpacity>
        <View style={{ marginLeft: 14 }}>
          <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>Level Creator</Text>
          <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>
            Design, validate and share
          </Text>
        </View>
      </View>

      {/* Direction Picker */}
      <View style={styles.dirRow}>
        {(['UP', 'RIGHT', 'DOWN', 'LEFT'] as Direction[]).map((dir) => {
          const isSelected = selectedDir === dir;
          return (
            <TouchableOpacity
              key={dir}
              style={[
                styles.dirButton,
                {
                  backgroundColor: isSelected ? theme.accent : theme.cardBackground,
                  borderColor: isSelected ? '#FFFFFF' : theme.cardBorder,
                },
              ]}
              onPress={() => {
                HapticsService.lightTap();
                setSelectedDir(dir);
              }}
            >
              {dir === 'UP' && <ArrowUp size={20} color={isSelected ? '#FFFFFF' : theme.textPrimary} />}
              {dir === 'RIGHT' && <ArrowRight size={20} color={isSelected ? '#FFFFFF' : theme.textPrimary} />}
              {dir === 'DOWN' && <ArrowDown size={20} color={isSelected ? '#FFFFFF' : theme.textPrimary} />}
              {dir === 'LEFT' && <ArrowLeft size={20} color={isSelected ? '#FFFFFF' : theme.textPrimary} />}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Editor Grid */}
      <View style={styles.gridWrapper}>
        <View
          style={[
            styles.gridCard,
            { backgroundColor: theme.boardBackground, borderColor: theme.boardBorder },
          ]}
        >
          {Array.from({ length: gridSize }).map((_, y) => (
            <View key={y} style={styles.gridRow}>
              {Array.from({ length: gridSize }).map((_, x) => {
                const arrow = arrows.find((a) => a.head.x === x && a.head.y === y);

                return (
                  <TouchableOpacity
                    key={x}
                    style={[
                      styles.cell,
                      {
                        backgroundColor: arrow ? theme.arrowBody : theme.background,
                        borderColor: theme.gridLines,
                      },
                    ]}
                    onPress={() => handleCellPress(x, y)}
                  >
                    {arrow && (
                      <>
                        {arrow.direction === 'UP' && <ArrowUp size={18} color="#FFFFFF" />}
                        {arrow.direction === 'RIGHT' && <ArrowRight size={18} color="#FFFFFF" />}
                        {arrow.direction === 'DOWN' && <ArrowDown size={18} color="#FFFFFF" />}
                        {arrow.direction === 'LEFT' && <ArrowLeft size={18} color="#FFFFFF" />}
                      </>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          ))}
        </View>
      </View>

      {/* Actions */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={[styles.validateButton, { backgroundColor: theme.accent }]}
          onPress={handleValidateAndTest}
        >
          <Check size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
          <Text style={styles.validateButtonText}>Validate Solvability</Text>
        </TouchableOpacity>

        {shareCode && (
          <View style={styles.shareRow}>
            <TouchableOpacity
              style={[styles.playTestButton, { backgroundColor: '#10B981' }]}
              onPress={handleTestPlay}
            >
              <Play size={18} color="#FFFFFF" style={{ marginRight: 6 }} />
              <Text style={styles.shareRowText}>Play</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.shareButton, { backgroundColor: '#0EA5E9' }]}
              onPress={handleShareCode}
            >
              <Share2 size={18} color="#FFFFFF" style={{ marginRight: 6 }} />
              <Text style={styles.shareRowText}>Share Code</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '900',
  },
  headerSubtitle: {
    fontSize: 12,
    fontWeight: '500',
  },
  dirRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    marginVertical: 10,
  },
  dirButton: {
    width: 52,
    height: 52,
    borderRadius: 16,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gridWrapper: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gridCard: {
    borderRadius: 20,
    borderWidth: 2,
    padding: 12,
  },
  gridRow: {
    flexDirection: 'row',
  },
  cell: {
    width: 54,
    height: 54,
    borderRadius: 12,
    borderWidth: 1,
    margin: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomBar: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  validateButton: {
    height: 52,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  validateButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  shareRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
  },
  playTestButton: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shareButton: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shareRowText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});
