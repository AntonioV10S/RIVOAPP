import { Router } from 'express';
import { randomBytes } from 'node:crypto';
import { requireAuth } from '../middleware/auth.js';
import { createServiceClient } from '../lib/supabase.js';
import { slugify } from '../lib/registro.js';

const router = Router();

function generarPasswordTemporal() {
  return randomBytes(9).toString('base64url'); // 12 caracteres, sin ambigüedades raras
}

/**
 * Solo para el SuperAdmin: crea una empresa Y su usuario de acceso en un
 * solo paso, con una contraseña temporal generada al momento (que se
 * muestra una única vez en la respuesta). A diferencia del registro
 * público (RPC register_tenant), aquí no existe todavía sesión del
 * nuevo usuario — por eso se usa supabase.auth.admin.createUser() con
 * el cliente de service role.
 */
router.post('/crear-empresa', requireAuth, async (req, res) => {
  // 1. Verificar que quien llama es realmente superadmin (con el cliente scoped, sujeto a RLS)
  const { data: profile } = await req.supabase.from('profiles').select('role').eq('id', req.user.id).single();
  if (profile?.role !== 'superadmin') {
    return res.status(403).json({ error: 'No autorizado' });
  }

  const { name, owner_email, full_name, phone, plan, subscription_status } = req.body ?? {};

  if (!name || !owner_email || !full_name) {
    return res.status(400).json({ error: 'Faltan datos: nombre del negocio, correo y nombre del propietario' });
  }

  const admin = createServiceClient();
  const password = generarPasswordTemporal();

  // 2. Crear el usuario de autenticación, ya confirmado.
  const { data: nuevoUsuario, error: errorUsuario } = await admin.auth.admin.createUser({
    email: owner_email,
    password,
    email_confirm: true,
  });

  if (errorUsuario) {
    const yaExiste = errorUsuario.message?.toLowerCase().includes('already registered');
    return res
      .status(400)
      .json({ error: yaExiste ? 'Ese correo ya tiene una cuenta en Rivo' : 'No se pudo crear el usuario' });
  }

  const userId = nuevoUsuario.user.id;
  const slug = `${slugify(name)}-${Math.random().toString(36).slice(2, 6)}`;
  const estado = subscription_status ?? 'prueba';

  // 3. Crear la empresa, el perfil y su instancia de WhatsApp — si algo
  //    falla a partir de aquí, se limpia el usuario recién creado para no
  //    dejar una cuenta huérfana sin negocio.
  const { data: tenant, error: errorTenant } = await admin
    .from('tenants')
    .insert({
      name,
      slug,
      owner_email,
      phone: phone || null,
      plan: plan ?? 'basico',
      subscription_status: estado,
      activated_at: estado === 'activo' ? new Date().toISOString() : null,
    })
    .select('*, whatsapp_instances ( status )')
    .single();

  if (errorTenant) {
    console.error('[crear-empresa] error al insertar tenant:', errorTenant);
    await admin.auth.admin.deleteUser(userId);
    return res.status(500).json({ error: `No se pudo crear la empresa: ${errorTenant.message}` });
  }

  const { error: errorPerfil } = await admin.from('profiles').insert({
    id: userId,
    tenant_id: tenant.id,
    full_name,
    role: 'admin_empresa',
  });

  if (errorPerfil) {
    await admin.auth.admin.deleteUser(userId);
    await admin.from('tenants').delete().eq('id', tenant.id);
    return res.status(500).json({ error: 'No se pudo crear el perfil del usuario' });
  }

  await admin.from('whatsapp_instances').insert({ tenant_id: tenant.id, status: 'desconectado' });

  res.json({ tenant, credenciales: { email: owner_email, password } });
});

export default router;
