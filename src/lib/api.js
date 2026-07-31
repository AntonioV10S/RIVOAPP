/**
 * Cliente HTTP hacia el backend (whatsapp-service, que ahora también
 * sirve las rutas que antes eran API routes de Next.js).
 *
 * Antes, las Route Handlers de Next.js leían la sesión desde las
 * cookies que el propio servidor de Next.js ponía. En un SPA de Vite
 * ya no hay servidor de por medio: la sesión vive en el navegador
 * (localStorage, vía Supabase), así que aquí adjuntamos el access
 * token de Supabase como header Authorization en cada llamada
 * autenticada, y el backend lo valida (ver whatsapp-service/middleware/auth.js).
 */
import { createClient } from './supabase';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export async function apiFetch(path, { auth = true, headers = {}, ...options } = {}) {
  const finalHeaders = { 'Content-Type': 'application/json', ...headers };

  if (auth) {
    const supabase = createClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (session?.access_token) {
      finalHeaders.Authorization = `Bearer ${session.access_token}`;
    }
  }

  return fetch(`${API_URL}${path}`, { ...options, headers: finalHeaders });
}
