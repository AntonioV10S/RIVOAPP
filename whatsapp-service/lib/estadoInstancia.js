import { createServiceClient } from './supabase.js';

/**
 * @param {object} payload
 * @param {string} payload.tenant_id
 * @param {string} payload.status
 * @param {string|null} [payload.qr_code]
 * @param {string|null} [payload.phone_number]
 * @param {string|null} [payload.error]
 */
export async function actualizarEstadoInstancia(payload) {
  const { tenant_id, status, qr_code, phone_number, error } = payload;
  if (!tenant_id || !status) return;

  const supabase = createServiceClient();

  const actualizacion = {
    status,
    qr_code: qr_code ?? null,
    last_error: error ?? null,
  };

  if (status === 'conectado') {
    actualizacion.last_connected_at = new Date().toISOString();
    actualizacion.phone_number = phone_number ?? null;
  }

  const { error: dbError } = await supabase.from('whatsapp_instances').update(actualizacion).eq('tenant_id', tenant_id);

  if (dbError) {
    console.error(`[estado-instancia] No se pudo actualizar tenant ${tenant_id}:`, dbError.message);
  }
}
