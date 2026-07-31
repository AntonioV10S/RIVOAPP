# Rivo — Citas y WhatsApp (migrado de Next.js a Vite)

## Qué cambió respecto a la versión Next.js

- **Frontend**: Next.js (App Router) → **Vite + React Router**, con
  `vite-react-ssg` para pre-renderizar a HTML estático solo las rutas
  100% públicas y sin datos dinámicos: `/`, `/terminos`, `/privacidad`.
  El resto (dashboard, admin, `/reservar/:slug`) es un SPA normal.
- **Backend**: las 7 API routes de `app/api/**` se movieron a
  `whatsapp-service` (Express), que ya corría aparte para Baileys.
  El webhook de conexión y el cron de recordatorios, que antes viajaban
  por HTTP entre Next.js y whatsapp-service, ahora son llamadas de
  función directas dentro del mismo proceso.
- **Auth en las rutas del backend**: como ya no hay cookies de
  servidor, el frontend manda el access token de Supabase como
  `Authorization: Bearer <token>` (ver `src/lib/api.js`), y el backend
  lo valida y arma un cliente de Supabase "scoped" a ese usuario para
  que seas RLS quien decida qué puede leer/escribir (igual que antes).
- El middleware de Next.js (sesión, perfil, estado de suscripción) se
  volvió lógica de cliente en `src/layouts/DashboardLayout.jsx` y
  `src/layouts/AdminLayout.jsx`.

## Arrancar en desarrollo

```bash
# Frontend
cp .env.example .env.local   # completa VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY
npm install
npm run dev                  # http://localhost:3000

# Backend (en otra terminal)
cd whatsapp-service
cp .env.example .env         # completa SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY
npm install
npm run dev                  # http://localhost:4000
```

## Build de producción

```bash
npm run build     # genera dist/ — HTML pre-renderizado para /, /terminos, /privacidad
                   # + el bundle SPA para todo lo demás
```

**Importante al desplegar el frontend como sitio estático**: configura
el hosting para redirigir cualquier ruta no encontrada a
`index.html` (el típico "SPA rewrite" — en Vercel/Netlify es casi
siempre la opción por defecto para SPAs; en Nginx es
`try_files $uri /index.html;`). Sin eso, entrar directo a una URL
como `/citas` o `/reservar/mi-negocio` en el navegador daría 404,
aunque la navegación interna (clic en links dentro de la app) funcione
siempre sin problema.

## Desplegar en Netlify (solo el frontend)

Netlify solo puede alojar el frontend (`vite.config.js` + `src/`), NO
`whatsapp-service`: Netlify corre funciones serverless de vida corta,
y ese backend necesita un proceso Node persistente (mantiene la
conexión de WhatsApp abierta y guarda las credenciales de sesión en
disco). Ver la sección siguiente para dónde ponerlo.

1. Conecta el repo en Netlify. Build command `npm run build`, publish
   directory `dist` (ya viene en `netlify.toml`).
2. En Site settings → Environment variables, agrega:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_API_URL` → la URL pública de donde despliegues `whatsapp-service`
3. `public/_redirects` ya incluye la regla de SPA (`/* /index.html 200`)
   para que rutas como `/citas` o `/reservar/mi-negocio` no den 404 al
   entrar directo — Netlify sirve el HTML pre-renderizado real para
   `/`, `/terminos` y `/privacidad`, y cae a `index.html` para todo lo
   demás.

## Desplegar `whatsapp-service` (backend)

Necesita un host con proceso Node **persistente** (no serverless) y
**disco persistente** para `whatsapp-service/sessions/` (ahí Baileys
guarda las credenciales de la sesión de WhatsApp — si se pierde, hay
que volver a escanear el QR). Opciones típicas: Railway, Render
(con un volumen), Fly.io, o una VPS con `pm2`. Netlify y Vercel no
sirven para esto.

Variables de entorno a configurar allí: las de
`whatsapp-service/.env.example`, más `FRONTEND_ORIGIN` apuntando a la
URL de Netlify (para que el CORS deje pasar las peticiones del
frontend).

## Desplegar `whatsapp-service` en Fly.io

Ya incluí `whatsapp-service/Dockerfile` y `whatsapp-service/fly.toml` listos para esto.

1. Instala la CLI de Fly: `curl -L https://fly.io/install.sh | sh` (Mac/Linux) y abre una terminal nueva.
2. `fly auth login` (abre el navegador para iniciar sesión / crear cuenta).
3. `cd whatsapp-service`
4. `fly launch --no-deploy` — te va a preguntar el nombre de la app (o usa el que ya está en `fly.toml`) y la región; **responde que no** cuando pregunte si quieres una base de datos (ya tienes Supabase). Esto detecta el `Dockerfile` que ya está ahí.
5. Crea el volumen para que la sesión de WhatsApp no se pierda entre despliegues:
   `fly volumes create sessions_data --size 1 --region bog` (usa la misma región que elegiste en el paso 4; cambia `bog` si elegiste otra).
6. Configura las variables secretas (no van en `fly.toml`, se guardan cifradas):
   ```
   fly secrets set \
     SUPABASE_URL=tu-url \
     SUPABASE_ANON_KEY=tu-anon-key \
     SUPABASE_SERVICE_ROLE_KEY=tu-service-role-key \
     WHATSAPP_SERVICE_TOKEN=un-token-largo-random \
     FRONTEND_ORIGIN=http://localhost:3000
   ```
   (el `FRONTEND_ORIGIN` lo actualizas después con la URL real de Netlify, igual que en Railway)
7. `fly deploy`
8. Al terminar, tu backend queda en `https://<el-nombre-que-elegiste>.fly.dev` — esa es la URL que usas como `VITE_API_URL` en Netlify.

Para actualizar una variable secreta después (ej. `FRONTEND_ORIGIN` una vez tengas la URL de Netlify): vuelve a correr `fly secrets set FRONTEND_ORIGIN=https://tu-app.netlify.app` — esto redepliega solo automáticamente.

## Variables de entorno

Ver `.env.example` (frontend) y `whatsapp-service/.env.example`
(backend) para la lista completa.
