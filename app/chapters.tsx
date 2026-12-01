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
import { ChevronLeft, Lock, Star, ChevronRight } from 'lucide-react-native';
import { CHAPTERS, ChapterInfo } from '../src/game/levels/levelManager';
import { useProgressionStore } from '../src/stores/progressionStore';
import { useSettingsStore } from '../src/stores/settingsStore';
import { getTheme } from '../src/constants/themes';
import { HapticsService } from '../src/services/haptics/HapticsService';

export default function ChaptersScreen() {
  const router = useRouter();
  const getHighestLevel = useProgressionStore((state) => state.getHighestLevelCompleted);
  const levelsProgress = useProgressionStore((state) => state.levelsProgress);
  const selectedThemeId = useSettingsStore((state) => state.selectedThemeId);
  const theme = getTheme(selectedThemeId);

  const highestLevel = getHighestLevel();

  const handleSelectChapter = (chapter: ChapterInfo) => {
    const isUnlocked = highestLevel >= chapter.startLevel - 1 || chapter.number === 1;
    if (!isUnlocked) {
      HapticsService.warning();
      return;
    }

    HapticsService.mediumTap();
    router.push({
      pathname: '/levels',
      params: { chapterNumber: chapter.number.toString() },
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
          <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>Chapters</Text>
          <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>
            20 Chapters • 1,000 Levels
          </Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {CHAPTERS.map((chapter) => {
          const isUnlocked = highestLevel >= chapter.startLevel - 1 || chapter.number === 1;

          // Calculate chapter stars
          let chapterStars = 0;
          for (let l = chapter.startLevel; l <= chapter.endLevel; l++) {
            const record = levelsProgress[`level_${l}`];
            if (record) {
              chapterStars += record.stars;
            }
          }
          const maxChapterStars = (chapter.endLevel - chapter.startLevel + 1) * 3;

          return (
            <TouchableOpacity
              key={chapter.number}
              style={[
                styles.chapterCard,
                {
                  backgroundColor: theme.cardBackground,
                  borderColor: isUnlocked ? chapter.accentColor : theme.cardBorder,
                  opacity: isUnlocked ? 1 : 0.6,
                },
              ]}
              onPress={() => handleSelectChapter(chapter)}
              activeOpacity={isUnlocked ? 0.85 : 1}
            >
              <View style={styles.cardLeft}>
                <View
                  style={[
                    styles.numberBadge,
                    { backgroundColor: isUnlocked ? chapter.accentColor : '#334155' },
                  ]}
                >
                  <Text style={styles.numberText}>{chapter.number}</Text>
                </View>

                <View style={{ marginLeft: 14, flex: 1 }}>
                  <Text style={[styles.chapterTitle, { color: theme.textPrimary }]}>
                    {chapter.title}
                  </Text>
                  <Text style={[styles.chapterSubtitle, { color: theme.textSecondary }]}>
                    {chapter.subtitle}
                  </Text>
                  <Text style={[styles.levelsRange, { color: chapter.accentColor }]}>
                    Levels {chapter.startLevel} – {chapter.endLevel}
                  </Text>
                </View>
              </View>

              <View style={styles.cardRight}>
                {isUnlocked ? (
                  <View style={styles.starsPill}>
                    <Star size={14} color="#FBBF24" fill="#FBBF24" />
                    <Text style={styles.starsText}>
                      {chapterStars}/{maxChapterStars}
                    </Text>
                  </View>
                ) : (
                  <Lock size={20} color="#94A3B8" />
                )}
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
  chapterCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 20,
    borderWidth: 1.5,
    padding: 16,
    marginBottom: 12,
  },
  cardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 10,
  },
  numberBadge: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  numberText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  chapterTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  chapterSubtitle: {
    fontSize: 11,
    marginTop: 2,
    lineHeight: 15,
  },
  levelsRange: {
    fontSize: 12,
    fontWeight: '700',
    marginTop: 4,
  },
  cardRight: {
    alignItems: 'flex-end',
  },
  starsPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(251, 191, 36, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  starsText: {
    color: '#FBBF24',
    fontSize: 11,
    fontWeight: '700',
    marginLeft: 4,
  },
});
