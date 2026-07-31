import { useState } from 'react';
import { Plus, Scissors } from 'lucide-react';
import { createClient } from '@/lib/supabase';
import { useDashboardData } from '@/components/dashboard/DashboardDataProvider';
import TarjetaServicio from './TarjetaServicio';
import ModalServicio from './ModalServicio';

export default function ServiciosBoard() {
  const { tenantId, servicios, setServicios } = useDashboardData();
  const [modalAbierto, setModalAbierto] = useState(false);
  const [servicioEditando, setServicioEditando] = useState(null);

  function abrirNuevo() {
    setServicioEditando(null);
    setModalAbierto(true);
  }

  function abrirEdicion(servicio) {
    setServicioEditando(servicio);
    setModalAbierto(true);
  }

  async function guardarServicio(form, id) {
    const supabase = createClient();

    if (id) {
      const { data, error } = await supabase
        .from('services')
        .update(form)
        .eq('id', id)
        .select()
        .single();
      if (error) return { error };
      setServicios((prev) => prev.map((s) => (s.id === id ? data : s)));
    } else {
      const { data, error } = await supabase
        .from('services')
        .insert({ ...form, tenant_id: tenantId })
        .select()
        .single();
      if (error) return { error };
      setServicios((prev) => [data, ...prev]);
    }

    setModalAbierto(false);
    return { ok: true };
  }

  async function cambiarActivo(servicio) {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('services')
      .update({ active: !servicio.active })
      .eq('id', servicio.id)
      .select()
      .single();
    if (!error) {
      setServicios((prev) => prev.map((s) => (s.id === servicio.id ? data : s)));
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Servicios</h1>
          <p className="text-sm text-slate-500">Los servicios que ofreces, con su duración y precio</p>
        </div>
        <button onClick={abrirNuevo} className="btn-primary">
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">Nuevo servicio</span>
        </button>
      </div>

      {servicios.length === 0 ? (
        <div className="mt-10 flex flex-col items-center gap-2 py-16 text-center text-slate-400">
          <Scissors className="h-10 w-10" />
          <p className="text-sm font-medium">Todavía no tienes servicios cargados</p>
          <button onClick={abrirNuevo} className="btn-primary mt-2">
            <Plus className="h-4 w-4" />
            Crear el primero
          </button>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {servicios.map((servicio) => (
            <TarjetaServicio
              key={servicio.id}
              servicio={servicio}
              onEditar={abrirEdicion}
              onCambiarActivo={cambiarActivo}
            />
          ))}
        </div>
      )}

      {modalAbierto && (
        <ModalServicio
          servicioInicial={servicioEditando}
          onCerrar={() => setModalAbierto(false)}
          onGuardar={guardarServicio}
        />
      )}
    </div>
  );
}
