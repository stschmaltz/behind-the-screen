import { renderHook, waitFor } from '@testing-library/react';
import posthog from 'posthog-js';
import { usePWASetup } from '../use-pwa-setup.hook';

jest.mock('next-pwa', () => jest.fn(() => (config: unknown) => config));
jest.mock('posthog-js', () => ({ captureException: jest.fn() }));
jest.mock('../../lib/logger', () => ({
  logger: { warn: jest.fn(), info: jest.fn() },
}));

const originalServiceWorker = Object.getOwnPropertyDescriptor(
  navigator,
  'serviceWorker',
);

function installWorkbox() {
  const workbox = {
    register: jest.fn().mockResolvedValue({}),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    messageSkipWaiting: jest.fn(),
  };
  Object.defineProperty(navigator, 'serviceWorker', {
    configurable: true,
    value: {},
  });
  Object.defineProperty(window, 'workbox', {
    configurable: true,
    value: workbox,
  });

  return workbox;
}

afterEach(() => {
  Reflect.deleteProperty(window, 'workbox');
  if (originalServiceWorker) {
    Object.defineProperty(navigator, 'serviceWorker', originalServiceWorker);
  } else {
    Reflect.deleteProperty(navigator, 'serviceWorker');
  }
  jest.restoreAllMocks();
});

it('leaves registration to the app when building the PWA', () => {
  jest.requireActual('../../next.config.js');
  expect(jest.requireMock('next-pwa')).toHaveBeenCalledWith(
    expect.objectContaining({ register: false }),
  );
});

it('registers once across remounts and cleans up update listeners', () => {
  const wb = installWorkbox();
  jest.spyOn(window, 'confirm').mockReturnValue(true);
  const first = renderHook(usePWASetup);
  const waiting = wb.addEventListener.mock.calls[0][1];
  waiting();
  expect(wb.messageSkipWaiting).toHaveBeenCalledTimes(1);
  const controlling = wb.addEventListener.mock.calls[1][1];
  first.unmount();
  expect(wb.removeEventListener).toHaveBeenCalledWith('waiting', waiting);
  expect(wb.removeEventListener).toHaveBeenCalledWith(
    'controlling',
    controlling,
  );

  renderHook(usePWASetup);
  expect(wb.register).toHaveBeenCalledTimes(1);
  expect(posthog.captureException).not.toHaveBeenCalled();
});

it('reports a registration abort once and permits a later retry', async () => {
  const wb = installWorkbox();
  const error = new DOMException(
    'Failed to register a ServiceWorker',
    'AbortError',
  );
  wb.register.mockRejectedValueOnce(error);
  const first = renderHook(usePWASetup);
  await waitFor(() =>
    expect(posthog.captureException).toHaveBeenCalledTimes(1),
  );
  expect(posthog.captureException).toHaveBeenCalledWith(error, {
    operation: 'service_worker_registration',
  });
  first.unmount();
  renderHook(usePWASetup);
  expect(wb.register).toHaveBeenCalledTimes(2);
});

it('does nothing without an injected Workbox instance', () => {
  expect(() => renderHook(usePWASetup)).not.toThrow();
});
