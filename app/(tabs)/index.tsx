import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import Svg, { Path, Polygon, Rect } from 'react-native-svg';
import {
  Play,
  Calendar,
  Flame,
  Coins,
  Settings,
  ChevronRight,
  Infinity,
  Feather,
  Shapes,
  Award,
} from 'lucide-react-native';
import { useWalletStore } from '../../src/stores/walletStore';
import { useProgressionStore } from '../../src/stores/progressionStore';
import { useSettingsStore } from '../../src/stores/settingsStore';
import { useMissionStore } from '../../src/stores/missionStore';
import { getTheme } from '../../src/constants/themes';
import { LevelManager } from '../../src/game/levels/levelManager';
import { HapticsService } from '../../src/services/haptics/HapticsService';
import { BrandMark, ProgressIndicator } from '../../src/components/ui/DesignSystem';
import { SPACING, RADII, BORDER_WIDTHS, TYPOGRAPHY } from '../../src/theme/tokens';

/**
 * Miniature flat SVG puzzle preview illustrating real arrow escape geometry.
 */
const MiniPuzzleIllustration: React.FC<{ accent: string; muted: string; bg: string }> = ({
  accent,
  muted,
  bg,
}) => (
  <Svg width={76} height={76} viewBox="0 0 76 76">
    <Rect x={2} y={2} width={72} height={72} rx={12} fill={bg} stroke={muted} strokeWidth={1} />
    {/* Arrow 1: Horizontal right */}
    <Path d="M16 24 L48 24" stroke={accent} strokeWidth={5} strokeLinecap="round" />
    <Polygon points="56,24 46,18 46,30" fill={accent} />
    {/* Arrow 2: L-bent up */}
    <Path
      d="M24 56 L24 40 L40 40"
      fill="none"
      stroke={muted}
      strokeWidth={5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Polygon points="48,40 38,34 38,46" fill={muted} />
    {/* Arrow 3: Vertical down */}
    <Path d="M56 36 L56 54" stroke={accent} strokeWidth={5} strokeLinecap="round" />
    <Polygon points="56,62 50,52 62,52" fill={accent} />
  </Svg>
);

export default function HomeScreen() {
  const router = useRouter();
  const coins = useWalletStore((state) => state.coins);
  const stats = useProgressionStore((state) => state.stats);
  const getHighestLevel = useProgressionStore((state) => state.getHighestLevelCompleted);
  const selectedThemeId = useSettingsStore((state) => state.selectedThemeId);
  const dailyMissions = useMissionStore((state) => state.dailyMissions);
  const theme = getTheme(selectedThemeId);

  const nextLevelNumber = Math.max(1, getHighestLevel() + 1);
  const chapter = LevelManager.getChapterForLevel(nextLevelNumber);

  const handleContinue = () => {
    HapticsService.mediumTap();
    router.push({
      pathname: '/game',
      params: { levelNumber: nextLevelNumber.toString(), mode: 'classic' },
    });
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Compact Brand & Status Header */}
      <View style={styles.topBar}>
        <View style={styles.brandRow}>
          <BrandMark size={30} color="#FFFFFF" accent={theme.accent} />
          <View style={{ marginLeft: SPACING.md }}>
            <Text style={[TYPOGRAPHY.sectionHeading, { color: theme.textPrimary }]}>
              Arrow Escape
            </Text>
            <Text style={[TYPOGRAPHY.caption, { color: theme.textSecondary }]}>
              LEVEL {stats.level} PLAYER
            </Text>
          </View>
        </View>

        <View style={styles.topRightActions}>
          <TouchableOpacity
            accessibilityLabel="Open store"
            style={[
              styles.coinsPill,
              { backgroundColor: theme.cardBackground, borderColor: theme.cardBorder },
            ]}
            onPress={() => router.push('/(tabs)/shop')}
          >
            <Coins size={15} color={theme.arrowKey} strokeWidth={2} />
            <Text style={[TYPOGRAPHY.counter, { color: theme.textPrimary, marginLeft: 6 }]}>
              {coins}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            accessibilityLabel="Settings"
            style={[
              styles.settingsButton,
              { backgroundColor: theme.cardBackground, borderColor: theme.cardBorder },
            ]}
            onPress={() => router.push('/settings')}
          >
            <Settings size={18} color={theme.textPrimary} strokeWidth={2} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Primary Continue Playing Surface */}
        <TouchableOpacity
          style={[
            styles.heroCard,
            { backgroundColor: theme.cardBackground, borderColor: theme.cardBorder },
          ]}
          onPress={handleContinue}
          activeOpacity={0.85}
        >
          <View style={styles.heroBody}>
            <View style={{ flex: 1, paddingRight: SPACING.md }}>
              <Text style={[TYPOGRAPHY.caption, { color: theme.accent }]}>
                CHAPTER {chapter.number} · {chapter.title.toUpperCase()}
              </Text>
              <Text style={[TYPOGRAPHY.display, { color: theme.textPrimary, marginTop: SPACING.xs }]}>
                Level {nextLevelNumber}
              </Text>
              <View style={[styles.continueBadge, { backgroundColor: theme.accent }]}>
                <Play size={14} color="#FFFFFF" fill="#FFFFFF" />
                <Text style={[TYPOGRAPHY.buttonLabel, { color: '#FFFFFF', marginLeft: 6, fontSize: 13 }]}>
                  Continue Playing
                </Text>
              </View>
            </View>

            <MiniPuzzleIllustration
              accent={theme.accent}
              muted={theme.cardBorder}
              bg={theme.background}
            />
          </View>
        </TouchableOpacity>

        {/* Daily Challenge Row */}
        <TouchableOpacity
          style={[
            styles.flatRowCard,
            { backgroundColor: theme.cardBackground, borderColor: theme.cardBorder },
          ]}
          onPress={() => router.push('/(tabs)/daily')}
          activeOpacity={0.85}
        >
          <View style={styles.rowLeft}>
            <View style={[styles.iconSquare, { backgroundColor: theme.background }]}>
              <Calendar size={20} color={theme.accent} strokeWidth={2} />
            </View>
            <View style={{ marginLeft: SPACING.md }}>
              <Text style={[TYPOGRAPHY.sectionHeading, { color: theme.textPrimary }]}>
                Daily Puzzle
              </Text>
              <Text style={[TYPOGRAPHY.secondary, { color: theme.textSecondary }]}>
                Shared puzzle refreshed every 24h
              </Text>
            </View>
          </View>

          <View style={[styles.streakPill, { backgroundColor: theme.background }]}>
            <Flame size={14} color={theme.arrowKey} strokeWidth={2} />
            <Text style={[TYPOGRAPHY.counter, { color: theme.textPrimary, marginLeft: 4, fontSize: 13 }]}>
              {stats.currentStreak}d
            </Text>
          </View>
        </TouchableOpacity>

        {/* Quick Modes */}
        <View style={styles.sectionHeader}>
          <Text style={[TYPOGRAPHY.sectionHeading, { color: theme.textPrimary }]}>Modes</Text>
          <TouchableOpacity onPress={() => router.push('/(tabs)/modes')}>
            <Text style={[TYPOGRAPHY.secondary, { color: theme.accent, fontWeight: '600' }]}>
              All Modes
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.modesRow}>
          <TouchableOpacity
            style={[
              styles.quickModeTile,
              { backgroundColor: theme.cardBackground, borderColor: theme.cardBorder },
            ]}
            onPress={() => router.push({ pathname: '/game', params: { mode: 'endless' } })}
          >
            <Infinity size={20} color={theme.accent} strokeWidth={2} />
            <Text style={[TYPOGRAPHY.buttonLabel, { color: theme.textPrimary, marginTop: SPACING.sm, fontSize: 14 }]}>
              Endless
            </Text>
            <Text style={[TYPOGRAPHY.secondary, { color: theme.textSecondary, fontSize: 11 }]}>
              Infinite
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.quickModeTile,
              { backgroundColor: theme.cardBackground, borderColor: theme.cardBorder },
            ]}
            onPress={() => router.push({ pathname: '/game', params: { mode: 'zen' } })}
          >
            <Feather size={20} color={theme.successGlow} strokeWidth={2} />
            <Text style={[TYPOGRAPHY.buttonLabel, { color: theme.textPrimary, marginTop: SPACING.sm, fontSize: 14 }]}>
              Zen
            </Text>
            <Text style={[TYPOGRAPHY.secondary, { color: theme.textSecondary, fontSize: 11 }]}>
              Relaxed
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.quickModeTile,
              { backgroundColor: theme.cardBackground, borderColor: theme.cardBorder },
            ]}
            onPress={() => router.push({ pathname: '/game', params: { mode: 'shape', shapeName: 'heart' } })}
          >
            <Shapes size={20} color={theme.arrowKey} strokeWidth={2} />
            <Text style={[TYPOGRAPHY.buttonLabel, { color: theme.textPrimary, marginTop: SPACING.sm, fontSize: 14 }]}>
              Shapes
            </Text>
            <Text style={[TYPOGRAPHY.secondary, { color: theme.textSecondary, fontSize: 11 }]}>
              Silhouettes
            </Text>
          </TouchableOpacity>
        </View>

        {/* Compact Daily Missions */}
        <TouchableOpacity
          style={[
            styles.missionRowCard,
            { backgroundColor: theme.cardBackground, borderColor: theme.cardBorder },
          ]}
          onPress={() => router.push('/missions')}
          activeOpacity={0.85}
        >
          <View style={styles.missionHeader}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Award size={18} color={theme.arrowKey} strokeWidth={2} />
              <Text style={[TYPOGRAPHY.sectionHeading, { color: theme.textPrimary, marginLeft: SPACING.sm }]}>
                Daily Missions
              </Text>
            </View>
            <ChevronRight size={18} color={theme.textSecondary} />
          </View>

          {dailyMissions.slice(0, 1).map((m) => (
            <View key={m.id} style={{ marginTop: SPACING.md }}>
              <View style={styles.missionInfoRow}>
                <Text style={[TYPOGRAPHY.secondary, { color: theme.textSecondary }]}>{m.title}</Text>
                <Text style={[TYPOGRAPHY.counter, { color: theme.textPrimary, fontSize: 12 }]}>
                  {m.progress} / {m.goal}
                </Text>
              </View>
              <View style={{ marginTop: SPACING.xs }}>
                <ProgressIndicator
                  progress={m.goal > 0 ? m.progress / m.goal : 0}
                  color={theme.accent}
                  trackColor={theme.gridLines}
                  height={4}
                />
              </View>
            </View>
          ))}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  topRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  coinsPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    height: 36,
    borderRadius: RADII.md,
    borderWidth: BORDER_WIDTHS.hairline,
    marginRight: SPACING.sm,
  },
  settingsButton: {
    width: 36,
    height: 36,
    borderRadius: RADII.md,
    borderWidth: BORDER_WIDTHS.hairline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingHorizontal: SPACING.xl,
    paddingBottom: SPACING.xxl,
  },
  heroCard: {
    borderRadius: RADII.lg,
    borderWidth: BORDER_WIDTHS.hairline,
    padding: SPACING.xl,
    marginBottom: SPACING.md,
  },
  heroBody: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  continueBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: SPACING.md,
    height: 36,
    borderRadius: RADII.sm,
    marginTop: SPACING.md,
  },
  flatRowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: RADII.md,
    borderWidth: BORDER_WIDTHS.hairline,
    padding: SPACING.lg,
    marginBottom: SPACING.xl,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconSquare: {
    width: 40,
    height: 40,
    borderRadius: RADII.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  streakPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADII.sm,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  modesRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.xl,
  },
  quickModeTile: {
    flex: 1,
    borderRadius: RADII.md,
    borderWidth: BORDER_WIDTHS.hairline,
    paddingVertical: SPACING.lg,
    paddingHorizontal: SPACING.md,
    alignItems: 'flex-start',
  },
  missionRowCard: {
    borderRadius: RADII.md,
    borderWidth: BORDER_WIDTHS.hairline,
    padding: SPACING.lg,
  },
  missionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  missionInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});
