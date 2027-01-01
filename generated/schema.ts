export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string };
  String: { input: string; output: string };
  Boolean: { input: boolean; output: boolean };
  Int: { input: number; output: number };
  Float: { input: number; output: number };
  Date: { input: string | Date; output: string | Date };
};

export type Adventure = {
  __typename?: 'Adventure';
  _id: Scalars['ID']['output'];
  campaignId: Scalars['ID']['output'];
  createdAt: Scalars['String']['output'];
  description: Maybe<Scalars['String']['output']>;
  name: Scalars['String']['output'];
  status: AdventureStatus;
  updatedAt: Scalars['String']['output'];
};

export enum AdventureStatus {
  Active = 'active',
  Archived = 'archived',
  Completed = 'completed',
}

export type AiUsageStat = {
  __typename?: 'AiUsageStat';
  email: Scalars['String']['output'];
  hasRequestedMoreUses: Maybe<Scalars['Boolean']['output']>;
  lastLoginDate: Maybe<Scalars['String']['output']>;
  limit: Scalars['Int']['output'];
  loginCount: Maybe<Scalars['Int']['output']>;
  resetDate: Maybe<Scalars['String']['output']>;
  totalUsageEver: Scalars['Int']['output'];
  usageCount: Scalars['Int']['output'];
};

export type Campaign = {
  __typename?: 'Campaign';
  _id: Scalars['ID']['output'];
  createdAt: Scalars['String']['output'];
  name: Scalars['String']['output'];
  status: Maybe<CampaignStatus>;
  updatedAt: Scalars['String']['output'];
};

export enum CampaignStatus {
  Active = 'active',
  Archived = 'archived',
  Completed = 'completed',
}

export type DeleteAdventureInput = {
  id: Scalars['ID']['input'];
};

export type DeleteCampaignInput = {
  id: Scalars['ID']['input'];
};

export type DeleteEncounterInput = {
  id: Scalars['String']['input'];
};

export type Encounter = {
  __typename?: 'Encounter';
  _id: Scalars['ID']['output'];
  adventureId: Maybe<Scalars['String']['output']>;
  campaignId: Scalars['String']['output'];
  createdAt: Scalars['Date']['output'];
  currentRound: Scalars['Int']['output'];
  currentTurn: Scalars['Int']['output'];
  description: Maybe<Scalars['String']['output']>;
  enemies: Array<EncounterCharacter>;
  initiativeOrder: Array<InitiativeOrder>;
  name: Scalars['String']['output'];
  notes: Array<Scalars['String']['output']>;
  npcs: Array<EncounterCharacter>;
  players: Array<EncounterPlayerId>;
  status: Scalars['String']['output'];
  userId: Scalars['String']['output'];
};

export type EncounterCharacter = {
  __typename?: 'EncounterCharacter';
  _id: Scalars['String']['output'];
  actions: Maybe<Scalars['String']['output']>;
  armorClass: Scalars['Int']['output'];
  challenge: Maybe<Scalars['String']['output']>;
  img_url: Maybe<Scalars['String']['output']>;
  legendaryActions: Maybe<Scalars['String']['output']>;
  maxHP: Scalars['Int']['output'];
  meta: Maybe<Scalars['String']['output']>;
  monsterSource: Maybe<Scalars['String']['output']>;
  name: Scalars['String']['output'];
  speed: Maybe<Scalars['String']['output']>;
  stats: Maybe<MonsterStats>;
  traits: Maybe<Scalars['String']['output']>;
};

export type EncounterPlayerId = {
  __typename?: 'EncounterPlayerId';
  _id: Scalars['ID']['output'];
};

export type EncounterPlayerIdInput = {
  _id: Scalars['String']['input'];
};

export enum EncounterStatus {
  Active = 'active',
  Completed = 'completed',
  Inactive = 'inactive',
}

export type EncounterTemplate = {
  __typename?: 'EncounterTemplate';
  _id: Scalars['ID']['output'];
  createdAt: Scalars['Date']['output'];
  description: Maybe<Scalars['String']['output']>;
  enemies: Array<EncounterCharacter>;
  name: Scalars['String']['output'];
  notes: Array<Scalars['String']['output']>;
  status: Scalars['String']['output'];
  userId: Scalars['String']['output'];
};

export type InitiativeOrder = {
  __typename?: 'InitiativeOrder';
  _id: Scalars['String']['output'];
  armorClass: Maybe<Scalars['Int']['output']>;
  conditions: Array<Scalars['String']['output']>;
  currentHP: Maybe<Scalars['Int']['output']>;
  initiative: Maybe<Scalars['Int']['output']>;
  maxHP: Maybe<Scalars['Int']['output']>;
  name: Scalars['String']['output'];
  tempHP: Maybe<Scalars['Int']['output']>;
  type: Scalars['String']['output'];
};

export type InitiativeOrderInput = {
  _id: Scalars['String']['input'];
  armorClass: InputMaybe<Scalars['Int']['input']>;
  conditions: Array<Scalars['String']['input']>;
  currentHP: InputMaybe<Scalars['Int']['input']>;
  initiative: InputMaybe<Scalars['Int']['input']>;
  maxHP: InputMaybe<Scalars['Int']['input']>;
  name: Scalars['String']['input'];
  tempHP: InputMaybe<Scalars['Int']['input']>;
  type: Scalars['String']['input'];
};

export type LootItem = {
  __typename?: 'LootItem';
  coins: Maybe<Scalars['String']['output']>;
  description: Maybe<Scalars['String']['output']>;
  effects: Maybe<Scalars['String']['output']>;
  item: Maybe<Scalars['String']['output']>;
  level: Maybe<Scalars['String']['output']>;
  note: Maybe<Scalars['String']['output']>;
  rarity: Maybe<Scalars['String']['output']>;
  source: Maybe<Scalars['String']['output']>;
};

export type MonsterStats = {
  __typename?: 'MonsterStats';
  CHA: Maybe<Scalars['Int']['output']>;
  CON: Maybe<Scalars['Int']['output']>;
  DEX: Maybe<Scalars['Int']['output']>;
  INT: Maybe<Scalars['Int']['output']>;
  STR: Maybe<Scalars['Int']['output']>;
  WIS: Maybe<Scalars['Int']['output']>;
};

export type MonsterStatsInput = {
  CHA: InputMaybe<Scalars['Int']['input']>;
  CON: InputMaybe<Scalars['Int']['input']>;
  DEX: InputMaybe<Scalars['Int']['input']>;
  INT: InputMaybe<Scalars['Int']['input']>;
  STR: InputMaybe<Scalars['Int']['input']>;
  WIS: InputMaybe<Scalars['Int']['input']>;
};

export type Mutation = {
  __typename?: 'Mutation';
  createPlayer: Maybe<Player>;
  deleteAdventure: Maybe<Scalars['Boolean']['output']>;
  deleteCampaign: Maybe<Scalars['Boolean']['output']>;
  deleteEncounter: Maybe<Scalars['Boolean']['output']>;
  deletePlayer: Maybe<Scalars['Boolean']['output']>;
  generateLoot: Array<LootItem>;
  generateNpc: Npc;
  requestMoreUses: Maybe<UserPreferences>;
  saveAdventure: Maybe<Adventure>;
  saveCampaign: Maybe<Campaign>;
  saveEncounter: Maybe<Encounter>;
  setActiveCampaign: Maybe<UserPreferences>;
  setTheme: Maybe<UserPreferences>;
  updateEncounterDescription: Maybe<Encounter>;
  updatePlayer: Maybe<Player>;
  updatePlayers: Maybe<Scalars['Boolean']['output']>;
  userSignIn: Maybe<UserSignInResponse>;
};

export type MutationCreatePlayerArgs = {
  input: NewPlayerInput;
};

export type MutationDeleteAdventureArgs = {
  input: DeleteAdventureInput;
};

export type MutationDeleteCampaignArgs = {
  input: DeleteCampaignInput;
};

export type MutationDeleteEncounterArgs = {
  input: DeleteEncounterInput;
};

export type MutationDeletePlayerArgs = {
  id: Scalars['String']['input'];
};

export type MutationGenerateLootArgs = {
  context: InputMaybe<Scalars['String']['input']>;
  includeEffects: InputMaybe<Scalars['Boolean']['input']>;
  lootQuality: InputMaybe<Scalars['String']['input']>;
  partyLevel: Scalars['Int']['input'];
  randomItemCount: Scalars['Int']['input'];
  srdItemCount: Scalars['Int']['input'];
};

export type MutationGenerateNpcArgs = {
  context: InputMaybe<Scalars['String']['input']>;
  gender: InputMaybe<Scalars['String']['input']>;
  includeBackground: Scalars['Boolean']['input'];
  includeSecret: Scalars['Boolean']['input'];
  occupation: InputMaybe<Scalars['String']['input']>;
  race: InputMaybe<Scalars['String']['input']>;
  useFastMode: Scalars['Boolean']['input'];
};

export type MutationSaveAdventureArgs = {
  input: NewAdventureInput;
};

export type MutationSaveCampaignArgs = {
  input: NewCampaignInput;
};

export type MutationSaveEncounterArgs = {
  input: NewEncounterInput;
};

export type MutationSetActiveCampaignArgs = {
  input: SetActiveCampaignInput;
};

export type MutationSetThemeArgs = {
  input: SetThemeInput;
};

export type MutationUpdateEncounterDescriptionArgs = {
  input: UpdateEncounterDescriptionInput;
};

export type MutationUpdatePlayerArgs = {
  input: UpdatePlayerInput;
};

export type MutationUpdatePlayersArgs = {
  input: UpdatePlayersInput;
};

export type MutationUserSignInArgs = {
  input: UserSignInInput;
};

export type NewAdventureInput = {
  campaignId: Scalars['ID']['input'];
  description: InputMaybe<Scalars['String']['input']>;
  id: InputMaybe<Scalars['ID']['input']>;
  name: Scalars['String']['input'];
  status: AdventureStatus;
};

export type NewCampaignInput = {
  id: InputMaybe<Scalars['ID']['input']>;
  name: Scalars['String']['input'];
  status: InputMaybe<CampaignStatus>;
};

export type NewEncounterCharacterInput = {
  _id: Scalars['String']['input'];
  actions: InputMaybe<Scalars['String']['input']>;
  armorClass: Scalars['Int']['input'];
  challenge: InputMaybe<Scalars['String']['input']>;
  img_url: InputMaybe<Scalars['String']['input']>;
  legendaryActions: InputMaybe<Scalars['String']['input']>;
  maxHP: Scalars['Int']['input'];
  meta: InputMaybe<Scalars['String']['input']>;
  monsterSource: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
  speed: InputMaybe<Scalars['String']['input']>;
  stats: InputMaybe<MonsterStatsInput>;
  traits: InputMaybe<Scalars['String']['input']>;
};

export type NewEncounterInput = {
  _id: InputMaybe<Scalars['ID']['input']>;
  adventureId: InputMaybe<Scalars['ID']['input']>;
  campaignId: Scalars['ID']['input'];
  currentRound: InputMaybe<Scalars['Int']['input']>;
  currentTurn: InputMaybe<Scalars['Int']['input']>;
  description: InputMaybe<Scalars['String']['input']>;
  enemies: Array<NewEncounterCharacterInput>;
  initiativeOrder: InputMaybe<Array<InitiativeOrderInput>>;
  name: Scalars['String']['input'];
  notes: Array<Scalars['String']['input']>;
  npcs: InputMaybe<Array<NewEncounterCharacterInput>>;
  players: InputMaybe<Array<EncounterPlayerIdInput>>;
  status: InputMaybe<EncounterStatus>;
};

export type NewEncounterTemplateInput = {
  description: InputMaybe<Scalars['String']['input']>;
  enemies: Array<NewEncounterCharacterInput>;
  name: Scalars['String']['input'];
  notes: InputMaybe<Array<Scalars['String']['input']>>;
  status: InputMaybe<Scalars['String']['input']>;
};

export type NewPlayerInput = {
  armorClass: InputMaybe<Scalars['Int']['input']>;
  campaignId: Scalars['ID']['input'];
  level: InputMaybe<Scalars['Int']['input']>;
  maxHP: InputMaybe<Scalars['Int']['input']>;
  name: Scalars['String']['input'];
};

export type Npc = {
  __typename?: 'Npc';
  age: Scalars['String']['output'];
  appearance: Scalars['String']['output'];
  background: Maybe<Scalars['String']['output']>;
  gender: Scalars['String']['output'];
  motivation: Scalars['String']['output'];
  name: Scalars['String']['output'];
  occupation: Scalars['String']['output'];
  personality: Scalars['String']['output'];
  quirk: Scalars['String']['output'];
  race: Scalars['String']['output'];
  secret: Maybe<Scalars['String']['output']>;
};

export type Player = {
  __typename?: 'Player';
  _id: Scalars['ID']['output'];
  armorClass: Maybe<Scalars['Int']['output']>;
  campaignId: Scalars['ID']['output'];
  createdAt: Scalars['Date']['output'];
  level: Maybe<Scalars['Int']['output']>;
  maxHP: Maybe<Scalars['Int']['output']>;
  name: Scalars['String']['output'];
  userId: Scalars['String']['output'];
};

export type Query = {
  __typename?: 'Query';
  allEncounters: Array<Encounter>;
  allPlayers: Array<Player>;
  encounterById: Maybe<Encounter>;
  getAdventure: Maybe<Adventure>;
  getAdventures: Maybe<Array<Maybe<Adventure>>>;
  getAdventuresByCampaign: Maybe<Array<Maybe<Adventure>>>;
  getAiGenerationCount: Scalars['Int']['output'];
  getAllUsageStats: Array<AiUsageStat>;
  getCampaign: Maybe<Campaign>;
  getCampaigns: Maybe<Array<Maybe<Campaign>>>;
  getUserPreferences: Maybe<UserPreferences>;
  me: User;
  playersByIds: Array<Player>;
};

export type QueryEncounterByIdArgs = {
  id: Scalars['String']['input'];
};

export type QueryGetAdventureArgs = {
  id: Scalars['ID']['input'];
};

export type QueryGetAdventuresByCampaignArgs = {
  campaignId: Scalars['ID']['input'];
};

export type QueryGetCampaignArgs = {
  id: Scalars['ID']['input'];
};

export type QueryPlayersByIdsArgs = {
  ids: Array<Scalars['String']['input']>;
};

export type SetActiveCampaignInput = {
  campaignId: InputMaybe<Scalars['ID']['input']>;
};

export type SetThemeInput = {
  theme: Scalars['String']['input'];
};

export type UpdateEncounterDescriptionInput = {
  _id: Scalars['ID']['input'];
  description: Scalars['String']['input'];
};

export type UpdatePlayerInput = {
  _id: Scalars['String']['input'];
  armorClass: InputMaybe<Scalars['Int']['input']>;
  campaignId: InputMaybe<Scalars['String']['input']>;
  level: InputMaybe<Scalars['Int']['input']>;
  maxHP: InputMaybe<Scalars['Int']['input']>;
  name: InputMaybe<Scalars['String']['input']>;
};

export type UpdatePlayersInput = {
  armorClass: InputMaybe<Scalars['Int']['input']>;
  campaignId: Scalars['ID']['input'];
  level: InputMaybe<Scalars['Int']['input']>;
  levelUp: InputMaybe<Scalars['Boolean']['input']>;
  maxHP: InputMaybe<Scalars['Int']['input']>;
};

export type User = {
  __typename?: 'User';
  _id: Scalars['String']['output'];
  auth0Id: Scalars['String']['output'];
  email: Scalars['String']['output'];
  name: Maybe<Scalars['String']['output']>;
  picture: Maybe<Scalars['String']['output']>;
};

export type UserPreferences = {
  __typename?: 'UserPreferences';
  _id: Scalars['ID']['output'];
  activeCampaignId: Maybe<Scalars['ID']['output']>;
  hasRequestedMoreUses: Maybe<Scalars['Boolean']['output']>;
  theme: Maybe<Scalars['String']['output']>;
};

export type UserSignInInput = {
  auth0Id: Scalars['String']['input'];
  email: Scalars['String']['input'];
  name: InputMaybe<Scalars['String']['input']>;
  picture: InputMaybe<Scalars['String']['input']>;
};

export type UserSignInResponse = {
  __typename?: 'UserSignInResponse';
  user: User;
};
