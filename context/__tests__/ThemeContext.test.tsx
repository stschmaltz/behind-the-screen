import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import posthog from 'posthog-js';
import { ThemeProvider, useTheme } from '../ThemeContext';
import { asyncFetch } from '../../data/graphql/graphql-fetcher';
import { setThemeMutation } from '../../data/graphql/snippets/user-preferences';
import { THEME_STORAGE_KEY } from '../../lib/themes';

jest.mock('posthog-js', () => ({
  __esModule: true,
  default: { capture: jest.fn(), register: jest.fn() },
}));

jest.mock('../../data/graphql/graphql-fetcher', () => ({
  asyncFetch: jest.fn().mockResolvedValue({}),
}));

const Probe = () => {
  const { theme, setTheme } = useTheme();

  return (
    <>
      <output>{theme}</output>
      <button onClick={() => setTheme('dark')}>Go dark</button>
      <button onClick={() => setTheme('parchment')}>Go parchment</button>
      <button onClick={() => setTheme('system')}>Follow device</button>
    </>
  );
};

const renderProbe = () =>
  render(
    <ThemeProvider>
      <Probe />
    </ThemeProvider>,
  );

const fakeSystemScheme = () => {
  const listeners = new Set<() => void>();
  const query = {
    matches: false,
    addEventListener: (_type: string, listener: () => void) =>
      listeners.add(listener),
    removeEventListener: (_type: string, listener: () => void) =>
      listeners.delete(listener),
  };
  window.matchMedia = jest.fn(() => query) as unknown as typeof matchMedia;

  return {
    listeners,
    switchTo: (scheme: 'light' | 'dark') => {
      query.matches = scheme === 'dark';
      listeners.forEach((listener) => listener());
    },
  };
};

describe('ThemeProvider', () => {
  const originalMatchMedia = window.matchMedia;

  afterEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
    window.matchMedia = originalMatchMedia;
  });

  it('follows the device for a first-time visitor', () => {
    renderProbe();

    expect(screen.getByRole('status')).toHaveTextContent('system');
    expect(document.documentElement).not.toHaveAttribute('data-theme');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('system');
  });

  it('moves a visitor on a retired dark theme to dark', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'dracula');

    renderProbe();

    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
  });

  it('moves a visitor left on the old default to the device setting', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'cupcake');

    renderProbe();

    expect(document.documentElement).not.toHaveAttribute('data-theme');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('system');
  });

  it('applies, saves and reports a theme picked from any picker', async () => {
    renderProbe();

    await userEvent.click(screen.getByRole('button', { name: 'Go dark' }));

    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
    expect(posthog.capture).toHaveBeenCalledWith('theme_changed', {
      new_theme: 'dark',
      is_dark: true,
    });
    expect(asyncFetch).toHaveBeenCalledWith(setThemeMutation, {
      input: { theme: 'dark' },
    });
    expect(posthog.register).toHaveBeenLastCalledWith({
      theme: 'dark',
      theme_is_dark: true,
    });
  });

  it('keeps the reported palette current when the device switches under System', () => {
    const device = fakeSystemScheme();
    renderProbe();

    expect(posthog.register).toHaveBeenLastCalledWith({
      theme: 'system',
      theme_is_dark: false,
    });

    device.switchTo('dark');

    expect(posthog.register).toHaveBeenLastCalledWith({
      theme: 'system',
      theme_is_dark: true,
    });
  });

  it('stops watching the device once an explicit theme is picked', async () => {
    const device = fakeSystemScheme();
    renderProbe();
    expect(device.listeners.size).toBe(1);

    await userEvent.click(screen.getByRole('button', { name: 'Go dark' }));

    expect(device.listeners.size).toBe(0);
  });

  it('applies and reports a fantasy theme like any other', async () => {
    renderProbe();

    await userEvent.click(screen.getByRole('button', { name: 'Go parchment' }));

    expect(document.documentElement).toHaveAttribute('data-theme', 'parchment');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('parchment');
    expect(posthog.capture).toHaveBeenCalledWith('theme_changed', {
      new_theme: 'parchment',
      is_dark: false,
    });
  });

  it('clears the explicit theme when switching back to the device setting', async () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'dark');
    renderProbe();

    await userEvent.click(
      screen.getByRole('button', { name: 'Follow device' }),
    );

    expect(document.documentElement).not.toHaveAttribute('data-theme');
    expect(posthog.capture).toHaveBeenCalledWith('theme_changed', {
      new_theme: 'system',
      is_dark: false,
    });
  });
});
