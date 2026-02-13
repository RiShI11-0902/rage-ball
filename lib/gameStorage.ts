import AsyncStorage from '@react-native-async-storage/async-storage';

export interface GameData {
  totalCoins: number;
  bestDistance: number;
  highestLevel: number;
  ownedSkins: string[];
  equippedSkin: string;
  lastDailyReward?: number; // 👈 ADD THIS
}

const KEY = '@rageball_data';

const DEFAULTS: GameData = {
  totalCoins: 0,
  bestDistance: 0,
  highestLevel: 1,
  ownedSkins: ['default'],
  equippedSkin: 'default',
};

export async function loadGameData(): Promise<GameData> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw) return { ...DEFAULTS, ...JSON.parse(raw) };
  } catch {}
  return { ...DEFAULTS };
}

export async function saveGameData(updates: Partial<GameData>): Promise<void> {
  const current = await loadGameData();
  const updated = { ...current, ...updates };
  await AsyncStorage.setItem(KEY, JSON.stringify(updated));
}

const DAILY_REWARD_AMOUNT = 5;
const ONE_DAY = 24 * 60 * 60 * 1000;

export async function claimDailyReward(): Promise<boolean> {
  const data = await loadGameData();
  const now = Date.now();

  if (data.lastDailyReward && now - data.lastDailyReward < ONE_DAY) {
    return false; // Already claimed
  }

  await saveGameData({
    totalCoins: data.totalCoins + DAILY_REWARD_AMOUNT,
    lastDailyReward: now,
  });

  return true;
}
