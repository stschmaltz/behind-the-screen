/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> =
  | T
  | {
      [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never;
    };
import type * as Types from './schema';

export * from './schema';
export type AllAdventuresQueryVariables = Exact<{ [key: string]: never }>;

export type AllAdventuresQuery = {
  getAdventures: Array<{
    _id: string;
    name: string;
    status: Types.AdventureStatus;
    createdAt: string;
    updatedAt: string;
    campaignId: string;
  } | null> | null;
};

export type AdventureByIdQueryVariables = Exact<{
  id: string | number;
}>;

export type AdventureByIdQuery = {
  getAdventure: {
    _id: string;
    name: string;
    status: Types.AdventureStatus;
    createdAt: string;
    updatedAt: string;
    campaignId: string;
  } | null;
};

export type AdventuresByCampaignQueryVariables = Exact<{
  campaignId: string | number;
}>;

export type AdventuresByCampaignQuery = {
  getAdventuresByCampaign: Array<{
    _id: string;
    campaignId: string;
    name: string;
    description: string | null;
    status: Types.AdventureStatus;
    createdAt: string;
    updatedAt: string;
  } | null> | null;
};

export type SaveAdventureMutationVariables = Exact<{
  input: Types.NewAdventureInput;
}>;

export type SaveAdventureMutation = {
  saveAdventure: {
    _id: string;
    name: string;
    status: Types.AdventureStatus;
    createdAt: string;
    updatedAt: string;
    campaignId: string;
  } | null;
};

export type DeleteAdventureMutationVariables = Exact<{
  input: Types.DeleteAdventureInput;
}>;

export type DeleteAdventureMutation = { deleteAdventure: boolean | null };

export type AllCampaignsQueryVariables = Exact<{ [key: string]: never }>;

export type AllCampaignsQuery = {
  getCampaigns: Array<{
    _id: string;
    name: string;
    status: Types.CampaignStatus | null;
    createdAt: string;
    updatedAt: string;
  } | null> | null;
};

export type CampaignByIdQueryVariables = Exact<{
  id: string | number;
}>;

export type CampaignByIdQuery = {
  getCampaign: {
    _id: string;
    name: string;
    status: Types.CampaignStatus | null;
    createdAt: string;
    updatedAt: string;
  } | null;
};

export type SaveCampaignMutationVariables = Exact<{
  input: Types.NewCampaignInput;
}>;

export type SaveCampaignMutation = {
  saveCampaign: {
    _id: string;
    name: string;
    status: Types.CampaignStatus | null;
    createdAt: string;
    updatedAt: string;
  } | null;
};

export type DeleteCampaignMutationVariables = Exact<{
  input: Types.DeleteCampaignInput;
}>;

export type DeleteCampaignMutation = { deleteCampaign: boolean | null };

export type FullEncounterFragment = {
  _id: string;
  name: string;
  description: string | null;
  notes: Array<string>;
  status: string;
  currentRound: number;
  currentTurn: number;
  createdAt: string | Date;
  userId: string;
  campaignId: string;
  adventureId: string | null;
  enemies: Array<{
    _id: string;
    name: string;
    maxHP: number;
    armorClass: number;
    meta: string | null;
    speed: string | null;
    challenge: string | null;
    traits: string | null;
    actions: string | null;
    legendaryActions: string | null;
    img_url: string | null;
    monsterSource: string | null;
    stats: {
      STR: number | null;
      DEX: number | null;
      CON: number | null;
      INT: number | null;
      WIS: number | null;
      CHA: number | null;
    } | null;
  }>;
  players: Array<{ _id: string }>;
  npcs: Array<{
    _id: string;
    name: string;
    maxHP: number;
    armorClass: number;
    meta: string | null;
    speed: string | null;
    challenge: string | null;
    traits: string | null;
    actions: string | null;
    legendaryActions: string | null;
    img_url: string | null;
    monsterSource: string | null;
    stats: {
      STR: number | null;
      DEX: number | null;
      CON: number | null;
      INT: number | null;
      WIS: number | null;
      CHA: number | null;
    } | null;
  }>;
  initiativeOrder: Array<{
    _id: string;
    name: string;
    armorClass: number | null;
    maxHP: number | null;
    currentHP: number | null;
    tempHP: number | null;
    conditions: Array<string>;
    initiative: number | null;
    type: string;
  }>;
};

export type SaveEncounterMutationVariables = Exact<{
  input: Types.NewEncounterInput;
}>;

export type SaveEncounterMutation = {
  saveEncounter: {
    _id: string;
    name: string;
    description: string | null;
    notes: Array<string>;
    status: string;
    currentRound: number;
    currentTurn: number;
    createdAt: string | Date;
    userId: string;
    campaignId: string;
    adventureId: string | null;
    enemies: Array<{
      _id: string;
      name: string;
      maxHP: number;
      armorClass: number;
      meta: string | null;
      speed: string | null;
      challenge: string | null;
      traits: string | null;
      actions: string | null;
      legendaryActions: string | null;
      img_url: string | null;
      monsterSource: string | null;
      stats: {
        STR: number | null;
        DEX: number | null;
        CON: number | null;
        INT: number | null;
        WIS: number | null;
        CHA: number | null;
      } | null;
    }>;
    players: Array<{ _id: string }>;
    npcs: Array<{
      _id: string;
      name: string;
      maxHP: number;
      armorClass: number;
      meta: string | null;
      speed: string | null;
      challenge: string | null;
      traits: string | null;
      actions: string | null;
      legendaryActions: string | null;
      img_url: string | null;
      monsterSource: string | null;
      stats: {
        STR: number | null;
        DEX: number | null;
        CON: number | null;
        INT: number | null;
        WIS: number | null;
        CHA: number | null;
      } | null;
    }>;
    initiativeOrder: Array<{
      _id: string;
      name: string;
      armorClass: number | null;
      maxHP: number | null;
      currentHP: number | null;
      tempHP: number | null;
      conditions: Array<string>;
      initiative: number | null;
      type: string;
    }>;
  } | null;
};

export type AllEncountersQueryVariables = Exact<{ [key: string]: never }>;

export type AllEncountersQuery = {
  allEncounters: Array<{
    _id: string;
    name: string;
    description: string | null;
    notes: Array<string>;
    status: string;
    currentRound: number;
    currentTurn: number;
    createdAt: string | Date;
    userId: string;
    campaignId: string;
    adventureId: string | null;
    enemies: Array<{
      _id: string;
      name: string;
      maxHP: number;
      armorClass: number;
      meta: string | null;
      speed: string | null;
      challenge: string | null;
      traits: string | null;
      actions: string | null;
      legendaryActions: string | null;
      img_url: string | null;
      monsterSource: string | null;
      stats: {
        STR: number | null;
        DEX: number | null;
        CON: number | null;
        INT: number | null;
        WIS: number | null;
        CHA: number | null;
      } | null;
    }>;
    players: Array<{ _id: string }>;
    npcs: Array<{
      _id: string;
      name: string;
      maxHP: number;
      armorClass: number;
      meta: string | null;
      speed: string | null;
      challenge: string | null;
      traits: string | null;
      actions: string | null;
      legendaryActions: string | null;
      img_url: string | null;
      monsterSource: string | null;
      stats: {
        STR: number | null;
        DEX: number | null;
        CON: number | null;
        INT: number | null;
        WIS: number | null;
        CHA: number | null;
      } | null;
    }>;
    initiativeOrder: Array<{
      _id: string;
      name: string;
      armorClass: number | null;
      maxHP: number | null;
      currentHP: number | null;
      tempHP: number | null;
      conditions: Array<string>;
      initiative: number | null;
      type: string;
    }>;
  }>;
};

export type EncounterByIdQueryVariables = Exact<{
  id: string;
}>;

export type EncounterByIdQuery = {
  encounterById: {
    _id: string;
    name: string;
    description: string | null;
    notes: Array<string>;
    status: string;
    currentRound: number;
    currentTurn: number;
    createdAt: string | Date;
    userId: string;
    campaignId: string;
    adventureId: string | null;
    enemies: Array<{
      _id: string;
      name: string;
      maxHP: number;
      armorClass: number;
      meta: string | null;
      speed: string | null;
      challenge: string | null;
      traits: string | null;
      actions: string | null;
      legendaryActions: string | null;
      img_url: string | null;
      monsterSource: string | null;
      stats: {
        STR: number | null;
        DEX: number | null;
        CON: number | null;
        INT: number | null;
        WIS: number | null;
        CHA: number | null;
      } | null;
    }>;
    players: Array<{ _id: string }>;
    npcs: Array<{
      _id: string;
      name: string;
      maxHP: number;
      armorClass: number;
      meta: string | null;
      speed: string | null;
      challenge: string | null;
      traits: string | null;
      actions: string | null;
      legendaryActions: string | null;
      img_url: string | null;
      monsterSource: string | null;
      stats: {
        STR: number | null;
        DEX: number | null;
        CON: number | null;
        INT: number | null;
        WIS: number | null;
        CHA: number | null;
      } | null;
    }>;
    initiativeOrder: Array<{
      _id: string;
      name: string;
      armorClass: number | null;
      maxHP: number | null;
      currentHP: number | null;
      tempHP: number | null;
      conditions: Array<string>;
      initiative: number | null;
      type: string;
    }>;
  } | null;
};

export type DeleteEncounterMutationVariables = Exact<{
  input: Types.DeleteEncounterInput;
}>;

export type DeleteEncounterMutation = { deleteEncounter: boolean | null };

export type UpdateEncounterDescriptionMutationVariables = Exact<{
  input: Types.UpdateEncounterDescriptionInput;
}>;

export type UpdateEncounterDescriptionMutation = {
  updateEncounterDescription: {
    _id: string;
    description: string | null;
  } | null;
};

export type FullPlayerFragment = {
  _id: string;
  name: string;
  armorClass: number | null;
  maxHP: number | null;
  level: number | null;
  userId: string;
  campaignId: string;
  createdAt: string | Date;
};

export type CreatePlayerMutationVariables = Exact<{
  input: Types.NewPlayerInput;
}>;

export type CreatePlayerMutation = {
  createPlayer: {
    _id: string;
    name: string;
    armorClass: number | null;
    maxHP: number | null;
    level: number | null;
    userId: string;
    campaignId: string;
    createdAt: string | Date;
  } | null;
};

export type UpdatePlayerMutationVariables = Exact<{
  input: Types.UpdatePlayerInput;
}>;

export type UpdatePlayerMutation = {
  updatePlayer: {
    _id: string;
    name: string;
    armorClass: number | null;
    maxHP: number | null;
    level: number | null;
    userId: string;
    campaignId: string;
    createdAt: string | Date;
  } | null;
};

export type DeletePlayerMutationVariables = Exact<{
  id: string;
}>;

export type DeletePlayerMutation = { deletePlayer: boolean | null };

export type UpdatePlayersMutationVariables = Exact<{
  input: Types.UpdatePlayersInput;
}>;

export type UpdatePlayersMutation = { updatePlayers: boolean | null };

export type AllPlayersQueryVariables = Exact<{ [key: string]: never }>;

export type AllPlayersQuery = {
  allPlayers: Array<{
    _id: string;
    name: string;
    armorClass: number | null;
    maxHP: number | null;
    level: number | null;
    userId: string;
    campaignId: string;
    createdAt: string | Date;
  }>;
};

export type GetUserPreferencesQueryVariables = Exact<{ [key: string]: never }>;

export type GetUserPreferencesQuery = {
  getUserPreferences: {
    _id: string;
    activeCampaignId: string | null;
    theme: string | null;
    hasRequestedMoreUses: boolean | null;
  } | null;
};

export type GetAiGenerationCountQueryVariables = Exact<{
  [key: string]: never;
}>;

export type GetAiGenerationCountQuery = { getAiGenerationCount: number };

export type SetActiveCampaignMutationVariables = Exact<{
  input: Types.SetActiveCampaignInput;
}>;

export type SetActiveCampaignMutation = {
  setActiveCampaign: {
    _id: string;
    activeCampaignId: string | null;
    theme: string | null;
  } | null;
};

export type RequestMoreUsesMutationVariables = Exact<{ [key: string]: never }>;

export type RequestMoreUsesMutation = {
  requestMoreUses: { _id: string; hasRequestedMoreUses: boolean | null } | null;
};

export type SetThemeMutationVariables = Exact<{
  input: Types.SetThemeInput;
}>;

export type SetThemeMutation = {
  setTheme: {
    _id: string;
    activeCampaignId: string | null;
    theme: string | null;
  } | null;
};

export type UserSignInMutationVariables = Exact<{
  input: Types.UserSignInInput;
}>;

export type UserSignInMutation = {
  userSignIn: {
    user: {
      _id: string;
      name: string | null;
      email: string;
      auth0Id: string;
      picture: string | null;
    };
  } | null;
};
