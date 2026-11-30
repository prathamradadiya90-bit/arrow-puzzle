import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity } from 'react-native';
import { Play, RotateCcw, Home, Volume2, VolumeX } from 'lucide-react-native';
import { useSettingsStore } from '../../stores/settingsStore';
import { getTheme } from '../../constants/themes';
import { HapticsService } from '../../services/haptics/HapticsService';

interface PauseModalProps {
  visible: boolean;
  onResume: () => void;
  onRestart: () => void;
  onHome: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  visible,
  onResume,
  onRestart,
  onHome,
}) => {
  const selectedThemeId = useSettingsStore((state) => state.selectedThemeId);
  const soundEnabled = useSettingsStore((state) => state.soundEnabled);
  const setSoundEnabled = useSettingsStore((state) => state.setSoundEnabled);
  const theme = getTheme(selectedThemeId);

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View
          style={[
            styles.card,
            { backgroundColor: theme.cardBackground, borderColor: theme.cardBorder },
          ]}
        >
          <Text style={[styles.title, { color: theme.textPrimary }]}>GAME PAUSED</Text>

          {/* Resume */}
          <TouchableOpacity
            style={[styles.mainButton, { backgroundColor: theme.accent }]}
            onPress={() => {
              HapticsService.lightTap();
              onResume();
            }}
          >
            <Play size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
            <Text style={styles.mainButtonText}>Resume</Text>
          </TouchableOpacity>

          {/* Restart */}
          <TouchableOpacity
            style={[styles.outlineButton, { borderColor: theme.cardBorder }]}
            onPress={() => {
              HapticsService.lightTap();
              onRestart();
            }}
          >
            <RotateCcw size={18} color={theme.textPrimary} style={{ marginRight: 8 }} />
            <Text style={[styles.outlineButtonText, { color: theme.textPrimary }]}>
              Restart Level
            </Text>
          </TouchableOpacity>

          {/* Sound Toggle */}
          <TouchableOpacity
            style={[styles.outlineButton, { borderColor: theme.cardBorder }]}
            onPress={() => {
              HapticsService.lightTap();
              setSoundEnabled(!soundEnabled);
            }}
          >
            {soundEnabled ? (
              <Volume2 size={18} color={theme.textPrimary} style={{ marginRight: 8 }} />
            ) : (
              <VolumeX size={18} color={theme.textSecondary} style={{ marginRight: 8 }} />
            )}
            <Text style={[styles.outlineButtonText, { color: theme.textPrimary }]}>
              Sound: {soundEnabled ? 'ON' : 'OFF'}
            </Text>
          </TouchableOpacity>

          {/* Quit to Home */}
          <TouchableOpacity
            style={[styles.textButton]}
            onPress={() => {
              HapticsService.lightTap();
              onHome();
            }}
          >
            <Home size={16} color={theme.textSecondary} style={{ marginRight: 6 }} />
            <Text style={[styles.textButtonLabel, { color: theme.textSecondary }]}>
              Main Menu
            </Text>
          </TouchableOpacity>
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
    maxWidth: 320,
    borderRadius: 24,
    borderWidth: 1.5,
    padding: 24,
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 20,
  },
  mainButton: {
    width: '100%',
    height: 50,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  mainButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  outlineButton: {
    width: '100%',
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  outlineButtonText: {
    fontSize: 15,
    fontWeight: '600',
  },
  textButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    padding: 8,
  },
  textButtonLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
});
