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
import { ChevronLeft, Play, Heart } from 'lucide-react-native';
import { RESCUE_SCENARIOS, RescueScenario } from '../src/game/rescue/rescueScenarios';
import { useSettingsStore } from '../src/stores/settingsStore';
import { getTheme } from '../src/constants/themes';
import { HapticsService } from '../src/services/haptics/HapticsService';

export default function RescueSelectScreen() {
  const router = useRouter();
  const selectedThemeId = useSettingsStore((state) => state.selectedThemeId);
  const theme = getTheme(selectedThemeId);

  const handlePlayRescue = (scenario: RescueScenario) => {
    HapticsService.mediumTap();
    router.push({
      pathname: '/game',
      params: { mode: 'rescue', shapeName: scenario.id },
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
          <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>Rescue Escape</Text>
          <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>
            Free trapped cute mascots from arrow mazes
          </Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {RESCUE_SCENARIOS.map((scenario) => (
          <TouchableOpacity
            key={scenario.id}
            style={[
              styles.card,
              { backgroundColor: theme.cardBackground, borderColor: scenario.accentColor },
            ]}
            onPress={() => handlePlayRescue(scenario)}
            activeOpacity={0.85}
          >
            <View style={styles.cardHeader}>
              <View style={[styles.emojiCircle, { backgroundColor: 'rgba(255, 255, 255, 0.08)' }]}>
                <Text style={{ fontSize: 32 }}>{scenario.characterEmoji}</Text>
              </View>

              <View style={{ flex: 1, marginLeft: 14 }}>
                <Text style={[styles.scenarioName, { color: theme.textPrimary }]}>{scenario.name}</Text>
                <Text style={[styles.characterName, { color: scenario.accentColor }]}>
                  {scenario.characterName}
                </Text>
              </View>
            </View>

            <Text style={[styles.scenarioDesc, { color: theme.textSecondary }]}>
              {scenario.description}
            </Text>

            <View style={[styles.actionRow, { borderTopColor: theme.cardBorder }]}>
              <Text style={[styles.exitLaneText, { color: scenario.accentColor }]}>
                Exit Corridor: {scenario.exitDirection}
              </Text>
              <View style={[styles.playButton, { backgroundColor: scenario.accentColor }]}>
                <Play size={14} color="#FFFFFF" fill="#FFFFFF" style={{ marginRight: 4 }} />
                <Text style={styles.playButtonText}>Play</Text>
              </View>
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
  card: {
    borderRadius: 22,
    borderWidth: 1.5,
    padding: 16,
    marginBottom: 14,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  emojiCircle: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scenarioName: {
    fontSize: 17,
    fontWeight: '800',
  },
  characterName: {
    fontSize: 12,
    fontWeight: '700',
    marginTop: 2,
  },
  scenarioDesc: {
    fontSize: 13,
    lineHeight: 18,
    marginTop: 10,
    marginBottom: 12,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    paddingTop: 10,
  },
  exitLaneText: {
    fontSize: 12,
    fontWeight: '700',
  },
  playButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 10,
  },
  playButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
});
