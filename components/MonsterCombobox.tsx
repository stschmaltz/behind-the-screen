import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CheckIcon, ChevronDownIcon } from './icons';
import { findParentDialog, useClickOutside } from '../hooks/useClickOutside';

interface MonsterOption {
  _id: string;
  name: string;
  [key: string]: unknown;
}

interface MonsterComboboxProps {
  options: MonsterOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
}

const MonsterCombobox: React.FC<MonsterComboboxProps> = ({
  options,
  value,
  onChange,
  placeholder = 'Select or type to search...',
  className = '',
  disabled = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredOptions, setFilteredOptions] =
    useState<MonsterOption[]>(options);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const userClickedRef = useRef(false);
  const valueRef = useRef(value);
  valueRef.current = value;

  const parentDialog = useMemo(() => findParentDialog(dropdownRef.current), []);

  useClickOutside<HTMLDivElement>(dropdownRef, () => setIsOpen(false), {
    enabled: true,
    parentDialog,
    onDialogClose: () => {
      userClickedRef.current = false;
    },
  });

  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredOptions(options);
    } else {
      const term = searchTerm.toLowerCase().trim();
      const filtered = options.filter((option) =>
        option.name.toLowerCase().includes(term),
      );
      setFilteredOptions(filtered);
    }
  }, [searchTerm, options]);

  useEffect(() => {
    if (value) {
      const selectedOption = options.find((option) => option.name === value);
      if (selectedOption) {
        setSearchTerm(selectedOption.name);
      }
    } else {
      setSearchTerm('');
    }
  }, [value, options]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const term = e.target.value;
    setSearchTerm(term);
    setIsOpen(true);
  };

  const handleOptionSelect = (optionName: string) => {
    setSearchTerm(optionName);
    onChange(optionName);
    setIsOpen(false);
    inputRef.current?.blur();
  };

  const handleInputFocus = () => {
    if (userClickedRef.current) {
      setIsOpen(true);
    }
  };

  const handleInputClick = () => {
    userClickedRef.current = true;
    setIsOpen(true);
  };

  const handleInputBlur = () => {
    setTimeout(() => {
      const isStillTyping = document.activeElement === inputRef.current;
      if (!valueRef.current && !isStillTyping) {
        setSearchTerm('');
      }
    }, 200);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      setIsOpen(false);
    } else if (e.key === 'Enter' && filteredOptions.length > 0) {
      handleOptionSelect(filteredOptions[0].name);
    } else if (e.key === 'ArrowDown' && isOpen) {
      const firstOption = document.querySelector(
        '.monster-option',
      ) as HTMLElement;
      if (firstOption) {
        firstOption.focus();
      }
    }
  };

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      <div
        className="input input-bordered w-full flex items-center cursor-text"
        onClick={() => {
          if (!disabled) {
            inputRef.current?.focus();
          }
        }}
      >
        <input
          ref={inputRef}
          type="text"
          className={`w-full bg-transparent border-none focus:outline-none ${disabled ? 'cursor-not-allowed' : ''}`}
          placeholder={placeholder}
          value={searchTerm}
          onChange={handleInputChange}
          onFocus={handleInputFocus}
          onClick={handleInputClick}
          onBlur={handleInputBlur}
          onKeyDown={handleKeyDown}
          disabled={disabled}
        />
        <div className="h-full flex items-center pointer-events-none">
          <ChevronDownIcon className="h-5 w-5 text-base-content/70" />
        </div>
      </div>
      {isOpen && (
        <div className="absolute z-10 mt-1 w-full bg-base-100 shadow-lg max-h-60 rounded-md py-1 text-base overflow-auto focus:outline-none sm:text-sm">
          {filteredOptions.length === 0 ? (
            <div className="px-4 py-2 text-sm text-base-content/70">
              No monsters found
            </div>
          ) : (
            filteredOptions.map((option) => (
              <div
                key={option._id}
                className="monster-option cursor-pointer select-none relative py-2 pl-3 pr-9 hover:bg-base-200 focus:bg-base-200 focus:outline-none"
                onClick={() => handleOptionSelect(option.name)}
                tabIndex={0}
                role="option"
                aria-selected={value === option.name}
              >
                <span className="block truncate">{option.name}</span>
                {value === option.name && (
                  <span className="absolute inset-y-0 right-0 flex items-center pr-4">
                    <CheckIcon className="h-5 w-5" />
                  </span>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default MonsterCombobox;
