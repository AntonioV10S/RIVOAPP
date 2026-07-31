import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { createClient } from '@/lib/supabase';
import OnboardingWizard from '@/components/onboarding/OnboardingWizard';

export default function OnboardingPage() {
  const [estado, setEstado] = useState('cargando'); // cargando | ok | sin-sesion | sin-tenant
  const [datos, setDatos] = useState(null);

  useEffect(() => {
    let activo = true;

    async function cargar() {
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
        .select('tenant_id, tenants ( name )')
        .eq('id', user.id)
        .single();

      if (!profile?.tenant_id) {
        if (activo) setEstado('sin-tenant');
        return;
      }

      const [{ data: instancia }, { data: servicios }, { data: empleados }] = await Promise.all([
        supabase.from('whatsapp_instances').select('*').eq('tenant_id', profile.tenant_id).single(),
        supabase.from('services').select('*').order('created_at', { ascending: false }),
        supabase.from('staff').select('*, staff_hours(*)').order('created_at', { ascending: false }),
      ]);

      if (activo) {
        setDatos({ profile, instancia, servicios: servicios ?? [], empleados: empleados ?? [] });
        setEstado('ok');
      }
    }

    cargar();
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
  if (estado === 'sin-tenant') return <Navigate to="/auth/registro" replace />;

  const { profile, instancia, servicios, empleados } = datos;

  return (
    <div className="min-h-screen bg-surface-50 px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-xl text-center">
        <h1 className="text-2xl font-bold text-slate-900">
          Bienvenido{profile.tenants?.name ? `, ${profile.tenants.name}` : ''}
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Configuremos lo esencial en 3 pasos rápidos. Puedes saltarte cualquiera y hacerlo después
          desde el menú.
        </p>
      </div>

      <div className="mt-8">
        <OnboardingWizard
          tenantId={profile.tenant_id}
          instanciaInicial={instancia}
          serviciosIniciales={servicios}
          empleadosIniciales={empleados}
        />
      </div>
    </div>
  );
}
