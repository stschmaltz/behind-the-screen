import React from 'react';
import { act, renderHook } from '@testing-library/react';
import {
  EncounterProvider,
  EncounterStorage,
  useEncounterContext,
} from '../EncounterContext';
import { Encounter } from '../../types/encounters';

jest.mock('../../lib/logger', () => ({
  logger: { error: jest.fn(), info: jest.fn(), debug: jest.fn() },
}));

const encounter = {
  _id: 'enc-1',
  name: 'Goblin Ambush',
  description: 'Original description',
  status: 'active',
  enemies: [],
  npcs: [],
  notes: [],
  players: [],
  initiativeOrder: [],
  currentRound: 1,
  currentTurn: 1,
  campaignId: 'campaign-1',
  createdAt: new Date('2024-01-01'),
} as unknown as Encounter;

const renderContext = (storage: EncounterStorage) =>
  renderHook(() => useEncounterContext(), {
    wrapper: ({ children }) => (
      <EncounterProvider initialEncounter={encounter} storage={storage}>
        {children}
      </EncounterProvider>
    ),
  });

describe('EncounterProvider description updates', () => {
  it('keeps combat progress when saving a description fails', async () => {
    const { result } = renderContext({
      save: jest.fn().mockResolvedValue({ success: true }),
      remove: jest.fn(),
      updateDescription: jest.fn().mockRejectedValue(new Error('offline')),
    });

    act(() => {
      result.current.setEncounter((prev) => ({ ...prev, currentRound: 5 }));
    });

    await act(async () => {
      await expect(
        result.current.updateEncounterDescription('enc-1', 'New description'),
      ).rejects.toThrow('offline');
    });

    expect(result.current.encounter.currentRound).toBe(5);
    expect(result.current.encounter.description).toBe('Original description');
  });

  it('shows the new description once it is saved', async () => {
    const { result } = renderContext({
      save: jest.fn().mockResolvedValue({ success: true }),
      remove: jest.fn(),
      updateDescription: jest.fn().mockResolvedValue(undefined),
    });

    await act(async () => {
      await result.current.updateEncounterDescription(
        'enc-1',
        'New description',
      );
    });

    expect(result.current.encounter.description).toBe('New description');
  });
});
