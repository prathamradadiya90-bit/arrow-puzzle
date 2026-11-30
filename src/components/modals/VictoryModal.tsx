import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Share,
} from 'react-native';
import { Star, ArrowRight, RotateCcw, Share2, Award } from 'lucide-react-native';
import { useGameStore } from '../../stores/gameStore';
import { useSettingsStore } from '../../stores/settingsStore';
import { getTheme } from '../../constants/themes';
import { HapticsService } from '../../services/haptics/HapticsService';
import { AudioService } from '../../services/audio/AudioService';

interface VictoryModalProps {
  visible: boolean;
  onNextLevel: () => void;
  onReplay: () => void;
  onHome: () => void;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
  visible,
  onNextLevel,
  onReplay,
  onHome,
}) => {
  const gameState = useGameStore((state) => state.gameState);
  const levelData = useGameStore((state) => state.levelData);
  const selectedThemeId = useSettingsStore((state) => state.selectedThemeId);
  const theme = getTheme(selectedThemeId);

  if (!gameState || !levelData) return null;

  const stars = gameState.stars || 3;

  const handleShare = async () => {
    try {
      await Share.share({
        message: `I solved ${levelData.metadata.title} in Arrow Escape with ${stars} stars! Can you beat my time? #ArrowEscape`,
      });
    } catch {
      // Fallback
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View
          style={[
            styles.card,
            { backgroundColor: theme.cardBackground, borderColor: theme.cardBorder },
          ]}
        >
          {/* Trophy Badge */}
          <View style={[styles.trophyCircle, { backgroundColor: theme.accent }]}>
            <Award size={36} color="#FFFFFF" />
          </View>

          <Text style={[styles.title, { color: theme.textPrimary }]}>LEVEL CLEARED!</Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            {levelData.metadata.title}
          </Text>

          {/* 3 Stars display */}
          <View style={styles.starsRow}>
            {[1, 2, 3].map((starIdx) => (
              <Star
                key={starIdx}
                size={38}
                color={starIdx <= stars ? '#FBBF24' : '#475569'}
                fill={starIdx <= stars ? '#FBBF24' : 'transparent'}
                style={{ marginHorizontal: 6 }}
              />
            ))}
          </View>

          {/* Stats Breakdown */}
          <View style={[styles.statsBox, { backgroundColor: theme.background }]}>
            <View style={styles.statItem}>
              <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Score</Text>
              <Text style={[styles.statValue, { color: theme.textPrimary }]}>
                {gameState.score}
              </Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.statItem}>
              <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Max Combo</Text>
              <Text style={[styles.statValue, { color: theme.accent }]}>
                {gameState.maxCombo}x
              </Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.statItem}>
              <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Mistakes</Text>
              <Text style={[styles.statValue, { color: gameState.mistakesCount === 0 ? '#22C55E' : '#EF4444' }]}>
                {gameState.mistakesCount}
              </Text>
            </View>
          </View>

          {/* Next Level Main Action */}
          <TouchableOpacity
            style={[styles.nextButton, { backgroundColor: theme.accent }]}
            onPress={() => {
              HapticsService.mediumTap();
              onNextLevel();
            }}
          >
            <Text style={styles.nextButtonText}>Next Level</Text>
            <ArrowRight size={20} color="#FFFFFF" style={{ marginLeft: 8 }} />
          </TouchableOpacity>

          {/* Secondary Action Buttons */}
          <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.secondaryButton} onPress={onReplay}>
              <RotateCcw size={18} color={theme.textSecondary} />
              <Text style={[styles.secondaryButtonText, { color: theme.textSecondary }]}>
                Replay
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.secondaryButton} onPress={handleShare}>
              <Share2 size={18} color={theme.textSecondary} />
              <Text style={[styles.secondaryButtonText, { color: theme.textSecondary }]}>
                Share
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    borderRadius: 28,
    borderWidth: 1.5,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 12,
  },
  trophyCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: 14,
    fontWeight: '500',
    marginTop: 4,
    marginBottom: 16,
  },
  starsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 12,
  },
  statsBox: {
    flexDirection: 'row',
    width: '100%',
    borderRadius: 16,
    paddingVertical: 14,
    marginVertical: 16,
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 2,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '800',
  },
  divider: {
    width: 1,
    height: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  nextButton: {
    width: '100%',
    height: 52,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    marginBottom: 14,
  },
  nextButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  buttonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 20,
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  secondaryButtonText: {
    fontSize: 13,
    fontWeight: '600',
    marginLeft: 6,
  },
});
