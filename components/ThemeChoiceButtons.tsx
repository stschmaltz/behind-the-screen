import React from 'react';
import {
  ComputerDesktopIcon,
  MoonIcon,
  SunIcon,
} from '@heroicons/react/24/outline';
import { useTheme } from '../context/ThemeContext';
import { THEME_CHOICES, THEME_LABELS, ThemeChoice } from '../lib/themes';

const icons: Record<ThemeChoice, typeof SunIcon> = {
  system: ComputerDesktopIcon,
  light: SunIcon,
  dark: MoonIcon,
};

const ThemeChoiceButtons: React.FC<{ className?: string }> = ({
  className = '',
}) => {
  const { theme, setTheme } = useTheme();

  return (
    <div role="group" aria-label="Theme" className={`join ${className}`.trim()}>
      {THEME_CHOICES.map((choice) => {
        const Icon = icons[choice];

        return (
          <button
            key={choice}
            type="button"
            aria-pressed={theme === choice}
            onClick={() => setTheme(choice)}
            className={`btn btn-sm join-item justify-start flex-nowrap ${theme === choice ? 'btn-primary' : ''}`}
          >
            <Icon className="w-4 h-4" aria-hidden="true" />
            {THEME_LABELS[choice]}
          </button>
        );
      })}
    </div>
  );
};

export { ThemeChoiceButtons };
