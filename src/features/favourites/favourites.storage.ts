import AsyncStorage from '@react-native-async-storage/async-storage';

import type { FavouritesPersistedData } from './favourites.types';

const FAVOURITES_STORAGE_KEY = 'lumora_favourites_v1';

export async function loadFavouritesFromStorage(): Promise<FavouritesPersistedData> {
  try {
    const raw = await AsyncStorage.getItem(FAVOURITES_STORAGE_KEY);
    if (!raw) {
      return { items: {}, order: [] };
    }
    const parsed = JSON.parse(raw) as Partial<FavouritesPersistedData>;
    if (!parsed || typeof parsed !== 'object' || !parsed.items || !Array.isArray(parsed.order)) {
      return { items: {}, order: [] };
    }
    return {
      items: parsed.items,
      order: parsed.order.filter((id) => Boolean(parsed.items?.[id])),
    };
  } catch {
    return { items: {}, order: [] };
  }
}

export async function saveFavouritesToStorage(data: FavouritesPersistedData): Promise<void> {
  try {
    await AsyncStorage.setItem(FAVOURITES_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Gracefully ignore persistence errors
  }
}
