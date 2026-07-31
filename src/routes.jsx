import LandingPage from '@/pages/LandingPage';
import TerminosPage from '@/pages/TerminosPage';
import PrivacidadPage from '@/pages/PrivacidadPage';
import ReservarPage from '@/pages/ReservarPage';
import OnboardingPage from '@/pages/OnboardingPage';
import NotFoundPage from '@/pages/NotFoundPage';

import LoginPage from '@/pages/auth/LoginPage';
import RegistroPage from '@/pages/auth/RegistroPage';
import CompletarRegistroPage from '@/pages/auth/CompletarRegistroPage';
import SuspendidoPage from '@/pages/auth/SuspendidoPage';
import VerificaTuCorreoPage from '@/pages/auth/VerificaTuCorreoPage';

import CitasPage from '@/pages/dashboard/CitasPage';
import ClientesPage from '@/pages/dashboard/ClientesPage';
import ServiciosPage from '@/pages/dashboard/ServiciosPage';
import EmpleadosPage from '@/pages/dashboard/EmpleadosPage';
import ConfiguracionPage from '@/pages/dashboard/ConfiguracionPage';

import AdminPage from '@/pages/admin/AdminPage';

import DashboardLayout from '@/layouts/DashboardLayout';
import AdminLayout from '@/layouts/AdminLayout';

/**
 * Rutas públicas y estáticas (sin segmentos dinámicos): estas son las
 * únicas que vite-react-ssg pre-renderiza a HTML en el build (ver
 * `includedRoutes` en src/main.jsx) — es lo que le da SEO real a la
 * landing, que es la página de ventas.
 *
 * Todo lo demás (dashboard, admin, /reservar/:slug con datos por
 * tenant) se sirve como SPA normal: el hosting debe redirigir
 * cualquier ruta no encontrada a index.html (rewrite típico de SPA).
 */
export const routes = [
  { path: '/', element: <LandingPage /> },
  { path: '/terminos', element: <TerminosPage /> },
  { path: '/privacidad', element: <PrivacidadPage /> },

  { path: '/reservar/:slug', element: <ReservarPage /> },

  { path: '/auth/login', element: <LoginPage /> },
  { path: '/auth/registro', element: <RegistroPage /> },
  { path: '/auth/completar-registro', element: <CompletarRegistroPage /> },
  { path: '/auth/suspendido', element: <SuspendidoPage /> },
  { path: '/auth/verifica-tu-correo', element: <VerificaTuCorreoPage /> },

  { path: '/onboarding', element: <OnboardingPage /> },

  {
    path: '/',
    element: <DashboardLayout />,
    children: [
      { path: 'citas', element: <CitasPage /> },
      { path: 'clientes', element: <ClientesPage /> },
      { path: 'servicios', element: <ServiciosPage /> },
      { path: 'empleados', element: <EmpleadosPage /> },
      { path: 'configuracion', element: <ConfiguracionPage /> },
    ],
  },

  {
    path: '/admin',
    element: <AdminLayout />,
    children: [{ index: true, element: <AdminPage /> }],
  },

  { path: '*', element: <NotFoundPage /> },
];
