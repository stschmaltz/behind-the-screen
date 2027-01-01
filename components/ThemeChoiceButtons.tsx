import React, { useId } from 'react';
import {
  ComputerDesktopIcon,
  MoonIcon,
  SunIcon,
} from '@heroicons/react/24/outline';
import { useCurrentUserContext } from '../context/UserContext';
import { useTheme } from '../context/ThemeContext';
import { BASIC_THEMES, FANTASY_THEMES } from '../lib/themes';

const basicChoices = [
  { id: 'system', label: 'System', Icon: ComputerDesktopIcon },
  { ...BASIC_THEMES[0], Icon: SunIcon },
  { ...BASIC_THEMES[1], Icon: MoonIcon },
] as const;

const buttonClass = (selected: boolean): string =>
  `btn btn-sm justify-start flex-nowrap ${selected ? 'btn-primary' : ''}`;

const ThemeChoiceButtons: React.FC<{
  joinClassName?: string;
  onSelect?: () => void;
}> = ({ joinClassName = '', onSelect }) => {
  const { theme, setTheme } = useTheme();
  const { currentUser } = useCurrentUserContext();
  const fantasyLabelId = useId();

  return (
    <div className="inline-flex flex-col gap-2">
      <div
        role="group"
        aria-label="Theme"
        className={`join ${joinClassName}`.trim()}
      >
        {basicChoices.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            aria-pressed={theme === id}
            onClick={() => {
              setTheme(id, Boolean(currentUser));
              onSelect?.();
            }}
            className={`${buttonClass(theme === id)} join-item`}
          >
            <Icon className="w-4 h-4" aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>
      <div role="group" aria-labelledby={fantasyLabelId}>
        <p
          id={fantasyLabelId}
          className="text-xs font-semibold text-base-content/70 mb-1"
        >
          Fantasy
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-1">
          {FANTASY_THEMES.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-pressed={theme === id}
              onClick={() => {
                setTheme(id, Boolean(currentUser));
                onSelect?.();
              }}
              className={buttonClass(theme === id)}
            >
              <span
                data-theme={id}
                aria-hidden="true"
                className="flex items-center gap-0.5 rounded-full border border-base-content/30 bg-base-100 p-0.5"
              >
                <span className="w-2.5 h-2.5 rounded-full bg-primary" />
                <span className="w-2.5 h-2.5 rounded-full bg-secondary" />
                <span className="w-2.5 h-2.5 rounded-full bg-accent" />
              </span>
              {label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export { ThemeChoiceButtons };
