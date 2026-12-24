// The signed-in user's public city setting, stored on the server.
import { useEffect, useState } from 'react';
import { apiGet, apiPostJson } from '../api';
import { useAuth } from '../context/AuthContext';

export function usePrivacy(active = true) {
  const { user } = useAuth();
  const [publicCity, setValue] = useState<boolean | null>(null); // null = not loaded
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setValue(null);
    setError(null);
    if (!user || !active) return;
    let cancelled = false;
    apiGet<{ publicCity: boolean }>('/me/privacy')
      .then((r) => !cancelled && setValue(r.publicCity))
      .catch(() => !cancelled && setError('Couldn’t load this setting. Reload to try again.'));
    return () => {
      cancelled = true;
    };
  }, [user?.id, active]);

  const setPublicCity = (next: boolean) => {
    setSaving(true);
    setError(null);
    apiPostJson<{ publicCity: boolean }>('/me/privacy', { publicCity: next })
      .then((r) => setValue(r.publicCity))
      .catch(() => setError('Couldn’t save. Your setting is unchanged.'))
      .finally(() => setSaving(false));
  };

  return { publicCity, saving, error, setPublicCity };
}