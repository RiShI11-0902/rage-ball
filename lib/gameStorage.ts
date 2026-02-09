import AsyncStorage from '@react-native-async-storage/async-storage';

export interface GameData {
  totalCoins: number;
  bestDistance: number;
  highestLevel: number;
  ownedSkins: string[];
  equippedSkin: string;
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
