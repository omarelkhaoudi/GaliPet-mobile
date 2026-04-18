import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { clearToken, getToken, setToken } from '@/auth/auth-storage';

type UserRole = 'client' | 'professional';

type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated';

type User = {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
};

type AuthContextValue = {
  status: AuthStatus;
  token: string | null;
  user: User | null;
  signIn: (params: { email: string; password: string; role?: UserRole }) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [token, setTokenState] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      const existing = await getToken();
      if (cancelled) return;

      setTokenState(existing);
      setStatus(existing ? 'authenticated' : 'unauthenticated');
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const signIn = useCallback(async ({ email, password, role = 'client' }: { email: string; password: string; role?: UserRole }) => {
    if (!email || !password) {
      throw new Error('Missing credentials');
    }

    const fakeJwt = `dev.${email}.token`;

    const fakeUser: User = {
      id: 'user_' + Date.now(),
      email,
      fullName: email.split('@')[0],
      role,
    };

    await setToken(fakeJwt);
    setTokenState(fakeJwt);
    setUser(fakeUser);
    setStatus('authenticated');
  }, []);

  const signOut = useCallback(async () => {
    await clearToken();
    setTokenState(null);
    setUser(null);
    setStatus('unauthenticated');
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      token,
      user,
      signIn,
      signOut,
    }),
    [status, token, user, signIn, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
