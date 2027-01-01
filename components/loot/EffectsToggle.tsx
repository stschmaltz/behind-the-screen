import React from 'react';

interface EffectsToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled: boolean;
}

export const EffectsToggle: React.FC<EffectsToggleProps> = ({
  checked,
  onChange,
  disabled,
}) => (
  <div className="form-control">
    <label className="label py-1">
      <span className="label-text font-medium text-sm">Item Effects</span>
    </label>
    <label className="label cursor-pointer justify-start gap-2 border border-base-300 rounded-lg px-3 py-2 bg-base-200">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="checkbox checkbox-sm checkbox-primary"
        disabled={disabled}
      />
      <span className="label-text text-xs">
        Include effects when applicable
      </span>
    </label>
    <label className="label py-0">
      <span className="label-text-alt text-xs">
        Mechanical or flavor effects
      </span>
    </label>
  </div>
);
