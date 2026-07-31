import { useState } from 'react';
import { Loader2, X } from 'lucide-react';
import Alert from '@/components/ui/Alert';

const DIAS = [
  { valor: 1, label: 'Lunes' },
  { valor: 2, label: 'Martes' },
  { valor: 3, label: 'Miércoles' },
  { valor: 4, label: 'Jueves' },
  { valor: 5, label: 'Viernes' },
  { valor: 6, label: 'Sábado' },
  { valor: 0, label: 'Domingo' },
];

function horarioPorDefecto(staffHoursIniciales) {
  const base = {};
  DIAS.forEach(({ valor }) => {
    base[valor] = { activo: false, start_time: '09:00', end_time: '18:00' };
  });

  if (staffHoursIniciales?.length) {
    staffHoursIniciales.forEach((h) => {
      base[h.day_of_week] = {
        activo: true,
        start_time: h.start_time?.slice(0, 5) ?? '09:00',
        end_time: h.end_time?.slice(0, 5) ?? '18:00',
      };
    });
  } else {
    // Empleado nuevo: precargar de lunes a sábado como sugerencia,
    // el usuario solo tiene que desmarcar los días que no aplican.
    DIAS.forEach(({ valor }) => {
      if (valor !== 0) base[valor].activo = true;
    });
  }

  return base;
}

export default function ModalEmpleado({ empleadoInicial, onCerrar, onGuardar }) {
  const [form, setForm] = useState({
    name: empleadoInicial?.name ?? '',
    phone: empleadoInicial?.phone ?? '',
  });
  const [horario, setHorario] = useState(() => horarioPorDefecto(empleadoInicial?.staff_hours));
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  function update(campo, valor) {
    setForm((f) => ({ ...f, [campo]: valor }));
  }

  function actualizarDia(dia, cambios) {
    setHorario((h) => ({ ...h, [dia]: { ...h[dia], ...cambios } }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const horarioActivo = DIAS.filter(({ valor }) => horario[valor].activo).map(({ valor }) => ({
      day_of_week: valor,
      start_time: horario[valor].start_time,
      end_time: horario[valor].end_time,
    }));

    const horarioInvalido = horarioActivo.some((h) => h.end_time <= h.start_time);
    if (horarioInvalido) {
      setError('La hora de fin debe ser mayor a la hora de inicio en cada día marcado.');
      return;
    }

    setCargando(true);
    const resultado = await onGuardar(form, horarioActivo, empleadoInicial?.id);
    setCargando(false);
    if (resultado?.error) setError('No se pudo guardar el profesional. Intenta de nuevo.');
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 p-0 sm:items-center sm:p-4">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-white p-5 shadow-xl sm:rounded-2xl">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">
            {empleadoInicial ? 'Editar profesional' : 'Nuevo profesional'}
          </h2>
          <button onClick={onCerrar} className="rounded-lg p-1.5 text-slate-400 hover:bg-surface-100">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {error && <Alert type="error">{error}</Alert>}

          <div>
            <label className="label-field">Nombre completo</label>
            <input
              required
              value={form.name}
              onChange={(e) => update('name', e.target.value)}
              className="input-field"
              placeholder="Ej. Carla Jiménez"
            />
          </div>

          <div>
            <label className="label-field">Teléfono (opcional)</label>
            <input
              value={form.phone}
              onChange={(e) => update('phone', e.target.value)}
              className="input-field"
              placeholder="Ej. +593987654321"
            />
          </div>

          <div>
            <label className="label-field">Horario de atención</label>
            <div className="space-y-2 rounded-xl border border-slate-200 p-3">
              {DIAS.map(({ valor, label }) => (
                <div key={valor} className="flex items-center gap-2">
                  <label className="flex w-28 shrink-0 items-center gap-2 text-sm text-slate-700">
                    <input
                      type="checkbox"
                      checked={horario[valor].activo}
                      onChange={(e) => actualizarDia(valor, { activo: e.target.checked })}
                      className="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-600"
                    />
                    {label}
                  </label>
                  <input
                    type="time"
                    disabled={!horario[valor].activo}
                    value={horario[valor].start_time}
                    onChange={(e) => actualizarDia(valor, { start_time: e.target.value })}
                    className="input-field py-1.5 text-sm disabled:opacity-40"
                  />
                  <span className="text-slate-400">–</span>
                  <input
                    type="time"
                    disabled={!horario[valor].activo}
                    value={horario[valor].end_time}
                    onChange={(e) => actualizarDia(valor, { end_time: e.target.value })}
                    className="input-field py-1.5 text-sm disabled:opacity-40"
                  />
                </div>
              ))}
            </div>
          </div>

          <button type="submit" disabled={cargando} className="btn-primary w-full">
            {cargando && <Loader2 className="h-4 w-4 animate-spin" />}
            Guardar profesional
          </button>
        </form>
      </div>
    </div>
  );
}
