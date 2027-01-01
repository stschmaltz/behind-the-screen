import React from 'react';
import { LootQuality, LootQualitySelect } from './LootQualitySelect';
import { EffectsToggle } from './EffectsToggle';
import { LootAiModeConfig, LootAiModeToggle } from './LootAiModeToggle';
import { FormInput } from '../ui/FormInput';
import { Button } from '../ui/Button';
import { ErrorIcon, TreasureChestIcon } from '../icons';

// ============================================================================
// Types
// ============================================================================

export type { LootQuality } from './LootQualitySelect';

export interface LootFormValues {
  partyLevel: number;
  srdItemCount: number;
  randomItemCount: number;
  context: string;
  lootQuality: LootQuality;
  includeEffects: boolean;
}

export type AiModeConfig = LootAiModeConfig;

interface LootGeneratorFormProps {
  values: LootFormValues;
  onChange: (values: Partial<LootFormValues>) => void;
  aiMode: AiModeConfig;
  onAiModeChange: (enabled: boolean) => void;
  onRequestMoreUses: () => void;
  isLoading: boolean;
  error: string | null;
  onSubmit: (e: React.FormEvent) => Promise<void>;
  aiSlot?: React.ReactNode;
}

// ============================================================================
// Main Component
// ============================================================================

const LootGeneratorForm: React.FC<LootGeneratorFormProps> = ({
  values,
  onChange,
  aiMode,
  onAiModeChange,
  onRequestMoreUses,
  isLoading,
  error,
  onSubmit,
  aiSlot,
}) => {
  return (
    <div className="card bg-base-100 shadow-xl h-fit min-w-[250px]">
      <div className="card-body p-4 sm:p-6">
        <h2 className="card-title text-2xl font-bold text-center mb-3 flex items-center justify-center gap-2">
          <TreasureChestIcon className="w-6 h-6 text-primary" />
          Loot Table Generator
        </h2>

        <form onSubmit={onSubmit} className="space-y-3">
          {/* Core Settings */}
          <div
            className={
              aiMode.enabled
                ? 'grid grid-cols-1 md:grid-cols-3 gap-3'
                : 'grid grid-cols-2 gap-3'
            }
          >
            <FormInput
              id="partyLevel"
              label="Party Level"
              type="number"
              value={Number.isNaN(values.partyLevel) ? '' : values.partyLevel}
              onChange={(e) => onChange({ partyLevel: e.target.valueAsNumber })}
              min={1}
              max={20}
              required
              className="input-bordered w-full input-sm"
              disabled={isLoading}
            />

            <FormInput
              id="srdItemCount"
              label={aiMode.enabled ? 'Official Source Items' : 'Random Items'}
              type="number"
              value={
                Number.isNaN(values.srdItemCount) ? '' : values.srdItemCount
              }
              onChange={(e) =>
                onChange({ srdItemCount: e.target.valueAsNumber })
              }
              min={0}
              max={10}
              required
              className="input-bordered w-full input-sm"
              disabled={isLoading}
            />

            {aiMode.enabled && (
              <FormInput
                id="randomItemCount"
                label="AI Generated Items"
                type="number"
                value={
                  Number.isNaN(values.randomItemCount)
                    ? ''
                    : values.randomItemCount
                }
                onChange={(e) =>
                  onChange({ randomItemCount: e.target.valueAsNumber })
                }
                min={0}
                max={5}
                required
                className="input-bordered w-full input-sm"
                disabled={isLoading}
              />
            )}
          </div>

          {/* AI-Enhanced Options */}
          {aiMode.enabled && (
            <div className="grid grid-cols-1 gap-3">
              <FormInput
                id="context"
                label="Location (Optional)"
                type="text"
                value={values.context}
                onChange={(e) => onChange({ context: e.target.value })}
                className="input-bordered w-full input-sm"
                placeholder="e.g., ancient tomb, dragon's hoard, enchanted forest"
                disabled={isLoading}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <LootQualitySelect
                  value={values.lootQuality}
                  onChange={(val) => onChange({ lootQuality: val })}
                  disabled={isLoading}
                />

                <EffectsToggle
                  checked={values.includeEffects}
                  onChange={(checked) => onChange({ includeEffects: checked })}
                  disabled={isLoading}
                />
              </div>
            </div>
          )}

          <div className="divider my-2" />

          {/* AI Mode Toggle */}
          {aiSlot ?? (
            <LootAiModeToggle
              aiMode={aiMode}
              onAiModeChange={onAiModeChange}
              onRequestMoreUses={onRequestMoreUses}
              disabled={isLoading}
            />
          )}

          {/* Submit Button */}
          <div className="mt-4">
            <Button
              type="submit"
              label={isLoading ? 'Generating...' : 'Generate Loot'}
              variant="primary"
              disabled={isLoading}
              loading={isLoading}
              className="w-full py-2"
            />
          </div>
        </form>

        {/* Error Display */}
        {error && (
          <div
            role="alert"
            className="mt-3 alert alert-error shadow-lg text-sm"
          >
            <div>
              <ErrorIcon className="stroke-current flex-shrink-0 h-6 w-6" />
              <span>Error: {error}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LootGeneratorForm;
