import { getAbilityModifier, rollInitiative } from './random';
import type { InitiativeOrderCharacter } from '../types/encounters';

export const needsRoll = (c: InitiativeOrderCharacter) =>
  !Number.isFinite(c.initiative);

export const rollFor = (c: InitiativeOrderCharacter, dex?: number) => ({
  ...c,
  initiative: rollInitiative(
    typeof dex === 'number' ? getAbilityModifier(dex) : 0,
  ),
});
