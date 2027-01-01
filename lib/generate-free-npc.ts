import {
  AGE_RANGES,
  APPEARANCE_TRAITS,
  BACKGROUNDS,
  GENDERS,
  MOTIVATIONS,
  NAMES_BY_RACE_AND_GENDER,
  OCCUPATIONS,
  PERSONALITY_TRAITS,
  QUIRKS,
  RACES,
  SECRETS,
} from '../data/npc-data';
import { NpcType } from '../components/npc';

function getRandomElement<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

export function generateFreeNpc(
  raceFilter?: string,
  occupationFilter?: string,
  includeSecret: boolean = false,
  includeBackground: boolean = false,
  genderFilter?: string,
): NpcType {
  const race = raceFilter?.trim() || getRandomElement(RACES);
  const gender = genderFilter?.trim() || getRandomElement(GENDERS);
  const occupation = occupationFilter?.trim() || getRandomElement(OCCUPATIONS);

  const names = NAMES_BY_RACE_AND_GENDER;
  const raceNames = Object.hasOwn(names, race) ? names[race] : names.Human;
  const namesList = Object.hasOwn(raceNames, gender)
    ? raceNames[gender]
    : raceNames['Non-binary'] || names.Human['Non-binary'];
  const name = getRandomElement(namesList);

  const ageRanges = Object.hasOwn(AGE_RANGES, race)
    ? AGE_RANGES[race]
    : AGE_RANGES.Human;
  const age = getRandomElement(ageRanges);

  const personality = getRandomElement(PERSONALITY_TRAITS);
  const appearance = getRandomElement(APPEARANCE_TRAITS);
  const quirk = getRandomElement(QUIRKS);
  const motivation = getRandomElement(MOTIVATIONS);

  const npc: NpcType = {
    name,
    race,
    gender,
    age,
    occupation,
    personality,
    appearance,
    quirk,
    motivation,
  };

  if (includeSecret) {
    npc.secret = getRandomElement(SECRETS);
  }

  if (includeBackground) {
    npc.background = getRandomElement(BACKGROUNDS);
  }

  return npc;
}
