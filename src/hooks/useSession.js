import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';

// undefined = ainda verificando; null = sem sessão.
export function useSession() {
  const [session, setSession] = useState(supabase ? undefined : null);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session ?? null)).catch(() => setSession(null));
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next ?? null));
    return () => data.subscription.unsubscribe();
  }, []);

  return session;
}
