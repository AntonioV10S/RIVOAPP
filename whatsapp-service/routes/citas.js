import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { enviarNotificacionWhatsapp } from '../lib/notificaciones.js';
import { formatearFecha, formatearHora, renderPlantilla } from '../lib/mensajes.js';

const router = Router();

const ESTADOS_VALIDOS = ['pendiente', 'confirmada', 'en_curso', 'completada', 'cancelada', 'no_asistio'];

/**
 * Se llama justo después de crear una cita para enviar el mensaje de
 * confirmación por WhatsApp. Cualquier fallo se registra en
 * whatsapp_logs pero NUNCA se propaga como error: la cita ya quedó
 * creada y el flujo del usuario debe continuar con normalidad.
 */
router.post('/:id/confirmar-whatsapp', requireAuth, async (req, res) => {
  const { id } = req.params;
  const supabase = req.supabase;

  const { data: appointment, error } = await supabase
    .from('appointments')
    .select('*, clients ( name, phone ), tenants ( name, message_template_confirmacion )')
    .eq('id', id)
    .single();

  if (error || !appointment) {
    return res.status(404).json({ error: 'Cita no encontrada' });
  }

  if (!appointment.clients?.phone) {
    return res.json({ ok: false });
  }

  const mensaje = renderPlantilla(appointment.tenants?.message_template_confirmacion, {
    cliente: appointment.clients.name,
    servicio: appointment.service_name,
    fecha: formatearFecha(appointment.scheduled_date),
    hora: formatearHora(appointment.scheduled_time),
    negocio: appointment.tenants?.name ?? 'tu negocio',
  });

  const resultado = await enviarNotificacionWhatsapp({
    tenantId: appointment.tenant_id,
    telefono: appointment.clients.phone,
    mensaje,
  });

  await supabase.from('whatsapp_logs').insert({
    tenant_id: appointment.tenant_id,
    appointment_id: appointment.id,
    message_type: 'confirmacion',
    phone: appointment.clients.phone,
    message: mensaje,
    success: resultado.ok,
    error_detail: resultado.ok ? null : resultado.error,
  });

  if (resultado.ok) {
    await supabase.from('appointments').update({ confirmation_sent_at: new Date().toISOString() }).eq('id', id);
  }

  res.json({ ok: resultado.ok });
});

router.patch('/:id/estado', requireAuth, async (req, res) => {
  const { id } = req.params;
  const { status } = req.body ?? {};

  if (!ESTADOS_VALIDOS.includes(status)) {
    return res.status(400).json({ error: 'Estado inválido' });
  }

  const supabase = req.supabase;

  // 1. Actualizar el estado (RLS ya garantiza que solo se puede tocar el propio tenant)
  const { data: appointment, error } = await supabase
    .from('appointments')
    .update({ status })
    .eq('id', id)
    .select('*, clients ( name, phone ), tenants ( name, message_template_completado, enviar_mensaje_completado )')
    .single();

  if (error || !appointment) {
    return res.status(404).json({ error: 'No se pudo actualizar la cita' });
  }

  // 2. Si la cita se completó y el negocio activó el mensaje de agradecimiento,
  //    dispararlo. Cualquier fallo aquí se registra pero NUNCA interrumpe la
  //    respuesta al usuario.
  if (status === 'completada' && appointment.tenants?.enviar_mensaje_completado && appointment.clients?.phone) {
    const mensaje = renderPlantilla(appointment.tenants?.message_template_completado, {
      cliente: appointment.clients.name,
      servicio: appointment.service_name,
      fecha: formatearFecha(appointment.scheduled_date),
      hora: formatearHora(appointment.scheduled_time),
      negocio: appointment.tenants?.name ?? 'tu negocio',
    });

    try {
      const resultado = await enviarNotificacionWhatsapp({
        tenantId: appointment.tenant_id,
        telefono: appointment.clients.phone,
        mensaje,
      });

      await supabase.from('whatsapp_logs').insert({
        tenant_id: appointment.tenant_id,
        appointment_id: appointment.id,
        message_type: 'completado',
        phone: appointment.clients.phone,
        message: mensaje,
        success: resultado.ok,
        error_detail: resultado.ok ? null : resultado.error,
      });

      if (resultado.ok) {
        await supabase
          .from('appointments')
          .update({ completion_sent_at: new Date().toISOString() })
          .eq('id', id);
        appointment.completion_sent_at = new Date().toISOString();
      }
    } catch (err) {
      await supabase.from('whatsapp_logs').insert({
        tenant_id: appointment.tenant_id,
        appointment_id: appointment.id,
        message_type: 'completado',
        phone: appointment.clients.phone,
        message: mensaje,
        success: false,
        error_detail: err?.message?.slice(0, 500) ?? 'Error desconocido al enviar WhatsApp',
      });
    }
  }

  res.json({ appointment });
});

export default router;
