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
import { ChevronLeft, Award, Coins, Check } from 'lucide-react-native';
import { useMissionStore } from '../src/stores/missionStore';
import { useSettingsStore } from '../src/stores/settingsStore';
import { getTheme } from '../src/constants/themes';
import { HapticsService } from '../src/services/haptics/HapticsService';
import { AudioService } from '../src/services/audio/AudioService';

export default function MissionsScreen() {
  const router = useRouter();
  const dailyMissions = useMissionStore((state) => state.dailyMissions);
  const weeklyMissions = useMissionStore((state) => state.weeklyMissions);
  const claimReward = useMissionStore((state) => state.claimReward);

  const selectedThemeId = useSettingsStore((state) => state.selectedThemeId);
  const theme = getTheme(selectedThemeId);

  const handleClaim = async (missionId: string) => {
    const success = await claimReward(missionId);
    if (success) {
      AudioService.playCoin();
      HapticsService.success();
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
          <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>Missions</Text>
          <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>
            Earn bonus coins by clearing challenges
          </Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Daily Missions */}
        <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>Daily Missions</Text>

        {dailyMissions.map((mission) => {
          const isComplete = mission.progress >= mission.goal;

          return (
            <View
              key={mission.id}
              style={[
                styles.missionCard,
                {
                  backgroundColor: theme.cardBackground,
                  borderColor: isComplete && !mission.isClaimed ? theme.accent : theme.cardBorder,
                },
              ]}
            >
              <View style={{ flex: 1, marginRight: 12 }}>
                <Text style={[styles.missionTitle, { color: theme.textPrimary }]}>
                  {mission.title}
                </Text>
                <Text style={[styles.missionDesc, { color: theme.textSecondary }]}>
                  {mission.description}
                </Text>

                <View style={styles.progressRow}>
                  <View style={[styles.progressTrack, { backgroundColor: theme.background }]}>
                    <View
                      style={[
                        styles.progressFill,
                        {
                          width: `${(mission.progress / mission.goal) * 100}%`,
                          backgroundColor: isComplete ? '#22C55E' : theme.accent,
                        },
                      ]}
                    />
                  </View>
                  <Text style={[styles.progressNumbers, { color: theme.textSecondary }]}>
                    {mission.progress}/{mission.goal}
                  </Text>
                </View>
              </View>

              <View style={styles.actionCol}>
                {mission.isClaimed ? (
                  <View style={styles.claimedBadge}>
                    <Check size={16} color="#94A3B8" />
                    <Text style={styles.claimedText}>Claimed</Text>
                  </View>
                ) : isComplete ? (
                  <TouchableOpacity
                    style={[styles.claimButton, { backgroundColor: '#22C55E' }]}
                    onPress={() => handleClaim(mission.id)}
                  >
                    <Coins size={14} color="#FFFFFF" style={{ marginRight: 4 }} />
                    <Text style={styles.claimButtonText}>+{mission.rewardCoins}</Text>
                  </TouchableOpacity>
                ) : (
                  <View style={styles.lockedReward}>
                    <Coins size={14} color="#FBBF24" style={{ marginRight: 4 }} />
                    <Text style={[styles.lockedRewardText, { color: '#FBBF24' }]}>
                      {mission.rewardCoins}
                    </Text>
                  </View>
                )}
              </View>
            </View>
          );
        })}

        {/* Weekly Missions */}
        <Text style={[styles.sectionTitle, { color: theme.textPrimary, marginTop: 24 }]}>
          Weekly Missions
        </Text>

        {weeklyMissions.map((mission) => {
          const isComplete = mission.progress >= mission.goal;

          return (
            <View
              key={mission.id}
              style={[
                styles.missionCard,
                {
                  backgroundColor: theme.cardBackground,
                  borderColor: isComplete && !mission.isClaimed ? theme.accent : theme.cardBorder,
                },
              ]}
            >
              <View style={{ flex: 1, marginRight: 12 }}>
                <Text style={[styles.missionTitle, { color: theme.textPrimary }]}>
                  {mission.title}
                </Text>
                <Text style={[styles.missionDesc, { color: theme.textSecondary }]}>
                  {mission.description}
                </Text>

                <View style={styles.progressRow}>
                  <View style={[styles.progressTrack, { backgroundColor: theme.background }]}>
                    <View
                      style={[
                        styles.progressFill,
                        {
                          width: `${(mission.progress / mission.goal) * 100}%`,
                          backgroundColor: isComplete ? '#22C55E' : theme.accent,
                        },
                      ]}
                    />
                  </View>
                  <Text style={[styles.progressNumbers, { color: theme.textSecondary }]}>
                    {mission.progress}/{mission.goal}
                  </Text>
                </View>
              </View>

              <View style={styles.actionCol}>
                {mission.isClaimed ? (
                  <View style={styles.claimedBadge}>
                    <Check size={16} color="#94A3B8" />
                    <Text style={styles.claimedText}>Claimed</Text>
                  </View>
                ) : isComplete ? (
                  <TouchableOpacity
                    style={[styles.claimButton, { backgroundColor: '#22C55E' }]}
                    onPress={() => handleClaim(mission.id)}
                  >
                    <Coins size={14} color="#FFFFFF" style={{ marginRight: 4 }} />
                    <Text style={styles.claimButtonText}>+{mission.rewardCoins}</Text>
                  </TouchableOpacity>
                ) : (
                  <View style={styles.lockedReward}>
                    <Coins size={14} color="#FBBF24" style={{ marginRight: 4 }} />
                    <Text style={[styles.lockedRewardText, { color: '#FBBF24' }]}>
                      {mission.rewardCoins}
                    </Text>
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
    fontWeight: '700',
  },
  headerSubtitle: {
    fontSize: 12,
    fontWeight: '500',
  },
  scroll: {
    paddingHorizontal: 20,
    paddingBottom: 28,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    marginTop: 12,
    marginBottom: 12,
  },
  missionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 18,
    borderWidth: 1.5,
    padding: 16,
    marginBottom: 10,
  },
  missionTitle: {
    fontSize: 15,
    fontWeight: '800',
  },
  missionDesc: {
    fontSize: 12,
    marginTop: 2,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  progressTrack: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    marginRight: 8,
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressNumbers: {
    fontSize: 11,
    fontWeight: '700',
  },
  actionCol: {
    alignItems: 'flex-end',
  },
  claimedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  claimedText: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  claimButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
  },
  claimButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  lockedReward: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: 'rgba(251, 191, 36, 0.15)',
  },
  lockedRewardText: {
    fontSize: 12,
    fontWeight: '800',
  },
});
