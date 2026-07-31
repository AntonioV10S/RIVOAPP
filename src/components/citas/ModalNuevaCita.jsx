import { useMemo, useState } from 'react';
import { Loader2, X } from 'lucide-react';
import Alert from '@/components/ui/Alert';
import { calcularHorariosDisponibles } from '@/lib/horarios';

export default function ModalNuevaCita({ clientes, servicios, empleados, citas, onCerrar, onCrear }) {
  const [form, setForm] = useState({
    client_id: clientes[0]?.id ?? '',
    service_id: servicios[0]?.id ?? '',
    staff_id: empleados[0]?.id ?? '',
    scheduled_date: new Date().toISOString().slice(0, 10),
    scheduled_time: '',
    notes: '',
  });
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  function update(campo, valor) {
    setForm((f) => ({ ...f, [campo]: valor }));
  }

  function actualizarYReiniciarHorario(campo, valor) {
    setForm((f) => ({ ...f, [campo]: valor, scheduled_time: '' }));
  }

  const servicioElegido = servicios.find((s) => s.id === form.service_id);
  const empleadoElegido = empleados.find((e) => e.id === form.staff_id);

  const horarios = useMemo(() => {
    if (!servicioElegido || !empleadoElegido || !form.scheduled_date) return [];

    const ocupadas = citas.filter(
      (c) => c.staff_id === form.staff_id && !['cancelada', 'no_asistio'].includes(c.status)
    );

    return calcularHorariosDisponibles({
      jornadas: empleadoElegido.staff_hours,
      duracionMinutos: servicioElegido.duration_minutes,
      ocupadas,
      fecha: form.scheduled_date,
    });
  }, [servicioElegido, empleadoElegido, form.scheduled_date, form.staff_id, citas]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.client_id) {
      setError('Primero registra al menos un cliente.');
      return;
    }
    if (!form.service_id) {
      setError('Primero registra al menos un servicio.');
      return;
    }
    if (!form.staff_id) {
      setError('Primero registra al menos un profesional.');
      return;
    }
    if (!form.scheduled_time) {
      setError('Elige un horario disponible.');
      return;
    }
    setError('');
    setCargando(true);
    const resultado = await onCrear(form);
    setCargando(false);
    if (resultado?.error) {
      setError(
        resultado.error.code === '23P01'
          ? 'Ese horario ya no está disponible, elige otro.'
          : 'No se pudo crear la cita. Intenta de nuevo.'
      );
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 p-0 sm:items-center sm:p-4">
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-2xl bg-white p-5 shadow-xl sm:rounded-2xl">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Nueva cita</h2>
          <button onClick={onCerrar} className="rounded-lg p-1.5 text-slate-400 hover:bg-surface-100">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {error && <Alert type="error">{error}</Alert>}

          <div>
            <label className="label-field">Cliente</label>
            <select
              required
              value={form.client_id}
              onChange={(e) => update('client_id', e.target.value)}
              className="input-field"
            >
              {clientes.length === 0 && <option value="">No hay clientes registrados</option>}
              {clientes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} · {c.phone}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label-field">Servicio</label>
            <select
              required
              value={form.service_id}
              onChange={(e) => actualizarYReiniciarHorario('service_id', e.target.value)}
              className="input-field"
            >
              {servicios.length === 0 && <option value="">No hay servicios registrados</option>}
              {servicios.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} · {s.duration_minutes} min · ${Number(s.price).toFixed(2)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label-field">Profesional</label>
            <select
              required
              value={form.staff_id}
              onChange={(e) => actualizarYReiniciarHorario('staff_id', e.target.value)}
              className="input-field"
            >
              {empleados.length === 0 && <option value="">No hay profesionales registrados</option>}
              {empleados.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label-field">Fecha</label>
            <input
              type="date"
              required
              value={form.scheduled_date}
              onChange={(e) => actualizarYReiniciarHorario('scheduled_date', e.target.value)}
              className="input-field"
            />
          </div>

          <div>
            <label className="label-field">Horario disponible</label>
            {!servicioElegido || !empleadoElegido ? (
              <p className="text-xs text-slate-400">Elige servicio y profesional primero.</p>
            ) : horarios.length === 0 ? (
              <p className="text-xs text-amber-600">
                Sin horarios disponibles ese día para este profesional. Prueba otra fecha.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {horarios.map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, scheduled_time: h }))}
                    className={`rounded-full border px-3 py-1.5 text-sm font-medium transition ${
                      form.scheduled_time === h
                        ? 'border-primary-600 bg-primary-600 text-white'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-surface-100'
                    }`}
                  >
                    {h}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="label-field">Notas (opcional)</label>
            <textarea
              value={form.notes}
              onChange={(e) => update('notes', e.target.value)}
              className="input-field"
              rows={2}
              placeholder="Detalles adicionales"
            />
          </div>

          <button type="submit" disabled={cargando} className="btn-primary w-full">
            {cargando && <Loader2 className="h-4 w-4 animate-spin" />}
            Crear cita
          </button>
        </form>
      </div>
    </div>
  );
}
