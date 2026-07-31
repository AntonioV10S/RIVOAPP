import express from 'express';

import citasRouter from './routes/citas.js';
import reservasRouter from './routes/reservas.js';
import whatsappRouter from './routes/whatsapp.js';
import adminRouter from './routes/admin.js';
import { revisarYEnviarRecordatorios } from './lib/recordatorios.js';

// =====================================================================
// Backend único: Baileys (WhatsApp) + lo que antes eran las API routes
// de Next.js. Viven juntos a propósito — varias de estas rutas
// (webhook interno, confirmaciones, recordatorios) ya dependían
// directamente de las instancias de Baileys en memoria, así que
// separarlas en dos servidores solo agregaba un viaje HTTP de más.
// =====================================================================

const PORT = process.env.PORT || 4000;

const app = express();
app.use(express.json());

// CORS simple: el frontend (Vite) vive en otro origen.
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || 'http://localhost:3000';
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', FRONTEND_ORIGIN);
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

// Rutas que antes eran Route Handlers de Next.js (app/api/**).
// Cada router aplica su propia autenticación (JWT de usuario o público).
app.use('/api/citas', citasRouter);
app.use('/api/reservas', reservasRouter);
app.use('/api/whatsapp', whatsappRouter);
app.use('/api/admin', adminRouter);

app.listen(PORT, () => {
  console.log(`Servicio de WhatsApp + API escuchando en el puerto ${PORT}`);
});

// =====================================================================
// Heartbeat de recordatorios — este proceso es el único que corre 24/7
// en todo el stack, así que en vez de depender de un cron externo,
// se despierta cada 5 minutos y revisa citas próximas a 24h para
// disparar los recordatorios de WhatsApp. Antes esto era una llamada
// HTTP a Next.js; ahora es una llamada de función directa, en el mismo
// proceso donde ya vive Baileys.
// =====================================================================
const INTERVALO_RECORDATORIOS_MS = 5 * 60 * 1000;

async function heartbeatRecordatorios() {
  try {
    await revisarYEnviarRecordatorios();
  } catch (err) {
    console.error('[recordatorios] Error inesperado:', err.message);
  }
}

setInterval(heartbeatRecordatorios, INTERVALO_RECORDATORIOS_MS);
heartbeatRecordatorios();
