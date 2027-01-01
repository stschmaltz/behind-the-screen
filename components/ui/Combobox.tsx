import React, { useEffect, useId, useRef, useState } from 'react';
import { CheckIcon, ChevronDownIcon } from '../icons';

interface ComboboxOption {
  value: string;
  label: string;
}

interface ComboboxProps {
  options: ComboboxOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  label?: string;
  required?: boolean;
  size?: 'sm' | 'md';
}

const Combobox: React.FC<ComboboxProps> = ({
  options,
  value,
  onChange,
  placeholder = 'Select or type to search...',
  className = '',
  disabled = false,
  label,
  required = false,
  size = 'md',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const id = useId();
  const [activeIndex, setActiveIndex] = useState(-1);

  const term = value.toLowerCase().trim();
  const filteredOptions = options.filter(
    (option) =>
      option.label.toLowerCase().includes(term) ||
      option.value.toLowerCase().includes(term),
  );

  useEffect(() => {
    if (isOpen && activeIndex >= 0) {
      document
        .getElementById(id + '-' + activeIndex)
        ?.scrollIntoView?.({ block: 'nearest' });
    }
  }, [activeIndex, id, isOpen]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const term = e.target.value;
    setActiveIndex(-1);
    onChange(term);
    setIsOpen(true);
  };

  const handleOptionSelect = (optionValue: string) => {
    onChange(optionValue);
    setIsOpen(false);
    inputRef.current?.focus();
  };

  const expanded = isOpen && !disabled && filteredOptions.length > 0;
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape' && expanded) {
      e.preventDefault();
      setIsOpen(false);
    } else if (e.key === 'Enter' && expanded) {
      e.preventDefault();
      const option = filteredOptions[activeIndex];
      if (option) handleOptionSelect(option.value);
      else setIsOpen(false);
    } else if (
      (e.key === 'ArrowDown' || e.key === 'ArrowUp') &&
      filteredOptions.length
    ) {
      e.preventDefault();
      const count = filteredOptions.length;
      const down = e.key === 'ArrowDown';
      setActiveIndex(
        !expanded || activeIndex < 0
          ? down
            ? 0
            : count - 1
          : (activeIndex + (down ? 1 : -1) + count) % count,
      );
      setIsOpen(true);
    }
  };

  return (
    <div className={`form-control w-full ${className}`}>
      {label && (
        <label htmlFor={id} className={`label ${size === 'sm' ? 'py-1' : ''}`}>
          <span
            className={`label-text ${size === 'sm' ? 'font-medium text-sm' : ''}`}
          >
            {label}
            {required && <span className="text-error ml-1">*</span>}
          </span>
        </label>
      )}
      <div className="relative">
        <div
          className={`input input-bordered w-full flex items-center cursor-text ${size === 'sm' ? 'input-sm' : ''}`}
          onClick={() => {
            if (!disabled) {
              inputRef.current?.focus();
              setActiveIndex(-1);
              setIsOpen(true);
            }
          }}
        >
          <input
            ref={inputRef}
            id={id}
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={expanded}
            aria-controls={expanded ? id + '-options' : undefined}
            aria-activedescendant={
              expanded && filteredOptions[activeIndex]
                ? id + '-' + activeIndex
                : undefined
            }
            type="text"
            className={`w-full min-w-0 bg-transparent border-none focus:outline-none ${disabled ? 'cursor-not-allowed' : ''}`}
            placeholder={placeholder}
            value={value}
            onChange={handleInputChange}
            onBlur={() => setIsOpen(false)}
            onKeyDown={handleKeyDown}
            disabled={disabled}
            required={required}
          />
          <div className="h-full flex items-center pointer-events-none">
            <ChevronDownIcon
              className={`${size === 'sm' ? 'h-4 w-4' : 'h-5 w-5'} text-base-content/70`}
            />
          </div>
        </div>
        {expanded && (
          <div
            role="listbox"
            id={id + '-options'}
            className="absolute z-10 mt-1 w-full bg-base-100 shadow-lg max-h-60 rounded-md py-1 text-base overflow-auto focus:outline-none sm:text-sm border border-base-300"
          >
            {filteredOptions.map((option, index) => (
              <div
                key={option.value}
                id={id + '-' + index}
                onMouseDown={(event) => event.preventDefault()}
                className={`${index === activeIndex ? 'bg-base-200' : ''} combobox-option cursor-pointer select-none relative py-2 pl-3 pr-9 hover:bg-base-200 focus:bg-base-200 focus:outline-none`}
                onClick={() => handleOptionSelect(option.value)}
                role="option"
                aria-selected={value === option.value}
              >
                <span className="block truncate">{option.label}</span>
                {value === option.value && (
                  <span className="absolute inset-y-0 right-0 flex items-center pr-4">
                    <CheckIcon className="h-5 w-5" />
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export { Combobox };
export type { ComboboxOption };
