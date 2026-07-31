const FILTROS_FECHA = [
  { valor: 'hoy', label: 'Hoy' },
  { valor: 'manana', label: 'Mañana' },
  { valor: 'semana', label: 'Esta semana' },
  { valor: 'todas', label: 'Todas' },
];

const FILTROS_ESTADO = [
  { valor: 'todos', label: 'Todos los estados' },
  { valor: 'pendiente', label: 'Pendiente' },
  { valor: 'confirmada', label: 'Confirmada' },
  { valor: 'en_curso', label: 'Atendiendo' },
  { valor: 'completada', label: 'Completada' },
  { valor: 'cancelada', label: 'Cancelada' },
  { valor: 'no_asistio', label: 'No asistió' },
];

export default function FiltrosCitas({ fecha, estado, onFecha, onEstado }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap gap-2">
        {FILTROS_FECHA.map((f) => (
          <button
            key={f.valor}
            onClick={() => onFecha(f.valor)}
            className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
              fecha === f.valor
                ? 'bg-primary-600 text-white'
                : 'bg-white text-slate-600 hover:bg-surface-100 border border-slate-200'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <select
        value={estado}
        onChange={(e) => onEstado(e.target.value)}
        className="input-field w-full sm:w-56"
      >
        {FILTROS_ESTADO.map((f) => (
          <option key={f.valor} value={f.valor}>
            {f.label}
          </option>
        ))}
      </select>
    </div>
  );
}
