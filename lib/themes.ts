export const THEME_STORAGE_KEY = 'dme-theme';

export const BASIC_THEMES = [
  { id: 'light', label: 'Light', dark: false },
  { id: 'dark', label: 'Dark', dark: true },
] as const;

export const FANTASY_THEMES = [
  { id: 'parchment', label: 'Parchment', dark: false },
  { id: 'glade', label: 'Glade', dark: false },
  { id: 'tavern', label: 'Tavern', dark: true },
  { id: 'dungeon', label: 'Dungeon', dark: true },
  { id: 'dragonfire', label: 'Dragonfire', dark: true },
] as const;

export const THEMES = [...BASIC_THEMES, ...FANTASY_THEMES];

export type ThemeId = (typeof THEMES)[number]['id'];
export type ThemeChoice = 'system' | ThemeId;

const THEME_IDS: string[] = THEMES.map((theme) => theme.id);

const isThemeId = (value: string): value is ThemeId =>
  THEME_IDS.includes(value);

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
  if (!stored || stored === FORMER_DEFAULT_THEME) return 'system';
  if (isThemeId(stored)) return stored;
  if (RETIRED_DARK_THEMES.includes(stored)) return 'dark';
  if (RETIRED_LIGHT_THEMES.includes(stored)) return 'light';

  return 'system';
};

export const isDarkChoice = (
  choice: ThemeChoice,
  prefersDark: boolean,
): boolean => {
  if (choice === 'system') return prefersDark;

  return THEMES.some((theme) => theme.id === choice && theme.dark);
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

export const themeInitScript = `(function(){try{var t=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});var k=${JSON.stringify(THEME_IDS)};var d=${JSON.stringify(RETIRED_DARK_THEMES)};var l=${JSON.stringify(RETIRED_LIGHT_THEMES)};var c=k.indexOf(t)>-1?t:d.indexOf(t)>-1?'dark':l.indexOf(t)>-1?'light':'';if(c)document.documentElement.setAttribute('data-theme',c);}catch(e){}})();`;
