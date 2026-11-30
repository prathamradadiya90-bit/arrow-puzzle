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
  MapPin,
  Calendar,
  Infinity,
  Feather,
  Timer,
  Heart,
  Shapes,
  Key,
  RotateCw,
  Palette,
  Award,
  Sparkles,
  PenTool,
  Lock,
} from 'lucide-react-native';
import { GAME_MODES, ModeCardInfo } from '../../src/game/modes/gameModesConfig';
import { useProgressionStore } from '../../src/stores/progressionStore';
import { useSettingsStore } from '../../src/stores/settingsStore';
import { getTheme } from '../../src/constants/themes';
import { HapticsService } from '../../src/services/haptics/HapticsService';

export default function ModesScreen() {
  const router = useRouter();
  const getHighestLevel = useProgressionStore((state) => state.getHighestLevelCompleted);
  const selectedThemeId = useSettingsStore((state) => state.selectedThemeId);
  const theme = getTheme(selectedThemeId);

  const highestLevel = getHighestLevel();

  const renderIcon = (iconName: string, color: string) => {
    switch (iconName) {
      case 'MapPin': return <MapPin size={24} color={color} />;
      case 'Calendar': return <Calendar size={24} color={color} />;
      case 'Infinity': return <Infinity size={24} color={color} />;
      case 'Feather': return <Feather size={24} color={color} />;
      case 'Timer': return <Timer size={24} color={color} />;
      case 'Heart': return <Heart size={24} color={color} />;
      case 'Shapes': return <Shapes size={24} color={color} />;
      case 'Key': return <Key size={24} color={color} />;
      case 'RotateCw': return <RotateCw size={24} color={color} />;
      case 'Palette': return <Palette size={24} color={color} />;
      case 'Award': return <Award size={24} color={color} />;
      case 'Sparkles': return <Sparkles size={24} color={color} />;
      case 'PenTool': return <PenTool size={24} color={color} />;
      default: return <Shapes size={24} color={color} />;
    }
  };

  const handleSelectMode = (mode: ModeCardInfo) => {
    const isLocked = highestLevel < mode.unlockLevel;
    if (isLocked) {
      HapticsService.warning();
      return;
    }

    HapticsService.mediumTap();

    if (mode.id === 'classic') {
      router.push('/chapters');
    } else if (mode.id === 'journey') {
      router.push('/journey');
    } else if (mode.id === 'mystery') {
      router.push('/albums');
    } else if (mode.id === 'rescue') {
      router.push('/rescue-select');
    } else if (mode.id === 'daily_pack') {
      router.push('/daily-pack');
    } else if (mode.id === 'boss') {
      router.push('/boss');
    } else if (mode.id === 'custom') {
      router.push('/creator');
    } else {
      router.push({
        pathname: '/game',
        params: { mode: mode.id },
      });
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>Game Modes</Text>
        <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>
          Discover 12 unique ways to play
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
        {GAME_MODES.map((mode) => {
          const isLocked = highestLevel < mode.unlockLevel;

          return (
            <TouchableOpacity
              key={mode.id}
              style={[
                styles.modeCard,
                {
                  backgroundColor: theme.cardBackground,
                  borderColor: isLocked ? theme.cardBorder : mode.accentColor,
                  opacity: isLocked ? 0.6 : 1,
                },
              ]}
              onPress={() => handleSelectMode(mode)}
              activeOpacity={isLocked ? 1 : 0.85}
            >
              <View style={styles.cardHeader}>
                <View style={[styles.iconBox, { backgroundColor: isLocked ? '#334155' : mode.accentColor }]}>
                  {isLocked ? <Lock size={20} color="#94A3B8" /> : renderIcon(mode.icon, '#FFFFFF')}
                </View>

                {mode.badge && !isLocked && (
                  <View style={[styles.badge, { backgroundColor: mode.accentColor }]}>
                    <Text style={styles.badgeText}>{mode.badge}</Text>
                  </View>
                )}

                {isLocked && (
                  <View style={[styles.badge, { backgroundColor: '#475569' }]}>
                    <Text style={styles.badgeText}>UNLOCK AT LVL {mode.unlockLevel}</Text>
                  </View>
                )}
              </View>

              <Text style={[styles.modeTitle, { color: theme.textPrimary }]}>{mode.title}</Text>
              <Text style={[styles.modeSubtitle, { color: mode.accentColor }]}>{mode.subtitle}</Text>
              <Text style={[styles.modeDescription, { color: theme.textSecondary }]}>
                {mode.description}
              </Text>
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
  list: {
    paddingHorizontal: 20,
    paddingBottom: 28,
  },
  modeCard: {
    borderRadius: 20,
    borderWidth: 1.5,
    padding: 18,
    marginBottom: 14,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  iconBox: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
  },
  modeTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  modeSubtitle: {
    fontSize: 13,
    fontWeight: '700',
    marginTop: 2,
  },
  modeDescription: {
    fontSize: 13,
    lineHeight: 18,
    marginTop: 6,
  },
});
