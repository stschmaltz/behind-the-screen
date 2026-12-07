import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from 'react';
import posthog from 'posthog-js';
import { asyncFetch } from '../data/graphql/graphql-fetcher';
import { setThemeMutation } from '../data/graphql/snippets/user-preferences';
import { logger } from '../lib/logger';
import {
  applyThemeChoice,
  normalizeThemeChoice,
  onSystemSchemeChange,
  resolveTheme,
  systemPrefersDark,
  THEME_STORAGE_KEY,
  ThemeChoice,
} from '../lib/themes';

interface ThemeContextType {
  theme: ThemeChoice;
  setTheme: (theme: ThemeChoice) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const getInitialTheme = (): ThemeChoice => {
  try {
    return normalizeThemeChoice(localStorage?.getItem(THEME_STORAGE_KEY));
  } catch (_error) {
    return 'system';
  }
};

const isDark = (theme: ThemeChoice): boolean =>
  resolveTheme(theme, systemPrefersDark()) === 'dark';

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeChoice>(getInitialTheme);

  useEffect(() => {
    try {
      applyThemeChoice(theme, document.documentElement);
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch (error) {
      logger.error('Failed to apply theme to DOM/localStorage', {
        error: error instanceof Error ? error.message : String(error),
        theme,
      });
    }
  }, [theme]);

  useEffect(() => {
    const registerTheme = () =>
      posthog.register({ theme, theme_is_dark: isDark(theme) });

    registerTheme();
    if (theme !== 'system') return undefined;

    return onSystemSchemeChange(registerTheme);
  }, [theme]);

  const saveThemeToDb = async (themeToSave: ThemeChoice) => {
    try {
      await asyncFetch(setThemeMutation, {
        input: { theme: themeToSave },
      });
    } catch (error) {
      logger.error('Failed to save theme preference to DB', {
        error: error instanceof Error ? error.message : String(error),
        theme: themeToSave,
      });
    }
  };

  const setTheme = (newTheme: ThemeChoice): void => {
    setThemeState(newTheme);
    posthog.capture('theme_changed', {
      new_theme: newTheme,
      is_dark: isDark(newTheme),
    });

    saveThemeToDb(newTheme);
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextType {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }

  return context;
}
