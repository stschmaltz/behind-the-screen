import {
  buildDemoEncounter,
  buildDemoPlayers,
  createDemoStorage,
  DEMO_ENCOUNTER_ID,
  DEMO_MONSTER_NAMES,
  parseStoredDemoEncounter,
} from '../demoEncounter';
import { Encounter, EncounterCharacter } from '../../types/encounters';

const library = (): Record<string, EncounterCharacter> =>
  Object.fromEntries(
    DEMO_MONSTER_NAMES.map((name) => [
      name,
      { _id: name, name, maxHP: 11, armorClass: 12, monsterSource: name },
    ]),
  );

describe('buildDemoEncounter', () => {
  it('builds an active encounter with every combatant ready to act', () => {
    const encounter = buildDemoEncounter(library());

    expect(encounter?.status).toBe('active');
    expect(encounter?.initiativeOrder).toHaveLength(
      (encounter?.enemies.length ?? 0) + (encounter?.players.length ?? 0),
    );
    expect(
      encounter?.initiativeOrder.every(
        (c) => typeof c.initiative === 'number' && c.currentHP === c.maxHP,
      ),
    ).toBe(true);
  });

  it('gives each enemy its own id and keeps its library source', () => {
    const encounter = buildDemoEncounter(library());
    const ids = encounter?.enemies.map((e) => e._id) ?? [];

    expect(new Set(ids).size).toBe(ids.length);
    expect(encounter?.enemies.every((e) => e.monsterSource)).toBe(true);
  });

  it('returns null when a monster is missing from the library', () => {
    const partial = library();
    delete partial[DEMO_MONSTER_NAMES[0]];

    expect(buildDemoEncounter(partial)).toBeNull();
  });
});

describe('parseStoredDemoEncounter', () => {
  it('restores a saved demo encounter', () => {
    const encounter = buildDemoEncounter(library());
    const restored = parseStoredDemoEncounter(
      JSON.stringify({ ...encounter, currentRound: 3 }),
    );

    expect(restored?._id).toBe(DEMO_ENCOUNTER_ID);
    expect(restored?.currentRound).toBe(3);
    expect(restored?.createdAt).toBeInstanceOf(Date);
  });

  it('ignores missing, broken or foreign data', () => {
    expect(parseStoredDemoEncounter(null)).toBeNull();
    expect(parseStoredDemoEncounter('{not json')).toBeNull();
    expect(parseStoredDemoEncounter('{"_id":"other"}')).toBeNull();
    expect(
      parseStoredDemoEncounter(JSON.stringify({ _id: DEMO_ENCOUNTER_ID })),
    ).toBeNull();
  });
});

describe('parseStoredDemoEncounter with damaged data', () => {
  const stored = (changes: Record<string, unknown>) =>
    JSON.stringify({ ...buildDemoEncounter(library()), ...changes });

  it('ignores a roster with entries that are not combatants', () => {
    expect(
      parseStoredDemoEncounter(stored({ initiativeOrder: [null] })),
    ).toBeNull();
    expect(
      parseStoredDemoEncounter(stored({ initiativeOrder: [{ name: 'a' }] })),
    ).toBeNull();
  });

  it('ignores enemies or players without an id', () => {
    expect(parseStoredDemoEncounter(stored({ enemies: [null] }))).toBeNull();
    expect(parseStoredDemoEncounter(stored({ players: [{}] }))).toBeNull();
  });

  it('ignores combat numbers that were saved as text', () => {
    const encounter = buildDemoEncounter(library()) as Encounter;
    const [first, ...rest] = encounter.initiativeOrder;

    expect(
      parseStoredDemoEncounter(
        stored({ initiativeOrder: [{ ...first, currentHP: '5' }, ...rest] }),
      ),
    ).toBeNull();
    expect(parseStoredDemoEncounter(stored({ currentTurn: '2' }))).toBeNull();
  });

  it('ignores an encounter without a campaign', () => {
    expect(
      parseStoredDemoEncounter(stored({ campaignId: undefined })),
    ).toBeNull();
  });
});

describe('buildDemoPlayers', () => {
  it('keeps one party member out of the fight so Add Players has someone to add', () => {
    const encounter = buildDemoEncounter(library());
    const inEncounter = new Set(encounter?.players.map((p) => p._id));
    const waiting = buildDemoPlayers().filter((p) => !inEncounter.has(p._id));

    expect(waiting).toHaveLength(1);
    expect(
      encounter?.initiativeOrder.some((c) => c._id === waiting[0]._id),
    ).toBe(false);
    expect(waiting[0].campaignId).toBe(String(encounter?.campaignId));
  });
});

describe('createDemoStorage', () => {
  const memory = () => {
    let value: Encounter | null = null;

    return {
      write: (next: Encounter | null) => {
        value = next;
      },
      read: () => value,
    };
  };

  it('saves the whole encounter', async () => {
    const encounter = buildDemoEncounter(library()) as Encounter;
    const store = memory();
    const storage = createDemoStorage(encounter, store.write);

    await storage.save({ ...encounter, currentRound: 4 });

    expect(store.read()?.currentRound).toBe(4);
  });

  it('saves a description edit on top of the latest combat state', async () => {
    const encounter = buildDemoEncounter(library()) as Encounter;
    const store = memory();
    const storage = createDemoStorage(encounter, store.write);

    await storage.save({ ...encounter, currentRound: 4 });
    await storage.updateDescription(encounter._id, 'New description');

    expect(store.read()?.description).toBe('New description');
    expect(store.read()?.currentRound).toBe(4);
  });

  it('saves a description edit made before any other change', async () => {
    const encounter = buildDemoEncounter(library()) as Encounter;
    const store = memory();
    const storage = createDemoStorage(encounter, store.write);

    await storage.updateDescription(encounter._id, 'Edited first');

    expect(store.read()?.description).toBe('Edited first');
    expect(store.read()?.initiativeOrder).toHaveLength(
      encounter.initiativeOrder.length,
    );
  });

  it('clears the saved encounter on remove', async () => {
    const encounter = buildDemoEncounter(library()) as Encounter;
    const store = memory();
    const storage = createDemoStorage(encounter, store.write);

    await storage.save(encounter);
    await storage.remove(encounter._id);

    expect(store.read()).toBeNull();
  });
});
