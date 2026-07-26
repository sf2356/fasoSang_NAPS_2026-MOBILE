import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from './config';
import {
  ApiResponse, AppNotification, AuthResponse, BesoinUrgent, Campagne, Centre,
  Don, Donneur, Eligibilite,
} from './models';

const TOKEN_KEY = 'fasosang_token';

export async function getToken(): Promise<string | null> {
  return AsyncStorage.getItem(TOKEN_KEY);
}
export async function setToken(token: string | null): Promise<void> {
  if (token) await AsyncStorage.setItem(TOKEN_KEY, token);
  else await AsyncStorage.removeItem(TOKEN_KEY);
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = await getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${path}`, { ...options, headers });
  const body = (await res.json().catch(() => null)) as ApiResponse<T> | null;

  if (!res.ok || !body || body.success === false) {
    const message = body?.message ?? `Erreur ${res.status}`;
    throw new Error(message);
  }
  return body.data;
}

/* ---------- Auth ---------- */
export const api = {
  login: (email: string, motDePasse: string) =>
    request<AuthResponse>('/auth/login', { method: 'POST', body: JSON.stringify({ email, motDePasse }) }),

  register: (payload: Record<string, unknown>) =>
    request<AuthResponse>('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),

  /* ---------- Donneur ---------- */
  monProfil: () => request<Donneur>('/donneurs/me'),
  majProfil: (payload: Record<string, unknown>) =>
    request<Donneur>('/donneurs/me', { method: 'PUT', body: JSON.stringify(payload) }),
  majDisponibilite: (disponible: boolean) =>
    request<void>(`/donneurs/me/disponibilite?disponible=${disponible}`, { method: 'PATCH' }),

  /* ---------- Dons ---------- */
  mesDons: () => request<Don[]>('/dons/me'),
  monEligibilite: () => request<Eligibilite>('/dons/me/peut-donner'),

  /* ---------- Alertes / campagnes / centres ---------- */
  besoinsUrgents: () => request<BesoinUrgent[]>('/besoins-urgents/actifs'),
  campagnesAVenir: () => request<Campagne[]>('/campagnes/a-venir'),
  campagnesEnCours: () => request<Campagne[]>('/campagnes/en-cours'),
  centres: () => request<Centre[]>('/centres'),

  /* ---------- Notifications ---------- */
  notifications: () => request<AppNotification[]>('/notifications/me'),
  notificationsNonLues: () => request<number>('/notifications/me/compte-non-lues'),
  marquerLue: (id: number) => request<void>(`/notifications/${id}/lire`, { method: 'PATCH' }),
  toutLire: () => request<void>('/notifications/me/tout-lire', { method: 'PATCH' }),
};
