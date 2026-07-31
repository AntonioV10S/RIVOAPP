import { Router } from 'express';
import { createServiceClient } from '../lib/supabase.js';
import { enviarNotificacionWhatsapp } from '../lib/notificaciones.js';
import { formatearFecha, formatearHora, renderPlantilla } from '../lib/mensajes.js';

const router = Router();

/**
 * Endpoint público (sin sesión) para la página de auto-reserva
 * /reservar/[slug]. Usa el cliente de service role a propósito: en vez
 * de abrir políticas RLS nuevas para el rol "anon" (más difícil de
 * auditar), toda la validación de "a qué tenant pertenece esto" se hace
 * a mano aquí.
 */
router.get('/:slug', async (req, res) => {
  const { slug } = req.params;
  const supabase = createServiceClient();

  const { data: tenant } = await supabase
    .from('tenants')
    .select('id, name, subscription_status')
    .eq('slug', slug)
    .single();

  if (!tenant) {
    return res.status(404).json({ error: 'Negocio no encontrado' });
  }

  const disponible = ['prueba', 'activo'].includes(tenant.subscription_status);

  const [{ data: servicios }, { data: empleados }, { data: citas }] = await Promise.all([
    supabase
      .from('services')
      .select('id, name, duration_minutes, price')
      .eq('tenant_id', tenant.id)
      .eq('active', true)
      .order('name', { ascending: true }),
    supabase
      .from('staff')
      .select('id, name, staff_hours(day_of_week, start_time, end_time)')
      .eq('tenant_id', tenant.id)
      .eq('active', true)
      .order('name', { ascending: true }),
    supabase
      .from('appointments')
      .select('staff_id, scheduled_date, scheduled_time, duration_minutes_at_booking, status')
      .eq('tenant_id', tenant.id)
      .not('status', 'in', '(cancelada,no_asistio)'),
  ]);

  res.json({
    negocio: { nombre: tenant.name, disponible },
    servicios: servicios ?? [],
    empleados: empleados ?? [],
    citas: citas ?? [],
  });
});

router.post('/:slug', async (req, res) => {
  const { slug } = req.params;
  const { service_id, staff_id, scheduled_date, scheduled_time, client_name, client_phone } = req.body ?? {};

  if (!service_id || !staff_id || !scheduled_date || !scheduled_time || !client_name || !client_phone) {
    return res.status(400).json({ error: 'Faltan datos para crear la cita' });
  }

  const supabase = createServiceClient();

  const { data: tenant } = await supabase
    .from('tenants')
    .select('id, name, message_template_confirmacion, subscription_status')
    .eq('slug', slug)
    .single();

  if (!tenant) {
    return res.status(404).json({ error: 'Negocio no encontrado' });
  }

  if (!['prueba', 'activo'].includes(tenant.subscription_status)) {
    return res.status(403).json({ error: 'Este negocio no está disponible por ahora' });
  }

  const { data: servicio } = await supabase
    .from('services')
    .select('id, name, duration_minutes, price')
    .eq('id', service_id)
    .eq('tenant_id', tenant.id)
    .eq('active', true)
    .single();

  const { data: profesional } = await supabase
    .from('staff')
    .select('id')
    .eq('id', staff_id)
    .eq('tenant_id', tenant.id)
    .eq('active', true)
    .single();

  if (!servicio || !profesional) {
    return res.status(400).json({ error: 'Servicio o profesional inválido' });
  }

  let { data: cliente } = await supabase
    .from('clients')
    .select('id, name, phone')
    .eq('tenant_id', tenant.id)
    .eq('phone', client_phone)
    .maybeSingle();

  if (!cliente) {
    const { data: clienteNuevo, error: errorCliente } = await supabase
      .from('clients')
      .insert({ tenant_id: tenant.id, name: client_name, phone: client_phone })
      .select('id, name, phone')
      .single();

    if (errorCliente) {
      return res.status(500).json({ error: 'No se pudo registrar tus datos' });
    }
    cliente = clienteNuevo;
  }

  const { data: cita, error: errorCita } = await supabase
    .from('appointments')
    .insert({
      tenant_id: tenant.id,
      client_id: cliente.id,
      staff_id,
      service_id,
      service_name: servicio.name,
      price_at_booking: servicio.price,
      duration_minutes_at_booking: servicio.duration_minutes,
      scheduled_date,
      scheduled_time,
    })
    .select('*')
    .single();

  if (errorCita) {
    const esChoqueDeHorario = errorCita.code === '23P01';
    return res
      .status(esChoqueDeHorario ? 409 : 500)
      .json({ error: esChoqueDeHorario ? 'Ese horario ya no está disponible, elige otro.' : 'No se pudo crear la cita' });
  }

  // Confirmación por WhatsApp best-effort: nunca bloquea la respuesta al cliente.
  const mensaje = renderPlantilla(tenant.message_template_confirmacion, {
    cliente: cliente.name,
    servicio: cita.service_name,
    fecha: formatearFecha(cita.scheduled_date),
    hora: formatearHora(cita.scheduled_time),
    negocio: tenant.name,
  });

  const resultado = await enviarNotificacionWhatsapp({
    tenantId: tenant.id,
    telefono: cliente.phone,
    mensaje,
  });

  await supabase.from('whatsapp_logs').insert({
    tenant_id: tenant.id,
    appointment_id: cita.id,
    message_type: 'confirmacion',
    phone: cliente.phone,
    message: mensaje,
    success: resultado.ok,
    error_detail: resultado.ok ? null : resultado.error,
  });

  if (resultado.ok) {
    await supabase.from('appointments').update({ confirmation_sent_at: new Date().toISOString() }).eq('id', cita.id);
  }

  res.json({ ok: true, cita });
});

export default router;
