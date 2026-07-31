import { useState } from 'react';
import { Plus, UserCog } from 'lucide-react';
import { createClient } from '@/lib/supabase';
import { useDashboardData } from '@/components/dashboard/DashboardDataProvider';
import TarjetaEmpleado from './TarjetaEmpleado';
import ModalEmpleado from './ModalEmpleado';

export default function EmpleadosBoard() {
  const { tenantId, empleados, setEmpleados } = useDashboardData();
  const [modalAbierto, setModalAbierto] = useState(false);
  const [empleadoEditando, setEmpleadoEditando] = useState(null);

  function abrirNuevo() {
    setEmpleadoEditando(null);
    setModalAbierto(true);
  }

  function abrirEdicion(empleado) {
    setEmpleadoEditando(empleado);
    setModalAbierto(true);
  }

  async function guardarEmpleado(form, horarioActivo, id) {
    const supabase = createClient();
    let staffId = id;

    if (id) {
      const { error } = await supabase.from('staff').update(form).eq('id', id);
      if (error) return { error };

      const { error: errorBorrar } = await supabase.from('staff_hours').delete().eq('staff_id', id);
      if (errorBorrar) return { error: errorBorrar };
    } else {
      const { data, error } = await supabase
        .from('staff')
        .insert({ ...form, tenant_id: tenantId })
        .select()
        .single();
      if (error) return { error };
      staffId = data.id;
    }

    if (horarioActivo.length > 0) {
      const { error: errorHorario } = await supabase
        .from('staff_hours')
        .insert(horarioActivo.map((h) => ({ ...h, staff_id: staffId })));
      if (errorHorario) return { error: errorHorario };
    }

    const { data: empleadoActualizado, error: errorLectura } = await supabase
      .from('staff')
      .select('*, staff_hours(*)')
      .eq('id', staffId)
      .single();
    if (errorLectura) return { error: errorLectura };

    setEmpleados((prev) => {
      const existe = prev.some((e) => e.id === staffId);
      return existe
        ? prev.map((e) => (e.id === staffId ? empleadoActualizado : e))
        : [empleadoActualizado, ...prev];
    });

    setModalAbierto(false);
    return { ok: true };
  }

  async function cambiarActivo(empleado) {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('staff')
      .update({ active: !empleado.active })
      .eq('id', empleado.id)
      .select('*, staff_hours(*)')
      .single();
    if (!error) {
      setEmpleados((prev) => prev.map((e) => (e.id === empleado.id ? data : e)));
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Empleados</h1>
          <p className="text-sm text-slate-500">Profesionales que atienden citas y su horario</p>
        </div>
        <button onClick={abrirNuevo} className="btn-primary">
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">Nuevo profesional</span>
        </button>
      </div>

      {empleados.length === 0 ? (
        <div className="mt-10 flex flex-col items-center gap-2 py-16 text-center text-slate-400">
          <UserCog className="h-10 w-10" />
          <p className="text-sm font-medium">Todavía no tienes profesionales cargados</p>
          <button onClick={abrirNuevo} className="btn-primary mt-2">
            <Plus className="h-4 w-4" />
            Crear el primero
          </button>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {empleados.map((empleado) => (
            <TarjetaEmpleado
              key={empleado.id}
              empleado={empleado}
              onEditar={abrirEdicion}
              onCambiarActivo={cambiarActivo}
            />
          ))}
        </div>
      )}

      {modalAbierto && (
        <ModalEmpleado
          empleadoInicial={empleadoEditando}
          onCerrar={() => setModalAbierto(false)}
          onGuardar={guardarEmpleado}
        />
      )}
    </div>
  );
}
