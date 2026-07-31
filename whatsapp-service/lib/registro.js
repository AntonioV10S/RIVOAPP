export function slugify(texto) {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(new RegExp('[\\u0300-\\u036f]', 'g'), '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

/**
 * Crea la empresa (tenant) + perfil admin vía la RPC atómica register_tenant.
 * Requiere que ya exista una sesión autenticada (auth.uid() no nulo).
 */
export async function crearEmpresaYPerfil(supabase, { empresa, nombre, email }) {
  const slug = `${slugify(empresa)}-${Math.random().toString(36).slice(2, 6)}`;

  const { error } = await supabase.rpc('register_tenant', {
    p_tenant_name: empresa,
    p_tenant_slug: slug,
    p_owner_email: email,
    p_full_name: nombre,
  });

  return { error };
}
