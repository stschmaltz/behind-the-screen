import {
  Encounter,
  EncounterCharacter,
  NewEncounterTemplate,
} from '../types/encounters';
import type { Player } from '../generated/graphql';
import type { EncounterStorage } from '../context/EncounterContext';

export const DEMO_ENCOUNTER_ID = 'demo-encounter';
export const DEMO_CAMPAIGN_ID = 'demo-campaign';
export const DEMO_STORAGE_KEY = 'dme-demo-encounter-v1';

const DEMO_CREATED_AT = new Date('2025-01-01T00:00:00.000Z');

const DEMO_PARTY: Array<{
  name: string;
  armorClass: number;
  maxHP: number;
  initiative: number;
  arrivesLater?: boolean;
}> = [
  { name: 'Mira (Rogue)', armorClass: 15, maxHP: 24, initiative: 16 },
  {
    name: 'Brother Aldric (Cleric)',
    armorClass: 18,
    maxHP: 27,
    initiative: 12,
  },
  { name: 'Thessaly (Wizard)', armorClass: 12, maxHP: 17, initiative: 9 },
  { name: 'Korg (Fighter)', armorClass: 17, maxHP: 31, initiative: 15 },
  {
    name: 'Pip (Bard)',
    armorClass: 14,
    maxHP: 21,
    initiative: 14,
    arrivesLater: true,
  },
];

const DEMO_ENEMIES: Array<{
  monster: string;
  name: string;
  initiative: number;
}> = [
  { monster: 'Bandit Captain', name: 'Bandit Captain', initiative: 19 },
  { monster: 'Bandit', name: 'Bandit 1', initiative: 13 },
  { monster: 'Bandit', name: 'Bandit 2', initiative: 13 },
  { monster: 'Bandit', name: 'Bandit 3', initiative: 8 },
  { monster: 'Wolf', name: 'Trained Wolf', initiative: 17 },
];

export const DEMO_MONSTER_NAMES = Array.from(
  new Set(DEMO_ENEMIES.map((enemy) => enemy.monster)),
);

export const buildDemoPlayers = (): Player[] =>
  DEMO_PARTY.map((member, index) => ({
    _id: `demo-player-${index + 1}`,
    name: member.name,
    armorClass: member.armorClass,
    maxHP: member.maxHP,
    level: 3,
    campaignId: DEMO_CAMPAIGN_ID,
    userId: 'demo',
    createdAt: DEMO_CREATED_AT,
  }));

export const buildDemoEncounter = (
  monstersByName: Record<string, EncounterCharacter | undefined>,
): Encounter | null => {
  const enemies: EncounterCharacter[] = [];
  const enemyInitiatives: number[] = [];

  for (const [index, entry] of DEMO_ENEMIES.entries()) {
    const monster = monstersByName[entry.monster];
    if (!monster) return null;
    enemies.push({
      ...monster,
      _id: `demo-enemy-${index + 1}`,
      name: entry.name,
    });
    enemyInitiatives.push(entry.initiative);
  }

  const players = buildDemoPlayers().filter(
    (_player, index) => !DEMO_PARTY[index].arrivesLater,
  );
  const initiativeByPlayerId = new Map(
    buildDemoPlayers().map((player, index) => [
      player._id,
      DEMO_PARTY[index].initiative,
    ]),
  );

  return {
    _id: DEMO_ENCOUNTER_ID,
    userId: 'demo',
    name: 'Ambush on the Trade Road',
    description:
      'Bandits and their trained wolf spring from the treeline as the party rounds a bend.',
    notes: [],
    enemies,
    npcs: [],
    status: 'active',
    campaignId: DEMO_CAMPAIGN_ID as unknown as Encounter['campaignId'],
    createdAt: DEMO_CREATED_AT,
    players: players.map((player) => ({ _id: player._id })),
    currentRound: 1,
    currentTurn: 1,
    initiativeOrder: [
      ...enemies.map((enemy, index) => ({
        _id: enemy._id,
        name: enemy.name,
        armorClass: enemy.armorClass,
        maxHP: enemy.maxHP,
        currentHP: enemy.maxHP,
        tempHP: 0,
        initiative: enemyInitiatives[index],
        conditions: [],
        type: 'enemy' as const,
      })),
      ...players.map((player) => ({
        _id: player._id,
        name: player.name,
        armorClass: player.armorClass ?? undefined,
        maxHP: player.maxHP ?? undefined,
        currentHP: player.maxHP ?? undefined,
        tempHP: 0,
        initiative: initiativeByPlayerId.get(player._id),
        conditions: [],
        type: 'player' as const,
      })),
    ],
  };
};

const hasId = (value: unknown): boolean =>
  typeof value === 'object' &&
  value !== null &&
  typeof (value as { _id?: unknown })._id === 'string';

const isOptionalNumber = (value: unknown): boolean =>
  value === undefined ||
  value === null ||
  (typeof value === 'number' && Number.isFinite(value));

const COMBATANT_NUMBER_FIELDS = [
  'currentHP',
  'maxHP',
  'tempHP',
  'initiative',
  'armorClass',
] as const;

const isCombatant = (value: unknown): boolean => {
  if (!hasId(value)) return false;
  const combatant = value as Record<string, unknown>;

  return (
    typeof combatant.name === 'string' &&
    ['player', 'enemy', 'npc'].includes(String(combatant.type)) &&
    COMBATANT_NUMBER_FIELDS.every((field) =>
      isOptionalNumber(combatant[field]),
    ) &&
    (combatant.conditions === undefined ||
      combatant.conditions === null ||
      Array.isArray(combatant.conditions))
  );
};

export const parseStoredDemoEncounter = (
  raw: string | null,
): Encounter | null => {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<Encounter> | null;
    if (
      !parsed ||
      parsed._id !== DEMO_ENCOUNTER_ID ||
      !Array.isArray(parsed.enemies) ||
      !parsed.enemies.every(hasId) ||
      !Array.isArray(parsed.initiativeOrder) ||
      !parsed.initiativeOrder.every(isCombatant) ||
      !Array.isArray(parsed.players) ||
      !parsed.players.every(hasId) ||
      (parsed.npcs !== undefined &&
        parsed.npcs !== null &&
        !(Array.isArray(parsed.npcs) && parsed.npcs.every(hasId))) ||
      typeof parsed.name !== 'string' ||
      typeof parsed.campaignId !== 'string' ||
      !isOptionalNumber(parsed.currentRound) ||
      !isOptionalNumber(parsed.currentTurn) ||
      !['active', 'inactive', 'completed'].includes(String(parsed.status))
    ) {
      return null;
    }

    return {
      ...(parsed as Encounter),
      notes: Array.isArray(parsed.notes) ? parsed.notes : [],
      npcs: Array.isArray(parsed.npcs) ? parsed.npcs : [],
      createdAt: DEMO_CREATED_AT,
    };
  } catch {
    return null;
  }
};

export const readStoredDemoEncounter = (): Encounter | null => {
  try {
    return parseStoredDemoEncounter(localStorage.getItem(DEMO_STORAGE_KEY));
  } catch {
    return null;
  }
};

export const writeStoredDemoEncounter = (encounter: Encounter | null) => {
  try {
    if (encounter) {
      localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(encounter));
    } else {
      localStorage.removeItem(DEMO_STORAGE_KEY);
    }
  } catch {
    return;
  }
};

export const createDemoStorage = (
  initialEncounter: Encounter,
  write: (encounter: Encounter | null) => void = writeStoredDemoEncounter,
): EncounterStorage => {
  let latest = initialEncounter;

  return {
    save: async (toSave: Encounter | NewEncounterTemplate) => {
      latest = toSave as Encounter;
      write(latest);

      return { success: true };
    },
    remove: async () => {
      write(null);

      return true;
    },
    updateDescription: async (_encounterId, description) => {
      latest = { ...latest, description };
      write(latest);
    },
  };
};
