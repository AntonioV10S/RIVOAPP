import { createAnonClient, createScopedClient } from '../lib/supabase.js';

/**
 * Para rutas llamadas por el frontend con sesión de usuario (equivalente
 * a lo que antes garantizaba `const { data: { user } } = await
 * supabase.auth.getUser()` dentro de una Route Handler de Next.js).
 * Adjunta req.user y req.supabase (cliente ya scoped a ese usuario,
 * respetando RLS igual que antes).
 */
export async function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;

  if (!token) {
    return res.status(401).json({ error: 'No autenticado' });
  }

  const anon = createAnonClient();
  const {
    data: { user },
    error,
  } = await anon.auth.getUser(token);

  if (error || !user) {
    return res.status(401).json({ error: 'No autenticado' });
  }

  req.user = user;
  req.supabase = createScopedClient(token);
  next();
}

/**
 * Para rutas llamadas por procesos internos de confianza (el propio
 * Baileys notificando su webhook, o el heartbeat de recordatorios) —
 * protegidas con el mismo token compartido que ya usaba
 * whatsapp-service para su API de instancias.
 */
export function requireServiceToken(req, res, next) {
  const auth = req.headers.authorization;
  if (auth !== `Bearer ${process.env.WHATSAPP_SERVICE_TOKEN}`) {
    return res.status(401).json({ error: 'No autorizado' });
  }
  next();
}
