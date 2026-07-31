import { iniciarInstancia, enviarMensaje } from './baileys.js';

/** Inicia sesión y genera el código QR de un tenant. */
export async function iniciarSesionWhatsapp(tenantId) {
  try {
    const instancia = await iniciarInstancia(tenantId);
    // Espera breve para dar tiempo a que llegue el primer QR.
    await new Promise((r) => setTimeout(r, 1500));
    return { ok: true, data: { qr: instancia.qr, status: instancia.status } };
  } catch (err) {
    return { ok: false, error: `No se pudo iniciar la sesión: ${err.message}`.slice(0, 500) };
  }
}

/** Envía un mensaje de texto por WhatsApp a un tenant/teléfono. */
export async function enviarNotificacionWhatsapp({ tenantId, telefono, mensaje }) {
  return enviarMensaje(tenantId, telefono, mensaje);
}
