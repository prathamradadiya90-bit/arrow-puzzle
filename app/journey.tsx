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
import { ChevronLeft, Lock, Star, ChevronRight, Award } from 'lucide-react-native';
import { JOURNEY_WORLDS, JourneyWorld } from '../src/game/journey/journeyWorlds';
import { useProgressionStore } from '../src/stores/progressionStore';
import { useSettingsStore } from '../src/stores/settingsStore';
import { getTheme } from '../src/constants/themes';
import { HapticsService } from '../src/services/haptics/HapticsService';

export default function JourneyScreen() {
  const router = useRouter();
  const getHighestLevel = useProgressionStore((state) => state.getHighestLevelCompleted);
  const selectedThemeId = useSettingsStore((state) => state.selectedThemeId);
  const theme = getTheme(selectedThemeId);

  const highestLevel = getHighestLevel();

  const handleSelectWorld = (world: JourneyWorld) => {
    const isUnlocked = highestLevel >= world.startLevel - 1 || world.worldNumber === 1;
    if (!isUnlocked) {
      HapticsService.warning();
      return;
    }

    HapticsService.mediumTap();
    router.push({
      pathname: '/game',
      params: { levelNumber: world.startLevel.toString(), mode: 'journey' },
    });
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
          <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>Puzzle Journey</Text>
          <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>
            10 Themed Worlds & Boss Milestones
          </Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {JOURNEY_WORLDS.map((world) => {
          const isUnlocked = highestLevel >= world.startLevel - 1 || world.worldNumber === 1;
          const isBossUnlocked = highestLevel >= world.bossLevel - 1;

          return (
            <TouchableOpacity
              key={world.worldNumber}
              style={[
                styles.worldCard,
                {
                  backgroundColor: theme.cardBackground,
                  borderColor: isUnlocked ? world.accentColor : theme.cardBorder,
                  opacity: isUnlocked ? 1 : 0.6,
                },
              ]}
              onPress={() => handleSelectWorld(world)}
              activeOpacity={isUnlocked ? 0.85 : 1}
            >
              <View style={styles.cardTop}>
                <View style={[styles.badgeCircle, { backgroundColor: isUnlocked ? world.accentColor : '#334155' }]}>
                  <Text style={styles.badgeEmoji}>{world.badgeEmoji}</Text>
                </View>

                <View style={{ flex: 1, marginLeft: 14 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Text style={[styles.worldNumberTag, { color: world.accentColor }]}>
                      WORLD {world.worldNumber}
                    </Text>
                    {isUnlocked ? (
                      <Text style={[styles.levelRange, { color: theme.textSecondary }]}>
                        Levels {world.startLevel} – {world.endLevel}
                      </Text>
                    ) : (
                      <Lock size={16} color="#94A3B8" />
                    )}
                  </View>
                  <Text style={[styles.worldName, { color: theme.textPrimary }]}>{world.name}</Text>
                  <Text style={[styles.worldSubtitle, { color: theme.textSecondary }]}>
                    {world.subtitle}
                  </Text>
                </View>
              </View>

              <Text style={[styles.worldDesc, { color: theme.textSecondary }]}>{world.description}</Text>

              {/* Boss Milestone Pill */}
              <View style={[styles.bossPill, { backgroundColor: theme.background }]}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Text style={{ fontSize: 18, marginRight: 6 }}>{world.bossAvatar}</Text>
                  <View>
                    <Text style={[styles.bossPillLabel, { color: theme.textSecondary }]}>
                      Boss Milestone (Level {world.bossLevel})
                    </Text>
                    <Text style={[styles.bossPillName, { color: world.accentColor }]}>
                      {world.bossName}
                    </Text>
                  </View>
                </View>

                <ChevronRight size={18} color={world.accentColor} />
              </View>
            </TouchableOpacity>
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
  worldCard: {
    borderRadius: 22,
    borderWidth: 1.5,
    padding: 18,
    marginBottom: 14,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  badgeCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeEmoji: {
    fontSize: 24,
  },
  worldNumberTag: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
  },
  worldName: {
    fontSize: 18,
    fontWeight: '900',
    marginTop: 2,
  },
  worldSubtitle: {
    fontSize: 12,
    fontWeight: '500',
  },
  levelRange: {
    fontSize: 12,
    fontWeight: '700',
  },
  worldDesc: {
    fontSize: 13,
    lineHeight: 18,
    marginTop: 10,
    marginBottom: 12,
  },
  bossPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 10,
    borderRadius: 14,
  },
  bossPillLabel: {
    fontSize: 10,
    fontWeight: '700',
  },
  bossPillName: {
    fontSize: 13,
    fontWeight: '800',
  },
});
