import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface SettingsState {
  soundEnabled: boolean;
  musicEnabled: boolean;
  hapticsEnabled: boolean;
  reducedMotion: boolean;
  highContrast: boolean;
  selectedThemeId: string;
  selectedSkinId: string;
  isLoaded: boolean;
  loadSettings: () => Promise<void>;
  setSoundEnabled: (enabled: boolean) => Promise<void>;
  setMusicEnabled: (enabled: boolean) => Promise<void>;
  setHapticsEnabled: (enabled: boolean) => Promise<void>;
  setReducedMotion: (enabled: boolean) => Promise<void>;
  setHighContrast: (enabled: boolean) => Promise<void>;
  setSelectedTheme: (themeId: string) => Promise<void>;
  setSelectedSkin: (skinId: string) => Promise<void>;
}

const SETTINGS_STORAGE_KEY = '@arrow_escape/settings_prefs';

export const useSettingsStore = create<SettingsState>((set, get) => ({
  soundEnabled: true,
  musicEnabled: true,
  hapticsEnabled: true,
  reducedMotion: false,
  highContrast: false,
  selectedThemeId: 'theme_minimal',
  selectedSkinId: 'skin_classic',
  isLoaded: false,

  loadSettings: async () => {
    try {
      const json = await AsyncStorage.getItem(SETTINGS_STORAGE_KEY);
      if (json) {
        const data = JSON.parse(json);
        set({ ...data, isLoaded: true });
        return;
      }
    } catch (e) {
      console.warn('Failed to load settings', e);
    }
    set({ isLoaded: true });
  },

  setSoundEnabled: async (soundEnabled: boolean) => {
    set({ soundEnabled });
    await AsyncStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(get()));
  },

  setMusicEnabled: async (musicEnabled: boolean) => {
    set({ musicEnabled });
    await AsyncStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(get()));
  },

  setHapticsEnabled: async (hapticsEnabled: boolean) => {
    set({ hapticsEnabled });
    await AsyncStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(get()));
  },

  setReducedMotion: async (reducedMotion: boolean) => {
    set({ reducedMotion });
    await AsyncStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(get()));
  },

  setHighContrast: async (highContrast: boolean) => {
    set({ highContrast });
    await AsyncStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(get()));
  },

  setSelectedTheme: async (selectedThemeId: string) => {
    set({ selectedThemeId });
    await AsyncStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(get()));
  },

  setSelectedSkin: async (selectedSkinId: string) => {
    set({ selectedSkinId });
    await AsyncStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(get()));
  },
}));
