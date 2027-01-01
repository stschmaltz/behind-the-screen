import posthog from 'posthog-js';
import { asyncFetch } from '../graphql-fetcher';
import { reportError } from '../../../lib/report-error';

jest.mock('posthog-js', () => ({
  __esModule: true,
  default: { captureException: jest.fn() },
}));
jest.mock('../../../lib/logger', () => ({ logger: { error: jest.fn() } }));

const SAVE = 'mutation saveEncounter($input: Input!) { saveEncounter { _id } }';
const mockFetch = global.fetch as jest.Mock;
const captureException = posthog.captureException as jest.Mock;

describe('asyncFetch error reporting', () => {
  it('reports a GraphQL error with the operation but not its variables', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ errors: [{ message: 'masked' }] }),
    });

    await expect(
      asyncFetch(SAVE, { input: { name: 'Secret ambush' } }),
    ).rejects.toThrow('API request failed');

    expect(captureException).toHaveBeenCalledTimes(1);
    expect(captureException).toHaveBeenCalledWith(expect.any(Error), {
      api_operation: 'saveEncounter',
      api_failure: 'graphql',
      api_status: 200,
      $exception_fingerprint: 'api:saveEncounter:graphql',
    });
    expect(JSON.stringify(captureException.mock.calls)).not.toContain('Secret');
  });

  it('reports a request that never reached the server', async () => {
    mockFetch.mockRejectedValue(new TypeError('Failed to fetch'));

    await expect(asyncFetch(SAVE)).rejects.toThrow('Failed to fetch');

    expect(captureException).toHaveBeenCalledWith(
      expect.any(TypeError),
      expect.objectContaining({
        api_failure: 'network',
        api_status: undefined,
      }),
    );
  });

  it('reports the status of a response that is not JSON', async () => {
    mockFetch.mockResolvedValue({
      ok: false,
      status: 504,
      json: async () => {
        throw new SyntaxError('Unexpected token');
      },
    });

    await expect(asyncFetch(SAVE)).rejects.toThrow('Unexpected token');

    expect(captureException).toHaveBeenCalledWith(
      expect.any(SyntaxError),
      expect.objectContaining({
        api_failure: 'invalid_response',
        api_status: 504,
      }),
    );
  });

  it('rejects and reports an unsuccessful status with a valid JSON body', async () => {
    mockFetch.mockResolvedValue({
      ok: false,
      status: 503,
      json: async () => ({ message: 'Service unavailable' }),
    });

    await expect(asyncFetch(SAVE)).rejects.toThrow('API request failed');

    expect(captureException).toHaveBeenCalledWith(
      expect.any(Error),
      expect.objectContaining({ api_failure: 'http', api_status: 503 }),
    );
  });

  it('reports one error once when the caller reports it again', async () => {
    mockFetch.mockRejectedValue(new TypeError('Failed to fetch'));

    await asyncFetch(SAVE).catch(reportError);

    expect(captureException).toHaveBeenCalledTimes(1);
  });

  it('reports nothing when the request succeeds', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ data: { ok: true } }),
    });

    await expect(asyncFetch(SAVE)).resolves.toEqual({ ok: true });

    expect(captureException).not.toHaveBeenCalled();
  });
});
