// Saved-progress API. Uses the same base URL as api.ts.
const API: string =
  (import.meta.env.VITE_API_URL as string | undefined) ?? (import.meta.env.DEV ? 'http://localhost:4000' : '');

// Tier ranks: 1 Hut, 2 House, 3 Tower, 4 Skyscraper, 5 Landmark
export interface CityBuilding { problemId: string; technique: string; bestTier: 1 | 2 | 3 | 4 | 5; updatedAt: string }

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

export const getMyCity = () => req<{ handle: string; buildings: CityBuilding[] }>('/city/me');
export const getCity = (handle: string) => req<{ handle: string; buildings: CityBuilding[] }>(`/city/${handle}`);