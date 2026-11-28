import { createClient } from '@supabase/supabase-js';

// Las credenciales salen de variables de entorno (ver .env.example). Si no
// están configuradas, la app sigue funcionando en "modo demo" (datos en
// memoria, sin persistencia real) para no romper nada mientras no se haya
// conectado un proyecto de Supabase real.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const backendEnabled = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = backendEnabled
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: true, autoRefreshToken: true },
    })
  : null;
