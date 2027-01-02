import React from 'react';
import DiceIcon from '../icons/DiceIcon';
import { needsRoll, rollFor } from '../../lib/initiative';
import { InitiativeOrderCharacter } from '../../types/encounters';
import type { Player } from '../../generated/graphql';

type InitiativeRollerProps = {
  characters: InitiativeOrderCharacter[];
  type: 'player' | 'enemy';
  players?: Player[];
  onUpdateInitiative: (updated: InitiativeOrderCharacter[]) => void;
  disabled?: boolean;
  className?: string;
  getStatsForCharacter?: (characterId: string) => { DEX: number } | undefined;
};

const InitiativeRoller: React.FC<InitiativeRollerProps> = ({
  characters,
  type,
  players: _players = [],
  onUpdateInitiative,
  disabled = false,
  className = '',
  getStatsForCharacter,
}) => {
  const targets = characters.filter((c) => c.type === type);
  const withoutInitiative = targets.filter(needsRoll);

  const handleRoll = () => {
    const updated = characters.map((c) => {
      if (c.type !== type || (withoutInitiative.length && !needsRoll(c)))
        return c;

      return rollFor(c, getStatsForCharacter?.(c._id)?.DEX);
    });
    onUpdateInitiative(updated);
  };

  if (targets.length === 0) return null;

  return (
    <button
      onClick={handleRoll}
      className={`btn btn-sm btn-ghost flex items-center gap-1 mt-1 ${className}`}
      disabled={disabled}
    >
      <DiceIcon />
      {withoutInitiative.length > 0
        ? `Auto-roll ${type} initiative (${withoutInitiative.length})`
        : `Re-roll all ${type} initiatives`}
    </button>
  );
};

export default InitiativeRoller;
