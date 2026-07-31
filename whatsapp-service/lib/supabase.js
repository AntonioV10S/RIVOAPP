import { createClient as createSupabaseClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

/**
 * Cliente con Service Role — salta RLS. Úsalo SOLO para operaciones que
 * antes vivían detrás de createServiceClient() en Next.js: el webhook
 * de Baileys, el cron de recordatorios, la reserva pública (que no
 * tiene sesión de usuario) y la creación de empresas desde el panel
 * SuperAdmin. Este archivo es el ÚNICO lugar donde debe existir este
 * secreto — nunca debe llegar al frontend.
 */
export function createServiceClient() {
  return createSupabaseClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

/**
 * Cliente "anon" simple, sin token de usuario — se usa únicamente para
 * validar tokens entrantes en el middleware de auth (ver middleware/auth.js).
 */
export function createAnonClient() {
  return createSupabaseClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

/**
 * Cliente "scoped" al JWT de un usuario — equivalente exacto al
 * createClient() que usaban las Route Handlers de Next.js con las
 * cookies de sesión: las políticas RLS de Supabase se aplican con
 * auth.uid() = el usuario dueño de ese token, ni más ni menos.
 */
export function createScopedClient(accessToken) {
  return createSupabaseClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
  });
}
