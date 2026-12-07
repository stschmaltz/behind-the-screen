import {
  applyThemeChoice,
  normalizeThemeChoice,
  resolveTheme,
  RETIRED_DARK_THEMES,
  RETIRED_LIGHT_THEMES,
  THEME_STORAGE_KEY,
  themeInitScript,
} from '../themes';

const storedValues = [
  null,
  '',
  'system',
  'light',
  'dark',
  'cupcake',
  'not-a-theme',
  ...RETIRED_DARK_THEMES,
  ...RETIRED_LIGHT_THEMES,
];

describe('normalizeThemeChoice', () => {
  it('keeps the three current choices', () => {
    expect(normalizeThemeChoice('system')).toBe('system');
    expect(normalizeThemeChoice('light')).toBe('light');
    expect(normalizeThemeChoice('dark')).toBe('dark');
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

describe('resolveTheme', () => {
  it('uses the device setting only for the system choice', () => {
    expect(resolveTheme('system', true)).toBe('dark');
    expect(resolveTheme('system', false)).toBe('light');
    expect(resolveTheme('light', true)).toBe('light');
    expect(resolveTheme('dark', false)).toBe('dark');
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
