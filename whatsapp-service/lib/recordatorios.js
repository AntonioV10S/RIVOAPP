import { createServiceClient } from './supabase.js';
import { enviarNotificacionWhatsapp } from './notificaciones.js';
import { formatearFecha, formatearHora, renderPlantilla } from './mensajes.js';

/**
 * Revisa citas que caen dentro de las próximas 24 horas y envía el
 * recordatorio automático de WhatsApp. Usa el cliente de service role
 * porque debe leer citas de TODOS los tenants a la vez.
 */
export async function revisarYEnviarRecordatorios() {
  const supabase = createServiceClient();

  const { data: pendientes, error } = await supabase.rpc('citas_pendientes_recordatorio');

  if (error) {
    console.error('[recordatorios] No se pudo consultar citas pendientes:', error.message);
    return { ok: false };
  }

  let enviados = 0;

  for (const cita of pendientes ?? []) {
    if (!cita.cliente_telefono) continue;

    const mensaje = renderPlantilla(cita.plantilla, {
      cliente: cita.cliente_nombre,
      servicio: cita.servicio,
      fecha: formatearFecha(cita.fecha),
      hora: formatearHora(cita.hora),
      negocio: cita.negocio ?? 'tu negocio',
    });

    const resultado = await enviarNotificacionWhatsapp({
      tenantId: cita.tenant_id,
      telefono: cita.cliente_telefono,
      mensaje,
    });

    await supabase.from('whatsapp_logs').insert({
      tenant_id: cita.tenant_id,
      appointment_id: cita.appointment_id,
      message_type: 'recordatorio',
      phone: cita.cliente_telefono,
      message: mensaje,
      success: resultado.ok,
      error_detail: resultado.ok ? null : resultado.error,
    });

    if (resultado.ok) {
      enviados += 1;
      await supabase.from('appointments').update({ reminder_sent_at: new Date().toISOString() }).eq('id', cita.appointment_id);
    }
  }

  return { ok: true, revisados: pendientes?.length ?? 0, enviados };
}
