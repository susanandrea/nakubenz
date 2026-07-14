// Shared auth helpers for the frontend-only demo login flow.
const AUTH_STORAGE_KEY = 'nk_demo_auth';
const REMEMBER_ME_KEY = 'nk_demo_remember';

export function readStoredAuth() {
  if (typeof window === 'undefined') {
    return { isAuthenticated: false, accountNumber: '' };
  }

  try {
    const saved = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (!saved) {
      return { isAuthenticated: false, accountNumber: '' };
    }

    const parsed = JSON.parse(saved);
    return {
      isAuthenticated: Boolean(parsed?.isAuthenticated),
      accountNumber: parsed?.accountNumber ?? '',
    };
  } catch {
    return { isAuthenticated: false, accountNumber: '' };
  }
}

export function persistAuth(accountNumber, rememberMe = true) {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.setItem(
    AUTH_STORAGE_KEY,
    JSON.stringify({ isAuthenticated: true, accountNumber })
  );
  window.localStorage.setItem(REMEMBER_ME_KEY, rememberMe ? 'true' : 'false');
}

export function clearStoredAuth() {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.removeItem(AUTH_STORAGE_KEY);
  window.localStorage.removeItem(REMEMBER_ME_KEY);
}

export function isDemoLoginValid(accountNumber, password) {
  const expectedAccountNumber = import.meta.env.VITE_ACCOUNT_NUMBER;
  const expectedPassword = import.meta.env.VITE_ACCOUNT_PASSWORD;

  if (
    typeof expectedAccountNumber !== 'string' ||
    expectedAccountNumber.trim() === '' ||
    typeof expectedPassword !== 'string' ||
    expectedPassword === ''
  ) {
    return false;
  }

  return (
    typeof accountNumber === 'string' &&
    accountNumber.trim() === expectedAccountNumber.trim() &&
    password === expectedPassword
  );
}
