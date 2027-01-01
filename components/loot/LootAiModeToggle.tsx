import React from 'react';

export interface LootAiModeConfig {
  enabled: boolean;
  remainingUses: number;
  hasAvailableUses: boolean;
  hasRequestedMoreUses: boolean;
}

interface LootAiModeToggleProps {
  aiMode: LootAiModeConfig;
  onAiModeChange: (enabled: boolean) => void;
  onRequestMoreUses: () => void;
  disabled: boolean;
}

export const LootAiModeToggle: React.FC<LootAiModeToggleProps> = ({
  aiMode,
  onAiModeChange,
  onRequestMoreUses,
  disabled,
}) => {
  const usageText = aiMode.hasAvailableUses
    ? aiMode.remainingUses > 1000
      ? 'Unlimited'
      : `${aiMode.remainingUses}/25 remaining (7-day window)`
    : 'No generations remaining';

  return (
    <div className="form-control">
      <label className="label cursor-pointer justify-start gap-3 py-1">
        <input
          type="checkbox"
          checked={aiMode.enabled}
          onChange={(e) => onAiModeChange(e.target.checked)}
          className="toggle toggle-primary toggle-sm"
          disabled={disabled || !aiMode.hasAvailableUses}
        />
        <div className="flex flex-col flex-1">
          <span className="label-text font-semibold text-sm">
            AI Enhanced Mode
          </span>
          <span className="label-text-alt text-xs">{usageText}</span>
          {!aiMode.hasAvailableUses && !aiMode.hasRequestedMoreUses && (
            <button
              type="button"
              onClick={onRequestMoreUses}
              className="btn btn-xs btn-ghost mt-1 self-start p-0 h-auto min-h-0"
            >
              Request More Uses
            </button>
          )}
          {aiMode.hasRequestedMoreUses && (
            <span className="text-xs text-success mt-1">
              ✓ Request submitted
            </span>
          )}
        </div>
      </label>
    </div>
  );
};
