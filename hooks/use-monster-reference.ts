import { useEffect, useState } from 'react';
import { loadMonsterCatalog } from './use-monsters.hook';
import { EncounterCharacter } from '../types/encounters';
import {
  findLibraryMonster,
  MonsterReference,
  toMonsterReference,
} from '../lib/monsterReference';

export const useMonsterReference = (
  character: Pick<EncounterCharacter, 'name' | 'meta' | 'monsterSource'>,
): MonsterReference | undefined => {
  const { name, meta, monsterSource } = character;
  const [reference, setReference] = useState<MonsterReference | undefined>();

  useEffect(() => {
    let isCurrent = true;
    setReference(undefined);

    if (!monsterSource && !meta) return;

    loadMonsterCatalog()
      .then(({ monsters }) => {
        if (!isCurrent) return;
        setReference(
          toMonsterReference(
            findLibraryMonster(monsters, { name, meta, monsterSource }),
          ),
        );
      })
      .catch(() => undefined);

    return () => {
      isCurrent = false;
    };
  }, [name, meta, monsterSource]);

  return reference;
};
