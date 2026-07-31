import { useEffect, useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { createClient } from '@/lib/supabase';
import Sidebar from '@/components/dashboard/Sidebar';
import MobileTopbar from '@/components/dashboard/MobileTopbar';
import DashboardDataProvider from '@/components/dashboard/DashboardDataProvider';

/**
 * Reemplaza dos cosas que antes vivían en el servidor:
 * 1. app/(dashboard)/layout.js — cargaba el perfil y montaba el Provider.
 * 2. middleware.js — validaba sesión, perfil y estado de suscripción
 *    antes de dejar pasar la petición.
 *
 * En el SPA esa validación ya no puede pasar "antes" de servir la
 * página (no hay servidor propio), así que se hace en el primer render:
 * mientras se resuelve se muestra un loader, y luego se redirige si
 * corresponde. La seguridad real (qué datos puede leer/escribir cada
 * quien) la sigue garantizando RLS en Supabase — esto es solo UX de
 * navegación.
 */
export default function DashboardLayout() {
  const location = useLocation();
  const [estado, setEstado] = useState('cargando'); // cargando | ok | sin-sesion | sin-perfil | suspendido
  const [perfil, setPerfil] = useState(null);

  useEffect(() => {
    let activo = true;

    async function verificar() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        if (activo) setEstado('sin-sesion');
        return;
      }

      const { data: profile } = await supabase
        .from('profiles')
        .select(
          'tenant_id, role, tenants ( name, slug, subscription_status, trial_ends_at, message_template_confirmacion, message_template_recordatorio, message_template_completado, enviar_mensaje_completado )'
        )
        .eq('id', user.id)
        .single();

      if (!profile) {
        if (activo) setEstado('sin-perfil');
        return;
      }

      if (profile.role !== 'superadmin') {
        const tenant = profile.tenants;
        const pruebaVencida =
          tenant?.subscription_status === 'prueba' &&
          tenant?.trial_ends_at &&
          new Date(tenant.trial_ends_at) < new Date();

        const bloqueado =
          !tenant ||
          tenant.subscription_status === 'suspendido' ||
          tenant.subscription_status === 'vencido' ||
          pruebaVencida;

        if (bloqueado) {
          if (activo) setEstado('suspendido');
          return;
        }
      }

      if (activo) {
        setPerfil(profile);
        setEstado('ok');
      }
    }

    verificar();
    return () => {
      activo = false;
    };
  }, [location.pathname]);

  if (estado === 'cargando') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-50">
        <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
      </div>
    );
  }

  if (estado === 'sin-sesion') {
    return <Navigate to={`/auth/login?next=${encodeURIComponent(location.pathname)}`} replace />;
  }

  if (estado === 'sin-perfil') {
    return <Navigate to="/auth/completar-registro" replace />;
  }

  if (estado === 'suspendido') {
    return <Navigate to="/auth/suspendido" replace />;
  }

  return (
    <div className="flex min-h-screen bg-surface-50">
      <div className="hidden md:block">
        <Sidebar empresa={perfil?.tenants?.name} />
      </div>
      <main className="flex-1 overflow-x-hidden pb-20 md:pb-0">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
          <DashboardDataProvider
            tenantId={perfil.tenant_id}
            empresa={perfil.tenants?.name}
            slug={perfil.tenants?.slug}
            plantillasIniciales={{
              message_template_confirmacion: perfil.tenants?.message_template_confirmacion ?? '',
              message_template_recordatorio: perfil.tenants?.message_template_recordatorio ?? '',
              message_template_completado: perfil.tenants?.message_template_completado ?? '',
              enviar_mensaje_completado: perfil.tenants?.enviar_mensaje_completado ?? false,
            }}
          >
            <Outlet />
          </DashboardDataProvider>
        </div>
      </main>
      <MobileTopbar />
    </div>
  );
}
