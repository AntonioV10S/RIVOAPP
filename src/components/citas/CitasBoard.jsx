import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarX2, Plus, TriangleAlert } from 'lucide-react';
import { createClient } from '@/lib/supabase';
import { apiFetch } from '@/lib/api';
import { useDashboardData } from '@/components/dashboard/DashboardDataProvider';
import TarjetaCita from './TarjetaCita';
import FiltrosCitas from './FiltrosCitas';
import ModalNuevaCita from './ModalNuevaCita';

const MENSAJES_PENDIENTES = {
  whatsapp: 'conectar tu WhatsApp',
  servicios: 'cargar tus servicios',
  empleados: 'agregar tus profesionales',
};

function dentroDeRango(fechaISO, filtro) {
  if (filtro === 'todas') return true;
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const fecha = new Date(`${fechaISO}T00:00:00`);

  if (filtro === 'hoy') return fecha.getTime() === hoy.getTime();

  if (filtro === 'manana') {
    const manana = new Date(hoy);
    manana.setDate(manana.getDate() + 1);
    return fecha.getTime() === manana.getTime();
  }

  if (filtro === 'semana') {
    const finSemana = new Date(hoy);
    finSemana.setDate(finSemana.getDate() + 7);
    return fecha >= hoy && fecha <= finSemana;
  }

  return true;
}

export default function CitasBoard() {
  const { tenantId, citas, setCitas, clientes, servicios, empleados, instancia } = useDashboardData();
  const [filtroFecha, setFiltroFecha] = useState('hoy');
  const [filtroEstado, setFiltroEstado] = useState('todos');
  const [modalAbierto, setModalAbierto] = useState(false);

  const citasFiltradas = useMemo(() => {
    return citas
      .filter((c) => dentroDeRango(c.scheduled_date, filtroFecha))
      .filter((c) => filtroEstado === 'todos' || c.status === filtroEstado)
      .sort((a, b) => `${a.scheduled_date}${a.scheduled_time}`.localeCompare(`${b.scheduled_date}${b.scheduled_time}`));
  }, [citas, filtroFecha, filtroEstado]);

  async function cambiarEstado(id, nuevoEstado) {
    const res = await apiFetch(`/api/citas/${id}/estado`, {
      method: 'PATCH',
      body: JSON.stringify({ status: nuevoEstado }),
    });

    if (res.ok) {
      const { appointment } = await res.json();
      setCitas((prev) => prev.map((c) => (c.id === id ? { ...c, ...appointment } : c)));
    }
  }

  async function cancelarCita(id) {
    await cambiarEstado(id, 'cancelada');
  }

  async function marcarNoAsistio(id) {
    await cambiarEstado(id, 'no_asistio');
  }

  async function crearCita(form) {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const servicio = servicios.find((s) => s.id === form.service_id);

    const { data, error } = await supabase
      .from('appointments')
      .insert({
        tenant_id: tenantId,
        client_id: form.client_id,
        staff_id: form.staff_id,
        service_id: form.service_id,
        service_name: servicio?.name ?? '',
        price_at_booking: servicio?.price ?? 0,
        duration_minutes_at_booking: servicio?.duration_minutes ?? 30,
        scheduled_date: form.scheduled_date,
        scheduled_time: form.scheduled_time,
        notes: form.notes || null,
        created_by: user.id,
      })
      .select('*, clients ( name, phone ), staff ( name )')
      .single();

    if (error) return { error };

    setCitas((prev) => [...prev, data]);
    setModalAbierto(false);

    // Dispara el mensaje de confirmación por WhatsApp; si falla, se
    // registra en whatsapp_logs pero no afecta la cita ya creada.
    apiFetch(`/api/citas/${data.id}/confirmar-whatsapp`, { method: 'POST' }).catch(() => {});

    return { data };
  }

  const configuracionPendiente = {
    whatsapp: instancia?.status !== 'conectado',
    servicios: servicios.filter((s) => s.active).length === 0,
    empleados: empleados.filter((e) => e.active).length === 0,
  };

  const pasosPendientes = Object.entries(configuracionPendiente)
    .filter(([, falta]) => falta)
    .map(([clave]) => MENSAJES_PENDIENTES[clave]);

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Citas</h1>
          <p className="text-sm text-slate-500">Gestiona y actualiza el estado de tus citas</p>
        </div>
        <button onClick={() => setModalAbierto(true)} className="btn-primary">
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">Nueva cita</span>
        </button>
      </div>

      {pasosPendientes.length > 0 && (
        <Link
          to="/onboarding"
          className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 transition hover:bg-amber-100"
        >
          <span className="flex items-center gap-2">
            <TriangleAlert className="h-4 w-4 shrink-0" />
            Te falta {pasosPendientes.join(', ')} para aprovechar todo el sistema.
          </span>
          <span className="flex shrink-0 items-center gap-1 font-semibold">
            Completar
            <ArrowRight className="h-4 w-4" />
          </span>
        </Link>
      )}

      <div className="mt-6">
        <FiltrosCitas
          fecha={filtroFecha}
          estado={filtroEstado}
          onFecha={setFiltroFecha}
          onEstado={setFiltroEstado}
        />
      </div>

      {citasFiltradas.length === 0 ? (
        <div className="mt-10 flex flex-col items-center gap-2 py-16 text-center text-slate-400">
          <CalendarX2 className="h-10 w-10" />
          <p className="text-sm font-medium">No hay citas para este filtro</p>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {citasFiltradas.map((cita) => (
            <TarjetaCita
              key={cita.id}
              cita={cita}
              onCambiarEstado={cambiarEstado}
              onCancelar={cancelarCita}
              onNoAsistio={marcarNoAsistio}
            />
          ))}
        </div>
      )}

      {modalAbierto && (
        <ModalNuevaCita
          clientes={clientes}
          servicios={servicios.filter((s) => s.active)}
          empleados={empleados.filter((e) => e.active)}
          citas={citas}
          onCerrar={() => setModalAbierto(false)}
          onCrear={crearCita}
        />
      )}
    </div>
  );
}
