import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ChevronLeft, Play } from 'lucide-react-native';
import { CustomLevelService } from '../src/game/creator/CustomLevelService';
import { useSettingsStore } from '../src/stores/settingsStore';
import { getTheme } from '../src/constants/themes';
import { HapticsService } from '../src/services/haptics/HapticsService';

export default function EnterCodeScreen() {
  const router = useRouter();
  const [code, setCode] = useState('');
  const selectedThemeId = useSettingsStore((state) => state.selectedThemeId);
  const theme = getTheme(selectedThemeId);

  const handleLaunch = () => {
    if (!code.trim()) {
      Alert.alert('Empty Code', 'Please enter a puzzle code.');
      return;
    }

    const decoded = CustomLevelService.decodeCodeToLevel(code.trim());
    if (!decoded) {
      HapticsService.error();
      Alert.alert('Invalid Code', 'Could not decode or validate this puzzle code.');
      return;
    }

    HapticsService.mediumTap();
    router.push({
      pathname: '/game',
      params: { mode: 'custom', code: code.trim() },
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
          <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>Enter Puzzle Code</Text>
          <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>
            Play shared challenges from friends
          </Text>
        </View>
      </View>

      <View style={styles.content}>
        <View style={[styles.inputCard, { backgroundColor: theme.cardBackground, borderColor: theme.cardBorder }]}>
          <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>Challenge Code</Text>
          <TextInput
            style={[styles.input, { color: theme.textPrimary, borderColor: theme.cardBorder }]}
            placeholder="Paste puzzle code here..."
            placeholderTextColor="#64748B"
            value={code}
            onChangeText={setCode}
            autoCapitalize="none"
            autoCorrect={false}
          />

          <TouchableOpacity
            style={[styles.playButton, { backgroundColor: theme.accent }]}
            onPress={handleLaunch}
          >
            <Play size={20} color="#FFFFFF" fill="#FFFFFF" style={{ marginRight: 8 }} />
            <Text style={styles.playButtonText}>Start Puzzle</Text>
          </TouchableOpacity>
        </View>
      </View>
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
  content: {
    padding: 20,
  },
  inputCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 8,
  },
  input: {
    height: 52,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 16,
    fontSize: 15,
    marginBottom: 16,
  },
  playButton: {
    height: 52,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
