import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

// null quando as variáveis faltam: a tela de login mostra o aviso em vez de quebrar.
export const supabase = url && key ? createClient(url, key) : null;
