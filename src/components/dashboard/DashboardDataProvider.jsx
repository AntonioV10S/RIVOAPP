import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { createClient } from '@/lib/supabase';

const DashboardDataContext = createContext(null);

/**
 * Este provider vive una sola vez dentro de app/(dashboard)/layout.js,
 * que Next.js NO vuelve a montar cuando navegas entre /citas, /clientes,
 * etc. — por eso los datos cargados aquí sobreviven la navegación
 * completa del panel: cambiar de sección deja de significar "volver a
 * preguntarle a la base de datos", es solo leer lo que ya está en
 * memoria.
 */
export function useDashboardData() {
  const ctx = useContext(DashboardDataContext);
  if (!ctx) throw new Error('useDashboardData debe usarse dentro de DashboardDataProvider');
  return ctx;
}

export default function DashboardDataProvider({ tenantId, empresa, slug, plantillasIniciales, children }) {
  const [clientes, setClientes] = useState([]);
  const [servicios, setServicios] = useState([]);
  const [empleados, setEmpleados] = useState([]);
  const [citas, setCitas] = useState([]);
  const [instancia, setInstancia] = useState(null);
  const [plantillas, setPlantillas] = useState(plantillasIniciales);
  const [cargando, setCargando] = useState(true);

  const cargarTodo = useCallback(async () => {
    setCargando(true);
    const supabase = createClient();

    const [
      { data: clientesData },
      { data: serviciosData },
      { data: empleadosData },
      { data: citasData },
      { data: instanciaData },
    ] = await Promise.all([
      supabase.from('clients').select('*').order('name', { ascending: true }),
      supabase.from('services').select('*').order('name', { ascending: true }),
      supabase.from('staff').select('*, staff_hours(*)').order('name', { ascending: true }),
      supabase
        .from('appointments')
        .select('*, clients ( name, phone ), staff ( name )')
        .order('scheduled_date', { ascending: true }),
      supabase.from('whatsapp_instances').select('*').eq('tenant_id', tenantId).single(),
    ]);

    setClientes(clientesData ?? []);
    setServicios(serviciosData ?? []);
    setEmpleados(empleadosData ?? []);
    setCitas(citasData ?? []);
    setInstancia(instanciaData ?? null);
    setCargando(false);
  }, [tenantId]);

  useEffect(() => {
    cargarTodo();
  }, [cargarTodo]);

  const value = {
    tenantId,
    empresa,
    slug,
    clientes,
    setClientes,
    servicios,
    setServicios,
    empleados,
    setEmpleados,
    citas,
    setCitas,
    instancia,
    setInstancia,
    plantillas,
    setPlantillas,
    cargando,
    recargar: cargarTodo,
  };

  if (cargando) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
      </div>
    );
  }

  return <DashboardDataContext.Provider value={value}>{children}</DashboardDataContext.Provider>;
}
