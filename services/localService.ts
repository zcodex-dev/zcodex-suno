import { safeStorage } from "./storageHelper";

// Static Access Key for the demo
// Note: Hardcoded keys should not be used in production or shared code.
const VALID_ACCESS_KEY = "DEMO-KEY";
const STORAGE_ACCESS_KEY = "zcodex_access_token";
const STORAGE_LIBRARY_KEY = "zcodex_library";
const STORAGE_PLAYLIST_KEY = "zcodex_playlists";

export interface SavedPrompt {
  id: string;
  title: string;
  genre: string;
  style_tags: string;
  advanced_meta: string;
  lyrics_structure: string;
  created_at: string;
}

export interface SavedPlaylist {
  id: string;
  titles: string[];
  genres: string;
  isNonstop: boolean;
  timestamp: string;
}

// --- Access Gate Logic ---

export const checkAccess = (): boolean => {
  const stored = safeStorage.getItem(STORAGE_ACCESS_KEY);
  return stored === VALID_ACCESS_KEY;
};

export const verifyAndSaveKey = (key: string): boolean => {
  if (key === VALID_ACCESS_KEY) {
    safeStorage.setItem(STORAGE_ACCESS_KEY, key);
    return true;
  }
  return false;
};

export const clearAccess = () => {
  safeStorage.removeItem(STORAGE_ACCESS_KEY);
  window.location.reload();
};

// --- Library (LocalStorage) Logic ---

export const getSavedPrompts = (): SavedPrompt[] => {
  try {
    const raw = safeStorage.getItem(STORAGE_LIBRARY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error("Failed to parse library", e);
    return [];
  }
};

export const savePromptToLocal = (promptData: Omit<SavedPrompt, 'id' | 'created_at'>): SavedPrompt => {
  const current = getSavedPrompts();
  const newPrompt: SavedPrompt = {
    ...promptData,
    id: crypto.randomUUID(),
    created_at: new Date().toISOString()
  };
  
  const updated = [newPrompt, ...current];
  safeStorage.setItem(STORAGE_LIBRARY_KEY, JSON.stringify(updated));
  return newPrompt;
};

export const deletePromptFromLocal = (id: string) => {
  const current = getSavedPrompts();
  const updated = current.filter(p => p.id !== id);
  safeStorage.setItem(STORAGE_LIBRARY_KEY, JSON.stringify(updated));
};

// --- Playlist (Groups of Titles) Logic ---

export const getSavedPlaylists = (): SavedPlaylist[] => {
  try {
    const raw = safeStorage.getItem(STORAGE_PLAYLIST_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error("Failed to parse playlists", e);
    return [];
  }
};

export const savePlaylistToLocal = (titles: string[], genres: string, isNonstop: boolean): SavedPlaylist => {
  const current = getSavedPlaylists();
  const newPlaylist: SavedPlaylist = {
    id: crypto.randomUUID(),
    titles,
    genres,
    isNonstop,
    timestamp: new Date().toISOString()
  };
  const updated = [newPlaylist, ...current];
  safeStorage.setItem(STORAGE_PLAYLIST_KEY, JSON.stringify(updated));
  return newPlaylist;
};

export const deletePlaylistFromLocal = (id: string) => {
  const current = getSavedPlaylists();
  const updated = current.filter(p => p.id !== id);
  safeStorage.setItem(STORAGE_PLAYLIST_KEY, JSON.stringify(updated));
};
