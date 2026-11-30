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
import {
  Play,
  Calendar,
  Flame,
  Coins,
  Settings,
  Sparkles,
  Award,
  ChevronRight,
  Infinity,
  Feather,
  Shapes,
} from 'lucide-react-native';
import { useWalletStore } from '../../src/stores/walletStore';
import { useProgressionStore } from '../../src/stores/progressionStore';
import { useSettingsStore } from '../../src/stores/settingsStore';
import { useMissionStore } from '../../src/stores/missionStore';
import { getTheme } from '../../src/constants/themes';
import { LevelManager } from '../../src/game/levels/levelManager';
import { HapticsService } from '../../src/services/haptics/HapticsService';
import { getCurrentWeeklyEvent } from '../../src/game/modes/weeklyEvents';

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
  const weeklyEvent = getCurrentWeeklyEvent();

  const handleContinue = () => {
    HapticsService.mediumTap();
    router.push({
      pathname: '/game',
      params: { levelNumber: nextLevelNumber.toString(), mode: 'classic' },
    });
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Top Header Bar */}
      <View style={styles.topBar}>
        <View style={styles.playerInfo}>
          <View style={[styles.avatarBadge, { backgroundColor: theme.accent }]}>
            <Text style={styles.avatarText}>L{stats.level}</Text>
          </View>
          <View style={{ marginLeft: 10 }}>
            <Text style={[styles.welcomeText, { color: theme.textSecondary }]}>Player</Text>
            <Text style={[styles.levelLabel, { color: theme.textPrimary }]}>Level {stats.level}</Text>
          </View>
        </View>

        <View style={styles.topRightActions}>
          {/* Coins Pill */}
          <TouchableOpacity
            style={[styles.coinsPill, { backgroundColor: theme.cardBackground, borderColor: theme.cardBorder }]}
            onPress={() => router.push('/(tabs)/shop')}
          >
            <Coins size={16} color="#FBBF24" />
            <Text style={[styles.coinsText, { color: theme.textPrimary }]}>{coins}</Text>
          </TouchableOpacity>

          {/* Settings Icon */}
          <TouchableOpacity
            style={[styles.settingsButton, { backgroundColor: theme.cardBackground, borderColor: theme.cardBorder }]}
            onPress={() => router.push('/settings')}
          >
            <Settings size={18} color={theme.textPrimary} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Large Hero: Continue Playing Card */}
        <TouchableOpacity
          style={[
            styles.heroCard,
            { backgroundColor: theme.cardBackground, borderColor: theme.accent },
          ]}
          onPress={handleContinue}
          activeOpacity={0.88}
        >
          <View style={styles.heroHeader}>
            <View>
              <Text style={[styles.chapterTag, { color: theme.accent }]}>
                CHAPTER {chapter.number}
              </Text>
              <Text style={[styles.heroTitle, { color: theme.textPrimary }]}>
                Level {nextLevelNumber}
              </Text>
              <Text style={[styles.heroSubtitle, { color: theme.textSecondary }]}>
                {chapter.title}
              </Text>
            </View>

            <View style={[styles.playFab, { backgroundColor: theme.accent }]}>
              <Play size={28} color="#FFFFFF" fill="#FFFFFF" />
            </View>
          </View>

          <View style={[styles.heroFooter, { borderTopColor: theme.cardBorder }]}>
            <Text style={[styles.heroFooterText, { color: theme.textSecondary }]}>
              Tap to continue your adventure
            </Text>
            <ChevronRight size={16} color={theme.accent} />
          </View>
        </TouchableOpacity>

        {/* Daily Challenge & Streak Bar */}
        <TouchableOpacity
          style={[styles.dailyCard, { backgroundColor: theme.cardBackground, borderColor: theme.cardBorder }]}
          onPress={() => router.push('/(tabs)/daily')}
          activeOpacity={0.85}
        >
          <View style={styles.dailyLeft}>
            <View style={[styles.iconBox, { backgroundColor: 'rgba(14, 165, 233, 0.15)' }]}>
              <Calendar size={22} color="#0EA5E9" />
            </View>
            <View style={{ marginLeft: 12 }}>
              <Text style={[styles.cardTitle, { color: theme.textPrimary }]}>Daily Puzzle</Text>
              <Text style={[styles.cardSubtitle, { color: theme.textSecondary }]}>
                Today's challenge is ready
              </Text>
            </View>
          </View>

          <View style={styles.streakBadge}>
            <Flame size={16} color="#F97316" fill="#F97316" />
            <Text style={styles.streakText}>{stats.currentStreak}d</Text>
          </View>
        </TouchableOpacity>

        {/* Quick Modes Section */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>Popular Modes</Text>
          <TouchableOpacity onPress={() => router.push('/(tabs)/modes')}>
            <Text style={[styles.seeAllText, { color: theme.accent }]}>See All</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.modesRow}>
          {/* Endless */}
          <TouchableOpacity
            style={[styles.quickModeCard, { backgroundColor: theme.cardBackground, borderColor: theme.cardBorder }]}
            onPress={() => router.push({ pathname: '/game', params: { mode: 'endless' } })}
          >
            <Infinity size={24} color="#10B981" />
            <Text style={[styles.modeLabel, { color: theme.textPrimary }]}>Endless</Text>
            <Text style={[styles.modeDesc, { color: theme.textSecondary }]}>Infinite waves</Text>
          </TouchableOpacity>

          {/* Zen */}
          <TouchableOpacity
            style={[styles.quickModeCard, { backgroundColor: theme.cardBackground, borderColor: theme.cardBorder }]}
            onPress={() => router.push({ pathname: '/game', params: { mode: 'zen' } })}
          >
            <Feather size={24} color="#14B8A6" />
            <Text style={[styles.modeLabel, { color: theme.textPrimary }]}>Zen</Text>
            <Text style={[styles.modeDesc, { color: theme.textSecondary }]}>Zero stress</Text>
          </TouchableOpacity>

          {/* Shape Escape */}
          <TouchableOpacity
            style={[styles.quickModeCard, { backgroundColor: theme.cardBackground, borderColor: theme.cardBorder }]}
            onPress={() => router.push({ pathname: '/game', params: { mode: 'shape', shapeName: 'heart' } })}
          >
            <Shapes size={24} color="#EC4899" />
            <Text style={[styles.modeLabel, { color: theme.textPrimary }]}>Shapes</Text>
            <Text style={[styles.modeDesc, { color: theme.textSecondary }]}>Silhouettes</Text>
          </TouchableOpacity>
        </View>

        {/* Weekly Event Highlight */}
        <TouchableOpacity
          style={[styles.eventCard, { borderColor: weeklyEvent.accentColor }]}
          onPress={() => router.push({ pathname: '/game', params: { mode: 'weekly_event' } })}
          activeOpacity={0.88}
        >
          <View style={styles.eventContent}>
            <View style={styles.eventBadge}>
              <Sparkles size={14} color="#FFFFFF" />
              <Text style={styles.eventBadgeText}>WEEKLY EVENT</Text>
            </View>
            <Text style={styles.eventTitle}>{weeklyEvent.title}</Text>
            <Text style={styles.eventSubtitle}>{weeklyEvent.description}</Text>
          </View>
          <ChevronRight size={20} color="#FFFFFF" />
        </TouchableOpacity>

        {/* Daily Mission Progress Preview */}
        <TouchableOpacity
          style={[styles.missionCard, { backgroundColor: theme.cardBackground, borderColor: theme.cardBorder }]}
          onPress={() => router.push('/missions')}
          activeOpacity={0.85}
        >
          <View style={styles.missionHeader}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Award size={18} color="#FBBF24" />
              <Text style={[styles.missionTitle, { color: theme.textPrimary, marginLeft: 8 }]}>
                Daily Missions
              </Text>
            </View>
            <Text style={[styles.missionLink, { color: theme.accent }]}>View All</Text>
          </View>

          {dailyMissions.slice(0, 1).map((m) => (
            <View key={m.id} style={styles.missionProgressItem}>
              <View style={styles.missionInfoRow}>
                <Text style={[styles.missionName, { color: theme.textSecondary }]}>{m.title}</Text>
                <Text style={[styles.missionProgressText, { color: theme.textPrimary }]}>
                  {m.progress} / {m.goal}
                </Text>
              </View>
              <View style={[styles.progressBarBg, { backgroundColor: theme.background }]}>
                <View
                  style={[
                    styles.progressBarFill,
                    {
                      width: `${Math.min(100, (m.progress / m.goal) * 100)}%`,
                      backgroundColor: theme.accent,
                    },
                  ]}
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
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  playerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 14,
  },
  welcomeText: {
    fontSize: 11,
    fontWeight: '500',
  },
  levelLabel: {
    fontSize: 15,
    fontWeight: '700',
  },
  topRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  coinsPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 10,
  },
  coinsText: {
    fontSize: 13,
    fontWeight: '700',
    marginLeft: 6,
  },
  settingsButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 28,
  },
  heroCard: {
    borderRadius: 24,
    borderWidth: 1.5,
    padding: 20,
    marginVertical: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 6,
  },
  heroHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  chapterTag: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 4,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  heroSubtitle: {
    fontSize: 14,
    fontWeight: '500',
    marginTop: 2,
  },
  playFab: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  heroFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    marginTop: 18,
    paddingTop: 12,
  },
  heroFooterText: {
    fontSize: 13,
    fontWeight: '500',
  },
  dailyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    marginVertical: 6,
  },
  dailyLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  cardSubtitle: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: 2,
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(249, 115, 22, 0.15)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  streakText: {
    color: '#F97316',
    fontWeight: '800',
    fontSize: 13,
    marginLeft: 4,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 20,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
  },
  seeAllText: {
    fontSize: 13,
    fontWeight: '700',
  },
  modesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  quickModeCard: {
    width: '31%',
    borderRadius: 18,
    borderWidth: 1,
    padding: 14,
    alignItems: 'center',
  },
  modeLabel: {
    fontSize: 13,
    fontWeight: '700',
    marginTop: 8,
  },
  modeDesc: {
    fontSize: 10,
    fontWeight: '500',
    marginTop: 2,
  },
  eventCard: {
    backgroundColor: '#1E1238',
    borderRadius: 20,
    borderWidth: 1.5,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 18,
  },
  eventContent: {
    flex: 1,
    marginRight: 12,
  },
  eventBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F97316',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    marginBottom: 6,
  },
  eventBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
    marginLeft: 4,
  },
  eventTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '800',
  },
  eventSubtitle: {
    color: '#CBD5E1',
    fontSize: 12,
    marginTop: 2,
  },
  missionCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
    marginTop: 18,
  },
  missionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  missionTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  missionLink: {
    fontSize: 12,
    fontWeight: '700',
  },
  missionProgressItem: {
    marginTop: 4,
  },
  missionInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  missionName: {
    fontSize: 13,
    fontWeight: '500',
  },
  missionProgressText: {
    fontSize: 12,
    fontWeight: '700',
  },
  progressBarBg: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
});
