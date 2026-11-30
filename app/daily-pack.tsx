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
import { ChevronLeft, Play, Crown, CheckCircle2, Coins } from 'lucide-react-native';
import { DAILY_PACK_STRUCTURE } from '../src/game/daily/dailyPackManager';
import { useSettingsStore } from '../src/stores/settingsStore';
import { getTheme } from '../src/constants/themes';
import { HapticsService } from '../src/services/haptics/HapticsService';

export default function DailyPackScreen() {
  const router = useRouter();
  const selectedThemeId = useSettingsStore((state) => state.selectedThemeId);
  const theme = getTheme(selectedThemeId);

  const todayStr = new Date().toISOString().split('T')[0];

  const handlePlayIndex = (puzzleIndex: number) => {
    HapticsService.mediumTap();
    router.push({
      pathname: '/game',
      params: { mode: 'daily_pack', levelNumber: puzzleIndex.toString(), date: todayStr },
    });
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <TouchableOpacity
          style={[styles.backButton, { backgroundColor: theme.cardBackground, borderColor: theme.cardBorder }]}
          onPress={() => router.back()}
        >
          <ChevronLeft size={22} color={theme.textPrimary} />
        </TouchableOpacity>
        <View style={{ marginLeft: 14 }}>
          <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>Daily Puzzle Pack</Text>
          <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>
            5 Challenges • Complete all for Grand Crown
          </Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Crown Bonus Card */}
        <View style={[styles.crownCard, { backgroundColor: theme.cardBackground, borderColor: '#FBBF24' }]}>
          <View style={styles.crownRow}>
            <Crown size={32} color="#FBBF24" />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={[styles.crownTitle, { color: theme.textPrimary }]}>Daily Pack Crown</Text>
              <Text style={[styles.crownDesc, { color: theme.textSecondary }]}>
                Complete all 5 puzzles today to earn +300 bonus coins and the daily completion crown.
              </Text>
            </View>
          </View>
        </View>

        {/* 5 Puzzles List */}
        {DAILY_PACK_STRUCTURE.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={[styles.puzzleCard, { backgroundColor: theme.cardBackground, borderColor: theme.cardBorder }]}
            onPress={() => handlePlayIndex(item.index)}
            activeOpacity={0.85}
          >
            <View style={styles.puzzleLeft}>
              <View style={[styles.indexCircle, { backgroundColor: theme.accent }]}>
                <Text style={styles.indexText}>{item.index}</Text>
              </View>

              <View style={{ marginLeft: 14 }}>
                <Text style={[styles.puzzleTitle, { color: theme.textPrimary }]}>{item.title}</Text>
                <Text style={[styles.difficultyText, { color: theme.accent }]}>
                  {item.difficulty.toUpperCase()}
                </Text>
              </View>
            </View>

            <View style={styles.puzzleRight}>
              <View style={styles.coinBadge}>
                <Coins size={14} color="#FBBF24" style={{ marginRight: 4 }} />
                <Text style={styles.coinText}>+{item.rewardCoins}</Text>
              </View>
              <Play size={18} color={theme.textPrimary} style={{ marginLeft: 10 }} />
            </View>
          </TouchableOpacity>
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
  scroll: {
    paddingHorizontal: 20,
    paddingBottom: 28,
  },
  crownCard: {
    borderRadius: 20,
    borderWidth: 1.5,
    padding: 16,
    marginBottom: 16,
  },
  crownRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  crownTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  crownDesc: {
    fontSize: 12,
    marginTop: 2,
    lineHeight: 16,
  },
  puzzleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    marginBottom: 10,
  },
  puzzleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  indexCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  indexText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '900',
  },
  puzzleTitle: {
    fontSize: 15,
    fontWeight: '800',
  },
  difficultyText: {
    fontSize: 11,
    fontWeight: '700',
    marginTop: 2,
  },
  puzzleRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  coinBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(251, 191, 36, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  coinText: {
    color: '#FBBF24',
    fontSize: 12,
    fontWeight: '800',
  },
});
