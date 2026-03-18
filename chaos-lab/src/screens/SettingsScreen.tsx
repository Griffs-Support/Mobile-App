import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Switch,
  TextInput,
  Alert,
} from 'react-native';
import { COLORS } from '../constants/colors';
import { useGameStore } from '../store/gameStore';
import { usePurchases } from '../hooks/usePurchases';
import {
  setUsername as saveUsername,
  setSettings,
} from '../utils/storage';
import { setHapticsEnabled } from '../utils/haptics';

interface SettingsScreenProps {
  onBack: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({ onBack }) => {
  const store = useGameStore();
  const { restorePurchases } = usePurchases();
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(store.username || '');
  const [restoring, setRestoring] = useState(false);

  const handleToggleSound = async (value: boolean) => {
    store.setSoundEnabled(value);
    await setSettings({ soundEnabled: value, hapticsEnabled: store.hapticsEnabled });
  };

  const handleToggleHaptics = async (value: boolean) => {
    store.setHapticsEnabled(value);
    setHapticsEnabled(value);
    await setSettings({ soundEnabled: store.soundEnabled, hapticsEnabled: value });
  };

  const handleSaveName = async () => {
    const name = nameInput.trim();
    if (name.length < 2) {
      Alert.alert('Too short', 'Username must be at least 2 characters.');
      return;
    }
    await saveUsername(name);
    store.setUsername(name);
    setEditingName(false);
    Alert.alert('Saved!', `Username changed to ${name}`);
  };

  const handleRestorePurchases = async () => {
    setRestoring(true);
    const success = await restorePurchases();
    setRestoring(false);
    if (success) {
      Alert.alert('Restored!', 'Your purchases have been restored.');
    } else {
      Alert.alert('No purchases found', 'No previous purchases to restore.');
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>⚙️ SETTINGS</Text>
        <View style={styles.backButton} />
      </View>

      <View style={styles.content}>
        {/* Sound */}
        <View style={styles.settingRow}>
          <Text style={styles.settingLabel}>🔊 Sound Effects</Text>
          <Switch
            value={store.soundEnabled}
            onValueChange={handleToggleSound}
            trackColor={{ false: '#333', true: COLORS.green }}
            thumbColor={COLORS.textPrimary}
          />
        </View>

        {/* Haptics */}
        <View style={styles.settingRow}>
          <Text style={styles.settingLabel}>📳 Haptic Feedback</Text>
          <Switch
            value={store.hapticsEnabled}
            onValueChange={handleToggleHaptics}
            trackColor={{ false: '#333', true: COLORS.green }}
            thumbColor={COLORS.textPrimary}
          />
        </View>

        {/* Username */}
        <View style={styles.settingRow}>
          <Text style={styles.settingLabel}>👤 Username</Text>
          {editingName ? (
            <View style={styles.nameEditRow}>
              <TextInput
                style={styles.nameInput}
                value={nameInput}
                onChangeText={setNameInput}
                maxLength={16}
                autoFocus
              />
              <TouchableOpacity onPress={handleSaveName}>
                <Text style={styles.saveText}>Save</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity onPress={() => setEditingName(true)}>
              <Text style={styles.usernameValue}>
                {store.username || 'Not set'} ✏️
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Subscription status */}
        <View style={styles.statusSection}>
          <Text style={styles.statusTitle}>Subscription Status</Text>
          <Text style={styles.statusItem}>
            Lab Pass: {store.hasLabPass ? '✅ Active' : '❌ Not active'}
          </Text>
          <Text style={styles.statusItem}>
            Mad Scientist: {store.hasMadScientist ? '✅ Owned' : '❌ Not owned'}
          </Text>
          <Text style={styles.statusItem}>
            Ad-Free: {store.isAdFree ? '✅ Yes' : '❌ No'}
          </Text>
        </View>

        {/* Restore purchases */}
        <TouchableOpacity
          style={styles.restoreButton}
          onPress={handleRestorePurchases}
          disabled={restoring}
        >
          <Text style={styles.restoreText}>
            {restoring ? 'Restoring...' : '🔄 Restore Purchases'}
          </Text>
        </TouchableOpacity>

        {/* Version */}
        <Text style={styles.versionText}>Chaos Lab! v1.0.0</Text>
      </View>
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
    color: COLORS.textPrimary,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.06)',
  },
  settingLabel: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 16,
    color: COLORS.textPrimary,
  },
  nameEditRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  nameInput: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    color: COLORS.textPrimary,
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 14,
    width: 120,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  saveText: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 14,
    color: COLORS.green,
  },
  usernameValue: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 14,
    color: COLORS.blue,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.1)',
    marginVertical: 20,
  },
  statusSection: {
    gap: 8,
    marginBottom: 20,
  },
  statusTitle: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 14,
    color: COLORS.textSecondary,
    letterSpacing: 2,
    marginBottom: 4,
  },
  statusItem: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  restoreButton: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    marginBottom: 20,
  },
  restoreText: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 15,
    color: COLORS.textPrimary,
  },
  versionText: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 20,
  },
});
