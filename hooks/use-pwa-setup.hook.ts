import { useEffect } from 'react';
import posthog from 'posthog-js';
import type { Workbox } from 'workbox-window';
import { logger } from '../lib/logger';

const registrations = new WeakSet<Workbox>();

async function registerOnce(wb: Workbox) {
  if (registrations.has(wb)) return;
  registrations.add(wb);

  try {
    await wb.register();
  } catch (error) {
    registrations.delete(wb);
    logger.warn('Service worker registration failed', {
      message: error instanceof Error ? error.message : String(error),
    });
    posthog.captureException(error, {
      operation: 'service_worker_registration',
    });
  }
}

function usePWASetup() {
  useEffect(() => {
    const wb = window.workbox;
    if (!wb || !('serviceWorker' in navigator)) return;

    const reload = () => window.location.reload();
    const promptNewVersionAvailable = () => {
      if (
        confirm(
          'A newer version of this web app is available, reload to update?',
        )
      ) {
        wb.addEventListener('controlling', reload);
        wb.messageSkipWaiting();
      }
    };

    wb.addEventListener('waiting', promptNewVersionAvailable);
    void registerOnce(wb);

    return () => {
      wb.removeEventListener('waiting', promptNewVersionAvailable);
      wb.removeEventListener('controlling', reload);
    };
  }, []);
}

export { usePWASetup };
