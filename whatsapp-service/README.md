# whatsapp-service

Microservicio Node.js que usa **Baileys** para mantener una conexión de
WhatsApp por cada empresa (tenant), vía código QR. Corre por separado de
la app Next.js porque necesita mantener sockets abiertos de forma
continua — algo que las funciones serverless no pueden hacer.

## Importante — naturaleza no oficial de esta integración

Baileys usa el protocolo de WhatsApp Web de forma **no oficial** (no es
la API de Meta). Es gratuita y funciona por escaneo de QR, pero:

- No está soportada oficialmente por Meta/WhatsApp.
- Existe riesgo de que un número sea bloqueado si se usa para spam o
  volúmenes muy altos de mensajes.
- Para un negocio que dependa 100% de esto y quiera garantías
  contractuales, la alternativa es la **WhatsApp Cloud API oficial**
  (de pago, sin QR, verificación por Meta Business).

## Instalación

```bash
cd whatsapp-service
npm install
cp .env.example .env
# edita .env con tu WHATSAPP_SERVICE_TOKEN (debe ser IDÉNTICO
# al que pongas en el .env.local de la app Next.js) y la URL
# pública de tu app Next.js
npm start
```

El servicio queda escuchando en `http://localhost:4000` (o el puerto
que definas). Las sesiones autenticadas de cada empresa se guardan en
`./sessions/<tenant_id>/` — trátalas como información sensible.

## Despliegue

Este servicio necesita un proceso siempre activo (no serverless).
Opciones típicas: una VPS pequeña (Ubuntu + PM2), un contenedor Docker
en Railway/Render/Fly.io, o un droplet de DigitalOcean. Asegúrate de:

1. Persistir la carpeta `sessions/` en un volumen (si se pierde, hay
   que volver a escanear el QR).
2. Configurar `NEXT_APP_URL` apuntando a tu dominio real de producción.
3. Usar el mismo `WHATSAPP_SERVICE_TOKEN` en ambos lados.
4. Poner el servicio detrás de HTTPS (nginx/Caddy como proxy inverso).

## Endpoints

Todos requieren el header `Authorization: Bearer <WHATSAPP_SERVICE_TOKEN>`.

| Método | Ruta                          | Descripción                                   |
|--------|-------------------------------|------------------------------------------------|
| POST   | `/instances/:tenantId/start`  | Inicia sesión y devuelve el texto crudo del QR |
| GET    | `/instances/:tenantId/status` | Estado actual de la conexión                   |
| POST   | `/instances/:tenantId/logout` | Cierra sesión y borra credenciales guardadas   |
| POST   | `/instances/:tenantId/send`   | Envía un mensaje `{ phone, message }`          |

Cada cambio de estado (QR nuevo, conectado, desconectado) se reporta
automáticamente a `NEXT_APP_URL/api/whatsapp/webhook` para mantener
Supabase sincronizado en tiempo real.
