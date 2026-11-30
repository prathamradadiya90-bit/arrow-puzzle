import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Coins, Check, Lock, Sparkles, ShieldCheck } from 'lucide-react-native';
import { THEMES, getTheme } from '../../src/constants/themes';
import { IN_APP_PRODUCTS, BillingService } from '../../src/services/billing/BillingService';
import { useWalletStore } from '../../src/stores/walletStore';
import { useProgressionStore } from '../../src/stores/progressionStore';
import { useSettingsStore } from '../../src/stores/settingsStore';
import { HapticsService } from '../../src/services/haptics/HapticsService';
import { AudioService } from '../../src/services/audio/AudioService';

export default function ShopScreen() {
  const [activeTab, setActiveTab] = useState<'themes' | 'coins'>('themes');

  const coins = useWalletStore((state) => state.coins);
  const spendCoins = useWalletStore((state) => state.spendCoins);
  const unlockedItems = useProgressionStore((state) => state.unlockedItems);
  const unlockItem = useProgressionStore((state) => state.unlockItem);

  const selectedThemeId = useSettingsStore((state) => state.selectedThemeId);
  const setSelectedTheme = useSettingsStore((state) => state.setSelectedTheme);
  const currentTheme = getTheme(selectedThemeId);

  const handleEquipTheme = async (themeId: string) => {
    HapticsService.lightTap();
    await setSelectedTheme(themeId);
    AudioService.playTap();
  };

  const handleBuyTheme = async (themeId: string, price: number) => {
    if (coins < price) {
      HapticsService.warning();
      Alert.alert('Insufficient Coins', 'Play more levels or visit the coin shop to get more coins!');
      return;
    }

    const spent = await spendCoins(price, `Unlocked ${THEMES[themeId].name}`);
    if (spent) {
      await unlockItem(themeId);
      await setSelectedTheme(themeId);
      AudioService.playUnlock();
      HapticsService.success();
    }
  };

  const handlePurchaseIAP = async (productId: string) => {
    HapticsService.mediumTap();
    const success = await BillingService.purchaseProduct(productId);
    if (success) {
      AudioService.playUnlock();
      HapticsService.success();
      Alert.alert('Purchase Successful', 'Your items have been granted!');
    }
  };

  const handleRestorePurchases = async () => {
    const result = await BillingService.restorePurchases();
    Alert.alert('Restore Purchases', result.message);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: currentTheme.background }]}>
      {/* Top Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.headerTitle, { color: currentTheme.textPrimary }]}>Store</Text>
          <Text style={[styles.headerSubtitle, { color: currentTheme.textSecondary }]}>
            Themes, skins, and boosters
          </Text>
        </View>

        <View
          style={[
            styles.coinsBadge,
            { backgroundColor: currentTheme.cardBackground, borderColor: currentTheme.cardBorder },
          ]}
        >
          <Coins size={18} color="#FBBF24" />
          <Text style={[styles.coinsAmount, { color: currentTheme.textPrimary }]}>{coins}</Text>
        </View>
      </View>

      {/* Segmented Tab Control */}
      <View style={[styles.tabBar, { backgroundColor: currentTheme.cardBackground }]}>
        <TouchableOpacity
          style={[
            styles.tabButton,
            activeTab === 'themes' && { backgroundColor: currentTheme.accent },
          ]}
          onPress={() => {
            HapticsService.lightTap();
            setActiveTab('themes');
          }}
        >
          <Text
            style={[
              styles.tabText,
              { color: activeTab === 'themes' ? '#FFFFFF' : currentTheme.textSecondary },
            ]}
          >
            Themes (15)
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.tabButton,
            activeTab === 'coins' && { backgroundColor: currentTheme.accent },
          ]}
          onPress={() => {
            HapticsService.lightTap();
            setActiveTab('coins');
          }}
        >
          <Text
            style={[
              styles.tabText,
              { color: activeTab === 'coins' ? '#FFFFFF' : currentTheme.textSecondary },
            ]}
          >
            Coins & Packs
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {activeTab === 'themes' ? (
          <View>
            {Object.values(THEMES).map((theme) => {
              const isUnlocked = unlockedItems.includes(theme.id) || theme.priceCoins === 0;
              const isEquipped = selectedThemeId === theme.id;

              return (
                <View
                  key={theme.id}
                  style={[
                    styles.themeCard,
                    {
                      backgroundColor: currentTheme.cardBackground,
                      borderColor: isEquipped ? theme.arrowBody : currentTheme.cardBorder,
                      borderWidth: isEquipped ? 2 : 1,
                    },
                  ]}
                >
                  <View style={styles.themeInfo}>
                    <Text style={[styles.themeName, { color: currentTheme.textPrimary }]}>
                      {theme.name}
                    </Text>
                    <Text style={[styles.themeDesc, { color: currentTheme.textSecondary }]}>
                      {theme.description}
                    </Text>

                    {/* Color Swatches Palette */}
                    <View style={styles.swatchesRow}>
                      <View style={[styles.swatch, { backgroundColor: theme.background }]} />
                      <View style={[styles.swatch, { backgroundColor: theme.boardBackground }]} />
                      <View style={[styles.swatch, { backgroundColor: theme.arrowBody }]} />
                      <View style={[styles.swatch, { backgroundColor: theme.arrowHead }]} />
                      <View style={[styles.swatch, { backgroundColor: theme.accent }]} />
                    </View>
                  </View>

                  <View style={styles.actionContainer}>
                    {isEquipped ? (
                      <View style={[styles.equippedBadge, { backgroundColor: theme.arrowBody }]}>
                        <Check size={16} color="#FFFFFF" />
                        <Text style={styles.equippedText}>EQUIPPED</Text>
                      </View>
                    ) : isUnlocked ? (
                      <TouchableOpacity
                        style={[styles.equipButton, { borderColor: theme.arrowBody }]}
                        onPress={() => handleEquipTheme(theme.id)}
                      >
                        <Text style={[styles.equipButtonText, { color: theme.arrowBody }]}>Equip</Text>
                      </TouchableOpacity>
                    ) : (
                      <TouchableOpacity
                        style={[styles.buyButton, { backgroundColor: currentTheme.accent }]}
                        onPress={() => handleBuyTheme(theme.id, theme.priceCoins)}
                      >
                        <Coins size={14} color="#FBBF24" style={{ marginRight: 4 }} />
                        <Text style={styles.buyButtonText}>{theme.priceCoins}</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              );
            })}
          </View>
        ) : (
          <View>
            {/* In-App Products */}
            {IN_APP_PRODUCTS.map((product) => (
              <View
                key={product.productId}
                style={[
                  styles.productCard,
                  { backgroundColor: currentTheme.cardBackground, borderColor: currentTheme.cardBorder },
                ]}
              >
                <View style={{ flex: 1, marginRight: 12 }}>
                  <Text style={[styles.productTitle, { color: currentTheme.textPrimary }]}>
                    {product.title}
                  </Text>
                  <Text style={[styles.productDesc, { color: currentTheme.textSecondary }]}>
                    {product.description}
                  </Text>
                </View>

                <TouchableOpacity
                  style={[styles.iapButton, { backgroundColor: currentTheme.accent }]}
                  onPress={() => handlePurchaseIAP(product.productId)}
                >
                  <Text style={styles.iapButtonText}>{product.priceFormatted}</Text>
                </TouchableOpacity>
              </View>
            ))}

            {/* Restore Purchases Button */}
            <TouchableOpacity style={styles.restoreButton} onPress={handleRestorePurchases}>
              <ShieldCheck size={16} color={currentTheme.textSecondary} />
              <Text style={[styles.restoreButtonText, { color: currentTheme.textSecondary }]}>
                Restore Purchases
              </Text>
            </TouchableOpacity>
          </View>
        )}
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
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '900',
  },
  headerSubtitle: {
    fontSize: 14,
    fontWeight: '500',
    marginTop: 2,
  },
  coinsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  coinsAmount: {
    fontSize: 14,
    fontWeight: '800',
    marginLeft: 6,
  },
  tabBar: {
    flexDirection: 'row',
    marginHorizontal: 20,
    borderRadius: 14,
    padding: 4,
    marginBottom: 16,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  tabText: {
    fontSize: 13,
    fontWeight: '700',
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 28,
  },
  themeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
  },
  themeInfo: {
    flex: 1,
    marginRight: 12,
  },
  themeName: {
    fontSize: 16,
    fontWeight: '800',
  },
  themeDesc: {
    fontSize: 12,
    marginTop: 2,
    lineHeight: 16,
  },
  swatchesRow: {
    flexDirection: 'row',
    marginTop: 10,
    gap: 6,
  },
  swatch: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  actionContainer: {
    alignItems: 'flex-end',
  },
  equippedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  equippedText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
    marginLeft: 4,
  },
  equipButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1.5,
  },
  equipButtonText: {
    fontSize: 13,
    fontWeight: '700',
  },
  buyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  buyButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  productCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 18,
    borderWidth: 1,
    padding: 18,
    marginBottom: 12,
  },
  productTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  productDesc: {
    fontSize: 12,
    marginTop: 2,
  },
  iapButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },
  iapButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  restoreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    marginTop: 8,
  },
  restoreButtonText: {
    fontSize: 13,
    fontWeight: '600',
    marginLeft: 6,
  },
});
