import { createBrowserClient } from '@supabase/ssr';

/**
 * En Next.js existían tres variantes de cliente de Supabase (browser,
 * server con cookies, y uno con service role). En un SPA de Vite ya no
 * hay servidor propio: solo queda este cliente de navegador, con sesión
 * persistida en localStorage por la propia librería de Supabase.
 *
 * El cliente de "service role" (que salta RLS) NUNCA debe vivir aquí:
 * ese secreto solo puede estar en el backend (ver whatsapp-service/lib/supabase.js).
 */
let browserClient;

export function createClient() {
  if (!browserClient) {
    browserClient = createBrowserClient(
      import.meta.env.VITE_SUPABASE_URL,
      import.meta.env.VITE_SUPABASE_ANON_KEY
    );
  }
  return browserClient;
}
