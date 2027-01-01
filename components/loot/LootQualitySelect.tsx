import React from 'react';

export type LootQuality = 'basic' | 'standard' | 'good' | 'major' | 'legendary';

const LOOT_QUALITY_DESCRIPTIONS: Record<LootQuality, string> = {
  basic: 'Mostly common items, trinkets',
  standard: 'Normal mix of items',
  good: 'More uncommon and rare items',
  major: 'Guaranteed rare+ items',
  legendary: 'Jackpot! Very rare or legendary',
};

const LOOT_QUALITY_OPTIONS: { value: LootQuality; label: string }[] = [
  { value: 'basic', label: 'Basic' },
  { value: 'standard', label: 'Standard' },
  { value: 'good', label: 'Good' },
  { value: 'major', label: 'Major' },
  { value: 'legendary', label: 'Legendary' },
];

interface LootQualitySelectProps {
  value: LootQuality;
  onChange: (value: LootQuality) => void;
  disabled: boolean;
}

export const LootQualitySelect: React.FC<LootQualitySelectProps> = ({
  value,
  onChange,
  disabled,
}) => (
  <div className="form-control">
    <label className="label py-1">
      <span className="label-text font-medium text-sm">Loot Quality</span>
    </label>
    <select
      className="select select-bordered select-sm w-full"
      value={value}
      onChange={(e) => onChange(e.target.value as LootQuality)}
      disabled={disabled}
    >
      {LOOT_QUALITY_OPTIONS.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
    <label className="label py-0">
      <span className="label-text-alt text-xs">
        {LOOT_QUALITY_DESCRIPTIONS[value]}
      </span>
    </label>
  </div>
);
