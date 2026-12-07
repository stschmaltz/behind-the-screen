import * as themes from '../../styles/themes';
import { THEMES } from '../themes';

type Rgb = [number, number, number];
type Palette = Record<string, string>;

const TEXT_MINIMUM = 4.5;
const MUTED_TEXT_OPACITY = 0.7;

const toRgb = (hex: string): Rgb => {
  const value = parseInt(hex.slice(1), 16);

  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
};

const luminance = (rgb: Rgb): number => {
  const [r, g, b] = rgb.map((channel) => {
    const v = channel / 255;

    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });

  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const contrast = (a: Rgb, b: Rgb): number => {
  const [lighter, darker] = [luminance(a), luminance(b)].sort((x, y) => y - x);

  return (lighter + 0.05) / (darker + 0.05);
};

const blend = (front: Rgb, back: Rgb, opacity: number): Rgb =>
  front.map((channel, i) => channel * opacity + back[i] * (1 - opacity)) as Rgb;

const tokens = [
  'primary',
  'secondary',
  'accent',
  'info',
  'success',
  'warning',
  'error',
];

const paletteByName: Record<string, Palette> = themes;

const palettes: [string, Palette][] = THEMES.map((theme) => [
  theme.id,
  paletteByName[theme.id],
]);

describe.each(palettes)('%s theme', (_name, palette) => {
  const colour = (token: string): Rgb => toRgb(palette[token]);
  const page = colour('base-100');
  const surfaces: [string, Rgb][] = [
    ['the page', page],
    ['a card', colour('base-200')],
    ['a combat row', blend(colour('base-300'), page, 0.4)],
    ['the current-turn row', blend(colour('primary'), page, 0.1)],
  ];

  describe.each(surfaces)('on %s', (_surface, background) => {
    it('keeps body text readable', () => {
      expect(
        contrast(colour('base-content'), background),
      ).toBeGreaterThanOrEqual(TEXT_MINIMUM);
    });

    it('keeps muted text readable', () => {
      const muted = blend(
        colour('base-content'),
        background,
        MUTED_TEXT_OPACITY,
      );

      expect(contrast(muted, background)).toBeGreaterThanOrEqual(TEXT_MINIMUM);
    });

    it.each(tokens)('keeps %s readable as text', (token) => {
      expect(contrast(colour(token), background)).toBeGreaterThanOrEqual(
        TEXT_MINIMUM,
      );
    });
  });

  it.each([...tokens, 'neutral'])(
    'keeps text readable on a %s fill',
    (token) => {
      expect(
        contrast(colour(`${token}-content`), colour(token)),
      ).toBeGreaterThanOrEqual(TEXT_MINIMUM);
    },
  );
});
