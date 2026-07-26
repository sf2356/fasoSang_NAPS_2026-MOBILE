import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api, setToken, getToken } from './api';
import { AuthResponse } from './models';

const USER_KEY = 'fasosang_user';

export interface SessionUser { email: string; nom: string; prenom: string; }

interface AuthContextValue {
  user: SessionUser | null;
  loading: boolean;
  login: (email: string, motDePasse: string) => Promise<void>;
  register: (payload: Record<string, unknown>) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null, loading: true,
  login: async () => {}, register: async () => {}, logout: async () => {},
});

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const token = await getToken();
      const raw = await AsyncStorage.getItem(USER_KEY);
      if (token && raw) setUser(JSON.parse(raw));
      setLoading(false);
    })();
  }, []);

  const storeSession = async (auth: AuthResponse) => {
    if (auth.role !== 'DONNEUR') {
      throw new Error("Cette application est réservée aux donneurs. Utilisez le site web pour les comptes centre/admin.");
    }
    await setToken(auth.token);
    const session: SessionUser = { email: auth.email, nom: auth.nom, prenom: auth.prenom };
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(session));
    setUser(session);
  };

  const login = async (email: string, motDePasse: string) => {
    const auth = await api.login(email, motDePasse);
    await storeSession(auth);
  };

  const register = async (payload: Record<string, unknown>) => {
    const auth = await api.register({ ...payload, role: 'DONNEUR' });
    await storeSession(auth);
  };

  const logout = async () => {
    await setToken(null);
    await AsyncStorage.removeItem(USER_KEY);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
