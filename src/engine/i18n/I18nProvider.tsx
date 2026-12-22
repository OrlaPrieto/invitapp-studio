'use client';

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import {
  DEFAULT_LOCALE,
  LOCALE_STORAGE_KEY,
  MESSAGES,
  type Locale,
  type UiMessages,
} from './messages';

interface I18nContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
  t: UiMessages;
}

const I18nContext = createContext<I18nContextValue>({
  locale: DEFAULT_LOCALE,
  setLocale: () => {},
  t: MESSAGES[DEFAULT_LOCALE],
});

function parseLocale(raw: string | null | undefined): Locale | null {
  if (raw === 'es' || raw === 'en') return raw;
  return null;
}

let currentOverride: Locale | null = null;
const listeners = new Set<() => void>();

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  const handleStorage = () => listener();
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', handleStorage);
  }
  return () => {
    listeners.delete(listener);
    if (typeof window !== 'undefined') {
      window.removeEventListener('storage', handleStorage);
    }
  };
}

function getClientSnapshot(): Locale {
  if (currentOverride) return currentOverride;
  if (typeof window !== 'undefined') {
    const queryLocale = parseLocale(new URLSearchParams(window.location.search).get('lang'));
    if (queryLocale) return queryLocale;
    try {
      const stored = parseLocale(window.localStorage.getItem(LOCALE_STORAGE_KEY));
      if (stored) return stored;
    } catch {
      // Ignore storage access errors
    }
  }
  return DEFAULT_LOCALE;
}

export function I18nProvider({
  initialLocale = DEFAULT_LOCALE,
  children,
}: {
  initialLocale?: Locale;
  children: ReactNode;
}) {
  const locale = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    () => initialLocale
  );

  const setLocale = useCallback((next: Locale) => {
    currentOverride = next;
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {
      // Ignore storage access errors
    }
    for (const listener of listeners) {
      listener();
    }
  }, []);

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      setLocale,
      t: MESSAGES[locale],
    }),
    [locale, setLocale]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  return useContext(I18nContext);
}
