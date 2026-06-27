class MemoryStorage {
  private data: Record<string, string> = {};

  getItem(key: string): string | null {
    return this.data[key] !== undefined ? this.data[key] : null;
  }

  setItem(key: string, value: string): void {
    this.data[key] = String(value);
  }

  removeItem(key: string): void {
    delete this.data[key];
  }

  clear(): void {
    this.data = {};
  }
}

let isStorageAvailable = false;
try {
  const testKey = "__storage_test__";
  localStorage.setItem(testKey, testKey);
  const retrieved = localStorage.getItem(testKey);
  localStorage.removeItem(testKey);
  isStorageAvailable = retrieved === testKey;
} catch (e) {
  isStorageAvailable = false;
}

const storageInstance = isStorageAvailable ? localStorage : new MemoryStorage();

export const safeStorage = {
  getItem: (key: string): string | null => {
    try {
      return storageInstance.getItem(key);
    } catch (e) {
      console.warn(`safeStorage.getItem critical warning for key: ${key}`, e);
      return null;
    }
  },
  setItem: (key: string, value: string): void => {
    try {
      storageInstance.setItem(key, value);
    } catch (e) {
      console.warn(`safeStorage.setItem critical warning for key: ${key}`, e);
    }
  },
  removeItem: (key: string): void => {
    try {
      storageInstance.removeItem(key);
    } catch (e) {
      console.warn(`safeStorage.removeItem critical warning for key: ${key}`, e);
    }
  }
};
