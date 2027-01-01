import { act, render, screen, waitFor } from '@testing-library/react';
import { useUser } from '@auth0/nextjs-auth0/client';
import { ProtectedLayout } from '../components/ProtectedLayout';
import { ActiveCampaignProvider } from '../context/ActiveCampaignContext';
import { ThemeProvider } from '../context/ThemeContext';
import { CurrentUserProvider } from '../context/UserContext';
import { getAllEncounters } from '../hooks/encounter/get-all-encounters';
import { clearCache } from '../lib/query-cache';

jest.mock('@auth0/nextjs-auth0/client', () => ({ useUser: jest.fn() }));
jest.mock('posthog-js', () => ({
  __esModule: true,
  default: {
    capture: jest.fn(),
    captureException: jest.fn(),
    identify: jest.fn(),
    register: jest.fn(),
  },
}));
jest.mock('../lib/logger', () => ({
  logger: {
    info: jest.fn(),
    debug: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
  },
}));
jest.mock('next/router', () => {
  const router = {
    pathname: '/encounters',
    asPath: '/encounters',
    query: {},
    isReady: true,
    replace: jest.fn(),
    push: jest.fn(),
    prefetch: jest.fn().mockResolvedValue(undefined),
    events: { on: jest.fn(), off: jest.fn() },
  };

  return { useRouter: () => router };
});

const AUTH_USER = { sub: 'auth0|new-dm', email: 'dm@example.test', name: 'DM' };
const SIGN_IN_DATA = {
  userSignIn: { user: { _id: 'user-1', email: AUTH_USER.email } },
};

const Encounters = () => {
  const { encounters } = getAllEncounters();

  return <p>Encounters: {encounters.length}</p>;
};

const App = () => (
  <ThemeProvider>
    <CurrentUserProvider>
      <ActiveCampaignProvider>
        <ProtectedLayout>
          <Encounters />
        </ProtectedLayout>
      </ActiveCampaignProvider>
    </CurrentUserProvider>
  </ThemeProvider>
);

const respond = (body: object) => ({
  ok: true,
  status: 200,
  json: async () => body,
});

const sentOperations = () =>
  (global.fetch as jest.Mock).mock.calls.map(
    ([, init]) => /(?:query|mutation)\s+(\w+)/.exec(init.body)?.[1],
  );

const DATA_QUERIES = [
  'AllCampaigns',
  'AllPlayers',
  'GetUserPreferences',
  'allEncounters',
];

describe('data requests around sign-in', () => {
  let finishSignIn: (body: object) => void;

  beforeEach(() => {
    clearCache();
    localStorage.clear();
    (global.fetch as jest.Mock).mockImplementation((_url, init) =>
      init.body.includes('userSignIn')
        ? new Promise((resolve) => {
            finishSignIn = (body) => resolve(respond(body));
          })
        : Promise.resolve(
            respond({
              data: { getCampaigns: [], getPlayers: [], allEncounters: [] },
            }),
          ),
    );
  });

  const openSignedIn = async () => {
    (useUser as jest.Mock).mockReturnValue({
      user: undefined,
      isLoading: true,
    });
    const view = render(<App />);
    (useUser as jest.Mock).mockReturnValue({
      user: AUTH_USER,
      isLoading: false,
    });
    view.rerender(<App />);
    await waitFor(() => expect(sentOperations()).toContain('userSignIn'));
  };

  it('waits for a new account to be saved before asking for its data', async () => {
    await openSignedIn();
    expect(sentOperations()).toEqual(['userSignIn']);

    await act(async () => finishSignIn({ data: SIGN_IN_DATA }));

    expect(await screen.findByText('Encounters: 0')).toBeInTheDocument();
    expect(sentOperations()).toEqual(expect.arrayContaining(DATA_QUERIES));
  });

  it('does not wait for a DM who has signed in on this browser before', async () => {
    localStorage.setItem('dme-signed-in', '1');
    await openSignedIn();

    expect(sentOperations()).toEqual(expect.arrayContaining(DATA_QUERIES));
  });

  it('still opens the page when sign-in fails', async () => {
    await openSignedIn();

    await act(async () => finishSignIn({ errors: [{ message: 'down' }] }));

    expect(await screen.findByText('Encounters: 0')).toBeInTheDocument();
    expect(sentOperations()).toEqual(expect.arrayContaining(DATA_QUERIES));
    expect(localStorage.getItem('dme-signed-in')).toBeNull();
  });
});
