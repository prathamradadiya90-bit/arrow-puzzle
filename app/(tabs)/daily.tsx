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
import { Calendar as CalendarIcon, Flame, Play, Trophy, CheckCircle2 } from 'lucide-react-native';
import { useProgressionStore } from '../../src/stores/progressionStore';
import { useSettingsStore } from '../../src/stores/settingsStore';
import { getTheme } from '../../src/constants/themes';
import { HapticsService } from '../../src/services/haptics/HapticsService';

export default function DailyChallengeScreen() {
  const router = useRouter();
  const stats = useProgressionStore((state) => state.stats);
  const selectedThemeId = useSettingsStore((state) => state.selectedThemeId);
  const theme = getTheme(selectedThemeId);

  const todayStr = new Date().toISOString().split('T')[0];
  const isCompletedToday = stats.lastPlayedDate === todayStr;

  // Generate calendar days for current month
  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const monthName = today.toLocaleString('default', { month: 'long' });

  const handlePlayDaily = () => {
    HapticsService.mediumTap();
    router.push({
      pathname: '/game',
      params: { mode: 'daily', date: todayStr },
    });
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>Daily Challenge</Text>
        <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>
          One shared deterministic puzzle every 24 hours
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Streak & Today Banner */}
        <View style={[styles.heroBanner, { backgroundColor: theme.cardBackground, borderColor: '#0EA5E9' }]}>
          <View style={styles.bannerRow}>
            <View>
              <Text style={[styles.todayTag, { color: '#0EA5E9' }]}>TODAY'S PUZZLE</Text>
              <Text style={[styles.dateTitle, { color: theme.textPrimary }]}>{todayStr}</Text>
              <Text style={[styles.rewardDesc, { color: theme.textSecondary }]}>
                Reward: 100 Coins + Crown Trophy
              </Text>
            </View>

            <View style={styles.streakIndicator}>
              <Flame size={28} color="#F97316" fill="#F97316" />
              <Text style={styles.streakCount}>{stats.currentStreak} Days</Text>
              <Text style={styles.streakLabel}>Current Streak</Text>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.playButton, { backgroundColor: '#0EA5E9' }]}
            onPress={handlePlayDaily}
            activeOpacity={0.85}
          >
            {isCompletedToday ? (
              <>
                <CheckCircle2 size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
                <Text style={styles.playButtonText}>Replay Completed Puzzle</Text>
              </>
            ) : (
              <>
                <Play size={20} color="#FFFFFF" fill="#FFFFFF" style={{ marginRight: 8 }} />
                <Text style={styles.playButtonText}>Play Daily Challenge</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* Monthly Calendar View */}
        <View style={[styles.calendarCard, { backgroundColor: theme.cardBackground, borderColor: theme.cardBorder }]}>
          <View style={styles.calendarHeader}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <CalendarIcon size={18} color="#0EA5E9" />
              <Text style={[styles.calendarMonth, { color: theme.textPrimary, marginLeft: 8 }]}>
                {monthName} {currentYear}
              </Text>
            </View>
            <View style={styles.trophyPill}>
              <Trophy size={14} color="#FBBF24" />
              <Text style={styles.trophyPillText}>{stats.currentStreak} Cleared</Text>
            </View>
          </View>

          {/* Days Grid */}
          <View style={styles.daysGrid}>
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const dayNum = idx + 1;
              const isToday = dayNum === today.getDate();
              const isPast = dayNum < today.getDate();

              return (
                <View
                  key={dayNum}
                  style={[
                    styles.dayCell,
                    {
                      backgroundColor: isToday
                        ? '#0EA5E9'
                        : isPast && idx < stats.currentStreak
                        ? 'rgba(14, 165, 233, 0.2)'
                        : theme.background,
                      borderColor: isToday ? '#38BDF8' : theme.cardBorder,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.dayNumber,
                      {
                        color: isToday ? '#FFFFFF' : theme.textPrimary,
                        fontWeight: isToday ? '800' : '600',
                      },
                    ]}
                  >
                    {dayNum}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>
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
    fontWeight: '900',
    letterSpacing: 0.5,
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
  heroBanner: {
    borderRadius: 24,
    borderWidth: 1.5,
    padding: 20,
    marginVertical: 10,
  },
  bannerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  todayTag: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
  },
  dateTitle: {
    fontSize: 22,
    fontWeight: '900',
    marginTop: 2,
  },
  rewardDesc: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: 4,
  },
  streakIndicator: {
    alignItems: 'center',
    backgroundColor: 'rgba(249, 115, 22, 0.12)',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
  },
  streakCount: {
    color: '#F97316',
    fontSize: 16,
    fontWeight: '900',
    marginTop: 2,
  },
  streakLabel: {
    color: '#94A3B8',
    fontSize: 10,
    fontWeight: '600',
  },
  playButton: {
    height: 52,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  calendarCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
    marginTop: 14,
  },
  calendarHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  calendarMonth: {
    fontSize: 16,
    fontWeight: '800',
  },
  trophyPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(251, 191, 36, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  trophyPillText: {
    color: '#FBBF24',
    fontSize: 11,
    fontWeight: '700',
    marginLeft: 4,
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  dayCell: {
    width: '12%',
    aspectRatio: 1,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayNumber: {
    fontSize: 12,
  },
});
