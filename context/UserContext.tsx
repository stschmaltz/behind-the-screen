import { createContext, ReactElement, useContext, useState } from 'react';
import type { User } from '../generated/graphql';

const CurrentUserContext = createContext<{
  currentUser?: User;
  setCurrentUser?: (currentUser: User | undefined) => void;
  hasSignInSettled: boolean;
  setHasSignInSettled: (hasSettled: boolean) => void;
}>({
  currentUser: undefined,
  setCurrentUser: () => undefined,
  hasSignInSettled: false,
  setHasSignInSettled: () => undefined,
});

const useCurrentUserContext = () => useContext(CurrentUserContext);
const CurrentUserProvider = (input: { children: ReactElement | null }) => {
  const { children } = input;
  const [currentUser, setCurrentUser] = useState<User | undefined>(undefined);
  const [hasSignInSettled, setHasSignInSettled] = useState(false);

  return (
    <CurrentUserContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        hasSignInSettled,
        setHasSignInSettled,
      }}
    >
      {children}
    </CurrentUserContext.Provider>
  );
};

export { CurrentUserProvider, CurrentUserContext, useCurrentUserContext };
