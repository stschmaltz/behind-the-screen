import { useUser } from '@auth0/nextjs-auth0/client';
import { useEffect, useState } from 'react';
import { useCurrentUserContext } from '../context/UserContext';

const SESSION_HINT_KEY = 'dme-signed-in';

export function useAuthedQueriesEnabled(): boolean {
  const { user, isLoading } = useUser();
  const { currentUser, hasSignInSettled } = useCurrentUserContext();
  const [hasSessionHint, setHasSessionHint] = useState(false);

  useEffect(() => {
    try {
      setHasSessionHint(localStorage.getItem(SESSION_HINT_KEY) === '1');
    } catch {
      setHasSessionHint(false);
    }
  }, []);

  useEffect(() => {
    if (isLoading) return;
    try {
      if (currentUser) {
        localStorage.setItem(SESSION_HINT_KEY, '1');
      } else if (!user) {
        localStorage.removeItem(SESSION_HINT_KEY);
      }
    } catch {
      return;
    }
  }, [user, currentUser, isLoading]);

  if (!user) return isLoading && hasSessionHint;

  return hasSessionHint || hasSignInSettled;
}
