export const THEME_STORAGE_KEY = 'dme-theme';

export const THEME_CHOICES = ['system', 'light', 'dark'] as const;

export type ThemeChoice = (typeof THEME_CHOICES)[number];
export type ResolvedTheme = Exclude<ThemeChoice, 'system'>;

export const THEME_LABELS: Record<ThemeChoice, string> = {
  system: 'System',
  light: 'Light',
  dark: 'Dark',
};

export const RETIRED_DARK_THEMES = [
  'aqua',
  'black',
  'business',
  'coffee',
  'dim',
  'dracula',
  'forest',
  'halloween',
  'luxury',
  'night',
  'sunset',
  'synthwave',
];

export const RETIRED_LIGHT_THEMES = [
  'acid',
  'autumn',
  'bumblebee',
  'cmyk',
  'corporate',
  'cyberpunk',
  'emerald',
  'fantasy',
  'garden',
  'lemonade',
  'lofi',
  'nord',
  'pastel',
  'retro',
  'valentine',
  'winter',
  'wireframe',
];

export const FORMER_DEFAULT_THEME = 'cupcake';

export const normalizeThemeChoice = (
  stored: string | null | undefined,
): ThemeChoice => {
  if (stored === 'light' || stored === 'dark') return stored;
  if (!stored || stored === FORMER_DEFAULT_THEME) return 'system';
  if (RETIRED_DARK_THEMES.includes(stored)) return 'dark';
  if (RETIRED_LIGHT_THEMES.includes(stored)) return 'light';

  return 'system';
};

export const resolveTheme = (
  choice: ThemeChoice,
  prefersDark: boolean,
): ResolvedTheme => {
  if (choice !== 'system') return choice;

  return prefersDark ? 'dark' : 'light';
};

const DARK_SCHEME_QUERY = '(prefers-color-scheme: dark)';

const canMatchMedia = (): boolean =>
  typeof window !== 'undefined' && typeof window.matchMedia === 'function';

export const systemPrefersDark = (): boolean =>
  canMatchMedia() && window.matchMedia(DARK_SCHEME_QUERY).matches;

export const onSystemSchemeChange = (listener: () => void): (() => void) => {
  if (!canMatchMedia()) return () => undefined;

  const query = window.matchMedia(DARK_SCHEME_QUERY);
  if (typeof query.addEventListener !== 'function') return () => undefined;

  query.addEventListener('change', listener);

  return () => query.removeEventListener('change', listener);
};

export const applyThemeChoice = (
  choice: ThemeChoice,
  root: HTMLElement,
): void => {
  if (choice === 'system') {
    root.removeAttribute('data-theme');

    return;
  }

  root.setAttribute('data-theme', choice);
};

export const themeInitScript = `(function(){try{var t=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});var d=${JSON.stringify(RETIRED_DARK_THEMES)};var l=${JSON.stringify(RETIRED_LIGHT_THEMES)};var c=t==='light'||t==='dark'?t:d.indexOf(t)>-1?'dark':l.indexOf(t)>-1?'light':'';if(c)document.documentElement.setAttribute('data-theme',c);}catch(e){}})();`;
