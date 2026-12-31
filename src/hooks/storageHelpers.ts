// Pure parts of useLocalStorage, kept free of React so that `node --test` can cover them.

/** Everything removed when a person turns local storage off. */
export const STORED_DATA_KEYS = ['crf_favorites', 'crf_analytics', 'crf_reports', 'crf_user_resources'];

export function clearStoredData(storage: { removeItem(key: string): void }): void {
  STORED_DATA_KEYS.forEach((key) => storage.removeItem(key));
}

/** The text a person copies to back up their data. */
export function encodeBackup(data: object): string {
  return btoa(encodeURIComponent(JSON.stringify(data)));
}

/** Reads a backup. Throws on bad Base64 or JSON, and returns null if it is not an object. */
export function decodeBackup(backup: string): Record<string, unknown> | null {
  const data: unknown = JSON.parse(decodeURIComponent(atob(backup.trim())));
  return data && typeof data === 'object' && !Array.isArray(data) ? (data as Record<string, unknown>) : null;
}
