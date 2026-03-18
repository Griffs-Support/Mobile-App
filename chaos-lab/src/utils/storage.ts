import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  USERNAME: '@chaos_lab_username',
  BEST_SCORE: '@chaos_lab_best_score',
  GEMS: '@chaos_lab_gems',
  SETTINGS: '@chaos_lab_settings',
  SESSION_COUNT: '@chaos_lab_session_count',
  HAS_REACHED_500: '@chaos_lab_reached_500',
  PURCHASES: '@chaos_lab_purchases',
  DAILY_REVIVE_DATE: '@chaos_lab_daily_revive_date',
  DAILY_REVIVE_USED: '@chaos_lab_daily_revive_used',
};

export async function getUsername(): Promise<string | null> {
  return AsyncStorage.getItem(KEYS.USERNAME);
}

export async function setUsername(name: string): Promise<void> {
  await AsyncStorage.setItem(KEYS.USERNAME, name);
}

export async function getBestScore(): Promise<number> {
  const val = await AsyncStorage.getItem(KEYS.BEST_SCORE);
  return val ? parseInt(val, 10) : 0;
}

export async function setBestScore(score: number): Promise<void> {
  await AsyncStorage.setItem(KEYS.BEST_SCORE, score.toString());
}

export async function getGems(): Promise<number> {
  const val = await AsyncStorage.getItem(KEYS.GEMS);
  return val ? parseInt(val, 10) : 0;
}

export async function setGems(gems: number): Promise<void> {
  await AsyncStorage.setItem(KEYS.GEMS, gems.toString());
}

export interface GameSettings {
  soundEnabled: boolean;
  hapticsEnabled: boolean;
}

const DEFAULT_SETTINGS: GameSettings = {
  soundEnabled: true,
  hapticsEnabled: true,
};

export async function getSettings(): Promise<GameSettings> {
  const val = await AsyncStorage.getItem(KEYS.SETTINGS);
  return val ? JSON.parse(val) : DEFAULT_SETTINGS;
}

export async function setSettings(settings: GameSettings): Promise<void> {
  await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
}

export async function getSessionCount(): Promise<number> {
  const val = await AsyncStorage.getItem(KEYS.SESSION_COUNT);
  return val ? parseInt(val, 10) : 0;
}

export async function incrementSessionCount(): Promise<number> {
  const count = await getSessionCount();
  const newCount = count + 1;
  await AsyncStorage.setItem(KEYS.SESSION_COUNT, newCount.toString());
  return newCount;
}

export async function getHasReached500(): Promise<boolean> {
  const val = await AsyncStorage.getItem(KEYS.HAS_REACHED_500);
  return val === 'true';
}

export async function setHasReached500(): Promise<void> {
  await AsyncStorage.setItem(KEYS.HAS_REACHED_500, 'true');
}

export async function checkDailyRevive(): Promise<boolean> {
  const dateStr = await AsyncStorage.getItem(KEYS.DAILY_REVIVE_DATE);
  const today = new Date().toDateString();
  if (dateStr !== today) {
    await AsyncStorage.setItem(KEYS.DAILY_REVIVE_DATE, today);
    await AsyncStorage.setItem(KEYS.DAILY_REVIVE_USED, 'false');
    return false; // not used today
  }
  const used = await AsyncStorage.getItem(KEYS.DAILY_REVIVE_USED);
  return used === 'true';
}

export async function markDailyReviveUsed(): Promise<void> {
  await AsyncStorage.setItem(KEYS.DAILY_REVIVE_USED, 'true');
}
