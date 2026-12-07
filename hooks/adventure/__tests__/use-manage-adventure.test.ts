import { act, renderHook } from '@testing-library/react';
import { useManageAdventure } from '../use-manage-adventure';
import { asyncFetch } from '../../../data/graphql/graphql-fetcher';
import {
  clearCache,
  getCachedResult,
  setCachedResult,
} from '../../../lib/query-cache';

jest.mock('../../../data/graphql/graphql-fetcher', () => ({
  asyncFetch: jest.fn(),
}));

jest.mock('../../../lib/logger', () => ({
  logger: {
    info: jest.fn(),
    debug: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
  },
}));

const mockFetch = asyncFetch as jest.Mock;
const CACHED_LIST = 'adventures-by-campaign';

describe('useManageAdventure', () => {
  beforeEach(() => {
    clearCache();
    setCachedResult(CACHED_LIST, [{ _id: 'adventure-0', name: 'Prologue' }]);
  });

  it('drops cached lists after creating an adventure', async () => {
    mockFetch.mockResolvedValue({ saveAdventure: { _id: 'adventure-1' } });
    const { result } = renderHook(() => useManageAdventure());

    let savedId: string | null = null;
    await act(async () => {
      savedId = await result.current.handleSave({
        name: 'Chapter 1',
        status: 'active',
        campaignId: 'campaign-1',
      });
    });

    expect(savedId).toBe('adventure-1');
    expect(getCachedResult(CACHED_LIST)).toBeNull();
  });

  it('drops cached lists after deleting an adventure', async () => {
    mockFetch.mockResolvedValue({ deleteAdventure: true });
    const { result } = renderHook(() => useManageAdventure());

    await act(async () => {
      await result.current.deleteAdventure('adventure-0');
    });

    expect(getCachedResult(CACHED_LIST)).toBeNull();
  });

  it('keeps cached lists when the save fails', async () => {
    mockFetch.mockRejectedValue(new Error('API request failed'));
    const { result } = renderHook(() => useManageAdventure());

    await act(async () => {
      await result.current.handleSave({
        name: 'Chapter 1',
        status: 'active',
        campaignId: 'campaign-1',
      });
    });

    expect(getCachedResult(CACHED_LIST)).not.toBeNull();
  });
});
