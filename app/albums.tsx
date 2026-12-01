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
import { ChevronLeft, Play, Sparkles } from 'lucide-react-native';
import { MysteryArtworkService, MYSTERY_ARTWORKS } from '../src/game/mystery/mysteryArtworks';
import { useSettingsStore } from '../src/stores/settingsStore';
import { getTheme } from '../src/constants/themes';
import { HapticsService } from '../src/services/haptics/HapticsService';

export default function AlbumsScreen() {
  const router = useRouter();
  const selectedThemeId = useSettingsStore((state) => state.selectedThemeId);
  const theme = getTheme(selectedThemeId);

  const handlePlayReveal = (artworkId: string) => {
    HapticsService.mediumTap();
    router.push({
      pathname: '/game',
      params: { mode: 'mystery', shapeName: artworkId },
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
          <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>Artwork Albums</Text>
          <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>
            Clear arrows to uncover hidden pictures
          </Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {MYSTERY_ARTWORKS.map((art) => (
          <View
            key={art.id}
            style={[
              styles.artCard,
              { backgroundColor: theme.cardBackground, borderColor: theme.cardBorder },
            ]}
          >
            {/* 7x7 Mini Artwork Preview */}
            <View style={styles.pixelGrid}>
              {art.gridColors.map((row, y) => (
                <View key={y} style={{ flexDirection: 'row' }}>
                  {row.map((color, x) => (
                    <View
                      key={x}
                      style={[
                        styles.pixel,
                        { backgroundColor: color },
                      ]}
                    />
                  ))}
                </View>
              ))}
            </View>

            <View style={styles.artInfo}>
              <View style={styles.badgeRow}>
                <View style={[styles.categoryBadge, { backgroundColor: art.themeAccent }]}>
                  <Text style={styles.categoryText}>{art.category.toUpperCase()}</Text>
                </View>
              </View>

              <Text style={[styles.artTitle, { color: theme.textPrimary }]}>{art.title}</Text>
              <Text style={[styles.artDesc, { color: theme.textSecondary }]}>{art.description}</Text>

              <TouchableOpacity
                style={[styles.playButton, { backgroundColor: art.themeAccent }]}
                onPress={() => handlePlayReveal(art.id)}
              >
                <Play size={16} color="#FFFFFF" fill="#FFFFFF" style={{ marginRight: 6 }} />
                <Text style={styles.playButtonText}>Reveal Picture</Text>
              </TouchableOpacity>
            </View>
          </View>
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
  artCard: {
    flexDirection: 'row',
    borderRadius: 22,
    borderWidth: 1,
    padding: 16,
    marginBottom: 14,
    alignItems: 'center',
  },
  pixelGrid: {
    width: 84,
    height: 84,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#334155',
  },
  pixel: {
    width: 12,
    height: 12,
  },
  artInfo: {
    flex: 1,
    marginLeft: 16,
  },
  badgeRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  categoryBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  categoryText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
  },
  artTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  artDesc: {
    fontSize: 12,
    marginTop: 2,
    marginBottom: 10,
    lineHeight: 16,
  },
  playButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 12,
    width: 130,
  },
  playButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
});
