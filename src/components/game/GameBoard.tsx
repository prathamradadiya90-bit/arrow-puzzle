import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableWithoutFeedback,
  GestureResponderEvent,
  Animated,
} from 'react-native';
import Svg, {
  Path,
  Circle,
  Polygon,
  Rect,
  G,
  Line,
  Text as SvgText,
} from 'react-native-svg';
import { ArrowDefinition, Coord, Direction } from '../../types/game';
import { useGameStore } from '../../stores/gameStore';
import { useSettingsStore } from '../../stores/settingsStore';
import { getTheme } from '../../constants/themes';
import { HapticsService } from '../../services/haptics/HapticsService';
import { AudioService } from '../../services/audio/AudioService';
import { coordToString } from '../../constants/directions';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface GameBoardProps {
  onLevelComplete?: () => void;
}

export const GameBoard: React.FC<GameBoardProps> = () => {
  const gameState = useGameStore((state) => state.gameState);
  const blockerHighlights = useGameStore((state) => state.blockerHighlights);
  const hintHighlight = useGameStore((state) => state.hintHighlight);
  const pathPreview = useGameStore((state) => state.pathPreview);
  const tapArrow = useGameStore((state) => state.tapArrow);
  const rotateArrow = useGameStore((state) => state.rotateArrow);
  const finishEscape = useGameStore((state) => state.finishEscapeAnimation);

  const selectedThemeId = useSettingsStore((state) => state.selectedThemeId);
  const theme = getTheme(selectedThemeId);

  // Shake animation for blocked arrows
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const animTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (animTimerRef.current) {
        clearTimeout(animTimerRef.current);
      }
    };
  }, []);

  if (!gameState) return null;

  const {
    width: gridWidth,
    height: gridHeight,
    arrows,
    removedArrowIds,
    boardMask,
    mysteryArtwork,
    revealedCells,
    rescueObjective,
    bossConfig,
    activeComboTier,
    combo,
  } = gameState;
  const removedSet = new Set(removedArrowIds);
  const revealedSet = new Set(revealedCells || []);

  // Calculate cell size
  const maxBoardDim = Math.max(gridWidth, gridHeight);
  const boardPadding = 16;
  const availableWidth = Math.min(SCREEN_WIDTH - 32, 420);
  const cellSize = (availableWidth - boardPadding * 2) / maxBoardDim;
  const boardPixelWidth = cellSize * gridWidth;
  const boardPixelHeight = cellSize * gridHeight;

  const triggerShake = () => {
    shakeAnim.setValue(0);
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 8, duration: 40, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -8, duration: 40, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 6, duration: 40, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -6, duration: 40, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 40, useNativeDriver: true }),
    ]).start();
  };

  const handleBoardTouch = (e: GestureResponderEvent) => {
    const { locationX, locationY } = e.nativeEvent;
    const gridX = Math.floor(locationX / cellSize);
    const gridY = Math.floor(locationY / cellSize);

    // Find arrow occupied at (gridX, gridY)
    for (const arrow of Object.values(arrows)) {
      if (removedSet.has(arrow.id)) continue;
      const touchesSegment = arrow.segments.some((s) => s.x === gridX && s.y === gridY);
      if (touchesSegment) {
        // Tap this arrow
        const result = tapArrow(arrow.id);
        if (result.success && result.escaped) {
          const updatedCombo = useGameStore.getState().gameState?.combo || 1;
          AudioService.playEscape(updatedCombo);
          HapticsService.mediumTap();
          if (animTimerRef.current) clearTimeout(animTimerRef.current);
          animTimerRef.current = setTimeout(() => {
            finishEscape(arrow.id);
          }, 350);
        } else if (arrow.canRotate && rotateArrow(arrow.id)) {
          AudioService.playUndo();
          HapticsService.lightTap();
        } else {
          // Blocked!
          AudioService.playBlocked();
          HapticsService.warning();
          triggerShake();
        }
        break;
      }
    }
  };

  /**
   * Helper to draw clear arrowhead polygon for direction
   */
  const renderArrowhead = (headCenter: { x: number; y: number }, dir: Direction, color: string) => {
    const size = cellSize * 0.38;
    const { x, y } = headCenter;
    let points = '';

    switch (dir) {
      case 'UP':
        points = `${x},${y - size} ${x - size * 0.8},${y + size * 0.4} ${x + size * 0.8},${y + size * 0.4}`;
        break;
      case 'DOWN':
        points = `${x},${y + size} ${x - size * 0.8},${y - size * 0.4} ${x + size * 0.8},${y - size * 0.4}`;
        break;
      case 'LEFT':
        points = `${x - size},${y} ${x + size * 0.4},${y - size * 0.8} ${x + size * 0.4},${y + size * 0.8}`;
        break;
      case 'RIGHT':
        points = `${x + size},${y} ${x - size * 0.4},${y - size * 0.8} ${x - size * 0.4},${y + size * 0.8}`;
        break;
    }

    return <Polygon points={points} fill={color} />;
  };

  /**
   * Renders arrow body path
   */
  const renderArrow = (arrow: ArrowDefinition) => {
    if (removedSet.has(arrow.id)) return null;

    const isBlocked = blockerHighlights.arrowIds.includes(arrow.id);
    const isHinted = hintHighlight?.arrowId === arrow.id;

    let bodyColor = theme.arrowBody;
    let headColor = theme.arrowHead;

    if (arrow.isLocked) {
      bodyColor = theme.arrowLocked;
      headColor = theme.arrowLocked;
    } else if (arrow.isKey) {
      bodyColor = theme.arrowKey;
      headColor = theme.arrowKey;
    } else if (arrow.canRotate) {
      bodyColor = theme.arrowRotatable;
      headColor = theme.arrowRotatable;
    } else if (arrow.isSwitch) {
      bodyColor = '#38BDF8';
      headColor = '#38BDF8';
    }

    if (isBlocked) {
      bodyColor = theme.blockerWarning;
      headColor = theme.blockerWarning;
    } else if (isHinted) {
      bodyColor = theme.accent;
      headColor = '#FFFFFF';
    }

    const strokeWidth = cellSize * 0.32;
    const headCoord = arrow.head;
    const headPixel = {
      x: headCoord.x * cellSize + cellSize / 2,
      y: headCoord.y * cellSize + cellSize / 2,
    };

    // Build SVG path data for multi-segment arrows
    let pathD = '';
    arrow.segments.forEach((seg, idx) => {
      const px = seg.x * cellSize + cellSize / 2;
      const py = seg.y * cellSize + cellSize / 2;
      if (idx === 0) {
        pathD += `M ${px} ${py}`;
      } else {
        pathD += ` L ${px} ${py}`;
      }
    });

    return (
      <G key={arrow.id}>
        {/* Glow for hinted arrow */}
        {isHinted && (
          <Circle
            cx={headPixel.x}
            cy={headPixel.y}
            r={cellSize * 0.55}
            fill="none"
            stroke={theme.successGlow}
            strokeWidth={3}
            strokeDasharray="4,4"
          />
        )}

        {/* Arrow body line */}
        {arrow.segments.length > 1 && (
          <Path
            d={pathD}
            fill="none"
            stroke={bodyColor}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Arrow tail dot if single segment */}
        {arrow.segments.length === 1 && (
          <Circle
            cx={headPixel.x}
            cy={headPixel.y}
            r={strokeWidth / 2}
            fill={bodyColor}
          />
        )}

        {/* Distinct Arrowhead */}
        {renderArrowhead(headPixel, arrow.direction, headColor)}

        {/* Key Icon Emblem */}
        {arrow.isKey && (
          <Circle
            cx={headPixel.x}
            cy={headPixel.y}
            r={cellSize * 0.16}
            fill="#FEF08A"
          />
        )}

        {/* Lock Icon Emblem */}
        {arrow.isLocked && (
          <Rect
            x={headPixel.x - cellSize * 0.12}
            y={headPixel.y - cellSize * 0.12}
            width={cellSize * 0.24}
            height={cellSize * 0.24}
            rx={cellSize * 0.04}
            fill="#EF4444"
          />
        )}

        {/* Switch Icon Emblem */}
        {arrow.isSwitch && (
          <Circle
            cx={headPixel.x}
            cy={headPixel.y}
            r={cellSize * 0.15}
            fill="#38BDF8"
          />
        )}
      </G>
    );
  };

  /**
   * Renders dotted trail for swept path preview or hint path
   */
  const renderPathPreview = () => {
    const activePath = pathPreview || hintHighlight?.sweptPath;
    if (!activePath || activePath.length === 0) return null;

    return (
      <G>
        {activePath.map((pt, idx) => (
          <Circle
            key={`preview_${idx}`}
            cx={pt.x * cellSize + cellSize / 2}
            cy={pt.y * cellSize + cellSize / 2}
            r={cellSize * 0.12}
            fill={theme.successGlow}
            opacity={0.7}
          />
        ))}
      </G>
    );
  };

  /**
   * Renders Rescue Character Token (Section 65)
   */
  const renderRescueTarget = () => {
    if (!rescueObjective) return null;
    const { targetCoord, characterEmoji, exitDirection, isRescued } = rescueObjective;
    if (isRescued) return null;

    const px = targetCoord.x * cellSize + cellSize / 2;
    const py = targetCoord.y * cellSize + cellSize / 2;

    return (
      <G key="rescue_target">
        {/* Glow halo */}
        <Circle
          cx={px}
          cy={py}
          r={cellSize * 0.44}
          fill="rgba(244, 63, 94, 0.2)"
          stroke="#F43F5E"
          strokeWidth={2}
        />
        {/* Emoji label */}
        <SvgText
          x={px}
          y={py + cellSize * 0.15}
          fontSize={cellSize * 0.48}
          textAnchor="middle"
        >
          {characterEmoji}
        </SvgText>
        {/* Exit direction indicator */}
        {renderArrowhead(
          {
            x: px + (exitDirection === 'RIGHT' ? cellSize * 0.4 : exitDirection === 'LEFT' ? -cellSize * 0.4 : 0),
            y: py + (exitDirection === 'DOWN' ? cellSize * 0.4 : exitDirection === 'UP' ? -cellSize * 0.4 : 0),
          },
          exitDirection,
          '#F43F5E'
        )}
      </G>
    );
  };

  return (
    <View style={{ alignItems: 'center' }}>
      {/* Boss Health Bar (Section 66) */}
      {bossConfig && (
        <View style={[styles.bossHeader, { backgroundColor: theme.cardBackground, borderColor: '#8B5CF6' }]}>
          <Text style={styles.bossAvatar}>{bossConfig.avatar}</Text>
          <View style={{ flex: 1, marginHorizontal: 10 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={[styles.bossName, { color: theme.textPrimary }]}>{bossConfig.name}</Text>
              <Text style={[styles.bossHealthText, { color: '#8B5CF6' }]}>
                {bossConfig.currentHealth} / {bossConfig.maxHealth}
              </Text>
            </View>
            <View style={[styles.bossHealthTrack, { backgroundColor: theme.background }]}>
              <View
                style={[
                  styles.bossHealthFill,
                  {
                    width: `${(bossConfig.currentHealth / bossConfig.maxHealth) * 100}%`,
                    backgroundColor: '#8B5CF6',
                  },
                ]}
              />
            </View>
          </View>
        </View>
      )}

      {/* Combo Tier Float Banner (Section 67) */}
      {activeComboTier && combo >= 3 && (
        <View style={styles.comboBanner}>
          <Text style={styles.comboBannerText}>
            🔥 {activeComboTier} ({combo}x Combo)
          </Text>
        </View>
      )}

      <Animated.View
        style={[
          styles.container,
          {
            width: boardPixelWidth + boardPadding * 2,
            height: boardPixelHeight + boardPadding * 2,
            backgroundColor: theme.boardBackground,
            borderColor: theme.boardBorder,
            transform: [{ translateX: shakeAnim }],
          },
        ]}
      >
        <TouchableWithoutFeedback onPress={handleBoardTouch}>
          <View style={{ width: boardPixelWidth, height: boardPixelHeight }}>
            <Svg width={boardPixelWidth} height={boardPixelHeight}>
              {/* Grid background & masks & Mystery artwork tiles */}
              {Array.from({ length: gridHeight }).map((_, y) =>
                Array.from({ length: gridWidth }).map((_, x) => {
                  const isPlayable = !boardMask || (boardMask.cells[y] && boardMask.cells[y][x]);
                  if (!isPlayable) return null;

                  const coordKey = `${x},${y}`;
                  const isRevealed = revealedSet.has(coordKey);
                  const artColor = mysteryArtwork?.gridColors[y]?.[x];

                  let cellColor = theme.background;
                  let cellOpacity = 0.6;

                  if (mysteryArtwork && artColor) {
                    if (isRevealed) {
                      cellColor = artColor;
                      cellOpacity = 1.0;
                    } else {
                      cellColor = '#1E293B';
                      cellOpacity = 0.85;
                    }
                  }

                  return (
                    <Rect
                      key={`cell_${x}_${y}`}
                      x={x * cellSize + 2}
                      y={y * cellSize + 2}
                      width={cellSize - 4}
                      height={cellSize - 4}
                      rx={cellSize * 0.15}
                      fill={cellColor}
                      opacity={cellOpacity}
                    />
                  );
                })
              )}

              {/* Path preview */}
              {renderPathPreview()}

              {/* Rescue Target Token */}
              {renderRescueTarget()}

              {/* All active arrows */}
              {Object.values(arrows).map((arrow) => renderArrow(arrow))}
            </Svg>
          </View>
        </TouchableWithoutFeedback>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 24,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
  },
  bossHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '90%',
    maxWidth: 380,
    borderRadius: 16,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginBottom: 6,
  },
  bossAvatar: {
    fontSize: 24,
  },
  bossName: {
    fontSize: 13,
    fontWeight: '800',
  },
  bossHealthText: {
    fontSize: 12,
    fontWeight: '800',
  },
  bossHealthTrack: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    marginTop: 4,
  },
  bossHealthFill: {
    height: '100%',
    borderRadius: 4,
  },
  comboBanner: {
    backgroundColor: '#EC4899',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 14,
    marginBottom: 4,
    shadowColor: '#EC4899',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.5,
    shadowRadius: 6,
    elevation: 4,
  },
  comboBannerText: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 13,
    letterSpacing: 0.5,
  },
});
