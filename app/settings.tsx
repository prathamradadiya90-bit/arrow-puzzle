import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  ChevronLeft,
  Volume2,
  Music,
  Vibrate,
  Eye,
  Shield,
  HelpCircle,
  FileText,
  RotateCcw,
} from 'lucide-react-native';
import { useSettingsStore } from '../src/stores/settingsStore';
import { getTheme } from '../src/constants/themes';
import { HapticsService } from '../src/services/haptics/HapticsService';
import { BillingService } from '../src/services/billing/BillingService';
import { AdService } from '../src/services/ads/AdService';

export default function SettingsScreen() {
  const router = useRouter();
  const soundEnabled = useSettingsStore((state) => state.soundEnabled);
  const setSoundEnabled = useSettingsStore((state) => state.setSoundEnabled);

  const musicEnabled = useSettingsStore((state) => state.musicEnabled);
  const setMusicEnabled = useSettingsStore((state) => state.setMusicEnabled);

  const hapticsEnabled = useSettingsStore((state) => state.hapticsEnabled);
  const setHapticsEnabled = useSettingsStore((state) => state.setHapticsEnabled);

  const reducedMotion = useSettingsStore((state) => state.reducedMotion);
  const setReducedMotion = useSettingsStore((state) => state.setReducedMotion);

  const highContrast = useSettingsStore((state) => state.highContrast);
  const setHighContrast = useSettingsStore((state) => state.setHighContrast);

  const selectedThemeId = useSettingsStore((state) => state.selectedThemeId);
  const theme = getTheme(selectedThemeId);

  const handleRestore = async () => {
    HapticsService.lightTap();
    const result = await BillingService.restorePurchases();
    Alert.alert('Restore Purchases', result.message);
  };

  const handlePrivacy = () => {
    Alert.alert(
      'Privacy Policy',
      'Arrow Escape: Daily Brain Puzzle is built offline-first. We do not collect personal identifying information without your consent. Progression data is stored locally on your device.'
    );
  };

  const handleConsentPreferences = () => {
    HapticsService.lightTap();
    const current = AdService.getConsentStatus();
    Alert.alert(
      'Ad Consent Preferences (GDPR/UMP)',
      `Current preference: ${current}. Choose how advertisements are personalized:`,
      [
        {
          text: 'Personalized Ads',
          onPress: () => AdService.setConsentStatus('PERSONALIZED'),
        },
        {
          text: 'Non-Personalized Ads',
          onPress: () => AdService.setConsentStatus('NON_PERSONALIZED'),
        },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  const handleHelp = () => {
    Alert.alert(
      'How to Play',
      '• Tap arrows to remove them.\n• An arrow escapes only when its complete path is clear.\n• If an arrow hits another arrow or obstacle, it is blocked.\n• Complete the puzzle by clearing all arrows!'
    );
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
          <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>Settings</Text>
          <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>
            Audio, feedback, and preferences
          </Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Audio & Haptics Section */}
        <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>Audio & Feedback</Text>
        <View style={[styles.sectionCard, { backgroundColor: theme.cardBackground, borderColor: theme.cardBorder }]}>
          <View style={styles.settingRow}>
            <View style={styles.rowLeft}>
              <Volume2 size={20} color={theme.textPrimary} />
              <Text style={[styles.settingLabel, { color: theme.textPrimary }]}>Sound Effects</Text>
            </View>
            <Switch
              value={soundEnabled}
              onValueChange={(val) => {
                HapticsService.lightTap();
                setSoundEnabled(val);
              }}
              trackColor={{ true: theme.accent, false: '#334155' }}
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.settingRow}>
            <View style={styles.rowLeft}>
              <Music size={20} color={theme.textPrimary} />
              <Text style={[styles.settingLabel, { color: theme.textPrimary }]}>Background Music</Text>
            </View>
            <Switch
              value={musicEnabled}
              onValueChange={(val) => {
                HapticsService.lightTap();
                setMusicEnabled(val);
              }}
              trackColor={{ true: theme.accent, false: '#334155' }}
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.settingRow}>
            <View style={styles.rowLeft}>
              <Vibrate size={20} color={theme.textPrimary} />
              <Text style={[styles.settingLabel, { color: theme.textPrimary }]}>Haptic Feedback</Text>
            </View>
            <Switch
              value={hapticsEnabled}
              onValueChange={(val) => {
                HapticsService.lightTap();
                setHapticsEnabled(val);
              }}
              trackColor={{ true: theme.accent, false: '#334155' }}
            />
          </View>
        </View>

        {/* Accessibility Section */}
        <Text style={[styles.sectionTitle, { color: theme.textPrimary, marginTop: 20 }]}>
          Accessibility
        </Text>
        <View style={[styles.sectionCard, { backgroundColor: theme.cardBackground, borderColor: theme.cardBorder }]}>
          <View style={styles.settingRow}>
            <View style={styles.rowLeft}>
              <Eye size={20} color={theme.textPrimary} />
              <Text style={[styles.settingLabel, { color: theme.textPrimary }]}>Reduced Motion</Text>
            </View>
            <Switch
              value={reducedMotion}
              onValueChange={(val) => {
                HapticsService.lightTap();
                setReducedMotion(val);
              }}
              trackColor={{ true: theme.accent, false: '#334155' }}
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.settingRow}>
            <View style={styles.rowLeft}>
              <Shield size={20} color={theme.textPrimary} />
              <Text style={[styles.settingLabel, { color: theme.textPrimary }]}>High Contrast</Text>
            </View>
            <Switch
              value={highContrast}
              onValueChange={(val) => {
                HapticsService.lightTap();
                setHighContrast(val);
              }}
              trackColor={{ true: theme.accent, false: '#334155' }}
            />
          </View>
        </View>

        {/* General & Legal Section */}
        <Text style={[styles.sectionTitle, { color: theme.textPrimary, marginTop: 20 }]}>
          General & Legal
        </Text>
        <View style={[styles.sectionCard, { backgroundColor: theme.cardBackground, borderColor: theme.cardBorder }]}>
          <TouchableOpacity style={styles.actionRow} onPress={handleRestore}>
            <View style={styles.rowLeft}>
              <RotateCcw size={18} color={theme.textPrimary} />
              <Text style={[styles.settingLabel, { color: theme.textPrimary }]}>Restore Purchases</Text>
            </View>
          </TouchableOpacity>

          <View style={styles.divider} />

          <TouchableOpacity style={styles.actionRow} onPress={handleHelp}>
            <View style={styles.rowLeft}>
              <HelpCircle size={18} color={theme.textPrimary} />
              <Text style={[styles.settingLabel, { color: theme.textPrimary }]}>How to Play</Text>
            </View>
          </TouchableOpacity>

          <View style={styles.divider} />

          <TouchableOpacity style={styles.actionRow} onPress={handlePrivacy}>
            <View style={styles.rowLeft}>
              <FileText size={18} color={theme.textPrimary} />
              <Text style={[styles.settingLabel, { color: theme.textPrimary }]}>Privacy Policy</Text>
            </View>
          </TouchableOpacity>

          <View style={styles.divider} />

          <TouchableOpacity style={styles.actionRow} onPress={handleConsentPreferences}>
            <View style={styles.rowLeft}>
              <Shield size={18} color={theme.textPrimary} />
              <Text style={[styles.settingLabel, { color: theme.textPrimary }]}>Ad Consent Preferences</Text>
            </View>
          </TouchableOpacity>
        </View>

        <Text style={[styles.versionText, { color: theme.textSecondary }]}>
          Arrow Escape: Daily Brain Puzzle • v1.0.0 (Build 1)
        </Text>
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
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  sectionCard: {
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 4,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingLabel: {
    fontSize: 15,
    fontWeight: '600',
    marginLeft: 12,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  versionText: {
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '500',
    marginTop: 24,
    marginBottom: 12,
  },
});
