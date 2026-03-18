import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { MotiView } from 'moti';
import { COLORS } from '../constants/colors';
import { useGameStore } from '../store/gameStore';
import { GEM_PURCHASABLE_POWER_UPS, POWER_UP_CONFIGS } from '../constants/powerups';
import { usePurchases } from '../hooks/usePurchases';
import { setGems as saveGems } from '../utils/storage';

interface ShopScreenProps {
  onBack: () => void;
}

export const ShopScreen: React.FC<ShopScreenProps> = ({ onBack }) => {
  const store = useGameStore();
  const { purchaseGemPack, purchaseLabPass, purchaseMadScientist } =
    usePurchases();

  const handleBuyGems = async (size: 'small' | 'medium' | 'large') => {
    const success = await purchaseGemPack(size);
    if (success) {
      await saveGems(store.gems);
      Alert.alert('Success!', 'Gems added to your account!');
    } else {
      Alert.alert('Oops', 'Purchase failed. Please try again.');
    }
  };

  const handleBuyPowerUp = async (type: string) => {
    const config = POWER_UP_CONFIGS[type as keyof typeof POWER_UP_CONFIGS];
    if (!config) return;

    const success = store.spendGems(config.gemCost);
    if (success) {
      await saveGems(store.gems);
      Alert.alert('Purchased!', `${config.emoji} ${config.name} ready to use!`);
    } else {
      Alert.alert(
        'Not enough gems',
        `You need ${config.gemCost} gems. Current: ${store.gems}`
      );
    }
  };

  const handleLabPass = async () => {
    const success = await purchaseLabPass();
    if (success) {
      Alert.alert('Welcome!', 'Lab Pass activated! Enjoy your benefits!');
    }
  };

  const handleMadScientist = async () => {
    const success = await purchaseMadScientist();
    if (success) {
      Alert.alert('Awesome!', 'Mad Scientist Pack unlocked!');
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>💎 GEM SHOP</Text>
        <View style={styles.gemsDisplay}>
          <Text style={styles.gemBalance}>💎 {store.gems}</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Gem Packs */}
        <Text style={styles.sectionTitle}>GEM PACKS</Text>
        <View style={styles.gemPacksRow}>
          <TouchableOpacity
            style={styles.gemPack}
            onPress={() => handleBuyGems('small')}
          >
            <Text style={styles.gemPackAmount}>💎 100</Text>
            <Text style={styles.gemPackPrice}>$0.99</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.gemPack, styles.gemPackPopular]}
            onPress={() => handleBuyGems('medium')}
          >
            <Text style={styles.popularBadge}>POPULAR</Text>
            <Text style={styles.gemPackAmount}>💎 350</Text>
            <Text style={styles.gemPackPrice}>$2.99</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.gemPack, styles.gemPackBest]}
            onPress={() => handleBuyGems('large')}
          >
            <Text style={styles.bestBadge}>BEST VALUE</Text>
            <Text style={styles.gemPackAmount}>💎 1000</Text>
            <Text style={styles.gemPackBonus}>+ ❄️ Freeze Ball</Text>
            <Text style={styles.gemPackPrice}>$7.99</Text>
          </TouchableOpacity>
        </View>

        {/* Power-ups */}
        <Text style={styles.sectionTitle}>POWER-UPS</Text>
        <View style={styles.powerUpsGrid}>
          {GEM_PURCHASABLE_POWER_UPS.map((type) => {
            const config = POWER_UP_CONFIGS[type];
            const canAfford = store.gems >= config.gemCost;
            return (
              <TouchableOpacity
                key={type}
                style={[
                  styles.powerUpCard,
                  !canAfford && styles.powerUpDisabled,
                ]}
                onPress={() => handleBuyPowerUp(type)}
                disabled={!canAfford}
              >
                <Text style={styles.powerUpEmoji}>{config.emoji}</Text>
                <Text style={styles.powerUpName}>{config.name}</Text>
                <Text
                  style={[
                    styles.powerUpCost,
                    !canAfford && styles.powerUpCostDisabled,
                  ]}
                >
                  💎 {config.gemCost}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Subscriptions */}
        <Text style={styles.sectionTitle}>PREMIUM</Text>

        {!store.hasLabPass && (
          <MotiView
            from={{ opacity: 0, translateY: 10 }}
            animate={{ opacity: 1, translateY: 0 }}
          >
            <TouchableOpacity
              style={styles.premiumCard}
              onPress={handleLabPass}
            >
              <View style={styles.premiumHeader}>
                <Text style={styles.premiumTitle}>⭐ Lab Pass</Text>
                <Text style={styles.premiumPrice}>$2.99/month</Text>
              </View>
              <View style={styles.premiumPerks}>
                <Text style={styles.perkText}>✅ Ad-free experience</Text>
                <Text style={styles.perkText}>✅ 2x gem earning rate</Text>
                <Text style={styles.perkText}>✅ Exclusive neon skins</Text>
                <Text style={styles.perkText}>✅ 1 free revive per day</Text>
                <Text style={styles.perkText}>✅ 🌈 Rainbow power-up</Text>
                <Text style={styles.perkText}>✅ Leaderboard badge</Text>
                <Text style={styles.perkText}>✅ 200 gems on signup</Text>
              </View>
            </TouchableOpacity>
          </MotiView>
        )}

        {!store.hasMadScientist && (
          <MotiView
            from={{ opacity: 0, translateY: 10 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ delay: 100 }}
          >
            <TouchableOpacity
              style={[styles.premiumCard, styles.madScientistCard]}
              onPress={handleMadScientist}
            >
              <View style={styles.premiumHeader}>
                <Text style={styles.premiumTitle}>🧪 Mad Scientist Pack</Text>
                <Text style={styles.premiumPrice}>$4.99 one-time</Text>
              </View>
              <View style={styles.premiumPerks}>
                <Text style={styles.perkText}>✅ Remove ads forever</Text>
                <Text style={styles.perkText}>✅ 3 exclusive scientist skins</Text>
                <Text style={styles.perkText}>✅ Neon lab beaker skin</Text>
                <Text style={styles.perkText}>✅ 1.5x gem multiplier</Text>
                <Text style={styles.perkText}>✅ 300 gems bonus</Text>
              </View>
            </TouchableOpacity>
          </MotiView>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 60,
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  backButton: {
    width: 70,
  },
  backText: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 16,
    color: COLORS.blue,
  },
  title: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 20,
    color: COLORS.gem,
    textShadowColor: COLORS.gem,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  gemsDisplay: {
    width: 70,
    alignItems: 'flex-end',
  },
  gemBalance: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 14,
    color: COLORS.gem,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  sectionTitle: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 16,
    color: COLORS.textSecondary,
    letterSpacing: 2,
    marginTop: 20,
    marginBottom: 12,
  },
  gemPacksRow: {
    flexDirection: 'row',
    gap: 8,
  },
  gemPack: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  gemPackPopular: {
    borderColor: COLORS.blue,
    backgroundColor: 'rgba(0, 212, 255, 0.08)',
  },
  gemPackBest: {
    borderColor: COLORS.gold,
    backgroundColor: 'rgba(255, 215, 0, 0.08)',
  },
  popularBadge: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 8,
    color: COLORS.blue,
    backgroundColor: 'rgba(0, 212, 255, 0.2)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginBottom: 4,
  },
  bestBadge: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 8,
    color: COLORS.gold,
    backgroundColor: 'rgba(255, 215, 0, 0.2)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginBottom: 4,
  },
  gemPackAmount: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 18,
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  gemPackBonus: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 10,
    color: COLORS.freeze,
    marginBottom: 4,
  },
  gemPackPrice: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 14,
    color: COLORS.green,
  },
  powerUpsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  powerUpCard: {
    width: '31%',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  powerUpDisabled: {
    opacity: 0.4,
  },
  powerUpEmoji: {
    fontSize: 24,
    marginBottom: 4,
  },
  powerUpName: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 10,
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: 4,
  },
  powerUpCost: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 12,
    color: COLORS.gem,
  },
  powerUpCostDisabled: {
    color: COLORS.textSecondary,
  },
  premiumCard: {
    backgroundColor: 'rgba(255, 215, 0, 0.06)',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.2)',
    marginBottom: 12,
  },
  madScientistCard: {
    backgroundColor: 'rgba(191, 95, 255, 0.06)',
    borderColor: 'rgba(191, 95, 255, 0.2)',
  },
  premiumHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  premiumTitle: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 18,
    color: COLORS.textPrimary,
  },
  premiumPrice: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 16,
    color: COLORS.green,
  },
  premiumPerks: {
    gap: 4,
  },
  perkText: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 13,
    color: COLORS.textSecondary,
  },
});
