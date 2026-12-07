import { useMemo } from 'react';
import { allEncountersQuery } from '../../data/graphql/snippets/encounter';
import type { Encounter } from '../../generated/graphql';
import { recentAdventureIds } from '../../lib/defaultAdventure';
import { useQuery } from '../use-async-query';
import { transformEncounters } from './get-all-encounters';

export const useRecentAdventureIds = (campaignId: string | undefined) => {
  const { data, error } = useQuery<Encounter[]>({
    query: allEncountersQuery,
    transform: transformEncounters,
    enabled: !!campaignId,
  });

  const adventureIds = useMemo(
    () => recentAdventureIds(data ?? [], campaignId),
    [data, campaignId],
  );

  return {
    adventureIds,
    ready: !campaignId || data !== null || error !== null,
  };
};
