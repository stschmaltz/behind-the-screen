import * as palettes from '../../styles/themes';
import {
  applyThemeChoice,
  isDarkChoice,
  normalizeThemeChoice,
  RETIRED_DARK_THEMES,
  RETIRED_LIGHT_THEMES,
  THEME_STORAGE_KEY,
  themeInitScript,
  THEMES,
} from '../themes';

const paletteByName: Record<string, Record<string, string>> = palettes;

const storedValues = [
  null,
  '',
  'system',
  'light',
  'dark',
  'cupcake',
  'not-a-theme',
  ...THEMES.map((theme) => theme.id),
  ...RETIRED_DARK_THEMES,
  ...RETIRED_LIGHT_THEMES,
];

describe('normalizeThemeChoice', () => {
  it('keeps System and every current theme', () => {
    expect(normalizeThemeChoice('system')).toBe('system');
    THEMES.forEach(({ id }) => expect(normalizeThemeChoice(id)).toBe(id));
  });

  it('follows the device when nothing usable is stored', () => {
    expect(normalizeThemeChoice(null)).toBe('system');
    expect(normalizeThemeChoice(undefined)).toBe('system');
    expect(normalizeThemeChoice('')).toBe('system');
    expect(normalizeThemeChoice('not-a-theme')).toBe('system');
  });

  it('treats the old default as never chosen, because every visit stored it', () => {
    expect(normalizeThemeChoice('cupcake')).toBe('system');
  });

  it('maps retired themes to the closest remaining one', () => {
    expect(normalizeThemeChoice('dracula')).toBe('dark');
    expect(normalizeThemeChoice('business')).toBe('dark');
    expect(normalizeThemeChoice('cyberpunk')).toBe('light');
    expect(normalizeThemeChoice('pastel')).toBe('light');
  });
});

describe('isDarkChoice', () => {
  it('uses the device setting only for the system choice', () => {
    expect(isDarkChoice('system', true)).toBe(true);
    expect(isDarkChoice('system', false)).toBe(false);
    expect(isDarkChoice('light', true)).toBe(false);
    expect(isDarkChoice('dark', false)).toBe(true);
  });

  it('knows which fantasy themes are dark', () => {
    expect(isDarkChoice('parchment', true)).toBe(false);
    expect(isDarkChoice('dungeon', false)).toBe(true);
  });
});

describe('theme list', () => {
  it('has a palette for every theme and a theme for every palette', () => {
    const paletteNames = Object.keys(paletteByName).filter(
      (name) => name !== 'default',
    );

    expect(paletteNames.sort()).toEqual(THEMES.map((theme) => theme.id).sort());
  });

  it.each(THEMES)('marks $id as dark only if its palette is', (theme) => {
    expect(paletteByName[theme.id]['color-scheme']).toBe(
      theme.dark ? 'dark' : 'light',
    );
  });
});

describe('applyThemeChoice', () => {
  it('sets data-theme for an explicit choice and clears it for system', () => {
    const root = document.createElement('html');

    applyThemeChoice('dark', root);
    expect(root.getAttribute('data-theme')).toBe('dark');

    applyThemeChoice('system', root);
    expect(root.hasAttribute('data-theme')).toBe(false);
  });
});

describe('themeInitScript', () => {
  afterEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
  });

  it.each(storedValues)(
    'paints the same theme the app will pick for a stored %p',
    (stored) => {
      if (stored !== null) localStorage.setItem(THEME_STORAGE_KEY, stored);

      const script = document.createElement('script');
      script.textContent = themeInitScript;
      document.head.appendChild(script);
      script.remove();

      const expected = document.createElement('html');
      applyThemeChoice(normalizeThemeChoice(stored), expected);

      expect(document.documentElement.getAttribute('data-theme')).toBe(
        expected.getAttribute('data-theme'),
      );
    },
  );
});
