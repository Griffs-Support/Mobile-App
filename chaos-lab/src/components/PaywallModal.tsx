import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Modal } from 'react-native';
import { MotiView } from 'moti';
import { COLORS } from '../constants/colors';

type PaywallType = 'labPassUpsell' | 'madScientistOffer' | 'none';

interface PaywallModalProps {
  visible: boolean;
  type: PaywallType;
  onPurchase: () => void;
  onDismiss: () => void;
}

export const PaywallModal: React.FC<PaywallModalProps> = ({
  visible,
  type,
  onPurchase,
  onDismiss,
}) => {
  if (type === 'none') return null;

  const config = type === 'labPassUpsell'
    ? {
        title: "You're good at this!",
        subtitle: 'Go further with Lab Pass',
        emoji: '⭐',
        perks: [
          'Ad-free experience',
          '2x gem earning rate',
          'Exclusive neon skins',
          '1 free revive per day',
          '🌈 Rainbow power-up',
        ],
        price: '$2.99/month',
        buttonColor: COLORS.gold,
      }
    : {
        title: 'Support the Lab!',
        subtitle: 'Unlock the Mad Scientist Pack',
        emoji: '🧪',
        perks: [
          'Remove ads forever',
          '3 exclusive scientist skins',
          'Neon lab beaker skin',
          '1.5x gem multiplier',
          '300 gems bonus',
        ],
        price: '$4.99 one-time',
        buttonColor: COLORS.purple,
      };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <MotiView
          from={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', damping: 10 }}
          style={styles.container}
        >
          <Text style={styles.emoji}>{config.emoji}</Text>
          <Text style={styles.title}>{config.title}</Text>
          <Text style={styles.subtitle}>{config.subtitle}</Text>

          <View style={styles.perksContainer}>
            {config.perks.map((perk, i) => (
              <Text key={i} style={styles.perkText}>
                ✅ {perk}
              </Text>
            ))}
          </View>

          <TouchableOpacity
            style={[styles.purchaseButton, { backgroundColor: config.buttonColor }]}
            onPress={onPurchase}
          >
            <Text style={styles.purchaseText}>{config.price}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.dismissButton} onPress={onDismiss}>
            <Text style={styles.dismissText}>Maybe later</Text>
          </TouchableOpacity>
        </MotiView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    alignItems: 'center',
    justifyContent: 'center',
  },
  container: {
    backgroundColor: COLORS.backgroundLight,
    borderRadius: 24,
    padding: 30,
    width: '85%',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  emoji: {
    fontSize: 48,
    marginBottom: 12,
  },
  title: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 22,
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: 4,
  },
  subtitle: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 16,
  },
  perksContainer: {
    width: '100%',
    gap: 6,
    marginBottom: 20,
  },
  perkText: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  purchaseButton: {
    paddingHorizontal: 40,
    paddingVertical: 14,
    borderRadius: 22,
    marginBottom: 12,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 15,
    elevation: 8,
  },
  purchaseText: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 18,
    color: COLORS.background,
  },
  dismissButton: {
    paddingVertical: 8,
  },
  dismissText: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 14,
    color: COLORS.textSecondary,
  },
});
