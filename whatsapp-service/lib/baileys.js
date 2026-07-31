import path from 'node:path';
import fs from 'node:fs';
import pino from 'pino';
import {
  default as makeWASocket,
  useMultiFileAuthState,
  DisconnectReason,
  fetchLatestBaileysVersion,
} from '@whiskeysockets/baileys';
import { actualizarEstadoInstancia } from './estadoInstancia.js';

const SESSIONS_DIR = path.join(process.cwd(), 'sessions');
if (!fs.existsSync(SESSIONS_DIR)) fs.mkdirSync(SESSIONS_DIR, { recursive: true });

const logger = pino({ level: process.env.LOG_LEVEL || 'silent' });

/** Mapa en memoria: tenantId -> { sock, status, qr, phone, lastError } */
const instancias = new Map();

/** Crea (o reutiliza) la conexión de Baileys para un tenant. */
export async function iniciarInstancia(tenantId) {
  const existente = instancias.get(tenantId);
  if (existente?.sock && existente.status === 'conectado') {
    return existente;
  }

  const authDir = path.join(SESSIONS_DIR, tenantId);
  const { state, saveCreds } = await useMultiFileAuthState(authDir);
  const { version } = await fetchLatestBaileysVersion();

  const sock = makeWASocket({
    version,
    auth: state,
    logger,
    printQRInTerminal: false,
    browser: ['Rivo', 'Chrome', '1.0.0'],
  });

  const estadoInstancia = { sock, status: 'conectando', qr: null, phone: null, lastError: null };
  instancias.set(tenantId, estadoInstancia);

  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('connection.update', async (update) => {
    const { connection, lastDisconnect, qr } = update;

    if (qr) {
      // Se guarda el texto crudo del QR (no una imagen): el panel lo
      // dibuja del lado del cliente con <QRCodeSVG>.
      estadoInstancia.qr = qr;
      estadoInstancia.status = 'conectando';
      await actualizarEstadoInstancia({ tenant_id: tenantId, status: 'conectando', qr_code: qr });
    }

    if (connection === 'open') {
      estadoInstancia.status = 'conectado';
      estadoInstancia.qr = null;
      estadoInstancia.lastError = null;
      estadoInstancia.phone = sock.user?.id?.split(':')[0] ?? null;
      await actualizarEstadoInstancia({
        tenant_id: tenantId,
        status: 'conectado',
        phone_number: estadoInstancia.phone,
      });
    }

    if (connection === 'close') {
      const codigo = lastDisconnect?.error?.output?.statusCode;
      const debeReconectar = codigo !== DisconnectReason.loggedOut;

      console.error(
        `[${tenantId}] Conexión cerrada. Código: ${codigo}. Motivo:`,
        lastDisconnect?.error?.message ?? lastDisconnect?.error
      );

      estadoInstancia.status = 'desconectado';
      estadoInstancia.lastError = lastDisconnect?.error?.message ?? 'Conexión cerrada';

      await actualizarEstadoInstancia({
        tenant_id: tenantId,
        status: 'desconectado',
        error: estadoInstancia.lastError,
      });

      if (debeReconectar) {
        setTimeout(() => iniciarInstancia(tenantId).catch(() => {}), 4000);
      } else {
        fs.rmSync(authDir, { recursive: true, force: true });
        instancias.delete(tenantId);
      }
    }
  });

  return estadoInstancia;
}

export function obtenerEstado(tenantId) {
  const instancia = instancias.get(tenantId);
  if (!instancia) return { status: 'desconectado', qr: null, phone: null, lastError: null };
  return {
    status: instancia.status,
    qr: instancia.qr,
    phone: instancia.phone,
    lastError: instancia.lastError,
  };
}

export async function cerrarSesion(tenantId) {
  const instancia = instancias.get(tenantId);
  if (instancia?.sock) await instancia.sock.logout();
  fs.rmSync(path.join(SESSIONS_DIR, tenantId), { recursive: true, force: true });
  instancias.delete(tenantId);
}

/**
 * Envía un mensaje de texto por WhatsApp. Nunca lanza: siempre
 * devuelve { ok, error? } para que quien llama decida qué hacer
 * (registrar en whatsapp_logs, etc.) sin necesidad de try/catch.
 */
export async function enviarMensaje(tenantId, phone, message) {
  const instancia = instancias.get(tenantId);

  if (!instancia?.sock || instancia.status !== 'conectado') {
    return { ok: false, error: 'La sesión de WhatsApp no está conectada' };
  }

  try {
    const numeroLimpio = phone.replace(/[^\d]/g, '');
    const jid = `${numeroLimpio}@s.whatsapp.net`;

    const [validacion] = await instancia.sock.onWhatsApp(jid);
    if (!validacion?.exists) {
      return { ok: false, error: 'El número de teléfono no está registrado en WhatsApp' };
    }

    await instancia.sock.sendMessage(jid, { text: message });
    return { ok: true };
  } catch (err) {
    return { ok: false, error: `No se pudo enviar el mensaje: ${err.message}`.slice(0, 500) };
  }
}
