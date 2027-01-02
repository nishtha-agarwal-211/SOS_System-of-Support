import { useState } from 'react';
import type { Resource } from '../data/resources';
import { clearStoredData, decodeBackup, encodeBackup } from './storageHelpers';

// Storage can be full or blocked (private browsing), where setItem throws.
function safeSetItem(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch (e) {
    console.warn(`Could not save ${key}; keeping it in memory only.`, e);
  }
}

function readStoredValue(key: string): unknown {
  const value = localStorage.getItem(key);
  if (!value) return null;
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

export function readStats() {
  const saved = readStoredValue('crf_analytics') as Record<string, unknown> | null;
  const count = (value: unknown) =>
    typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 ? value : 0;

  return {
    searches: count(saved?.searches),
    views: count(saved?.views),
    favorites: count(saved?.favorites),
    emergency: count(saved?.emergency),
  };
}

export function useLocalStorage() {
  const [hasConsented, setHasConsented] = useState<boolean | null>(() => {
    const consent = localStorage.getItem('crf_consent');
    if (consent === 'true') return true;
    if (consent === 'false') return false;
    return null;
  });

  const [favorites, setFavorites] = useState<string[]>(() => {
    const consent = localStorage.getItem('crf_consent');
    if (consent === 'true') {
      const saved = localStorage.getItem('crf_favorites');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {
          return [];
        }
      }
    }
    return [];
  });

  const [userResources, setUserResources] = useState<Resource[]>(() => {
    const consent = localStorage.getItem('crf_consent');
    if (consent === 'true') {
      const savedResources = localStorage.getItem('crf_user_resources');
      if (savedResources) {
        try {
          return JSON.parse(savedResources);
        } catch {
          return [];
        }
      }
    }
    return [];
  });

  const handleConsent = (allow: boolean) => {
    setHasConsented(allow);
    safeSetItem('crf_consent', String(allow));
    if (allow) {
      // Keep anything that was added while storage was off.
      safeSetItem('crf_favorites', JSON.stringify(favorites));
      safeSetItem('crf_user_resources', JSON.stringify(userResources));
    } else {
      clearStoredData(localStorage);
      setFavorites([]);
      setUserResources([]);
    }
  };

  const saveFavorites = (favs: string[]) => {
    setFavorites(favs);
    if (hasConsented) safeSetItem('crf_favorites', JSON.stringify(favs));
  };

  const addUserResource = (res: Resource) => {
    const updated = [...userResources, res];
    setUserResources(updated);
    if (hasConsented) safeSetItem('crf_user_resources', JSON.stringify(updated));
  };

  const clearAllData = () => {
    localStorage.clear();
    window.location.reload();
  };

  const trackEvent = (metric: keyof ReturnType<typeof readStats>) => {
    if (!hasConsented) return;
    const stats = readStats();
    stats[metric]++;
    safeSetItem('crf_analytics', JSON.stringify(stats));
  };

  const saveReport = (resourceName: string, issue: string) => {
    if (hasConsented) {
      const saved = readStoredValue('crf_reports');
      const reports = Array.isArray(saved) ? saved : [];
      reports.push({ resource: resourceName, issue, timestamp: new Date().toISOString() });
      safeSetItem('crf_reports', JSON.stringify(reports));
    }
  };

  const exportBackup = (): string => {
    try {
      const data = {
        favorites,
        userResources,
        hasConsented,
        analytics: JSON.parse(localStorage.getItem('crf_analytics') || '{}'),
        reports: JSON.parse(localStorage.getItem('crf_reports') || '[]'),
      };
      return encodeBackup(data);
    } catch (e) {
      console.error('Failed to export backup:', e);
      return '';
    }
  };

  const importBackup = (backupStr: string): boolean => {
    try {
      if (!backupStr) return false;
      // Each field is checked below before it is used.
      const data = decodeBackup(backupStr);
      if (!data) return false;

      const consent =
        typeof data.hasConsented === 'boolean' || data.hasConsented === null ? data.hasConsented : undefined;
      if (consent !== undefined) {
        setHasConsented(consent);
        safeSetItem('crf_consent', String(consent));
      }
      // The backup's own choice wins; without one, the current choice stands.
      const mayStore = (consent !== undefined ? consent : hasConsented) === true;

      if (Array.isArray(data.favorites)) {
        setFavorites(data.favorites);
        if (mayStore) safeSetItem('crf_favorites', JSON.stringify(data.favorites));
      }

      if (Array.isArray(data.userResources)) {
        setUserResources(data.userResources);
        if (mayStore) safeSetItem('crf_user_resources', JSON.stringify(data.userResources));
      }

      if (mayStore && data.analytics && typeof data.analytics === 'object') {
        safeSetItem('crf_analytics', JSON.stringify(data.analytics));
      }

      if (mayStore && Array.isArray(data.reports)) {
        safeSetItem('crf_reports', JSON.stringify(data.reports));
      }

      return true;
    } catch (e) {
      console.error('Failed to import backup:', e);
      return false;
    }
  };

  return {
    favorites,
    userResources,
    hasConsented,
    handleConsent,
    saveFavorites,
    addUserResource,
    clearAllData,
    trackEvent,
    saveReport,
    exportBackup,
    importBackup,
  };
}

