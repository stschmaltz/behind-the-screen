import React from 'react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeChoiceButtons } from '../ThemeChoiceButtons';
import { ThemeProvider } from '../../context/ThemeContext';
import { asyncFetch } from '../../data/graphql/graphql-fetcher';
import { FANTASY_THEMES } from '../../lib/themes';

jest.mock('posthog-js', () => ({
  __esModule: true,
  default: { capture: jest.fn(), register: jest.fn() },
}));

jest.mock('../../data/graphql/graphql-fetcher', () => ({
  asyncFetch: jest.fn().mockResolvedValue({}),
}));

const renderPicker = () =>
  render(
    <ThemeProvider>
      <ThemeChoiceButtons />
    </ThemeProvider>,
  );

describe('ThemeChoiceButtons', () => {
  afterEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
  });

  it('offers System, Light and Dark, with System selected by default', () => {
    renderPicker();

    const basics = within(screen.getByRole('group', { name: 'Theme' }));

    expect(basics.getByRole('button', { name: 'System' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(basics.getByRole('button', { name: 'Light' })).toBeInTheDocument();
    expect(basics.getByRole('button', { name: 'Dark' })).toBeInTheDocument();
  });

  it('offers every fantasy theme in its own group', () => {
    renderPicker();

    const fantasy = within(screen.getByRole('group', { name: 'Fantasy' }));

    expect(
      fantasy.getAllByRole('button').map((button) => button.textContent),
    ).toEqual(FANTASY_THEMES.map((theme) => theme.label));
  });

  it('switches to a fantasy theme and marks it as the only selection', async () => {
    renderPicker();

    await userEvent.click(screen.getByRole('button', { name: 'Dungeon' }));

    expect(asyncFetch).not.toHaveBeenCalled();
    expect(document.documentElement).toHaveAttribute('data-theme', 'dungeon');
    expect(
      screen
        .getAllByRole('button', { pressed: true })
        .map((button) => button.textContent),
    ).toEqual(['Dungeon']);
  });
});
