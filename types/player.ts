import type { Player as GqlPlayer } from '../generated/graphql';

export interface PlayerWithInitiative {
  player: Pick<GqlPlayer, '_id' | 'name' | 'armorClass' | 'maxHP'>;
  encounterOnly?: boolean;
  initiative: number | '';
}
