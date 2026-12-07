import { act, renderHook } from '@testing-library/react';
import { useManageCampaign } from '../use-manage-campaign';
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
const CACHED_LIST = 'all-campaigns';

describe('useManageCampaign', () => {
  beforeEach(() => {
    clearCache();
    setCachedResult(CACHED_LIST, [{ _id: 'campaign-0', name: 'Old Road' }]);
  });

  it('drops cached lists after saving a campaign', async () => {
    mockFetch.mockResolvedValue({ saveCampaign: { _id: 'campaign-1' } });
    const { result } = renderHook(() => useManageCampaign());

    let savedId: string | null = null;
    await act(async () => {
      savedId = await result.current.handleSave({
        name: 'New Road',
        status: 'active',
      });
    });

    expect(savedId).toBe('campaign-1');
    expect(getCachedResult(CACHED_LIST)).toBeNull();
  });

  it('drops cached lists after deleting a campaign', async () => {
    mockFetch.mockResolvedValue({});
    const { result } = renderHook(() => useManageCampaign());

    let deleted = false;
    await act(async () => {
      deleted = await result.current.deleteCampaign('campaign-0');
    });

    expect(deleted).toBe(true);
    expect(getCachedResult(CACHED_LIST)).toBeNull();
  });

  it('keeps cached lists when the save fails', async () => {
    mockFetch.mockRejectedValue(new Error('API request failed'));
    const { result } = renderHook(() => useManageCampaign());

    await act(async () => {
      await result.current.handleSave({ name: 'New Road', status: 'active' });
    });

    expect(getCachedResult(CACHED_LIST)).not.toBeNull();
  });
});
