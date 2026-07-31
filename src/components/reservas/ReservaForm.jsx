import { useMemo, useState } from 'react';
import { CalendarCheck2, Loader2, Phone, User } from 'lucide-react';
import Alert from '@/components/ui/Alert';
import { calcularHorariosDisponibles } from '@/lib/horarios';
import { apiFetch } from '@/lib/api';

export default function ReservaForm({ slug, servicios, empleados, citasIniciales }) {
  const [form, setForm] = useState({
    service_id: servicios[0]?.id ?? '',
    staff_id: empleados[0]?.id ?? '',
    scheduled_date: new Date().toISOString().slice(0, 10),
    scheduled_time: '',
    client_name: '',
    client_phone: '',
  });
  const [citas, setCitas] = useState(citasIniciales);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const [confirmada, setConfirmada] = useState(null);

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
    const ocupadas = citas.filter((c) => c.staff_id === form.staff_id);
    return calcularHorariosDisponibles({
      jornadas: empleadoElegido.staff_hours,
      duracionMinutos: servicioElegido.duration_minutes,
      ocupadas,
      fecha: form.scheduled_date,
    });
  }, [servicioElegido, empleadoElegido, form.scheduled_date, form.staff_id, citas]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.service_id || !form.staff_id) {
      setError('Elige un servicio y un profesional.');
      return;
    }
    if (!form.scheduled_time) {
      setError('Elige un horario disponible.');
      return;
    }
    if (!form.client_name || !form.client_phone) {
      setError('Ingresa tu nombre y tu teléfono.');
      return;
    }

    setError('');
    setCargando(true);

    const res = await apiFetch(`/api/reservas/${slug}`, {
      auth: false,
      method: 'POST',
      body: JSON.stringify(form),
    });
    const data = await res.json();
    setCargando(false);

    if (!res.ok) {
      setError(data.error ?? 'No se pudo crear la cita. Intenta de nuevo.');
      if (res.status === 409) {
        // Ya no está libre: lo marcamos como ocupado localmente y pedimos elegir otro.
        setCitas((prev) => [
          ...prev,
          {
            staff_id: form.staff_id,
            scheduled_date: form.scheduled_date,
            scheduled_time: form.scheduled_time,
            duration_minutes_at_booking: servicioElegido.duration_minutes,
          },
        ]);
        setForm((f) => ({ ...f, scheduled_time: '' }));
      }
      return;
    }

    setConfirmada(data.cita);
  }

  if (confirmada) {
    return (
      <div className="card text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-success-50">
          <CalendarCheck2 className="h-7 w-7 text-success-600" />
        </span>
        <h2 className="mt-4 text-lg font-bold text-slate-900">¡Listo, tu cita quedó agendada!</h2>
        <p className="mt-2 text-sm text-slate-600">
          {confirmada.service_name} el {confirmada.scheduled_date} a las{' '}
          {confirmada.scheduled_time?.slice(0, 5)}.
        </p>
        <p className="mt-1 text-xs text-slate-400">Te enviamos la confirmación por WhatsApp.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="card space-y-4">
      {error && <Alert type="error">{error}</Alert>}

      <div>
        <label className="label-field">Servicio</label>
        <select
          required
          value={form.service_id}
          onChange={(e) => actualizarYReiniciarHorario('service_id', e.target.value)}
          className="input-field"
        >
          {servicios.length === 0 && <option value="">Este negocio no tiene servicios cargados</option>}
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
          {empleados.length === 0 && <option value="">Este negocio no tiene profesionales cargados</option>}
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
          <p className="text-xs text-amber-600">Sin horarios disponibles ese día. Prueba otra fecha.</p>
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
        <label className="label-field">Tu nombre</label>
        <div className="relative">
          <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            required
            value={form.client_name}
            onChange={(e) => update('client_name', e.target.value)}
            className="input-field pl-9"
            placeholder="Tu nombre completo"
          />
        </div>
      </div>

      <div>
        <label className="label-field">Tu teléfono (WhatsApp)</label>
        <div className="relative">
          <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            required
            value={form.client_phone}
            onChange={(e) => update('client_phone', e.target.value)}
            className="input-field pl-9"
            placeholder="Ej. +593987654321"
          />
        </div>
      </div>

      <button type="submit" disabled={cargando} className="btn-primary w-full">
        {cargando && <Loader2 className="h-4 w-4 animate-spin" />}
        Confirmar cita
      </button>
    </form>
  );
}
