import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { createClient } from '@/lib/supabase';
import MetricasGlobales from '@/components/admin/MetricasGlobales';
import TablaEmpresas from '@/components/admin/TablaEmpresas';

export default function AdminPage() {
  const [cargando, setCargando] = useState(true);
  const [metricas, setMetricas] = useState(null);
  const [empresas, setEmpresas] = useState([]);

  useEffect(() => {
    let activo = true;

    async function cargar() {
      const supabase = createClient();
      const [{ data: metricasData }, { data: empresasData }] = await Promise.all([
        supabase.rpc('platform_metrics'),
        supabase
          .from('tenants')
          .select('*, whatsapp_instances ( status )')
          .order('created_at', { ascending: false }),
      ]);

      if (activo) {
        setMetricas(metricasData?.[0]);
        setEmpresas(empresasData ?? []);
        setCargando(false);
      }
    }

    cargar();
    return () => {
      activo = false;
    };
  }, []);

  if (cargando) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Panel SuperAdmin</h1>
      <p className="text-sm text-slate-500">Visión global de la plataforma</p>

      <div className="mt-6">
        <MetricasGlobales metricas={metricas} empresas={empresas} />
      </div>

      <div className="mt-6">
        <TablaEmpresas empresasIniciales={empresas} />
      </div>
    </div>
  );
}
