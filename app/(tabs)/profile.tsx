import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Award, Star, Flame, CheckCircle, Target, Zap, Clock, Shield } from 'lucide-react-native';
import { useProgressionStore } from '../../src/stores/progressionStore';
import { useSettingsStore } from '../../src/stores/settingsStore';
import { getTheme } from '../../src/constants/themes';

interface Achievement {
  id: string;
  title: string;
  description: string;
  rewardCoins: number;
  isUnlocked: boolean;
  progress: number;
  goal: number;
}

export default function ProfileScreen() {
  const stats = useProgressionStore((state) => state.stats);
  const getTotalStars = useProgressionStore((state) => state.getTotalStars);
  const selectedThemeId = useSettingsStore((state) => state.selectedThemeId);
  const theme = getTheme(selectedThemeId);

  const totalStars = getTotalStars();

  const achievements: Achievement[] = [
    {
      id: 'first_escape',
      title: 'First Escape',
      description: 'Solve your very first puzzle',
      rewardCoins: 50,
      isUnlocked: stats.totalPuzzlesSolved >= 1,
      progress: Math.min(1, stats.totalPuzzlesSolved),
      goal: 1,
    },
    {
      id: 'arrow_apprentice',
      title: 'Arrow Apprentice',
      description: 'Complete 10 levels',
      rewardCoins: 100,
      isUnlocked: stats.totalPuzzlesSolved >= 10,
      progress: Math.min(10, stats.totalPuzzlesSolved),
      goal: 10,
    },
    {
      id: 'streak_warrior',
      title: 'Streak Warrior',
      description: 'Maintain a 7-day daily challenge streak',
      rewardCoins: 250,
      isUnlocked: stats.bestStreak >= 7,
      progress: Math.min(7, stats.bestStreak),
      goal: 7,
    },
    {
      id: 'star_collector',
      title: 'Star Collector',
      description: 'Collect 50 stars',
      rewardCoins: 300,
      isUnlocked: totalStars >= 50,
      progress: Math.min(50, totalStars),
      goal: 50,
    },
    {
      id: 'perfectionist',
      title: 'Flawless Mind',
      description: 'Complete 25 levels with 3 stars',
      rewardCoins: 400,
      isUnlocked: stats.perfectLevelsCount >= 25,
      progress: Math.min(25, stats.perfectLevelsCount),
      goal: 25,
    },
    {
      id: 'puzzle_master',
      title: 'Puzzle Grandmaster',
      description: 'Complete 100 levels',
      rewardCoins: 1000,
      isUnlocked: stats.totalPuzzlesSolved >= 100,
      progress: Math.min(100, stats.totalPuzzlesSolved),
      goal: 100,
    },
  ];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>Profile</Text>
        <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>
          Your records, XP and achievements
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Player Level Card */}
        <View style={[styles.playerCard, { backgroundColor: theme.cardBackground, borderColor: theme.cardBorder }]}>
          <View style={styles.playerTop}>
            <View style={[styles.levelBigBadge, { backgroundColor: theme.accent }]}>
              <Text style={styles.levelBigText}>L{stats.level}</Text>
            </View>
            <View style={{ marginLeft: 16 }}>
              <Text style={[styles.playerName, { color: theme.textPrimary }]}>Master Thinker</Text>
              <Text style={[styles.xpText, { color: theme.accent }]}>{stats.xp} Total XP</Text>
            </View>
          </View>
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <View style={[styles.statBox, { backgroundColor: theme.cardBackground, borderColor: theme.cardBorder }]}>
            <CheckCircle size={22} color="#10B981" />
            <Text style={[styles.statVal, { color: theme.textPrimary }]}>{stats.totalPuzzlesSolved}</Text>
            <Text style={[styles.statDesc, { color: theme.textSecondary }]}>Solved</Text>
          </View>

          <View style={[styles.statBox, { backgroundColor: theme.cardBackground, borderColor: theme.cardBorder }]}>
            <Star size={22} color="#FBBF24" fill="#FBBF24" />
            <Text style={[styles.statVal, { color: theme.textPrimary }]}>{totalStars}</Text>
            <Text style={[styles.statDesc, { color: theme.textSecondary }]}>Total Stars</Text>
          </View>

          <View style={[styles.statBox, { backgroundColor: theme.cardBackground, borderColor: theme.cardBorder }]}>
            <Flame size={22} color="#F97316" fill="#F97316" />
            <Text style={[styles.statVal, { color: theme.textPrimary }]}>{stats.bestStreak}d</Text>
            <Text style={[styles.statDesc, { color: theme.textSecondary }]}>Best Streak</Text>
          </View>

          <View style={[styles.statBox, { backgroundColor: theme.cardBackground, borderColor: theme.cardBorder }]}>
            <Zap size={22} color="#8B5CF6" />
            <Text style={[styles.statVal, { color: theme.textPrimary }]}>{stats.perfectLevelsCount}</Text>
            <Text style={[styles.statDesc, { color: theme.textSecondary }]}>Flawless</Text>
          </View>
        </View>

        {/* Achievements Section */}
        <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>Achievements</Text>

        {achievements.map((item) => (
          <View
            key={item.id}
            style={[
              styles.achievementCard,
              {
                backgroundColor: theme.cardBackground,
                borderColor: item.isUnlocked ? '#10B981' : theme.cardBorder,
              },
            ]}
          >
            <View style={styles.achieveLeft}>
              <View
                style={[
                  styles.achieveIconBox,
                  { backgroundColor: item.isUnlocked ? '#10B981' : '#334155' },
                ]}
              >
                <Award size={20} color="#FFFFFF" />
              </View>

              <View style={{ marginLeft: 12, flex: 1 }}>
                <Text style={[styles.achieveTitle, { color: theme.textPrimary }]}>
                  {item.title}
                </Text>
                <Text style={[styles.achieveDesc, { color: theme.textSecondary }]}>
                  {item.description}
                </Text>

                <View style={[styles.progressTrack, { backgroundColor: theme.background }]}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width: `${(item.progress / item.goal) * 100}%`,
                        backgroundColor: item.isUnlocked ? '#10B981' : theme.accent,
                      },
                    ]}
                  />
                </View>
              </View>
            </View>

            <View style={styles.achieveRight}>
              <Text style={[styles.coinReward, { color: '#FBBF24' }]}>+{item.rewardCoins}</Text>
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '700',
  },
  headerSubtitle: {
    fontSize: 14,
    fontWeight: '500',
    marginTop: 2,
  },
  scroll: {
    paddingHorizontal: 20,
    paddingBottom: 28,
  },
  playerCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
    marginVertical: 10,
  },
  playerTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  levelBigBadge: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  levelBigText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '700',
  },
  playerName: {
    fontSize: 18,
    fontWeight: '800',
  },
  xpText: {
    fontSize: 13,
    fontWeight: '700',
    marginTop: 2,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginVertical: 10,
  },
  statBox: {
    width: '48%',
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    alignItems: 'center',
  },
  statVal: {
    fontSize: 20,
    fontWeight: '700',
    marginTop: 6,
  },
  statDesc: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    marginTop: 18,
    marginBottom: 12,
  },
  achievementCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 18,
    borderWidth: 1,
    padding: 14,
    marginBottom: 10,
  },
  achieveLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 10,
  },
  achieveIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  achieveTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  achieveDesc: {
    fontSize: 11,
    marginTop: 2,
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
    marginTop: 6,
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  achieveRight: {
    alignItems: 'flex-end',
  },
  coinReward: {
    fontSize: 13,
    fontWeight: '800',
  },
});
