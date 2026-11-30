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
import { ChevronLeft, Award, Play } from 'lucide-react-native';
import { BOSS_ROSTER, BossDefinition } from '../src/game/boss/bossConfigs';
import { useProgressionStore } from '../src/stores/progressionStore';
import { useSettingsStore } from '../src/stores/settingsStore';
import { getTheme } from '../src/constants/themes';
import { HapticsService } from '../src/services/haptics/HapticsService';

export default function BossRosterScreen() {
  const router = useRouter();
  const getHighestLevel = useProgressionStore((state) => state.getHighestLevelCompleted);
  const selectedThemeId = useSettingsStore((state) => state.selectedThemeId);
  const theme = getTheme(selectedThemeId);

  const highestLevel = getHighestLevel();

  const handleFightBoss = (boss: BossDefinition) => {
    HapticsService.mediumTap();
    router.push({
      pathname: '/game',
      params: { mode: 'boss', levelNumber: boss.milestoneLevel.toString() },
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
          <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>Boss Battles</Text>
          <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>
            Overcome multi-phase guardian titans
          </Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {BOSS_ROSTER.map((boss) => {
          const isUnlocked = highestLevel >= boss.milestoneLevel - 1;

          return (
            <View
              key={boss.bossId}
              style={[
                styles.bossCard,
                {
                  backgroundColor: theme.cardBackground,
                  borderColor: isUnlocked ? boss.themeColor : theme.cardBorder,
                  opacity: isUnlocked ? 1 : 0.6,
                },
              ]}
            >
              <View style={styles.bossCardTop}>
                <View style={[styles.avatarCircle, { backgroundColor: 'rgba(255, 255, 255, 0.08)' }]}>
                  <Text style={{ fontSize: 32 }}>{boss.avatar}</Text>
                </View>

                <View style={{ flex: 1, marginLeft: 14 }}>
                  <Text style={[styles.milestoneTag, { color: boss.themeColor }]}>
                    MILESTONE LEVEL {boss.milestoneLevel}
                  </Text>
                  <Text style={[styles.bossName, { color: theme.textPrimary }]}>{boss.name}</Text>
                  <Text style={[styles.bossTitle, { color: theme.textSecondary }]}>{boss.title}</Text>
                </View>
              </View>

              <Text style={[styles.bossDesc, { color: theme.textSecondary }]}>{boss.description}</Text>

              <View style={[styles.bossCardBottom, { borderTopColor: theme.cardBorder }]}>
                <View>
                  <Text style={[styles.trophyReward, { color: '#FBBF24' }]}>
                    Trophy: {boss.trophyTitle}
                  </Text>
                  <Text style={[styles.coinBonus, { color: theme.textSecondary }]}>
                    Reward: +{boss.rewardCoins} Coins
                  </Text>
                </View>

                {isUnlocked ? (
                  <TouchableOpacity
                    style={[styles.battleButton, { backgroundColor: boss.themeColor }]}
                    onPress={() => handleFightBoss(boss)}
                  >
                    <Play size={16} color="#FFFFFF" fill="#FFFFFF" style={{ marginRight: 6 }} />
                    <Text style={styles.battleButtonText}>Battle</Text>
                  </TouchableOpacity>
                ) : (
                  <View style={styles.lockedPill}>
                    <Text style={styles.lockedPillText}>Reach Lvl {boss.milestoneLevel}</Text>
                  </View>
                )}
              </View>
            </View>
          );
        })}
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
  bossCard: {
    borderRadius: 22,
    borderWidth: 1.5,
    padding: 16,
    marginBottom: 14,
  },
  bossCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  milestoneTag: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  bossName: {
    fontSize: 17,
    fontWeight: '900',
    marginTop: 2,
  },
  bossTitle: {
    fontSize: 12,
    fontWeight: '500',
  },
  bossDesc: {
    fontSize: 13,
    lineHeight: 18,
    marginTop: 10,
    marginBottom: 12,
  },
  bossCardBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    paddingTop: 10,
  },
  trophyReward: {
    fontSize: 12,
    fontWeight: '700',
  },
  coinBonus: {
    fontSize: 11,
    fontWeight: '500',
    marginTop: 2,
  },
  battleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
  },
  battleButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  lockedPill: {
    backgroundColor: '#334155',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  lockedPillText: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '700',
  },
});
