import { useUser } from '@auth0/nextjs-auth0/client';
import { useEffect, useState } from 'react';
import posthog from 'posthog-js';
import { useCurrentUserContext } from '../context/UserContext';
import { asyncFetch } from '../data/graphql/graphql-fetcher';
import { signInUserMutation } from '../data/graphql/snippets/user';
import { useAuthedQueriesEnabled } from './use-authed-queries-enabled';
import type { User, UserSignInResponse } from '../generated/graphql';

function useUserSignIn(): readonly [
  boolean,
  User | undefined,
  ((currentUser: User | undefined) => void) | undefined,
] {
  const { user, isLoading } = useUser();

  const { currentUser, setCurrentUser, setHasSignInSettled } =
    useCurrentUserContext();
  const queriesEnabled = useAuthedQueriesEnabled();
  const [isLoadingPlaceholders, setIsLoadingPlaceholders] = useState(true);

  useEffect(() => {
    if (user) {
      setIsLoadingPlaceholders(true);
      asyncFetch<{ userSignIn: UserSignInResponse }>(signInUserMutation, {
        input: {
          email: user.email,
          auth0Id: user.sub,
          name: user.name,
          picture: user.picture,
        },
      })
        .then((data) => {
          setCurrentUser && setCurrentUser(data.userSignIn?.user);

          // Identify user in PostHog
          if (data.userSignIn?.user && user.sub) {
            posthog.identify(user.sub, {
              email: user.email,
              name: user.name,
              auth0Id: user.sub,
            });
          }
        })
        .catch(() => undefined)
        .finally(() => {
          setHasSignInSettled(true);
          setIsLoadingPlaceholders(false);
        });
    } else {
      setIsLoadingPlaceholders(false);
    }
  }, [user, setCurrentUser, setHasSignInSettled]);

  return [
    isLoading || isLoadingPlaceholders || (Boolean(user) && !queriesEnabled),
    currentUser,
    setCurrentUser,
  ] as const;
}

export { useUserSignIn };
