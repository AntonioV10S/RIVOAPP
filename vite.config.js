import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3000,
  },
  // Opciones de vite-react-ssg (usadas por el comando `vite-ssg build`).
  // Solo las rutas 100% estáticas se pre-renderizan a HTML — la landing,
  // que es la página de ventas y donde sí importa el SEO. El resto
  // (dashboard, admin, /reservar/:slug) se sirve como SPA normal: el
  // hosting debe redirigir cualquier ruta no encontrada a index.html.
  ssgOptions: {
    script: 'async',
    formatting: 'minify',
    includedRoutes: (paths) => paths.filter((p) => ['/', '/terminos', '/privacidad'].includes(p)),
  },
});
