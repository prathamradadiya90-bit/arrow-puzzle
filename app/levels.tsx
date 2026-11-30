import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ChevronLeft, Star, Lock } from 'lucide-react-native';
import { CHAPTERS } from '../src/game/levels/levelManager';
import { useProgressionStore } from '../src/stores/progressionStore';
import { useSettingsStore } from '../src/stores/settingsStore';
import { getTheme } from '../src/constants/themes';
import { HapticsService } from '../src/services/haptics/HapticsService';

export default function LevelsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ chapterNumber?: string }>();
  const chapterNumber = parseInt(params.chapterNumber || '1', 10);
  const chapter = CHAPTERS.find((c) => c.number === chapterNumber) || CHAPTERS[0];

  const getHighestLevel = useProgressionStore((state) => state.getHighestLevelCompleted);
  const levelsProgress = useProgressionStore((state) => state.levelsProgress);
  const selectedThemeId = useSettingsStore((state) => state.selectedThemeId);
  const theme = getTheme(selectedThemeId);

  const highestLevel = getHighestLevel();

  const handleSelectLevel = (levelNum: number) => {
    const isUnlocked = levelNum <= highestLevel + 1;
    if (!isUnlocked) {
      HapticsService.warning();
      return;
    }

    HapticsService.mediumTap();
    router.push({
      pathname: '/game',
      params: { levelNumber: levelNum.toString(), mode: 'classic' },
    });
  };

  const levelItems: number[] = [];
  for (let l = chapter.startLevel; l <= chapter.endLevel; l++) {
    levelItems.push(l);
  }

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
          <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>
            Chapter {chapter.number}: {chapter.title}
          </Text>
          <Text style={[styles.headerSubtitle, { color: chapter.accentColor }]}>
            Levels {chapter.startLevel} – {chapter.endLevel}
          </Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.grid} showsVerticalScrollIndicator={false}>
        {levelItems.map((levelNum) => {
          const isUnlocked = levelNum <= highestLevel + 1;
          const isCurrent = levelNum === highestLevel + 1;
          const progress = levelsProgress[`level_${levelNum}`];
          const stars = progress?.stars || 0;

          return (
            <TouchableOpacity
              key={levelNum}
              style={[
                styles.levelCell,
                {
                  backgroundColor: isCurrent
                    ? chapter.accentColor
                    : theme.cardBackground,
                  borderColor: isCurrent ? '#FFFFFF' : theme.cardBorder,
                  borderWidth: isCurrent ? 2 : 1,
                  opacity: isUnlocked ? 1 : 0.45,
                },
              ]}
              onPress={() => handleSelectLevel(levelNum)}
              activeOpacity={isUnlocked ? 0.8 : 1}
            >
              {isUnlocked ? (
                <>
                  <Text
                    style={[
                      styles.levelNumberText,
                      { color: isCurrent ? '#FFFFFF' : theme.textPrimary },
                    ]}
                  >
                    {levelNum}
                  </Text>
                  {/* Star indicators */}
                  <View style={styles.starsRow}>
                    {[1, 2, 3].map((starIdx) => (
                      <Star
                        key={starIdx}
                        size={8}
                        color={starIdx <= stars ? '#FBBF24' : '#475569'}
                        fill={starIdx <= stars ? '#FBBF24' : 'transparent'}
                        style={{ marginHorizontal: 1 }}
                      />
                    ))}
                  </View>
                </>
              ) : (
                <Lock size={16} color="#64748B" />
              )}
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
    fontSize: 18,
    fontWeight: '900',
  },
  headerSubtitle: {
    fontSize: 12,
    fontWeight: '700',
    marginTop: 2,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    paddingBottom: 28,
    gap: 10,
    justifyContent: 'center',
  },
  levelCell: {
    width: '17%',
    aspectRatio: 1,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  levelNumberText: {
    fontSize: 15,
    fontWeight: '800',
  },
  starsRow: {
    flexDirection: 'row',
    marginTop: 2,
  },
});
