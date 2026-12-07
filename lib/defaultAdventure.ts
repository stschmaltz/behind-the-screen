interface AdventureCandidate {
  _id: string;
  createdAt: Date;
}

interface EncounterHomeRecord {
  campaignId?: string | null;
  adventureId?: string | null;
  createdAt?: string | number | Date | null;
}

const timeOf = (value: EncounterHomeRecord['createdAt']): number => {
  const time = value ? new Date(value).getTime() : NaN;

  return Number.isNaN(time) ? 0 : time;
};

export const recentAdventureIds = (
  encounters: readonly EncounterHomeRecord[],
  campaignId: string | undefined,
): string[] => {
  if (!campaignId) return [];

  const newestFirst = encounters
    .filter((encounter) => encounter.campaignId?.toString() === campaignId)
    .sort((a, b) => timeOf(b.createdAt) - timeOf(a.createdAt))
    .flatMap((encounter) =>
      encounter.adventureId ? [encounter.adventureId.toString()] : [],
    );

  return [...new Set(newestFirst)];
};

export const pickDefaultAdventureId = (
  adventures: readonly AdventureCandidate[],
  recentIds: readonly string[],
): string | undefined => {
  if (adventures.length <= 1) return adventures[0]?._id;

  const offered = new Set(adventures.map((adventure) => adventure._id));
  const lastUsed = recentIds.find((id) => offered.has(id));
  if (lastUsed) return lastUsed;

  return adventures.reduce((newest, adventure) =>
    adventure.createdAt.getTime() > newest.createdAt.getTime()
      ? adventure
      : newest,
  )._id;
};
