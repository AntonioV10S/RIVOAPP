import { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { createClient } from '@/lib/supabase';
import AdminSidebar from '@/components/admin/AdminSidebar';

export default function AdminLayout() {
  const [estado, setEstado] = useState('cargando'); // cargando | ok | sin-sesion | sin-permiso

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

      const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();

      if (profile?.role !== 'superadmin') {
        if (activo) setEstado('sin-permiso');
        return;
      }

      if (activo) setEstado('ok');
    }

    verificar();
    return () => {
      activo = false;
    };
  }, []);

  if (estado === 'cargando') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-50">
        <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
      </div>
    );
  }

  if (estado === 'sin-sesion') return <Navigate to="/auth/login" replace />;
  if (estado === 'sin-permiso') return <Navigate to="/" replace />;

  return (
    <div className="flex min-h-screen bg-surface-50">
      <AdminSidebar />
      <main className="flex-1 overflow-x-hidden">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
