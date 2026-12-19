// Replaces the localStorage city. Set VITE_API_URL=https://algocity.onrender.com
const API = import.meta.env.VITE_API_URL as string;

export interface Building { problemId: string; technique: string; bestTier: 1 | 2 | 3; updatedAt: string }

async function req<T>(path: string, init?: RequestInit): Promise<T> {
  const r = await fetch(API + path, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    ...init,
  });
  if (!r.ok) throw new Error(`${path} ${r.status}`);
  return r.json();
}

export const submit = (b: { problemId: string; technique: string; language: string; code: string; tier: number }) =>
  req<{ tier: number; upgraded: boolean }>('/submit', { method: 'POST', body: JSON.stringify(b) });

export const getMyCity = () => req<{ handle: string; buildings: Building[] }>('/city/me');
export const getCity = (handle: string) => req<{ handle: string; buildings: Building[] }>(`/city/${handle}`);