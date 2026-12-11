import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiEnabled, apiGet, apiPost, githubLoginUrl } from '../api';

export interface AuthUser {
  id: string;
  handle: string;
  displayName: string;
  avatarUrl: string | null;
}

interface AuthValue {
  /** True when a backend URL is configured. */
  available: boolean;
  loading: boolean;
  user: AuthUser | null;
  signIn: () => void;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthValue>({
  available: false,
  loading: false,
  user: null,
  signIn: () => {},
  signOut: async () => {},
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(apiEnabled);

  useEffect(() => {
    if (!apiEnabled) return;
    let cancelled = false;
    apiGet<AuthUser>('/me')
      .then((u) => !cancelled && setUser(u))
      .catch(() => !cancelled && setUser(null))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);

  const signIn = useCallback(() => {
    window.location.href = githubLoginUrl;
  }, []);

  const signOut = useCallback(async () => {
    try {
      await apiPost('/auth/logout');
    } finally {
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider value={{ available: apiEnabled, loading, user, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);