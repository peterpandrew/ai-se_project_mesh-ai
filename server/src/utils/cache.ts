const cache = new Map<string, unknown>();

export const getCachedValue = <T>(key: string): T | undefined =>
  cache.get(key) as T | undefined;

export const setCachedValue = <T>(key: string, value: T): void => {
  cache.set(key, value);
};

export const deleteCachedValue = (key: string): boolean => cache.delete(key);
