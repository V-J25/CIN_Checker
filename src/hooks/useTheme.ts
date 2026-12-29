import { useEffect, useState } from 'react';

export type ThemeMode = 'white' | 'black' | 'polarised';

const THEME_STORAGE_KEY = 'filesure_cin_checker_theme';

function getInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'white' || saved === 'black' || saved === 'polarised') {
      return saved;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'white';
}

export function useTheme() {
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage quota errors
    }
  }, [theme]);

  return { theme, setTheme };
}
