import { act, renderHook } from '@testing-library/react';
import { usePlayerManagement } from '../usePlayerManagement';
import { asyncFetch } from '../../data/graphql/graphql-fetcher';
import {
  clearCache,
  getCachedResult,
  setCachedResult,
} from '../../lib/query-cache';
import type { Player } from '../../generated/graphql';

jest.mock('../../data/graphql/graphql-fetcher', () => ({
  asyncFetch: jest.fn(),
}));

jest.mock('../../lib/logger', () => ({
  logger: {
    info: jest.fn(),
    debug: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
  },
}));

const mockFetch = asyncFetch as jest.Mock;
const CACHED_LIST = 'all-players';

const tessa = {
  _id: 'player-1',
  name: 'Tessa',
  campaignId: 'campaign-1',
  level: 3,
  armorClass: 16,
  maxHP: 40,
} as Player;
const STARTING_PLAYERS = [tessa];

describe('usePlayerManagement', () => {
  beforeEach(() => {
    clearCache();
    setCachedResult(CACHED_LIST, STARTING_PLAYERS);
  });

  it('drops cached lists after creating a player', async () => {
    mockFetch.mockResolvedValue({
      createPlayer: { ...tessa, _id: 'player-2', name: 'Wim' },
    });
    const { result } = renderHook(() =>
      usePlayerManagement(STARTING_PLAYERS, 'campaign-1'),
    );

    await act(async () => {
      await result.current.createPlayer('Wim', 'campaign-1', 3, 12, 20);
    });

    expect(result.current.players.map((p) => p.name)).toEqual(['Tessa', 'Wim']);
    expect(getCachedResult(CACHED_LIST)).toBeNull();
  });

  it('drops cached lists after changing a player stat', async () => {
    mockFetch.mockResolvedValue({ updatePlayer: { ...tessa, armorClass: 18 } });
    const { result } = renderHook(() =>
      usePlayerManagement(STARTING_PLAYERS, 'campaign-1'),
    );

    await act(async () => {
      await result.current.updatePlayerField('player-1', 'armorClass', 18);
    });

    expect(result.current.players[0].armorClass).toBe(18);
    expect(getCachedResult(CACHED_LIST)).toBeNull();
  });

  it('drops cached lists after a bulk level change', async () => {
    mockFetch.mockResolvedValue({ updatePlayers: true });
    const { result } = renderHook(() =>
      usePlayerManagement(STARTING_PLAYERS, 'campaign-1'),
    );

    await act(async () => {
      await result.current.bulkUpdatePlayers('campaign-1', true);
    });

    expect(result.current.players[0].level).toBe(4);
    expect(getCachedResult(CACHED_LIST)).toBeNull();
  });

  it('drops cached lists after deleting a player', async () => {
    mockFetch.mockResolvedValue({ deletePlayer: true });
    const { result } = renderHook(() =>
      usePlayerManagement(STARTING_PLAYERS, 'campaign-1'),
    );

    await act(async () => {
      await result.current.deletePlayer('player-1');
    });

    expect(result.current.players).toEqual([]);
    expect(getCachedResult(CACHED_LIST)).toBeNull();
  });
});
