import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';

// undefined = ainda verificando; null = sem sessão.
export function useSession() {
  const [session, setSession] = useState(supabase ? undefined : null);

  useEffect(() => {
    if (!supabase) return;
    // O primeiro evento (INITIAL_SESSION) já traz a sessão salva; um getSession() à parte
    // poderia responder depois de um login ou logout e sobrescrevê-lo.
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next ?? null));
    return () => data.subscription.unsubscribe();
  }, []);

  return session;
}
