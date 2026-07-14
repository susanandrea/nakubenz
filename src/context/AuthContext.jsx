import { createContext, useMemo, useState } from 'react';
import { clearStoredAuth, persistAuth, readStoredAuth, isDemoLoginValid } from '../utils/auth';

// Authentication context for the demo banking experience.
export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [authState, setAuthState] = useState(readStoredAuth);

  const login = (accountNumber, password, rememberMe = true) => {
    if (!isDemoLoginValid(accountNumber, password)) {
      return false;
    }

    const nextState = { isAuthenticated: true, accountNumber: accountNumber.trim() };
    setAuthState(nextState);
    persistAuth(nextState.accountNumber, rememberMe);

    return true;
  };

  const logout = () => {
    setAuthState({ isAuthenticated: false, accountNumber: '' });
    clearStoredAuth();
  };

  const value = useMemo(
    () => ({
      ...authState,
      login,
      logout,
    }),
    [authState]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
