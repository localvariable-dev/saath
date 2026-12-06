/** Lightweight type-safe bilingual (Marathi + English) React context with localStorage persistence. */
import React, { createContext, useContext, useEffect, useState } from 'react';
import { en, Translations } from './en';
import { mr } from './mr';

export type Locale = 'mr' | 'en';

const STORAGE_KEY = 'saath_locale';
const DICTIONARIES: Record<Locale, Translations> = { mr, en };

interface LocaleContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
  toggleLocale: () => void;
  t: Translations;
}

const LocaleContext = createContext<LocaleContextValue | undefined>(undefined);

function getInitialLocale(): Locale {
  if (typeof window === 'undefined') return 'mr';
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'en' || saved === 'mr') return saved;
  } catch {
    // Ignore storage access errors in restricted environments
  }
  return 'mr';
}

export const LocaleProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [locale, setLocaleState] = useState<Locale>(getInitialLocale);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = DICTIONARIES[locale].brand.documentTitle;
    try {
      window.localStorage.setItem(STORAGE_KEY, locale);
    } catch {
      // Ignore storage write errors
    }
  }, [locale]);

  const setLocale = (next: Locale) => setLocaleState(next);
  const toggleLocale = () => setLocaleState((prev) => (prev === 'mr' ? 'en' : 'mr'));

  return (
    <LocaleContext.Provider value={{ locale, setLocale, toggleLocale, t: DICTIONARIES[locale] }}>
      {children}
    </LocaleContext.Provider>
  );
};

export function useLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) {
    throw new Error('useLocale must be used inside a LocaleProvider');
  }
  return ctx;
}
