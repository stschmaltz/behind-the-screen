import React, { useCallback, useRef, useState } from 'react';
import { ThemeChoiceButtons } from './ThemeChoiceButtons';
import { useClickOutside } from '../hooks/useClickOutside';

const ThemeSwitcher: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const closeDropdown = useCallback(() => setIsOpen(false), []);
  useClickOutside(dropdownRef, closeDropdown, { enabled: isOpen });

  const dismiss = () => {
    closeDropdown();
    dropdownRef.current?.querySelector('button')?.focus();
  };

  return (
    <div
      className="dropdown dropdown-end relative"
      ref={dropdownRef}
      onKeyDown={(e) => {
        if (isOpen && e.key === 'Escape') dismiss();
      }}
    >
      <button
        className="btn btn-ghost btn-circle"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-label="Change theme"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          className="w-7 h-7 stroke-current"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
          />
        </svg>
      </button>
      {isOpen && (
        <div className="mt-0 dropdown-content shadow-2xl bg-base-100 rounded-box w-max max-h-[calc(100dvh-9rem)] overflow-y-auto p-2 z-50 pop-in origin-top-right text-base-content border border-base-300">
          <ThemeChoiceButtons
            onSelect={dismiss}
            joinClassName="join-vertical md:join-horizontal"
          />
        </div>
      )}
    </div>
  );
};

export { ThemeSwitcher };
